import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

export default defineConfig({
  root: fileURLToPath(new URL(".", import.meta.url)),
  base: "./",
  resolve: {
    alias: { "@": fileURLToPath(new URL("../src", import.meta.url)) },
  },
  css: { postcss: fileURLToPath(new URL("..", import.meta.url)) },
  build: {
    outDir: fileURLToPath(new URL("../demo-dist", import.meta.url)),
    emptyOutDir: true,
    license: { fileName: "THIRD-PARTY-LICENSES.md" },
  },
  plugins: [{
    name: "demo-notices",
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "LICENSE", source: readFileSync(new URL("../LICENSE", import.meta.url), "utf8") });
      this.emitFile({ type: "asset", fileName: "TAILWIND-LICENSE", source: readFileSync(new URL("../node_modules/tailwindcss/LICENSE", import.meta.url), "utf8") });
      this.emitFile({ type: "asset", fileName: ".nojekyll", source: "" });
    },
  }],
});
