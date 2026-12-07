import DatabaseListings from "@/components/lab5/DatabaseListings";
export default function Lab5Page() {
 return <main className="mx-auto max-w-6xl min-h-screen bg-slate-50 p-6 text-slate-950">
  <h1 className="text-3xl font-bold">Neighborhood listings</h1>
  <p className="my-4">Fictional California properties for a classroom demonstration. Prices are USD sale prices.</p>
  <DatabaseListings />
 </main>;
}
