import { cp, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { isIP } from "node:net";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const source = fileURLToPath(new URL(".", import.meta.url));
const [siteUrl, outputArg] = process.argv.slice(2);
const output = await mkdirOutputPath(siteUrl, outputArg);

function publicBaseUrl(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error("Pass the public HTTPS URL of the website.");
  }
  const host = url.hostname;
  if (
    url.protocol !== "https:" || url.username || url.password || url.search || url.hash ||
    !host.includes(".") || isIP(host) ||
    /(?:^|\.)(?:localhost|local|test|invalid|example)$/.test(host) ||
    /(?:^|\.)example\.(?:com|net|org)$/.test(host)
  ) {
    throw new Error("Use the real public HTTPS website URL without credentials, a query, or a fragment.");
  }
  url.pathname = url.pathname.replace(/\/*$/, "/");
  return url;
}

function escapeMarkup(value) {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}

async function mkdirOutputPath(value, destination) {
  const base = publicBaseUrl(value);
  const path = resolve(destination ?? fileURLToPath(new URL("../build/duvo-website", import.meta.url)));
  if (path === resolve(source)) throw new Error("Use a separate output directory.");
  await mkdir(path, { recursive: true });
  return { base, path };
}

const { base, path } = output;
const shareImage = new URL("assets/duvo-share.jpg", base).href;
const pages = (await readdir(source)).filter((file) => file.endsWith(".html")).sort();
const indexable = [];

for (const file of pages) {
  const html = await readFile(resolve(source, file), "utf8");
  const home = file === "index.html";
  const url = new URL(home ? "./" : file, base).href;
  const tags = [
    `<link rel="canonical" href="${escapeMarkup(url)}">`,
    `<meta property="og:url" content="${escapeMarkup(url)}">`,
  ];
  if (home) {
    tags.push(
      `<meta property="og:image" content="${escapeMarkup(shareImage)}">`,
      '<meta property="og:image:width" content="1024">',
      '<meta property="og:image:height" content="500">',
      '<meta property="og:image:alt" content="Duvo recording a temple scene and a selfie together">',
      `<meta name="twitter:image" content="${escapeMarkup(shareImage)}">`,
      '<meta name="twitter:image:alt" content="Duvo recording a temple scene and a selfie together">',
      `<script type="application/ld+json">${JSON.stringify({
        "@context": "https://schema.org", "@type": "WebSite", name: "Duvo", url,
      }).replace(/</g, "\\u003c")}</script>`,
    );
  }
  if (!/<meta\s+name="robots"\s+content="[^"]*\bnoindex\b/i.test(html)) indexable.push(url);
  await writeFile(resolve(path, file), html.replace("</head>", `  ${tags.join("\n  ")}\n</head>`));
}

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...indexable.map((url) => `  <url><loc>${escapeMarkup(url)}</loc></url>`),
  "</urlset>",
  "",
].join("\n");

await cp(resolve(source, "assets"), resolve(path, "assets"), {
  recursive: true,
  filter: (name) => !name.endsWith("/.DS_Store"),
});
for (const file of ["styles.css", "site.js"]) await cp(resolve(source, file), resolve(path, file));
await writeFile(resolve(path, "sitemap.xml"), sitemap);
const robots = await readFile(resolve(source, "robots.txt"), "utf8");
await writeFile(resolve(path, "robots.txt"), `${robots.trimEnd()}\n\nSitemap: ${new URL("sitemap.xml", base).href}\n`);
console.log(`SEO build ready in ${path}. Sitemap contains ${indexable.length} indexable URL(s).`);
