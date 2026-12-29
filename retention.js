// StudyFlow Retention Pack:
// 1. Live Exam Countdown Widget (JEE / NEET / Boards / Custom)
// 2. Daily Quests with live progress bars & claimable celebration
// 3. Weekly Streak Freeze (1 free freeze per week — bridges 1 missed day!)
// 4. GitHub-style Study Activity Heatmap in #analytics

const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);

const EXAM_PRESETS = [
  { label: "JEE Main 2027 (Jan)", date: "2027-01-22" },
  { label: "CBSE Boards 2027",    date: "2027-02-15" },
  { label: "NEET UG 2027",        date: "2027-05-02" },
  { label: "JEE Advanced 2027",   date: "2027-05-23" }
];

function dateKey(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function getData() {
  const saved = window.sfApp?.getRetentionData?.() || {};
  return {
    examTitle: saved.examTitle || "CBSE Boards 2027",
    examDate: saved.examDate || "2027-02-15",
    frozenDays: Array.isArray(saved.frozenDays) ? saved.frozenDays : [],
    freezeUsedWeek: saved.freezeUsedWeek || "",
    claimedQuests: saved.claimedQuests && typeof saved.claimedQuests === "object" ? saved.claimedQuests : {}
  };
}

function saveData(patch) {
  const next = { ...getData(), ...patch };
  window.sfApp?.saveRetentionData?.(next);
  renderRetentionDashboard();
  renderHeatmap();
}

function getCountdownParts(isoDate) {
  const target = new Date(`${isoDate}T09:00:00`);
  if (Number.isNaN(target.getTime())) return { days: 0, hours: 0, mins: 0, passed: true };
  const diff = target.getTime() - Date.now();
  if (diff <= 0) return { days: 0, hours: 0, mins: 0, passed: true };
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  return { days, hours, mins, passed: false };
}

function getQuestsState() {
  const s = window.sfApp?.getStats?.() || {};
  const fc = window.sfFlashcards?.getSummary?.() || {};
  const today = dateKey(new Date());
  const d = getData();
  const claimed = Array.isArray(d.claimedQuests[today]) ? d.claimedQuests[today] : [];
  const revToday = Number(fc.reviewedToday || 0);
  const focusCount = Number(s.focusSessions || 0);
  const tasksToday = Number(s.todayCompletedTasks || 0);
  const mocksToday = (window.sfApp?.getMockTests?.() || []).filter((m) => m.date === today).length;

  return [
    {
      id: "tasks3",
      icon: "✅",
      title: "Finish 3 Daily Tasks",
      current: Math.min(3, tasksToday),
      target: 3,
      reward: "Daily Momentum",
      done: tasksToday >= 3,
      claimed: claimed.includes("tasks3")
    },
    {
      id: "cards10",
      icon: "🃏",
      title: "Revise 10 Flashcards",
      current: Math.min(10, revToday),
      target: 10,
      reward: "Memory Boost",
      done: revToday >= 10,
      claimed: claimed.includes("cards10")
    },
    {
      id: "focusOrMock",
      icon: "⏱️",
      title: focusCount > 0 && mocksToday === 0 ? "Keep Focus / Log Mock" : "1 Focus Session or Mock",
      current: Math.min(1, Number(localStorage.getItem("sf_sessions_today") || 0) + mocksToday),
      target: 1,
      reward: "Deep Work Badge",
      done: Number(localStorage.getItem("sf_sessions_today") || 0) + mocksToday >= 1,
      claimed: claimed.includes("focusOrMock")
    }
  ];
}

function canUseStreakFreeze() {
  const d = getData();
  const wk = window.sfApp?.getWeekKey?.() || "";
  if (wk && d.freezeUsedWeek === wk) return { available: false, reason: "Used this week — recharges Monday" };
  return { available: true, reason: "1 free Streak Freeze ready this week" };
}

function activateStreakFreeze() {
  const check = canUseStreakFreeze();
  if (!check.available) {
    window.sfToast?.("Streak Freeze already used this week.", "warn", "Recharges every Monday!");
    return;
  }
  const d = getData();
  const y = new Date();
  y.setDate(y.getDate() - 1);
  const yKey = dateKey(y);
  const nextFrozen = [...new Set([...d.frozenDays, yKey])].slice(-60);
  const wk = window.sfApp?.getWeekKey?.() || "";
  saveData({ frozenDays: nextFrozen, freezeUsedWeek: wk });
  window.sfToast?.("🧊 Streak Freeze Activated!", "success", `Protected ${yKey} — your streak is safe!`);
}

/* =================================
   EXAM COUNTDOWN + DAILY QUESTS ON DASHBOARD
================================= */
function renderRetentionDashboard() {
  const mount = document.getElementById("dashRetentionMount");
  if (!mount) return;
  const d = getData();
  const cd = getCountdownParts(d.examDate);
  const quests = getQuestsState();
  const doneQuests = quests.filter((q) => q.done).length;
  const freeze = canUseStreakFreeze();
  const s = window.sfApp?.getStats?.() || {};

  mount.innerHTML = `
    <div class="ret-grid">
      <div class="ret-card ret-countdown-card">
        <div class="ret-card-head">
          <div>
            <p class="eyebrow">TARGET COUNTDOWN</p>
            <h3 id="retExamTitle"></h3>
          </div>
          <button type="button" class="sound-pill-mini" id="retEditExamBtn">⚙ Edit</button>
        </div>

        <div class="ret-timer-row">
          <div class="ret-unit"><strong>${cd.days}</strong><small>DAYS</small></div>
          <div class="ret-unit"><strong>${String(cd.hours).padStart(2, "0")}</strong><small>HRS</small></div>
          <div class="ret-unit"><strong>${String(cd.mins).padStart(2, "0")}</strong><small>MIN</small></div>
        </div>

        <div class="ret-freeze-bar">
          <div>
            <strong>🔥 ${s.streak || 0}d Streak</strong>
            <small>${freeze.reason}</small>
          </div>
          <button type="button" class="ret-freeze-btn ${freeze.available ? "" : "used"}" id="retFreezeBtn" ${freeze.available ? "" : "disabled"}>
            ${freeze.available ? "🧊 Freeze" : "Used"}
          </button>
        </div>

        <div class="ret-exam-editor" id="retExamEditor" hidden>
          <div class="ret-presets">
            ${EXAM_PRESETS.map((p) => `<button type="button" class="fc-chip" data-preset-label="${p.label}" data-preset-date="${p.date}">${p.label}</button>`).join("")}
          </div>
          <div class="edit-form-grid">
            <div class="edit-field">
              <label for="retTitleInput">Exam Name</label>
              <input type="text" id="retTitleInput" maxlength="40">
            </div>
            <div class="edit-field">
              <label for="retDateInput">Exam Date</label>
              <input type="date" id="retDateInput">
            </div>
          </div>
          <div class="sf-row" style="margin-top:8px">
            <button type="button" class="primary-save-btn sf-inline-btn" id="retSaveExamBtn">Save Target</button>
            <button type="button" class="sound-pill-mini" id="retCancelExamBtn">Cancel</button>
          </div>
        </div>
      </div>

      <div class="ret-card ret-quests-card">
        <div class="ret-card-head">
          <div>
            <p class="eyebrow">DAILY QUESTS</p>
            <h3>Today's Goals <span class="ret-quest-pill">${doneQuests}/${quests.length}</span></h3>
          </div>
        </div>
        <div class="ret-quest-list" id="retQuestList"></div>
      </div>
    </div>
  `;

  const titleEl = document.getElementById("retExamTitle");
  if (titleEl) titleEl.textContent = cd.passed ? `🎯 ${d.examTitle} (Today!)` : `⏳ ${d.examTitle}`;
  const ti = document.getElementById("retTitleInput");
  const di = document.getElementById("retDateInput");
  if (ti) ti.value = d.examTitle;
  if (di) di.value = d.examDate;

  document.getElementById("retEditExamBtn")?.addEventListener("click", () => {
    const ed = document.getElementById("retExamEditor");
    if (ed) ed.hidden = !ed.hidden;
  });
  document.getElementById("retCancelExamBtn")?.addEventListener("click", () => {
    const ed = document.getElementById("retExamEditor");
    if (ed) ed.hidden = true;
  });
  mount.querySelectorAll("[data-preset-date]").forEach((b) => {
    b.addEventListener("click", () => {
      if (ti) ti.value = b.dataset.presetLabel;
      if (di) di.value = b.dataset.presetDate;
    });
  });
  document.getElementById("retSaveExamBtn")?.addEventListener("click", () => {
    const nextTitle = (ti?.value || "").trim().slice(0, 40) || "Target Exam";
    const nextDate = di?.value || d.examDate;
    saveData({ examTitle: nextTitle, examDate: nextDate });
    window.sfToast?.("Target exam updated!", "success", `${nextTitle}`);
  });
  document.getElementById("retFreezeBtn")?.addEventListener("click", activateStreakFreeze);

  const qList = document.getElementById("retQuestList");
  qList?.replaceChildren(
    ...quests.map((q) => {
      const pct = Math.min(100, Math.round((q.current / q.target) * 100));
      const row = el("div", { className: `ret-quest-row${q.done ? " done" : ""}` });
      const left = el("div", { className: "ret-q-left" });
      left.innerHTML = `<span class="ret-q-icon">${q.icon}</span>`;
      const meta = el("div", { className: "ret-q-meta" });
      meta.append(
        el("strong", { textContent: q.title }),
        el("small", { textContent: `${q.current}/${q.target} · ${q.reward}` })
      );
      const track = el("div", { className: "ret-q-track" });
      const fill = el("div");
      fill.style.width = `${pct}%`;
      track.append(fill);
      meta.append(track);
      left.append(meta);

      const btn = el("button", {
        type: "button",
        className: `ret-q-btn${q.claimed ? " claimed" : q.done ? " ready" : ""}`,
        textContent: q.claimed ? "✓ Done" : q.done ? "Claim 🎉" : `${pct}%`,
        disabled: !q.done || q.claimed
      });
      if (q.done && !q.claimed) {
        btn.onclick = () => {
          const today = dateKey(new Date());
          const cur = getData();
          const prev = Array.isArray(cur.claimedQuests[today]) ? cur.claimedQuests[today] : [];
          saveData({
            claimedQuests: { [today]: [...new Set([...prev, q.id])] }
          });
          window.sfToast?.(`🎉 Quest Complete: ${q.reward}!`, "success", q.title);
        };
      }
      row.append(left, btn);
      return row;
    })
  );
}

/* =================================
   GITHUB-STYLE 20-WEEK STUDY HEATMAP
================================= */
function renderHeatmap() {
  const host = document.getElementById("studyHeatmap");
  const summary = document.getElementById("heatmapSummaryText");
  const freezeHint = document.getElementById("streakFreezeHint");
  if (!host) return;

  const daily = window.sfApp?.getDailyCompletions?.() || {};
  const compDays = new Set(window.sfApp?.getCompletedDays?.() || []);
  const tasks = window.sfApp?.getTasksSnapshot?.() || [];
  const counts = new Map();

  Object.entries(daily).forEach(([k, v]) => counts.set(k, Math.max(counts.get(k) || 0, Number(v || 0))));
  compDays.forEach((k) => { if (!counts.has(k)) counts.set(k, 1); });
  tasks.forEach((t) => {
    if (!t.done || !t.completedAt) return;
    const d = new Date(t.completedAt);
    if (Number.isNaN(d.getTime())) return;
    const k = dateKey(d);
    counts.set(k, (counts.get(k) || 0) + 1);
  });

  const dData = getData();
  const frozenSet = new Set(dData.frozenDays || []);

  const WEEKS = 20;
  const end = new Date();
  end.setHours(0, 0, 0, 0);
  const start = new Date(end);
  start.setDate(end.getDate() - (WEEKS * 7 - 1));
  // Align start to Sunday
  start.setDate(start.getDate() - start.getDay());

  const grid = el("div", { className: "hm-grid" });
  let activeDays = 0;
  let totalDone = 0;

  const cursor = new Date(start);
  while (cursor <= end) {
    const col = el("div", { className: "hm-col" });
    for (let dow = 0; dow < 7; dow++) {
      const k = dateKey(cursor);
      const isFuture = cursor > end;
      const c = isFuture ? 0 : (counts.get(k) || 0);
      const isFrozen = !isFuture && frozenSet.has(k) && c === 0;
      if (c > 0) { activeDays++; totalDone += c; }
      const lvl = isFuture ? "future" : isFrozen ? "frozen" : c === 0 ? "0" : c <= 1 ? "1" : c <= 3 ? "2" : c <= 5 ? "3" : "4";
      const cell = el("span", { className: `hm-cell lvl-${lvl}` });
      const label = cursor.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
      cell.title = isFuture ? "" : isFrozen ? `${label}: 🧊 Streak Frozen` : `${label}: ${c} task${c === 1 ? "" : "s"} done`;
      col.append(cell);
      cursor.setDate(cursor.getDate() + 1);
    }
    grid.append(col);
  }

  const legend = el("div", { className: "hm-legend" });
  legend.innerHTML = `<span>Less</span><span class="hm-cell lvl-0"></span><span class="hm-cell lvl-1"></span><span class="hm-cell lvl-2"></span><span class="hm-cell lvl-3"></span><span class="hm-cell lvl-4"></span><span>More</span><span class="hm-cell lvl-frozen" style="margin-left:8px"></span><span>Frozen</span>`;

  host.replaceChildren(grid, legend);
  if (summary) summary.textContent = `${activeDays} active day${activeDays === 1 ? "" : "s"} · ${totalDone} completed task${totalDone === 1 ? "" : "s"} in the last 20 weeks.`;
  if (freezeHint) {
    const fr = canUseStreakFreeze();
    freezeHint.textContent = fr.available
      ? "🧊 You have 1 free Streak Freeze available on the Dashboard!"
      : "Keep completing tasks daily! Your next Streak Freeze unlocks Monday.";
  }
}

renderRetentionDashboard();
renderHeatmap();
setInterval(() => {
  if (!document.getElementById("dashboardPage")?.hidden) renderRetentionDashboard();
}, 60000);

window.addEventListener("sf:stats-updated", () => {
  renderRetentionDashboard();
  renderHeatmap();
});
window.addEventListener("sf:cloud-hydrated", () => {
  renderRetentionDashboard();
  renderHeatmap();
});
window.addEventListener("sf:page-change", (e) => {
  if (e.detail?.page === "analytics") renderHeatmap();
  if (e.detail?.page === "dashboard") renderRetentionDashboard();
});

window.sfRetention = {
  refresh: () => { renderRetentionDashboard(); renderHeatmap(); }
};
