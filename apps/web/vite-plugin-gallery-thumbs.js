import { readdir, mkdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, extname, basename, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const VIRTUAL_ID = "virtual:gallery-thumbs";
const RESOLVED_ID = "\0" + VIRTUAL_ID;

const GALLERY_DIR = fileURLToPath(new URL("./public/gallery", import.meta.url));
const IMAGE_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".gif", ".webp"]);

// Thumbnails are resized to this width (2× the 200px CSS grid cell → retina).
const THUMB_WIDTH = 400;
const THUMB_QUALITY = 80;

async function walkGallery() {
  const entries = [];
  const folders = await readdir(GALLERY_DIR, { withFileTypes: true });
  for (const folder of folders) {
    if (!folder.isDirectory()) continue;
    const folderPath = join(GALLERY_DIR, folder.name);
    const files = await readdir(folderPath, { withFileTypes: true });
    for (const file of files) {
      if (!file.isFile()) continue;
      if (!IMAGE_EXTENSIONS.has(extname(file.name).toLowerCase())) continue;
      const absPath = join(folderPath, file.name);
      const nameNoExt = basename(file.name, extname(file.name));
      const origUrl = `/gallery/${folder.name}/${file.name}`;
      const thumbUrl = `/gallery-thumbs/${folder.name}/${nameNoExt}.webp`;
      entries.push({ absPath, origUrl, thumbUrl });
    }
  }
  return entries;
}

export function galleryThumbs() {
  let entries = null;
  let sharpLib = null;
  let resolvedConfig = null;
  // In-memory cache for the dev server so repeated requests are instant.
  const devCache = new Map();

  async function getSharp() {
    if (!sharpLib) sharpLib = (await import("sharp")).default;
    return sharpLib;
  }

  async function getEntries() {
    if (!entries) entries = await walkGallery();
    return entries;
  }

  async function makeThumb(sharp, absPath) {
    return sharp(absPath)
      .resize({ width: THUMB_WIDTH, withoutEnlargement: true })
      .webp({ quality: THUMB_QUALITY })
      .toBuffer();
  }

  return {
    name: "gallery-thumbs",

    configResolved(config) {
      resolvedConfig = config;
    },

    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID;
    },

    async load(id) {
      if (id !== RESOLVED_ID) return;
      const list = await getEntries();
      const map = Object.fromEntries(list.map((e) => [e.origUrl, e.thumbUrl]));
      return `export default ${JSON.stringify(map)};`;
    },

    // Dev: generate and cache thumbnails on first request.
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = (req.url ?? "").split("?")[0];
        if (!url.startsWith("/gallery-thumbs/")) return next();

        const list = await getEntries();
        const entry = list.find((e) => e.thumbUrl === url);
        if (!entry || !existsSync(entry.absPath)) return next();

        try {
          let buf = devCache.get(entry.absPath);
          if (!buf) {
            const sharp = await getSharp();
            buf = await makeThumb(sharp, entry.absPath);
            devCache.set(entry.absPath, buf);
          }
          res.setHeader("Content-Type", "image/webp");
          res.setHeader("Cache-Control", "max-age=3600");
          res.end(buf);
        } catch (err) {
          console.error("[gallery-thumbs]", err);
          next(err);
        }
      });
    },

    // Build: write all thumbnails into the output directory.
    async closeBundle() {
      // this.meta.watchMode is true during `vite dev`, skip then.
      if (this.meta.watchMode) return;

      const sharp = await getSharp();
      const list = await getEntries();
      const outDir = resolvedConfig?.build?.outDir ?? "dist";

      console.log(`\n[gallery-thumbs] generating ${list.length} thumbnails…`);

      await Promise.all(
        list.map(async (entry) => {
          // entry.thumbUrl starts with "/"; strip it for a relative output path.
          const relPath = entry.thumbUrl.slice(1);
          const outPath = join(outDir, relPath);
          await mkdir(dirname(outPath), { recursive: true });
          await sharp(entry.absPath)
            .resize({ width: THUMB_WIDTH, withoutEnlargement: true })
            .webp({ quality: THUMB_QUALITY })
            .toFile(outPath);
        }),
      );

      console.log(`[gallery-thumbs] done`);
    },
  };
}
