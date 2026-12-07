# ADR 001: strict synthetic listing data contract

## Context

Lab 3 requires five generated listings to be validated before reaching the Lab 2 UI. TypeScript annotations alone cannot validate an AI response or parsed JSON. Property facts must support cards, details, sponsor selection, and fact-based voice-response text. The same sponsor can support several properties, and properties can have several sponsors.

Initial ambiguities included sale versus rent pricing, zero numeric values, bathroom fractions, ZIP semantics, sponsor ownership, and amenity vocabulary. The experiment uses USD sale prices; permits zero price, bedrooms, and bathrooms as explicit synthetic edge cases; requires positive whole square feet; and permits nonnegative fractional bathroom counts without claiming a particular measurement convention. ZIP is five ASCII digits with state CA; geographic accuracy is not inferred.

## Decision

### One canonical schema

schemas/listing-dataset.schema.json is JSON Schema Draft 2020-12 and the source of truth. The dataset envelope requires synthetic=true, exactly five properties, and one to five sponsors. The five-record bound belongs to this classroom fixture, not to a production database design. Objects reject unknown fields at the dataset, Property, and Sponsor levels. Strings must contain non-whitespace content; IDs and ZIPs have patterns; numbers have bounds; sponsor URLs use URI format plus an example.com-only HTTPS prefix.

Ajv's Draft 2020-12 entry point and ajv-formats enforce runtime rules without type coercion, default insertion, or removal of extra fields. Invalid input is reported rather than repaired. The application subsequently checks unique property/sponsor IDs and sponsor referential integrity, which the schema does not express across arrays.

### Entities and relationships

- Property: property_id is the primary key; address and other listing facts belong here.
- Sponsor: sponsor_id is the primary key; the business name, category, URL, and description appear once in the catalog.
- PropertySponsor: derived from each property's local_sponsors array as property_id/sponsor_id pairs. These references are the only authored relationship representation, so an independently maintained join list cannot drift. A database would store a composite unique key and foreign keys on that relation.

Sponsorship rank, campaign dates, or placement metadata are out of scope. If needed later, migrate to an explicit relationship entity instead of parallel arrays. Unreferenced sponsors are allowed catalog entries.

### Amenities

Amenities use a deduplicated controlled enum: parking, laundry, wheelchair_access, garden, balcony. The UI provides display labels. This prevents spelling drift and supports predictable filters or summaries. Free text was rejected for this intake contract. A separate Amenity/PropertyAmenity catalog would be appropriate when values require fees, descriptions, localization, or other metadata. The wheelchair_access token is synthetic listing data and is not proof of accessibility or certification.

### Type generation and boundary

scripts/generate-lab3-types.mjs generates TypeScript shapes from the actual schema definitions. The generator supports only the types/references used in this contract and fails on unsupported types; it is not presented as a general JSON Schema compiler. CI compares generated output with the checked-in file. Numeric, format, and string constraints remain runtime checks because TypeScript cannot represent them fully.

getGalleryData accepts unknown input, validates the entire dataset, then adapts snake_case contract fields to the existing Lab 2 card and sponsor props. Invalid input yields errors with data=null. No cards, sponsor banners, or voice summaries are generated from an invalid dataset. /lab3 renders validated seed records and /lab3/rejected demonstrates a missing-ID failure safely. Voice-response text is deterministic text composed from validated facts; no microphone, speech service, or external model is called to invent further details.

### Structured output experiment

The original supplied AI Studio result wrapped an otherwise valid dataset in a response string. The next response was {"response":"test"}. Both fail the strict dataset schema. An editor screenshot then established that AI Studio was configured with only a response:string field. Correcting that generation setting yielded a direct dataset that passes schema validation and matches the first attempt's extracted records.

The full canonical schema remains strict. AI Studio uses a flattened generation-compatible schema with fewer constraints; local runtime validation remains authoritative. Raw attempts, extraction notes, actual Python validation reports, and screenshots are preserved. The production intake path never silently unwraps or edits malformed output. The corrective layer was response-schema configuration, not weakened runtime rules.

## Alternatives

1. Independent TypeScript interfaces and handwritten validation: rejected because constraints could diverge across implementations.
2. Zod as the canonical source: viable, but a JSON Schema-first workflow directly matches the lab and provides a portable generation/validation contract.
3. Duplicated sponsor details in each property: rejected because updates could become inconsistent.
4. A second authored PropertySponsor array: rejected for this fixture because it duplicates local_sponsors; an actual relational database is a future storage projection.
5. Free-text amenities: rejected for predictable filtering; a richer catalog is deferred until there is concrete metadata to store.
6. Looser dataset cardinality: deferred; the fixed envelope provides explicit evidence for the five-record assignment.

## Consequences and limits

Schema evolution requires regeneration and retesting. Strict unknown-field rejection catches producer drift but requires coordinated changes. Primary-key uniqueness and relationships still need application checks. A valid five-digit ZIP is not a verified California address. URI format and example.com restrictions protect this fictional dataset, not arbitrary production links. Validation cannot establish factual accuracy, absence of all personal information, accessibility certification, or full business suitability. All supplied source notes and records are explicitly fictional.

## Review decisions

Gemini's ID uniqueness, referential integrity, normalized sponsor, and controlled-enum recommendations were accepted. Its proposed unknown-field example did not actually include the named hoa_monthly field, so that example was not used as an invalid fixture. The repository's unknown-field fixture explicitly adds hoa_monthly and is expected to fail additionalProperties. Gemini's illustrative alt text did not consistently label the image as an illustration; the actual AI Studio seed's explicit illustration text was retained.

## Status

Implemented and verified for peer review. Generated-type consistency, Ajv validation, contract and filter tests, lint, and production build passed in Codespaces. Ethan reported all six requested browser checks passing. Actual command evidence is preserved under docs/evidence/lab3.

## Primary implementation references

- https://ajv.js.org/json-schema.html
- https://ajv.js.org/guide/typescript.html
