// Notebook entries: drives /notebook and /notebook/:slug.
// An entry opens as an essay once its status is "published"; until then its page
// shows the site's "Still Compiling…" placeholder. Optional fields render only when set.

/**
 * @typedef {Object} NotebookEntry
 * @property {string} slug
 * @property {string} index                 "01"–"99", shown as the ledger number
 * @property {string} title
 * @property {"compiling" | "published"} status
 * @property {string} [subtitle]
 * @property {string | null} [date]         e.g. "2027-01-15"
 * @property {string | null} [readTime]     e.g. "8 min read"
 * @property {string[]} [tags]
 */

/** @type {NotebookEntry[]} */
export const NOTEBOOK = [
  { index: "01", slug: "data-ethics", title: "Data Ethics", status: "compiling", subtitle: "", date: null, readTime: null, tags: [] },
  { index: "02", slug: "data-science-in-sports", title: "Data Science in Sports", status: "compiling", subtitle: "", date: null, readTime: null, tags: [] },
  { index: "03", slug: "people-analytics", title: "People Analytics", status: "compiling", subtitle: "", date: null, readTime: null, tags: [] },
  { index: "04", slug: "data-science-in-strategy", title: "Data Science in Strategy", status: "compiling", subtitle: "", date: null, readTime: null, tags: [] },
];

export const STATUS_LABEL = { compiling: "Compiling", published: "Published" };

export const getNotebookEntry = (slug) => NOTEBOOK.find((e) => e.slug === slug) ?? null;

/** @param {NotebookEntry[]} entries */
function validateNotebook(entries) {
  const slugs = new Set();
  for (const e of entries) {
    const fail = (msg) => {
      throw new Error(`notebook.js ${e.slug ?? "?"}: ${msg}`);
    };
    if (!/^[a-z0-9-]+$/.test(e.slug ?? "")) fail("slug must be lowercase kebab-case");
    if (slugs.has(e.slug)) fail("duplicate slug");
    slugs.add(e.slug);
    if (!/^\d{2}$/.test(e.index ?? "")) fail('index must look like "01"');
    if (typeof e.title !== "string" || !e.title.trim()) fail("missing title");
    if (!(e.status in STATUS_LABEL)) fail(`bad status "${e.status}"`);
    if (e.tags && !Array.isArray(e.tags)) fail("tags must be string[]");
  }
  return entries;
}

validateNotebook(NOTEBOOK);
