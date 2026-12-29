import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { RequestCard } from "@/features/requests/request-card";
import { RequestWorkspace } from "@/features/requests/marketplace";
import { api } from "@/lib/api/client";
import { page, request } from "./fixtures";
import type { RequestPage } from "@/types/api";
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn() }) }));
describe("marketplace", () => {
  it("renders real request metadata", () => {
    render(<RequestCard request={request} onQuote={vi.fn()} />);
    for (const text of [
      "Kitchen renovation",
      "home improvement",
      "Dubai",
      "4,500",
      "2 quotes",
      "Open request",
    ])
      expect(screen.getByText(text)).toBeInTheDocument();
  });
  it("filters using the category query and resets results", async () => {
    const list = vi
      .spyOn(api, "listRequests")
      .mockResolvedValueOnce(page())
      .mockResolvedValue(page([]));
    render(<RequestWorkspace userId="provider" />);
    await screen.findByText("Kitchen renovation");
    await userEvent.click(screen.getByRole("button", { name: "Plumbing" }));
    await waitFor(() =>
      expect(list).toHaveBeenLastCalledWith(
        "plumbing",
        12,
        undefined,
        expect.any(AbortSignal),
      ),
    );
    expect(
      await screen.findByText("No requests in this category yet."),
    ).toBeInTheDocument();
    expect(screen.queryByText("Kitchen renovation")).not.toBeInTheDocument();
  });
  it("supports free-text categories and validates the filter", async () => {
    const list = vi.spyOn(api, "listRequests").mockResolvedValue(page([]));
    render(<RequestWorkspace userId="provider" />);
    await screen.findByText("Make the first move.");
    await userEvent.type(screen.getByLabelText("Filter by category"), "x");
    await userEvent.click(screen.getByRole("button", { name: "Apply" }));
    expect(screen.getByRole("alert")).toHaveTextContent("2–60");
    await userEvent.clear(screen.getByLabelText("Filter by category"));
    await userEvent.type(
      screen.getByLabelText("Filter by category"),
      "Painting",
    );
    await userEvent.click(screen.getByRole("button", { name: "Apply" }));
    await waitFor(() =>
      expect(list).toHaveBeenLastCalledWith(
        "painting",
        12,
        undefined,
        expect.any(AbortSignal),
      ),
    );
  });
  it("appends cursor pages without duplicates and disables loading", async () => {
    let resolvePage: (value: RequestPage) => void = () => {};
    const pending = new Promise<RequestPage>((resolve) => {
      resolvePage = resolve;
    });
    const list = vi
      .spyOn(api, "listRequests")
      .mockResolvedValueOnce(page([request], true))
      .mockReturnValueOnce(pending);
    render(<RequestWorkspace userId="provider" />);
    await screen.findByText("Kitchen renovation");
    await userEvent.click(
      screen.getByRole("button", { name: "Load more requests" }),
    );
    expect(screen.getByRole("button", { name: "Loading…" })).toBeDisabled();
    expect(list).toHaveBeenLastCalledWith("", 12, request.id);
    resolvePage(
      page([request, { ...request, id: "second", title: "New plumbing" }]),
    );
    await screen.findByText("New plumbing");
    expect(screen.getAllByText("Kitchen renovation")).toHaveLength(1);
    expect(
      screen.queryByRole("button", { name: "Load more requests" }),
    ).not.toBeInTheDocument();
  });
  it("keeps existing cards after pagination errors and retries", async () => {
    vi.spyOn(api, "listRequests")
      .mockResolvedValueOnce(page([request], true))
      .mockRejectedValueOnce(new Error("Connection interrupted."))
      .mockResolvedValueOnce(
        page([{ ...request, id: "second", title: "Second project" }]),
      );
    render(<RequestWorkspace userId="provider" />);
    await screen.findByText("Kitchen renovation");
    await userEvent.click(
      screen.getByRole("button", { name: "Load more requests" }),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Connection interrupted.",
    );
    expect(screen.getByText("Kitchen renovation")).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", { name: "Retry loading more" }),
    );
    expect(await screen.findByText("Second project")).toBeInTheDocument();
  });
  it("does not append a stale pagination response after filtering", async () => {
    let resolvePage: (value: RequestPage) => void = () => {};
    vi.spyOn(api, "listRequests")
      .mockResolvedValueOnce(page([request], true))
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolvePage = resolve;
          }),
      )
      .mockResolvedValueOnce(page([]));
    render(<RequestWorkspace userId="provider" />);
    await screen.findByText("Kitchen renovation");
    await userEvent.click(
      screen.getByRole("button", { name: "Load more requests" }),
    );
    await userEvent.click(screen.getByRole("button", { name: "Plumbing" }));
    await screen.findByText("No requests in this category yet.");
    resolvePage(page([{ ...request, title: "Stale result" }]));
    await waitFor(() =>
      expect(screen.queryByText("Stale result")).not.toBeInTheDocument(),
    );
  });
  it("shows empty state", async () => {
    vi.spyOn(api, "listRequests").mockResolvedValue(page([]));
    render(<RequestWorkspace userId="provider" />);
    expect(await screen.findByText("Make the first move.")).toBeInTheDocument();
  });
  it("shows initial API errors and recovers with retry", async () => {
    vi.spyOn(api, "listRequests")
      .mockRejectedValueOnce(new Error("Server unavailable."))
      .mockResolvedValueOnce(page());
    render(<RequestWorkspace userId="provider" />);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Server unavailable.",
    );
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("Kitchen renovation")).toBeInTheDocument();
  });
  it("opens the quote dialog and updates the visible count after success", async () => {
    vi.spyOn(api, "listRequests").mockResolvedValue(page());
    vi.spyOn(api, "createQuote").mockResolvedValue({
      id: "quote",
      requestId: request.id,
      amountAed: 4000,
      message: null,
      createdAt: request.createdAt,
    });
    render(<RequestWorkspace userId="provider" />);
    await screen.findByText("Kitchen renovation");
    await userEvent.click(screen.getByRole("button", { name: "Send a quote" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Your quote (AED)"), "4000");
    await userEvent.click(screen.getByRole("button", { name: "Send quote" }));
    expect(await screen.findByText("3 quotes")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Quote sent" })).toBeDisabled();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
