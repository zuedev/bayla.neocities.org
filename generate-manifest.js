import { readdir, writeFile } from "node:fs/promises";
import { join, parse, relative } from "node:path";
import { fileURLToPath } from "node:url";

const GALLERY_DIR = fileURLToPath(new URL("./public/gallery", import.meta.url));
const MANIFEST_PATH = join(GALLERY_DIR, "manifest.json");

async function buildNode(absPath, id) {
  const entries = await readdir(absPath, { withFileTypes: true });
  const children = [];

  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const entryAbs = join(absPath, entry.name);

    if (entry.isDirectory()) {
      children.push(await buildNode(entryAbs, entry.name));
    } else if (entry.isFile()) {
      if (entry.name === "manifest.json" || entry.name === "index.html")
        continue;
      children.push({
        id: parse(entry.name).name,
        type: "file",
        src: relative(absPath, entryAbs).replace(/\\/g, "/"),
      });
    }
  }

  return { id, type: "folder", children };
}

const root = await buildNode(GALLERY_DIR, "gallery");
// Root uses {id, children} shape (no "type") to match existing manifest.
const manifest = { id: root.id, children: root.children };

await writeFile(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + "\n");
console.log(`Wrote ${MANIFEST_PATH}`);
