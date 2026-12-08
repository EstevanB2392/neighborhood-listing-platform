// Generated from schemas/listing-dataset.schema.json. Do not edit directly.

// Regenerate: node scripts/generate-lab3-types.mjs

export type SponsorId = string;

export type ContractProperty = {
  "property_id": string;
  "address_line1": string;
  "city": string;
  "state": "CA";
  "zip_code": string;
  "price": number;
  "currency": "USD";
  "bedrooms": number;
  "bathrooms": number;
  "square_feet": number;
  "amenities": Array<"parking" | "laundry" | "wheelchair_access" | "garden" | "balcony">;
  "local_sponsors": Array<SponsorId>;
  "image_url": "/lab2/house-placeholder.svg";
  "image_alt": string;
  "description": string;
};

export type ContractSponsor = {
  "sponsor_id": SponsorId;
  "name": string;
  "category": "grocery" | "home-services" | "community";
  "href": string;
  "description": string;
};

export type ListingDataset = {
  "synthetic": true;
  "properties": Array<ContractProperty>;
  "sponsors": Array<ContractSponsor>;
};

