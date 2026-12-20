// Prerender the issue's articles as plain HTML pages, for Google and AdSense.
// The flipbook stays the reading view; these pages hold the same words as real HTML.
//
// Run after a build:   npm run build && npm install --no-save puppeteer && npm run prerender
//
// What it writes (inside build/):
//   read/<slug>/index.html   one page per article (every flipbook page with real text)
//   read/index.html          list of all articles
//   sitemap.xml              flipbook + every article
//   index.html               the flipbook page, now with the article list inside #root for crawlers
const fs = require("fs");
const path = require("path");
const http = require("http");

const ROOT = path.join(__dirname, "..");
const BUILD = path.join(ROOT, "build");
const BASE = (require(path.join(ROOT, "package.json")).homepage || "/").replace(/\/?$/, "/"); // "/highlights/"
const SITE = process.env.ARCHIVE_ORIGIN || "https://archive.impilomag.co.za";
const ISSUE = process.env.ISSUE_TITLE || "Impilo Magazine Highlights";
const MIN_TEXT = Number(process.env.MIN_TEXT || 400); // pages with less text (covers, photo pages) get no article page

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const slugify = (s) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70) || "page";
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".woff2": "font/woff2", ".woff": "font/woff", ".mp4": "video/mp4", ".mp3": "audio/mpeg" };

function loadBrowserLib() {
  for (const name of ["puppeteer", "playwright"]) {
    try { return { name, lib: require(require.resolve(name, { paths: [ROOT, process.cwd()] })) }; } catch {}
  }
  console.error("Needs puppeteer:  npm install --no-save puppeteer");
  process.exit(1);
}

// tiny static server for build/ under BASE (no extra packages)
function serve() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split("?")[0]);
      if (!p.startsWith(BASE)) { res.writeHead(404); return res.end(); }
      p = path.join(BUILD, p.slice(BASE.length));
      if (!p.startsWith(BUILD)) { res.writeHead(403); return res.end(); }
      if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, "index.html");
      if (!fs.existsSync(p)) p = path.join(BUILD, "index.html");
      res.writeHead(200, { "Content-Type": TYPES[path.extname(p)] || "application/octet-stream" });
      fs.createReadStream(p).pipe(res);
    }).listen(0, "127.0.0.1", () => resolve(server));
  });
}

