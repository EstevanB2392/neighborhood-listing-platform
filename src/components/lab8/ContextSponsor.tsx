"use client";
import {useEffect,useState} from "react";
import SponsorPlacement from "@/components/lab6/SponsorPlacement";
import {safeDestination} from "@/lib/lab6-matching";
import type {Selection} from "@/lib/lab6-matching";
type View={state:"loading"}|{state:"error"}|{state:"ready";selection:Selection|null};
function selection(value:unknown):Selection|null{
 if(value===null)return null;
 if(!value || typeof value!=="object" || Array.isArray(value))throw new Error("Invalid sponsor");
 const v=value as Record<string,unknown>;
 for(const k of ["campaignId","sponsorId","name","description","href"])if(typeof v[k]!=="string")throw new Error("Invalid sponsor");
 const href=safeDestination(v.href);
 if(!href || !["exact","coverage"].includes(v.match as string))throw new Error("Invalid sponsor");
 return {campaignId:v.campaignId as string,sponsorId:v.sponsorId as string,name:v.name as string,
  description:v.description as string,href,match:v.match as "exact"|"coverage"};
}
export default function ContextSponsor({propertyId}:{propertyId:string}){
 const [view,setView]=useState<View>({state:"loading"});
 useEffect(()=>{
  const controller=new AbortController();
  fetch(`/api/lab6/match?propertyId=${encodeURIComponent(propertyId)}`,{
   signal:AbortSignal.any([controller.signal,AbortSignal.timeout(10000)]),credentials:"same-origin",cache:"no-store",
  }).then(async response=>{
   if(!response.ok)throw new Error("Sponsor unavailable");
   const data=await response.json();
   const picked=selection(data.selection);
   if(!controller.signal.aborted)setView({state:"ready",selection:picked});
  }).catch(()=>{if(!controller.signal.aborted)setView({state:"error"});});
  return()=>controller.abort();
 },[propertyId]);
 if(view.state==="loading")return <p className="mt-4" role="status">Loading local partner…</p>;
 if(view.state==="error")return <p className="mt-4" role="status">Sponsor information is temporarily unavailable.</p>;
 return <SponsorPlacement propertyId={propertyId} selection={view.selection}/>;
}
