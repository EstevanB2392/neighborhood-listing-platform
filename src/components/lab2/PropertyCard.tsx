"use client";

import Image from "next/image";
import { useState } from "react";
import type { Property } from "@/types";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", maximumFractionDigits: 0,
});

export default function PropertyCard({ property }: { property: Property }) {
  const [saved, setSaved] = useState(false);
  const headingId = `property-${property.id}`;

  return (
    <article aria-labelledby={headingId} className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-300 bg-white shadow-sm">
      <div className="relative aspect-[8/5]">
        <Image src={property.imageUrl} alt={property.imageAlt} fill
          sizes="(min-width: 1280px) 384px, (min-width: 768px) 50vw, 100vw"
          className="object-cover" />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <h3 id={headingId} className="text-xl font-semibold text-slate-900">{property.address}</h3>
        <address className="not-italic text-slate-700">{property.address}, {property.city}, CA</address>
        <p className="text-lg font-semibold text-slate-900">{currency.format(property.price)}</p>
        <ul aria-label="Property facts" className="flex flex-wrap gap-4 text-slate-700">
          <li>{property.bedrooms} bedrooms</li>
          <li>{property.bathrooms} bathrooms</li>
        </ul>
        <div className="mt-auto flex flex-wrap items-center gap-4 pt-2">
          <a href={`#details-${property.id}`}
            aria-label={`View details for ${property.address}`}
            className="rounded text-blue-800 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-800">
            View details
          </a>
          <button type="button" aria-pressed={saved}
            aria-label={`Favorite property at ${property.address}`}
            onClick={() => setSaved((previous) => !previous)}
            className="min-h-11 rounded-md bg-blue-800 px-4 py-2 text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-800">
            {saved ? "Favorited" : "Favorite"}
          </button>
        </div>
      </div>
    </article>
  );
}
