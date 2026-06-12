import { readdir, stat, mkdir, writeFile } from "node:fs/promises";
import { join, extname, basename, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const GALLERY_DIR = fileURLToPath(new URL("./public/gallery", import.meta.url));
const IMAGE_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".gif", ".webp"]);

function humanize(id) {
  return id
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

// Minimal XML escaping for attribute values and text nodes.
function esc(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function collectEntries() {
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
      const { mtime } = await stat(absPath);
      const nameNoExt = basename(file.name, extname(file.name));
      entries.push({
        url: `/gallery/${folder.name}/${file.name}`,
        title: humanize(nameNoExt),
        folder: humanize(folder.name),
        mtime,
      });
    }
  }
  // Newest first so subscribers see the latest additions at the top.
  entries.sort((a, b) => b.mtime - a.mtime);
  return entries;
}

function buildXml(entries, siteUrl) {
  const feedUrl = `${siteUrl}/gallery.rss`;
  const galleryUrl = `${siteUrl}/#/gallery`;
  const lastBuild = (entries[0]?.mtime ?? new Date()).toUTCString();

  const items = entries
    .map(({ url, title, folder, mtime }) => {
      const imgUrl = `${siteUrl}${url}`;
      return `
    <item>
      <title>${esc(`${title} — ${folder}`)}</title>
      <link>${esc(galleryUrl)}</link>
      <guid isPermaLink="false">${esc(imgUrl)}</guid>
      <pubDate>${mtime.toUTCString()}</pubDate>
      <description><![CDATA[<img src="${imgUrl}" alt="${title}" style="max-width:100%;height:auto">
<p><strong>${title}</strong> — ${folder}</p>]]></description>
    </item>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Bayla's Gallery</title>
    <link>${esc(galleryUrl)}</link>
    <description>Photos and VRChat snapshots by Bayla</description>
    <atom:link href="${esc(feedUrl)}" rel="self" type="application/rss+xml"/>
    <language>en-us</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>
${items}
  </channel>
</rss>`;
}

export function galleryRss({ siteUrl = "https://bayla.neocities.org" } = {}) {
  let entries = null;
  let resolvedConfig = null;

  async function getEntries() {
    if (!entries) entries = await collectEntries();
    return entries;
  }

  async function getXml() {
    return buildXml(await getEntries(), siteUrl);
  }

  return {
    name: "gallery-rss",

    configResolved(config) {
      resolvedConfig = config;
    },

    // Inject the RSS auto-discovery link into the app's <head>.
    transformIndexHtml() {
      return [
        {
          tag: "link",
          attrs: {
            rel: "alternate",
            type: "application/rss+xml",
            title: "Bayla's Gallery",
            href: "/gallery.rss",
          },
          injectTo: "head",
        },
      ];
    },

    // Dev: serve the feed dynamically.
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if ((req.url ?? "").split("?")[0] !== "/gallery.rss") return next();
        try {
          const xml = await getXml();
          res.setHeader("Content-Type", "application/rss+xml; charset=utf-8");
          res.end(xml);
        } catch (err) {
          console.error("[gallery-rss]", err);
          next(err);
        }
      });
    },

    // Build: write gallery.rss into the output directory.
    async closeBundle() {
      if (this.meta.watchMode) return;
      const xml = await getXml();
      const outDir = resolvedConfig?.build?.outDir ?? "dist";
      const outPath = join(outDir, "gallery.rss");
      await mkdir(dirname(outPath), { recursive: true });
      await writeFile(outPath, xml, "utf-8");
      console.log("[gallery-rss] generated gallery.rss");
    },
  };
}
