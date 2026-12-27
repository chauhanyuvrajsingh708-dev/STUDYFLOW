// StudyFlow XP, Levels, Grades & Rank Progression Engine
// Single source of truth used by Leaderboard, Profile, Dashboard & Toasts.
// XP matches Firestore's verified `score` formula:
//   XP = completedTasks * 10 + focusSessions * 25 + streak * 15

export const XP_RATES = {
  task: 10,
  focus: 25,
  streak: 15
};

export const GRADE_TIERS = [
  { grade: "D",  title: "Spark Novice",      minLevel: 1,  maxLevel: 2,  color: "#94a3b8", glow: "rgba(148,163,184,0.35)", icon: "🌱" },
  { grade: "C",  title: "Steady Learner",    minLevel: 3,  maxLevel: 4,  color: "#2dd4bf", glow: "rgba(45,212,191,0.35)",  icon: "📘" },
  { grade: "B",  title: "Rising Scholar",    minLevel: 5,  maxLevel: 7,  color: "#34d399", glow: "rgba(52,211,153,0.38)",  icon: "⚡" },
  { grade: "B+", title: "Focused Striker",   minLevel: 8,  maxLevel: 10, color: "#60a5fa", glow: "rgba(96,165,250,0.40)",  icon: "🎯" },
  { grade: "A",  title: "Board Ace",         minLevel: 11, maxLevel: 14, color: "#a78bfa", glow: "rgba(167,139,250,0.42)", icon: "💎" },
  { grade: "A+", title: "JEE Vanguard",      minLevel: 15, maxLevel: 19, color: "#fbbf24", glow: "rgba(251,191,36,0.45)",  icon: "🚀" },
  { grade: "S",  title: "Apex Strategist",   minLevel: 20, maxLevel: 25, color: "#fb923c", glow: "rgba(251,146,60,0.48)",  icon: "🔥" },
  { grade: "S+", title: "Grand Scholar",     minLevel: 26, maxLevel: 32, color: "#f472b6", glow: "rgba(244,114,182,0.50)", icon: "👑" },
  { grade: "SS", title: "StudyFlow Legend",  minLevel: 33, maxLevel: 999, color: "#fde047", glow: "rgba(253,224,71,0.55)",  icon: "🏆" }
];

// XP cost to advance from level `L` to `L + 1`
export function xpCostForLevel(level) {
  const L = Math.max(1, Math.floor(level));
  return 50 + (L - 1) * 25;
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
  if (d >= 30) return { label: "Mythic Streak", icon: "💎", color: "#a78bfa" };
  if (d >= 14) return { label: "Legendary",     icon: "👑", color: "#fbbf24" };
  if (d >= 7)  return { label: "Unstoppable",   icon: "🔥", color: "#fb923c" };
  if (d >= 3)  return { label: "Consistent",    icon: "⚡", color: "#34d399" };
  if (d >= 1)  return { label: "Active",        icon: "✨", color: "#60a5fa" };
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
  while (level < 200) {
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
  }, variant === "levelup" ? 4200 : 2400);
}

// Track previous XP/level for live feedback toasts
let lastKnownXP = null;
let lastKnownLevel = null;

export function syncXPFeedback(stats = {}, silent = false) {
  const breakdown = getXPBreakdown(stats);
  const info = getLevelInfo(breakdown.totalXP);

  if (!silent && lastKnownXP !== null) {
    const delta = breakdown.totalXP - lastKnownXP;
    if (info.level > lastKnownLevel) {
      showXPToast({
        text: `🎉 Level Up! Lv. ${info.level} — Grade ${info.grade}`,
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
  syncXPFeedback
};
