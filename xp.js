// StudyFlow XP, Levels, Grades & Rank Progression Engine (v2 — 22 Intermediate Tiers!)
// Single source of truth used by Leaderboard, Profile, Friends, Reviews, Dashboard & Toasts.
// XP matches Firestore's verified `score` formula:
//   XP = completedTasks * 10 + focusSessions * 25 + streak * 15

export const XP_RATES = {
  task: 10,
  focus: 25,
  streak: 15
};

export const GRADE_TIERS = [
  { grade: "D",     title: "Spark Starter",      minLevel: 1,  maxLevel: 1,   color: "#94a3b8", glow: "rgba(148,163,184,0.30)", icon: "🌱" },
  { grade: "D+",    title: "Fresh Learner",      minLevel: 2,  maxLevel: 2,   color: "#a1a1aa", glow: "rgba(161,161,170,0.32)", icon: "🍃" },
  { grade: "C-",    title: "Page Turner",        minLevel: 3,  maxLevel: 3,   color: "#67e8f9", glow: "rgba(103,232,249,0.32)", icon: "📄" },
  { grade: "C",     title: "Steady Learner",     minLevel: 4,  maxLevel: 5,   color: "#2dd4bf", glow: "rgba(45,212,191,0.35)",  icon: "📘" },
  { grade: "C+",    title: "Daily Builder",      minLevel: 6,  maxLevel: 7,   color: "#5eead4", glow: "rgba(94,234,212,0.36)",  icon: "🧱" },
  { grade: "B-",    title: "Rising Scholar",     minLevel: 8,  maxLevel: 9,   color: "#4ade80", glow: "rgba(74,222,128,0.38)",  icon: "⚡" },
  { grade: "B",     title: "Momentum Maker",     minLevel: 10, maxLevel: 11,  color: "#34d399", glow: "rgba(52,211,153,0.40)",  icon: "🌿" },
  { grade: "B+",    title: "Focused Striker",    minLevel: 12, maxLevel: 14,  color: "#38bdf8", glow: "rgba(56,189,248,0.40)",  icon: "🎯" },
  { grade: "A-",    title: "Concept Hunter",     minLevel: 15, maxLevel: 17,  color: "#60a5fa", glow: "rgba(96,165,250,0.42)",  icon: "🧭" },
  { grade: "A",     title: "Board Ace",          minLevel: 18, maxLevel: 20,  color: "#818cf8", glow: "rgba(129,140,248,0.42)", icon: "💎" },
  { grade: "A+",    title: "Topper Contender",   minLevel: 21, maxLevel: 23,  color: "#a78bfa", glow: "rgba(167,139,250,0.44)", icon: "🚀" },
  { grade: "S-",    title: "Exam Vanguard",      minLevel: 24, maxLevel: 26,  color: "#c084fc", glow: "rgba(192,132,252,0.45)", icon: "🌟" },
  { grade: "S",     title: "Apex Strategist",    minLevel: 27, maxLevel: 30,  color: "#f472b6", glow: "rgba(244,114,182,0.48)", icon: "🔥" },
  { grade: "S+",    title: "Discipline Titan",   minLevel: 31, maxLevel: 34,  color: "#fb7185", glow: "rgba(251,113,133,0.48)", icon: "🛡️" },
  { grade: "SS",    title: "Grand Scholar",      minLevel: 35, maxLevel: 39,  color: "#fb923c", glow: "rgba(251,146,60,0.50)",  icon: "👑" },
  { grade: "SS+",   title: "Master Tactician",   minLevel: 40, maxLevel: 44,  color: "#fbbf24", glow: "rgba(251,191,36,0.52)",  icon: "⚔️" },
  { grade: "SSS",   title: "StudyFlow Prodigy",  minLevel: 45, maxLevel: 50,  color: "#facc15", glow: "rgba(250,204,21,0.55)",  icon: "🏆" },
  { grade: "M-I",   title: "Master I",           minLevel: 51, maxLevel: 58,  color: "#38bdf8", glow: "rgba(56,189,248,0.56)",  icon: "💠" },
  { grade: "M-II",  title: "Master II",          minLevel: 59, maxLevel: 68,  color: "#a855f7", glow: "rgba(168,85,247,0.58)",  icon: "🔮" },
  { grade: "GM",    title: "Grandmaster",        minLevel: 69, maxLevel: 80,  color: "#f43f5e", glow: "rgba(244,63,94,0.60)",   icon: "☄️" },
  { grade: "LGND",  title: "Living Legend",      minLevel: 81, maxLevel: 99,  color: "#fde047", glow: "rgba(253,224,71,0.62)",  icon: "☀️" },
  { grade: "MYTH",  title: "Immortal Scholar",   minLevel: 100, maxLevel: 999, color: "#f0abfc", glow: "rgba(240,171,252,0.65)", icon: "🌌" }
];

