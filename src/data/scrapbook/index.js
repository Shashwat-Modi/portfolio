// Registry of Scrapbook entries, newest first. The /scrapbook index page and
// the nav read from here; each entry's full content lives in its own files
// (src/data/scrapbook/<slug>.*, public/scrapbook/<slug>/).
import { card as geminidsCard } from "./geminids-2026.story";

export const scrapbookIntro = {
  heading: "Scrapbook",
  message: "Things I made, saw, or couldn’t stop thinking about, pinned down before they fade.",
};

// Category labels shown on /scrapbook (dimmed until they have an entry).
export const scrapbookCategories = [
  "Night Sky",
  "Music & Mashups",
  "Formula 1",
  "Martial Arts",
  "Basketball",
  "Coffee",
  "Travel",
  "Food",
  "Bughouse Chess",
].sort((a, b) => a.localeCompare(b));

export const scrapbookEntries = [
  {
    slug: "geminids-2026",
    number: "01",
    title: "Two Meteors, Ten Minutes Apart",
    category: "Night Sky",
    date: "14 Dec 2026",
    place: "Mumbai rooftop",
    teaser: geminidsCard.teaser,
    route: "/scrapbook/geminids-2026",
    cover: {
      src: "/scrapbook/geminids-2026/meteor32_crop_4x5.webp",
      width: 1275,
      height: 1594,
      alt: "A green-yellow meteor streak crossing the night sky between Orion's belt and brilliant Sirius.",
    },
  },
];
