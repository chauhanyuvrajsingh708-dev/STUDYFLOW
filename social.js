import { getApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  collection,
  query,
  limit
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";
import {
  GRADE_TIERS,
  totalXpForLevel,
  getLevelInfo,
  getXPBreakdown,
  getStreakTier
} from "./xp.js?v=2";

const db = getFirestore(getApp());
const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);

const AVATAR_CHOICES = [
  "🙂", "😎", "🤓", "🥳", "😇", "🤩", "🧐", "😴", "🤯", "🫡", "🤗", "😏",
  "🚀", "⚡", "🧠", "📚", "🎯", "🔥", "🏆", "💎", "👑", "🥇", "🎓", "💡",
  "🧪", "⚗️", "🔬", "🧬", "🩺", "∑", "📐", "💻", "🤖", "🎮", "🎨", "🎧",
  "🎸", "🎹", "📸", "⚽", "🏏", "🏀", "🏸", "♟️", "🚴", "🏋️", "🧘", "☕",
  "🦉", "🐼", "🦊", "🐯", "🦁", "🐺", "🐻", "🐨", "🐸", "🦋", "🐉", "🦄",
  "🌙", "⭐", "☀️", "🌈", "🌸", "🌺", "🍀", "🌲", "🌊", "🪐", "✨", "💜"
];

let user = null;
let myUsername = "";
let myProfile = {
  name: "Student",
  username: "",
  icon: "🙂",
  bio: "",
  status: ""
};
let leaderboardRows = [];
let lbScope = "weekly"; // "weekly" (resets every Monday 00:00 UTC) | "all"
let lbSort = "score";
let syncTimer = null;

function getWeekKey(input = Date.now()) {
  if (window.sfApp?.getWeekKey && arguments.length === 0) return window.sfApp.getWeekKey();
  const d = input instanceof Date ? new Date(input.getTime()) : new Date(input);
  if (Number.isNaN(d.getTime())) return getWeekKey(Date.now());
  const utc = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = (utc.getUTCDay() + 6) % 7;
  utc.setUTCDate(utc.getUTCDate() - day);
  return `${utc.getUTCFullYear()}-${String(utc.getUTCMonth() + 1).padStart(2, "0")}-${String(utc.getUTCDate()).padStart(2, "0")}`;
}

function getNextResetMs(weekKey) {
  const [y, m, d] = weekKey.split("-").map(Number);
  return Date.UTC(y, m - 1, d + 7, 0, 0, 0);
}

function formatResetCountdown(weekKey) {
  const diff = Math.max(0, getNextResetMs(weekKey) - Date.now());
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  if (days > 0) return `${days}d ${hours}h ${mins}m`;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

function formatWeekLabel(weekKey) {
  const [y, m, d] = weekKey.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    timeZone: "UTC"
  });
}

function getStatsPayload() {
  const s = window.sfApp?.getStats?.() || {};
  const completedTasks = Math.max(0, Math.min(100000, Math.floor(Number(s.completedTasks || 0))));
  const totalTasks = Math.max(0, Math.min(100000, Math.floor(Number(s.totalTasks || 0))));
  const focusSessions = Math.max(0, Math.min(100000, Math.floor(Number(s.focusSessions || 0))));
  const streak = Math.max(0, Math.min(10000, Math.floor(Number(s.streak || 0))));
  const score = completedTasks * 10 + focusSessions * 25 + streak * 15;
  const weekKey = typeof s.weekKey === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s.weekKey) ? s.weekKey : getWeekKey();
  const weeklyCompletedTasks = Math.max(0, Math.min(completedTasks, Math.floor(Number(s.weeklyCompletedTasks || 0))));
  const weeklyFocusSessions = Math.max(0, Math.min(focusSessions, Math.floor(Number(s.weeklyFocusSessions || 0))));
  const weeklyScore = weeklyCompletedTasks * 10 + weeklyFocusSessions * 25;
  return {
    completedTasks,
    totalTasks,
    focusSessions,
    streak,
    score,
    weekKey,
    weeklyCompletedTasks,
    weeklyFocusSessions,
    weeklyScore,
    classLevel: String(s.classLevel || "").slice(0, 10),
    stream: String(s.stream || "").slice(0, 20),
    board: String(s.board || "").slice(0, 16),
    goal: String(s.goal || "").slice(0, 80)
  };
}

