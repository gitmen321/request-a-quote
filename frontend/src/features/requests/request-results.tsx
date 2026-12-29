import { Inbox } from "lucide-react";
import { Feedback, Spinner } from "@/components/ui/feedback";
import { RequestCard } from "./request-card";
import type { useRequests } from "./use-requests";
import type { QuoteRequest } from "@/types/api";
export function RequestResults({
  list,
  category,
  userId,
  submitted,
  onQuote,
  onClearFilter,
  onCreate,
}: {
  list: ReturnType<typeof useRequests>;
  category: string;
  userId: string;
  submitted: Set<string>;
  onQuote: (request: QuoteRequest) => void;
  onClearFilter: () => void;
  onCreate: () => void;
}) {
  return (
    <>
      {list.loading ? (
        <div
          className="request-grid"
          role="status"
          aria-label="Loading requests"
        >
          {[0, 1, 2].map((key) => (
            <div className="request-card skeleton" key={key}>
              <div />
              <div />
              <div />
              <div />
            </div>
          ))}
        </div>
      ) : list.error ? (
        <div className="list-state">
          <Feedback message={list.error} />
          <button className="button secondary" onClick={list.refresh}>
            Try again
          </button>
        </div>
      ) : list.items.length === 0 ? (
        <div className="list-state">
          <span className="empty-icon">
            <Inbox size={30} />
          </span>
          <h3>
            {category
              ? "No requests in this category yet."
              : "Make the first move."}
          </h3>
          <p className="muted">
            {category
              ? "Try another category, or create a request of your own."
              : "Have a project in mind? Give it a place to begin."}
          </p>
          <button
            className="button secondary"
            onClick={() => (category ? onClearFilter() : onCreate())}
          >
            {category ? "Explore all requests" : "Create request"}
          </button>
        </div>
      ) : (
        <>
          <p className="sr-only" role="status">
            {list.items.length} requests loaded.
          </p>
          <div className="request-grid">
            {list.items.map((request) => (
              <RequestCard
                key={request.id}
                request={request}
                own={request.createdById === userId}
                submitted={submitted.has(request.id)}
                onQuote={() => onQuote(request)}
              />
            ))}
          </div>
          <div className="pagination">
            {list.moreError && <Feedback message={list.moreError} />}
            {list.pagination.hasMore ? (
              <button
                className="button secondary"
                onClick={list.loadMore}
                disabled={list.loadingMore}
              >
                {list.loadingMore && <Spinner />}
                {list.loadingMore
                  ? "Loading…"
                  : list.moreError
                    ? "Retry loading more"
                    : "Load more requests"}
              </button>
            ) : (
              <span className="hint">
                You’re all caught up. Good things start with a request.
              </span>
            )}
          </div>
        </>
      )}
    </>
  );
}
