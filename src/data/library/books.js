// Single source of truth for the Library shelf.
//
// The site is plain JS (no TypeScript, no MDX), so the shape is typed with JSDoc
// (editors type-check against it) and enforced at import time by validateBooks().
//
// Display rules:
//   - No publisher names or edition strings, anywhere.
//   - `pages` is INTERNAL: it only scales spine thickness and feeds estimatedReadTime().
//     Never render the raw count.
//   - `isbn` is INTERNAL: it only feeds the Open Library cover fallback. Never render it.

/** @typedef {"read" | "reading" | "to-read"} BookStatus */
/** @typedef {"short" | "standard" | "tall"} HeightTier */

/**
 * @typedef {Object} Book
 * @property {string} slug
 * @property {string} [catalogId]          legacy internal id ("LIB-001"); never shown — slug is the identifier
 * @property {string} title
 * @property {string} author
 * @property {BookStatus} status
 * @property {string} spineColor           hex
 * @property {string} textColor            hex
 * @property {string} [accentColor]        hex; a tiny hairline accent on the spine (optional)
 * @property {HeightTier} heightTier
 * @property {string[]} genres
 * @property {number | null} pages         INTERNAL ONLY
 * @property {number | string | null} originalYear
 * @property {string} [isbn]               INTERNAL ONLY
 * @property {string} [coverImage]         path under /public, overrides the Open Library lookup
 * @property {string} [translator]
 * @property {string} [series]
 * @property {string[]} [vibeTags]
 * @property {number | null} [rating]      out of 10
 * @property {string} [bestFor]
 * @property {string} [skipIf]
 * @property {string} [bestQuote]
 * @property {string} [shortNote]
 * @property {string} [startedDate]
 * @property {string} [finishedDate]
 * @property {boolean} [reread]
 * @property {string} [review]             Markdown
 */