/* =================================
   PROFILE PAGE (#profile)
================================= */
const profileSection = document.getElementById("profile");
if (profileSection) {
  profileSection.innerHTML = `
    <div class="section-header">
      <div>
        <p class="eyebrow">YOUR IDENTITY</p>
        <h1>My Profile</h1>
        <p>Customize your avatar, name, username, bio, status, and study preferences.</p>
      </div>
      <button type="button" class="sound-pill-mini" id="profPreviewBtn">👁 Preview Public Profile</button>
    </div>

    <div class="profile-layout">
      <div class="sf-card profile-hero-card">
        <div class="profile-avatar-lg" id="profAvatarPreview">🙂</div>
        <h2 id="profNamePreview">Student</h2>
        <p class="sf-muted" id="profHandlePreview">@username</p>
        <div class="xp-inline-badges" id="profLevelBadges">
          <span class="xp-grade-pill" id="profGradeBadge">D</span>
          <span class="xp-level-pill" id="profLevelPill">Lv. 1 · Spark Novice</span>
        </div>
        <div class="xp-mini-progress">
          <div class="progress-track"><div id="profXpBar"></div></div>
          <small id="profXpText">0 / 50 XP to Lv. 2</small>
        </div>
        <p id="profBioPreview" class="prof-bio-preview">Add a short bio so friends know what you're preparing for.</p>
        <div class="profile-stat-mini-grid">
          <div><strong id="profScore">0</strong><small>XP</small></div>
          <div><strong id="profTasks">0</strong><small>Done</small></div>
          <div><strong id="profSessions">0</strong><small>Focus</small></div>
          <div><strong id="profStreak">0d</strong><small>Streak</small></div>
        </div>
        <button type="button" class="secondary-btn" id="profAcademicBtn">⚙ Change Class / Stream / Board</button>
      </div>

      <div class="sf-card profile-edit-card">
        <h3>Edit Everything</h3>

        <label class="prof-label">Choose Avatar</label>
        <div class="avatar-picker" id="profAvatarPicker"></div>
        <input type="text" id="profIconInput" placeholder="Or type any emoji" maxlength="16" class="prof-input">

        <div class="edit-form-grid">
          <div class="edit-field">
            <label for="profNameInput">Display Name</label>
            <input type="text" id="profNameInput" placeholder="Your name" maxlength="40">
          </div>
          <div class="edit-field">
            <label for="profUsernameInput">Username (3-20: a-z, 0-9, _)</label>
            <input type="text" id="profUsernameInput" placeholder="e.g. aditya_jee" maxlength="20" autocomplete="off">
          </div>
        </div>

        <div class="edit-field">
          <label for="profStatusInput">Study Status</label>
          <input type="text" id="profStatusInput" placeholder="e.g. Grinding Electrostatics PYQs ⚡" maxlength="80">
        </div>

        <div class="edit-field">
          <label for="profBioInput">Bio / About You</label>
          <textarea id="profBioInput" rows="3" placeholder="Tell friends about your exams, goals, or study vibe..." maxlength="160"></textarea>
        </div>

        <div class="sf-row">
          <button type="button" class="primary-save-btn sf-inline-btn" id="profSaveBtn">Save Profile</button>
          <span id="profSaveStatus" class="sf-muted"></span>
        </div>
      </div>
    </div>
  `;

  const picker = document.getElementById("profAvatarPicker");
  AVATAR_CHOICES.forEach((emoji) => {
    const b = el("button", { type: "button", className: "avatar-opt", textContent: emoji });
    b.onclick = () => {
      document.getElementById("profIconInput").value = emoji;
      updateProfilePreview();
    };
    picker?.append(b);
  });
}

function updateProfilePreview() {
  const icon = (document.getElementById("profIconInput")?.value || myProfile.icon || "🙂").trim().slice(0, 16) || "🙂";
  const name = (document.getElementById("profNameInput")?.value || myProfile.name || "Student").trim().slice(0, 40) || "Student";
  const uname = (document.getElementById("profUsernameInput")?.value || myUsername || "").trim().toLowerCase().replace(/^@/, "");
  const bio = (document.getElementById("profBioInput")?.value || "").trim();
  const st = getStatsPayload();

  const avEl = document.getElementById("profAvatarPreview");
  const nmEl = document.getElementById("profNamePreview");
  const hEl = document.getElementById("profHandlePreview");
  const bEl = document.getElementById("profBioPreview");
  if (avEl) avEl.textContent = icon;
  if (nmEl) nmEl.textContent = name;
  if (hEl) hEl.textContent = uname ? `@${uname}` : "No username yet";
  if (bEl) bEl.textContent = bio || "Add a short bio so friends know what you're preparing for.";

  const lvInfo = getLevelInfo(st.score);
  const pg = document.getElementById("profGradeBadge");
  const pl = document.getElementById("profLevelPill");
  const pxb = document.getElementById("profXpBar");
  const pxt = document.getElementById("profXpText");
  if (pg) {
    pg.textContent = lvInfo.grade;
    pg.style.setProperty("--grade-color", lvInfo.color);
    pg.style.setProperty("--grade-glow", lvInfo.glow);
  }
  if (pl) pl.textContent = `Lv. ${lvInfo.level} · ${lvInfo.icon} ${lvInfo.title}`;
  if (pxb) {
    pxb.style.width = `${lvInfo.progressPct}%`;
    pxb.style.background = `linear-gradient(90deg, ${lvInfo.color}, var(--accent))`;
  }
  if (pxt) pxt.textContent = `${lvInfo.xpIntoLevel} / ${lvInfo.nextLevelCost} XP to Lv. ${lvInfo.level + 1}`;

  if (document.getElementById("profScore")) document.getElementById("profScore").textContent = String(st.score);
  if (document.getElementById("profTasks")) document.getElementById("profTasks").textContent = String(st.completedTasks);
  if (document.getElementById("profSessions")) document.getElementById("profSessions").textContent = String(st.focusSessions);
  if (document.getElementById("profStreak")) document.getElementById("profStreak").textContent = `${st.streak}d`;
}

async function syncPublicProfile(overrides = null) {
  if (!user) return;
  const stats = getStatsPayload();
  const lvInfo = getLevelInfo(stats.score);
  const payload = {
    name: String((overrides?.name ?? myProfile.name) || "Student").slice(0, 40),
    icon: String((overrides?.icon ?? myProfile.icon) || "🙂").slice(0, 16),
    bio: String(overrides?.bio ?? myProfile.bio ?? "").slice(0, 160),
    status: String(overrides?.status ?? myProfile.status ?? "").slice(0, 80),
    level: lvInfo.level,
    grade: String(lvInfo.grade).slice(0, 16),
    rankTitle: String(lvInfo.title).slice(0, 40),
    ...stats,
    updatedAt: Date.now()
  };
  const uname = String(overrides?.username ?? myUsername ?? "").trim().toLowerCase();
  if (uname) payload.username = uname;
  try {
    await setDoc(doc(db, "profiles", user.uid), payload, { merge: true });
  } catch (e) {
    console.warn("Profile sync failed:", e);
  }
}

