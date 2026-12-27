// StudyFlow Personalized Mentor Bot + AI Study Plan & Datesheet Generator (#guide page)
// Supports photos, PDFs, documents & voice messages, rich formatted replies (bold/italic/stacked fractions),
// and pictorial PNG + printable HTML/PDF/Markdown exports.

import { renderRichText } from "./formatter.js?v=1";
import {
  generateFallbackPlan,
  tryParseAIPlan,
  renderPlanPosterCanvas,
  downloadPlanPNG,
  downloadPlanDocument
} from "./plannerbot.js?v=1";

const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);

let guideTab = "mentor"; // "mentor" | "planner"
let mentorAtts = [];
let plannerAtts = [];
let currentPlan = null;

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
    weakCards: Number(fc.weakCount || 0)
  };
}

function getOfflineGuidance(topic, hours = 4) {
  const ctx = buildStudentContext();
  if (topic === "timetable") {
    const deep = Math.max(1, Math.round(hours * 0.45));
    const practice = Math.max(1, Math.round(hours * 0.35));
    const rev = Math.max(0.5, Number((hours - deep - practice).toFixed(1)));
    return `### ${hours}-Hour ${ctx.examTag} Plan (Class ${ctx.classLevel} · ${ctx.stream})\n- **Deep Concept (${deep}h):** Hardest chapter — NCERT + worked examples.\n- **Practice / PYQs (${practice}h):** Timed questions without peeking at solutions.\n- **Active Recall (${rev}h):** Clear **${ctx.dueCards || "10–15"}** due flashcards & formula sheet.\n${ctx.pendingTasks > 0 ? `\n*Tip:* You have **${ctx.pendingTasks}** pending planner task(s) — finish your top priority first!` : ""}`;
  }
  if (topic === "backlog") {
    return `### Backlog Recovery Blueprint (${ctx.examTag})\n1. **Prioritize high-weightage chapters** first — skip low-yield extras for now.\n2. Use the **60 / 40 split:** 60% current syllabus + 40% backlog daily.\n3. Run **25-minute Focus Room sprints** — one summary + 10 PYQs per sitting.`;
  }
  if (topic === "priority") {
    const picks = ctx.examTag.includes("NEET")
      ? "Human Physiology, Genetics, Biotechnology, Chemical Bonding, Thermodynamics, Electrostatics, Optics, Modern Physics."
      : ctx.examTag.includes("JEE")
        ? "Modern Physics, Electrostatics, Thermodynamics, Chemical Bonding, GOC, Matrices, Calculus, Coordinate Geometry."
        : ctx.stream === "Commerce"
          ? "Partnership & Company Accounts, Cash Flow, Macroeconomics, Marketing, Statistics."
          : ctx.stream === "Humanities"
            ? "Indian Constitution, Nationalism, Human Geography, Social Psychology."
            : "Core NCERT chapters, 5-year board PYQs, and crisp English writing formats.";
    return `### High-Yield Chapters (${ctx.examTag})\n**Focus here first:** ${picks}\n\nPick **2 weak chapters** this week and lock formulas in **Revise & Sheets**.`;
  }
  return `### Daily Check-In\n- **${ctx.completedTasks}** tasks completed · **${ctx.streak}d** streak · **${ctx.focusSessions}** focus sessions\n- ${ctx.pendingTasks > 0 ? `First win: finish 1 of your **${ctx.pendingTasks}** pending tasks.` : "Your planner is clear — add tomorrow's targets!"}\n- ${ctx.dueCards > 0 ? `Recall boost: **${ctx.dueCards}** flashcards waiting in *Revise & Sheets*.` : "Keep testing yourself with formula sheets & quick quiz!"}`;
}

