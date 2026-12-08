import type { Metadata } from "next";
import ValidatedGallery from "@/components/lab3/ValidatedGallery";
import rejected from "../../../../data/fixtures/rejected-dataset.json";

export const metadata: Metadata = { title: "Rejected data demonstration | Neighborhood Listing Platform" };

export default function RejectedDatasetPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <h1 className="text-3xl font-bold">Invalid dataset demonstration</h1>
        <p>This fixed fictional fixture deliberately omits a property ID. The entire dataset is rejected before rendering listings.</p>
        <ValidatedGallery input={rejected} />
      </div>
    </main>
  );
}
