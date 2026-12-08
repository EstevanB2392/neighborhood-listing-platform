# Synthetic AI Studio generation experiment

All properties and sponsors are fictional classroom data, not real listings or clients.

- Attempt 1: preserved supplied response-string wrapper; strict dataset validation failed. The separately extracted inner JSON passed without modifying listing values.
- Attempt 2: preserved supplied {"response": "test"}; dataset validation failed. Screenshot of AI Studio's editor showed a schema with only a response string field.
- Attempt 3: supplied direct dataset after the response schema was corrected; strict schema validation and unique-ID/sponsor-reference checks passed. Its dataset equals the extracted first attempt.

The corrective layer was AI Studio response-schema configuration. The repository schema was not weakened, and malformed raw output was not silently edited. Validation reports name the actual validator used.