/** @type {Book[]} */
export const BOOKS = [
  { catalogId: "LIB-001", slug: "arnold-bodybuilding-book", title: "Arnold: The Education of a Bodybuilder", author: "Arnold Schwarzenegger & Douglas Kent Hall", status: "to-read", spineColor: "#c9bfa9", textColor: "#2c261f", heightTier: "standard", pages: null, originalYear: 1977, genres: ["Fitness", "Bodybuilding", "Memoir"], shortNote: "My dad's old copy — kept on the shelf for family history and the training side of life." },
  { catalogId: "LIB-002", slug: "grit-the-battle-within", title: "Grit: The Battle Within", author: "Ankit Gupta", status: "to-read", spineColor: "#4a7c8c", textColor: "#f5f0e6", heightTier: "standard", pages: 256, originalYear: 2022, isbn: "9789355203359", genres: ["Memoir", "Inspiration"] },
  { catalogId: "LIB-003", slug: "happiness-samurai", title: "Happiness Samurai", author: "Manny Anchan", status: "to-read", spineColor: "#c9a84c", textColor: "#262116", heightTier: "standard", pages: 188, originalYear: 2021, genres: ["Self-Help", "Philosophy"] },
  { catalogId: "LIB-004", slug: "competing-against-luck", title: "Competing Against Luck", author: "Clayton M. Christensen, Taddy Hall, Karen Dillon, David S. Duncan", status: "to-read", spineColor: "#6e6d52", textColor: "#f2ede2", heightTier: "standard", pages: 288, originalYear: 2016, genres: ["Business", "Innovation", "Strategy"] },
  { catalogId: "LIB-005", slug: "the-honest-always-stand-alone", title: "The Honest Always Stand Alone", author: "C.G. Somiah", status: "to-read", spineColor: "#8d7156", textColor: "#f5efe6", heightTier: "standard", pages: 273, originalYear: 2010, isbn: "9788189738716", genres: ["Biography", "Memoir", "India"] },
  { catalogId: "LIB-006", slug: "transcendence", title: "Transcendence: My Spiritual Experiences with Pramukh Swamiji", author: "A.P.J. Abdul Kalam with Arun Tiwari", status: "to-read", spineColor: "#b8643b", textColor: "#faf3e8", heightTier: "standard", pages: null, originalYear: 2015, isbn: "9789351774051", genres: ["Spirituality", "Memoir"] },
  { catalogId: "LIB-009", slug: "unposted-letter", title: "Unposted Letter", author: "Mahatria Ra", status: "to-read", spineColor: "#2c2826", textColor: "#efe7dc", accentColor: "#a8473b", heightTier: "standard", pages: 200, originalYear: 2008, genres: ["Self-Help", "Spirituality"] },
  { catalogId: "LIB-010", slug: "the-arthashastra", title: "The Arthashastra", author: "Kautilya", translator: "L.N. Rangarajan", status: "to-read", spineColor: "#241f1c", textColor: "#c9aa76", heightTier: "standard", pages: 819, originalYear: "c. 4th–3rd c. BCE", isbn: "9780140446036", genres: ["Classics", "Politics", "Economics", "History"] },
  { catalogId: "LIB-011", slug: "leadership-learnings-chhatrapati-shivaji-maharaj", title: "Leadership Learnings from Chhatrapati Shivaji Maharaj", author: "Cyrus M. Gonda, Dr. Nitin Parab", status: "to-read", spineColor: "#2d3a4a", textColor: "#ebe3d5", heightTier: "standard", pages: 196, originalYear: 2013, isbn: "9789381860618", genres: ["Leadership", "Indian History"] },
  { catalogId: "LIB-012", slug: "life-without-limits", title: "Life Without Limits", author: "Nick Vujicic", status: "read", spineColor: "#73857e", textColor: "#f4efe6", heightTier: "standard", pages: 288, originalYear: 2010, isbn: "9780307589743", genres: ["Memoir", "Motivation", "Self-Help"], rating: null, review: "" },
  { catalogId: "LIB-013", slug: "outliers", title: "Outliers: The Story of Success", author: "Malcolm Gladwell", status: "read", spineColor: "#e3dac9", textColor: "#2c2824", heightTier: "standard", pages: 320, originalYear: 2008, isbn: "9780141036250", genres: ["Psychology", "Sociology", "Non-fiction"], rating: null, review: "" },
  { catalogId: "LIB-014", slug: "a-poem-for-cry", title: "A Poem for Cry: Favourite Poems of Famous Indians", author: "Avanti Maluste & Sudeep Doshi (eds.)", status: "to-read", spineColor: "#687494", textColor: "#f4efe6", heightTier: "standard", pages: 235, originalYear: 2008, isbn: "9780670049981", genres: ["Poetry", "Anthology", "India"] },
  { catalogId: "LIB-015", slug: "upstream", title: "Upstream", author: "Dan Heath", status: "to-read", spineColor: "#3c7375", textColor: "#f2ede2", heightTier: "standard", pages: 320, originalYear: 2020, isbn: "9781787632745", genres: ["Business", "Systems Thinking", "Non-fiction"] },
  { catalogId: "LIB-016", slug: "battle-hymn-of-the-tiger-mother", title: "Battle Hymn of the Tiger Mother", author: "Amy Chua", status: "to-read", spineColor: "#dfd4be", textColor: "#7d2b2b", heightTier: "tall", pages: 256, originalYear: 2011, isbn: "9780143120582", genres: ["Memoir", "Parenting", "Culture"] },
  { catalogId: "LIB-017", slug: "start-with-why", title: "Start with Why", author: "Simon Sinek", status: "to-read", spineColor: "#e6dfd1", textColor: "#332e29", heightTier: "standard", pages: 255, originalYear: 2009, isbn: "9781591842804", genres: ["Leadership", "Business"] },
  { catalogId: "LIB-018", slug: "made-to-stick", title: "Made to Stick", author: "Chip Heath & Dan Heath", status: "to-read", spineColor: "#3d6f80", textColor: "#f2ede4", heightTier: "standard", pages: 336, originalYear: 2007, isbn: "9781400064281", genres: ["Communication", "Psychology", "Business"] },
  { catalogId: "LIB-019", slug: "getting-to-yes", title: "Getting to Yes", author: "Roger Fisher & William Ury", status: "to-read", spineColor: "#e2dbc9", textColor: "#35593f", heightTier: "standard", pages: 200, originalYear: 1981, isbn: "9780395317570", genres: ["Negotiation", "Communication", "Business"] },
  { catalogId: "LIB-020", slug: "never-split-the-difference", title: "Never Split the Difference", author: "Chris Voss with Tahl Raz", status: "to-read", spineColor: "#e5ddd0", textColor: "#853436", heightTier: "standard", pages: 288, originalYear: 2016, isbn: "9780062407801", genres: ["Negotiation", "Psychology", "Communication"] },
  { catalogId: "LIB-021", slug: "difficult-conversations", title: "Difficult Conversations: How to Discuss What Matters Most", author: "Douglas Stone, Bruce Patton, Sheila Heen", status: "to-read", spineColor: "#3d5870", textColor: "#ebe5da", heightTier: "standard", pages: 302, originalYear: 1999, genres: ["Communication", "Psychology", "Leadership"] },
  { catalogId: "LIB-022", slug: "crucial-conversations", title: "Crucial Conversations: Tools for Talking When Stakes Are High", author: "Joseph Grenny, Kerry Patterson, Ron McMillan, Al Switzler, Emily Gregory", status: "to-read", spineColor: "#a8473b", textColor: "#f5eee2", heightTier: "tall", pages: 304, originalYear: 2021, isbn: "9781260474183", genres: ["Communication", "Leadership", "Business"] },
  { catalogId: "LIB-023", slug: "razor-sharp", title: "Razor Sharp: A Kutta Kadam Thriller", author: "Ashwin Sanghi", status: "read", spineColor: "#2a2625", textColor: "#efe7dc", accentColor: "#a8473b", heightTier: "standard", pages: 292, originalYear: null, isbn: "9789356997219", genres: ["Crime", "Thriller", "Fiction"], rating: null, review: "" },
  { catalogId: "LIB-024", slug: "death-by-meeting", title: "Death by Meeting", author: "Patrick Lencioni", status: "to-read", spineColor: "#7d776a", textColor: "#f3ede2", heightTier: "tall", pages: 272, originalYear: 2004, isbn: "9780787968052", genres: ["Business", "Leadership", "Fable"] },
  { catalogId: "LIB-025", slug: "the-coming-storm", title: "The Coming Storm", author: "Odd Arne Westad", status: "to-read", spineColor: "#2b3648", textColor: "#ebe4d8", heightTier: "tall", pages: 256, originalYear: 2026, isbn: "9780241770573", genres: ["History", "Geopolitics"] },
  { catalogId: "LIB-026", slug: "extreme-ownership", title: "Extreme Ownership", author: "Jocko Willink & Leif Babin", status: "to-read", spineColor: "#282624", textColor: "#e8e0d2", heightTier: "tall", pages: 298, originalYear: 2015, isbn: "9781250067050", genres: ["Leadership", "Military", "Memoir"] },
  { catalogId: "LIB-027", slug: "the-guest-list", title: "The Guest List", author: "Lucy Foley", status: "to-read", spineColor: "#e8e1d5", textColor: "#2a2623", heightTier: "tall", pages: 378, originalYear: 2020, genres: ["Mystery", "Thriller", "Fiction"] },
  { catalogId: "LIB-028", slug: "the-house-we-grew-up-in", title: "The House We Grew Up In", author: "Lisa Jewell", status: "to-read", spineColor: "#bd693c", textColor: "#261d17", heightTier: "tall", pages: 432, originalYear: 2013, isbn: "9780099559559", genres: ["Mystery", "Domestic Fiction", "Drama"] },
  { catalogId: "LIB-029", slug: "night-over-water", title: "Night Over Water", author: "Ken Follett", status: "to-read", spineColor: "#495b6b", textColor: "#efe9de", heightTier: "tall", pages: 400, originalYear: 1991, isbn: "9781509862535", genres: ["Historical Fiction", "Thriller"] },
  { catalogId: "LIB-030", slug: "decisive", title: "Decisive", author: "Chip Heath & Dan Heath", status: "reading", spineColor: "#c7b154", textColor: "#292418", heightTier: "tall", pages: 336, originalYear: 2013, isbn: "9780307956392", genres: ["Decision Making", "Psychology", "Business"] },
  { catalogId: "LIB-031", slug: "eat-that-frog", title: "Eat That Frog!", author: "Brian Tracy", status: "to-read", spineColor: "#4e7351", textColor: "#f2ece2", heightTier: "tall", pages: 144, originalYear: 2001, isbn: "9781523095131", genres: ["Productivity", "Self-Help"] },
  { catalogId: "LIB-032", slug: "crisis-engineering", title: "Crisis Engineering", author: "Marina Nitze, Matthew Weaver, Mikey Dickerson", status: "to-read", spineColor: "#e0dad0", textColor: "#2d3540", heightTier: "tall", pages: 336, originalYear: 2026, isbn: "9780306836862", genres: ["Systems", "Technology", "Leadership"] },
  { catalogId: "LIB-033", slug: "shaolin-how-to-win-without-fighting", title: "Shaolin: How to Win Without Fighting", author: "Bernhard Moestl", status: "to-read", spineColor: "#c9a959", textColor: "#2e281d", heightTier: "standard", pages: 312, originalYear: null, isbn: "9789355430434", genres: ["Philosophy", "Martial Arts", "Self-Help"] },
  { catalogId: "LIB-034", slug: "tough-times-never-last", title: "Tough Times Never Last, But Tough People Do!", author: "Robert H. Schuller", status: "to-read", spineColor: "#5c3538", textColor: "#efe6db", heightTier: "standard", pages: 240, originalYear: 1984, isbn: "9780553273328", genres: ["Self-Help", "Motivation"] },
  { catalogId: "LIB-035", slug: "the-innovators-dilemma", title: "The Innovator's Dilemma", author: "Clayton M. Christensen", status: "to-read", spineColor: "#8f312f", textColor: "#e0c675", heightTier: "tall", pages: 320, originalYear: 1997, isbn: "9781633691780", genres: ["Business", "Strategy", "Innovation"] },
  { catalogId: "LIB-036", slug: "vera-wongs-unsolicited-advice-for-murderers", title: "Vera Wong's Unsolicited Advice for Murderers", author: "Jesse Q. Sutanto", status: "reading", spineColor: "#5e517d", textColor: "#f2ece4", heightTier: "tall", pages: 352, originalYear: 2023, isbn: "9780593549223", genres: ["Cozy Mystery", "Fiction", "Humor"] },
  // ── Read: added Dec 2026 (series kept together, in reading order) ──
  { slug: "the-president-is-missing", title: "The President Is Missing", author: "Bill Clinton & James Patterson", status: "read", spineColor: "#28364a", textColor: "#f0eadc", heightTier: "tall", pages: null, originalYear: 2018, genres: ["Political Thriller", "Fiction"], rating: null, review: "" },
  { slug: "heads-you-win", title: "Heads You Win", author: "Jeffrey Archer", status: "read", spineColor: "#6e3438", textColor: "#f2e9dc", heightTier: "tall", pages: null, originalYear: 2018, genres: ["Historical Fiction", "Drama"], rating: null, review: "" },
  { slug: "only-time-will-tell", title: "Only Time Will Tell", author: "Jeffrey Archer", series: "Clifton Chronicles · 1", status: "read", spineColor: "#2d4054", textColor: "#ede5d4", heightTier: "standard", pages: null, originalYear: 2011, genres: ["Historical Fiction", "Family Saga"], rating: null, review: "" },
  { slug: "the-sins-of-the-father", title: "The Sins of the Father", author: "Jeffrey Archer", series: "Clifton Chronicles · 2", status: "read", spineColor: "#3d4e3e", textColor: "#eee8da", heightTier: "standard", pages: null, originalYear: 2012, genres: ["Historical Fiction", "Family Saga"], rating: null, review: "" },
  { slug: "best-kept-secret", title: "Best Kept Secret", author: "Jeffrey Archer", series: "Clifton Chronicles · 3", status: "read", spineColor: "#5c3b36", textColor: "#f0e7da", heightTier: "standard", pages: null, originalYear: 2013, genres: ["Historical Fiction", "Family Saga"], rating: null, review: "" },
  { slug: "be-careful-what-you-wish-for", title: "Be Careful What You Wish For", author: "Jeffrey Archer", series: "Clifton Chronicles · 4", status: "read", spineColor: "#4c5b69", textColor: "#f0ebe0", heightTier: "standard", pages: null, originalYear: 2014, genres: ["Historical Fiction", "Family Saga"], rating: null, review: "" },
  { slug: "mightier-than-the-sword", title: "Mightier Than the Sword", author: "Jeffrey Archer", series: "Clifton Chronicles · 5", status: "read", spineColor: "#635238", textColor: "#f4ede0", heightTier: "standard", pages: null, originalYear: 2015, genres: ["Historical Fiction", "Family Saga"], rating: null, review: "" },
  { slug: "cometh-the-hour", title: "Cometh the Hour", author: "Jeffrey Archer", series: "Clifton Chronicles · 6", status: "read", spineColor: "#3c3b52", textColor: "#efe9df", heightTier: "standard", pages: null, originalYear: 2016, genres: ["Historical Fiction", "Family Saga"], rating: null, review: "" },
  { slug: "this-was-a-man", title: "This Was a Man", author: "Jeffrey Archer", series: "Clifton Chronicles · 7", status: "read", spineColor: "#2a3033", textColor: "#e3c888", heightTier: "standard", pages: null, originalYear: 2016, genres: ["Historical Fiction", "Family Saga"], rating: null, review: "" },
  { slug: "nothing-ventured", title: "Nothing Ventured", author: "Jeffrey Archer", series: "William Warwick · 1", status: "read", spineColor: "#2d3b4d", textColor: "#f0eadf", heightTier: "standard", pages: null, originalYear: 2019, genres: ["Crime", "Thriller", "Fiction"], rating: null, review: "" },
  { slug: "hidden-in-plain-sight", title: "Hidden in Plain Sight", author: "Jeffrey Archer", series: "William Warwick · 2", status: "read", spineColor: "#465954", textColor: "#f0ece2", heightTier: "standard", pages: null, originalYear: 2020, genres: ["Crime", "Thriller", "Fiction"], rating: null, review: "" },
  { slug: "turn-a-blind-eye", title: "Turn a Blind Eye", author: "Jeffrey Archer", series: "William Warwick · 3", status: "read", spineColor: "#59483b", textColor: "#f2ebde", heightTier: "standard", pages: null, originalYear: 2021, genres: ["Crime", "Thriller", "Fiction"], rating: null, review: "" },
  { slug: "over-my-dead-body", title: "Over My Dead Body", author: "Jeffrey Archer", series: "William Warwick · 4", status: "read", spineColor: "#54323b", textColor: "#f1e8dc", heightTier: "standard", pages: null, originalYear: 2021, genres: ["Crime", "Thriller", "Fiction"], rating: null, review: "" },
  { slug: "next-in-line", title: "Next in Line", author: "Jeffrey Archer", series: "William Warwick · 5", status: "read", spineColor: "#3b4754", textColor: "#ede7dc", heightTier: "standard", pages: null, originalYear: 2022, genres: ["Crime", "Thriller", "Fiction"], rating: null, review: "" },
  { slug: "traitors-gate", title: "Traitors Gate", author: "Jeffrey Archer", series: "William Warwick · 6", status: "read", spineColor: "#262c2b", textColor: "#dfd0a6", heightTier: "standard", pages: null, originalYear: 2023, genres: ["Crime", "Thriller", "Fiction"], rating: null, review: "" },
  { slug: "an-eye-for-an-eye", title: "An Eye for an Eye", author: "Jeffrey Archer", series: "William Warwick · 7", status: "read", spineColor: "#694132", textColor: "#f2eadc", heightTier: "standard", pages: null, originalYear: 2024, genres: ["Crime", "Thriller", "Fiction"], rating: null, review: "" },
];

