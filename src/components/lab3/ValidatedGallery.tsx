import Link from "next/link";
import ListingGallery from "@/components/lab2/ListingGallery";
import SponsorBanner from "@/components/lab2/SponsorBanner";
import { getGalleryData } from "@/lib/lab3-contract";

const amenityLabels: Record<string, string> = {
  parking: "Parking", laundry: "Laundry", wheelchair_access: "Wheelchair access (synthetic attribute; not verified)", garden: "Garden", balcony: "Balcony",
};

export default function ValidatedGallery({ input }: { input: unknown }) {
  const result = getGalleryData(input);
  if (!result.valid) {
    return (
      <section aria-labelledby="rejected-heading" className="rounded-xl border border-red-800 bg-white p-6 text-slate-900">
        <h2 id="rejected-heading" className="text-2xl font-semibold">Listing data could not be loaded</h2>
        <p className="mt-3">The input failed validation. No property cards, sponsor banners, or voice summaries were created from it.</p>
        <ul className="my-4 list-inside list-disc space-y-2">
          {result.errors.map((error, index) => <li key={`${error.path}-${error.keyword}-${index}`}><code>{error.path}</code>: {error.message}</li>)}
        </ul>
        <Link href="/lab3" className="rounded text-blue-800 underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-800">Open the valid dataset demonstration</Link>
      </section>
    );
  }
  const { data } = result;
  return (
    <>
      <p className="rounded-lg border border-green-800 bg-white p-4">Validated {data.properties.length} fictional properties, {data.sponsors.length} sponsors, and {data.relationships.length} property-sponsor relationships.</p>
      <ListingGallery properties={data.properties} />
      <section aria-labelledby="details-heading">
        <h2 id="details-heading" className="mb-4 text-2xl font-semibold">Validated property details</h2>
        <div className="space-y-4">
          {data.records.map((property) => (
            <section key={property.property_id} id={`details-${property.property_id}`} tabIndex={-1}
              aria-labelledby={`details-heading-${property.property_id}`}
              className="scroll-mt-6 rounded-xl border border-slate-300 bg-white p-5 focus-visible:outline-2 focus-visible:outline-blue-800">
              <h3 id={`details-heading-${property.property_id}`} className="text-xl font-semibold">{property.address_line1}</h3>
              <p className="mt-2">{property.city}, {property.state} {property.zip_code}</p>
              <p className="mt-2">{property.description}</p>
              <p className="mt-2">{property.square_feet.toLocaleString("en-US")} square feet</p>
              <p className="mt-2">Amenities: {property.amenities.length ? property.amenities.map((amenity) => amenityLabels[amenity]).join(", ") : "None listed"}.</p>
              <p className="mt-2">Local sponsors: {property.local_sponsors.length ? property.local_sponsors.map((id) => data.sponsors.find((sponsor) => sponsor.id === id)?.name).join(", ") : "None listed"}.</p>
            </section>
          ))}
        </div>
      </section>
      {data.sponsors.map((sponsor) => <SponsorBanner key={sponsor.id} sponsor={sponsor} />)}
      <section aria-labelledby="sponsor-details-heading">
        <h2 id="sponsor-details-heading" className="mb-4 text-2xl font-semibold">Fictional sponsor details</h2>
        <div className="space-y-4">
          {data.sponsors.map((sponsor) => (
            <section key={sponsor.id} id={`details-${sponsor.id}`} tabIndex={-1} aria-labelledby={`details-heading-${sponsor.id}`}
              className="scroll-mt-6 rounded-xl border border-slate-300 bg-white p-5 focus-visible:outline-2 focus-visible:outline-blue-800">
              <h3 id={`details-heading-${sponsor.id}`} className="text-xl font-semibold">{sponsor.name}</h3>
              <p className="mt-2">{sponsor.description}</p>
            </section>
          ))}
        </div>
      </section>
      <section aria-labelledby="voice-heading">
        <h2 id="voice-heading" className="mb-4 text-2xl font-semibold">Voice-response text from validated facts</h2>
        <p className="mb-4">These summaries demonstrate data preparation; no microphone or speech service is used.</p>
        <ul className="space-y-3">{data.voiceSummaries.map((summary) => <li key={summary.property_id} className="rounded-lg border border-slate-300 bg-white p-4">{summary.text}</li>)}</ul>
      </section>
    </>
  );
}
