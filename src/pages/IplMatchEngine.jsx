import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import posthog from "posthog-js";
import squadFit from "../data/squad_fit.json";

const REPO_URL = "https://github.com/Shashwat-Modi/ipl-bowler-gravity-sim";
const ROLE_SIGNAL_THRESHOLD = 30; // squad_fit.py ROLE_RELIABLE_PCT

const labelClass = "font-label text-xs font-light uppercase tracking-[0.2em] text-charcoal";
const linkClass =
  "border-b border-dark-night/30 pb-0.5 text-dark-night transition-colors duration-200 hover:border-dark-night";

const TABS = [
  {
    id: "indian",
    label: "Indian Targets",
    match: (c) => c.mode === "Indian slot",
    subtitle: "Each Indian candidate is re-optimised into every Indian baseline slot; the best slot is kept.",
  },
  {
    id: "overseas",
    label: "Overseas Swaps",
    match: (c) => c.mode === "Overseas slot",
    subtitle: "Overseas candidates replace Archer or Burger, keeping the overseas count unchanged.",
    note: squadFit.baseline_notes.why_archer_not_burger,
    noteLabel: "Why Archer, not Burger?",
  },
  {
    id: "three-os",
    label: "3-OS Attack Toggle",
    match: (c) => c.mode.startsWith("3-OS"),
    subtitle: "Only viable if playing ≤1 overseas batter. The overseas bowler replaces an Indian slot.",
  },
];

const SORTS = [
  { id: "wpa", label: "WPA Added", fn: (a, b) => b.wpa - a.wpa },
  { id: "signal", label: "% Signal", fn: (a, b) => b.reliability_pct - a.reliability_pct || b.wpa - a.wpa },
];

const PHASES = ["PP", "Mid", "Death"];
const PHASE_NAMES = { PP: "Powerplay", Mid: "Middle overs", Death: "Death" };
const ROLE_TOOLTIP = `Shown only when a bowler's primary-phase signal is ≥${ROLE_SIGNAL_THRESHOLD}%. Below that threshold, the model pulls stats close to league average, making specific over assignments arbitrary—so we intentionally leave the role blank rather than guess.`;

// Fixed axis shared by every tab so bars stay comparable when switching views.
const AXIS_MIN = -2;
const AXIS_MAX = 2.5;
const pct = (v) => ((Math.min(Math.max(v, AXIS_MIN), AXIS_MAX) - AXIS_MIN) / (AXIS_MAX - AXIS_MIN)) * 100;

function signed(v) {
  if (v > 0) return `+${v.toFixed(2)}`;
  if (v < 0) return `−${Math.abs(v).toFixed(2)}`;
  return v.toFixed(2);
}

const rolePill = (c) =>
  PHASES.filter((ph) => c.overs_by_phase[ph] > 0)
    .map((ph) => `${ph} ${c.overs_by_phase[ph]}`)
    .join(" · ");

const auditByName = Object.fromEntries(
  [...squadFit.auction_audit, ...squadFit.rr_unit_audit].map((r) => [r.player, r]),
);

/**
 * Info tooltip: hover on desktop, tap-to-toggle on touch, dismissed by tapping
 * outside, Escape, scroll or resize. Fixed-positioned and clamped to the
 * viewport so it never clips on narrow screens.
 */
