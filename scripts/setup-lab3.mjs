import { readFile, writeFile, mkdir, copyFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
if (Number(process.versions.node.split(".")[0]) < 24) throw new Error("Use Node 24: nvm install 24 && nvm use 24");
const install = spawnSync("npm", ["install", "--save-exact", "ajv@8", "ajv-formats@3"], { cwd: root, stdio: "inherit" });
if (install.status !== 0) process.exit(install.status ?? 1);
const file = new URL("../package.json", import.meta.url);
const pkg = JSON.parse(await readFile(file, "utf8"));
pkg.scripts = { ...pkg.scripts,
  "generate:lab3": "node scripts/generate-lab3-types.mjs",
  "validate:lab3": "node scripts/validate-lab3.mjs --evidence",
  "test:lab3": "node --test tests/lab3-contract.test.mjs",
  "check:lab3": "node scripts/check-lab3.mjs" };
await writeFile(file, JSON.stringify(pkg, null, 2) + "\n");
await mkdir(new URL("../.github/workflows/", import.meta.url), { recursive: true });
await copyFile(new URL("../config/lab3-validation.yml", import.meta.url), new URL("../.github/workflows/lab3-validation.yml", import.meta.url));
console.log("Installed dependencies, updated package scripts, and created the Lab 3 workflow. Changes are local until committed.");