(async () => {
  if (!fs.existsSync(path.join(BUILD, "index.html"))) { console.error("Run npm run build first."); process.exit(1); }
  const indexFile = path.join(BUILD, "index.html");
  // start from a clean copy of the built page (running twice must not stack the article list)
  const original = fs.readFileSync(indexFile, "utf8").replace(/<div id="root">[\s\S]*?<\/div><!--seo-->/, '<div id="root"></div>');

  const server = await serve();
  const url = `http://127.0.0.1:${server.address().port}${BASE}`;
  const { name, lib } = loadBrowserLib();
  const browser = name === "puppeteer"
    ? await lib.launch({ headless: true, args: ["--no-sandbox", "--disable-setuid-sandbox"] })
    : await lib.chromium.launch();
  const page = await browser.newPage();
  if (page.setViewport) await page.setViewport({ width: 1280, height: 900 }); else await page.setViewportSize({ width: 1280, height: 900 });
  console.log(`prerender: opening ${url} with ${name}`);
  await page.goto(url, { waitUntil: name === "puppeteer" ? "networkidle2" : "networkidle", timeout: 180000 });
  await new Promise((r) => setTimeout(r, 3000));

  // every flipbook page, in order: its HTML, title, first paragraph and text size
  const pages = await page.evaluate(() => {
    const els = Array.from(document.querySelectorAll(".demo-book .page, .stf__parent .page"));
    const seen = new Set();
    return els.filter((el) => !seen.has(el) && seen.add(el)).map((el, i) => {
      const clone = el.cloneNode(true);
      clone.removeAttribute("style");
      clone.querySelectorAll("script").forEach((s) => s.remove());
      const text = (el.textContent || "").replace(/\s+/g, " ").trim();
      const heading = el.querySelector("h1, h2, h3");
      const para = Array.from(el.querySelectorAll("p")).map((p) => p.textContent.replace(/\s+/g, " ").trim()).find((t) => t.length > 60) || "";
      const img = el.querySelector("img[src^='http']");
      return { index: i, html: clone.outerHTML, textLength: text.length, title: heading ? heading.textContent.replace(/\s+/g, " ").trim() : "", para, image: img ? img.src : "" };
    });
  });
  await browser.close();
  server.close();

  // head of the built page without the app's own scripts: keeps the CSS, fonts, analytics and AdSense tags
  const head = original.match(/<head>([\s\S]*?)<\/head>/)[1]
    .replace(/<script[^>]*src="[^"]*static\/js\/[^"]*"[^>]*><\/script>/g, "")
    .replace(/<title>[\s\S]*?<\/title>/, "")
    .replace(/<meta name="description"[^>]*>/g, "");

  const used = new Set();
  const articles = pages.filter((p) => p.textLength >= MIN_TEXT).map((p) => {
    const title = p.title || p.para.slice(0, 60) || `Page ${p.index + 1}`;
    let slug = slugify(title), k = 2;
    while (used.has(slug)) slug = `${slugify(title)}-${k++}`;
    used.add(slug);
    return { ...p, title, slug };
  });

  const readCss = `<style>
.read-wrap{max-width:900px;margin:0 auto;padding:16px}
.read-top{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font:15px system-ui,sans-serif;margin-bottom:16px}
.read-top a{text-decoration:none}
.read-article .page{position:static!important;display:block!important;transform:none!important;width:auto!important;height:auto!important;min-height:0!important;box-shadow:none!important}
.read-article .page *{max-width:100%}
.read-nav{display:flex;justify-content:space-between;gap:12px;margin:24px 0;font:15px system-ui,sans-serif}
</style>`;

  const shell = (title, description, canonical, image, body) => `<!doctype html><html lang="en"><head>${head}
<title>${esc(title)}</title><meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(canonical)}"><meta property="og:type" content="article">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${esc(canonical)}">
${image ? `<meta property="og:image" content="${esc(image)}"><meta name="twitter:card" content="summary_large_image">` : ""}${readCss}</head><body>${body}</body></html>`;

  fs.rmSync(path.join(BUILD, "read"), { recursive: true, force: true });
  articles.forEach((a, i) => {
    const prev = articles[i - 1], next = articles[i + 1];
    const body = `<div class="read-wrap">
<div class="read-top"><a href="${BASE}read/">← All articles</a><a href="${BASE}?page=${a.index + 1}">Read it in the flipbook →</a></div>
<article class="read-article">${a.html}</article>
<nav class="read-nav"><span>${prev ? `<a href="${BASE}read/${prev.slug}/">← ${esc(prev.title)}</a>` : ""}</span><span>${next ? `<a href="${BASE}read/${next.slug}/">${esc(next.title)} →</a>` : ""}</span></nav>
</div>`;
    const dir = path.join(BUILD, "read", a.slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), shell(`${a.title} | ${ISSUE}`, a.para.slice(0, 160) || `${a.title}, from ${ISSUE}.`, `${SITE}${BASE}read/${a.slug}/`, a.image, body));
  });

  const list = `<ul>${articles.map((a) => `<li><a href="${BASE}read/${a.slug}/">${esc(a.title)}</a></li>`).join("")}</ul>`;
  fs.mkdirSync(path.join(BUILD, "read"), { recursive: true });
  fs.writeFileSync(path.join(BUILD, "read", "index.html"), shell(`All articles | ${ISSUE}`, `Every article in ${ISSUE}.`, `${SITE}${BASE}read/`, "",
    `<div class="read-wrap"><div class="read-top"><a href="${BASE}">← Open the flipbook</a></div><h1>${esc(ISSUE)}</h1>${list}</div>`));

  // article list inside #root of the flipbook page (React replaces it when it loads)
  fs.writeFileSync(indexFile, original.replace('<div id="root"></div>', `<div id="root"><nav aria-label="Articles in this issue"><h1>${esc(ISSUE)}</h1>${list}</nav></div><!--seo-->`));

  const urls = [`${SITE}${BASE}`, `${SITE}${BASE}read/`, ...articles.map((a) => `${SITE}${BASE}read/${a.slug}/`)];
  fs.writeFileSync(path.join(BUILD, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc></url>`).join("\n")}\n</urlset>\n`);

  console.log(`prerender: ${pages.length} flipbook pages, ${articles.length} article pages written (pages under ${MIN_TEXT} characters skipped)`);
  articles.forEach((a) => console.log(`  ${BASE}read/${a.slug}/  (${a.textLength} chars)`));
})().catch((e) => { console.error("prerender failed:", e); process.exit(1); });
