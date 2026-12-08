import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validateDataset, validateProperty, parseDataset, getGalleryData } from "../src/lib/lab3-contract.ts";

const read = (name) => JSON.parse(readFileSync(new URL(`../${name}`, import.meta.url), "utf8"));
const seed = read("data/seed/listings.json");
const fixture = (name) => read(`data/fixtures/${name}.json`);

test("a valid property passes the record schema", () => {
  assert.equal(validateProperty(fixture("valid-property")).valid, true);
});
for (const [name, keyword] of [["missing-id", "required"], ["negative-price", "minimum"], ["bad-zip", "pattern"], ["unknown-field", "additionalProperties"]]) {
  test(`${name} fails for ${keyword}`, () => {
    const input = fixture(name);
    const before = structuredClone(input);
    const result = validateProperty(input);
    assert.equal(result.valid, false);
    assert(result.errors.some((error) => error.keyword === keyword));
    assert.equal(result.data, null);
    assert.deepEqual(input, before);
  });
}

test("all five generated records pass both schema and relationship checks", () => {
  const result = validateDataset(seed);
  assert.equal(result.valid, true);
  assert.equal(result.data.properties.length, 5);
  assert.equal(result.data.sponsors.length, 2);
});

test("duplicate property IDs fail even when entire objects differ", () => {
  const input = structuredClone(seed);
  input.properties[1].property_id = input.properties[0].property_id;
  const result = validateDataset(input);
  assert.equal(result.valid, false);
  assert(result.errors.some((error) => error.keyword === "uniquePropertyId"));
});
test("duplicate sponsor IDs fail", () => {
  const input = structuredClone(seed);
  input.sponsors[1].sponsor_id = input.sponsors[0].sponsor_id;
  const result = validateDataset(input);
  assert.equal(result.valid, false);
  assert(result.errors.some((error) => error.keyword === "uniqueSponsorId"));
});
test("dangling sponsor references fail", () => {
  const input = structuredClone(seed);
  input.properties[0].local_sponsors = ["sponsor-999"];
  const result = validateDataset(input);
  assert.equal(result.valid, false);
  assert(result.errors.some((error) => error.keyword === "sponsorReference"));
});
test("duplicate sponsor references and unknown amenities fail schema validation", () => {
  const duplicate = structuredClone(seed);
  duplicate.properties[0].local_sponsors = ["sponsor-001", "sponsor-001"];
  assert(validateDataset(duplicate).errors.some((error) => error.keyword === "uniqueItems"));
  const amenity = structuredClone(seed);
  amenity.properties[0].amenities.push("uncontrolled-token");
  assert(validateDataset(amenity).errors.some((error) => error.keyword === "enum"));
});
test("numbers are not coerced and nonfinite values are rejected", () => {
  const stringPrice = structuredClone(seed);
  stringPrice.properties[0].price = "895000";
  assert.equal(validateDataset(stringPrice).valid, false);
  assert.equal(stringPrice.properties[0].price, "895000");
  const infinite = structuredClone(seed);
  infinite.properties[0].price = Infinity;
  assert.equal(validateDataset(infinite).valid, false);
});
test("zero price, bedrooms, and bathrooms remain intentional valid edge cases", () => {
  const input = structuredClone(seed);
  Object.assign(input.properties[0], { price: 0, bedrooms: 0, bathrooms: 0 });
  assert.equal(validateDataset(input).valid, true);
  input.properties[0].square_feet = 0;
  assert.equal(validateDataset(input).valid, false);
});
test("unsafe sponsor destinations and extra sponsor/root fields fail", () => {
  const badUrl = structuredClone(seed);
  badUrl.sponsors[0].href = "javascript:alert(1)";
  assert.equal(validateDataset(badUrl).valid, false);
  const sponsorExtra = structuredClone(seed);
  sponsorExtra.sponsors[0].secret = "unexpected";
  assert.equal(validateDataset(sponsorExtra).valid, false);
  assert.equal(validateDataset({ ...seed, extra: true }).valid, false);
});
test("malformed JSON and the original wrapped responses fail without repair", () => {
  assert.equal(parseDataset("{not json").errors[0].keyword, "jsonSyntax");
  assert.equal(validateDataset(read("data/generated/ai-studio-attempt-1.raw.json")).valid, false);
  assert.equal(validateDataset(read("data/generated/ai-studio-attempt-2.raw.json")).valid, false);
});
test("exactly five records are required by the fixture envelope", () => {
  const input = structuredClone(seed);
  input.properties.pop();
  assert(validateDataset(input).errors.some((error) => error.keyword === "minItems"));
});
test("validated projection produces cards, joins, and fact-based summaries", () => {
  const result = getGalleryData(seed);
  assert.equal(result.valid, true);
  assert.equal(result.data.properties.length, 5);
  assert.equal(result.data.relationships.length, 7);
  assert.equal(result.data.sponsors.length, 2);
  assert.equal(result.data.voiceSummaries.length, 5);
  assert(result.data.voiceSummaries[0].text.includes("1640") || result.data.voiceSummaries[0].text.includes("1,640"));
  assert.equal(result.data.properties[0].id, seed.properties[0].property_id);
  assert.equal(result.data.properties[0].imageAlt, seed.properties[0].image_alt);
});
test("invalid records produce no projected data for the interface", () => {
  const result = getGalleryData(fixture("rejected-dataset"));
  assert.equal(result.valid, false);
  assert.equal(result.data, null);
  assert(result.errors.some((error) => error.keyword === "required"));
});