// Smoother XP curve so intermediate levels unlock steadily & frequently
export function xpCostForLevel(level) {
  const L = Math.max(1, Math.floor(level));
  return Math.round(35 + (L - 1) * 18);
}

// Cumulative total XP required to reach `level`
export function totalXpForLevel(level) {
  const L = Math.max(1, Math.floor(level));
  let total = 0;
  for (let i = 1; i < L; i++) {
    total += xpCostForLevel(i);
  }
  return total;
}

export function getGradeForLevel(level) {
  return (
    GRADE_TIERS.find((t) => level >= t.minLevel && level <= t.maxLevel) ||
    GRADE_TIERS[0]
  );
}

export function getStreakTier(streakDays) {
  const d = Math.max(0, Math.floor(Number(streakDays || 0)));
  if (d >= 60) return { label: "Eternal",        icon: "🌌", color: "#f0abfc" };
  if (d >= 30) return { label: "Mythic Streak",  icon: "💎", color: "#a78bfa" };
  if (d >= 14) return { label: "Legendary",      icon: "👑", color: "#fbbf24" };
  if (d >= 7)  return { label: "Unstoppable",    icon: "🔥", color: "#fb923c" };
  if (d >= 3)  return { label: "Consistent",     icon: "⚡", color: "#34d399" };
  if (d >= 1)  return { label: "Active",         icon: "✨", color: "#60a5fa" };
  return { label: "Start Today", icon: "🌱", color: "#94a3b8" };
}

export function calculateXP(stats = {}) {
  const completedTasks = Math.max(0, Math.floor(Number(stats.completedTasks || 0)));
  const focusSessions = Math.max(0, Math.floor(Number(stats.focusSessions || 0)));
  const streak = Math.max(0, Math.floor(Number(stats.streak || 0)));
  return completedTasks * XP_RATES.task + focusSessions * XP_RATES.focus + streak * XP_RATES.streak;
}

export function getXPBreakdown(stats = {}) {
  const completedTasks = Math.max(0, Math.floor(Number(stats.completedTasks || 0)));
  const focusSessions = Math.max(0, Math.floor(Number(stats.focusSessions || 0)));
  const streak = Math.max(0, Math.floor(Number(stats.streak || 0)));
  const taskXP = completedTasks * XP_RATES.task;
  const focusXP = focusSessions * XP_RATES.focus;
  const streakXP = streak * XP_RATES.streak;
  return {
    taskXP,
    focusXP,
    streakXP,
    totalXP: taskXP + focusXP + streakXP,
    completedTasks,
    focusSessions,
    streak
  };
}

