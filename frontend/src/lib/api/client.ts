import { z } from "zod";
import { clearSession, SESSION_KEY } from "./session";
import type {
  Credentials,
  QuoteInput,
  RequestInput,
} from "@/lib/validation/schemas";

const user = z.object({
  id: z.string(),
  email: z.string(),
  createdAt: z.string(),
});
export const sessionSchema = z.object({
  accessToken: z.string().min(1),
  tokenType: z.literal("Bearer"),
  expiresIn: z.number().positive(),
  user,
});
const amount = z.union([
  z.string().regex(/^\d+(\.\d+)?$/),
  z.number().finite(),
]);
const request = z.object({
  id: z.string(),
  title: z.string(),
  category: z.string(),
  budgetAed: amount,
  city: z.string(),
  status: z.enum(["OPEN", "CLOSED"]),
  createdAt: z.string(),
  updatedAt: z.string(),
  createdById: z.string().optional(),
  quoteCount: z.number().int().nonnegative(),
});
const page = z
  .object({
    items: z.array(request),
    pagination: z.object({
      limit: z.number().int().positive(),
      hasMore: z.boolean(),
      nextCursor: z.string().nullable(),
    }),
  })
  .refine(
    (value) =>
      !value.pagination.hasMore || Boolean(value.pagination.nextCursor),
  );
const quote = z.object({
  id: z.string(),
  requestId: z.string(),
  amountAed: amount,
  message: z.string().nullable(),
  createdAt: z.string(),
});
const backendError = z.object({
  error: z.object({ code: z.string(), message: z.string() }),
});
export class ApiError extends Error {
  constructor(
    message: string,
    public status = 0,
    public code = "NETWORK_ERROR",
  ) {
    super(message);
    this.name = "ApiError";
  }
}
async function call<T>(
  path: string,
  schema: z.ZodType<T>,
  options: { body?: unknown; signal?: AbortSignal; public?: boolean } = {},
): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  if (!options.public) {
    let token: string | undefined;
    try {
      const stored: unknown = JSON.parse(
        sessionStorage.getItem(SESSION_KEY) ?? "null",
      );
      const parsed = sessionSchema.safeParse(stored);
      if (parsed.success) token = parsed.data.accessToken;
    } catch {
      /* Invalid or unavailable storage. */
    }
    if (!token) {
      clearSession();
      throw new ApiError(
        "Please sign in to continue.",
        401,
        "AUTHENTICATION_REQUIRED",
      );
    }
    headers.Authorization = `Bearer ${token}`;
  }
  let response: Response;
  try {
    const base = (
      process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000/api/v1"
    ).replace(/\/+$/, "");
    response = await fetch(`${base}${path}`, {
      method: options.body === undefined ? "GET" : "POST",
      headers,
      body:
        options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: options.signal,
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError")
      throw error;
    throw new ApiError(
      "Could not connect. Check your connection and try again.",
    );
  }
  if (response.status === 401)
    clearSession(
      options.public
        ? ""
        : "Your session has expired or is invalid. Please sign in again.",
    );
  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new ApiError(
      response.status === 429
        ? "Too many attempts. Please wait a few minutes and try again."
        : response.status === 401
          ? "Your session has expired. Please sign in again."
          : "The server returned an unreadable response. Please try again.",
      response.status,
      "INVALID_RESPONSE",
    );
  }
  if (!response.ok) {
    const parsed = backendError.safeParse(data);
    throw new ApiError(
      parsed.success
        ? parsed.data.error.message
        : "Something went wrong. Please try again.",
      response.status,
      parsed.success ? parsed.data.error.code : "SERVER_ERROR",
    );
  }
  const parsed = schema.safeParse(data);
  if (!parsed.success)
    throw new ApiError(
      "The server returned an unexpected response. Please try again.",
      response.status,
      "INVALID_RESPONSE",
    );
  return parsed.data;
}
export const api = {
  authenticate: (mode: "login" | "register", input: Credentials) =>
    call(`/auth/${mode}`, sessionSchema, { body: input, public: true }),
  listRequests: (
    category: string,
    limit = 12,
    cursor?: string,
    signal?: AbortSignal,
  ) => {
    const query = new URLSearchParams({ limit: String(limit) });
    if (category) query.set("category", category.trim().toLowerCase());
    if (cursor) query.set("cursor", cursor);
    return call(`/requests?${query}`, page, { signal });
  },
  createRequest: (input: RequestInput) =>
    call("/requests", z.object({ data: request }), { body: input }).then(
      (result) => result.data,
    ),
  createQuote: (id: string, input: QuoteInput) =>
    call(
      `/requests/${encodeURIComponent(id)}/quotes`,
      z.object({ data: quote }),
      { body: input },
    ).then((result) => result.data),
};
export function errorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}
