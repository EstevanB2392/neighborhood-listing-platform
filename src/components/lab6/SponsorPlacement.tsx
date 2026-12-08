"use client";
import {useEffect,useRef} from "react";
import type {Selection} from "@/lib/lab6-matching";
export default function SponsorPlacement({propertyId,selection}:{propertyId:string;selection:Selection|null}){
 const container=useRef<HTMLElement>(null),sent=useRef(false);
 useEffect(()=>{
  const element=container.current;
  if(!selection || !element || sent.current || !("IntersectionObserver" in window))return;
  let timer:ReturnType<typeof setTimeout>|undefined;
  const observer=new IntersectionObserver(entries=>{
   const visible=entries.some(entry=>entry.isIntersecting && entry.intersectionRatio>=0.5);
   if(!visible){clearTimeout(timer);timer=undefined;return;}
   if(sent.current || timer)return;
   timer=setTimeout(()=>{
    timer=undefined;
    if(sent.current || document.visibilityState!=="visible")return;
    sent.current=true;
    observer.disconnect();
    void fetch("/api/lab6/impressions",{method:"POST",headers:{"Content-Type":"application/json"},
     body:JSON.stringify({propertyId,campaignId:selection.campaignId}),
     signal:AbortSignal.timeout(8000),referrerPolicy:"no-referrer",credentials:"same-origin",
    }).catch(()=>{/* Diagnostics never block access or retry indefinitely. */});
   },500);
  },{threshold:[0,0.5]});
  observer.observe(element);
  return()=>{clearTimeout(timer);observer.disconnect();};
 },[propertyId,selection]);
 if(!selection)return <aside className="mt-4 rounded border border-slate-300 bg-slate-100 p-4" aria-label="Community message">
  <h3 className="font-semibold">Community message</h3>
  <p>No eligible sponsor for this placement. Explore local resources and verify information before making decisions.</p>
 </aside>;
 return <aside ref={container} className="mt-4 rounded border border-blue-300 bg-blue-50 p-4" aria-labelledby={`partner-${propertyId}`}>
  <p className="text-sm font-bold uppercase">Sponsored</p>
  <h3 id={`partner-${propertyId}`} className="mt-1 text-lg font-semibold">{selection.name}</h3>
  <p>{selection.description}</p>
  <p className="mt-2 text-sm">{selection.match==="exact"?"Matches this property's ZIP.":"Matches an explicitly configured service-area ZIP; no distance is inferred."}</p>
  <a className="mt-3 inline-block rounded text-blue-900 underline focus-visible:outline-2 focus-visible:outline-offset-4"
   href={`/api/lab6/click?propertyId=${propertyId}&campaignId=${selection.campaignId}`}
   rel="sponsored noreferrer" referrerPolicy="no-referrer">Visit {selection.name}</a>
 </aside>;
}
