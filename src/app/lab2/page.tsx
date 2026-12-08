import type { Metadata } from "next";
import ListingGallery from "@/components/lab2/ListingGallery";
import SponsorBanner from "@/components/lab2/SponsorBanner";
import { properties, sponsor } from "@/data/lab2";

export const metadata: Metadata = {
  title: "Property component gallery | Neighborhood Listing Platform",
  description: "A responsive demonstration of property listings, labeled search filters, and a neighborhood sponsor.",
};

export default function Lab2Page() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <a href="#lab2-main" className="sr-only rounded bg-white p-3 text-blue-800 focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus-visible:outline-2 focus-visible:outline-blue-800">Skip to main content</a>
      <main id="lab2-main" tabIndex={-1} className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
        <header>
          <h1 className="text-3xl font-bold">Neighborhood property gallery</h1>
          <p className="mt-3 max-w-3xl text-slate-700">Explore three fictional listings and try the search filters. Images are illustrations, the sponsor is fictional, and favorites last only while the card remains on screen.</p>
        </header>
        <ListingGallery properties={properties} />
        <SponsorBanner sponsor={sponsor} />
        <section aria-labelledby="details-heading">
          <h2 id="details-heading" className="mb-4 text-2xl font-semibold">Property details</h2>
          <div className="space-y-4">
            {properties.map((property) => (
              <section key={property.id} id={`details-${property.id}`} tabIndex={-1}
                aria-labelledby={`details-heading-${property.id}`}
                className="scroll-mt-6 rounded-xl border border-slate-300 bg-white p-5 focus-visible:outline-2 focus-visible:outline-blue-800">
                <h3 id={`details-heading-${property.id}`} className="text-xl font-semibold">{property.address}</h3>
                <p className="mt-2 text-slate-700">{property.description}</p>
              </section>
            ))}
          </div>
        </section>
        <section id="sponsor-details" tabIndex={-1} aria-labelledby="sponsor-details-heading"
          className="scroll-mt-6 rounded-xl border border-slate-300 bg-white p-6 focus-visible:outline-2 focus-visible:outline-blue-800">
          <h2 id="sponsor-details-heading" className="text-2xl font-semibold">About {sponsor.name}</h2>
          <p className="mt-2 text-slate-700">Community Market is a fictional sponsor used to demonstrate clear advertising labels and descriptive links. No actual sponsorship or business endorsement is represented.</p>
        </section>
      </main>
    </div>
  );
}
