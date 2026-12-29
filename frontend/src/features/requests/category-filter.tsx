"use client";
import { useState, type FormEvent } from "react";
import { Search, SlidersHorizontal, RefreshCw } from "lucide-react";
export function CategoryFilter({
  category,
  onCategoryChange,
  onRefresh,
  loading,
}: {
  category: string;
  onCategoryChange: (value: string) => void;
  onRefresh: () => void;
  loading: boolean;
}) {
  const [filterInput, setFilterInput] = useState(category);
  const [filterError, setFilterError] = useState("");
  function filter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = filterInput.trim().toLowerCase();
    if (value && (value.length < 2 || value.length > 60)) {
      setFilterError("Use 2–60 characters for a category.");
      return;
    }
    setFilterError("");
    onCategoryChange(value);
  }

  return (
    <>
      {" "}
      <div className="filter-bar">
        <form onSubmit={filter} className="filter-form">
          <SlidersHorizontal size={18} aria-hidden="true" />
          <label htmlFor="category-filter" className="sr-only">
            Filter by category
          </label>
          <input
            id="category-filter"
            placeholder="Filter by category…"
            value={filterInput}
            onChange={(event) => setFilterInput(event.target.value)}
            aria-invalid={Boolean(filterError)}
            aria-describedby={filterError ? "filter-error" : undefined}
            maxLength={60}
          />
          <button className="button small secondary" type="submit">
            <Search size={16} />
            Apply
          </button>
        </form>
        <button
          className="text-button refresh-button"
          onClick={onRefresh}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>
      {filterError && (
        <p id="filter-error" className="field-error" role="alert">
          {filterError}
        </p>
      )}
      <div className="category-chips" aria-label="Category shortcuts">
        {[
          ["", "All requests"],
          ["home improvement", "Home improvement"],
          ["carpentry", "Carpentry"],
          ["plumbing", "Plumbing"],
          ["cleaning", "Cleaning"],
        ].map(([value, label]) => (
          <button
            key={value}
            className={`chip ${category === value ? "active" : ""}`}
            aria-pressed={category === value}
            onClick={() => {
              setFilterInput(value);
              onCategoryChange(value);
              setFilterError("");
            }}
          >
            {label}
          </button>
        ))}
        {category &&
          !["home improvement", "carpentry", "plumbing", "cleaning"].includes(
            category,
          ) && <span className="chip active">{category}</span>}
      </div>
    </>
  );
}