function scheduleProfileSync() {
  if (!user) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => syncPublicProfile(), 1200);
}

async function saveMyProfile() {
  if (!user) return;
  const statusEl = document.getElementById("profSaveStatus");
  const saveBtn = document.getElementById("profSaveBtn");
  const nextName = (document.getElementById("profNameInput")?.value || "").trim().slice(0, 40) || "Student";
  const nextIcon = (document.getElementById("profIconInput")?.value || "").trim().slice(0, 16) || "🙂";
  const nextBio = (document.getElementById("profBioInput")?.value || "").trim().slice(0, 160);
  const nextStatus = (document.getElementById("profStatusInput")?.value || "").trim().slice(0, 80);
  const nextUsername = (document.getElementById("profUsernameInput")?.value || "").trim().toLowerCase().replace(/^@/, "");

  if (nextUsername && !/^[a-z0-9_]{3,20}$/.test(nextUsername)) {
    if (statusEl) statusEl.textContent = "Username must be 3-20 chars: a-z, 0-9, or _.";
    return;
  }

  if (saveBtn) saveBtn.disabled = true;
  if (statusEl) statusEl.textContent = "Saving...";

  try {
    let finalUsername = myUsername;
    if (nextUsername && nextUsername !== myUsername) {
      const taken = await getDoc(doc(db, "usernames", nextUsername));
      if (taken.exists() && taken.data()?.uid !== user.uid) {
        if (statusEl) statusEl.textContent = `@${nextUsername} is already taken.`;
        if (saveBtn) saveBtn.disabled = false;
        return;
      }
      await setDoc(doc(db, "usernames", nextUsername), {
        uid: user.uid,
        username: nextUsername,
        email: user.email
      });
      await setDoc(doc(db, "users", user.uid), { username: nextUsername }, { merge: true });
      finalUsername = nextUsername;
    }

    await syncPublicProfile({
      name: nextName,
      icon: nextIcon,
      bio: nextBio,
      status: nextStatus,
      username: finalUsername
    });

    if (nextUsername && myUsername && nextUsername !== myUsername) {
      await deleteDoc(doc(db, "usernames", myUsername)).catch(() => {});
    }

    myUsername = finalUsername;
    myProfile = { name: nextName, username: finalUsername, icon: nextIcon, bio: nextBio, status: nextStatus };
    updateProfilePreview();
    window.sfApp?.setTopbarName(finalUsername ? `@${finalUsername}` : nextName);
    window.dispatchEvent(new CustomEvent("sf:profile-updated"));
    if (statusEl) statusEl.textContent = "Saved ✓";
    loadLeaderboard();
  } catch (e) {
    if (statusEl) statusEl.textContent = "Save failed: " + (e.code || e.message);
  } finally {
    if (saveBtn) saveBtn.disabled = false;
  }
}

document.getElementById("profSaveBtn")?.addEventListener("click", saveMyProfile);
document.getElementById("profAcademicBtn")?.addEventListener("click", () => window.sfApp?.openProfileSetup?.());
document.getElementById("profPreviewBtn")?.addEventListener("click", () => user && openUserProfile(user.uid, myProfile.name));
["profIconInput", "profNameInput", "profUsernameInput", "profBioInput"].forEach((id) => {
  document.getElementById(id)?.addEventListener("input", updateProfilePreview);
});

