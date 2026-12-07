import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import schema from "../../schemas/listing-dataset.schema.json" with { type: "json" };
import type { ListingDataset, ContractProperty } from "../types/lab3.generated";
import type { Property as GalleryProperty, Sponsor as GallerySponsor } from "../types/index";

export type ValidationIssue = { path: string; keyword: string; message: string };
export type ValidationResult<T> =
  | { valid: true; data: T; errors: [] }
  | { valid: false; data: null; errors: ValidationIssue[] };
export type PropertySponsor = { property_id: string; sponsor_id: string };
export type GalleryData = {
  properties: GalleryProperty[];
  sponsors: GallerySponsor[];
  relationships: PropertySponsor[];
  records: ContractProperty[];
  voiceSummaries: { property_id: string; text: string }[];
};

const ajv = new Ajv2020({ allErrors: true, strict: true, coerceTypes: false, removeAdditional: false, useDefaults: false });
addFormats(ajv);
const validateDatasetShape = ajv.compile<ListingDataset>(schema);
const propertyValidator = ajv.getSchema<ContractProperty>(`${schema.$id}#/$defs/property`);
if (!propertyValidator) throw new Error("Property schema was not compiled");
const validatePropertyShape = propertyValidator;

function schemaIssues(): ValidationIssue[] {
  return (validateDatasetShape.errors ?? []).map((error) => ({
    path: error.instancePath || "/", keyword: error.keyword,
    message: `${error.message ?? "Invalid value"} ${JSON.stringify(error.params)}`,
  }));
}

export function validateProperty(input: unknown): ValidationResult<ContractProperty> {
  if (!validatePropertyShape(input)) {
    return { valid: false, data: null, errors: (validatePropertyShape.errors ?? []).map((error) => ({
      path: error.instancePath || "/", keyword: error.keyword,
      message: `${error.message ?? "Invalid value"} ${JSON.stringify(error.params)}`,
    })) };
  }
  return { valid: true, data: input, errors: [] };
}

export function validateDataset(input: unknown): ValidationResult<ListingDataset> {
  if (!validateDatasetShape(input)) return { valid: false, data: null, errors: schemaIssues() };
  const errors: ValidationIssue[] = [];
  const propertyIds = new Set<string>();
  const sponsorIds = new Set<string>();
  input.sponsors.forEach((sponsor, index) => {
    if (sponsorIds.has(sponsor.sponsor_id)) errors.push({ path: `/sponsors/${index}/sponsor_id`, keyword: "uniqueSponsorId", message: "Duplicate sponsor ID" });
    sponsorIds.add(sponsor.sponsor_id);
  });
  input.properties.forEach((property, index) => {
    if (propertyIds.has(property.property_id)) errors.push({ path: `/properties/${index}/property_id`, keyword: "uniquePropertyId", message: "Duplicate property ID" });
    propertyIds.add(property.property_id);
    property.local_sponsors.forEach((id, sponsorIndex) => {
      if (!sponsorIds.has(id)) errors.push({ path: `/properties/${index}/local_sponsors/${sponsorIndex}`, keyword: "sponsorReference", message: "Sponsor ID does not exist in the catalog" });
    });
  });
  return errors.length ? { valid: false, data: null, errors } : { valid: true, data: input, errors: [] };
}

export function parseDataset(raw: string): ValidationResult<ListingDataset> {
  let input: unknown;
  try { input = JSON.parse(raw); }
  catch { return { valid: false, data: null, errors: [{ path: "/", keyword: "jsonSyntax", message: "Input is not valid JSON" }] }; }
  return validateDataset(input);
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });

export function getGalleryData(input: unknown): ValidationResult<GalleryData> {
  const result = validateDataset(input);
  if (!result.valid) return result;
  const dataset = result.data;
  return { valid: true, errors: [], data: {
    properties: dataset.properties.map((property) => ({
      id: property.property_id, address: property.address_line1,
      city: property.city,
      price: property.price, bedrooms: property.bedrooms, bathrooms: property.bathrooms,
      imageUrl: property.image_url, imageAlt: property.image_alt, description: property.description,
    })),
    sponsors: dataset.sponsors.map((sponsor) => ({
      id: sponsor.sponsor_id, name: sponsor.name, description: sponsor.description,
      href: `#details-${sponsor.sponsor_id}`,
    })),
    relationships: dataset.properties.flatMap((property) => property.local_sponsors.map((id) => ({ property_id: property.property_id, sponsor_id: id }))),
    records: dataset.properties,
    voiceSummaries: dataset.properties.map((property) => ({ property_id: property.property_id,
      text: `Synthetic listing at ${property.address_line1}, ${property.city}, ${property.state} ${property.zip_code}. Sale price ${usd.format(property.price)} USD. ${property.bedrooms} bedrooms, ${property.bathrooms} bathrooms, ${property.square_feet.toLocaleString("en-US")} square feet.`,
    })),
  } };
}
