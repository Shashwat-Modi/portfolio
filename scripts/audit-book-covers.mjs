#!/usr/bin/env node
// Book cover audit: for every book on the shelf, report which cover source the site
// will land on (same order as BookCover.jsx):
//   1. local   public/images/books/{slug}.jpg   (or the book's coverImage path)
//   2. Open Library by ISBN (default=false → 404 when it has no cover)
//   3. Google Books (ISBN; title + author only when there's no ISBN)
//   4. drawn jacket
// Usage: node scripts/audit-book-covers.mjs [--json out.json] [--no-google]
// Read-only: it makes HEAD/GET requests and writes nothing unless --json is given.

import { existsSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { BOOKS, spineTitle } = await import(pathToFileURL(join(root, "src/data/library/books.js")).href);

const args = process.argv.slice(2);
const jsonOut = args.includes("--json") ? args[args.indexOf("--json") + 1] : null;
const useGoogle = !args.includes("--no-google");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function openLibrary(isbn) {
  try {
    const res = await fetch(`https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg?default=false`, { method: "HEAD", redirect: "follow" });
    if (!res.ok) return { ok: false, note: `HTTP ${res.status}` };
    const bytes = Number(res.headers.get("content-length") ?? 0);
    // a real L-size cover is tens of KB; a few hundred bytes means a placeholder
    return bytes && bytes < 1500 ? { ok: false, note: `tiny (${bytes} B)` } : { ok: true, note: bytes ? `${Math.round(bytes / 1024)} KB` : "ok" };
  } catch (e) {
    return { ok: false, note: `error: ${e.message}` };
  }
}

let googleBlocked = false;
async function googleBooks(book) {
  if (googleBlocked) return { ok: false, note: "skipped (quota)" };
  const surname = book.author.split(/,| & | with /)[0].trim().split(/\s+/).pop();
  const q = book.isbn ? `isbn:${book.isbn}` : `intitle:"${spineTitle(book.title)}" inauthor:${surname}`;
  try {
    const res = await fetch(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&maxResults=3&fields=items(volumeInfo(title,imageLinks))`);
    if (res.status === 429) {
      googleBlocked = true;
      return { ok: false, note: "HTTP 429 (shared keyless quota used up)" };
    }
    if (!res.ok) return { ok: false, note: `HTTP ${res.status}` };
    const items = (await res.json()).items ?? [];
    const hit = items.find((i) => i.volumeInfo?.imageLinks);
    return hit ? { ok: true, note: `“${hit.volumeInfo.title}”${book.isbn ? "" : " (title match — check it's the right book)"}` } : { ok: false, note: "no image" };
  } catch (e) {
    return { ok: false, note: `error: ${e.message}` };
  }
}

const rows = [];
for (const book of BOOKS) {
  const localRel = book.coverImage ?? `/images/books/${book.slug}.jpg`;
  const local = existsSync(join(root, "public", localRel));
  let ol = { ok: false, note: book.isbn ? "" : "no ISBN" };
  let gb = { ok: false, note: "" };
  if (!local && book.isbn) {
    ol = await openLibrary(book.isbn);
    await sleep(250);
  }
  if (!local && !ol.ok && useGoogle) {
    gb = await googleBooks(book);
    await sleep(250);
  }
  const source = local ? "local" : ol.ok ? "open-library" : gb.ok ? "google-books" : "drawn jacket";
  rows.push({ slug: book.slug, isbn: book.isbn ?? null, indianIsbn: /^978(93|81)/.test(book.isbn ?? ""), source, openLibrary: ol.note, googleBooks: gb.note });
  process.stdout.write(`${source.padEnd(13)} ${book.slug}${ol.note ? `  · OL ${ol.note}` : ""}${gb.note ? `  · GB ${gb.note}` : ""}\n`);
}

const tally = rows.reduce((a, r) => ((a[r.source] = (a[r.source] ?? 0) + 1), a), {});
const indianMisses = rows.filter((r) => r.indianIsbn && r.source === "drawn jacket").map((r) => r.slug);
console.log(`\n${rows.length} books →`, tally);
if (indianMisses.length) console.log(`Indian-ISBN books without a cover (best candidates for a local photo):\n  ${indianMisses.join("\n  ")}`);
if (googleBlocked) console.log("Note: Google Books returned 429 — keyless requests share one daily quota. Results for later books were skipped.");
if (jsonOut) {
  writeFileSync(jsonOut, JSON.stringify({ generatedAt: new Date().toISOString(), tally, rows }, null, 2));
  console.log(`wrote ${jsonOut}`);
}
