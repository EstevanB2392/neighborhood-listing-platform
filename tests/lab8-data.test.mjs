import test from "node:test";
import assert from "node:assert/strict";
import {decodeMidtermListings} from "../src/lib/lab8-data.ts";
const row={id:"60000000-0000-4000-8000-000000000001",address:"100 Fictional Echo Way",city:"Los Angeles",state:"CA",zip:"90026",price_usd:725000,bedrooms:3,bathrooms:2,sqft:1400,description:"A fictional classroom listing."};
test("adapts public database rows without leaking extra fields",()=>{
 const [value]=decodeMidtermListings({listings:[{...row,owner_id:"private",internal_review_notes:"private"}]});
 assert.equal(value.price,725000);assert.equal(value.zip,"90026");assert.equal(value.sqft,1400);
 assert.equal("owner_id" in value,false);assert.equal("internal_review_notes" in value,false);
 assert.match(value.imageAlt,/Illustration/);
});
test("empty listings remain a legitimate empty response",()=>assert.deepEqual(decodeMidtermListings({listings:[]}),[]));
test("rejects malformed, duplicated, oversized and nonfinite listing responses",()=>{
 for(const body of [null,{}, {listings:"bad"},{listings:[row,row]},{listings:Array(51).fill(row)},
  ...[{price_usd:"725000"},{price_usd:NaN},{price_usd:Infinity},{zip:"bad"},{sqft:0},{state:"NY"},{bedrooms:1.5}].map(patch=>({listings:[{...row,...patch}]}))])
  assert.throws(()=>decodeMidtermListings(body),/Invalid listing response/);
});
