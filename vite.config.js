import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { galleryWorlds } from "./vite-plugin-gallery-worlds.js";
import { sourceBrowser } from "./vite-plugin-source-browser.js";

export default defineConfig({
  plugins: [react(), galleryWorlds(), sourceBrowser()],
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});
