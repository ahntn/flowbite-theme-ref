// Drift check: for EVERY theme in src/themes, fails when the installed Flowbite declares a colour token the theme
// does not set, or when the theme still points at Flowbite's default blue. New themes are picked up automatically.
// Run from the repo root: node packages/design/tokens/scripts/check-flowbite-coverage.mjs
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../../../..");
const themesDir = join(root, "packages/design/tokens/src/themes");

// Decorative hues left on Flowbite's own palette on purpose (not brand-coloured)
const INHERITED = new Set([
  "purple", "sky", "teal", "pink", "cyan", "fuchsia", "indigo", "orange",
  "fg-purple", "fg-cyan", "fg-indigo", "fg-pink", "fg-lime", "fg-yellow",
  "shiki-fg-brand", "shiki-fg-brand-subtle",
]);

function findFlowbiteTheme() {
  const store = join(root, "node_modules/.pnpm");
  if (!existsSync(store)) {
    throw new Error("node_modules/.pnpm not found. Run pnpm install first.");
  }
  const dirs = readdirSync(store).filter((name) => /^flowbite@\d/.test(name));
  if (dirs.length === 0) {
    throw new Error("flowbite is not installed.");
  }
  dirs.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const dir = dirs[dirs.length - 1];
  return { dir, file: join(store, dir, "node_modules/flowbite/src/themes/default.css") };
}

function colorTokens(css) {
  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const names = new Set();
  for (const match of stripped.matchAll(/--color-([a-z0-9-]+)\s*:/g)) {
    names.add(match[1]);
  }
  return names;
}

const flowbite = findFlowbiteTheme();
const flowbiteTokens = colorTokens(readFileSync(flowbite.file, "utf8"));
const themeFiles = readdirSync(themesDir).filter((name) => name.endsWith(".css")).sort();
if (themeFiles.length === 0) {
  throw new Error(`No themes found in ${themesDir}`);
}

const problems = [];

// Palette steps like --color-blue-500 are Tailwind's, not Flowbite semantic tokens
const semantic = [...flowbiteTokens].filter((name) => !/-(50|[1-9]00|950)$/.test(name));

for (const themeFile of themeFiles) {
  const themeCss = readFileSync(join(themesDir, themeFile), "utf8");
  const themeTokens = colorTokens(themeCss);

  const missing = semantic.filter((name) => !themeTokens.has(name) && !INHERITED.has(name));
  if (missing.length > 0) {
    problems.push(`Flowbite tokens not set by ${themeFile}:\n  ${missing.sort().join("\n  ")}`);
  }

  const stripped = themeCss.replace(/\/\*[\s\S]*?\*\//g, "");
  const blueRefs = stripped.match(/var\(--color-(blue|sky|indigo)-\d+\)/g);
  if (blueRefs) {
    problems.push(`${themeFile} references Flowbite default blue: ${[...new Set(blueRefs)].join(", ")}`);
  }
}

console.log(`Checked ${themeFiles.join(", ")} against ${flowbite.dir}`);
if (problems.length > 0) {
  console.error(problems.join("\n\n"));
  console.error("\nUpdate the listed theme(s), or add the token to INHERITED with a reason.");
  process.exit(1);
}
console.log(`OK: ${semantic.length} Flowbite colour tokens covered or intentionally inherited.`);
