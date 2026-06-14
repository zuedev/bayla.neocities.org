import { readFile, readdir } from "node:fs/promises";
import { extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import ignore from "ignore";

const ROOT = fileURLToPath(new URL(".", import.meta.url));
const API_ROOT = fileURLToPath(new URL("../api", import.meta.url));

const TEXT_EXTENSIONS = new Set([
  ".js",
  ".jsx",
  ".ts",
  ".tsx",
  ".css",
  ".json",
  ".html",
  ".md",
  ".toml",
  ".yaml",
  ".yml",
]);

async function loadIgnore(dir) {
  const ig = ignore();
  // Always ignore .git and /.ignored/ regardless of .gitignore
  ig.add(".git");
  ig.add(".ignored");
  ig.add("dist");
  ig.add("node_modules");
  try {
    const gitignore = await readFile(join(dir, ".gitignore"), "utf8");
    ig.add(gitignore);
  } catch {
    // no .gitignore — fine
  }
  return ig;
}

async function collectFiles(dir, ignoreRoot, ig) {
  const results = [];
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return results;
  }
  for (const entry of entries) {
    const abs = join(dir, entry.name);
    const relForIgnore = relative(ignoreRoot, abs).replace(/\\/g, "/");
    if (ig.ignores(entry.isDirectory() ? relForIgnore + "/" : relForIgnore))
      continue;
    if (entry.isDirectory()) {
      results.push(...(await collectFiles(abs, ignoreRoot, ig)));
    } else if (entry.isFile()) {
      if (TEXT_EXTENSIONS.has(extname(entry.name).toLowerCase())) {
        results.push(relative(ROOT, abs).replace(/\\/g, "/"));
      }
    }
  }
  return results;
}

async function buildManifest() {
  const [webIg, apiIg] = await Promise.all([
    loadIgnore(ROOT),
    loadIgnore(API_ROOT),
  ]);
  const paths = [
    ...(await collectFiles(ROOT, ROOT, webIg)),
    ...(await collectFiles(API_ROOT, API_ROOT, apiIg)),
  ].sort();
  const entries = [];
  for (const p of paths) {
    const content = await readFile(join(ROOT, p), "utf8");
    entries.push({ path: p, content });
  }
  return JSON.stringify(entries);
}

export function sourceBrowser() {
  return {
    name: "source-browser",
    configureServer(server) {
      server.middlewares.use("/source-manifest.json", async (_req, res) => {
        try {
          const json = await buildManifest();
          res.setHeader("Content-Type", "application/json");
          res.end(json);
        } catch (err) {
          res.statusCode = 500;
          res.end(String(err));
        }
      });
    },
    async generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "source-manifest.json",
        source: await buildManifest(),
      });
    },
  };
}
