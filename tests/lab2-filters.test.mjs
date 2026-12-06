import test from "node:test";
import assert from "node:assert/strict";
import { filterProperties, parseMaxPrice } from "../src/lib/lab2-filters.ts";

const properties = [
  { id: "a", address: "123 Elm Street", city: "Los Angeles", price: 725000, bedrooms: 3, bathrooms: 2, imageUrl: "/lab2/house-placeholder.svg", imageAlt: "Illustration", description: "Sample" },
  { id: "b", address: "456 Oak Avenue", city: "Pasadena", price: 850000, bedrooms: 4, bathrooms: 3, imageUrl: "/lab2/house-placeholder.svg", imageAlt: "Illustration", description: "Sample" },
  { id: "c", address: "789 Pine Lane", city: "Los Angeles", price: 540000, bedrooms: 2, bathrooms: 1, imageUrl: "/lab2/house-placeholder.svg", imageAlt: "Illustration", description: "Sample" },
];
const defaults = { city: "", minBedrooms: 0, maxPrice: null };

test("default filters return all listings without changing the source", () => {
  const before = structuredClone(properties);
  assert.deepEqual(filterProperties(properties, defaults), properties);
  assert.deepEqual(properties, before);
});
test("city, minimum bedrooms, and inclusive price combine correctly", () => {
  const result = filterProperties(properties, { city: "Los Angeles", minBedrooms: 3, maxPrice: 725000 });
  assert.deepEqual(result.map((property) => property.id), ["a"]);
});
test("a valid combination can return no listings", () => {
  assert.deepEqual(filterProperties(properties, { city: "Pasadena", minBedrooms: 4, maxPrice: 800000 }), []);
});
test("blank and whitespace maximum prices mean no price limit", () => {
  assert.equal(parseMaxPrice(""), null);
  assert.equal(parseMaxPrice("   "), null);
});
test("a positive maximum price is parsed as a number", () => {
  assert.equal(parseMaxPrice("725000"), 725000);
  assert.equal(parseMaxPrice(" 540000.50 "), 540000.5);
});
test("zero, negative, nonnumeric, and infinite maximum prices are rejected", () => {
  for (const raw of ["0", "-1", "abc", "Infinity", "1e999", "NaN"]) {
    assert.throws(() => parseMaxPrice(raw), /greater than zero/);
  }
});
