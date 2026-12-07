import test from "node:test";
import assert from "node:assert/strict";
import {validateCreateListing,validatePatchListing,normalizeListing} from "../src/lib/lab5-validation.ts";
const listing={address:"100 Fictional Lane",city:"Los Angeles",state:"CA",zip:"90026",
 price_usd:725000,bedrooms:0,bathrooms:0,sqft:700,description:"Fictional classroom example listing."};
test("accepts intentional zeros and decimal USD prices",()=>{
 assert.equal(validateCreateListing({...listing,price_usd:0.29}),true);
});
test("rejects ownership, approval and unknown fields",()=>{
 for(const extra of [{owner_id:"forged"},{status:"approved"},{created_at:"forged"},{role:"admin"}])
  assert.equal(validateCreateListing({...listing,...extra}),false);
});
test("rejects invalid numeric, ZIP and missing fields without coercion",()=>{
 for(const extra of [{price_usd:"725000"},{price_usd:-1},{price_usd:NaN},{price_usd:Infinity},
  {price_usd:1.001},{zip:"9002"},{bedrooms:1.5},{sqft:0},{address:" "},{description:"short"}])
  assert.equal(validateCreateListing({...listing,...extra}),false);
 const {zip,...missing}=listing;
 assert.equal(validateCreateListing(missing),false);
 assert.equal(zip,"90026");
});
test("PATCH requires a nonempty allowlisted object; normalized whitespace is revalidated",()=>{
 assert.equal(validatePatchListing({description:"An updated fictional description."}),true);
 for(const body of [{},{owner_id:"forged"},[],null]) assert.equal(validatePatchListing(body),false);
 assert.equal(validateCreateListing(normalizeListing({...listing,address:"    a    "})),false);
});
