import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { galleryWorlds } from "./vite-plugin-gallery-worlds.js";

export default defineConfig({
  plugins: [react(), galleryWorlds()],
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});
