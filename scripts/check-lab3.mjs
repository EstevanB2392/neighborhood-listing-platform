import { spawnSync } from "node:child_process";
import { writeFile } from "node:fs/promises";

const checks = [
  ["Generated types", process.execPath, ["scripts/generate-lab3-types.mjs", "--check"]],
  ["Seed and fixtures", process.execPath, ["scripts/validate-lab3.mjs", "--evidence"]],
  ["Lab 2 and Lab 3 tests", process.execPath, ["--test", "tests/lab2-filters.test.mjs", "tests/lab3-contract.test.mjs"]],
  ["Lint", "npm", ["run", "lint"]],
  ["Production build", "npm", ["run", "build"]],
];
const results = [];
for (const [name, command, args] of checks) {
  console.log(`\nRunning: ${name}`);
  const result = spawnSync(command, args, { encoding: "utf8", maxBuffer: 10 * 1024 * 1024 });
  process.stdout.write(result.stdout ?? "");
  process.stderr.write(result.stderr ?? "");
  results.push({ name, passed: result.status === 0, exitCode: result.status,
    stdout: result.stdout ?? "", stderr: result.stderr ?? "", error: result.error?.message ?? null });
  if (result.status !== 0) break;
}
const passed = results.length === checks.length && results.every((entry) => entry.passed);
await writeFile("docs/evidence/lab3/check-results.json", JSON.stringify({ node: process.version, passed, results }, null, 2) + "\n");
console.log(passed ? "PASS: all Lab 3 command checks completed" : "FAIL: inspect the reported command; remaining checks were not run");
if (!passed) process.exitCode = 1;
