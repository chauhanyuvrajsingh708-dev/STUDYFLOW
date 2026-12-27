// Personalized StudyFlow Guidance / Mentor Bot (#guide page)

const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);

function buildStudentContext() {
  const s = window.sfApp?.getStats?.() || {};
  const fc = window.sfFlashcards?.getSummary?.() || {};
  const pending = Math.max(0, Number(s.totalTasks || 0) - Number(s.completedTasks || 0));
  const examTag = s.includeNeet && s.includeJee ? "JEE & NEET"
    : s.includeNeet ? "NEET UG"
    : s.includeJee ? "JEE Main & Advanced"
    : "Board Exams";
  return {
    classLevel: s.classLevel || "11",
    stream: s.stream || "PCM",
    board: s.board || "CBSE",
    examTag,
    goal: s.goal || examTag,
    completedTasks: Number(s.completedTasks || 0),
    pendingTasks: pending,
    streak: Number(s.streak || 0),
    focusSessions: Number(s.focusSessions || 0),
    weeklyScore: Number(s.weeklyScore || 0),
    dueCards: Number(fc.dueCount || 0),
    weakCards: Number(fc.weakCount || 0),
    masteredCards: Number(fc.mastered || 0),
    totalCards: Number(fc.totalCards || 0)
  };
}

function getOfflineGuidance(topic, hours = 4) {
  const ctx = buildStudentContext();
  const lines = [];
  if (topic === "timetable") {
    const deep = Math.max(1, Math.round(hours * 0.45));
    const practice = Math.max(1, Math.round(hours * 0.35));
    const rev = Math.max(0.5, Number((hours - deep - practice).toFixed(1)));
    lines.push(`Here is a personalized ${hours}-hour ${ctx.examTag} plan for Class ${ctx.classLevel} (${ctx.stream}):`);
    lines.push(`1. Deep Concept Block (${deep}h): Pick your hardest chapter — read NCERT/notes & solve examples.`);
    lines.push(`2. Practice / PYQ Block (${practice}h): Solve timed questions without peeking at solutions.`);
    lines.push(`3. Active Recall (${rev}h): Clear ${ctx.dueCards || "10–15"} flashcards & review mistakes.`);
    if (ctx.pendingTasks > 0) lines.push(`Tip: You have ${ctx.pendingTasks} pending planner task(s) — knock out the top priority one first!`);
  } else if (topic === "backlog") {
    lines.push(`Backlog Recovery Blueprint (${ctx.examTag}):`);
    lines.push(`1. Freeze panic — list only high-weightage chapters first (skip low-yield details for now).`);
    lines.push(`2. Split your day 60% current classes + 40% backlog (so you never fall further behind).`);
    lines.push(`3. Use 25-min Focus Room sprints to clear one topic summary + 10 PYQs per sitting.`);
  } else if (topic === "priority") {
    const picks =
      ctx.examTag.includes("NEET") ? "Human Physiology, Genetics, Biotechnology, Chemical Bonding, Thermodynamics, Electrostatics, Optics."
      : ctx.examTag.includes("JEE") ? "Modern Physics, Electrostatics, Thermodynamics, Chemical Bonding, GOC, Matrices, Calculus, Coordinate Geometry."
      : ctx.stream === "Commerce" ? "Partnership/Company Accounts, Cash Flow, Macroeconomics, Marketing, Statistics."
      : ctx.stream === "Humanities" ? "Indian Constitution, Nationalism & Freedom Movement, Human Geography, Social Psychology."
      : "Core NCERT chapters, previous 5-year board questions, and presentation/format practice for English.";
    lines.push(`High-Yield Priority Focus for Class ${ctx.classLevel} ${ctx.stream} (${ctx.examTag}):`);
    lines.push(picks);
    lines.push(`Start with 2 weak topics this week and lock them with flashcards.`);
  } else {
    lines.push(`Quick check-in: ${ctx.completedTasks} tasks done · ${ctx.streak}d streak · ${ctx.focusSessions} focus sessions.`);
    if (ctx.pendingTasks > 0) lines.push(`• First win today: finish 1 of your ${ctx.pendingTasks} pending tasks.`);
    if (ctx.dueCards > 0) lines.push(`• Recall boost: review ${ctx.dueCards} due flashcards in Revise & Cards.`);
    if (ctx.streak === 0) lines.push(`• Start a 1-day streak today with one 25-min Focus session!`);
    else lines.push(`• Keep your ${ctx.streak}-day streak alive — consistency beats cramming!`);
  }
  return lines.join("\n");
}

