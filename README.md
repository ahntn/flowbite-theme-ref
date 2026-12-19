# flowbite-theme-ref

A standalone reference for theming Flowbite + Tailwind v4: the token pattern, a generic starter theme, and the
tooling that keeps a theme in sync with Flowbite (drift check + contrast/visual regression).

This repo has no app depending on it. It is not installed by any app as a package — when a new app needs a theme,
copy `src/themes/starter.css` and the two scripts into that app's own repo and adapt them there. Each app that
forks this pattern owns its theme file going forward; if Flowbite or Tailwind bump in that app, re-run its own
copy of `tokens:check` and `visual` there.

One theme = one Tailwind v4 CSS file in `src/themes/`. Flowbite is the component base; a theme replaces its look.
Tested with `tailwindcss` 4.3, `flowbite` 4.0.2, `flowbite-svelte` 1.33.

| Theme | Notes |
|---|---|
| `starter` | Generic example. Light default, `dark` opt-in. Warm neutral + deep teal — replace every value per direction |

## Use a theme

Import order matters. Flowbite's theme declares the token keys, the theme file overrides their values (including
Flowbite's `.dark` block).

```css
@import "tailwindcss";
@plugin "flowbite/plugin";
@source "../node_modules/flowbite";
@import "flowbite/src/themes/default";   /* structure only */
@import "<path>/src/themes/starter.css";   /* last */
```

- Dark-default themes: dark with no class, `class="light"` on `<html>` for light.
- Light-default themes (starter): `class="dark"` on `<html>` for dark.
- Use token classes only (`bg-brand`, `text-heading`, `bg-surface`, `text-ink`). No raw hex, no Flowbite blue.
- Text on the accent colour uses `text-accent-ink`.
- `bg-success/warning/danger` are fills with white text. Status text is `text-fg-success/warning/danger`.
- `flowbite-svelte` and `flowbite-react` read `primary-*`; Flowbite 4 core reads the semantic tokens. Themes set both.

## Start a new theme from this

1. Copy `src/themes/starter.css` into your app's own theme location.
2. Keep token names, change values. Remap `primary-*`; pick `--color-brand` so white text passes 4.5:1.
3. Record contrast ratios in the header (AA: 4.5:1 text, 3:1 large text and UI).
4. Copy `scripts/check-flowbite-coverage.mjs` and `visual/` into the app, adjust the relative paths to its layout,
   run both, review the new screenshots, commit them.

## Checks (on this repo's own `starter` theme)

```bash
pnpm tokens:check    # every Flowbite colour token set, no default blue
pnpm visual          # contrast pairs, no blue, screenshots (dark + light, 390px + 1280px)
pnpm visual:update   # accept new baselines after an intended change
```

- `visual/preview.html` is the page under test. Tag any text-on-background pair with `data-pair` and `data-min`.
- First run on a machine: `pnpm install && pnpm exec playwright install chromium`.
- Baselines come from the local machine's system fonts, so the suite is not meant for CI; run it locally before
  committing a theme change or a Flowbite/Tailwind bump.

## Staying current

- This repo tracks Flowbite/Tailwind major versions at the top of `package.json`. An app that forked this pattern
  is on its own schedule and needs to repeat this process independently when it bumps the same library.
- If the drift check fails: read the library's release notes, add the new tokens to `starter.css`, re-measure
  contrast, rerun the visual suite. Decorative hues that should stay on Flowbite's own palette go in `INHERITED`
  in `scripts/check-flowbite-coverage.mjs`.

## License

[GNU AGPLv3](LICENSE).
