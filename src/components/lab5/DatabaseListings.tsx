"use client";
import { useEffect, useState } from "react";
type Listing = {
 id: string; address: string; city: string; state: string; zip: string;
 price_usd: number; bedrooms: number; bathrooms: number; sqft: number; description: string;
};
type View = {state: "loading"} | {state: "error"} | {state: "ready"; listings: Listing[]};
const price = new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0});
export default function DatabaseListings() {
 const [view,setView] = useState<View>({state:"loading"});
 const [attempt,setAttempt] = useState(0);
 useEffect(() => {
  const controller = new AbortController();
  fetch("/api/lab5/listings",{signal:AbortSignal.any([controller.signal,AbortSignal.timeout(10000)]),cache:"no-store"})
   .then(async response => {
    if (!response.ok) throw new Error("Unable to load listings");
    const body = await response.json();
    if (!Array.isArray(body.listings)) throw new Error("Invalid response");
    if (!controller.signal.aborted) setView({state:"ready",listings:body.listings});
   })
   .catch(() => {if (!controller.signal.aborted) setView({state:"error"});});
  return () => controller.abort();
 },[attempt]);
 if (view.state === "loading") return <p role="status">Loading listings…</p>;
 if (view.state === "error") return <div>
  <p role="alert">Listings are temporarily unavailable. Please try again.</p>
  <button className="mt-3 rounded bg-slate-900 px-4 py-2 text-white focus-visible:outline-2 focus-visible:outline-offset-4"
   onClick={() => {setView({state:"loading"});setAttempt(n => n+1);}}>Try again</button>
 </div>;
 if (!view.listings.length) return <p role="status">No approved listings are available yet.</p>;
 return <>
  <p role="status" className="mb-4">{view.listings.length} approved listings</p>
  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
   {view.listings.map(listing => <article key={listing.id} className="rounded border border-slate-300 bg-white p-5">
    <h2 className="text-xl font-semibold">{listing.address}</h2>
    <p>{listing.city}, {listing.state} {listing.zip}</p>
    <p className="my-2 font-bold">{price.format(listing.price_usd)} USD</p>
    <dl className="grid grid-cols-2 gap-2">
     <dt>Bedrooms</dt><dd>{listing.bedrooms}</dd>
     <dt>Bathrooms</dt><dd>{listing.bathrooms}</dd>
     <dt>Square feet</dt><dd>{listing.sqft.toLocaleString("en-US")}</dd>
    </dl>
    <p className="mt-3">{listing.description}</p>
   </article>)}
  </div>
 </>;
}
