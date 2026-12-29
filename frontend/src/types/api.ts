export interface User {
  id: string;
  email: string;
  createdAt: string;
}
export interface Session {
  accessToken: string;
  tokenType: "Bearer";
  expiresIn: number;
  user: User;
}
export interface QuoteRequest {
  id: string;
  title: string;
  category: string;
  budgetAed: string | number;
  city: string;
  status: "OPEN" | "CLOSED";
  createdAt: string;
  updatedAt: string;
  createdById?: string;
  quoteCount: number;
}
export interface RequestPage {
  items: QuoteRequest[];
  pagination: { limit: number; hasMore: boolean; nextCursor: string | null };
}
export interface Quote {
  id: string;
  requestId: string;
  amountAed: string | number;
  message: string | null;
  createdAt: string;
}
