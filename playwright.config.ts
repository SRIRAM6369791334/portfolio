import { defineConfig, devices } from "@playwright/test";
import { existsSync } from "node:fs";

const chromium = process.env.CHROMIUM_PATH ?? "/usr/bin/chromium";

const existingPreview = process.env.PLAYWRIGHT_BASE_URL;
const localPreview = "http://127.0.0.1:4173";

export default defineConfig({
  testDir: "./tests/browser",
  projects: [
    { name: "Desktop Chromium", use: { ...devices["Desktop Chrome"] } },
    {
      name: "Mobile Chromium",
      use: { ...devices["Pixel 7"], reducedMotion: "reduce" },
    },
  ],
  use: {
    baseURL: existingPreview ?? localPreview,
    launchOptions: existsSync(chromium) ? { executablePath: chromium } : {},
    trace: "retain-on-failure",
  },
  webServer: existingPreview
    ? undefined
    : {
        command:
          "vite preview --host 127.0.0.1 --port 4173 --strictPort --bypass-lock",
        url: localPreview,
      },
});
