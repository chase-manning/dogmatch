// Runs after the app is built, to give every page and breed an HTML file with
// its own title, description and text. Set DOGS_FILE to use a local copy of the
// breed data instead of the live API.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { setTimeout } from "node:timers/promises";
import { fetchDogs, readDogs } from "../src/app/site.mjs";
import { buildFiles } from "./pages.mjs";

const ATTEMPTS = 3;
const RETRY_DELAY = 3000;

const ROOT = path.join(import.meta.dirname, "..");
const BUILD = path.join(ROOT, "build");

const readJson = async (file) => JSON.parse(await readFile(file, "utf8"));

const loadDogs = async () => {
  if (process.env.DOGS_FILE)
    return readDogs(await readJson(process.env.DOGS_FILE));

  for (let attempt = 1; ; attempt++) {
    try {
      return await fetchDogs();
    } catch (error) {
      console.error(`Attempt ${attempt} of ${ATTEMPTS}: ${error.message}`);
      if (attempt === ATTEMPTS)
        throw new Error(
          "The breed pages need the breed data, which didn't load"
        );
      await setTimeout(RETRY_DELAY);
    }
  }
};

const files = buildFiles(
  await readFile(path.join(BUILD, "index.html"), "utf8"),
  await loadDogs(),
  await readJson(path.join(ROOT, "src/app/copy/site.json"))
);
for (const [name, text] of files) {
  const file = path.join(BUILD, name);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, text);
}
console.log(`Wrote ${files.size} files to build/`);
