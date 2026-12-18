#!/usr/bin/env node
// Download a poster for every entry in src/data/library/movies.js into
// public/images/movies/{slug}.{jpg|png|webp}. Node built-ins only (fetch + fs).
//
//   node scripts/fetch-movie-posters.mjs            # skip slugs that already have a poster
//   node scripts/fetch-movie-posters.mjs --force    # re-download everything
//
// Mode A (TMDB_API_KEY set in the shell — never in the browser bundle):
//   /search/movie or /search/tv by title + year → image.tmdb.org/t/p/w500{poster_path}.
//   Accepts a v3 API key or a v4 read-access token (sent as a Bearer header).
// Mode B (no key): TVMaze for shows; iTunes Search for films (country IN, then US),
//   best match by normalised title + release year, artwork upgraded to 600x900.
//   iTunes currently returns no film results at all (Dec 2026), so films then fall back
//   to the poster image of the film's English Wikipedia article, accepted only when the
//   page's description says it is a film from the right year.
//
// Every download must be an image of at least 10 KB; portrait ~2:3 is reported OK,
// anything else (or a fuzzy title/year match) is reported CHECK so you can eyeball it.

import { existsSync, mkdirSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { MOVIES } = await import(pathToFileURL(join(root, "src/data/library/movies.js")).href);
const outDir = join(root, "public/images/movies");
const FORCE = process.argv.includes("--force");
const KEY = process.env.TMDB_API_KEY?.trim();
const EXTS = ["jpg", "png", "webp"];
const MIN_BYTES = 10 * 1024;
// Wikimedia asks automated clients to identify themselves with a contact; set
// POSTER_FETCH_CONTACT (e.g. a URL or email) in your shell and it's appended here.
const contact = process.env.POSTER_FETCH_CONTACT?.trim();
const UA = { "User-Agent": `portfolio-poster-fetch/1.0${contact ? ` (${contact})` : ""}` };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const norm = (s) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const firstYear = (y) => Number(String(y).slice(0, 4));

async function getJson(url, headers = {}) {
  const res = await fetch(url, { headers: { ...UA, ...headers } });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${new URL(url).host}`);
  return res.json();
}

/** Width/height from a JPEG, PNG or WebP header (no dependencies). */
function imageSize(buf) {
  if (buf[0] === 0x89 && buf[1] === 0x50) return { type: "png", w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  if (buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") {
    const chunk = buf.toString("ascii", 12, 16);
    if (chunk === "VP8X") return { type: "webp", w: 1 + buf.readUIntLE(24, 3), h: 1 + buf.readUIntLE(27, 3) };
    if (chunk === "VP8 ") return { type: "webp", w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff };
    if (chunk === "VP8L") {
      const b = buf.readUInt32LE(21);
      return { type: "webp", w: (b & 0x3fff) + 1, h: ((b >> 14) & 0x3fff) + 1 };
    }
  }
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i < buf.length) {
      if (buf[i] !== 0xff) return null;
      const marker = buf[i + 1];
      const len = buf.readUInt16BE(i + 2);
      if ((marker >= 0xc0 && marker <= 0xcf) && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { type: "jpg", h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
      }
      i += 2 + len;
    }
  }
  return null;
}

/** Download and sanity-check an image URL. Returns { buf, size } or throws. */
async function download(url) {
  const res = await fetch(url, { headers: UA, redirect: "follow" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const type = res.headers.get("content-type") ?? "";
  if (!type.startsWith("image/")) throw new Error(`not an image (${type || "no content-type"})`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < MIN_BYTES) throw new Error(`too small (${buf.length} B)`);
  const size = imageSize(buf);
  if (!size) throw new Error("unreadable image header");
  return { buf, size };
}

// ── Mode A: TMDB ──
async function viaTmdb(m) {
  const kind = m.type === "show" ? "tv" : "movie";
  const yearKey = kind === "tv" ? "first_air_date_year" : "year";
  const bearer = KEY.startsWith("eyJ");
  const url = new URL(`https://api.themoviedb.org/3/search/${kind}`);
  url.searchParams.set("query", m.title);
  url.searchParams.set(yearKey, String(firstYear(m.year)));
  if (!bearer) url.searchParams.set("api_key", KEY);
  const data = await getJson(url, bearer ? { Authorization: `Bearer ${KEY}` } : {});
  const hit = (data.results ?? []).find((r) => r.poster_path);
  if (!hit) return null;
  const name = hit.title ?? hit.name ?? "";
  return { url: `https://image.tmdb.org/t/p/w500${hit.poster_path}`, source: "tmdb", exact: norm(name) === norm(m.title), matched: name };
}

// ── Mode B: TVMaze (shows) ──
async function viaTvmaze(m) {
  const res = await fetch(`https://api.tvmaze.com/singlesearch/shows?q=${encodeURIComponent(m.title)}`, { headers: UA });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`HTTP ${res.status} tvmaze`);
  const show = await res.json();
  const img = show.image?.original ?? show.image?.medium;
  if (!img) return null;
  const yearOk = show.premiered ? Number(show.premiered.slice(0, 4)) === firstYear(m.year) : false;
  return { url: img, source: "tvmaze", exact: norm(show.name) === norm(m.title) && yearOk, matched: `${show.name} (${show.premiered?.slice(0, 4) ?? "?"})` };
}