// ───────────── Validation (runs once at import; throws on a malformed entry) ─────────────

const STATUSES = new Set(["read", "reading", "to-read"]);
const TIERS = new Set(["short", "standard", "tall"]);
const HEX = /^#[0-9a-f]{6}$/i;
const OPTIONAL_STRINGS = ["isbn", "coverImage", "translator", "series", "bestFor", "skipIf", "bestQuote", "shortNote", "startedDate", "finishedDate", "review"];

/** @param {Book[]} books */
export function validateBooks(books) {
  const slugs = new Set();
  const ids = new Set();
  for (const b of books) {
    const where = `books.js (${b.slug ?? "?"})`;
    const fail = (msg) => {
      throw new Error(`${where}: ${msg}`);
    };
    for (const k of ["slug", "title", "author"]) {
      if (typeof b[k] !== "string" || !b[k].trim()) fail(`missing ${k}`);
    }
    if (!/^[a-z0-9-]+$/.test(b.slug)) fail("slug must be lowercase kebab-case");
    if ("catalogId" in b && !/^LIB-\d{3}$/.test(b.catalogId)) fail("catalogId must look like LIB-001");
    if (slugs.has(b.slug)) fail("duplicate slug");
    if (b.catalogId && ids.has(b.catalogId)) fail("duplicate catalogId");
    slugs.add(b.slug);
    if (b.catalogId) ids.add(b.catalogId);
    if (!STATUSES.has(b.status)) fail(`bad status "${b.status}"`);
    if (!TIERS.has(b.heightTier)) fail(`bad heightTier "${b.heightTier}"`);
    if (!HEX.test(b.spineColor) || !HEX.test(b.textColor)) fail("spineColor/textColor must be #rrggbb");
    if ("accentColor" in b && !HEX.test(b.accentColor)) fail("accentColor must be #rrggbb");
    if (!Array.isArray(b.genres) || b.genres.some((g) => typeof g !== "string")) fail("genres must be string[]");
    if (b.pages !== null && !(Number.isInteger(b.pages) && b.pages > 0)) fail("pages must be a positive integer or null");
    if (!(b.originalYear === null || typeof b.originalYear === "number" || typeof b.originalYear === "string")) fail("bad originalYear");
    for (const k of OPTIONAL_STRINGS) if (k in b && typeof b[k] !== "string") fail(`${k} must be a string`);
    if ("vibeTags" in b && !(Array.isArray(b.vibeTags) && b.vibeTags.every((t) => typeof t === "string"))) fail("vibeTags must be string[]");
    if ("rating" in b && b.rating !== null && !(typeof b.rating === "number" && b.rating >= 0 && b.rating <= 10)) fail("rating must be 0–10 or null");
    if ("reread" in b && typeof b.reread !== "boolean") fail("reread must be boolean");
  }
  return books;
}

