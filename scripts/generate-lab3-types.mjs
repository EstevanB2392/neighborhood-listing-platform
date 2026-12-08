import { readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const schema = JSON.parse(await readFile(new URL("../schemas/listing-dataset.schema.json", import.meta.url), "utf8"));
const target = new URL("../src/types/lab3.generated.ts", import.meta.url);
const names = { sponsorId: "SponsorId", property: "ContractProperty", sponsor: "ContractSponsor" };

// Generates TypeScript shapes for the schema subset used by this project.
// Numeric, string, format, and relationship constraints remain runtime checks.
function typeOf(node, indent = "") {
  if (node.$ref) {
    const key = node.$ref.replace("#/$defs/", "");
    if (!names[key]) throw new Error(`Unsupported schema reference: ${node.$ref}`);
    return names[key];
  }
  if (Object.hasOwn(node, "const")) return JSON.stringify(node.const);
  if (node.enum) return node.enum.map((value) => JSON.stringify(value)).join(" | ");
  switch (node.type) {
    case "string": return "string";
    case "number":
    case "integer": return "number";
    case "boolean": return "boolean";
    case "array": return `Array<${typeOf(node.items, indent)}>`;
    case "object": {
      if (node.additionalProperties !== false) throw new Error("Open object generation is unsupported");
      const required = new Set(node.required ?? []);
      return `{\n${Object.entries(node.properties).map(([key, value]) =>
        `${indent}  ${JSON.stringify(key)}${required.has(key) ? "" : "?"}: ${typeOf(value, `${indent}  `)};`
      ).join("\n")}\n${indent}}`;
    }
    default: throw new Error(`Unsupported schema type: ${node.type}`);
  }
}

const output = [
  "// Generated from schemas/listing-dataset.schema.json. Do not edit directly.",
  "// Regenerate: node scripts/generate-lab3-types.mjs",
  ...Object.entries(schema.$defs).map(([key, node]) => `export type ${names[key]} = ${typeOf(node)};`),
  `export type ListingDataset = ${typeOf(schema)};`, "",
].join("\n\n");

if (process.argv.includes("--check")) {
  const current = await readFile(target, "utf8");
  if (current !== output) throw new Error("Generated types differ from the schema. Run the generator and commit its output.");
  console.log("PASS: generated TypeScript shapes match the canonical schema");
} else {
  await mkdir(fileURLToPath(new URL("../src/types/", import.meta.url)), { recursive: true });
  await writeFile(target, output);
  console.log("Generated src/types/lab3.generated.ts");
}
