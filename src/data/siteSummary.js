/**
 * WORKFLOW OPTIMIZATION PROMPT FOR EXTERNAL LLMs (Claude 3.5 Sonnet / Gemini 1.5 Pro):
 *
 * When you update sections of your website, open your browser AI, paste your raw new text, and use this exact prompt:
 * "Act as an expert data compression engine. I will provide you with a raw markdown file, project details, or blog post from my portfolio website. Compress the content into high-density, loss-less bullet points optimized for another LLM's system context window. You MUST preserve all precise names, technical tools, frameworks used, metrics, dates, and core outcomes. Completely strip out adjectives, marketing fluff, passive formatting, and filler text."
 */

import { BOOKS, STATUS_LABEL } from "./library/books.js";
import { MOVIES } from "./library/movies.js";
import { PLAYS } from "./library/plays.js";
import { NOTEBOOK } from "./notebook.js";

// Library and Notebook context is generated from the same data files the pages use,
// so the AI persona stays in sync whenever a book, screen, play or essay is added.
const bookLine = (b) =>
  `- ${b.title} — ${b.author} [${STATUS_LABEL[b.status]}${b.series ? `; ${b.series}` : ""}${b.originalYear ? `; ${b.originalYear}` : ""}] (/library/books/${b.slug})${b.shortNote ? ` — note: ${b.shortNote}` : ""}`;
const screenLine = (m) => `- ${m.title} (${m.type === "show" ? "series" : "film"}, ${m.year}) — ${m.directorLabel.toLowerCase()} ${m.directorOrCreator}; cast ${m.cast.join(", ")}`;

// Compressed takeaways from Shashwat's own reviews (full text lives on each play's page).
const PLAY_TAKEAWAYS = {
  "broken-images": [
    "One-woman psychological play; Shabana Azmi as Manjula Sharma, a Hindi short-story writer and English professor whose bestselling English novel is questioned by her own pre-recorded TV image (her late sister Maalini, or her conscience)",
    "Praise: Azmi's stage presence; gripping once the picture fills in; ending cuts off at exactly the right moment. Critique: second half of the introduction a little slow",
    "His reading: Pramod (the husband) as the true victim, without approving of his choices; core question is what we value in a relationship — an attentive listener or a loyal provider; the 'broken image' is elegant because filling the cracks loses the pieces",
  ],
  "patra-patri": [
    "Marathi play adapted from Dilip Prabhavalkar's own book, staged as abhivachan (dramatized reading) plus performance; Tatyasaheb (Prabhavalkar) and Madhavrao (Kenkre), two ageing friends, correspond by handwritten letters, starting from a flight to Paris",
    "Praise: lighting splits the stage into two geographies; actors never look at each other, reacting instantaneously mid-letter; gentle everyday humour, sedate pace — 'stand and stare' (W. H. Davies)",
    "His reflection: letters carried human effort that today's scattered text bubbles lack; suggests adopting Tatyasaheb's quirk, e.g. signing an email 'Yours sleepily' or 'Yours hungrily'",
  ],
};
const playBlock = (p) =>
  [
    `- ${p.title} (/library/plays/${p.slug})${p.writer ? ` — written by ${p.writer}` : ""}${p.director ? `; directed by ${p.director}` : ""}${p.cast?.length ? `; cast ${p.cast.join(", ")}` : ""}`,
    ...(PLAY_TAKEAWAYS[p.slug] ?? []).map((t) => `  - ${t}`),
  ].join("\n");

const count = (st) => BOOKS.filter((b) => b.status === st).length;

const LIBRARY_SUMMARY = `
Library (/library): Shashwat's personal shelf — "A curated corner, learning as I go." Books on a drawn bookshelf, plays seen at the theatre, and movies & shows he has enjoyed. Searchable A–Z index of everything at /library/index.
Books: ${BOOKS.length} total — ${count("read")} read, ${count("reading")} currently reading, ${count("to-read")} on the shelf (to read). No ratings or written book reviews yet; do not invent opinions about any book.
Currently reading: ${BOOKS.filter((b) => b.status === "reading").map((b) => b.title).join("; ")}
Read:
${BOOKS.filter((b) => b.status === "read").map(bookLine).join("\n")}
On the shelf (not yet read):
${BOOKS.filter((b) => b.status === "to-read").map(bookLine).join("\n")}
Plays (/library/plays), with his reviews:
${PLAYS.map(playBlock).join("\n")}
Movies & shows (/library/movies) — "Screens I've enjoyed, in no particular order." No reviews or rankings:
${MOVIES.map(screenLine).join("\n")}
`;

