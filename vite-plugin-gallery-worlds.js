import { readdir, readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const VIRTUAL_ID = "virtual:gallery-worlds";
const RESOLVED_ID = "\0" + VIRTUAL_ID;

const GALLERY_DIR = fileURLToPath(new URL("./public/gallery", import.meta.url));
const IMAGE_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".gif", ".webp"]);

// VRChat photos tagged by VRCX embed a JSON blob (in a PNG text chunk or the
// JPEG header) describing the world, players, etc. Pull that object out of the
// raw bytes without a full PNG/JPEG parser: find the VRCX marker, then walk the
// surrounding braces (string-aware) to capture the complete object.
function extractVrcxJson(buffer) {
  const scan = buffer.toString("latin1");
  const markerIdx = scan.indexOf('"application":"VRCX"');
  if (markerIdx === -1) return null;
  const start = scan.lastIndexOf("{", markerIdx);
  if (start === -1) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = start; i < scan.length; i++) {
    const ch = scan[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') inString = true;
    else if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      // Decode the captured byte range as UTF-8 so non-ASCII names survive.
      if (depth === 0) return buffer.toString("utf8", start, i + 1);
    }
  }
  return null;
}

function extractWorldInfo(buffer) {
  const json = extractVrcxJson(buffer);
  if (!json) return null;
  try {
    const world = JSON.parse(json)?.world;
    const name =
      typeof world?.name === "string" && world.name.trim()
        ? world.name.trim()
        : null;
    const id =
      typeof world?.id === "string" && world.id.trim() ? world.id.trim() : null;
    if (!name) return null;
    return { name, id };
  } catch {
    return null;
  }
}

async function buildWorldMap() {
  const map = {};

  async function walk(absDir, urlPrefix) {
    let entries;
    try {
      entries = await readdir(absDir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const abs = join(absDir, entry.name);
      const url = `${urlPrefix}/${entry.name}`;
      if (entry.isDirectory()) {
        await walk(abs, url);
      } else if (
        entry.isFile() &&
        IMAGE_EXTENSIONS.has(extname(entry.name).toLowerCase())
      ) {
        const world = extractWorldInfo(await readFile(abs));
        if (world) map[url] = world;
      }
    }
  }

  await walk(GALLERY_DIR, "/gallery");
  return map;
}

// Exposes the extracted world names to the app via `virtual:gallery-worlds`,
// which default-exports a `{ [imageUrl]: worldName }` map.
export function galleryWorlds() {
  let cache;
  return {
    name: "gallery-worlds",
    resolveId(id) {
      return id === VIRTUAL_ID ? RESOLVED_ID : null;
    },
    async load(id) {
      if (id !== RESOLVED_ID) return null;
      if (!cache) cache = await buildWorldMap();
      return `export default ${JSON.stringify(cache)};`;
    },
  };
}
