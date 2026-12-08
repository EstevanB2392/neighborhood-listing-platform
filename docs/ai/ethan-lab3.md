# Ethan Franklin — Lab 3 provenance

Contributor: ethanfranklinca. Branch: refactor/ethan-lab3, based on refactor/ethan-lab2 to reuse the Week 2 components. Contribution commits and review history are associated with this branch's pull request.

## Tool use and individual decisions

| Tool | Prompt/request | Output used | Output rejected | Verification | Commit reference |
|---|---|---|---|---|---|
| ChatGPT / Codex | Implement the supplied Lab 3 requirements using the shared neighborhood platform repository. | Strict JSON Schema, validator, generated types, fixtures/tests, validated UI adapter, voice-summary text, ADR, and evidence packaging. | No fabricated AI responses, command results, real client data, or reviewer comments; no silently repaired intake data. | Actual assistant checks and pending environment checks are distinguished in docs/lab3-verification.md. | Lab 3 implementation and documentation commits on this branch |
| Google AI Studio | Generate application/json matching the attached schema using fictional California source notes, exactly five properties and two sponsors, controlled amenities, illustration images, and existing sponsor IDs. | Preserved the raw response string wrapper and extracted dataset for comparison. | The wrapper was rejected as a dataset. It was not silently converted into accepted intake data. | Four outer schema errors; embedded records passed separately. See data/generated/attempt-1-validation.json. | Add Lab 3 schema and structured-output evidence |
| Google AI Studio | Regenerate as a direct dataset object with synthetic, properties, and sponsors; no response wrapper or encoded JSON string. | Preserved the actual response {"response":"test"} and inspected the structured-output editor screenshot. | Rejected the second response as a dataset. | Schema failures recorded in attempt-2-validation.json; editor showed only a response:string field. | Add Lab 3 schema and structured-output evidence |
| Google AI Studio | Using the corrected structured-output schema, regenerate the original fictional records with unique IDs, valid references, ZIP strings, example.com sponsor URLs, and illustration alt text. | Accepted the direct dataset after validation; saved it as seed data without changing record values. | Did not weaken the canonical schema to fit the original wrapper. | All five records and both sponsors passed Python Draft 2020-12 validation; ID/reference checks passed. Final data matches the first attempt's extracted data. | Add Lab 3 schema and structured-output evidence |
| Gemini | Review the attached schema for ambiguous business rules, normalization, ID/reference checks, amenities, numeric/ZIP rules, unknown fields, UI/voice readiness; return valid and intentionally invalid examples. | Accepted normalized sponsor IDs, derived join projection, application-level uniqueness/referential checks, controlled amenities, and documented fixture-specific cardinality. | Its unknown-field example lacked the claimed extra field; replaced it with a fixture explicitly containing hoa_monthly. Kept actual illustration alt text rather than misleading photographic descriptions. | Schema and fixture checks verified actual behavior; full raw critique is preserved in gemini-lab3-response.txt. | Add Lab 3 runtime validation and boundary tests; Add validated Lab 3 gallery and decision record |

## ChatGPT schema and normalization critique

Before intake, the implementation fixed explicit assumptions: USD sale prices, nonnegative price/bedroom/bathroom values, positive square footage, five-digit ZIP syntax, and a fixed five-record fixture. JSON Schema enforces object structure and local values; application logic enforces IDs and references. Sponsor details belong in the catalog, while PropertySponsor pairs are derived once from local_sponsors. A controlled amenity enum avoids spelling drift; a catalog/join table is deferred until amenity metadata is required. ZIP syntax is not geographic verification and wheelchair_access is not certification.

The assistant created one valid fixture and four explicit invalid cases: missing property_id, price=-1, ZIP+4, and an additional hoa_monthly field. Python validation confirmed the expected rule for each. The same fixtures are included in Node tests so Ajv must reproduce those outcomes in the application environment.

## Prompt and export evidence

Original generation instructions: fictional Los Angeles/Pasadena homes, USD sale prices, zero bedroom/bathroom edge cases, positive square footage, five-digit ZIP strings, unique prop-001 through prop-005 and sponsor-001/sponsor-002 IDs, valid sponsor references, controlled amenities, fixed local placeholder image, illustration alt text, and example.com sponsor URLs. No secrets or real client data were supplied.

The first corrective prompt explicitly requested a direct dataset rather than response:string. The screenshot then established that the generation setting still forced response:string. The corrected AI Studio schema was a flattened compatible subset; the repository's strict Draft 2020-12 schema remained unchanged and authoritative. Raw responses and layer-specific validation reports are saved under data/generated, and screenshots are under docs/evidence/lab3.

These tool interactions happened after the code-generation process had begun; this log records their real order rather than claiming a different historical workflow. Runtime validation, tests, lint, and build subsequently passed in Codespaces; Ethan also reported all six requested browser checks passing. Team review is not claimed in advance.

## Completed verification

The first production build failed because TypeScript did not narrow unknown input through the retrieved property validator. ChatGPT supplied a fix using Ajv's typed compile method. Ethan applied it and reran the complete check runner, which reported all checks passed. Runtime validation was retained.

Ethan then reported passing browser checks for dataset counts, filters, favorites, property details, sponsor relationships, voice-summary text, invalid-data rejection, and console errors.

Actual command results are recorded in docs/evidence/lab3/check-results.json and runtime-validation.json. Browser results are identified as Ethan's reports. No Lab 3 Lighthouse score, reviewer approval, or unperformed test is claimed.

Commit reference: Finalize Lab 3 validation and verification evidence.
