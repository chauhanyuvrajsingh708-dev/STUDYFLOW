// StudyFlow Chapter Weightage + Confidence Map & "Study This Next" Engine
// Upgrades Subjects & Syllabus with exam weightage badges (High / Med / Low)
// and 4-state confidence pills (Not Started / Reading / Needs Practice / Mastered)
// synced to Firebase users/{uid}.chapterConfidence!

const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);

// High-yield exam weightage lookup (case-insensitive substring match)
const HIGH_WEIGHTAGE = [
  // Physics
  "electrostatic", "electric charges", "current electricity", "moving charges", "magnetism",
  "ray optics", "wave optics", "modern physics", "dual nature", "atoms", "nuclei",
  "semiconductor", "rotational", "thermodynamics", "gravitation", "kinematics", "laws of motion",
  "work, energy", "oscillations", "waves", "electromagnetic induction", "alternating current",
  // Chemistry
  "chemical bonding", "equilibrium", "coordination", "electrochemistry", "chemical kinetics",
  "solutions", "aldehydes, ketones", "organic chemistry – basic", "goc", "haloalkanes",
  "alcohols, phenols", "amines", "biomolecules", "d- and f-block", "structure of atom",
  "mole", "some basic concepts", "periodic",
  // Maths
  "matrices", "determinants", "integrals", "differential equations", "vector algebra",
  "three dimensional", "3d geometry", "probability", "applications of derivatives",
  "continuity", "sequences and series", "conic sections", "straight lines", "binomial",
  "permutations", "complex numbers", "quadratic", "trigonometric",
  // Biology (NEET heavy!)
  "molecular basis", "principles of inheritance", "genetics", "biotechnology",
  "human reproduction", "sexual reproduction", "cell:", "biomolecules", "photosynthesis",
  "respiration", "neural control", "chemical coordination", "body fluids", "breathing",
  "excretory", "ecology", "human health", "microbes", "animal kingdom", "plant kingdom"
];

const MED_WEIGHTAGE = [
  "fluids", "solids", "thermal", "kinetic theory", "em waves", "electromagnetic waves",
  "redox", "hydrocarbons", "sets", "relations and functions", "inverse trigonometric",
  "linear inequalities", "statistics", "limits", "linear programming", "english", "flamingo",
  "hornbill", "vistas", "snapshots", "macbeth", "accountancy", "partnership", "economics"
];

export const CONF_STATES = [
  { key: "none",     label: "Not Started",     short: "New",      color: "#94a3b8" },
  { key: "reading",  label: "Reading",         short: "Reading",  color: "#38bdf8" },
  { key: "weak",     label: "Needs Practice",  short: "Weak",     color: "#f87171" },
  { key: "mastered", label: "Mastered",        short: "Strong ✓", color: "#34d399" }
];

export function getWeightage(chapterTitle = "") {
  const s = String(chapterTitle).toLowerCase();
  if (HIGH_WEIGHTAGE.some((k) => s.includes(k))) return { level: "high", label: "🔥 High", score: 3 };
  if (MED_WEIGHTAGE.some((k) => s.includes(k))) return { level: "med", label: "Med", score: 2 };
  return { level: "low", label: "Core", score: 1 };
}

function getConfMap() {
  return window.sfApp?.getChapterConfidence?.() || {};
}

function setChapterConf(key, nextState) {
  window.sfApp?.setChapterConfidence?.(key, nextState);
  renderStudyNextBanner();
}

function nextConfState(cur) {
  const idx = CONF_STATES.findIndex((c) => c.key === (cur || "none"));
  return CONF_STATES[(idx + 1) % CONF_STATES.length].key;
}

function getConfMeta(key) {
  return CONF_STATES.find((c) => c.key === (key || "none")) || CONF_STATES[0];
}

