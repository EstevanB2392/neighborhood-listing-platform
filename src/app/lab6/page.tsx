import SponsorPlacement from "@/components/lab6/SponsorPlacement";
import {demoPropertyIds} from "@/lib/lab6-fixture";
import {loadDemoSelections} from "@/lib/lab6-server";
export const dynamic="force-dynamic";
export default async function Lab6Page(){
 let entries:Awaited<ReturnType<typeof loadDemoSelections>>=[];
 let unavailable=false;
 try{entries=await loadDemoSelections();}
 catch{unavailable=true;}
 return <main className="mx-auto min-h-screen max-w-6xl bg-slate-50 p-6 text-slate-950">
  <h1 className="text-3xl font-bold">Contextual local sponsors</h1>
  <p className="my-4">Three fictional properties demonstrate exact ZIP coverage, configured service-area coverage, and a community fallback. No personal targeting is used.</p>
  {unavailable?<p role="alert">Listings and sponsor information are temporarily unavailable. Please try again later.</p>:
  <div className="grid gap-5 lg:grid-cols-3">{entries.map((entry,index)=>entry?<article key={entry.property.id} className="rounded border border-slate-300 bg-white p-5">
   <h2 className="text-xl font-semibold">{entry.property.address}</h2>
   <p>{entry.property.city} {entry.property.zip}</p>
   <p className="mt-2">{entry.property.description}</p>
   <SponsorPlacement propertyId={entry.property.id} selection={entry.selection}/>
  </article>:<p key={demoPropertyIds[index]}>Fictional demonstration property is not available.</p>)}</div>}
  <p className="mt-6 text-sm">Sponsor selection uses only property ZIP, placement, campaign dates, approval, activity and fixed priority/ID ordering. Coverage records are synthetic and do not verify real-world service areas.</p>
 </main>;
}
