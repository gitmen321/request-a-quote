"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Sparkles } from "lucide-react";
import { useAuth } from "@/features/auth/auth-provider";
import { useRequests } from "./use-requests";
import { MarketplaceHero } from "./marketplace-hero";
import { CategoryFilter } from "./category-filter";
import { RequestResults } from "./request-results";
import { RequestForm } from "./request-form";
import { QuoteForm } from "@/features/quotes/quote-form";
import { Modal } from "@/components/ui/modal";
import { Feedback, Spinner } from "@/components/ui/feedback";
import type { QuoteRequest } from "@/types/api";

export function Marketplace() {
  const { session, ready } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (ready && !session) router.replace("/login");
  }, [ready, session, router]);
  if (!ready || !session)
    return (
      <div className="container auth-loading" role="status">
        <Spinner /> Opening your workspace…
      </div>
    );
  return <RequestWorkspace userId={session.user.id} />;
}
export function RequestWorkspace({ userId }: { userId: string }) {
  const [category, setCategory] = useState("");
  const [creating, setCreating] = useState(false);
  const [quoting, setQuoting] = useState<QuoteRequest | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [submitted, setSubmitted] = useState<Set<string>>(new Set());
  const list = useRequests(category);
  return (
    <div className="container marketplace">
      <MarketplaceHero
        onCreate={() => {
          setNotice("");
          setCreating(true);
        }}
      />
      <section className="requests-section" aria-labelledby="requests-heading">
        <div className="section-heading">
          <div>
            <span className="eyebrow">LOCAL NEEDS. NEW POSSIBILITIES.</span>
            <h2 id="requests-heading">
              Find your next opportunity<span className="gold-dot">.</span>
            </h2>
            <p className="muted">
              Explore the latest service requests from across the UAE.
            </p>
          </div>
          <span className="sort-label">Newest first</span>
        </div>
        {notice && (
          <div className="notice">
            <Feedback message={notice} success />
            <button
              className="text-button"
              onClick={() => setNotice("")}
              aria-label="Dismiss confirmation"
            >
              Dismiss
            </button>
          </div>
        )}
        <CategoryFilter
          key={category}
          category={category}
          onCategoryChange={setCategory}
          onRefresh={list.refresh}
          loading={list.loading}
        />
        <RequestResults
          list={list}
          category={category}
          userId={userId}
          submitted={submitted}
          onQuote={setQuoting}
          onClearFilter={() => setCategory("")}
          onCreate={() => setCreating(true)}
        />
      </section>
      <aside className="bottom-banner">
        <span className="banner-spark">
          <Sparkles size={25} />
        </span>
        <div>
          <h3>Something on your to-do list?</h3>
          <p>Put it out there. The right help starts with a little detail.</p>
        </div>
        <button className="button secondary" onClick={() => setCreating(true)}>
          <Plus size={18} />
          Create a request
        </button>
      </aside>
      {creating && (
        <Modal
          title="What’s the plan?"
          description="Tell the community what you need. Keep it clear and specific."
          busy={busy}
          onClose={() => setCreating(false)}
        >
          <RequestForm
            onBusy={setBusy}
            onSuccess={() => {
              setCreating(false);
              setNotice("Your request is live. Here’s to getting it done.");
              setCategory("");

              list.refresh();
            }}
          />
        </Modal>
      )}
      {quoting && (
        <Modal
          title="Put your best quote forward."
          description={quoting.title}
          busy={busy}
          onClose={() => setQuoting(null)}
        >
          <QuoteForm
            requestId={quoting.id}
            onBusy={setBusy}
            onSuccess={() => {
              list.incrementQuote(quoting.id);
              setSubmitted((previous) => new Set(previous).add(quoting.id));
              setQuoting(null);
              setNotice(
                "Quote sent successfully. Thanks for putting your expertise forward.",
              );
            }}
          />
        </Modal>
      )}
    </div>
  );
}
