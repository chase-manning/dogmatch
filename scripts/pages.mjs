import { fill, getHead, pageUrl } from "../src/app/site.mjs";

export const escapeHtml = (text) =>
  String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const tag = (name, attributes) =>
  `<${name} ${Object.entries(attributes)
    .map(([key, value]) => `${key}="${escapeHtml(value)}"`)
    .join(" ")}/>`;

// Seo.tsx takes over the tags marked data-rh once the site is running
const headHtml = (page) => {
  const { title, meta, link } = getHead(page);
  return [
    `<title>${escapeHtml(title)}</title>`,
    ...meta.map((attributes) =>
      tag("meta", { "data-rh": true, ...attributes })
    ),
    ...link.map((attributes) =>
      tag("link", { "data-rh": true, ...attributes })
    ),
  ].join("");
};

const element = (name) => (text) => `<${name}>${escapeHtml(text)}</${name}>`;
const h1 = element("h1");
const h2 = element("h2");
const p = element("p");
const li = element("li");

const linkList = (links) =>
  `<ul>${links
    .map(({ href, text }) => `<li>${anchor(href, text)}</li>`)
    .join("")}</ul>`;
const anchor = (href, text) =>
  `<a href="${escapeHtml(href)}">${escapeHtml(text)}</a>`;

const breedPath = ({ id }) => `/breeds/${id}`;

const breedHtml = ({ general, health }) =>
  [
    h1(general.name),
    p(general.shortDescription),
    "<ul>",
    li(`Group: ${general.group}`),
    li(`Lifespan: ${general.lifespan} years`),
    li(
      `Height: ${general.height} in (${Math.round(general.height * 2.54)} cm)`
    ),
    li(
      `Weight: ${general.weight} lb (${Math.round(
        general.weight * 0.453592
      )} kg)`
    ),
    li(`Personality: ${general.personalityTraits.join(", ").toLowerCase()}`),
    "</ul>",
    ...general.longDescription.split("\n").map(p),
    ...(health
      ? [
          h2("Health"),
          p(health.note),
          linkList(
            health.sources.map(({ title, url }) => ({ href: url, text: title }))
          ),
        ]
      : []),
  ].join("");

const replaceOnce = (html, find, replacement) => {
  if (html.split(find).length !== 2)
    throw new Error(`Expected one ${find} in build/index.html`);
  return html.replace(find, () => replacement);
};

/**
 * Every file to write, as a map of its path in the build folder to its text.
 * @param template The index.html that the app was built with
 */
export const buildFiles = (template, dogs, copy) => {
  const pages = Object.entries(copy.pages).map(([path, page]) => ({
    ...page,
    path,
  }));
  const indexed = pages.filter(({ noindex }) => !noindex);
  const siteLinks = linkList(
    indexed.map(({ path, title }) => ({ href: path, text: title }))
  );

  const render = (page, content) =>
    replaceOnce(
      replaceOnce(
        template,
        '<meta charset="utf-8"/>',
        `<meta charset="utf-8"/>${headHtml(page)}`
      ),
      "<noscript></noscript>",
      `<noscript>${content}${siteLinks}${p(copy.noscript)}</noscript>`
    );
  const simpleHtml = ({ title, description }) => h1(title) + p(description);

  const files = new Map();
  for (const page of pages) {
    files.set(
      page.path === "/" ? "index.html" : `${page.path.slice(1)}.html`,
      render(
        page,
        simpleHtml(page) +
          (page.path === "/breeds"
            ? linkList(
                dogs
                  .map((dog) => ({
                    href: breedPath(dog),
                    text: dog.general.name,
                  }))
                  .sort((a, b) => a.text.localeCompare(b.text))
              )
            : "")
      )
    );
  }
  for (const dog of dogs) {
    const page = {
      title: fill(copy.breedTitle, { name: dog.general.name }),
      description: dog.general.shortDescription,
      path: breedPath(dog),
      image: dog.images.small.outdoors,
    };
    files.set(`${page.path.slice(1)}.html`, render(page, breedHtml(dog)));
  }
  files.set(
    "404.html",
    render({ ...copy.notFound, path: "/404" }, simpleHtml(copy.notFound))
  );

  const urls = [...indexed.map(({ path }) => path), ...dogs.map(breedPath)].map(
    pageUrl
  );
  files.set("sitemap.txt", `${urls.join("\n")}\n`);
  files.set(
    "sitemap.xml",
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `<url><loc>${escapeHtml(url)}</loc></url>`).join("\n")}
</urlset>
`
  );
  return files;
};
