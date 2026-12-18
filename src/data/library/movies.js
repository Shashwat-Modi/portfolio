// Movies & shows I've watched: a plain visual wall. No reviews, scores, genres or grouping.
// Plain JS + JSDoc (the repo has no TypeScript); validateMovies() runs at import.

/**
 * @typedef {Object} Movie
 * @property {string} slug
 * @property {string} title
 * @property {"movie" | "show"} type
 * @property {string} year                 "2015", or a run span "2011–2019" for series
 * @property {string} directorOrCreator
 * @property {"Director" | "Creator"} directorLabel
 * @property {string[]} cast
 * @property {string} posterTone           hex, background of the drawn fallback poster
 */

/** @type {Movie[]} */
export const MOVIES = [
  { slug: "piku", title: "Piku", type: "movie", year: "2015", directorOrCreator: "Shoojit Sircar", directorLabel: "Director", cast: ["Amitabh Bachchan", "Deepika Padukone", "Irrfan Khan"], posterTone: "#6e5a3e" },
  { slug: "dangal", title: "Dangal", type: "movie", year: "2016", directorOrCreator: "Nitesh Tiwari", directorLabel: "Director", cast: ["Aamir Khan", "Sakshi Tanwar", "Fatima Sana Shaikh", "Sanya Malhotra"], posterTone: "#70422f" },
  { slug: "bhaag-milkha-bhaag", title: "Bhaag Milkha Bhaag", type: "movie", year: "2013", directorOrCreator: "Rakeysh Omprakash Mehra", directorLabel: "Director", cast: ["Farhan Akhtar", "Sonam Kapoor", "Divya Dutta"], posterTone: "#4e4738" },
  { slug: "3-idiots", title: "3 Idiots", type: "movie", year: "2009", directorOrCreator: "Rajkumar Hirani", directorLabel: "Director", cast: ["Aamir Khan", "R. Madhavan", "Sharman Joshi", "Kareena Kapoor"], posterTone: "#7d6938" },
  { slug: "solo-a-star-wars-story", title: "Solo: A Star Wars Story", type: "movie", year: "2018", directorOrCreator: "Ron Howard", directorLabel: "Director", cast: ["Alden Ehrenreich", "Emilia Clarke", "Donald Glover", "Woody Harrelson"], posterTone: "#524136" },
  { slug: "the-intern", title: "The Intern", type: "movie", year: "2015", directorOrCreator: "Nancy Meyers", directorLabel: "Director", cast: ["Robert De Niro", "Anne Hathaway"], posterTone: "#3f4f5c" },
  { slug: "the-internship", title: "The Internship", type: "movie", year: "2013", directorOrCreator: "Shawn Levy", directorLabel: "Director", cast: ["Vince Vaughn", "Owen Wilson"], posterTone: "#3d544f" },
  { slug: "oceans-eleven", title: "Ocean's Eleven", type: "movie", year: "2001", directorOrCreator: "Steven Soderbergh", directorLabel: "Director", cast: ["George Clooney", "Brad Pitt", "Matt Damon", "Julia Roberts"], posterTone: "#2e313d" },
  { slug: "suits", title: "Suits", type: "show", year: "2011–2019", directorOrCreator: "Aaron Korsh", directorLabel: "Creator", cast: ["Gabriel Macht", "Patrick J. Adams", "Rick Hoffman", "Sarah Rafferty"], posterTone: "#262d38" },
  { slug: "the-mentalist", title: "The Mentalist", type: "show", year: "2008–2015", directorOrCreator: "Bruno Heller", directorLabel: "Creator", cast: ["Simon Baker", "Robin Tunney", "Tim Kang", "Owain Yeoman"], posterTone: "#4c3f3d" },
  { slug: "monk", title: "Monk", type: "show", year: "2002–2009", directorOrCreator: "Andy Breckman", directorLabel: "Creator", cast: ["Tony Shalhoub", "Ted Levine", "Jason Gray-Stanford", "Traylor Howard"], posterTone: "#3b4252" },
  { slug: "house-md", title: "House, M.D.", type: "show", year: "2004–2012", directorOrCreator: "David Shore", directorLabel: "Creator", cast: ["Hugh Laurie", "Lisa Edelstein", "Omar Epps", "Robert Sean Leonard"], posterTone: "#2b3942" },
  { slug: "scorpion", title: "Scorpion", type: "show", year: "2014–2018", directorOrCreator: "Nick Santora", directorLabel: "Creator", cast: ["Elyes Gabel", "Katharine McPhee", "Robert Patrick", "Eddie Kaye Thomas"], posterTone: "#38353f" },
  { slug: "the-negotiator", title: "The Negotiator", type: "movie", year: "1998", directorOrCreator: "F. Gary Gray", directorLabel: "Director", cast: ["Samuel L. Jackson", "Kevin Spacey"], posterTone: "#2a3136" },
  { slug: "badla", title: "Badla", type: "movie", year: "2019", directorOrCreator: "Sujoy Ghosh", directorLabel: "Director", cast: ["Amitabh Bachchan", "Taapsee Pannu", "Amrita Singh"], posterTone: "#332a2d" },
  { slug: "moneyball", title: "Moneyball", type: "movie", year: "2011", directorOrCreator: "Bennett Miller", directorLabel: "Director", cast: ["Brad Pitt", "Jonah Hill", "Philip Seymour Hoffman"], posterTone: "#394d3b" },
  { slug: "ford-v-ferrari", title: "Ford v Ferrari", type: "movie", year: "2019", directorOrCreator: "James Mangold", directorLabel: "Director", cast: ["Matt Damon", "Christian Bale"], posterTone: "#5c2e2c" },
];

/** @param {Movie[]} movies */
export function validateMovies(movies) {
  const slugs = new Set();
  for (const m of movies) {
    const fail = (msg) => {
      throw new Error(`movies.js ${m.slug ?? "?"}: ${msg}`);
    };
    for (const k of ["slug", "title", "year", "directorOrCreator"]) if (typeof m[k] !== "string" || !m[k].trim()) fail(`missing ${k}`);
    if (!/^[a-z0-9-]+$/.test(m.slug)) fail("slug must be lowercase kebab-case");
    if (slugs.has(m.slug)) fail("duplicate slug");
    slugs.add(m.slug);
    if (!["movie", "show"].includes(m.type)) fail(`bad type "${m.type}"`);
    if (!["Director", "Creator"].includes(m.directorLabel)) fail(`bad directorLabel "${m.directorLabel}"`);
    if (!Array.isArray(m.cast) || m.cast.some((c) => typeof c !== "string")) fail("cast must be string[]");
    if (!/^#[0-9a-f]{6}$/i.test(m.posterTone)) fail("posterTone must be #rrggbb");
  }
  return movies;
}

validateMovies(MOVIES);

/** Fisher–Yates shuffle into a new array. Call only on the client (after mount). */
export function shuffled(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