function mountGuidePage() {
  const page = document.getElementById("guide");
  if (!page) return;
  page.innerHTML = `
    <div class="section-header">
      <div>
        <p class="eyebrow">PERSONAL MENTOR</p>
        <h1>🧭 Study Guide Bot</h1>
        <p>Smart guidance built around your actual class, stream, streak, pending tasks, and revision queue.</p>
      </div>
      <button type="button" class="sound-pill-mini" id="gdRefreshBtn">↻ Refresh Plan</button>
    </div>

    <div class="gd-summary-grid" id="gdSummary"></div>

    <div class="sf-card">
      <h3>Your Personalized Next Steps</h3>
      <div id="gdActionList" class="gd-actions"></div>
    </div>

    <div class="sf-card">
      <div class="fr-chat-head">
        <h3>Ask Your Mentor</h3>
        <label class="gd-hours-wrap">Study hrs/day: <input type="number" id="gdHoursInput" min="1" max="14" value="4"></label>
      </div>
      <div class="sf-row sf-filter-row" id="gdQuickPrompts">
        <button type="button" class="sound-pill" data-gd="timetable">🗓 Build Today's Timetable</button>
        <button type="button" class="sound-pill" data-gd="backlog">🛠 Clear My Backlog</button>
        <button type="button" class="sound-pill" data-gd="priority">🎯 High-Weightage Chapters</button>
        <button type="button" class="sound-pill" data-gd="motivate">🔥 Honest Pep Talk</button>
      </div>
      <div id="gdChatLog" class="gd-chat-log"></div>
      <div class="sf-row fr-send-row">
        <input type="text" id="gdInput" placeholder="Ask your mentor (e.g. How do I score 95% in Boards?)..." autocomplete="off">
        <button type="button" class="primary-save-btn sf-inline-btn" id="gdSendBtn">Ask Guide</button>
      </div>
    </div>
  `;

  const addMsg = (text, cls = "") => {
    const p = el("p", { className: cls ? `fr-msg ${cls}` : "fr-msg", textContent: text });
    document.getElementById("gdChatLog")?.append(p);
    const log = document.getElementById("gdChatLog");
    if (log) log.scrollTop = log.scrollHeight;
    return p;
  };
  addMsg(getOfflineGuidance("checkin"));

  const askMentor = async (promptText, fallbackTopic = "checkin") => {
    const ctx = buildStudentContext();
    const hours = Math.max(1, Math.min(14, Number(document.getElementById("gdHoursInput")?.value || 4)));
    addMsg(promptText, "mine");
    const reply = addMsg("Thinking like your mentor...");
    const fullPrompt =
      `You are StudyFlow's personal student mentor & guidance coach. Give a sharp, practical, encouraging plan in plain text (no markdown stars or LaTeX).\n` +
      `Student profile: Class ${ctx.classLevel}, Stream ${ctx.stream}, Board ${ctx.board}, Target ${ctx.examTag}, Study hours/day: ${hours}.\n` +
      `Current progress: ${ctx.completedTasks} tasks completed, ${ctx.pendingTasks} pending, ${ctx.streak}-day streak, ${ctx.focusSessions} focus sessions, ${ctx.dueCards} flashcards due, ${ctx.weakCards} weak cards.\n` +
      `Question: ${promptText}`;

    if (typeof window.askAI !== "function") {
      reply.textContent = getOfflineGuidance(fallbackTopic, hours);
      return;
    }
    try {
      const out = await window.askAI(fullPrompt, (partial) => {
        reply.textContent = String(partial || "").replace(/\*\*/g, "");
        const log = document.getElementById("gdChatLog");
        if (log) log.scrollTop = log.scrollHeight;
      });
      reply.textContent = /busy right now|AI error/i.test(out)
        ? getOfflineGuidance(fallbackTopic, hours) + "\n\n(Built-in guide used while AI is busy.)"
        : String(out || "").replace(/\*\*/g, "");
    } catch {
      reply.textContent = getOfflineGuidance(fallbackTopic, hours);
    }
  };

  document.querySelectorAll("#gdQuickPrompts [data-gd]").forEach((b) => {
    b.addEventListener("click", () => {
      const t = b.dataset.gd;
      const hrs = Number(document.getElementById("gdHoursInput")?.value || 4);
      const qMap = {
        timetable: `Make me a realistic ${hrs}-hour study timetable for today.`,
        backlog: "Give me a step-by-step plan to clear my study backlog without stress.",
        priority: "Which high-weightage chapters should I prioritize right now?",
        motivate: "Give me a short, honest mentor pep talk based on my current stats."
      };
      askMentor(qMap[t], t);
    });
  });

  const submitCustom = () => {
    const inp = document.getElementById("gdInput");
    const val = inp?.value.trim();
    if (!val) return;
    inp.value = "";
    askMentor(val, "checkin");
  };
  document.getElementById("gdSendBtn")?.addEventListener("click", submitCustom);
  document.getElementById("gdInput")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); submitCustom(); }
  });
  document.getElementById("gdRefreshBtn")?.addEventListener("click", renderGuideSummary);

  renderGuideSummary();
}

