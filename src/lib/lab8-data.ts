import type {Property} from "@/types";
export type MidtermProperty=Property & {zip:string;sqft:number};
function object(v:unknown):v is Record<string,unknown>{return typeof v==="object" && v!==null && !Array.isArray(v);}
function text(v:unknown):v is string{return typeof v==="string" && v.trim().length>0;}
function number(v:unknown):v is number{return typeof v==="number" && Number.isFinite(v) && v>=0;}
export function decodeMidtermListings(input:unknown):MidtermProperty[]{
 if(!object(input) || !Array.isArray(input.listings) || input.listings.length>50)throw new Error("Invalid listing response");
 const ids=new Set<string>();
 return input.listings.map(row=>{
  if(!object(row) || !text(row.id) || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(row.id) ||
   ids.has(row.id) || !text(row.address) || !text(row.city) || row.state!=="CA" || typeof row.zip!=="string" || !/^[0-9]{5}$/.test(row.zip) ||
   !number(row.price_usd) || !number(row.bedrooms) || !Number.isInteger(row.bedrooms) || !number(row.bathrooms) ||
   !number(row.sqft) || !Number.isInteger(row.sqft) || row.sqft<1 || !text(row.description))throw new Error("Invalid listing response");
  ids.add(row.id);
  return {id:row.id,address:row.address,city:row.city,zip:row.zip,price:row.price_usd,
   bedrooms:row.bedrooms,bathrooms:row.bathrooms,sqft:row.sqft,description:row.description,
   imageUrl:"/midterm-house.svg",imageAlt:"Illustration of a fictional house; not a photograph of this property."};
 });
}
