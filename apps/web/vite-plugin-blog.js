import { readdir, readFile, stat, mkdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, extname, basename, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import { Marked } from "marked";
import hljs from "highlight.js";

const VIRTUAL_ID = "virtual:blog-posts";
const RESOLVED_ID = "\0" + VIRTUAL_ID;

const BLOG_DIR = fileURLToPath(new URL("./content/blog", import.meta.url));
const BLOG_DIR_POSIX = BLOG_DIR.replaceAll("\\", "/");

const WORDS_PER_MINUTE = 200;

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function stripTags(html) {
  return html.replace(/<[^>]*>/g, "");
}

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const marked = new Marked({
  gfm: true,
  renderer: {
    code({ text, lang }) {
      const language = (lang ?? "").trim().split(/\s+/)[0];
      const known = language && hljs.getLanguage(language);
      const body = known
        ? hljs.highlight(text, { language }).value
        : escapeHtml(text);
      const codeClass = known ? `hljs language-${language}` : "hljs";
      return `<pre class="blog-code"><code class="${codeClass}">${body}</code></pre>\n`;
    },
    // Give headings ids so posts can be deep-linked.
    heading({ tokens, depth }) {
      const text = this.parser.parseInline(tokens);
      return `<h${depth} id="${escapeHtml(slugify(stripTags(text)))}">${text}</h${depth}>\n`;
    },
  },
});

// Filenames may be prefixed with a date, e.g. "2026-01-15-hello-world.md".
function parseFileName(fileName) {
  const name = basename(fileName, extname(fileName));
  const dated = name.match(/^(\d{4}-\d{2}-\d{2})[-_](.+)$/);
  return dated
    ? { slug: slugify(dated[2]), date: new Date(`${dated[1]}T00:00:00Z`) }
    : { slug: slugify(name), date: null };
}

function toDate(value, fallback) {
  if (value instanceof Date && !Number.isNaN(value.valueOf())) return value;
  if (typeof value === "string" || typeof value === "number") {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.valueOf())) return parsed;
  }
  return fallback;
}

function firstParagraph(html) {
  const match = html.match(/<p>([\s\S]*?)<\/p>/);
  return match ? stripTags(match[1]).replace(/\s+/g, " ").trim() : "";
}

async function readPost(fileName) {
  const absPath = join(BLOG_DIR, fileName);
  const raw = await readFile(absPath, "utf-8");
  const { data, content } = matter(raw);
  const fromName = parseFileName(fileName);
  const { mtime } = await stat(absPath);

  const html = marked.parse(content);
  const words = stripTags(html).split(/\s+/).filter(Boolean).length;

  return {
    slug: typeof data.slug === "string" ? slugify(data.slug) : fromName.slug,
    title: data.title ?? fromName.slug,
    date: toDate(data.date, fromName.date ?? mtime).toISOString(),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    summary: data.summary ?? data.description ?? firstParagraph(html),
    cover: data.cover ?? null,
    fontFamily: data.fontFamily ?? null,
    draft: data.draft === true,
    readingMinutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)),
    html,
  };
}

async function collectPosts({ includeDrafts }) {
  if (!existsSync(BLOG_DIR)) return [];
  const files = await readdir(BLOG_DIR, { withFileTypes: true });
  const posts = await Promise.all(
    files
      .filter((f) => f.isFile() && extname(f.name).toLowerCase() === ".md")
      .map((f) => readPost(f.name)),
  );
  return posts
    .filter((post) => includeDrafts || !post.draft)
    .sort((a, b) => b.date.localeCompare(a.date));
}

function buildXml(posts, siteUrl) {
  const feedUrl = `${siteUrl}/blog.rss`;
  const blogUrl = `${siteUrl}/#/blog`;
  const lastBuild = new Date(posts[0]?.date ?? Date.now()).toUTCString();

  const items = posts
    .map(({ slug, title, date, summary, tags, html }) => {
      const postUrl = `${siteUrl}/#/blog/${slug}`;
      const categories = tags
        .map((tag) => `\n      <category>${escapeHtml(tag)}</category>`)
        .join("");
      return `
    <item>
      <title>${escapeHtml(title)}</title>
      <link>${escapeHtml(postUrl)}</link>
      <guid isPermaLink="false">${escapeHtml(postUrl)}</guid>
      <pubDate>${new Date(date).toUTCString()}</pubDate>${categories}
      <description><![CDATA[${summary}]]></description>
      <content:encoded><![CDATA[${html}]]></content:encoded>
    </item>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>Bayla's Blog</title>
    <link>${escapeHtml(blogUrl)}</link>
    <description>Devlogs, VRChat notes, and occasional rambling by Bayla</description>
    <atom:link href="${escapeHtml(feedUrl)}" rel="self" type="application/rss+xml"/>
    <language>en-us</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>
${items}
  </channel>
</rss>`;
}

export function blog({ siteUrl = "https://bayla.neocities.org" } = {}) {
  let posts = null;
  let resolvedConfig = null;
  let isDev = false;

  async function getPosts() {
    // Drafts stay visible while writing locally but never ship to production.
    if (!posts) posts = await collectPosts({ includeDrafts: isDev });
    return posts;
  }

  return {
    name: "blog",

    configResolved(config) {
      resolvedConfig = config;
      isDev = config.command === "serve";
    },

    // RSS auto-discovery for the blog feed.
    transformIndexHtml() {
      return [
        {
          tag: "link",
          attrs: {
            rel: "alternate",
            type: "application/rss+xml",
            title: "Bayla's Blog",
            href: "/blog.rss",
          },
          injectTo: "head",
        },
      ];
    },

    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID;
    },

    async load(id) {
      if (id !== RESOLVED_ID) return;
      return `export default ${JSON.stringify(await getPosts())};`;
    },

    // Dev: serve the feed dynamically and reload when markdown changes.
    configureServer(server) {
      server.watcher.add(BLOG_DIR);

      const onChange = (file) => {
        if (!file.replaceAll("\\", "/").startsWith(BLOG_DIR_POSIX)) return;
        posts = null;
        const mod = server.moduleGraph.getModuleById(RESOLVED_ID);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: "full-reload" });
      };
      server.watcher.on("add", onChange);
      server.watcher.on("change", onChange);
      server.watcher.on("unlink", onChange);

      server.middlewares.use(async (req, res, next) => {
        if ((req.url ?? "").split("?")[0] !== "/blog.rss") return next();
        try {
          res.setHeader("Content-Type", "application/rss+xml; charset=utf-8");
          res.end(buildXml(await getPosts(), siteUrl));
        } catch (err) {
          console.error("[blog]", err);
          next(err);
        }
      });
    },

    // Build: write blog.rss into the output directory.
    async closeBundle() {
      if (this.meta.watchMode) return;
      const list = await getPosts();
      const outDir = resolvedConfig?.build?.outDir ?? "dist";
      const outPath = join(outDir, "blog.rss");
      await mkdir(dirname(outPath), { recursive: true });
      await writeFile(outPath, buildXml(list, siteUrl), "utf-8");
      console.log(`[blog] generated blog.rss (${list.length} posts)`);
    },
  };
}
