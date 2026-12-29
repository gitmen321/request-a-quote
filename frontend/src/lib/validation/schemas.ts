import { z } from "zod";

export const credentialsSchema = z
  .object({
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Enter a valid email address.")
      .max(254),
    password: z
      .string()
      .min(8, "Use at least 8 characters.")
      .max(72, "Use at most 72 characters."),
  })
  .strict();
const money = z
  .number()
  .finite()
  .min(0.01, "Enter an amount of at least AED 0.01.")
  .max(9_999_999_999.99, "Amount must not exceed AED 9,999,999,999.99.")
  .refine(
    (value) => (value.toString().split(".")[1]?.length ?? 0) <= 2,
    "Use at most two decimal places.",
  );
export const requestSchema = z
  .object({
    title: z.string().trim().min(3, "Use at least 3 characters.").max(120),
    category: z
      .string()
      .trim()
      .min(2, "Use at least 2 characters.")
      .max(60)
      .toLowerCase(),
    budgetAed: money,
    city: z.string().trim().min(2, "Use at least 2 characters.").max(100),
  })
  .strict();
export const quoteSchema = z
  .object({ amountAed: money, message: z.string().trim().max(1000).optional() })
  .strict();
export type Credentials = z.infer<typeof credentialsSchema>;
export type RequestInput = z.infer<typeof requestSchema>;
export type QuoteInput = z.infer<typeof quoteSchema>;
export function fieldErrors(error: z.ZodError): Record<string, string> {
  return Object.fromEntries(
    error.issues
      .map((issue) => [String(issue.path[0]), issue.message])
      .reverse(),
  );
}
