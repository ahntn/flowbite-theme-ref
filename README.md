# Design tokens

One theme = one Tailwind v4 CSS file in `src/themes/`. Flowbite is the component base; a theme replaces its look.
Tested with `tailwindcss` 4.3, `flowbite` 4.0.2, `flowbite-svelte` 1.33.

| Theme | Notes |
|---|---|
| `gambasoft-house` | Company brand. Dark default, `light` opt-in. Accent `#1D9E75` |
| `instrument` | Trowel. Warm monochrome, dark default, `light` opt-in. Accent is the inverse of the surface; colour only for state |

Starter for new themes: `skills/gambasoft-design/tokens-default.css` (light default, dark opt-in).

## Use a theme

Import order matters. Flowbite's theme declares the token keys, the Gambasoft theme overrides their values (including Flowbite's `.dark` block).

```css
@import "tailwindcss";
@plugin "flowbite/plugin";
@source "../node_modules/flowbite";
@import "flowbite/src/themes/default";   /* structure only */
@import "<path>/packages/design/tokens/src/themes/gambasoft-house.css";   /* last */
```

- Dark-default themes (house): dark with no class, `class="light"` on `<html>` for light.
- Light-default themes: `class="dark"` on `<html>` for dark.
- Use token classes only (`bg-brand`, `text-heading`, `bg-surface`, `text-ink`). No raw hex, no Flowbite blue.
- Text on the accent colour uses `text-accent-ink`.
- `bg-success/warning/danger` are fills with white text. Status text is `text-fg-success/warning/danger`.
- `flowbite-svelte` and `flowbite-react` read `primary-*`; Flowbite 4 core reads the semantic tokens. Themes set both.

## Add a theme

1. Copy `tokens-default.css` (or `gambasoft-house.css` for dark-default) to `src/themes/<name>.css`.
2. Write its direction file in `skills/gambasoft-design/directions/`.
3. Keep token names, change values. Remap `primary-*`; pick `--color-brand` so white text passes 4.5:1.
4. Record contrast ratios in the header (AA: 4.5:1 text, 3:1 large text and UI).
5. Run `pnpm design:tokens:check` and `pnpm design:visual:update`, review the new PNGs, commit them.
6. Add a row to the table above. No fonts here; load them once in the app.

## Checks

```bash
pnpm design:tokens:check    # every Flowbite colour token set, no default blue
pnpm design:visual          # contrast pairs, no blue, screenshots (dark + light, 390px + 1280px)
pnpm design:visual:update    # accept new baselines after an intended change
```

- `visual/preview.html` is the page under test. Tag any text-on-background pair with `data-pair` and `data-min`.
- First run on a machine: `pnpm exec playwright install chromium`.
- Baselines come from macOS system fonts, so the suite is not in CI. Run it locally before merging design changes and Flowbite/Tailwind bumps. The drift check is in CI.

## Staying current

- Dependabot opens one weekly PR grouping `flowbite*`, `tailwindcss`, `@tailwindcss/*`. New apps and themes are picked up automatically.
- If the drift check fails: read the release notes (`context7` MCP server), add the new tokens to every theme, re-measure contrast, rerun the visual suite. Decorative hues that should stay on Flowbite's palette go in `INHERITED` in the script.
- Docs lookup: `.mcp.json` has `context7` (React, Flowbite, Tailwind), `svelte`, `astro-docs` and `flowbite`. A new framework needs its docs server added.
- Major bumps of `flowbite`, `flowbite-svelte` or `tailwindcss`: re-read the theming docs, update the versions at the top, and review the skill.