validateBooks(BOOKS);

// ───────────── Helpers ─────────────

/** @param {string} slug */
export const getBook = (slug) => BOOKS.find((b) => b.slug === slug) ?? null;

/** Shelf order. */
export const shelfBooks = BOOKS;

export const currentlyReading = BOOKS.filter((b) => b.status === "reading");

/**
 * ~1.2 min/page, rounded to the nearest half hour: "~5.5 hrs", "~2 hrs", "~1 hr".
 * Returns null when pages is unknown. This is the ONLY way page counts surface in the UI.
 * @param {number | null} pages
 */
export function estimatedReadTime(pages) {
  if (!pages) return null;
  const hours = Math.max(0.5, Math.round(((pages * 1.2) / 60) * 2) / 2);
  const n = Number.isInteger(hours) ? String(hours) : hours.toFixed(1);
  return `~${n} ${hours === 1 ? "hr" : "hrs"}`;
}

/** Spine label: the main title, without the subtitle after a colon. */
export const spineTitle = (title) => title.split(":")[0].trim();

/** Spine author line: the first named author's surname ("Heath", "Christensen"). */
export function spineAuthor(author) {
  const first = author.split(/,| & | with /)[0].replace(/\(.*?\)/g, "").trim();
  return first.split(/\s+/).pop();
}

