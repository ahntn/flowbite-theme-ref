// Compiles every theme in src/themes into visual/.out/<theme>.css with the real Tailwind CLI,
// using the import order documented in tokens/README.md.
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../../../..");
const themesDir = join(root, "packages/design/tokens/src/themes");
const outDir = join(here, ".out");

export default function globalSetup() {
  mkdirSync(outDir, { recursive: true });
  const themes = readdirSync(themesDir).filter((name) => name.endsWith(".css"));
  for (const file of themes) {
    const name = file.replace(/\.css$/, "");
    const input = join(outDir, `${name}.input.css`);
    writeFileSync(
      input,
      [
        '@import "tailwindcss";',
        '@plugin "flowbite/plugin";',
        `@source "${join(here, "preview.html")}";`,
        '@import "flowbite/src/themes/default";',
        `@import "${join(themesDir, file)}";`,
        "",
      ].join("\n"),
    );
    execFileSync(join(root, "node_modules/.bin/tailwindcss"), ["-i", input, "-o", join(outDir, `${name}.css`)], {
      cwd: root,
      stdio: "pipe",
    });
  }
}
