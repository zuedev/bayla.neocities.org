import path from "node:path";
import { NeocitiesAPIClient } from "async-neocities";

// check we have an api key
if (!process.env.NEOCITIES_API_KEY) {
  console.error("Please set the NEOCITIES_API_KEY environment variable.");
  process.exit(1);
}

const client = new NeocitiesAPIClient(process.env.NEOCITIES_API_KEY);

console.log(await client.list()); // site files
console.log(await client.info()); // site info

await client.deploy({
  directory: path.join(import.meta.dirname, "./public"), // local directory to deploy
  cleanup: true, // delete orphaned files
});