export function getLevelInfo(totalXPInput) {
  const xp = Math.max(0, Math.floor(Number(totalXPInput || 0)));
  let level = 1;
  let remaining = xp;
  while (level < 500) {
    const needed = xpCostForLevel(level);
    if (remaining < needed) break;
    remaining -= needed;
    level++;
  }
  const nextLevelCost = xpCostForLevel(level);
  const progressPct = Math.min(100, Math.max(0, Math.round((remaining / nextLevelCost) * 100)));
  const grade = getGradeForLevel(level);

  const tierIndex = GRADE_TIERS.indexOf(grade);
  const nextTier = tierIndex >= 0 && tierIndex < GRADE_TIERS.length - 1
    ? GRADE_TIERS[tierIndex + 1]
    : null;
  const nextTierXP = nextTier ? totalXpForLevel(nextTier.minLevel) : null;

  return {
    xp,
    level,
    xpIntoLevel: remaining,
    nextLevelCost,
    xpToNextLevel: Math.max(0, nextLevelCost - remaining),
    progressPct,
    grade: grade.grade,
    title: grade.title,
    color: grade.color,
    glow: grade.glow,
    icon: grade.icon,
    nextTier,
    nextTierXP
  };
}

// Lightweight floating XP / Level-Up toast
let toastStack = null;
function ensureToastStack() {
  if (toastStack && document.body.contains(toastStack)) return toastStack;
  toastStack = document.createElement("div");
  toastStack.id = "sfXpToastStack";
  toastStack.className = "xp-toast-stack";
  toastStack.setAttribute("aria-live", "polite");
  document.body.appendChild(toastStack);
  return toastStack;
}

export function showXPToast({ text, subtext = "", variant = "xp", color = "" } = {}) {
  const stack = ensureToastStack();
  const toast = document.createElement("div");
  toast.className = `xp-toast xp-toast-${variant}`;
  if (color) toast.style.setProperty("--toast-accent", color);

  const main = document.createElement("strong");
  main.textContent = text || "+10 XP";
  toast.appendChild(main);

  if (subtext) {
    const sub = document.createElement("span");
    sub.textContent = subtext;
    toast.appendChild(sub);
  }

  stack.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add("show"));

  setTimeout(() => {
    toast.classList.remove("show");
    toast.classList.add("hide");
    setTimeout(() => toast.remove(), 350);
  }, variant === "levelup" ? 4200 : variant === "error" ? 3600 : 2600);
}

// Universal non-blocking toast helper (replaces native alert() across StudyFlow)
export function sfToast(message, type = "info", subtext = "") {
  const colors = {
    success: "#34d399",
    error: "#f87171",
    warn: "#fbbf24",
    info: "#60a5fa",
    xp: ""
  };
  const icons = {
    success: "✓ ",
    error: "⚠ ",
    warn: "⚡ ",
    info: "✦ ",
    xp: ""
  };
  const prefix = icons[type] ?? "";
  showXPToast({
    text: `${prefix}${String(message || "")}`,
    subtext,
    variant: type === "error" ? "error" : "xp",
    color: colors[type] || ""
  });
}

let lastKnownXP = null;
let lastKnownLevel = null;

export function syncXPFeedback(stats = {}, silent = false) {
  const breakdown = getXPBreakdown(stats);
  const info = getLevelInfo(breakdown.totalXP);

  if (!silent && lastKnownXP !== null) {
    const delta = breakdown.totalXP - lastKnownXP;
    if (info.level > lastKnownLevel) {
      showXPToast({
        text: `🎉 Level Up! Lv. ${info.level} — ${info.grade}`,
        subtext: `${info.icon} ${info.title} · +${delta} XP earned`,
        variant: "levelup",
        color: info.color
      });
    } else if (delta > 0) {
      showXPToast({
        text: `+${delta} XP earned!`,
        subtext: `${info.xpToNextLevel} XP to Lv. ${info.level + 1}`,
        variant: "xp",
        color: info.color
      });
    }
  }

  lastKnownXP = breakdown.totalXP;
  lastKnownLevel = info.level;
  return { ...breakdown, ...info };
}

window.sfXP = {
  XP_RATES,
  GRADE_TIERS,
  xpCostForLevel,
  totalXpForLevel,
  getGradeForLevel,
  getStreakTier,
  calculateXP,
  getXPBreakdown,
  getLevelInfo,
  showXPToast,
  sfToast,
  syncXPFeedback
};
window.sfToast = sfToast;