function renderGuideSummary() {
  const sum = document.getElementById("gdSummary");
  const list = document.getElementById("gdActionList");
  if (!sum || !list) return;
  const ctx = buildStudentContext();

  sum.replaceChildren(
    makeStat(`Class ${ctx.classLevel}`, ctx.stream),
    makeStat(ctx.examTag, ctx.board),
    makeStat(`${ctx.pendingTasks}`, "Pending Tasks"),
    makeStat(`${ctx.dueCards}`, "Flashcards Due"),
    makeStat(`${ctx.streak}d`, "Study Streak")
  );

  const tips = [];
  if (ctx.pendingTasks > 0) tips.push({ icon: "▦", text: `Clear ${ctx.pendingTasks} pending task${ctx.pendingTasks === 1 ? "" : "s"} in Today's Planner.`, go: "planner", cta: "Open Planner" });
  if (ctx.dueCards > 0) tips.push({ icon: "🔁", text: `${ctx.dueCards} flashcards are due for spaced-repetition revision!`, go: "revise", cta: "Revise Now" });
  if (ctx.weakCards > 0) tips.push({ icon: "⭐", text: `Strengthen ${ctx.weakCards} bookmarked / weak flashcards.`, go: "revise", cta: "Open Queue" });
  if (ctx.focusSessions === 0) tips.push({ icon: "◷", text: "Kick off your first 25-minute deep focus sprint today.", go: "focus", cta: "Start Focus" });
  tips.push({ icon: "🏆", text: `You have ${ctx.weeklyScore} XP this week — check your rank!`, go: "leaderboard", cta: "Leaderboard" });

  list.replaceChildren(
    ...tips.map((t) => {
      const row = el("div", { className: "fr-user-row" });
      const left = el("div", { className: "fr-user-info" });
      left.append(el("span", { className: "nt-icon", textContent: t.icon }), el("span", { textContent: t.text }));
      const btn = el("button", { type: "button", className: "sound-pill-mini", textContent: t.cta });
      btn.onclick = () => window.sfApp?.navigate(t.go);
      row.append(left, btn);
      return row;
    })
  );
}

function makeStat(val, label) {
  const d = el("div", { className: "sf-card rev-stat" });
  d.append(el("strong", { textContent: val }), el("small", { textContent: label }));
  return d;
}

mountGuidePage();
window.addEventListener("sf:stats-updated", renderGuideSummary);
window.addEventListener("sf:page-change", (e) => {
  if (e.detail?.page === "guide") renderGuideSummary();
});
