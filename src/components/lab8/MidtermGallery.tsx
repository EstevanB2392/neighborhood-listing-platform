"use client";
import Image from "next/image";
import {useEffect,useState} from "react";
import SearchFilters from "@/components/lab2/SearchFilters";
import ContextSponsor from "./ContextSponsor";
import {filterProperties} from "@/lib/lab2-filters";
import {decodeMidtermListings} from "@/lib/lab8-data";
import type {MidtermProperty} from "@/lib/lab8-data";
import type {PropertyFilters} from "@/types";
import {demoPropertyIds} from "@/lib/lab6-fixture";
type View={state:"loading"}|{state:"error"}|{state:"ready";properties:MidtermProperty[]};
const money=new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0});
function Card({property}:{property:MidtermProperty}){
 const [saved,setSaved]=useState(false),[broken,setBroken]=useState(false);
 return <article aria-labelledby={`listing-${property.id}`} className="min-w-0 rounded-xl border border-slate-300 bg-white p-5">
  {broken?<div role="img" aria-label="Property illustration unavailable" className="flex aspect-[8/5] items-center justify-center rounded bg-slate-100 p-3 text-center">Property illustration unavailable</div>:
   <Image src={property.imageUrl} alt={property.imageAlt} width={640} height={400} unoptimized
    className="aspect-[8/5] h-auto w-full rounded object-contain" onError={()=>setBroken(true)}/>}
  <h3 id={`listing-${property.id}`} className="mt-4 text-xl font-semibold">{property.address}</h3>
  <address className="not-italic">{property.city}, CA {property.zip}</address>
  <p className="my-2 font-semibold">{money.format(property.price)} USD sale price</p>
  <p>{property.bedrooms} bedrooms · {property.bathrooms} bathrooms · {property.sqft.toLocaleString("en-US")} square feet</p>
  <details className="my-3"><summary className="min-h-11 cursor-pointer rounded py-2 font-medium underline focus-visible:outline-2">Property details</summary><p>{property.description}</p></details>
  <button type="button" aria-pressed={saved} aria-label={`Favorite ${property.address}`}
   className="min-h-11 rounded bg-blue-800 px-4 py-2 text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-800"
   onClick={()=>setSaved(v=>!v)}>{saved?"Favorited":"Favorite"}</button>
  <ContextSponsor propertyId={property.id}/>
 </article>;
}
export default function MidtermGallery(){
 const [view,setView]=useState<View>({state:"loading"}),[attempt,setAttempt]=useState(0);
 const [filters,setFilters]=useState<PropertyFilters>({city:"",minBedrooms:0,maxPrice:null});
 useEffect(()=>{
  const controller=new AbortController();
  fetch("/api/lab5/listings",{credentials:"same-origin",cache:"no-store",
   signal:AbortSignal.any([controller.signal,AbortSignal.timeout(10000)]),
  }).then(async response=>{
   if(!response.ok)throw new Error("Listings unavailable");
   const properties=decodeMidtermListings(await response.json()).filter(row=>demoPropertyIds.includes(row.id));
   if(!controller.signal.aborted)setView({state:"ready",properties});
  }).catch(()=>{if(!controller.signal.aborted)setView({state:"error"});});
  return()=>controller.abort();
 },[attempt]);
 if(view.state==="loading")return <p role="status">Loading listings…</p>;
 if(view.state==="error")return <section aria-label="Listing availability">
  <p role="alert">Listings are temporarily unavailable. Please try again.</p>
  <button type="button" className="mt-4 min-h-11 rounded bg-blue-800 px-4 py-2 text-white focus-visible:outline-2 focus-visible:outline-offset-4"
   onClick={()=>{setView({state:"loading"});setAttempt(n=>n+1);}}>Try again</button>
 </section>;
 const cities=[...new Set(view.properties.map(p=>p.city))].sort();
 const visible=filterProperties(view.properties,filters) as MidtermProperty[];
 return <>
  <SearchFilters cities={cities} onApply={setFilters}/>
  <section className="mt-6" aria-labelledby="results-heading">
   <h2 id="results-heading" className="text-2xl font-semibold">Available properties</h2>
   <p role="status" className="my-4">{visible.length} {visible.length===1?"property":"properties"} found.</p>
   {visible.length?<div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3" data-testid="property-grid">
    {visible.map(property=><Card key={property.id} property={property}/>)}
   </div>:<div><p>No properties match. Clear your filters to see available properties.</p>
    <aside className="mt-4 rounded border p-4" aria-label="Community message"><h3 className="font-semibold">Community message</h3><p>Explore local resources while you adjust your search. No sponsored placement is shown for an empty result.</p></aside>
   </div>}
  </section>
 </>;
}
