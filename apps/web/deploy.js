import path from "node:path";
import { NeocitiesAPIClient } from "async-neocities";

// check we have an api key
if (!process.env.NEOCITIES_API_KEY) {
  console.error("Please set the NEOCITIES_API_KEY environment variable.");
  process.exit(1);
}

const client = new NeocitiesAPIClient(process.env.NEOCITIES_API_KEY);

const verbose =
  process.argv.includes("--verbose") || process.argv.includes("-v");
if (verbose) {
  console.log(await client.list()); // site files
  console.log(await client.info()); // site info
}

await client.deploy({
  directory: path.join(import.meta.dirname, "./dist"), // built SPA output
  cleanup: true, // intentional: deletes remote files not present in dist/ to keep the site in sync
});
