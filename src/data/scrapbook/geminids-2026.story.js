// Written copy and authored estimates for Scrapbook Entry #01.
//
// Measured values (frame counts, noise reduction, catalogue fit, object
// positions) come straight from geminids-2026.json, the pipeline's own export,
// and are interpolated below so the two files can never drift apart. The odds
// and the Bayesian lean are order-of-magnitude estimates from IMO rates and are
// NOT pipeline output — the page always labels them as estimates.
import facts from "./geminids-2026.json";

const stackFrames = facts.frame_selection.deep_stack_frames; // 137
const noiseX = facts.stack_quality.background_noise_reduction_x; // 10.6
const depthMag = facts.stack_quality.depth_gain_mag; // 2.6
const catalogStars = facts.astrometry.matched_stars; // 447
const rmsArcmin = facts.astrometry.rms_residual_arcmin; // 0.8

export const estimates = {
  geminidPrePeak: { label: "~1 in 3 to 1 in 6", hoursBeforePeak: 18.5 },
  sigmaHydrid: { point: "~1 in 700", band: "1 in 350–2,000", skyglowPenalty: "~140×" },
  both: { point: "~1 in 2,500", band: "1 in 900–10,000" },
  bayesLean: "~4:1 to 25:1",
  speedsKmS: { sigmaHydrid: 58.8, geminid: 35 },
  shutterDeadTimePct: 28, // (6.904 s cadence − 5 s exposure) / 6.904 s
  burstMinutes: 17.5,
};

