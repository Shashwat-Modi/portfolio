#!/usr/bin/env node
// Download a cover for every book in src/data/library/books.js into
// public/images/books/{slug}.jpg, so the site serves covers locally (BookCover.jsx
// checks that path first). Node built-ins only.
//
//   node scripts/fetch-book-covers.mjs            # skip books that already have a local cover
//   node scripts/fetch-book-covers.mjs --force    # re-download everything
//
// Sources, in order:
//   1. Open Library by ISBN            (when the book has an ISBN)
//   2. Open Library search             (title + author → best English-language match's cover)
//   3. Google Books cover by ISBN      (books.google.com/books/content, 300px; no API quota)
//   4. Wikipedia article image         (only when the article is described as a book/novel)
//   5. Google Books API                (keyless quota is shared and often exhausted)
// Anything still missing is listed at the end: photograph your copy and save it as
// public/images/books/{slug}.jpg.

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { BOOKS, spineTitle } = await import(pathToFileURL(join(root, "src/data/library/books.js")).href);
const outDir = join(root, "public/images/books");
const FORCE = process.argv.includes("--force");
const UA = { "User-Agent": "portfolio-cover-fetch/1.0 (personal site build script)" };
const MIN_BYTES = 6 * 1024;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const norm = (s) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const firstAuthor = (a) => a.split(/,| & | and | with /)[0].trim();
const surname = (a) => firstAuthor(a).split(/\s+/).pop();
const shortTitle = (t) => spineTitle(t).split(":")[0].trim();

async function getJson(url) {
  const res = await fetch(url, { headers: UA });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${new URL(url).host}`);
  return res.json();
}

async function download(url) {
  const res = await fetch(url, { headers: UA, redirect: "follow" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const type = res.headers.get("content-type") ?? "";
  if (!type.startsWith("image/")) throw new Error(`not an image (${type})`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < MIN_BYTES) throw new Error(`too small (${buf.length} B)`);
  return buf;
}

// 1. Open Library by ISBN
async function olIsbn(b) {
  if (!b.isbn) return null;
  return { url: `https://covers.openlibrary.org/b/isbn/${b.isbn}-L.jpg?default=false`, source: "openlibrary-isbn", match: b.isbn };
}

// 2. Open Library search: best title match by the right author that has a cover
async function olSearch(b) {
  const url = new URL("https://openlibrary.org/search.json");
  url.search = new URLSearchParams({ title: shortTitle(b.title), author: surname(b.author), fields: "title,author_name,cover_i,edition_count,language", limit: "10" }).toString();
  const data = await getJson(url);
  const want = norm(shortTitle(b.title));
  const docs = (data.docs ?? [])
    .filter((d) => !/\b(german|french|spanish|italian|deutsch|edition)\b/i.test(d.title))
    .filter((d) => d.cover_i && (!d.language || d.language.includes("eng")) && (d.author_name ?? []).some((a) => norm(a).includes(norm(surname(b.author)))))
    // exact short title ("Arnold"), or a title that begins with the full title incl. subtitle
    .map((d) => ({ d, t: norm(d.title.split(":")[0]), full: norm(d.title) }))
    .filter((x) => x.t === want || x.full.startsWith(norm(b.title)))
    .sort((a, b2) => (b2.t === want) - (a.t === want) || (b2.d.edition_count ?? 0) - (a.d.edition_count ?? 0));
  if (!docs.length) return null;
  const d = docs[0].d;
  return { url: `https://covers.openlibrary.org/b/id/${d.cover_i}-L.jpg?default=false`, source: "openlibrary-search", match: `${d.title} — ${d.author_name?.[0]}` };
}

// 3. Google Books' public cover endpoint (a ~1 KB "image not available" PNG is rejected by MIN_BYTES)
async function googleCover(b) {
  if (!b.isbn) return null;
  return { url: `https://books.google.com/books/content?vid=ISBN${b.isbn}&printsec=frontcover&img=1&zoom=1&fife=w600`, source: "google-cover", match: b.isbn };
}

// 4. Wikipedia lead image of the book's article
async function wikipedia(b) {
  const t = shortTitle(b.title);
  for (const page of [`${t} (novel)`, `${t} (book)`, t]) {
    const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(page.replace(/ /g, "_"))}`, { headers: UA });
    await sleep(300);
    if (!res.ok) continue;
    const s = await res.json();
    const desc = `${s.description ?? ""} ${s.extract ?? ""}`;
    const img = s.originalimage?.source;
    if (!img || s.type !== "standard") continue;
    if (!/\b(novel|book|memoir|autobiography)\b/i.test(s.description ?? "") || !desc.includes(surname(b.author))) continue;
    return { url: img, source: "wikipedia", match: `${s.title} — ${s.description}` };
  }
  return null;
}

// 5. Google Books API
let googleBlocked = false;
async function google(b) {
  if (googleBlocked) return null;
  const q = b.isbn ? `isbn:${b.isbn}` : `intitle:"${shortTitle(b.title)}" inauthor:${surname(b.author)}`;
  const res = await fetch(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&maxResults=5`, { headers: UA });
  if (res.status === 429) {
    googleBlocked = true;
    return null;
  }
  if (!res.ok) return null;
  const items = (await res.json()).items ?? [];
  const want = norm(shortTitle(b.title));
  const hit = items.find((i) => i.volumeInfo?.imageLinks?.thumbnail && norm(i.volumeInfo.title ?? "").startsWith(want));
  if (!hit) return null;
  const url = hit.volumeInfo.imageLinks.thumbnail.replace(/^http:/, "https:").replace("&edge=curl", "").replace(/zoom=\d/, "zoom=1");
  return { url, source: "google-books", match: hit.volumeInfo.title };
}

mkdirSync(outDir, { recursive: true });
const rows = [];
for (const b of BOOKS) {
  const file = join(outDir, `${b.slug}.jpg`);
  if (existsSync(file) && !FORCE) {
    rows.push({ slug: b.slug, status: "OK", source: "existing", note: "" });
    continue;
  }
  let row = { slug: b.slug, status: "MISS", source: "-", note: "" };
  const tried = [];
  for (const step of [olIsbn, olSearch, googleCover, wikipedia, google]) {
    try {
      const found = await step(b);
      if (!found) {
        tried.push(`${step.name}: none`);
        continue;
      }
      const buf = await download(found.url);
      writeFileSync(file, buf);
      row = { slug: b.slug, status: step === olIsbn ? "OK" : "CHECK", source: found.source, note: `${Math.round(buf.length / 1024)} KB · ${found.match}` };
      break;
    } catch (e) {
      tried.push(`${step.name}: ${e.message}`);
    } finally {
      await sleep(300);
    }
  }
  if (row.status === "MISS") row.note = tried.join("; ");
  rows.push(row);
  console.log(`${row.status.padEnd(5)} ${b.slug.padEnd(48)} ${row.source.padEnd(18)} ${row.note}`);
}

const tally = rows.reduce((a, r) => ((a[r.status] = (a[r.status] ?? 0) + 1), a), {});
console.log(`\n${JSON.stringify(tally)}  (CHECK = matched by title search; eyeball it once)`);
const misses = rows.filter((r) => r.status === "MISS");
if (misses.length) console.log(`Still without a cover — photograph these as public/images/books/{slug}.jpg:\n  ${misses.map((r) => r.slug).join("\n  ")}`);
if (googleBlocked) console.log("Google Books returned 429 (shared keyless quota) and was skipped after that.");
