import PropertyCard from "@/components/PropertyCard";

const features = [
  { title: "Listings", description: "Explore neighborhood properties and compare their location, price, and features." },
  { title: "Neighborhood sponsors", description: "Discover the local businesses and organizations that support the neighborhood." },
  { title: "Voice help", description: "Plan for voice-assisted guidance that makes finding neighborhood information easier." },
];

const sampleProperty = {
  id: 1,
  address: "123 Elm Street",
  city: "Los Angeles, CA",
  price: 725000,
  bedrooms: 3,
  bathrooms: 2,
  imageUrl: "/property-placeholder.svg",
};

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 p-6 text-slate-900 md:p-10">
      <div className="mx-auto max-w-4xl space-y-10">
        <header>
          <h1 className="text-3xl font-bold">Neighborhood Listing Platform</h1>
          <p className="mt-3 text-slate-700">
            A project for exploring local properties, connecting with neighborhood
            sponsors, and planning accessible voice-assisted help.
          </p>
        </header>

        <section aria-labelledby="features-heading">
          <h2 id="features-heading" className="mb-4 text-2xl font-semibold">Platform features</h2>
          <p className="mb-4 text-slate-700">These cards describe the project scope; sponsor and voice features are planned.</p>
          <ul className="grid gap-4 md:grid-cols-3">
            {features.map((feature) => (
              <li key={feature.title} className="rounded-xl border border-slate-200 bg-white p-5">
                <h3 className="text-lg font-semibold">{feature.title}</h3>
                <p className="mt-2 text-slate-700">{feature.description}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="listings-heading">
          <h2 id="listings-heading" className="mb-4 text-2xl font-semibold">Sample listing</h2>
          <p className="mb-4 text-slate-700">Demonstration data with an illustrative placeholder image.</p>
          <PropertyCard property={sampleProperty} />
        </section>
      </div>
    </main>
  );
}
