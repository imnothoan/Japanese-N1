import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "../tests/demo",
  webServer: {
    command: "pnpm demo:build && pnpm demo:preview",
    url: "http://127.0.0.1:4173",
    cwd: "..",
    reuseExistingServer: !process.env.CI,
  },
  use: { baseURL: "http://127.0.0.1:4173" },
  outputDir: "../test-results/demo",
});
