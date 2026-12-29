"use client";
import { useState, type FormEvent } from "react";
import { api, errorMessage } from "@/lib/api/client";
import { quoteSchema, fieldErrors } from "@/lib/validation/schemas";
import { Field } from "@/components/ui/field";
import { Feedback, Spinner } from "@/components/ui/feedback";
export function QuoteForm({
  requestId,
  onSuccess,
  onBusy,
}: {
  requestId: string;
  onSuccess: () => void;
  onBusy?: (busy: boolean) => void;
}) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const data = new FormData(event.currentTarget);
    const message = String(data.get("message") ?? "").trim();
    const parsed = quoteSchema.safeParse({
      amountAed: Number(data.get("amountAed")),
      ...(message ? { message } : {}),
    });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    setBusy(true);
    onBusy?.(true);
    try {
      await api.createQuote(requestId, parsed.data);
      onSuccess();
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setBusy(false);
      onBusy?.(false);
    }
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      className="form-stack"
      aria-label="Submit a quote"
    >
      <Field
        id="amountAed"
        name="amountAed"
        label="Your quote (AED)"
        type="number"
        inputMode="decimal"
        step="0.01"
        min="0.01"
        placeholder="Enter your price"
        error={errors.amountAed}
        disabled={busy}
      />
      <div className="field">
        <label htmlFor="message">
          Message <span className="muted">(optional)</span>
        </label>
        <textarea
          id="message"
          name="message"
          rows={4}
          maxLength={1000}
          placeholder="Share what’s included and when you can get started…"
          disabled={busy}
          aria-invalid={Boolean(errors.message)}
          aria-describedby="message-help"
        />
        <p
          id="message-help"
          className={errors.message ? "field-error" : "hint"}
        >
          {errors.message ||
            "Up to 1,000 characters. A blank message is omitted."}
        </p>
      </div>
      {error && <Feedback message={error} />}
      <p className="hint">
        You can submit one quote per request. Make it count.
      </p>
      <button className="button full" disabled={busy}>
        {busy && <Spinner />}
        {busy ? "Sending…" : "Send quote"}
      </button>
    </form>
  );
}