/* =================================
   LEADERBOARD + XP, LEVELS & GRADES PAGE (#leaderboard)
================================= */
const lbSection = document.getElementById("leaderboard");
if (lbSection) {
  lbSection.innerHTML = `
    <div class="section-header">
      <div>
        <p class="eyebrow">XP, LEVELS & GLOBAL RANKINGS</p>
        <h1>🏆 Leaderboard & Ranks</h1>
        <p>Earn XP from daily tasks, focus sessions & study streaks. Climb from Grade D to StudyFlow Legend (SS).</p>
      </div>
      <div class="sf-row" style="margin-top:0">
        <button type="button" class="sound-pill-mini" id="lbLadderToggleBtn">🎖 Grade Ladder</button>
        <button type="button" class="sound-pill-mini" id="lbRefreshBtn">↻ Refresh</button>
      </div>
    </div>

    <!-- PERSONAL XP & LEVEL HERO CARD -->
    <div class="xp-hero-card" id="xpHeroCard">
      <div class="xp-ring-wrap">
        <svg class="xp-ring-svg" viewBox="0 0 120 120" aria-hidden="true">
          <circle class="xp-ring-bg" cx="60" cy="60" r="52"></circle>
          <circle class="xp-ring-fg" id="xpRingFg" cx="60" cy="60" r="52" stroke-dasharray="326.73" stroke-dashoffset="326.73"></circle>
        </svg>
        <div class="xp-ring-core">
          <span class="xp-core-grade" id="xpHeroGrade">D</span>
          <small id="xpHeroLevel">LV. 1</small>
        </div>
      </div>

      <div class="xp-hero-main">
        <div class="xp-hero-title-row">
          <div>
            <span class="xp-eyebrow-pill" id="xpHeroRankTitle">🌱 Spark Novice</span>
            <h2 id="xpHeroTotal">0 XP</h2>
          </div>
          <div class="xp-hero-meta-badges">
            <span class="xp-meta-badge" id="xpHeroGlobalRank">Rank #—</span>
            <span class="xp-meta-badge xp-streak-badge" id="xpHeroStreakBadge">🔥 0d Streak</span>
          </div>
        </div>

        <div class="xp-bar-header">
          <span id="xpHeroBarLeft">0 / 50 XP to Level 2</span>
          <strong id="xpHeroPct">0%</strong>
        </div>
        <div class="xp-progress-track">
          <div class="xp-progress-fill" id="xpHeroBarFill"></div>
        </div>

        <div class="xp-breakdown-chips" id="xpBreakdownChips">
          <div class="xp-chip-box"><span>✓ Tasks XP</span><strong id="xpFromTasks">0</strong><small>+10 / task</small></div>
          <div class="xp-chip-box"><span>⏱ Focus XP</span><strong id="xpFromFocus">0</strong><small>+25 / session</small></div>
          <div class="xp-chip-box"><span>🔥 Streak XP</span><strong id="xpFromStreak">0</strong><small>+15 / day</small></div>
          <div class="xp-chip-box highlight"><span>☀ Today</span><strong id="xpTodayEarned">+0 XP</strong><small id="xpTodayTasks">0 tasks done</small></div>
        </div>
      </div>
    </div>

    <!-- EXPANDABLE GRADE & LEVEL LADDER -->
    <div class="sf-card xp-ladder-card" id="xpLadderCard" hidden>
      <div class="xp-ladder-head">
        <div>
          <h3>🎖 Levels & Grades Ladder</h3>
          <p class="sf-muted">Every level boosts your rank prestige. Complete daily tasks & protect your streak to ascend faster!</p>
        </div>
        <button type="button" class="sound-pill-mini" id="lbLadderCloseBtn">Hide</button>
      </div>
      <div class="xp-ladder-grid" id="xpLadderGrid"></div>
    </div>

    <div class="sf-card lb-reset-banner">
      <div class="lb-scope-tabs" id="lbScopeTabs">
        <button type="button" class="sound-pill active" data-lb-scope="weekly">🗓 This Week</button>
        <button type="button" class="sound-pill" data-lb-scope="all">🏅 All-Time</button>
      </div>
      <span id="lbResetTimer" class="lb-reset-timer"></span>
    </div>

    <div class="sf-card lb-formula-card" id="lbFormulaCard">
      <span>⚡ Weekly XP:</span>
      <strong>+10 XP</strong> / task this week · <strong>+25 XP</strong> / focus session this week · <em>Resets every Monday</em>
    </div>

    <div id="lbPodium" class="lb-podium"></div>

    <div class="sf-card">
      <div class="sf-row lb-toolbar">
        <input type="text" id="lbSearch" placeholder="Search students by name, @username, or grade...">
        <div class="sf-row" id="lbSortBtns">
          <button type="button" class="sound-pill active" data-lb-sort="score">XP / Level</button>
          <button type="button" class="sound-pill" data-lb-sort="completedTasks">Tasks</button>
          <button type="button" class="sound-pill" data-lb-sort="focusSessions">Focus</button>
          <button type="button" class="sound-pill" data-lb-sort="streak" id="lbStreakSortBtn" hidden>Streak</button>
        </div>
      </div>
      <div id="lbList" class="lb-list"></div>
    </div>
  `;
}