const NOTEBOOK_SUMMARY = `
Notebook (/notebook): essays, write-ups and working notes across statistics and data science. Entries (each page currently shows "Still Compiling…"; nothing published yet, so do not describe their contents):
${NOTEBOOK.map((e) => `- ${e.index} ${e.title} [${e.status}] (/notebook/${e.slug})`).join("\n")}
`;

export const dynamicSummaryContext = {

  homeSummary: `
    Profile: Shashwat Modi
    - Credentials: Master's in Data Science and Applied Statistics from Cornell University (May 2026 Alumnus)
    - Core Competency: Data science, machine learning algorithms tuning, cross-functional collaboration, data translation into growth strategies
    - Sign-off: Yours with 95% confidence,  
  `,

  journeySummary: `
    Cornell University (Aug 2025 - May 2026)
    - Degree: Master's in Data Science and Applied Statistics
    - Awards: Capstone Leadership Award
    - Roles: Course Assistant under Professor James Minas (Python instruction for business students)
    - Engagements: Deep learning research with Professor Kilian Weinberger; Global development metrics analysis at UN HDI office NYC with Dr. Kaushik Basu; Predictive modeling for competitive sailing under Professor Ahmed El Alaoui
    - Activities: Ultimate Frisbee university team, South Asian Music Society, climbing wall belay certification

    Hath Yoga (Dec 2025)
    - Certification: Pitasana - Yoga Trainer Certification

    Northern Shaolin Kung-Fu (Dec 2025)
    - Certification: Yellow Sash (9 Stars)
    - Specialization: Pa Kua Chang (internal/external mechanics, mind-body boxing)

    NMIMS (Aug 2022 - Aug 2025)
    - Degree: B.Sc. Applied Statistics & Analytics
    - Leadership Roles: President - Placement Cell (managed 65-student cohort, engineered weekly aptitude test series, designed turncoat/group discussion interview formats); Founding Member - Research Cell (coordinated inaugural undergraduate poster symposium); Founding Member & Head - Music Club (arranged/directed five-instrument, multi-vocal ensemble)
    - Mentors: Professor Sunil Shirvaiker, Professor Rushina Singhi, Dean Professor Sushil Kulkarni, Mrs. Yashashree Kokate, Mr. Akshat Kundalia, Professor Piyush Shah

    Academic Research Publication (Feb 2024)
    - Title: Evolutionary Metamorphosis of Money Management: Analysing Financial Frauds in India
    - Publication: Springer Proceedings in Business and Economics
    - Scope: Socio-technical analysis of 3 Indian financial frauds (1992-2018) using the Fraud Diamond Model across INR 50,000+ crore scam cases

    Asian Academy of Film and Television (AAFT) (Dec 2024 - Jun 2025)
    - Degree: Music Production Diploma
    - Scope: Sound engineering, multi-layer arrangement, multi-instrument/vocal tracking

    Teach For India (Dec 2024 - Jun 2025)
    - Role: Volunteer - Teaching Assistant
    - Scope: 8th-grade Math and Science instruction in Mumbai

    Rotaract Club of Bombay West (Oct 2024 - Jun 2025)
    - Role: Community Service & Strategy

    Emcure Pharmaceuticals (Mar 2025 - May 2025)
    - Role: Market Research Intern
    - Scope: Deployed Six Sigma DMEDI framework; engineered Python-based SARIMA models for market trend forecasting
    - Core Outcome: Built a Python script to automate a manual tracking task previously managed via MS Excel, eliminating the administrative workflow bottleneck

    Kyokushinkai Karate-do (Dec 2024)
    - Certification: 3rd Degree Black Belt (San-Dan)
    - Timeline: 10 years of structured training

    ICICI Bank (May 2024 - Jun 2024)
    - Role: Project Intern
    - Scope: Evaluated growth vectors within the NRI banking ecosystem; scraped multi-source demographic data; built a regression model from scratch to estimate potential customer density/volume

    Ernst & Young (EY) (Jun 2023 - Jul 2023)
    - Role: Summer Intern
    - Scope: Conducted exploratory data analysis on insurance claims utilizing Python to clean and parse data structures

    Ai-do & Ko-bu-do (Apr 2023)
    - Certification: Black Belts (unarmed responses and weapons-based forms)

    Tai-chi (Dec 2022)
    - Certification: Black Sash

    Navy Children School (Jun 2019 - Jul 2021)
    - Education: Higher Secondary Education (CBSE/NCERT curriculum focus on micro and macroeconomics)

    The Cathedral and John Connon School (Feb 2008 - May 2019)
    - Education: Primary & Secondary Education
    - Activities: Basketball team, choir
    - Mentors: Headmistress Mrs. Susmita Ganguly, Principal Mrs. Meera Isaacs, Choirmaster Mr. Ravi Joshua

    Trinity College London (Jun 2018)
    - Certification: Grade 8 Piano (Classical training under Mr. Leon D'Souza and Mrs. Charmis Braganza)

    Parents
    - Foundation: Core principles of critical inquiry, personal accountability, and objective-driven effort
  `,

  projectsSummary: `

    Project: IPL 20-Over Match Engine & Strategy Simulator
    - ID: ipl-match-engine
    - Deep-dive page: /projects/ipl-match-engine (includes interactive RR 2027 Squad-Fit board)
    - GitHub: https://github.com/Shashwat-Modi/ipl-bowler-gravity-sim
    - Data: Cricsheet ball-by-ball IPL 2023-2026 (293 matches, 69,764 deliveries)
    - Tooling: Python, LightGBM, monotone parametric bowler layer, empirical-Bayes shrinkage, vectorised Monte Carlo simulator, beam-search + dynamic-programming bowling-plan optimizer
    - Method: every plan re-optimised, then scored on 20,000 simulated chases on a fresh seed; case venue Sawai Mansingh Stadium, Jaipur (Rajasthan Royals), defending 200
    - Question: does allowing a bowler 12 consecutive balls (two straight overs) create dot-ball pressure / momentum?
    - Finding (12-ball rule): full-match gain near zero (-0.15 win points bowling first, +0.23 defending 200; original free LightGBM model)
    - Finding (momentum myth, hot_hand.py): after a wicket, next over -0.17 runs (95% CI -0.43 to +0.09); dot-ball pressure gives partner +0.020 wickets/over (CI -0.016 to +0.056); batter familiarity real: +0.87 runs/over after 1-5 balls vs same bowler; momentum card worth only +0.2 to +0.8 win points
    - Exception ("Desperation Climax"): start of over 19, defending 20-24 with 3-6 wickets down, elite death bowler bowling both final overs = +6.2 to +6.9 win points vs best legal order; gain from hiding the weaker, league-average fifth bowler, not pressure; RR's own death pair at most +2.4
    - Bug fix: initial unconstrained LightGBM kept Nandre Burger off the 20th over; audit found non-monotone overfitting in thin death-over data (12.0-economy bowler predicted to concede less than 10.0); rebuilt as structured_model.py (context LightGBM with no bowler inputs + monotone bowler layer); test log loss unchanged (1.6136 vs 1.6132); gain over captain's rotation re-measured +3.0 -> +1.98 +/- 0.35 win points
    - RR 2027 Squad-Fit (pre-auction, 16 Dec 2026 auction in Goa; Rs 27.05 Cr purse, 6 open slots, 3 overseas): Baseline XI bowlers Archer, Shami, Burger, Jadeja, Bishnoi = 60.52% chase win rate
    - Squad-Fit result: only three available bowlers combine positive value with meaningful signal: Matheesha Pathirana (+1.09 +/- 2.41 overseas swap for Archer; +1.35 +/- 2.23 in 3-overseas attack; 48% signal, 385 death balls), Avesh Khan (+0.73 +/- 2.06 for Bishnoi; 46% signal, 354 death balls), Trent Boult (+0.70 +/- 2.29 overseas swap; +1.24 +/- 1.97 in 3-overseas attack; 33% signal, 205 death balls)
    - Every 95% band crosses zero: engine ranks candidates, cannot guarantee upgrades
    - Internal benchmark: RR's own Sandeep Sharma in Bishnoi's slot = +0.65 +/- 0.19, nearly matching Avesh Khan at zero auction cost
    - Specific over roles shown only when primary-phase signal >= 30%
    - Limits: calibrated to Jaipur home-venue conditions (re-run the venue multiplier for other franchises); IPL 2023-26 only; no LHB/RHB matchups or pitch-turn terms; bowling-only (batting/finisher valuation is the planned next module)
    - Metric: 20,000 Chases / Plan

    Project: Advanced Physiological Modeling
    - ID: fatigue-modeling
    - Tooling: LightGBM regression model
    - Function: Early-warning biometrics tracking to predict sailor fatigue 30 minutes prior to onset
    - Metric: 0.34 RMSE

    Project: Published Academic Research
    - ID: fraud-diamond
    - Scope: Socio-technical analysis of three Indian financial scams via Fraud Diamond Model (systemic vulnerabilities, regulatory loopholes, behavioral psychology)
    - Outcome: Published in Springer Proceedings
    - Metric: Springer Pub

    Project: SARIMA Market Forecasting
    - ID: sarima-market
    - Organization: Emcure Pharmaceuticals
    - Tooling: SARIMA time-series framework
    - Function: Corporate revenue forecasting linking medical prescription patterns to 1,900+ product subgroups
    - Metric: 1,900+ Sectors

    Project: NRI Predictive Mapping
    - ID: nri-mapping
    - Organization: ICICI Bank
    - Tooling: Regression modeling / multi-source demographic web scraping
    - Function: International banking opportunity estimation and customer density mapping
    - Metric: R^2 = 0.87

    Project: 'Tap' into Sustainability
    - ID: tap-sustainability
    - Tooling: Statistical sampling
    - Function: Campus washroom water utilization analysis
    - Metric: Identified 33% water waste

    Project: Aviation Time Series Analysis
    - ID: aviation-forecasting
    - Tooling: ARIMA, SARIMA, Prophet frameworks
    - Function: Post-pandemic aviation recovery pattern evaluation
    - Outcome: Double-shortlisted at NMIMS Symposium
    - Metric: Symposium Medal

    Project: SQL Database Architecture
    - ID: sql-architecture
    - Tooling: Relational SQL Database
    - Function: College administration data pipeline centralization to replace manual processes
    - Metric: 0 Excel spreadsheets remaining
  `,

  notebookSummary: NOTEBOOK_SUMMARY,
  scrapbookSummary: `
    Scrapbook (/scrapbook): personal entries beyond data work (night sky, crafts, visual experiments, field notes); nav categories Night Sky, Music & Mashups, Formula 1, Martial Arts, Basketball, Coffee, Travel, Food, Bughouse Chess (only Night Sky published so far)

    Entry 01: Two Meteors, Ten Minutes Apart (/scrapbook/geminids-2026)
    - Session: 14 Dec 2026, Mumbai rooftop (Bortle 8-9), Geminid peak night; OnePlus 13 phone, 1x main camera, fixed tripod, 151 RAW DNG frames x 5 s, ISO 400, 01:01-01:19 IST
    - Processing: 137 frames stacked (airplane frames excluded) = 11.4 min exposure across 17.5 min; 10.6x background noise reduction (theoretical max 11.7x), +2.6 mag depth; skyglow/gradient subtraction, asinh stretch; Python (rawpy/LibRaw, numpy, OpenCV, astropy, sep)
    - Authenticity: zero generative AI, zero added stars; each meteor isolated from its own 5 s frame and placed at its star-aligned position on the stack; no image combines both meteors
    - Astrometry: custom plate solve, 447 stars matched to Yale Bright Star Catalogue (VizieR V/50), 0.8 arcmin RMS
    - Meteor 32 (01:05:23 IST): not a Geminid; 35 deg off Geminid radiant, 1.0 deg from sigma-Hydrid radiant; below Orion; green-to-orange colour shift; most likely a sigma-Hydrid (Bayesian lean ~4:1 to 25:1 over chance-aligned sporadic; ~58.8 km/s vs Geminid 35 km/s)
    - Meteor 120 (01:15:30 IST): confirmed Geminid, 0.4 deg from radiant, just below M44 Beehive Cluster
    - Odds (order-of-magnitude estimates from IMO rates): pre-peak Geminid ~1 in 3 to 1 in 6; bright sigma-Hydrid in the 17.5-min burst ~1 in 700 (band 1 in 350-2,000; Mumbai skyglow cuts minor showers ~140x); both ~1 in 2,500 (band 1 in 900-10,000); 28% shutter dead time, both meteors still caught
    - Light-travel ladder in frame: meteors 0.3 ms, Sirius 8.6 ly, Betelgeuse ~550 ly, M44 ~610 ly, M42 Orion Nebula ~1,350 ly, Alnilam ~1,300-2,000 ly
    - Page features: before/after slider (single raw frame vs stack), clickable distance ladder, constellation lines toggle
  `,
  librarySummary: LIBRARY_SUMMARY,
};