export const story = {
  title: "Two Meteors, Ten Minutes Apart",
  meta: "14 Dec 2026 · Mumbai rooftop · OnePlus 13 · 11.4 min exposure across 17.5 min",

  slider: {
    beforeLabel: "One 5 s RAW frame",
    afterLabel: `${stackFrames}-frame stack`,
  },

  authenticity: {
    heading: "Not a Single Hallucinated Pixel",
    body: [
      "When a phone photo goes from hazy Mumbai smog to hundreds of stars, it’s fair to suspect AI.",
      "None was used here.",
      "All of that starlight was already sitting in the raw files—just buried under city glare and camera noise.",
      `Stacking ${stackFrames} five-second RAW shots cancels out the grain, subtracting the skyglow clears the haze, and stretching the contrast brings out what the sensor actually captured.`,
      `Each meteor comes straight from its own single frame, and ${catalogStars} stars line up exactly with the Yale Bright Star Catalogue.`,
    ],
    provenance: [
      `Astrometry: ${catalogStars} stars matched to the Yale Bright Star Catalogue, 5th rev. ed. (VizieR V/50), ${rmsArcmin}′ RMS with a cubic distortion model.`,
      `Pipeline: RAW decoded to linear light (LibRaw), synthetic flat field applied in linear float, per-frame skyglow and gradient removal, star alignment (~0.5 px RMS), 3σ-clipped mean of ${stackFrames} frames with airplane frames excluded, asinh stretch only at export.`,
      "Meteors: each isolated from its own 5 s frame (frame minus the median of its 4 neighbours, inside a mask along the trail) and added in linear light at its star-aligned position. Chroma smoothed along the 1–2 px trail to suppress demosaic colour artefacts; luminance untouched.",
    ],
  },

  plotTwist: {
    heading: "The Plot Twist",
    cards: [
      {
        id: "32",
        time: "01:05:23",
        label: "Meteor 32",
        line: "Bright, green-to-orange, slicing right under Orion. Turns out it wasn’t even a Geminid—it missed Gemini by 35° and lined up within 1.0° of a tiny minor shower called the σ-Hydrids.",
      },
      {
        id: "120",
        time: "01:15:30",
        label: "Meteor 120",
        line: "Ten minutes later, the one I actually stayed up for. Traced 0.4° straight back to Gemini, right underneath the Beehive Cluster.",
      },
    ],
  },

  timeTravel: {
    heading: "Time Travel in One Frame",
    intro: [
      "One shutter press, and every light in it is a different age.",
      "The meteors are a third of a millisecond old; the faintest glow left home over a thousand years ago.",
    ],
    // `object` must match a name in facts.objects_in_frame.
    stops: [
      { object: "Meteors", name: "Meteors", distance: "0.3 ms", phrase: "Burning 80–100 km overhead" },
      { object: "Sirius", name: "Sirius", distance: "8.6 ly", phrase: "Brightest star in our sky" },
      { object: "Betelgeuse", name: "Betelgeuse", distance: "~550 ly", phrase: "Orion’s red supergiant shoulder" },
      { object: "M44 Beehive Cluster (Praesepe)", name: "M44 Beehive", distance: "~610 ly", phrase: "Hundreds of stars, one smudge" },
      { object: "M42 Orion Nebula", name: "M42 Orion Nebula", distance: "~1,350 ly", phrase: "Where new stars are born" },
      { object: "Alnilam", name: "Alnilam", distance: "~1,300–2,000 ly", phrase: "Middle star of Orion’s Belt" },
    ],
  },

  fullCircle: {
    heading: "Full Circle",
    stats: [
      { value: `${stackFrames} RAWs`, caption: `${noiseX}× quieter · +${depthMag} mag` },
      { value: `${catalogStars} stars`, caption: `${rmsArcmin}′ catalog fit` },
      {
        value: estimates.sigmaHydrid.point,
        caption: "σ-Hydrid estimate",
        tip: `Order-of-magnitude estimate from IMO rates (band: ${estimates.sigmaHydrid.band}). Mumbai’s skyglow cuts the minor showers a camera can catch by ${estimates.sigmaHydrid.skyglowPenalty}, so a bright post-peak σ-Hydrid in a ${estimates.burstMinutes}-minute burst is a long shot.`,
      },
      {
        value: estimates.both.point,
        caption: `Both in ${estimates.burstMinutes} min`,
        tip: `Estimate band: ${estimates.both.band}. A pre-peak Geminid (~${estimates.geminidPrePeak.hoursBeforePeak} h before maximum) alone is ${estimates.geminidPrePeak.label}. The shutter was also closed ${estimates.shutterDeadTimePct}% of the time between frames, and both meteors still landed inside an exposure.`,
      },
    ],
    paragraph: [
      "Apparently I can’t even watch a meteor shower without turning it into a statistics problem.",
      "Mumbai’s light pollution hides almost all faint meteors, making a minor-shower visitor like a σ-Hydrid roughly a 1-in-700 catch—and landing both inside one 17.5-minute burst closer to 1 in 2,500.",
      `Pointing the lens high above the horizon haze and letting ${stackFrames} timed exposures do the quiet work gave the camera a real shot; the rest was rare cosmic luck, backed by the trajectory and that fast green-to-orange flash.`,
      "Turns out probability follows me even into my midnight quests.",
    ],
  },

  map: {
    heading: "Join the Dots",
    toggleOn: "Lines on",
    toggleOff: "Lines off",
  },

  closing: [
    "Half asleep on a city rooftop at 1 AM, with Mumbai glowing all around me, and somehow centuries of starlight and two stray grains of dust met right above my head.",
    "It’s a quiet, ridiculous kind of happiness—getting to watch a universe this wonderful, and knowing the exact same sky stretches over someone miles away.",
  ],

  // Handwritten margin notes and the rubber stamp (hidden on small phones).
  scribbles: {
    drag: "drag across",
    notGeminid: "not a Geminid!",
    stamp: "Powai · 14 Dec 2026",
  },
};

// Landing-page card copy for this entry.
export const card = {
  teaser: "Went up to my Mumbai rooftop past midnight for the Geminids, caught two shooting stars ten minutes apart—and found out the brighter one crashed the wrong shower.",
  scribble: "1 AM, Mumbai",
};