function renderXPHeroCard() {
  const hero = document.getElementById("xpHeroCard");
  if (!hero) return;

  const stats = window.sfApp?.getStats?.() || {};
  const breakdown = getXPBreakdown(stats);
  const info = getLevelInfo(breakdown.totalXP);
  const streakTier = getStreakTier(breakdown.streak);
  const todayDone = Number(stats.todayCompletedTasks || 0);

  hero.style.setProperty("--grade-color", info.color);
  hero.style.setProperty("--grade-glow", info.glow);

  const ringFg = document.getElementById("xpRingFg");
  if (ringFg) {
    const circumference = 2 * Math.PI * 52;
    const offset = circumference * (1 - info.progressPct / 100);
    ringFg.style.strokeDashoffset = String(offset.toFixed(2));
    ringFg.style.stroke = info.color;
  }

  if (document.getElementById("xpHeroGrade")) document.getElementById("xpHeroGrade").textContent = info.grade;
  if (document.getElementById("xpHeroLevel")) document.getElementById("xpHeroLevel").textContent = `LV. ${info.level}`;
  if (document.getElementById("xpHeroRankTitle")) document.getElementById("xpHeroRankTitle").textContent = `${info.icon} ${info.title}`;
  if (document.getElementById("xpHeroTotal")) document.getElementById("xpHeroTotal").textContent = `${info.xp.toLocaleString()} XP`;
  if (document.getElementById("xpHeroBarLeft")) {
    const nextHint = info.nextTier
      ? `${info.xpIntoLevel} / ${info.nextLevelCost} XP to Lv. ${info.level + 1} · Next grade: ${info.nextTier.grade} at Lv. ${info.nextTier.minLevel}`
      : `${info.xpIntoLevel} / ${info.nextLevelCost} XP to Lv. ${info.level + 1} · Max Grade Achieved!`;
    document.getElementById("xpHeroBarLeft").textContent = nextHint;
  }
  if (document.getElementById("xpHeroPct")) document.getElementById("xpHeroPct").textContent = `${info.progressPct}%`;
  const barFill = document.getElementById("xpHeroBarFill");
  if (barFill) {
    barFill.style.width = `${info.progressPct}%`;
    barFill.style.background = `linear-gradient(90deg, ${info.color}, var(--accent))`;
  }

  const streakBadge = document.getElementById("xpHeroStreakBadge");
  if (streakBadge) {
    streakBadge.textContent = `${streakTier.icon} ${breakdown.streak}d · ${streakTier.label}`;
    streakBadge.style.borderColor = streakTier.color;
  }

  const rankEl = document.getElementById("xpHeroGlobalRank");
  if (rankEl) {
    if (user && leaderboardRows.length > 0) {
      const sorted = [...leaderboardRows].sort((a, b) => Number(b.score || 0) - Number(a.score || 0));
      const idx = sorted.findIndex((r) => r.uid === user.uid);
      rankEl.textContent = idx >= 0 ? `Global #${idx + 1} / ${sorted.length}` : "Unranked";
    } else {
      rankEl.textContent = user ? "Global #—" : "Sign in to rank";
    }
  }

  if (document.getElementById("xpFromTasks")) document.getElementById("xpFromTasks").textContent = `+${breakdown.taskXP}`;
  if (document.getElementById("xpFromFocus")) document.getElementById("xpFromFocus").textContent = `+${breakdown.focusXP}`;
  if (document.getElementById("xpFromStreak")) document.getElementById("xpFromStreak").textContent = `+${breakdown.streakXP}`;
  if (document.getElementById("xpTodayEarned")) document.getElementById("xpTodayEarned").textContent = `+${todayDone * 10} XP`;
  if (document.getElementById("xpTodayTasks")) document.getElementById("xpTodayTasks").textContent = `${todayDone} task${todayDone === 1 ? "" : "s"} done`;

  // Render Grade Ladder
  const ladderGrid = document.getElementById("xpLadderGrid");
  if (ladderGrid) {
    ladderGrid.replaceChildren(
      ...GRADE_TIERS.map((tier) => {
        const isCurrent = info.grade === tier.grade;
        const unlocked = info.level >= tier.minLevel;
        const card = el("div", {
          className: "xp-tier-card" + (isCurrent ? " is-current" : unlocked ? " is-unlocked" : "")
        });
        card.style.setProperty("--grade-color", tier.color);
        card.style.setProperty("--grade-glow", tier.glow);
        const minXp = totalXpForLevel(tier.minLevel);
        const lvlRange = tier.maxLevel >= 900 ? `Lv. ${tier.minLevel}+` : `Lv. ${tier.minLevel}–${tier.maxLevel}`;
        card.innerHTML = `
          <div class="xp-tier-badge">${tier.grade}</div>
          <div class="xp-tier-info">
            <strong>${tier.icon} ${tier.title}</strong>
            <small>${lvlRange} · ${minXp.toLocaleString()} XP</small>
          </div>
          <span class="xp-tier-status">${isCurrent ? "YOU" : unlocked ? "✓" : "🔒"}</span>
        `;
        return card;
      })
    );
  }
}

document.getElementById("lbLadderToggleBtn")?.addEventListener("click", () => {
  const card = document.getElementById("xpLadderCard");
  if (card) card.hidden = !card.hidden;
});
document.getElementById("lbLadderCloseBtn")?.addEventListener("click", () => {
  const card = document.getElementById("xpLadderCard");
  if (card) card.hidden = true;
});

function getDisplayMetrics(p, wk) {
  if (lbScope === "all") {
    return {
      score: Number(p.score || 0),
      completedTasks: Number(p.completedTasks || 0),
      focusSessions: Number(p.focusSessions || 0),
      streak: Number(p.streak || 0)
    };
  }
  const activeThisWeek = p.weekKey === wk;
  const completedTasks = activeThisWeek ? Number(p.weeklyCompletedTasks || 0) : 0;
  const focusSessions = activeThisWeek ? Number(p.weeklyFocusSessions || 0) : 0;
  const score = activeThisWeek && Number.isFinite(p.weeklyScore)
    ? Number(p.weeklyScore)
    : completedTasks * 10 + focusSessions * 25;
  return { score, completedTasks, focusSessions, streak: Number(p.streak || 0) };
}

function updateResetBanner() {
  const wk = getWeekKey();
  const timerEl = document.getElementById("lbResetTimer");
  if (timerEl) {
    timerEl.textContent = lbScope === "weekly"
      ? `Week of ${formatWeekLabel(wk)} · Resets in ${formatResetCountdown(wk)}`
      : "Showing cumulative all-time XP & grades";
  }
  const formulaEl = document.getElementById("lbFormulaCard");
  if (formulaEl) {
    formulaEl.innerHTML = lbScope === "weekly"
      ? `<span>⚡ Weekly XP:</span> <strong>+10 XP</strong> / task this week · <strong>+25 XP</strong> / focus session this week · <em>Resets every Monday (00:00 UTC / 05:30 IST)</em>`
      : `<span>⚡ All-Time XP:</span> <strong>+10 XP</strong> / completed daily task · <strong>+25 XP</strong> / focus session · <strong>+15 XP</strong> / streak day`;
  }
  const streakBtn = document.getElementById("lbStreakSortBtn");
  if (streakBtn) {
    streakBtn.hidden = lbScope === "weekly";
    if (lbScope === "weekly" && lbSort === "streak") {
      lbSort = "score";
      document.querySelectorAll("#lbSortBtns [data-lb-sort]").forEach((x) => x.classList.toggle("active", x.dataset.lbSort === lbSort));
    }
  }
}

function getSortedUsers() {
  const wk = getWeekKey();
  const term = (document.getElementById("lbSearch")?.value || "").trim().toLowerCase();
  const mapped = leaderboardRows.map((p) => ({
    ...p,
    _m: getDisplayMetrics(p, wk),
    lv: getLevelInfo(p.score || 0)
  }));
  const sorted = mapped.sort((a, b) => {
    const diff = Number(b._m[lbSort] || 0) - Number(a._m[lbSort] || 0);
    if (diff !== 0) return diff;
    return Number(b._m.score || 0) - Number(a._m.score || 0);
  });
  return sorted
    .map((p, idx) => ({ ...p, rank: idx + 1 }))
    .filter((p) => {
      if (!term) return true;
      return (
        String(p.name || "").toLowerCase().includes(term) ||
        String(p.username || "").toLowerCase().includes(term) ||
        String(p.classLevel || "").toLowerCase().includes(term) ||
        String(p.lv.grade || "").toLowerCase().includes(term) ||
        String(p.lv.title || "").toLowerCase().includes(term)
      );
    });
}

