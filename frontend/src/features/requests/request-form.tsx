"use client";
import { useState, type FormEvent } from "react";
import { api, errorMessage } from "@/lib/api/client";
import { requestSchema, fieldErrors } from "@/lib/validation/schemas";
import type { QuoteRequest } from "@/types/api";
import { Field } from "@/components/ui/field";
import { Feedback, Spinner } from "@/components/ui/feedback";
export function RequestForm({
  onSuccess,
  onBusy,
}: {
  onSuccess: (request: QuoteRequest) => void;
  onBusy?: (busy: boolean) => void;
}) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const data = new FormData(event.currentTarget);
    const parsed = requestSchema.safeParse({
      title: data.get("title"),
      category: data.get("category"),
      budgetAed: Number(data.get("budgetAed")),
      city: data.get("city"),
    });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    setBusy(true);
    onBusy?.(true);
    try {
      onSuccess(await api.createRequest(parsed.data));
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
      aria-label="Create request"
    >
      <Field
        id="title"
        name="title"
        label="What do you need help with?"
        placeholder="e.g. Refresh my apartment kitchen"
        maxLength={120}
        error={errors.title}
        disabled={busy}
      />
      <Field
        id="category"
        name="category"
        label="Category"
        placeholder="e.g. home improvement"
        list="category-suggestions"
        maxLength={60}
        error={errors.category}
        hint="Choose a suggestion or enter your own category."
        disabled={busy}
      />
      <datalist id="category-suggestions">
        <option value="home improvement" />
        <option value="home renovation" />
        <option value="carpentry" />
        <option value="plumbing" />
        <option value="cleaning" />
        <option value="electrical" />
      </datalist>
      <div className="form-row">
        <Field
          id="budgetAed"
          name="budgetAed"
          label="Budget (AED)"
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0.01"
          placeholder="2,500"
          error={errors.budgetAed}
          disabled={busy}
        />
        <Field
          id="city"
          name="city"
          label="City"
          placeholder="e.g. Dubai"
          maxLength={100}
          error={errors.city}
          disabled={busy}
        />
      </div>
      {error && <Feedback message={error} />}
      <p className="hint">
        Your request will be visible to signed-in service providers.
      </p>
      <button className="button full" disabled={busy}>
        {busy && <Spinner />}
        {busy ? "Publishing…" : "Publish request"}
      </button>
    </form>
  );
}
