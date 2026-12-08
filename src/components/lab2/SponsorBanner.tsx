import type { Sponsor } from "@/types";

export default function SponsorBanner({ sponsor }: { sponsor: Sponsor }) {
  return (
    <aside aria-labelledby={`sponsor-${sponsor.id}`} className="rounded-xl border border-slate-300 bg-white p-6 text-slate-900">
      <p className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-700">Sponsored</p>
      <h2 id={`sponsor-${sponsor.id}`} className="text-xl font-semibold">{sponsor.name}</h2>
      <p className="mt-2 text-slate-700">{sponsor.description}</p>
      <a href={sponsor.href} className="mt-3 inline-block rounded text-blue-800 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-800">
        Learn about {sponsor.name}
      </a>
    </aside>
  );
}
