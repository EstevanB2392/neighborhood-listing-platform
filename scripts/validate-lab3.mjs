import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { validateDataset, validateProperty, parseDataset } from "../src/lib/lab3-contract.ts";

const args = process.argv.slice(2);
const evidence = args.includes("--evidence");
const file = args.find((arg) => !arg.startsWith("--")) ?? "data/seed/listings.json";
const input = await readFile(resolve(file), "utf8");
const result = parseDataset(input);
const output = { input: file, valid: result.valid, errors: result.errors,
  ...(result.valid ? { propertyCount: result.data.properties.length, sponsorCount: result.data.sponsors.length } : {}) };
console.log(JSON.stringify(output, null, 2));
if (evidence) {
  const fixtures = [];
  for (const [name, expected] of [["valid-property", null], ["missing-id", "required"], ["negative-price", "minimum"], ["bad-zip", "pattern"], ["unknown-field", "additionalProperties"]]) {
    const value = JSON.parse(await readFile(new URL(`../data/fixtures/${name}.json`, import.meta.url), "utf8"));
    const check = validateProperty(value);
    fixtures.push({ fixture: name, expectedKeyword: expected,
      passed: expected === null ? check.valid : !check.valid && check.errors.some((error) => error.keyword === expected),
      valid: check.valid, errors: check.errors });
  }
  const wrapped = JSON.parse(await readFile(new URL("../data/generated/ai-studio-attempt-1.raw.json", import.meta.url), "utf8"));
  const report = { validator: "Ajv Draft 2020-12 plus application relationship checks", node: process.version,
    seed: output, fixtures, originalWrappedResponse: validateDataset(wrapped) };
  await writeFile(new URL("../docs/evidence/lab3/runtime-validation.json", import.meta.url), JSON.stringify(report, null, 2) + "\n");
  if (!fixtures.every((entry) => entry.passed)) process.exitCode = 1;
}
if (!result.valid) process.exitCode = 1;