function renderLeaderboard() {
  renderXPHeroCard();
  updateResetBanner();
  const podium = document.getElementById("lbPodium");
  const list = document.getElementById("lbList");
  if (!podium || !list) return;

  if (!user) {
    podium.replaceChildren();
    list.replaceChildren(el("p", { className: "sf-muted", textContent: "Sign in to view the leaderboard." }));
    return;
  }

  const wk = getWeekKey();
  const allSorted = leaderboardRows
    .map((p) => ({ ...p, _m: getDisplayMetrics(p, wk) }))
    .sort((a, b) => Number(b._m[lbSort] || 0) - Number(a._m[lbSort] || 0));
  const medals = ["🥇", "🥈", "🥉"];
  podium.replaceChildren(
    ...allSorted.slice(0, 3).map((p, idx) => {
      const lv = getLevelInfo(p.score || 0);
      const card = el("button", { type: "button", className: `lb-podium-card rank-${idx + 1}` });
      card.style.setProperty("--grade-color", lv.color);
      card.style.setProperty("--grade-glow", lv.glow);
      card.onclick = () => openUserProfile(p.uid, p.name || p.username);
      const val =
        lbSort === "score" ? `${p._m.score.toLocaleString()} XP` :
        lbSort === "completedTasks" ? `${p._m.completedTasks} tasks` :
        lbSort === "focusSessions" ? `${p._m.focusSessions} sessions` :
        `${p._m.streak}d streak`;
      const gradeWrap = el("div", { className: "xp-inline-badges" });
      const gPill = el("span", { className: "xp-grade-pill sm", textContent: lv.grade });
      gPill.style.setProperty("--grade-color", lv.color);
      gPill.style.setProperty("--grade-glow", lv.glow);
      gradeWrap.append(gPill, el("span", { className: "xp-level-pill sm", textContent: `Lv. ${lv.level}` }));
      card.append(
        el("span", { className: "lb-medal", textContent: medals[idx] }),
        el("span", { className: "lb-pod-avatar", textContent: p.icon || "🙂" }),
        el("strong", { textContent: p.name || p.username || "Student" }),
        el("small", { className: "sf-muted", textContent: p.username ? `@${p.username}` : "" }),
        gradeWrap,
        el("span", { className: "lb-pod-val", textContent: val })
      );
      return card;
    })
  );

  const rows = getSortedUsers();
  if (rows.length === 0) {
    list.replaceChildren(el("p", { className: "sf-muted", textContent: "No users found yet." }));
    return;
  }

  list.replaceChildren(
    ...rows.map((p) => {
      const isMe = p.uid === user.uid;
      const lv = p.lv;
      const row = el("button", { type: "button", className: "lb-row" + (isMe ? " is-me" : "") });
      row.onclick = () => openUserProfile(p.uid, p.name || p.username);

      const rankText = p.rank <= 3 ? medals[p.rank - 1] : `#${p.rank}`;
      const left = el("div", { className: "lb-left" });
      left.append(
        el("span", { className: "lb-rank", textContent: rankText }),
        el("span", { className: "sf-avatar-sm", textContent: p.icon || "🙂" })
      );
      const info = el("div", { className: "lb-info" });
      const titleLine = el("div", { className: "lb-name-line" });
      const gradeBadge = el("span", { className: "xp-grade-pill xs", textContent: lv.grade });
      gradeBadge.style.setProperty("--grade-color", lv.color);
      gradeBadge.style.setProperty("--grade-glow", lv.glow);
      titleLine.append(
        el("strong", { textContent: `${p.name || p.username || "Student"}${isMe ? " (You)" : ""}` }),
        gradeBadge,
        el("span", { className: "xp-level-pill xs", textContent: `Lv. ${lv.level}` })
      );
      const subParts = [];
      if (p.username) subParts.push(`@${p.username}`);
      subParts.push(lv.title);
      if (p.classLevel) subParts.push(`Class ${p.classLevel}`);
      if (p.board) subParts.push(p.board);
      info.append(titleLine, el("small", { className: "sf-muted", textContent: subParts.join(" · ") }));
      left.append(info);

      const right = el("div", { className: "lb-stats" });
      const miniTrack = el("div", { className: "lb-mini-xp-track" });
      const miniFill = el("div");
      miniFill.style.width = `${lv.progressPct}%`;
      miniFill.style.background = lv.color;
      miniTrack.append(miniFill);
      const breakdown = lbScope === "weekly"
        ? `✓ ${p._m.completedTasks} · ⏱ ${p._m.focusSessions} · 🔥 ${p.streak || 0}d`
        : `✓ ${p._m.completedTasks} · ⏱ ${p._m.focusSessions} · 🔥 ${p._m.streak}d`;
      right.append(
        el("span", { className: "lb-score", textContent: `${p._m.score.toLocaleString()} XP` }),
        miniTrack,
        el("small", { className: "sf-muted", textContent: breakdown })
      );

      row.append(left, right);
      return row;
    })
  );
}