function mountGuidePage() {
  const page = document.getElementById("guide");
  if (!page) return;
  const todayIso = new Date().toISOString().slice(0, 10);
  page.innerHTML = `
    <div class="section-header">
      <div>
        <p class="eyebrow">PERSONAL AI COACH • PLANS & DATESHEETS</p>
        <h1>Study Guide & Plans</h1>
        <p>Chat with your mentor using text, photos, PDFs, or voice notes — or generate pictorial & printable study plans and datesheets.</p>
      </div>
      <button type="button" class="sound-pill-mini" id="gdRefreshBtn">↻ Refresh</button>
    </div>

    <div class="gd-summary-grid" id="gdSummary"></div>

    <div class="sf-row sf-filter-row" id="gdTabs">
      <button type="button" class="sound-pill active" data-gd-tab="mentor">🧭 Mentor Chat</button>
      <button type="button" class="sound-pill" data-gd-tab="planner">🗓 Plan & Datesheet AI</button>
    </div>

    <div id="gdPaneMentor">
      <div class="sf-card">
        <h3>Recommended Next Steps</h3>
        <div id="gdActionList" class="gd-actions"></div>
      </div>

      <div class="sf-card">
        <div class="fr-chat-head">
          <h3>Ask Your Mentor</h3>
          <label class="gd-hours-wrap">Hrs/day: <input type="number" id="gdHoursInput" min="1" max="14" value="4"></label>
        </div>
        <div class="sf-row sf-filter-row" id="gdQuickPrompts">
          <button type="button" class="sound-pill" data-gd="timetable">🗓 Today's Timetable</button>
          <button type="button" class="sound-pill" data-gd="backlog">🛠 Clear Backlog</button>
          <button type="button" class="sound-pill" data-gd="priority">🎯 High-Yield Chapters</button>
          <button type="button" class="sound-pill" data-gd="motivate">🔥 Honest Pep Talk</button>
        </div>
        <div id="gdChatLog" class="gd-chat-log"></div>
        <div id="gdAttChips" class="ai-att-strip" hidden></div>
        <input type="file" id="gdFileInput" multiple hidden accept="image/*,application/pdf,.txt,.md,.csv,.json,.py,.js,.html,audio/*">
        <div class="sf-row fr-send-row ai-compose-row">
          <button type="button" class="ai-tool-btn" id="gdAttachBtn" title="Attach photo or document">📎</button>
          <button type="button" class="ai-tool-btn" id="gdMicBtn" title="Record voice message">🎤</button>
          <input type="text" id="gdInput" placeholder="Ask mentor, upload syllabus photo/PDF, or speak..." autocomplete="off">
          <button type="button" class="primary-save-btn sf-inline-btn" id="gdSendBtn">Ask</button>
        </div>
      </div>
    </div>

    <div id="gdPanePlanner" hidden>
      <div class="sf-card">
        <h3>Generate Study Plan or Exam Datesheet</h3>
        <div class="sf-row sf-filter-row" id="pbModeBtns">
          <button type="button" class="sound-pill active" data-pb-mode="plan">🗓 Study Plan</button>
          <button type="button" class="sound-pill" data-pb-mode="datesheet">📅 Exam Datesheet</button>
        </div>

        <div class="edit-form-grid">
          <div class="edit-field">
            <label for="pbTitle">Plan / Exam Title</label>
            <input type="text" id="pbTitle" placeholder="e.g. NEET 14-Day Sprint or Half-Yearly Datesheet">
          </div>
          <div class="edit-field">
            <label for="pbStart">Start Date</label>
            <input type="date" id="pbStart" value="${todayIso}">
          </div>
          <div class="edit-field">
            <label for="pbDays">Duration (Days)</label>
            <input type="number" id="pbDays" min="1" max="30" value="7">
          </div>
          <div class="edit-field">
            <label for="pbHours">Study Hours / Day</label>
            <input type="number" id="pbHours" min="1" max="14" value="4">
          </div>
        </div>

        <div class="edit-field" style="margin-top:10px">
          <label for="pbSubjects">Subjects / Chapters (comma or new line — or upload a photo/PDF/voice note below!)</label>
          <textarea id="pbSubjects" rows="3" placeholder="Physics: Electrostatics, Optics&#10;Chemistry: Solutions, Electrochemistry&#10;Biology: Genetics, Biotech"></textarea>
        </div>

        <div id="pbAttChips" class="ai-att-strip" hidden></div>
        <input type="file" id="pbFileInput" multiple hidden accept="image/*,application/pdf,.txt,.md,.csv,.json,audio/*">

        <div class="sf-row" style="margin-top:12px">
          <button type="button" class="sound-pill-mini" id="pbAttachBtn">📎 Upload Photo / PDF / Doc</button>
          <button type="button" class="sound-pill-mini" id="pbMicBtn">🎤 Speak Subjects</button>
          <button type="button" class="primary-save-btn sf-inline-btn" id="pbGenerateBtn">✦ Generate Plan & Visual</button>
          <span id="pbStatus" class="sf-muted"></span>
        </div>
      </div>

      <div class="sf-card" id="pbOutputCard" hidden>
        <div class="fr-chat-head">
          <div>
            <p class="eyebrow" id="pbOutMeta">GENERATED SCHEDULE</p>
            <h3 id="pbOutTitle">Study Plan</h3>
          </div>
          <div class="sf-row" style="margin-top:0">
            <button type="button" class="sound-pill-mini" id="pbDlPngBtn">🖼 Download Image (PNG)</button>
            <button type="button" class="sound-pill-mini" id="pbDlPrintBtn">🖨 Print / PDF</button>
            <button type="button" class="sound-pill-mini" id="pbDlDocBtn">📄 Download HTML</button>
            <button type="button" class="sound-pill-mini" id="pbDlMdBtn">📝 Markdown</button>
            <button type="button" class="primary-save-btn sf-inline-btn" id="pbAddPlannerBtn">+ Add to Planner</button>
          </div>
        </div>

        <div class="sf-table-wrap" id="pbTableWrap"></div>

        <div class="pb-poster-wrap">
          <p class="eyebrow" style="margin:16px 0 8px">PICTORIAL POSTER PREVIEW</p>
          <div id="pbPosterHost" class="pb-poster-host"></div>
        </div>
      </div>
    </div>
  `;

  // Tab switch
  page.querySelectorAll("[data-gd-tab]").forEach((b) => {
    b.addEventListener("click", () => {
      guideTab = b.dataset.gdTab;
      page.querySelectorAll("[data-gd-tab]").forEach((x) => x.classList.toggle("active", x.dataset.gdTab === guideTab));
      document.getElementById("gdPaneMentor").hidden = guideTab !== "mentor";
      document.getElementById("gdPanePlanner").hidden = guideTab !== "planner";
    });
  });

  // Mentor chat wiring
  const addBubble = (raw, cls = "") => {
    const b = el("div", { className: `ai-bubble${cls ? " user" : ""}` });
    if (cls) b.textContent = raw;
    else renderRichText(b, raw);
    const log = document.getElementById("gdChatLog");
    log?.append(b);
    if (log) log.scrollTop = log.scrollHeight;
    return b;
  };
  addBubble(getOfflineGuidance("checkin"));

  const syncMentorChips = () => {
    window.sfAI?.renderAttachmentChips(document.getElementById("gdAttChips"), mentorAtts, (i) => {
      mentorAtts.splice(i, 1);
      syncMentorChips();
    });
  };
  document.getElementById("gdAttachBtn")?.addEventListener("click", () => document.getElementById("gdFileInput")?.click());
  document.getElementById("gdFileInput")?.addEventListener("change", async (e) => {
    const added = await window.sfAI?.processFiles(e.target.files);
    if (added?.length) mentorAtts = [...mentorAtts, ...added].slice(0, 4);
    e.target.value = "";
    syncMentorChips();
  });
  setTimeout(() => {
    window.sfAI?.createVoiceRecorder(document.getElementById("gdMicBtn"), (att) => {
      mentorAtts = [...mentorAtts, att].slice(0, 4);
      syncMentorChips();
    });
    window.sfAI?.createVoiceRecorder(document.getElementById("pbMicBtn"), (att) => {
      plannerAtts = [...plannerAtts, att].slice(0, 4);
      syncPlannerChips();
    });
  }, 50);

  const askMentor = async (promptText, fallbackTopic = "checkin") => {
    const ctx = buildStudentContext();
    const hours = Math.max(1, Math.min(14, Number(document.getElementById("gdHoursInput")?.value || 4)));
    const atts = [...mentorAtts];
    mentorAtts = [];
    syncMentorChips();

    const userEl = addBubble(promptText || "(Attached file / voice note)", "mine");
    if (atts.length) {
      const tag = el("div", { className: "sf-muted", style: "font-size:11px;margin-top:4px", textContent: `📎 ${atts.map((a) => a.name).join(", ")}` });
      userEl.append(tag);
    }
    const reply = addBubble("Thinking...");
    const sysPrompt =
      `You are StudyFlow's personal student mentor & guidance coach. Format clearly with **bold**, *italic*, clean lists, and \\frac{num}{den} when writing formulas.\n` +
      `Student context: Class ${ctx.classLevel}, Stream ${ctx.stream}, Board ${ctx.board}, Target ${ctx.examTag}, Study hrs/day: ${hours}.\n` +
      `Progress: ${ctx.completedTasks} done, ${ctx.pendingTasks} pending, ${ctx.streak}d streak, ${ctx.focusSessions} focus sessions, ${ctx.dueCards} due cards, ${ctx.weakCards} weak cards.`;

    if (!window.sfAI?.ask) {
      renderRichText(reply, getOfflineGuidance(fallbackTopic, hours));
      return;
    }
    try {
      const out = await window.sfAI.ask({
        text: promptText,
        attachments: atts,
        systemInstruction: sysPrompt,
        historyKey: "guide",
        maxOutputTokens: 1024,
        onChunk: (partial) => {
          renderRichText(reply, partial);
          const log = document.getElementById("gdChatLog");
          if (log) log.scrollTop = log.scrollHeight;
        }
      });
      if (/busy right now|AI error/i.test(out)) {
        renderRichText(reply, getOfflineGuidance(fallbackTopic, hours) + "\n\n*(Built-in guide used while AI is busy.)*");
      } else {
        renderRichText(reply, out);
      }
    } catch {
      renderRichText(reply, getOfflineGuidance(fallbackTopic, hours));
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

  const submitMentor = () => {
    const inp = document.getElementById("gdInput");
    const val = inp?.value.trim() || "";
    if (!val && !mentorAtts.length) return;
    if (inp) inp.value = "";
    askMentor(val, "checkin");
  };
  document.getElementById("gdSendBtn")?.addEventListener("click", submitMentor);
  document.getElementById("gdInput")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); submitMentor(); }
  });

  // Planner & Datesheet Generator wiring
  let pbMode = "plan";
  const syncPlannerChips = () => {
    window.sfAI?.renderAttachmentChips(document.getElementById("pbAttChips"), plannerAtts, (i) => {
      plannerAtts.splice(i, 1);
      syncPlannerChips();
    });
  };
  page.querySelectorAll("[data-pb-mode]").forEach((b) => {
    b.addEventListener("click", () => {
      pbMode = b.dataset.pbMode;
      page.querySelectorAll("[data-pb-mode]").forEach((x) => x.classList.toggle("active", x.dataset.pbMode === pbMode));
    });
  });
  document.getElementById("pbAttachBtn")?.addEventListener("click", () => document.getElementById("pbFileInput")?.click());
  document.getElementById("pbFileInput")?.addEventListener("change", async (e) => {
    const added = await window.sfAI?.processFiles(e.target.files);
    if (added?.length) plannerAtts = [...plannerAtts, ...added].slice(0, 4);
    e.target.value = "";
    syncPlannerChips();
  });

  const renderPlanOutput = (plan) => {
    currentPlan = plan;
    document.getElementById("pbOutputCard").hidden = false;
    document.getElementById("pbOutMeta").textContent = plan.mode === "datesheet" ? "EXAM DATESHEET • READY TO EXPORT" : "STUDY PLAN • READY TO EXPORT";
    document.getElementById("pbOutTitle").textContent = plan.title;

    const tbl = el("table", { className: "sf-md-table" });
    const thead = el("thead");
    const htr = el("tr");
    ["Date", "Day", "Subject", "Slot", "Focus / Chapters", "Hrs"].forEach((h) => htr.append(el("th", { textContent: h })));
    thead.append(htr);
    const tbody = el("tbody");
    plan.entries.forEach((e) => {
      const tr = el("tr");
      tr.append(
        el("td", { textContent: e.date }),
        el("td", { textContent: e.day }),
        el("td", { textContent: e.subject }),
        el("td", { textContent: e.slot }),
        el("td", { textContent: e.focus + (e.tip ? ` — ${e.tip}` : "") }),
        el("td", { textContent: `${e.hours}h` })
      );
      tbody.append(tr);
    });
    tbl.append(thead, tbody);
    document.getElementById("pbTableWrap").replaceChildren(tbl);

    const posterCanvas = renderPlanPosterCanvas(plan);
    posterCanvas.className = "pb-poster-canvas";
    document.getElementById("pbPosterHost").replaceChildren(posterCanvas);
  };

  document.getElementById("pbGenerateBtn")?.addEventListener("click", async () => {
    const st = document.getElementById("pbStatus");
    const btn = document.getElementById("pbGenerateBtn");
    const meta = {
      mode: pbMode,
      title: document.getElementById("pbTitle")?.value.trim() || (pbMode === "datesheet" ? "Exam Datesheet" : "Study Plan"),
      subjectsText: document.getElementById("pbSubjects")?.value.trim() || "",
      startDate: document.getElementById("pbStart")?.value || todayIso,
      days: Number(document.getElementById("pbDays")?.value || 7),
      hoursPerDay: Number(document.getElementById("pbHours")?.value || 4)
    };
    const atts = [...plannerAtts];
    btn.disabled = true;
    st.textContent = "Generating structured schedule...";

    const ctx = buildStudentContext();
    let plan = null;
    if (window.sfAI?.ask) {
      const prompt =
        `Create a realistic ${meta.mode === "datesheet" ? "exam datesheet" : "daily study plan"} starting ${meta.startDate} for ${meta.days} days (${meta.hoursPerDay} hrs/day). ` +
        `Title: "${meta.title}". Student: Class ${ctx.classLevel} ${ctx.stream} (${ctx.board}, ${ctx.examTag}). ` +
        `Subjects/Topics: ${meta.subjectsText || "Infer from attached image/PDF/voice or use standard subjects."}\n` +
        `Respond with ONLY a JSON code block in this exact schema:\n` +
        "```json\n" +
        `{"mode":"${meta.mode}","title":"...","subtitle":"...","entries":[{"date":"YYYY-MM-DD","day":"Day 1","subject":"...","slot":"Morning/Evening/Exam Time","focus":"...","hours":2,"tip":"..."}]}\n` +
        "```";
      try {
        const raw = await window.sfAI.ask({
          text: prompt,
          attachments: atts,
          useHistory: false,
          maxOutputTokens: 1800,
          historyKey: "planner",
          systemInstruction: "You are a precise academic scheduler. Output valid JSON inside ```json ... ``` following the exact requested schema. Never include extra prose."
        });
        plan = tryParseAIPlan(raw, meta);
      } catch {}
    }

    if (!plan) {
      plan = generateFallbackPlan(meta);
      st.textContent = "Generated with built-in scheduler ✓";
    } else {
      st.textContent = "Generated with StudyFlow AI ✓";
    }
    btn.disabled = false;
    renderPlanOutput(plan);
    document.getElementById("pbOutputCard")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  document.getElementById("pbDlPngBtn")?.addEventListener("click", () => currentPlan && downloadPlanPNG(currentPlan));
  document.getElementById("pbDlPrintBtn")?.addEventListener("click", () => currentPlan && downloadPlanDocument(currentPlan, "print"));
  document.getElementById("pbDlDocBtn")?.addEventListener("click", () => currentPlan && downloadPlanDocument(currentPlan, "html"));
  document.getElementById("pbDlMdBtn")?.addEventListener("click", () => currentPlan && downloadPlanDocument(currentPlan, "md"));
  document.getElementById("pbAddPlannerBtn")?.addEventListener("click", () => {
    if (!currentPlan?.entries?.length) return;
    const count = window.sfApp?.addTasksBatch?.(
      currentPlan.entries.map((e) => ({
        name: `${currentPlan.mode === "datesheet" ? "Exam: " : ""}${e.focus}`,
        subject: e.subject,
        dueDate: e.date,
        priority: currentPlan.mode === "datesheet" ? "high" : "medium"
      }))
    );
    document.getElementById("pbStatus").textContent = count ? `Added ${count} tasks to Planner & Calendar ✓` : "Done!";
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
  if (ctx.pendingTasks > 0) tips.push({ icon: "▦", text: `Clear ${ctx.pendingTasks} pending task${ctx.pendingTasks === 1 ? "" : "s"} in Planner.`, go: "planner", cta: "Open Planner" });
  if (ctx.dueCards > 0) tips.push({ icon: "🔁", text: `${ctx.dueCards} flashcards due for revision!`, go: "revise", cta: "Revise Now" });
  if (ctx.weakCards > 0) tips.push({ icon: "⭐", text: `Review ${ctx.weakCards} saved / weak cards.`, go: "revise", cta: "Open Queue" });
  if (ctx.focusSessions === 0) tips.push({ icon: "◷", text: "Kick off a 25-min deep focus sprint.", go: "focus", cta: "Start Focus" });
  tips.push({ icon: "🏆", text: `${ctx.weeklyScore} XP this week — check your rank!`, go: "leaderboard", cta: "Leaderboard" });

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
