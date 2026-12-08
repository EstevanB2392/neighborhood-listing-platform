"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";
import type { PropertyFilters } from "@/types";
import { parseMaxPrice } from "@/lib/lab2-filters";

type SearchFiltersProps = {
  cities: string[];
  onApply: (filters: PropertyFilters) => void;
};

const controlClass = "min-h-11 w-full rounded-md border border-slate-500 bg-white px-3 py-2 text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800";

export default function SearchFilters({ cities, onApply }: SearchFiltersProps) {
  const [error, setError] = useState("");
  const priceRef = useRef<HTMLInputElement>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    let maxPrice: number | null;
    try {
      if (priceRef.current?.validity.badInput) throw new Error("Invalid price");
      maxPrice = parseMaxPrice(String(form.get("maxPrice") ?? ""));
    } catch {
      setError("Enter a maximum price greater than zero, or leave it blank for any price.");
      priceRef.current?.focus();
      return;
    }

    setError("");
    onApply({ city: String(form.get("city") ?? ""),
      minBedrooms: Number(form.get("minBedrooms") ?? 0), maxPrice });
  }

  return (
    <form noValidate onSubmit={handleSubmit} aria-labelledby="filters-heading"
      className="rounded-xl border border-slate-300 bg-white p-6 text-slate-900">
      <h2 id="filters-heading" className="mb-4 text-2xl font-semibold">Search filters</h2>
      <div className="grid items-end gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div>
          <label htmlFor="lab2-city" className="mb-2 block font-medium">City</label>
          <select id="lab2-city" name="city" className={controlClass} defaultValue="">
            <option value="">All cities</option>
            {cities.map((city) => <option key={city} value={city}>{city}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="lab2-bedrooms" className="mb-2 block font-medium">Minimum bedrooms</label>
          <select id="lab2-bedrooms" name="minBedrooms" className={controlClass} defaultValue="0">
            <option value="0">Any</option>
            <option value="2">2 or more</option>
            <option value="3">3 or more</option>
            <option value="4">4 or more</option>
          </select>
        </div>
        <div>
          <label htmlFor="lab2-price" className="mb-2 block font-medium">Maximum price (USD)</label>
          <input ref={priceRef} id="lab2-price" name="maxPrice" type="number" min="0.01" step="any"
            aria-invalid={Boolean(error)} aria-describedby={error ? "price-help price-error" : "price-help"}
            className={controlClass} />
        </div>
        <button type="submit" className="min-h-11 rounded-md bg-blue-800 px-4 py-2 font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-800">
          Apply filters
        </button>
      </div>
      <p id="price-help" className="mt-3 text-sm text-slate-700">Leave maximum price blank for any price. Filters apply when you submit.</p>
      {error && <p id="price-error" role="alert" className="mt-2 font-medium text-red-800">{error}</p>}
    </form>
  );
}
