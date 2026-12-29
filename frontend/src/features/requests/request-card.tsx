import { MapPin, MessagesSquare, Wrench } from "lucide-react";
import type { QuoteRequest } from "@/types/api";
export const formatAed = (value: string | number) =>
  new Intl.NumberFormat("en-AE", { maximumFractionDigits: 2 }).format(
    Number(value),
  );
export function RequestCard({
  request,
  onQuote,
  own = false,
  submitted = false,
}: {
  request: QuoteRequest;
  onQuote: () => void;
  own?: boolean;
  submitted?: boolean;
}) {
  return (
    <article className="request-card">
      <div className="card-top">
        <span className="service-icon">
          <Wrench size={21} strokeWidth={1.6} />
        </span>
        <span
          className={`status ${request.status === "CLOSED" ? "closed" : ""}`}
        >
          {request.status === "OPEN" ? "Open request" : "Closed"}
        </span>
      </div>
      <p className="category-label">{request.category}</p>
      <h3>{request.title}</h3>
      <p className="location">
        <MapPin size={16} aria-hidden="true" />
        {request.city}
      </p>
      <div className="budget">
        <span className="hint">Project budget</span>
        <p>
          <span>AED</span> {formatAed(request.budgetAed)}
        </p>
      </div>
      <div className="card-bottom">
        <span className="quote-count">
          <MessagesSquare size={17} aria-hidden="true" />
          {request.quoteCount} {request.quoteCount === 1 ? "quote" : "quotes"}
        </span>
        <button
          className="text-button"
          onClick={onQuote}
          disabled={own || submitted || request.status === "CLOSED"}
        >
          {own
            ? "Your request"
            : submitted
              ? "Quote sent"
              : request.status === "CLOSED"
                ? "Closed"
                : "Send a quote"}
        </button>
      </div>
    </article>
  );
}
