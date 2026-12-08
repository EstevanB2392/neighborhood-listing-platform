"use client";

import { useState } from "react";
import type { Property, PropertyFilters } from "@/types";
import { filterProperties } from "@/lib/lab2-filters";
import PropertyCard from "./PropertyCard";
import SearchFilters from "./SearchFilters";

type ListingGalleryProps = { properties: Property[] };

export default function ListingGallery({ properties }: ListingGalleryProps) {
  const [filters, setFilters] = useState<PropertyFilters>({ city: "", minBedrooms: 0, maxPrice: null });
  const cities = [...new Set(properties.map((property) => property.city))].sort();
  const visibleProperties = filterProperties(properties, filters);

  return (
    <>
      <SearchFilters cities={cities} onApply={setFilters} />
      <section aria-labelledby="listings-heading">
        <h2 id="listings-heading" className="text-2xl font-semibold">Sample properties</h2>
        <p role="status" className="my-4 text-slate-700">
          {visibleProperties.length} {visibleProperties.length === 1 ? "property" : "properties"} found.
        </p>
        {visibleProperties.length > 0 ? (
          <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {visibleProperties.map((property) => (
              <li key={property.id} className="min-w-0"><PropertyCard property={property} /></li>
            ))}
          </ul>
        ) : <p className="rounded-lg border border-slate-300 bg-white p-5">No properties match. Choose All cities, Any bedrooms, and clear maximum price to show every property.</p>}
      </section>
    </>
  );
}