function InfoTip({ label, children }) {
  const [pos, setPos] = useState(null);
  const btnRef = useRef(null);
  const tipRef = useRef(null);
  const pointerType = useRef("mouse");
  const open = pos !== null;

  const show = useCallback(() => {
    const r = btnRef.current.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = Math.min(288, vw - 24);
    const left = Math.min(Math.max(r.left + r.width / 2 - width / 2, 12), vw - width - 12);
    const below = r.bottom < vh * 0.6;
    setPos(below ? { top: r.bottom + 8, left, width } : { bottom: vh - r.top + 8, left, width });
  }, []);
  const hide = useCallback(() => setPos(null), []);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (!btnRef.current?.contains(e.target) && !tipRef.current?.contains(e.target)) hide();
    };
    const onKey = (e) => e.key === "Escape" && hide();
    // Ignore small scroll jitter (touch momentum, smooth-scroll settling).
    const openedAt = window.scrollY;
    const onScroll = () => Math.abs(window.scrollY - openedAt) > 48 && hide();
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", hide);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", hide);
    };
  }, [open, hide]);

  return (
    <span
      className="inline-block align-middle"
      onPointerLeave={(e) => e.pointerType === "mouse" && hide()}
    >
      <button
        ref={btnRef}
        type="button"
        aria-label={label}
        aria-expanded={open}
        onPointerDown={(e) => {
          pointerType.current = e.pointerType;
        }}
        onKeyDown={() => {
          pointerType.current = "keyboard";
        }}
        onPointerEnter={(e) => e.pointerType === "mouse" && show()}
        onClick={(e) => {
          e.stopPropagation();
          // A mouse has already opened it on hover; touch and keyboard toggle.
          if (pointerType.current === "mouse" && open) return;
          if (open) hide();
          else show();
        }}
        onBlur={(e) => {
          if (!tipRef.current?.contains(e.relatedTarget)) hide();
        }}
        className="ml-1 inline-flex h-5 w-5 items-center justify-center rounded-full border border-dark-night/40 font-label text-[10px] normal-case leading-none tracking-normal text-dark-night/70 hover:border-dark-night hover:text-dark-night"
      >
        i
      </button>
      {open && (
        <span
          ref={tipRef}
          role="tooltip"
          style={{ position: "fixed", ...pos }}
          className="z-[60] block whitespace-normal border border-temple-grey bg-snowfall p-4 text-left font-sans text-sm font-normal not-italic normal-case leading-relaxed tracking-normal text-dark-night shadow-xl shadow-dark-night/15"
        >
          {children}
        </span>
      )}
    </span>
  );
}

function DugoutTranslation({ children }) {
  return (
    <aside className="border-l-4 border-charcoal bg-frozen-dew/45 px-6 py-5 md:px-7 select-text selection:bg-charcoal selection:text-snowfall">
      <p className={labelClass}>The Dugout Translation</p>
      <div className="mt-3 text-base leading-relaxed text-charcoal">{children}</div>
    </aside>
  );
}

function UncertaintyBar({ c }) {
  const lo = pct(c.wpa_if_worse_1sd);
  const hi = pct(c.wpa_if_better_1sd);
  return (
    <div
      className="relative h-5 w-full"
      role="img"
      aria-label={`Skill range ${signed(c.wpa_if_worse_1sd)} to ${signed(c.wpa_if_better_1sd)}, estimate ${signed(c.wpa)}`}
    >
      <div className="absolute inset-x-0 top-1/2 h-px bg-temple-grey" />
      <div className="absolute top-0 bottom-0 w-px bg-charcoal/60" style={{ left: `${pct(0)}%` }} />
      <div
        className="absolute top-1/2 h-1.5 -translate-y-1/2 bg-dark-night/35"
        style={{ left: `${lo}%`, width: `${Math.max(hi - lo, 0.5)}%` }}
      />
      <div
        className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-charcoal"
        style={{ left: `${pct(c.wpa)}%` }}
      />
    </div>
  );
}

function RoleCell({ c }) {
  if (c.role_reliable) {
    return (
      <span className="inline-block whitespace-nowrap bg-charcoal px-2.5 py-1 font-label text-xs font-medium tracking-wide text-snowfall">
        {rolePill(c)}
      </span>
    );
  }
  return <span className="text-dark-night/45">No clear role</span>;
}

