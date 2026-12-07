# Lab 3 verification

Branch: refactor/ethan-lab3. This branch starts from refactor/ethan-lab2 because it reuses the Lab 2 components. Keep the dependency visible in the PR; merge Lab 2 before Lab 3.

## Assistant checks actually executed

- Python jsonschema validated the Draft 2020-12 schema itself.
- All five regenerated property records and both sponsors passed the strict dataset schema with format checking.
- Property and sponsor IDs were unique; all seven property-sponsor references resolve.
- The final direct dataset equals the extracted dataset from the first wrapped attempt.
- One valid record passed and the four required invalid fixtures failed for required, minimum, pattern, and additionalProperties respectively.
- The generated TypeScript file matched the canonical schema using the Node generator check.

Evidence is under docs/evidence/lab3 and data/generated. Python results are not mislabeled as Ajv results.

## Checks to execute in Codespaces

Use Node 24, then run node scripts/setup-lab3.mjs once. It installs Ajv and ajv-formats, updates package.json/package-lock.json, and copies config/lab3-validation.yml to .github/workflows/lab3-validation.yml. The workflow template is stored in an ordinary folder so GitHub browser upload does not reject a hidden .github folder.

Run npm run check:lab3. It executes generated-type consistency, runtime seed/fixture validation, Lab 2 and Lab 3 tests, lint, and production build. It records actual output in docs/evidence/lab3/check-results.json and runtime-validation.json. No passed result is prewritten for these commands.

Run npm run dev and open /lab3. If a server is already running, use its port instead of starting a duplicate.

## Browser checks and current status

| Check | Expected result | Actual result |
|---|---|---|
| Valid dataset | Five cards, two sponsor banners, seven relationships | Not yet run |
| Lab 2 component reuse | City/bedroom/price filters and Favorite toggle operate | Not yet run |
| Property details | Details links reach matching sections, including square footage and amenities | Not yet run |
| Sponsor relationships | Property details show the correct catalog sponsor names | Not yet run |
| Voice-response text | Five synthetic summaries use only validated facts | Not yet run |
| Invalid dataset | /lab3/rejected shows validation errors and zero cards/banners/summaries | Not yet run |
| Browser console | No application errors after reload; extension injection tracked separately | Not yet run |

## Evidence and peer review

AI Studio screenshots record the prompt/settings and incorrect response-string schema; raw responses document the correction. No real client records or credentials were used. Gemini's response is preserved verbatim in docs/ai/gemini-lab3-response.txt.

Estevan is the reviewer requested by Ethan. A substantive peer review must be written by him before merge; review comments and approval are not prewritten or claimed here.