let lastRenderedWeek = getWeekKey();
setInterval(() => {
  const wk = getWeekKey();
  if (wk !== lastRenderedWeek) {
    lastRenderedWeek = wk;
    syncPublicProfile().then(loadLeaderboard);
  } else {
    updateResetBanner();
  }
}, 60000);

async function loadLeaderboard() {
  if (!user) return;
  try {
    const snap = await getDocs(query(collection(db, "profiles"), limit(200)));
    leaderboardRows = snap.docs.map((d) => {
      const data = d.data() || {};
      const completedTasks = Number(data.completedTasks || 0);
      const focusSessions = Number(data.focusSessions || 0);
      const streak = Number(data.streak || 0);
      const score = Number.isFinite(data.score)
        ? data.score
        : completedTasks * 10 + focusSessions * 25 + streak * 15;
      return { uid: d.id, ...data, completedTasks, focusSessions, streak, score };
    });
    renderLeaderboard();
  } catch (e) {
    console.warn("Leaderboard load failed:", e);
  }
}

document.getElementById("lbRefreshBtn")?.addEventListener("click", loadLeaderboard);
document.getElementById("lbSearch")?.addEventListener("input", renderLeaderboard);
document.getElementById("lbScopeTabs")?.querySelectorAll("[data-lb-scope]").forEach((b) => {
  b.addEventListener("click", () => {
    lbScope = b.dataset.lbScope;
    document.querySelectorAll("#lbScopeTabs [data-lb-scope]").forEach((x) => x.classList.toggle("active", x.dataset.lbScope === lbScope));
    renderLeaderboard();
  });
});
document.getElementById("lbSortBtns")?.querySelectorAll("[data-lb-sort]").forEach((b) => {
  b.addEventListener("click", () => {
    lbSort = b.dataset.lbSort;
    document.querySelectorAll("#lbSortBtns [data-lb-sort]").forEach((x) => x.classList.toggle("active", x.dataset.lbSort === lbSort));
    renderLeaderboard();
  });
});

/* =================================
   PUBLIC PROFILE MODAL (EVERYONE CAN VIEW)
================================= */
const modal = el("div", { id: "publicProfileModal", className: "sf-modal", hidden: true });
modal.innerHTML = `
  <div class="sf-modal-card public-profile-card">
    <div class="sf-modal-head">
      <div>
        <p class="eyebrow">STUDYFLOW PROFILE</p>
        <h3 id="ppTitle">Student Profile</h3>
      </div>
      <button id="ppClose" class="modal-close-btn" type="button" aria-label="Close">×</button>
    </div>
    <div class="pp-body">
      <div class="profile-avatar-lg" id="ppAvatar">🙂</div>
      <h2 id="ppName">Student</h2>
      <p class="sf-muted" id="ppHandle"></p>
      <div class="xp-inline-badges">
        <span class="xp-grade-pill" id="ppGradeBadge">D</span>
        <span class="xp-level-pill" id="ppLevelPill">Lv. 1 · Spark Novice</span>
      </div>
      <div class="xp-mini-progress">
        <div class="progress-track"><div id="ppXpBar"></div></div>
        <small id="ppXpText">0 / 50 XP to Lv. 2</small>
      </div>
      <p class="pp-status" id="ppStatus" hidden></p>
      <p class="pp-bio" id="ppBio"></p>
      <div class="profile-badges" id="ppBadges"></div>
      <div class="profile-stat-mini-grid">
        <div><strong id="ppScore">0</strong><small>XP</small></div>
        <div><strong id="ppTasks">0</strong><small>Tasks</small></div>
        <div><strong id="ppSessions">0</strong><small>Focus</small></div>
        <div><strong id="ppStreak">0d</strong><small>Streak</small></div>
      </div>
      <div class="sf-row pp-actions" id="ppActions"></div>
    </div>
  </div>
`;
document.body.append(modal);
const closeModal = () => { modal.hidden = true; };
document.getElementById("ppClose")?.addEventListener("click", closeModal);
modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });

