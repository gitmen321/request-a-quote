import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AuthForm } from "@/features/auth/auth-form";
import { AuthProvider } from "@/features/auth/auth-provider";
import { RequestForm } from "@/features/requests/request-form";
import { QuoteForm } from "@/features/quotes/quote-form";
import { api, ApiError } from "@/lib/api/client";
import { request, session } from "./fixtures";

const router = vi.hoisted(() => ({ replace: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));
describe.each(["login", "register"] as const)("%s form", (mode) => {
  const label = mode === "login" ? "Sign in" : "Create account";
  function setup() {
    return render(
      <AuthProvider>
        <AuthForm mode={mode} />
      </AuthProvider>,
    );
  }
  it("validates email and password before calling API", async () => {
    const auth = vi.spyOn(api, "authenticate");
    setup();
    await userEvent.click(screen.getByRole("button", { name: label }));
    expect(
      await screen.findByText("Enter a valid email address."),
    ).toBeInTheDocument();
    expect(screen.getByText("Use at least 8 characters.")).toBeInTheDocument();
    expect(auth).not.toHaveBeenCalled();
  });
  it("shows useful API errors and preserves input", async () => {
    vi.spyOn(api, "authenticate").mockRejectedValue(
      new ApiError(
        mode === "login"
          ? "Email or password is incorrect."
          : "An account with this email already exists.",
        mode === "login" ? 401 : 409,
      ),
    );
    setup();
    await userEvent.type(
      screen.getByLabelText("Email address"),
      "person@example.test",
    );
    await userEvent.type(screen.getByLabelText("Password"), "Password123!");
    await userEvent.click(screen.getByRole("button", { name: label }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      mode === "login" ? "incorrect" : "already exists",
    );
    expect(screen.getByLabelText("Email address")).toHaveValue(
      "person@example.test",
    );
  });
  it("stores the actual token response and redirects on success", async () => {
    vi.spyOn(api, "authenticate").mockResolvedValue(session);
    setup();
    await userEvent.type(
      screen.getByLabelText("Email address"),
      "person@example.test",
    );
    await userEvent.type(screen.getByLabelText("Password"), "Password123!");
    await userEvent.click(screen.getByRole("button", { name: label }));
    await waitFor(() =>
      expect(router.replace).toHaveBeenCalledWith("/requests"),
    );
    expect(
      JSON.parse(sessionStorage.getItem("dar.session") ?? "{}").accessToken,
    ).toBe("test-token");
  });
});
describe("request form", () => {
  it("validates all fields and decimal precision", async () => {
    const create = vi.spyOn(api, "createRequest");
    render(<RequestForm onSuccess={vi.fn()} />);
    await userEvent.click(
      screen.getByRole("button", { name: "Publish request" }),
    );
    expect(screen.getByText("Use at least 3 characters.")).toBeInTheDocument();
    expect(screen.getAllByText("Use at least 2 characters.")).toHaveLength(2);
    expect(
      screen.getByText("Enter an amount of at least AED 0.01."),
    ).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Budget (AED)"), "1.123");
    await userEvent.click(
      screen.getByRole("button", { name: "Publish request" }),
    );
    expect(
      screen.getByText("Use at most two decimal places."),
    ).toBeInTheDocument();
    expect(create).not.toHaveBeenCalled();
  });
  async function fill() {
    await userEvent.type(
      screen.getByLabelText("What do you need help with?"),
      "Kitchen renovation",
    );
    await userEvent.type(screen.getByLabelText("Category"), "Home Improvement");
    await userEvent.type(screen.getByLabelText("Budget (AED)"), "4500");
    await userEvent.type(screen.getByLabelText("City"), "Dubai");
  }
  it("submits normalized exact fields successfully", async () => {
    const create = vi.spyOn(api, "createRequest").mockResolvedValue(request);
    const success = vi.fn();
    render(<RequestForm onSuccess={success} />);
    await fill();
    await userEvent.click(
      screen.getByRole("button", { name: "Publish request" }),
    );
    await waitFor(() => expect(success).toHaveBeenCalledWith(request));
    expect(create).toHaveBeenCalledWith({
      title: "Kitchen renovation",
      category: "home improvement",
      budgetAed: 4500,
      city: "Dubai",
    });
  });
  it("preserves values after server errors", async () => {
    vi.spyOn(api, "createRequest").mockRejectedValue(
      new ApiError("An unexpected error occurred.", 500),
    );
    render(<RequestForm onSuccess={vi.fn()} />);
    await fill();
    await userEvent.click(
      screen.getByRole("button", { name: "Publish request" }),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "unexpected error",
    );
    expect(screen.getByLabelText("City")).toHaveValue("Dubai");
  });
});
describe("quote form", () => {
  it("validates a positive amount", async () => {
    const create = vi.spyOn(api, "createQuote");
    render(<QuoteForm requestId={request.id} onSuccess={vi.fn()} />);
    await userEvent.click(screen.getByRole("button", { name: "Send quote" }));
    expect(
      screen.getByText("Enter an amount of at least AED 0.01."),
    ).toBeInTheDocument();
    expect(create).not.toHaveBeenCalled();
  });
  it("submits successfully and omits a blank optional message", async () => {
    const create = vi
      .spyOn(api, "createQuote")
      .mockResolvedValue({
        id: "quote",
        requestId: request.id,
        amountAed: "4000",
        message: null,
        createdAt: request.createdAt,
      });
    const success = vi.fn();
    render(<QuoteForm requestId={request.id} onSuccess={success} />);
    await userEvent.type(screen.getByLabelText("Your quote (AED)"), "4000");
    await userEvent.click(screen.getByRole("button", { name: "Send quote" }));
    await waitFor(() => expect(success).toHaveBeenCalledOnce());
    expect(create).toHaveBeenCalledWith(request.id, { amountAed: 4000 });
  });
  it.each([
    [
      409,
      "QUOTE_ALREADY_EXISTS",
      "You have already submitted a quote for this request.",
    ],
    [
      403,
      "CANNOT_QUOTE_OWN_REQUEST",
      "You cannot submit a quote for your own request.",
    ],
    [
      400,
      "VALIDATION_ERROR",
      "amountAed: Amount can have at most two decimal places.",
    ],
    [401, "INVALID_TOKEN", "Access token is invalid or expired."],
    [404, "REQUEST_NOT_FOUND", "Request not found."],
    [500, "INTERNAL_SERVER_ERROR", "An unexpected error occurred."],
  ])("displays backend %s errors", async (status, code, message) => {
    vi.spyOn(api, "createQuote").mockRejectedValue(
      new ApiError(message, status, code),
    );
    render(<QuoteForm requestId={request.id} onSuccess={vi.fn()} />);
    await userEvent.type(screen.getByLabelText("Your quote (AED)"), "100");
    await userEvent.click(screen.getByRole("button", { name: "Send quote" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(message);
    expect(screen.getByLabelText("Your quote (AED)")).toHaveValue(100);
  });
});