// ── Mode B: iTunes (films) ──
async function viaItunes(m) {
  for (const country of ["IN", "US"]) {
    const data = await getJson(`https://itunes.apple.com/search?term=${encodeURIComponent(m.title)}&entity=movie&limit=10&country=${country}`);
    const want = norm(m.title);
    const year = firstYear(m.year);
    const scored = (data.results ?? [])
      .filter((r) => r.artworkUrl100)
      .map((r) => {
        const t = norm(r.trackName ?? "");
        const y = Number((r.releaseDate ?? "").slice(0, 4));
        const titleScore = t === want ? 3 : t.startsWith(want) || want.startsWith(t) ? 2 : t.includes(want) ? 1 : 0;
        const yearScore = y === year ? 2 : Math.abs(y - year) === 1 ? 1 : 0;
        return { r, t, y, score: titleScore * 3 + yearScore, exact: titleScore === 3 && yearScore === 2 };
      })
      .filter((x) => x.score >= 6) // needs at least a near-title match
      .sort((a, b) => b.score - a.score);
    if (scored.length) {
      const best = scored[0];
      const base = best.r.artworkUrl100;
      return {
        url: base.replace(/\/\d+x\d+bb\.(jpg|png)$/, "/600x900bb.jpg"),
        fallbackUrl: base.replace(/\/\d+x\d+bb\.(jpg|png)$/, "/600x600bb.jpg"),
        source: `itunes-${country.toLowerCase()}`,
        exact: best.exact,
        matched: `${best.r.trackName} (${best.y})`,
      };
    }
    await sleep(400);
  }
  return null;
}

// ── Mode B fallback: Wikipedia article image (films) ──
async function viaWikipedia(m) {
  const year = firstYear(m.year);
  const candidates = [`${m.title} (${year} film)`, `${m.title} (film)`, m.title];
  const url = new URL("https://en.wikipedia.org/w/api.php");
  url.search = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    redirects: "1",
    prop: "pageimages|description",
    piprop: "original",
    pilicense: "any", // film posters are non-free files; the API hides them by default
    titles: candidates.join("|"),
  }).toString();
  const data = await getJson(url);
  const pages = data.query?.pages ?? [];
  // keep the requested order: most specific title first
  const resolve = (t) => {
    const n = data.query?.normalized?.find((x) => x.from === t)?.to ?? t;
    return data.query?.redirects?.find((x) => x.from === n)?.to ?? n;
  };
  for (const t of candidates) {
    const page = pages.find((pg) => pg.title === resolve(t));
    const desc = page?.description ?? "";
    if (!page?.original?.source || !/film/i.test(desc) || !desc.includes(String(year))) continue;
    return { url: page.original.source, source: "wikipedia", exact: true, matched: `${page.title} — ${desc}` };
  }
  return null;
}

mkdirSync(outDir, { recursive: true });
const rows = [];
console.log(`Mode ${KEY ? "A (TMDB)" : "B (TVMaze + iTunes, no key)"} · ${MOVIES.length} entries${FORCE ? " · --force" : ""}\n`);

for (const m of MOVIES) {
  const existing = EXTS.find((e) => existsSync(join(outDir, `${m.slug}.${e}`)));
  if (existing && !FORCE) {
    rows.push({ slug: m.slug, source: "existing", status: "OK", bytes: "-", note: `${m.slug}.${existing} kept` });
    continue;
  }
  let row = { slug: m.slug, source: "-", status: "MISS", bytes: 0, note: "" };
  try {
    const found = KEY ? await viaTmdb(m) : m.type === "show" ? await viaTvmaze(m) : (await viaItunes(m)) ?? (await viaWikipedia(m));
    if (!found) throw new Error("no match");
    let got;
    try {
      got = await download(found.url);
    } catch (e) {
      if (!found.fallbackUrl) throw e;
      got = await download(found.fallbackUrl);
      found.note = "600x600 fallback";
    }
    const { buf, size } = got;
    for (const e of EXTS) if (existsSync(join(outDir, `${m.slug}.${e}`))) unlinkSync(join(outDir, `${m.slug}.${e}`));
    writeFileSync(join(outDir, `${m.slug}.${size.type}`), buf);
    const ratio = size.h / size.w;
    const portrait = ratio >= 1.4 && ratio <= 1.6;
    const risky = [!found.exact && `matched “${found.matched}”`, !portrait && `${size.w}×${size.h} not 2:3`, found.note].filter(Boolean);
    row = { slug: m.slug, source: found.source, status: risky.length ? "CHECK" : "OK", bytes: buf.length, note: risky.length ? risky.join("; ") : `${size.w}×${size.h} · ${found.matched}` };
  } catch (e) {
    row.note = e.message;
  }
  rows.push(row);
  process.stdout.write(`${row.status.padEnd(5)} ${m.slug}\n`);
  await sleep(350);
}

const w = (k) => Math.max(k.length, ...rows.map((r) => String(r[k]).length));
const cols = ["slug", "source", "status", "bytes"];
console.log(`\n${cols.map((c) => c.padEnd(w(c))).join(" | ")} | note`);
console.log(`${cols.map((c) => "-".repeat(w(c))).join("-|-")}-|-----`);
for (const r of rows) console.log(`${cols.map((c) => String(r[c]).padEnd(w(c))).join(" | ")} | ${r.note}`);
const tally = rows.reduce((a, r) => ((a[r.status] = (a[r.status] ?? 0) + 1), a), {});
console.log(`\n${JSON.stringify(tally)} — CHECK rows are saved but worth a look; MISS rows fall back to the drawn poster.`);
