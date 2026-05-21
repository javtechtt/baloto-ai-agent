import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const blockedTerms = ["demo", "mock", "prototype", "simulation", "test mode"];
const roots = ["src/components"];
const textExtensions = new Set([".tsx", ".ts", ".jsx", ".js"]);

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(fullPath)));
    if (entry.isFile() && textExtensions.has(fullPath.slice(fullPath.lastIndexOf(".")))) files.push(fullPath);
  }

  return files;
}

const files = (await Promise.all(roots.map(walk))).flat();
const hits = [];

for (const file of files) {
  const content = await readFile(file, "utf8");
  for (const term of blockedTerms) {
    const pattern = new RegExp(`\\b${term.replace(" ", "\\s+")}\\b`, "i");
    if (pattern.test(content)) hits.push(`${file}: ${term}`);
  }
}

if (hits.length) {
  console.error("Restricted UI copy found:");
  console.error(hits.join("\n"));
  process.exit(1);
}
