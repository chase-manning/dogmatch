import assert from "node:assert/strict";
import { test } from "node:test";
import { readFile } from "node:fs/promises";
import { buildFiles, escapeHtml } from "./pages.mjs";

const copy = JSON.parse(
  await readFile(new URL("../src/app/copy/site.json", import.meta.url), "utf8")
);
const template =
  '<html><head><meta charset="utf-8"/></head><body><noscript></noscript></body></html>';

const breed = (id, name, extra = {}) => ({
  id,
  general: {
    name,
    group: "Hound",
    personalityTraits: ["Loyal", "Calm"],
    shortDescription: `The ${name} is a dog.`,
    longDescription: "First.\nSecond.",
    height: 10,
    weight: 20,
    lifespan: 12,
  },
  images: {
    small: { outdoors: `https://photos.test/${id}/small/outdoors.webp` },
  },
  ...extra,
});

const beagle = breed("beagle", "Beagle");
const griffon = breed("petit-vendéen", "Petit Vendéen");
const files = buildFiles(template, [beagle, griffon], copy);

const count = (text, find) => text.split(find).length - 1;

test("writes a file for every page and breed", () => {
  assert.deepEqual([...files.keys()].sort(), [
    "404.html",
    "breeds.html",
    "breeds/beagle.html",
    "breeds/petit-vendéen.html",
    "index.html",
    "privacy-policy.html",
    "quiz.html",
    "results.html",
    "say-hi.html",
    "sitemap.txt",
    "sitemap.xml",
    "terms-and-conditions.html",
  ]);
});

test("gives a breed its own tags", () => {
  const html = files.get("breeds/beagle.html");
  for (const text of [
    "<title>Beagle Dog Breed Information</title>",
    '<meta data-rh="true" name="description" content="The Beagle is a dog."/>',
    '<link data-rh="true" rel="canonical" href="https://dogmatch.me/breeds/beagle"/>',
    'property="og:url" content="https://dogmatch.me/breeds/beagle"',
    'property="og:title" content="Beagle Dog Breed Information"',
    'property="og:image" content="https://photos.test/beagle/small/outdoors.jpg"',
    'name="twitter:card" content="summary"',
    "<h1>Beagle</h1>",
    "<li>Height: 10 in (25 cm)</li>",
    "<p>Second.</p>",
  ])
    assert.equal(count(html, text), 1, text);
  assert.ok(!html.includes("noindex"));
});

test("keeps shared results and unknown pages out of search", () => {
  for (const name of ["results.html", "404.html"]) {
    const html = files.get(name);
    assert.equal(count(html, 'name="robots" content="noindex"'), 1);
    assert.equal(count(html, "canonical"), 0);
    assert.equal(count(html, "og:url"), 0);
  }
  assert.ok(!files.get("sitemap.txt").includes("results"));
});

test("lists every breed on the directory page", () => {
  const html = files.get("breeds.html");
  assert.ok(html.includes('<a href="/breeds/beagle">Beagle</a>'));
  assert.ok(html.includes('<a href="/breeds/petit-vendéen">Petit Vendéen</a>'));
});

test("encodes accents in addresses", () => {
  const url = "https://dogmatch.me/breeds/petit-vend%C3%A9en";
  assert.ok(files.get("sitemap.txt").includes(`${url}\n`));
  assert.ok(files.get("sitemap.xml").includes(`<loc>${url}</loc>`));
  assert.ok(files.get("breeds/petit-vendéen.html").includes(`href="${url}"`));
});

test("shows a health note with its sources", () => {
  const pug = breed("pug", "Pug", {
    health: {
      note: "Short faces.",
      sources: [{ title: "A study", url: "https://a.test/?b=1&c=2" }],
    },
  });
  const html = buildFiles(template, [pug], copy).get("breeds/pug.html");
  assert.ok(html.includes("<p>Short faces.</p>"));
  assert.ok(html.includes('<a href="https://a.test/?b=1&amp;c=2">A study</a>'));
});

test("escapes breed data", () => {
  const nasty = `"><script>alert('$&')</script>`;
  const html = buildFiles(template, [breed("x", nasty)], copy).get(
    "breeds/x.html"
  );
  assert.ok(!html.includes("<script"));
  assert.ok(html.includes(`<h1>${escapeHtml(nasty)}</h1>`));
});

test("fails if the app's index.html is not as expected", () => {
  assert.throws(
    () => buildFiles("<html></html>", [beagle], copy),
    /Expected one/
  );
});
