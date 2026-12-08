import type { Metadata } from "next";
import Link from "next/link";
import ValidatedGallery from "@/components/lab3/ValidatedGallery";
import seed from "../../../data/seed/listings.json";

export const metadata: Metadata = { title: "Validated listing data | Neighborhood Listing Platform", description: "Five synthetic listings validated against a strict data contract before rendering." };

export default function Lab3Page() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-6">
      <div className="mx-auto max-w-7xl space-y-8">
        <header>
          <h1 className="text-3xl font-bold">Validated neighborhood listings</h1>
          <p className="mt-3">All listing and sponsor data is fictional. Runtime schema and relationship checks run before these records reach the Lab 2 components.</p>
          <Link href="/lab3/rejected" className="mt-3 inline-block rounded text-blue-800 underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-800">See how invalid data is rejected</Link>
        </header>
        <ValidatedGallery input={seed} />
      </div>
    </main>
  );
}
