import type {Metadata} from "next";
import MidtermGallery from "@/components/lab8/MidtermGallery";
export const metadata:Metadata={title:"Neighborhood Listings — Midterm",description:"Explore fictional property listings and clearly disclosed local sponsors."};
export default function MidtermPage(){
 return <div className="min-h-screen bg-slate-50 text-slate-950">
  <a href="#midterm-content" className="sr-only z-10 rounded bg-white p-3 focus:not-sr-only focus:fixed focus:left-3 focus:top-3">Skip to listings</a>
  <header className="border-b border-slate-300 bg-white"><div className="mx-auto max-w-7xl px-6 py-5">
   <p className="font-semibold">Neighborhood Listings</p>
   <nav aria-label="Main navigation"><a className="inline-block min-h-11 rounded py-2 text-blue-800 underline focus-visible:outline-2" href="/midterm">Browse properties</a></nav>
  </div></header>
  <main id="midterm-content" className="mx-auto max-w-7xl p-6" tabIndex={-1}>
   <h1 className="text-3xl font-bold">Find a place in the neighborhood</h1>
   <p className="my-4">Classroom demonstration with fictional California properties, USD sale prices and synthetic sponsor coverage. House images are illustrations.</p>
   <MidtermGallery/>
  </main>
  <footer className="mx-auto max-w-7xl px-6 py-5 text-sm">Favorites last only while a card stays open. Sponsor choices use property context, not personal profiling.</footer>
 </div>;
}
