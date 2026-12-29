import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AuthProvider, useAuth } from "@/features/auth/auth-provider";
import { AuthForm } from "@/features/auth/auth-form";
import { clearSession, SESSION_KEY } from "@/lib/api/session";
import { session } from "./fixtures";

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn() }) }));
function SessionControls() {
  const auth = useAuth();
  return (
    <>
      <span>{auth.session ? "Signed in" : "Signed out"}</span>
      <button onClick={auth.logout}>Log out</button>
      <button
        onClick={() =>
          clearSession(
            "Your session has expired or is invalid. Please sign in again.",
          )
        }
      >
        Expire session
      </button>
    </>
  );
}
describe("session lifecycle", () => {
  it("restores a tab session and clears it on logout", async () => {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    render(
      <AuthProvider>
        <SessionControls />
      </AuthProvider>,
    );
    expect(await screen.findByText("Signed in")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Log out" }));
    expect(screen.getByText("Signed out")).toBeInTheDocument();
    expect(sessionStorage.getItem(SESSION_KEY)).toBeNull();
  });
  it("explains session expiry on the login form", async () => {
    render(
      <AuthProvider>
        <SessionControls />
        <AuthForm mode="login" />
      </AuthProvider>,
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Expire session" }),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Your session has expired or is invalid. Please sign in again.",
    );
  });
  it("ignores malformed stored sessions without crashing", async () => {
    sessionStorage.setItem(SESSION_KEY, "{invalid");
    render(
      <AuthProvider>
        <SessionControls />
      </AuthProvider>,
    );
    await waitFor(() =>
      expect(screen.getByText("Signed out")).toBeInTheDocument(),
    );
  });
});