function noRoleExplanation(c) {
  if (c.player === "Trent Boult" && c.mode.startsWith("3-OS")) {
    const os = squadFit.candidates.find((x) => x.player === "Trent Boult" && x.mode === "Overseas slot");
    return `In the 3-OS attack, the optimiser shifts Boult into a powerplay-heavy role, which drops his primary-phase signal from ${Math.round(os.reliability_pct)}% (${os.key_phase_balls} death balls) to ${Math.round(c.reliability_pct)}% (${c.key_phase_balls} PP balls), just under the ${ROLE_SIGNAL_THRESHOLD}% cutoff. As an Overseas Swap, his death-heavy role clears it.`;
  }
  return `His busiest phase in this plan is ${PHASE_NAMES[c.key_phase].toLowerCase()}, where only ${Math.round(c.reliability_pct)}% of his record counts as skill (below the ${ROLE_SIGNAL_THRESHOLD}% bar). The model treats him as close to league average there, so the exact overs he bowls barely change the result.`;
}

function DetailPanel({ c }) {
  const audit = auditByName[c.player];
  return (
    <div className="grid gap-6 border-t border-temple-grey/70 bg-frozen-dew/25 px-5 py-6 text-sm md:grid-cols-3 md:px-6">
      <dl className="space-y-3">
        <div>
          <dt className={labelClass}>Replaces</dt>
          <dd className="mt-1">{c.replaces}</dd>
        </div>
        <div>
          <dt className={labelClass}>Squad win rate</dt>
          <dd className="mt-1 font-oldstyle-nums">
            {c.win_pct.toFixed(2)}%{" "}
            <span className="text-dark-night/60">vs {squadFit.baseline.win_pct.toFixed(2)}% baseline</span>
          </dd>
        </div>
        <div>
          <dt className={labelClass}>WPA · total 95% band</dt>
          <dd className="mt-1 font-oldstyle-nums">
            {signed(c.wpa)} ± {c.band_95.toFixed(2)}{" "}
            <span className="text-dark-night/60">(simulation-only ± {c.mc_ci_95.toFixed(2)})</span>
          </dd>
        </div>
      </dl>

      <dl className="space-y-3">
        <div>
          <dt className={labelClass}>If 1 SD better than his record</dt>
          <dd className="mt-1 font-oldstyle-nums">{signed(c.wpa_if_better_1sd)} pts</dd>
        </div>
        <div>
          <dt className={labelClass}>If 1 SD worse than his record</dt>
          <dd className="mt-1 font-oldstyle-nums">{signed(c.wpa_if_worse_1sd)} pts</dd>
        </div>
        <div>
          <dt className={labelClass}>{c.role_reliable ? "Optimal overs" : "Why no role?"}</dt>
          <dd className="mt-1 leading-relaxed">{c.role_reliable ? c.role : noRoleExplanation(c)}</dd>
        </div>
      </dl>

      <div>
        <p className={labelClass}>Phase sample &amp; signal (IPL 2023–26)</p>
        {audit ? (
          <table className="mt-2 w-full font-oldstyle-nums">
            <thead>
              <tr className="text-left text-dark-night/60">
                <th className="pb-1 font-normal">Phase</th>
                <th className="pb-1 text-right font-normal">Balls</th>
                <th className="pb-1 text-right font-normal">Signal</th>
              </tr>
            </thead>
            <tbody>
              {PHASES.map((ph) => (
                <tr key={ph} className={ph === c.key_phase ? "font-semibold text-charcoal" : ""}>
                  <td className="py-0.5">{PHASE_NAMES[ph]}</td>
                  <td className="py-0.5 text-right">{audit[`${ph}_balls`]}</td>
                  <td className="py-0.5 text-right">{Math.round(audit[`${ph}_reliability`] * 100)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="mt-1">{c.signal_label}</p>
        )}
        <p className="mt-2 text-dark-night/60">Primary phase in this plan: {PHASE_NAMES[c.key_phase]}.</p>
        {c.eligibility_note && <p className="mt-2 italic text-dark-night/70">Note: {c.eligibility_note}.</p>}
      </div>
    </div>
  );
}

const ROW_GRID = "md:grid-cols-[1.4fr_1.1fr_1.5fr_1.3fr_1.1fr]";

function BoardRow({ c, open, onToggle }) {
  return (
    <li className="border-b border-temple-grey/70 last:border-b-0">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className={`grid w-full grid-cols-2 items-center gap-x-4 gap-y-2.5 px-5 py-4 text-left text-sm transition-colors duration-150 hover:bg-frozen-dew/30 md:px-6 ${ROW_GRID} ${
          open ? "bg-frozen-dew/30" : ""
        }`}
      >
        <span className="order-1 col-span-2 flex items-center gap-2 font-serif text-base font-semibold text-charcoal md:order-none md:col-span-1">
          <span className={`inline-block text-xs transition-transform duration-200 ${open ? "rotate-90" : ""}`} aria-hidden="true">
            ›
          </span>
          {c.player}
        </span>
        <span className="order-2 font-oldstyle-nums md:order-none">
          <span className="font-semibold text-charcoal">{signed(c.wpa)}</span>
          <span className="text-dark-night/60"> ± {c.band_95.toFixed(2)}</span>
        </span>
        <span className="order-4 col-span-2 flex items-center md:order-none md:col-span-1">
          <UncertaintyBar c={c} />
        </span>
        <span className="order-5 col-span-2 font-oldstyle-nums text-dark-night/80 md:order-none md:col-span-1">
          {c.signal_label}
        </span>
        <span className="order-3 justify-self-end text-right md:order-none md:justify-self-start md:text-left">
          <RoleCell c={c} />
        </span>
      </button>
      {open && <DetailPanel c={c} />}
    </li>
  );
}

function SquadFitBoard() {
  const [tab, setTab] = useState("indian");
  const [sort, setSort] = useState("wpa");
  const [openKey, setOpenKey] = useState(null);

  const activeTab = TABS.find((t) => t.id === tab);
  const rows = useMemo(() => {
    const sorter = SORTS.find((s) => s.id === sort).fn;
    return squadFit.candidates.filter(activeTab.match).sort(sorter);
  }, [activeTab, sort]);

  const switchTab = (id) => {
    if (id === tab) return;
    setTab(id);
    setOpenKey(null);
    posthog.capture("ipl_board_tab_switch", { tab: id });
  };

  const toggleRow = (c) => {
    const key = `${c.player}|${c.mode}`;
    const opening = openKey !== key;
    setOpenKey(opening ? key : null);
    posthog.capture("ipl_board_player_click", { player: c.player, tab, action: opening ? "expand" : "collapse" });
  };

  return (
    <div className="mt-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div role="tablist" aria-label="Candidate pool" className="flex flex-wrap gap-x-6 gap-y-2 border-b border-temple-grey">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => switchTab(t.id)}
              className={`-mb-px border-b-2 pb-2 font-serif text-base transition-colors duration-200 ${
                tab === t.id ? "border-charcoal font-semibold text-charcoal" : "border-transparent text-dark-night/60 hover:text-dark-night"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <span className={labelClass}>Sort</span>
          <div className="flex border border-temple-grey">
            {SORTS.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={sort === s.id}
                onClick={() => setSort(s.id)}
                className={`px-3 py-1 text-sm transition-colors duration-200 ${
                  sort === s.id ? "bg-charcoal text-snowfall" : "text-dark-night hover:bg-frozen-dew/40"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="mt-4 text-sm text-dark-night/80">
        {activeTab.subtitle}
        {activeTab.note && (
          <span className="ml-1 whitespace-nowrap italic">
            {activeTab.noteLabel}
            <InfoTip label={activeTab.noteLabel}>{activeTab.note}</InfoTip>
          </span>
        )}
      </p>

      <div className="mt-6 border border-temple-grey bg-snowfall/60">
        {/* Desktop column headers */}
        <div className={`hidden gap-x-4 border-b border-temple-grey px-6 py-3 md:grid ${ROW_GRID}`}>
          <span className={labelClass}>Player</span>
          <span className={labelClass}>WPA added (± 95%)</span>
          <span className={labelClass}>Skill range (±1 SD)</span>
          <span className={labelClass}>Signal</span>
          <span className={labelClass}>
            Suggested Role
            <InfoTip label="About the Suggested Role column">{ROLE_TOOLTIP}</InfoTip>
          </span>
        </div>
        {/* Mobile legend in place of headers */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-temple-grey px-5 py-3 md:hidden">
          <span className="text-xs text-dark-night/70">
            <span className="font-semibold text-charcoal">●</span> estimate ·{" "}
            <span className="inline-block h-1.5 w-5 bg-dark-night/35 align-middle" /> ±1 SD · | zero
          </span>
          <span className={labelClass}>
            Role
            <InfoTip label="About the Suggested Role column">{ROLE_TOOLTIP}</InfoTip>
          </span>
        </div>
        <ul>
          {rows.map((c) => {
            const key = `${c.player}|${c.mode}`;
            return <BoardRow key={key} c={c} open={openKey === key} onToggle={() => toggleRow(c)} />;
          })}
        </ul>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-dark-night/60">
        WPA = win-probability points added vs the baseline XI, defending {squadFit.defend_target} at {squadFit.venue}. Bar
        axis runs {AXIS_MIN} to +{AXIS_MAX} points. Tap a row for its full breakdown.
      </p>
    </div>
  );
}

function StorySection({ num, title, children }) {
  return (
    <article className="grid gap-4 border-t border-temple-grey pt-10 md:grid-cols-[8rem_1fr] md:gap-10">
      <div>
        <span className="font-oldstyle-nums font-serif text-base font-bold text-dark-night/70">{num}</span>
      </div>
      <div className="max-w-3xl">
        <h3 className="font-serif text-xl text-charcoal sm:text-2xl">{title}</h3>
        <div className="mt-4 space-y-4 text-base leading-relaxed md:text-lg">{children}</div>
      </div>
    </article>
  );
}

function OutcomeCard({ eyebrow, title, children }) {
  return (
    <div className="flex flex-col border-4 border-white bg-frozen-dew p-7 md:p-9 select-text selection:bg-charcoal selection:text-snowfall">
      <p className={labelClass}>{eyebrow}</p>
      <h3 className="mt-3 font-serif text-xl text-charcoal sm:text-2xl">{title}</h3>
      <div className="mt-4 space-y-3 text-base leading-relaxed">{children}</div>
    </div>
  );
}

export default function IplMatchEngine() {
  const notes = squadFit.baseline_notes;
  const sandeep = notes.sandeep_vs_bishnoi_wpa;
  const avesh = squadFit.candidates.find((c) => c.player === "Avesh Khan" && c.mode === "Indian slot");

  const scrollToBoard = (e) => {
    e.preventDefault();
    document.getElementById("squad-fit")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section className="mx-auto max-w-6xl px-6 py-20 md:px-10 md:py-32">
      {/* 1. Hero */}
      <Link to="/projects" className={`font-label text-xs uppercase tracking-[0.2em] ${linkClass}`}>
        ← Projects
      </Link>
      <h1 className="mt-10 max-w-4xl font-serif text-3xl text-dark-night sm:text-4xl md:text-5xl">
        IPL 20-Over Match Engine &amp; Strategy Simulator
      </h1>
      <p className="mt-6 max-w-3xl text-lg leading-relaxed text-dark-night md:text-xl">
        Does letting a bowler bowl two overs in a row build pressure? A ball-by-ball simulator built on four IPL seasons
        says almost never. The same engine then puts a price on 2027 auction bowlers, with honest uncertainty attached.
      </p>
      <p className="mt-6 font-serif text-sm uppercase tracking-[0.25em] text-charcoal">
        IPL 2023–26 · LightGBM + Empirical Bayes · 20,000 Chases/Plan
      </p>
      <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 font-serif text-base italic md:text-lg">
        <a href="#squad-fit" onClick={scrollToBoard} className={linkClass}>
          Jump to Interactive 2027 Board ↓
        </a>
        <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className={linkClass}>
          GitHub Repository ↗
        </a>
      </div>

      {/* 2. Outcomes up front */}
      <div className="mt-20">
        <p className={labelClass}>What was the outcome?</p>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <OutcomeCard eyebrow="Outcome 1" title="The 12-Ball Rule">
            <p>
              Over a full match, letting a bowler bowl two overs in a row barely moves the needle, and cricket's
              &ldquo;dot-ball pressure carries over&rdquo; belief doesn't hold up in four seasons of IPL data. The momentum
              effect is worth just +0.2 to +0.8 win points at the data's best estimate.
            </p>
            <p>
              The one exception: defending 20–24 off the final 12 balls (3–6 wickets down) with an elite closer saved for
              both overs adds <strong className="text-charcoal">+6.2 to +6.9 win points</strong>, purely because it hides
              your fifth bowler when every run is at its most expensive.
            </p>
          </OutcomeCard>
          <OutcomeCard eyebrow="Outcome 2" title="Rajasthan Royals 2027 Auction Case Study">
            <p>
              Across the available 2027 bowling pool, only <strong className="text-charcoal">three names</strong>{" "}
              (Matheesha Pathirana, Avesh Khan, Trent Boult) combine positive squad-fit estimates with enough IPL volume for
              their records to carry real signal. And{" "}
              <strong className="text-charcoal">Sandeep Sharma ({signed(sandeep.wpa)})</strong>, already on RR's roster,
              offers comparable upside at zero auction cost.
            </p>
            <p>
              That gives Rajasthan room to be selective on bowlers and preserve their ₹27.05 Cr purse for batting and
              finishing priorities (outside the scope of this bowling-only model).
            </p>
          </OutcomeCard>
        </div>
      </div>

      {/* 3. Story */}
      <div className="mt-24 space-y-14">
        <StorySection num="01" title="The Question">
          <p>
            Every T20 captain has heard it: keep your best bowler on, build the dots, and the pressure will carry into the
            next over. Standard rules stop anyone bowling two overs in a row, so the idea has never really been tested. I
            wanted to know what a 12-ball spell would actually do.
          </p>
          <p>
            So I built a ball-by-ball match simulator from Cricsheet data covering four IPL seasons (2023–26: 293 matches,
            69,764 deliveries). It plays out a chase one delivery at a time, using the match situation and each bowler's
            record. For every question, the best bowling plan is searched out from scratch, then replayed over 20,000
            simulated chases on fresh random draws, so no plan can win just by getting lucky in testing.
          </p>
        </StorySection>

        <StorySection num="02" title="Catching the Bug">
          <p>
            The first version used an unconstrained LightGBM model, a stack of decision trees that learns patterns straight
            from the data. Its plans kept insisting that Nandre Burger, whose death overs are the hardest part of RR's attack
            to replace, stay away from the 20th over. That failed the cricket smell test, so I audited it.
          </p>
          <p>
            Death overs are a thin slice of the data, and the trees had learned its noise: they predicted that a bowler who
            goes at 12 an over would concede <em>less</em> than one who goes at 10. The plan optimiser, built to find any
            edge, was exploiting that bug.
          </p>
          <p>
            I rebuilt the ball model in two layers (<code className="text-[0.9em]">structured_model.py</code>). The trees
            now read only the match situation, with no bowler information at all. A simple bowler layer sits on top that is
            monotone by construction: a better bowler can never be predicted to do worse. Accuracy on the held-out 2026
            season was unchanged (log loss 1.6136 vs 1.6132), and the engine's edge over a sensible captain's rotation fell
            from an eye-catching +3.0 to an honest <strong className="text-charcoal">+1.98 ± 0.35 win points</strong>.
          </p>
          <DugoutTranslation>
            When a model contradicts basic cricket sense, it is usually fitting noise rather than uncovering a hidden edge.
            Auditing that call cost the flashier +3.0 headline, but left an engine that respects cricket logic: a better
            bowler is never predicted to do worse.
          </DugoutTranslation>
        </StorySection>

        <StorySection num="03" title="What Held Up">
          <p>
            <span className="font-semibold text-charcoal">Momentum doesn't survive real data</span> (
            <code className="text-[0.9em]">hot_hand.py</code>). After taking a wicket, a bowler's next over costs −0.17
            runs, too small to tell apart from zero (95% CI −0.43 to +0.09). Pressure doesn't pass to his partner either:
            +0.020 extra wickets per over (CI −0.016 to +0.056). If anything the batter gains: after 1–5 balls against the
            same bowler, strikers score +0.87 runs per over more, so a second straight over hands them more looks.
          </p>
          <p>
            <span className="font-semibold text-charcoal">Across a full match, the rule is a wash.</span> Allowing a
            two-over spell changed the best plan by −0.15 win points bowling first and +0.23 defending 200 (tested on the
            original free model).
          </p>
          <p>
            <span className="font-semibold text-charcoal">One exception: the Desperation Climax.</span> At the start of
            over 19, defending 20–24 with 3–6 wickets down, letting an elite death bowler take both remaining overs is worth{" "}
            <strong className="text-charcoal">+6.2 to +6.9 win points</strong> over the best legal order. The gain comes
            from hiding the weaker, league-average fifth bowler from the final 12 balls, not from pressure: the momentum
            version of the card is worth only +0.2 to +0.8. With RR's own death pair, it's worth at most +2.4.
          </p>
          <DugoutTranslation>
            Across four IPL seasons, a wicket or a tight over didn't make a bowler's next over any cheaper, and batters
            tended to settle the longer they faced him. The one place a two-over spell paid off was the last 12 balls of a
            tight defence, and only because it kept the weakest option off the ball when runs mattered most.
          </DugoutTranslation>
        </StorySection>
      </div>

      {/* 4. Interactive case study */}
      <div id="squad-fit" className="mt-28 scroll-mt-36 border-t-4 border-double border-temple-grey pt-14">
        <p className={labelClass}>Interactive case study</p>
        <h2 className="mt-4 font-serif text-2xl text-dark-night sm:text-3xl md:text-4xl">
          IPL 2027 Squad-Fit Valuation: Rajasthan Royals
        </h2>
        <p className="mt-6 max-w-3xl text-base leading-relaxed md:text-lg">
          Rajasthan Royals serve as a live pre-auction test case ahead of the 16 December auction in Goa. For each available
          bowler, the engine measures the win probability he adds to RR's 2027 unit, how sure it can be, and how much of his
          record is skill rather than noise.
        </p>
        <p className="mt-6 font-oldstyle-nums font-serif text-sm uppercase leading-relaxed tracking-[0.2em] text-charcoal">
          ₹27.05 Cr purse · 6 open slots · 3 overseas · Baseline XI: Archer, Shami, Burger, Jadeja, Bishnoi —{" "}
          {squadFit.baseline.win_pct.toFixed(1)}% chase win rate
        </p>
        <p className="mt-4">
          <span className="inline-block border border-charcoal/40 bg-frozen-dew px-3 py-1 font-label text-[11px] uppercase tracking-[0.18em] text-charcoal">
            Venue: Jaipur (Home · 200-run chase)
          </span>
        </p>
        <p className="mt-3 text-xs italic text-dark-night/60">
          Built on Nov 17 retentions &amp; Nov 25 register — refreshable once BCCI publishes the final shortlist.
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="border-4 border-white bg-frozen-dew p-7 md:p-8 select-text selection:bg-charcoal selection:text-snowfall">
            <p className={labelClass}>Signal vs. Noise</p>
            <p className="mt-4 text-base leading-relaxed">
              Only three available bowlers, <strong className="text-charcoal">Matheesha Pathirana</strong>,{" "}
              <strong className="text-charcoal">Avesh Khan</strong> and <strong className="text-charcoal">Trent Boult</strong>,
              combine positive squad-fit estimates with meaningful empirical signal. Every 95% total band crosses zero: the
              engine can rank candidates, but can't promise any of them is an upgrade.
            </p>
          </div>
          <div className="border-4 border-white bg-frozen-dew p-7 md:p-8 select-text selection:bg-charcoal selection:text-snowfall">
            <p className={labelClass}>Internal Roster Benchmark (₹0 Cost)</p>
            <p className="mt-4 text-base leading-relaxed">
              RR's own <strong className="text-charcoal">Sandeep Sharma</strong> in Bishnoi's slot is worth{" "}
              <strong className="font-oldstyle-nums text-charcoal">
                {signed(sandeep.wpa)} ± {sandeep.ci_95.toFixed(2)}
              </strong>
              , nearly matching Avesh Khan's <span className="font-oldstyle-nums">{signed(avesh.wpa)}</span> without spending
              purse capital.
            </p>
            <p className="mt-3 text-sm text-dark-night/80">
              {sandeep.note}
              <span className="ml-1 whitespace-nowrap italic">
                Pitch &amp; matchup caveat
                <InfoTip label="Pitch and matchup caveat">{notes.pitch_and_matchups}</InfoTip>
              </span>
            </p>
          </div>
        </div>

        <div className="mt-12">
          <DugoutTranslation>
            The dot is the best estimate of win points a bowler adds; the shaded bar shows how that moves if he is a bit
            better or worse than his record suggests. Every 95% band crosses zero because a few hundred IPL balls can't prove
            a bowler's true level, so the board ranks candidates rather than guaranteeing upgrades. &ldquo;% Signal&rdquo; is
            how much of his record the model trusts as real skill: 48% from 385 death balls is a track record; 4% from 48
            balls is a hot streak.
          </DugoutTranslation>
        </div>

        <SquadFitBoard />

        <details className="group mt-10 border border-temple-grey">
          <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 md:px-6">
            <span className="font-serif text-base text-charcoal">
              Not evaluated <span className="text-dark-night/60">({squadFit.not_evaluated.length} players)</span>
            </span>
            <span className="text-dark-night/60 transition-transform duration-200 group-open:rotate-90" aria-hidden="true">
              ›
            </span>
          </summary>
          <ul className="grid gap-x-8 border-t border-temple-grey/70 px-5 py-4 text-sm md:grid-cols-2 md:px-6">
            {squadFit.not_evaluated.map((p) => (
              <li
                key={p.player}
                className="flex flex-col gap-0.5 border-b border-temple-grey/40 py-2 last:border-b-0 sm:flex-row sm:gap-3"
              >
                <span className="shrink-0 font-semibold text-charcoal sm:w-40">{p.player}</span>
                <span className="text-dark-night/80">{p.reason}</span>
              </li>
            ))}
          </ul>
        </details>
      </div>

      {/* 5. Scope */}
      <div className="mt-24 border-t border-temple-grey pt-10">
        <h2 className="font-serif text-xl text-charcoal sm:text-2xl">Scope Boundaries &amp; Next Steps</h2>
        <ul className="mt-6 max-w-3xl space-y-3 text-base leading-relaxed">
          {[
            "Calibrated specifically to Jaipur (Sawai Mansingh Stadium) home scoring conditions defending 200—evaluating another franchise requires re-calibrating the venue multiplier (e.g., Wankhede or Eden Gardens).",
            ...notes.scope_boundaries,
          ].map((s) => (
            <li key={s} className="flex gap-3">
              <span className="text-dark-night/50" aria-hidden="true">
                —
              </span>
              <span>{s}</span>
            </li>
          ))}
        </ul>

        <p className="mt-16 max-w-3xl text-base leading-relaxed">
          Have questions, spotted an edge case, or want to talk cricket and data?{" "}
          <Link to="/contact" className={`font-serif italic ${linkClass}`}>
            Contact me
          </Link>
          .
        </p>
        <Link to="/projects" className={`mt-8 inline-block font-serif text-base italic ${linkClass}`}>
          ← Back to all projects
        </Link>
      </div>
    </section>
  );
}
