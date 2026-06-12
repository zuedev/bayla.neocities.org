import { existsSync } from "node:fs";
import { join } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { galleryWorlds } from "./vite-plugin-gallery-worlds.js";
import { sourceBrowser } from "./vite-plugin-source-browser.js";

// Static hosts like Neocities resolve "/dir/" to "/dir/index.html", but Vite's
// dev server hands those requests to the SPA fallback instead. This dev-only
// middleware makes pages that live in public/ behave the same as production.
function publicDirectoryIndex() {
  return {
    name: "public-directory-index",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.method !== "GET" && req.method !== "HEAD") return next();
        const [pathname, search = ""] = (req.url ?? "").split(/(?=\?)/);
        if (!pathname || pathname === "/") return next();

        let decoded;
        try {
          decoded = decodeURIComponent(pathname);
        } catch {
          return next();
        }
        const withSlash = decoded.endsWith("/") ? decoded : `${decoded}/`;
        // Vite normalizes publicDir to forward slashes; join() emits
        // backslashes on Windows, so normalize before comparing.
        const publicDir = server.config.publicDir;
        const indexFile = join(publicDir, withSlash, "index.html").replaceAll(
          "\\",
          "/",
        );
        // Stay inside public/ and only act when an index.html actually exists.
        if (!indexFile.startsWith(`${publicDir}/`) || !existsSync(indexFile)) {
          return next();
        }

        if (!decoded.endsWith("/")) {
          // Redirect "/dir" to "/dir/" so relative URLs inside the page work.
          res.statusCode = 301;
          res.setHeader("Location", `${pathname}/${search}`);
          res.end();
          return;
        }
        req.url = `${pathname}index.html${search}`;
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), galleryWorlds(), sourceBrowser(), publicDirectoryIndex()],
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});
