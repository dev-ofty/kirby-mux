// Fails when index.js is an ES module (or imports Vue). Kirby 4/5 merge every
// plugin's index.js into one classic script, so a top-level import/export there
// breaks the Panel for all plugins.
import { readFileSync, existsSync } from "node:fs";

const file = new URL("../index.js", import.meta.url);

if (!existsSync(file)) {
  console.error("check:bundle: index.js not found, run the build first");
  process.exit(1);
}

const source = readFileSync(file, "utf8");
const problems = [];

if (/from\s*["']vue["']/.test(source)) {
  problems.push('imports from "vue" (the Panel provides Vue as a global)');
}

source.split("\n").forEach((line, index) => {
  if (/^\s*(import|export)\b/.test(line)) {
    problems.push(`line ${index + 1} starts with import/export: ${line.slice(0, 80)}`);
  }
});

if (problems.length > 0) {
  console.error("check:bundle: index.js is not a classic Panel script:");
  problems.forEach((problem) => console.error(`  - ${problem}`));
  process.exit(1);
}

console.log("check:bundle: OK, index.js is a classic script with no Vue import");
