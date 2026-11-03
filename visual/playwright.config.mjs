import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  globalSetup: "./global-setup.mjs",
  snapshotPathTemplate: "{testDir}/__screenshots__/{arg}{ext}",
  outputDir: "./.out/test-results",
  reporter: [["list"]],
  use: {
    browserName: "chromium",
  },
  expect: {
    toHaveScreenshot: { maxDiffPixels: 20, animations: "disabled" },
  },
});
