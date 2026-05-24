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

## Deploy notes

`deploy.js` uses `async-neocities` with `cleanup: true`, which **deletes orphaned files** on the remote site that are not present in the local `dist/` output. This keeps the site in sync with the build but means anything uploaded out-of-band will be removed.
