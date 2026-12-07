import Ajv from "ajv";

const ajv = new Ajv({allErrors: true, multipleOfPrecision: 8, strict: true, coerceTypes: false, removeAdditional: false});
export type ListingInput = {
 address: string; city: string; state: "CA"; zip: string; price_usd: number;
 bedrooms: number; bathrooms: number; sqft: number; description: string;
};
const properties = {
 address: {type: "string", minLength: 5, maxLength: 200, pattern: "\\S"},
 city: {type: "string", minLength: 2, maxLength: 100, pattern: "\\S"},
 state: {type: "string", const: "CA"},
 zip: {type: "string", pattern: "^[0-9]{5}$"},
 price_usd: {type: "number", minimum: 0, maximum: 9999999999.99, multipleOf: 0.01},
 bedrooms: {type: "integer", minimum: 0, maximum: 100},
 bathrooms: {type: "number", minimum: 0, maximum: 100, multipleOf: 0.01},
 sqft: {type: "integer", minimum: 1, maximum: 10000000},
 description: {type: "string", minLength: 20, maxLength: 2000, pattern: "\\S"},
} as const;
export const validateCreateListing = ajv.compile<ListingInput>({
 type: "object", additionalProperties: false, properties, required: Object.keys(properties),
});
export const validatePatchListing = ajv.compile<Partial<ListingInput>>({
 type: "object", additionalProperties: false, properties, minProperties: 1,
});
export const validateApproval = ajv.compile<{status: "approved"}>({
 type: "object", additionalProperties: false, required: ["status"],
 properties: {status: {type: "string", const: "approved"}},
});
export function normalizeListing(input: unknown): unknown {
 if (!input || typeof input !== "object" || Array.isArray(input)) return input;
 return Object.fromEntries(Object.entries(input).map(([k,v]) => [k,typeof v === "string" ? v.trim() : v]));
}
export function isUuid(value: string): boolean {
 return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}