// ───────────── Spine geometry (deterministic, seeded from the slug) ─────────────
// Same slug -> same numbers on every render and every machine, so nothing jumps.

/** FNV-1a 32-bit hash of a string. */
function hash(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}
/** Independent 0–1 value for a slug + salt. */
const seeded = (slug, salt) => hash(`${slug}:${salt}`) / 0xffffffff;

const TIER_HEIGHT = { short: 144, standard: 196, tall: 230 }; // px, before jitter
const MIN_H = 148;
const MAX_H = 245;
const PAGE_MIN = 96; // The Magic Finger
const PAGE_MAX = 819; // The Arthashastra
const MIN_W = 18;
const MAX_W = 72;

export const BINDINGS = ["cloth", "gilt", "deboss", "ridged"];
export const SPINE_FONTS = ["serif", "italic", "condensed"];

// 3 books lean (deterministically chosen: the three lowest "lean" seeds on the shelf).
const LEANERS = new Map(
  [...BOOKS]
    .sort((a, b) => seeded(a.slug, "lean") - seeded(b.slug, "lean"))
    .slice(0, 3)
    .map((b, i) => [b.slug, [-2, 2.5, 3][i]]),
);

/**
 * Physical spine for a book: px height (tier ± 4–18px jitter), px width from the
 * internal page count (18px at 96pp → 72px at 819pp; unknown counts get 26–40px),
 * a binding preset, a spine font and an optional lean in degrees.
 * @param {Book} book
 */
