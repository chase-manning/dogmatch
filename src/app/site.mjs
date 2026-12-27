// Shared by the site and scripts/prerender.mjs, so that the pages written at
// build time and the pages drawn in the browser always agree.

export const SITE_URL = "https://dogmatch.me";
const OPEN_DOG_REGISTRY = "https://v1-3k26ucvzka-uc.a.run.app";

/** @returns {import("../components/DogContext").DogType[]} */
export const readDogs = ({ data }) => {
  if (!Array.isArray(data) || data.length === 0)
    throw new Error("The breed data has no breeds in it");
  return data;
};

export const fetchDogs = async () => {
  const response = await fetch(OPEN_DOG_REGISTRY);
  if (!response.ok)
    throw new Error(`The breed data returned status ${response.status}`);
  return readDogs(await response.json());
};

/**
 * Replaces each {key} in a sentence.
 * @param {string} text
 * @param {Record<string, string | number>} values
 */
export const fill = (text, values) =>
  text.replace(/{(\w+)}/g, (_, key) => String(values[key]));

/** @param {string} path */
export const pageUrl = (path) =>
  new URL(path.replace(/\/+$/, ""), SITE_URL).href;

/**
 * Everything a page's <head> says about it, for search engines and for the
 * previews shown when a link is shared.
 * @param {{
 *   title: string,
 *   description: string,
 *   path: string,
 *   image?: string,
 *   noindex?: boolean
 * }} page
 */
export const getHead = ({ title, description, path, image, noindex }) => {
  // Not every app that draws previews can read WebP, and every photo has a JPG
  const preview = image
    ? {
        url: new URL(image.replace(/\.\w+$/, ".jpg")).href,
        width: 512,
        height: 512,
      }
    : { url: `${SITE_URL}/og-image.png`, width: 1200, height: 630 };

  // Preview tools fetch og:url instead of the link they were given, which would
  // lose what a shared results link holds, so only pages to be indexed have one
  const url = pageUrl(path);

  return {
    title,
    meta: [
      { name: "description", content: description },
      ...(noindex ? [{ name: "robots", content: "noindex" }] : []),
      { property: "og:site_name", content: "dogmatch" },
      { property: "og:type", content: "website" },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      ...(noindex ? [] : [{ property: "og:url", content: url }]),
      { property: "og:image", content: preview.url },
      { property: "og:image:width", content: String(preview.width) },
      { property: "og:image:height", content: String(preview.height) },
      {
        name: "twitter:card",
        content: image ? "summary" : "summary_large_image",
      },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: preview.url },
    ],
    link: noindex ? [] : [{ rel: "canonical", href: url }],
  };
};