async function openUserProfile(uid, fallbackName = "Student") {
  if (!uid) return;
  modal.hidden = false;
  document.getElementById("ppName").textContent = fallbackName;
  document.getElementById("ppAvatar").textContent = "🙂";
  document.getElementById("ppHandle").textContent = "Loading profile...";
  document.getElementById("ppBio").textContent = "";
  document.getElementById("ppStatus").hidden = true;
  document.getElementById("ppBadges").replaceChildren();
  document.getElementById("ppActions").replaceChildren();

  let data = leaderboardRows.find((r) => r.uid === uid) || null;
  try {
    const snap = await getDoc(doc(db, "profiles", uid));
    if (snap.exists()) data = { uid, ...snap.data() };
  } catch {}

  const name = data?.name || fallbackName || "Student";
  const username = data?.username || "";
  const icon = data?.icon || "🙂";
  const bio = data?.bio || "No bio added yet.";
  const status = data?.status || "";
  const completedTasks = Number(data?.completedTasks || 0);
  const focusSessions = Number(data?.focusSessions || 0);
  const streak = Number(data?.streak || 0);
  const score = Number.isFinite(data?.score)
    ? data.score
    : completedTasks * 10 + focusSessions * 25 + streak * 15;

  document.getElementById("ppTitle").textContent = name;
  document.getElementById("ppAvatar").textContent = icon;
  document.getElementById("ppName").textContent = name;
  document.getElementById("ppHandle").textContent = username ? `@${username}` : "";
  document.getElementById("ppBio").textContent = bio;

  const statusEl = document.getElementById("ppStatus");
  if (status) {
    statusEl.hidden = false;
    statusEl.textContent = `💬 ${status}`;
  } else {
    statusEl.hidden = true;
  }

  const wk = getWeekKey();
  const weeklyPts = data?.weekKey === wk
    ? (Number.isFinite(data?.weeklyScore)
      ? Number(data.weeklyScore)
      : Number(data?.weeklyCompletedTasks || 0) * 10 + Number(data?.weeklyFocusSessions || 0) * 25)
    : 0;

  const badges = document.getElementById("ppBadges");
  [
    `🗓 This Week: ${weeklyPts} XP`,
    data?.classLevel ? `Class ${data.classLevel}` : "",
    data?.stream || "",
    data?.board || "",
    data?.goal || ""
  ].filter(Boolean).forEach((text) => {
    badges.append(el("span", { className: "profile-pill", textContent: text }));
  });

  const lv = getLevelInfo(score);
  const ppg = document.getElementById("ppGradeBadge");
  const ppl = document.getElementById("ppLevelPill");
  const ppb = document.getElementById("ppXpBar");
  const ppt = document.getElementById("ppXpText");
  if (ppg) {
    ppg.textContent = lv.grade;
    ppg.style.setProperty("--grade-color", lv.color);
    ppg.style.setProperty("--grade-glow", lv.glow);
  }
  if (ppl) ppl.textContent = `Lv. ${lv.level} · ${lv.icon} ${lv.title}`;
  if (ppb) {
    ppb.style.width = `${lv.progressPct}%`;
    ppb.style.background = `linear-gradient(90deg, ${lv.color}, var(--accent))`;
  }
  if (ppt) ppt.textContent = `${lv.xpIntoLevel} / ${lv.nextLevelCost} XP to Lv. ${lv.level + 1}`;

  document.getElementById("ppScore").textContent = String(score);
  document.getElementById("ppTasks").textContent = String(completedTasks);
  document.getElementById("ppSessions").textContent = String(focusSessions);
  document.getElementById("ppStreak").textContent = `${streak}d`;

  const actions = document.getElementById("ppActions");
  if (user && uid === user.uid) {
    const editBtn = el("button", { type: "button", className: "primary-save-btn sf-inline-btn", textContent: "Edit My Profile" });
    editBtn.onclick = () => {
      closeModal();
      window.sfApp?.navigate("profile");
    };
    actions.append(editBtn);
  } else if (user) {
    const rel = window.sfFriends?.getRelation(uid) || { status: "none" };
    if (rel.status === "friends") {
      const chatBtn = el("button", { type: "button", className: "primary-save-btn sf-inline-btn", textContent: "Open Chat" });
      chatBtn.onclick = () => {
        closeModal();
        window.sfFriends?.openChatById(rel.id, name, uid);
      };
      actions.append(chatBtn);
    } else if (rel.status === "incoming") {
      const accBtn = el("button", { type: "button", className: "primary-save-btn sf-inline-btn", textContent: "Accept Friend Request" });
      accBtn.onclick = async () => {
        await window.sfFriends?.acceptRequest(rel.id);
        closeModal();
      };
      actions.append(accBtn);
    } else if (rel.status === "outgoing") {
      actions.append(el("span", { className: "profile-pill", textContent: "Friend Request Sent" }));
    } else if (username) {
      const addBtn = el("button", { type: "button", className: "primary-save-btn sf-inline-btn", textContent: "+ Add Friend" });
      addBtn.onclick = async () => {
        addBtn.disabled = true;
        const ok = await window.sfFriends?.sendRequest(username, uid);
        if (ok) addBtn.textContent = "Request Sent ✓";
        else addBtn.disabled = false;
      };
      actions.append(addBtn);
    }
  }
}

window.openUserProfile = openUserProfile;

/* =================================
   AUTH & SYNC
================================= */
onAuthStateChanged(getAuth(getApp()), async (u) => {
  user = u;
  myUsername = "";
  leaderboardRows = [];
  if (!u) {
    renderLeaderboard();
    return;
  }

  try {
    const [uSnap, pSnap] = await Promise.all([
      getDoc(doc(db, "users", u.uid)).catch(() => null),
      getDoc(doc(db, "profiles", u.uid)).catch(() => null)
    ]);
    const uData = uSnap?.data() || {};
    const pData = pSnap?.data() || {};
    myUsername = (uData.username || pData.username || "").toLowerCase();
    myProfile = {
      name: pData.name || myUsername || u.displayName || "Student",
      username: myUsername,
      icon: pData.icon || "🙂",
      bio: pData.bio || "",
      status: pData.status || ""
    };

    if (document.getElementById("profNameInput")) document.getElementById("profNameInput").value = myProfile.name;
    if (document.getElementById("profUsernameInput")) document.getElementById("profUsernameInput").value = myUsername;
    if (document.getElementById("profIconInput")) document.getElementById("profIconInput").value = myProfile.icon;
    if (document.getElementById("profBioInput")) document.getElementById("profBioInput").value = myProfile.bio;
    if (document.getElementById("profStatusInput")) document.getElementById("profStatusInput").value = myProfile.status;
    updateProfilePreview();
    await syncPublicProfile();
    await loadLeaderboard();
  } catch (e) {
    console.warn("Social init error:", e);
  }
});

window.addEventListener("sf:stats-updated", () => {
  updateProfilePreview();
  renderXPHeroCard();
  scheduleProfileSync();
});

window.addEventListener("sf:page-change", (e) => {
  if (e.detail?.page === "leaderboard" && user) loadLeaderboard();
  if (e.detail?.page === "profile") updateProfilePreview();
});

window.sfSocial = {
  getMyProfile: () => ({ ...myProfile, username: myUsername }),
  syncNow: () => syncPublicProfile(),
  refreshLeaderboard: () => loadLeaderboard()
};
