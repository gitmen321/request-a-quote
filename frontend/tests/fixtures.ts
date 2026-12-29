import type { QuoteRequest, RequestPage, Session } from "@/types/api";
export const request: QuoteRequest = {
  id: "20000000-0000-4000-8000-000000000001",
  title: "Kitchen renovation",
  category: "home improvement",
  budgetAed: "4500.00",
  city: "Dubai",
  status: "OPEN",
  quoteCount: 2,
  createdAt: "2026-12-01T12:00:00Z",
  updatedAt: "2026-12-01T12:00:00Z",
  createdById: "owner",
};
export const session: Session = {
  accessToken: "test-token",
  tokenType: "Bearer",
  expiresIn: 3600,
  user: {
    id: "provider",
    email: "provider@example.test",
    createdAt: request.createdAt,
  },
};
export function page(
  items: QuoteRequest[] = [request],
  hasMore = false,
): RequestPage {
  return {
    items,
    pagination: {
      limit: 12,
      hasMore,
      nextCursor: hasMore ? (items.at(-1)?.id ?? null) : null,
    },
  };
}
