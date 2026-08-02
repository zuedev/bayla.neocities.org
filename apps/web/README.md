# bayla.neocities.org

> Bayla's personal website, hosted on [Neocities](https://neocities.org).

A small React + Vite SPA deployed to Neocities.

## Prerequisites

- Node.js (current LTS recommended)
- A Neocities account and API key

## Setup

```sh
npm install
```

Create a `.env` file in the project root with your Neocities API key:

```env
NEOCITIES_API_KEY=your-api-key-here
```

You can generate an API key from your Neocities account settings.

## Scripts

| Command                     | Description                                                                                                                                     |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`               | Start the Vite dev server with hot reload.                                                                                                      |
| `npm run build`             | Regenerate the gallery manifest and build the SPA into `dist/`.                                                                                 |
| `npm run preview`           | Preview the production build locally.                                                                                                           |
| `npm run generate-manifest` | Rebuild `public/gallery/manifest.json` from the `public/gallery/` folder tree.                                                                  |
| `npm run deploy`            | Build and deploy `dist/` to Neocities. Requires `NEOCITIES_API_KEY`. Pass `--verbose` (or `-v`) to also log the remote file list and site info. |

## Gallery

Drop images into subfolders under `public/gallery/` (e.g. `public/gallery/beauty/`, `public/gallery/memories/`). The build will pick them up automatically via `generate-manifest.js`.

## Blog

Posts are markdown files in `content/blog/`. Add a `.md` file and it appears at `/#/blog` on the next build — the dev server picks up new and edited posts without a restart.

Markdown is parsed and rendered to HTML at build time (`vite-plugin-blog.js`), so no markdown parser ships to the browser. Code blocks are syntax-highlighted during the build with `highlight.js`.

Name files `YYYY-MM-DD-my-post-title.md`; the date prefix is stripped from the URL slug and used as the publish date if the frontmatter doesn't set one.

```md
---
title: Hello, world!
date: 2026-01-12
tags: [meta, site]
summary: Shown on the post list and in the RSS feed.
draft: false
---

Post body goes here.
```

| Field     | Required | Notes                                                                    |
| --------- | -------- | ------------------------------------------------------------------------ |
| `title`   | no       | Falls back to the slug.                                                  |
| `date`    | no       | Falls back to the filename date prefix, then the file's mtime.           |
| `tags`    | no       | Drives the tag filter on the list page and RSS `<category>` entries.     |
| `summary` | no       | Falls back to the post's first paragraph.                                |
| `slug`    | no       | Overrides the slug derived from the filename.                            |
| `draft`   | no       | `true` shows the post in `npm run dev` only; it is excluded from builds. |

The build also writes an RSS feed to `blog.rss`, linked from the site `<head>`.

## Deploy notes

`deploy.js` uses `async-neocities` with `cleanup: true`, which **deletes orphaned files** on the remote site that are not present in the local `dist/` output. This keeps the site in sync with the build but means anything uploaded out-of-band will be removed.