export function spineMetrics(book) {
  const { slug } = book;
  const jitter = (4 + Math.floor(seeded(slug, "jmag") * 15)) * (seeded(slug, "jsign") < 0.5 ? -1 : 1);
  const height = Math.min(MAX_H, Math.max(MIN_H, TIER_HEIGHT[book.heightTier] + jitter));
  const width = book.pages
    ? Math.round(MIN_W + ((Math.min(Math.max(book.pages, PAGE_MIN), PAGE_MAX) - PAGE_MIN) / (PAGE_MAX - PAGE_MIN)) * (MAX_W - MIN_W))
    : Math.round(26 + seeded(slug, "w") * 14);
  return {
    height,
    width,
    binding: BINDINGS[hash(`${slug}:bind`) % BINDINGS.length],
    font: SPINE_FONTS[hash(`${slug}:font`) % SPINE_FONTS.length],
    tilt: LEANERS.get(slug) ?? 0,
  };
}

// ───────────── Covers ─────────────

/** Local cover snap, if one has been dropped into /public/images/books/. */
export const localCoverUrl = (book) => book.coverImage ?? `/images/books/${book.slug}.jpg`;

/** Open Library by ISBN; `default=false` makes it 404 when it has no cover. */
export const openLibraryCoverUrl = (book) =>
  book.isbn ? `https://covers.openlibrary.org/b/isbn/${book.isbn}-L.jpg?default=false` : null;

export const STATUS_LABEL = { read: "Read", reading: "Reading", "to-read": "On the Shelf" };

export const libraryIntro = {
  heading: "Library",
  message: "A curated corner, learning as I go.",
};
