"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, errorMessage } from "@/lib/api/client";
import type { QuoteRequest, RequestPage } from "@/types/api";
export function useRequests(category: string) {
  const [items, setItems] = useState<QuoteRequest[]>([]);
  const [pagination, setPagination] = useState<RequestPage["pagination"]>({
    limit: 12,
    hasMore: false,
    nextCursor: null,
  });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [moreError, setMoreError] = useState("");
  const [revision, setRevision] = useState(0);
  const generation = useRef(0);
  const moreLock = useRef(false);
  useEffect(() => {
    const controller = new AbortController();
    generation.current++;
    moreLock.current = false;
    async function load() {
      // Defer the reset into the async fetch lifecycle; cancelled effects never update UI.
      await Promise.resolve();
      if (controller.signal.aborted) return;
      setLoading(true);
      setLoadingMore(false);
      setError("");
      setMoreError("");
      setItems([]);
      try {
        const page = await api.listRequests(
          category,
          12,
          undefined,
          controller.signal,
        );
        if (controller.signal.aborted) return;
        setItems(
          Array.from(
            new Map(page.items.map((item) => [item.id, item])).values(),
          ),
        );
        setPagination(page.pagination);
      } catch (caught) {
        if (!controller.signal.aborted) setError(errorMessage(caught));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => {
      controller.abort();
    };
  }, [category, revision]);
  async function loadMore() {
    if (moreLock.current || !pagination.hasMore || !pagination.nextCursor)
      return;
    const current = generation.current;
    moreLock.current = true;
    setLoadingMore(true);
    setMoreError("");
    try {
      const page = await api.listRequests(
        category,
        pagination.limit,
        pagination.nextCursor,
      );
      if (generation.current !== current) return;
      setItems((previous) =>
        Array.from(
          new Map(
            [...previous, ...page.items].map((item) => [item.id, item]),
          ).values(),
        ),
      );
      setPagination(page.pagination);
    } catch (caught) {
      if (generation.current === current) setMoreError(errorMessage(caught));
    } finally {
      if (generation.current === current) {
        moreLock.current = false;
        setLoadingMore(false);
      }
    }
  }
  const refresh = useCallback(() => setRevision((value) => value + 1), []);
  function incrementQuote(id: string) {
    setItems((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, quoteCount: item.quoteCount + 1 } : item,
      ),
    );
  }
  return {
    items,
    pagination,
    loading,
    loadingMore,
    error,
    moreError,
    loadMore,
    refresh,
    incrementQuote,
  };
}
