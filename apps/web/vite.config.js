import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { galleryWorlds } from "./vite-plugin-gallery-worlds.js";
import { sourceBrowser } from "./vite-plugin-source-browser.js";
import { galleryThumbs } from "./vite-plugin-gallery-thumbs.js";
import { galleryRss } from "./vite-plugin-gallery-rss.js";
import { blog } from "./vite-plugin-blog.js";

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

function customNotFound() {
  return {
    name: "custom-not-found",
    apply: "serve",
    configureServer(server) {
      // Pre-middleware: runs before Vite's SPA fallback.
      // Only intercept browser navigations (Accept: text/html);
      // Vite's own module fetches use Accept: */* and must not be touched.
      server.middlewares.use((req, res, next) => {
        if (req.method !== "GET" && req.method !== "HEAD") return next();
        const accept = req.headers["accept"] ?? "";
        if (!accept.includes("text/html")) return next();

        const pathname = decodeURIComponent((req.url ?? "").split("?")[0]);

        // Always serve the React app at the root.
        if (pathname === "/" || pathname === "/index.html") return next();

        // Let through paths that resolve to a real file in public/.
        const publicDir = server.config.publicDir;
        const filePath = join(publicDir, pathname).replaceAll("\\", "/");
        if (filePath.startsWith(`${publicDir}/`) && existsSync(filePath)) {
          return next();
        }

        // Genuine 404 — serve not_found.html.
        const notFoundFile = join(publicDir, "not_found.html").replaceAll(
          "\\",
          "/",
        );
        if (!existsSync(notFoundFile)) return next();
        const html = readFileSync(notFoundFile, "utf-8");
        res.statusCode = 404;
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.end(html);
      });
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    galleryWorlds(),
    galleryThumbs(),
    galleryRss({ siteUrl: "https://bayla.neocities.org" }),
    blog({ siteUrl: "https://bayla.neocities.org" }),
    sourceBrowser(),
    publicDirectoryIndex(),
    customNotFound(),
  ],
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});
