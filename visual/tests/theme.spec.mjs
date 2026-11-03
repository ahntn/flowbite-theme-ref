import { test, expect } from "@playwright/test";
import { readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const previewUrl = `file://${resolve(here, "../preview.html")}`;
const themesDir = resolve(here, "../../src/themes");
const themes = readdirSync(themesDir)
  .filter((name) => name.endsWith(".css"))
  .map((name) => name.replace(/\.css$/, ""));
const schemes = ["dark", "light"];
const viewports = [
  { name: "mobile", width: 390, height: 844 },
  { name: "desktop", width: 1280, height: 800 },
];

function pageUrl(theme, scheme) {
  return `${previewUrl}?theme=${theme}&scheme=${scheme}`;
}

for (const theme of themes) {
  for (const scheme of schemes) {
    test.describe(`${theme} / ${scheme}`, () => {
      test("contrast pairs meet their minimum ratio", async ({ page }) => {
        await page.goto(pageUrl(theme, scheme));
        await page.waitForLoadState("load");

        const results = await page.evaluate(() => {
          const canvas = document.createElement("canvas");
          canvas.width = 1;
          canvas.height = 1;
          const ctx = canvas.getContext("2d", { willReadFrequently: true });

          function toRgb(color) {
            ctx.clearRect(0, 0, 1, 1);
            ctx.fillStyle = "#000";
            ctx.fillStyle = color;
            ctx.fillRect(0, 0, 1, 1);
            const data = ctx.getImageData(0, 0, 1, 1).data;
            return { r: data[0], g: data[1], b: data[2], a: data[3] / 255 };
          }

          function luminance(rgb) {
            const channels = [rgb.r, rgb.g, rgb.b].map((value) => {
              const c = value / 255;
              return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
            });
            return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
          }

          function backgroundOf(element) {
            let node = element;
            while (node) {
              const rgb = toRgb(getComputedStyle(node).backgroundColor);
              if (rgb.a > 0.99) {
                return rgb;
              }
              node = node.parentElement;
            }
            return toRgb("#ffffff");
          }

          return Array.from(document.querySelectorAll("[data-pair]")).map((element) => {
            const fg = toRgb(getComputedStyle(element).color);
            const bg = backgroundOf(element);
            const a = luminance(fg);
            const b = luminance(bg);
            const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
            return {
              pair: element.getAttribute("data-pair"),
              min: Number(element.getAttribute("data-min")),
              ratio: Math.round(ratio * 100) / 100,
            };
          });
        });

        expect(results.length).toBeGreaterThan(0);
        const failures = results.filter((entry) => entry.ratio < entry.min);
        expect(failures, `Below minimum: ${JSON.stringify(failures)}`).toEqual([]);
      });

      test("no Flowbite default blue is rendered", async ({ page }) => {
        await page.goto(pageUrl(theme, scheme));
        await page.waitForLoadState("load");

        const blues = await page.evaluate(() => {
          const canvas = document.createElement("canvas");
          canvas.width = 1;
          canvas.height = 1;
          const ctx = canvas.getContext("2d", { willReadFrequently: true });
          const found = [];
          const props = ["color", "backgroundColor", "borderTopColor", "outlineColor", "accentColor"];

          for (const element of document.querySelectorAll("body, body *")) {
            const style = getComputedStyle(element);
            for (const prop of props) {
              const value = style[prop];
              if (!value || value === "auto") {
                continue;
              }
              ctx.clearRect(0, 0, 1, 1);
              ctx.fillStyle = "#000";
              ctx.fillStyle = value;
              ctx.fillRect(0, 0, 1, 1);
              const data = ctx.getImageData(0, 0, 1, 1).data;
              if (data[3] > 0 && data[2] > data[0] + 40 && data[2] > data[1] + 20) {
                found.push(`${element.tagName.toLowerCase()}.${prop}=${value}`);
              }
            }
          }
          return found;
        });

        expect(blues, `Blue-ish colours found: ${blues.join(", ")}`).toEqual([]);
      });

      for (const viewport of viewports) {
        test(`screenshot ${viewport.name}`, async ({ page }) => {
          await page.setViewportSize({ width: viewport.width, height: viewport.height });
          await page.goto(pageUrl(theme, scheme));
          await page.waitForLoadState("load");
          await expect(page).toHaveScreenshot(`${theme}-${scheme}-${viewport.name}.png`, { fullPage: true });
        });
      }
    });
  }
}
