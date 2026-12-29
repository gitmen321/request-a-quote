import { describe, expect, it, vi } from "vitest";
import { api } from "@/lib/api/client";
import { SESSION_KEY } from "@/lib/api/session";
import { page, session } from "./fixtures";
describe("API client", () => {
  it("constructs category/cursor URLs and attaches the bearer token", async () => {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    const fetcher = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response(JSON.stringify(page()), { status: 200 }));
    await api.listRequests("Home Improvement", 12, "cursor-id");
    expect(fetcher).toHaveBeenCalledWith(
      "http://localhost:4000/api/v1/requests?limit=12&category=home+improvement&cursor=cursor-id",
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: "Bearer test-token",
        }),
      }),
    );
  });
  it("clears the stored session on unauthorized responses", async () => {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          error: {
            code: "INVALID_TOKEN",
            message: "Access token is invalid or expired.",
          },
        }),
        { status: 401 },
      ),
    );
    await expect(api.listRequests("")).rejects.toThrow(
      "Access token is invalid or expired.",
    );
    expect(sessionStorage.getItem(SESSION_KEY)).toBeNull();
  });
  it("does not send protected requests without authentication", async () => {
    const fetcher = vi.spyOn(globalThis, "fetch");
    await expect(api.listRequests("")).rejects.toThrow("Please sign in");
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("handles network failures", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(
      new TypeError("Failed to fetch"),
    );
    await expect(
      api.authenticate("login", {
        email: "user@example.test",
        password: "Password123!",
      }),
    ).rejects.toThrow("Could not connect.");
  });
  it.each(["not json", JSON.stringify({ wrong: "shape" })])(
    "rejects unreadable or invalid successful responses",
    async (response) => {
      vi.spyOn(globalThis, "fetch").mockResolvedValue(
        new Response(response, { status: 200 }),
      );
      await expect(
        api.authenticate("login", {
          email: "user@example.test",
          password: "Password123!",
        }),
      ).rejects.toThrow(/response/);
    },
  );
  it("handles the backend rate limiter plain-text response", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("Too many requests", { status: 429 }),
    );
    await expect(
      api.authenticate("register", {
        email: "user@example.test",
        password: "Password123!",
      }),
    ).rejects.toThrow("Too many attempts.");
  });
  it("clears the token even if a 401 response is not JSON", async () => {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("Unauthorized", { status: 401 }),
    );
    await expect(api.listRequests("")).rejects.toThrow("session has expired");
    expect(sessionStorage.getItem(SESSION_KEY)).toBeNull();
  });
});