// Compute the single best "Study This Next" chapter across visible subjects
function renderStudyNextBanner() {
  const host = document.getElementById("subjects");
  if (!host) return;
  let banner = document.getElementById("sfStudyNextBanner");
  if (!banner) {
    banner = el("div", { id: "sfStudyNextBanner", className: "stn-banner" });
    const ctrl = host.querySelector(".syllabus-control-bar");
    if (ctrl && ctrl.nextSibling) host.insertBefore(banner, ctrl.nextSibling);
    else host.prepend(banner);
  }

  const all = window.sfApp?.getAllVisibleChapters?.() || [];
  if (!all.length) { banner.hidden = true; return; }
  banner.hidden = false;

  const confMap = getConfMap();
  const candidates = all.map((ch) => {
    const w = getWeightage(ch.title);
    const conf = ch.done ? "mastered" : (confMap[ch.key] || "none");
    // Priority: Weak+High > Not Started+High > Reading+High > Weak+Med...
    const confScore = conf === "weak" ? 10 : conf === "none" ? 6 : conf === "reading" ? 4 : -10;
    return { ...ch, w, conf, priority: confScore + w.score * 2 };
  }).filter((c) => c.conf !== "mastered");

  candidates.sort((a, b) => b.priority - a.priority);
  const top = candidates[0];

  const counts = { mastered: 0, weak: 0, reading: 0, none: 0 };
  all.forEach((ch) => {
    const st = ch.done ? "mastered" : (confMap[ch.key] || "none");
    counts[st] = (counts[st] || 0) + 1;
  });

  if (!top) {
    banner.innerHTML = `
      <div class="stn-main">
        <p class="eyebrow">SYLLABUS MASTERY</p>
        <h3>🎉 All visible chapters marked Strong!</h3>
        <small>Keep revising with flashcards & mocks to lock in your score.</small>
      </div>
    `;
    return;
  }

  const cMeta = getConfMeta(top.conf);
  banner.innerHTML = `
    <div class="stn-main">
      <div class="stn-eyebrow-row">
        <p class="eyebrow">🎯 STUDY THIS NEXT</p>
        <span class="wt-pill wt-${top.w.level}">${top.w.label} Weightage</span>
        <span class="wt-pill" style="--wt-c:${cMeta.color};color:${cMeta.color}">${cMeta.short}</span>
      </div>
      <h3>${top.subject} · ${top.title}</h3>
      <div class="stn-legend">
        <span>🟢 Strong: <b>${counts.mastered}</b></span>
        <span>🔴 Weak: <b>${counts.weak}</b></span>
        <span>🔵 Reading: <b>${counts.reading}</b></span>
        <span>⚪ Pending: <b>${counts.none}</b></span>
      </div>
    </div>
    <div class="stn-actions">
      <button type="button" class="sound-pill-mini" id="stnCardsBtn">🃏 Cards</button>
      <button type="button" class="primary-save-btn sf-inline-btn" id="stnPlanBtn">+ Planner</button>
    </div>
  `;

  document.getElementById("stnCardsBtn")?.addEventListener("click", () => {
    window.sfFlashcards?.openDeck?.(top.subject, top.title, top.classLevel) || window.sfFlashcards?.openSubject?.(top.subject);
  });
  document.getElementById("stnPlanBtn")?.addEventListener("click", () => {
    window.sfApp?.addTasksBatch?.([{
      name: `Revise high-yield: ${top.title}`,
      subject: top.subject,
      priority: top.w.level === "high" ? "high" : "medium"
    }]);
    window.sfToast?.("Added to Today's Planner!", "success", top.title);
  });
}

window.sfWeightage = {
  CONF_STATES,
  getWeightage,
  getConfMeta,
  nextConfState,
  setChapterConf,
  refreshBanner: renderStudyNextBanner
};

window.addEventListener("sf:page-change", (e) => {
  if (e.detail?.page === "subjects") renderStudyNextBanner();
});
window.addEventListener("sf:cloud-hydrated", renderStudyNextBanner);
setTimeout(renderStudyNextBanner, 400);
