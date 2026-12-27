import { PHYSICS_FLASHCARDS } from "./flashcards-physics.js?v=1";
import { CHEMISTRY_FLASHCARDS } from "./flashcards-chemistry.js?v=1";
import { MATHS_FLASHCARDS } from "./flashcards-maths.js?v=1";
import { BIOLOGY_FLASHCARDS } from "./flashcards-biology.js?v=1";
import { ENGLISH_FLASHCARDS } from "./flashcards-english.js?v=2";
import { EXTRA_CARDS_BY_DECK, DEDICATED_NEET_DECKS } from "./flashcards-expansion.js?v=1";
import { FORMULA_SHEETS, REVISION_NOTES, downloadSheetAsHtml } from "./revisionsheets.js?v=1";
import { renderRichText, renderFormula } from "./formatter.js?v=1";

// Merge expansion cards cleanly onto existing decks + add dedicated cross-subject NEET packs
function buildAllDecks() {
  const base = [
    ...PHYSICS_FLASHCARDS,
    ...CHEMISTRY_FLASHCARDS,
    ...MATHS_FLASHCARDS,
    ...BIOLOGY_FLASHCARDS,
    ...ENGLISH_FLASHCARDS
  ].map((d) => ({ ...d, cards: [...d.cards] }));

  for (const patch of EXTRA_CARDS_BY_DECK) {
    const target = base.find(
      (d) =>
        d.subject === patch.subject &&
        d.levelClass === patch.levelClass &&
        d.title.toLowerCase() === patch.title.toLowerCase()
    );
    if (target) {
      const seenQ = new Set(target.cards.map((c) => c.q.toLowerCase().trim()));
      for (const card of patch.extra) {
        if (!seenQ.has(card.q.toLowerCase().trim())) {
          target.cards.push(card);
          seenQ.add(card.q.toLowerCase().trim());
        }
      }
      if (patch.isNeet) target.isNeet = true;
    } else {
      base.push({
        subject: patch.subject,
        levelClass: patch.levelClass,
        title: patch.title,
        isNeet: Boolean(patch.isNeet),
        cards: [...patch.extra]
      });
    }
  }

  for (const nd of DEDICATED_NEET_DECKS) {
    base.push({ ...nd, cards: [...nd.cards] });
  }
  return base;
}

const ALL_DECKS = buildAllDecks();

const SUBJECT_ICONS = {
  All: "✨",
  Physics: "⚡",
  Chemistry: "⚗️",
  Mathematics: "∑",
  Biology: "🧬",
  English: "📖"
};

const STORAGE_KEY = "sf_flashcard_mastery";
const SRS_KEY = "sf_flashcard_srs";
const REV_META_KEY = "sf_revision_meta";
const DAY_MS = 86400000;

function loadJSON(key, fallback) {
  try {
    const raw = JSON.parse(localStorage.getItem(key) || "null");
    return raw && typeof raw === "object" ? raw : fallback;
  } catch {
    return fallback;
  }
}

let mastery = loadJSON(STORAGE_KEY, {});
let srs = loadJSON(SRS_KEY, {});
let revMeta = loadJSON(REV_META_KEY, { todayKey: "", reviewedToday: 0, totalReviewed: 0 });

let activeSubject = "Physics";
let activeClassFilter = "all";
let activeLevelFilter = "all";
let searchQuery = "";
let reviseTab = "queue"; // "queue" | "formulas" | "sheets" | "quiz"
let sheetSubjectFilter = "All";
let sheetSearchQuery = "";

// Modal state
let currentDeck = null;
let deckCards = [];
let cardIndex = 0;
let isFlipped = false;
let isQueueMode = false;

// Quiz state
let quizPool = [];
let quizIdx = 0;
let quizScore = 0;
let quizAnswered = false;

const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);
const normalize = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

function makeDeckId(deck) {
  return `${deck.subject}_${deck.levelClass}_${normalize(deck.title).replace(/\s+/g, "_")}`;
}
function makeCardId(deck, originalIdx) {
  return `${makeDeckId(deck)}__${originalIdx}`;
}

function getCardEntryList() {
  const list = [];
  ALL_DECKS.forEach((deck) => {
    deck.cards.forEach((card, idx) => {
      list.push({ deck, card, idx, id: makeCardId(deck, idx) });
    });
  });
  return list;
}

function persistAll() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mastery));
    localStorage.setItem(SRS_KEY, JSON.stringify(srs));
    localStorage.setItem(REV_META_KEY, JSON.stringify(revMeta));
  } catch {}
  window.sfApp?.saveFlashcardProgress?.(mastery, srs, revMeta);
}

function ensureRevToday() {
  const tk = todayKey();
  if (revMeta.todayKey !== tk) {
    revMeta.todayKey = tk;
    revMeta.reviewedToday = 0;
  }
}

function getDeckMasteredCount(deck) {
  return deck.cards.reduce((acc, _c, idx) => acc + (mastery[makeCardId(deck, idx)] ? 1 : 0), 0);
}

function matchesSubjectOrExam(deck, filter) {
  if (filter === "all" || filter === "All") return true;
  if (filter === "NEET") return Boolean(deck.isNeet || deck.cards.some((c) => (c.tag || "").includes("NEET")));
  if (filter === "JEE") return Boolean(deck.isJee || deck.cards.some((c) => (c.tag || "").includes("JEE")));
  return deck.subject === filter;
}

function getDueCards(subjectFilter = "all") {
  const now = Date.now();
  return getCardEntryList().filter((e) => {
    if (!matchesSubjectOrExam(e.deck, subjectFilter)) return false;
    const st = srs[e.id];
    return Boolean(st && Number(st.due || 0) <= now);
  });
}

function getWeakOrBookmarkedCards(subjectFilter = "all") {
  return getCardEntryList().filter((e) => {
    if (!matchesSubjectOrExam(e.deck, subjectFilter)) return false;
    const st = srs[e.id];
    return Boolean(st && (st.bookmark || st.lapses > 0 || st.interval === 0));
  });
}

function getUnseenCards(subjectFilter = "all", limit = 25) {
  return getCardEntryList()
    .filter((e) => matchesSubjectOrExam(e.deck, subjectFilter) && !srs[e.id] && !mastery[e.id])
    .slice(0, limit);
}

function rateCard(cardId, quality) {
  ensureRevToday();
  const prev = srs[cardId] || { due: 0, interval: 0, ease: 2.5, reps: 0, lapses: 0, bookmark: false };
  let { interval, ease, reps, lapses, bookmark } = prev;
  const now = Date.now();

  if (quality === 1) {
    reps = 0;
    lapses = (lapses || 0) + 1;
    interval = 0;
    ease = Math.max(1.3, (ease || 2.5) - 0.2);
    delete mastery[cardId];
    srs[cardId] = { due: now + 60 * 1000, interval, ease, reps, lapses, bookmark: true };
  } else if (quality === 2) {
    interval = reps === 0 ? 1 : Math.max(1, Math.round(interval * 1.2));
    reps = reps + 1;
    ease = Math.max(1.3, (ease || 2.5) - 0.12);
    srs[cardId] = { due: now + interval * DAY_MS, interval, ease, reps, lapses, bookmark };
  } else if (quality === 3) {
    interval = reps === 0 ? 1 : reps === 1 ? 3 : Math.max(3, Math.round(interval * (ease || 2.5)));
    reps = reps + 1;
    mastery[cardId] = true;
    srs[cardId] = { due: now + interval * DAY_MS, interval, ease, reps, lapses, bookmark };
  } else {
    interval = reps === 0 ? 4 : Math.max(6, Math.round(interval * (ease || 2.5) * 1.3));
    reps = reps + 1;
    ease = Math.min(3.2, (ease || 2.5) + 0.15);
    mastery[cardId] = true;
    srs[cardId] = { due: now + interval * DAY_MS, interval, ease, reps, lapses, bookmark: false };
  }

  revMeta.reviewedToday = (revMeta.reviewedToday || 0) + 1;
  revMeta.totalReviewed = (revMeta.totalReviewed || 0) + 1;
  persistAll();
  renderReviseHub();
  renderStudio();
}

function findDeck(subject, chapterTitle, classLevel) {
  const normTitle = normalize(chapterTitle);
  const pool = ALL_DECKS.filter((d) => d.subject === subject);
  let hit = pool.find((d) => d.levelClass === String(classLevel) && normalize(d.title) === normTitle);
  if (hit) return hit;
  hit = pool.find((d) => d.levelClass === String(classLevel) && Array.isArray(d.aliases) && d.aliases.some((a) => normalize(a) === normTitle));
  if (hit) return hit;
  hit = pool.find((d) => normalize(d.title) === normTitle || (Array.isArray(d.aliases) && d.aliases.some((a) => normalize(a) === normTitle)));
  if (hit) return hit;
  return pool.find((d) => {
    const dt = normalize(d.title);
    return (dt.length > 4 && normTitle.includes(dt)) || (normTitle.length > 4 && dt.includes(normTitle)) ||
      (Array.isArray(d.aliases) && d.aliases.some((a) => {
        const na = normalize(a);
        return (na.length > 4 && normTitle.includes(na)) || (normTitle.length > 4 && na.includes(normTitle));
      }));
  }) || null;
}

function deckMatchesLevel(deck, level) {
  if (level === "all") return true;
  if (level === "jee") return Boolean(deck.isJee || deck.cards.some((c) => (c.tag || "").includes("JEE")));
  if (level === "neet") return Boolean(deck.isNeet || deck.cards.some((c) => (c.tag || "").includes("NEET")));
  if (level === "boards") return deck.cards.some((c) => (c.tag || "").includes("Boards"));
  return true;
}

function filterDecks() {
  const q = normalize(searchQuery);
  return ALL_DECKS.filter((deck) => {
    if (activeSubject !== "All" && deck.subject !== activeSubject) return false;
    if (activeClassFilter === "12" && deck.levelClass !== "12") return false;
    if (activeClassFilter === "11" && deck.levelClass !== "11") return false;
    if (activeClassFilter === "9-10" && !["9", "10"].includes(deck.levelClass)) return false;
    if (!deckMatchesLevel(deck, activeLevelFilter)) return false;
    if (!q) return true;
    return normalize(deck.title).includes(q) ||
      normalize(deck.subject).includes(q) ||
      (deck.aliases || []).some((a) => normalize(a).includes(q)) ||
      deck.cards.some((c) => normalize(c.q).includes(q) || normalize(c.a).includes(q));
  });
}

/* =================================
   DEDICATED REVISION HUB PAGE (#revise)
   Includes: Revision Queue | Formula Sheets | Quick Revision Sheets | Quiz
================================= */
function mountReviseHub() {
  const page = document.getElementById("revise");
  if (!page) return;
  page.innerHTML = `
    <div class="section-header">
      <div>
        <p class="eyebrow">ACTIVE RECALL • FORMULA SHEETS • QUIZ</p>
        <h1>Revise & Sheets</h1>
        <p>Spaced-repetition flashcards (Boards, JEE & NEET), formula sheets, quick revision notes, and instant quizzes.</p>
      </div>
      <button type="button" class="primary-save-btn sf-inline-btn" id="revStartDueBtn">Start Revision</button>
    </div>

    <div class="rev-stats-grid">
      <div class="sf-card rev-stat"><strong id="revTotalCards">0</strong><small>Total Cards</small></div>
      <div class="sf-card rev-stat"><strong id="revDueCount">0</strong><small>Due Today</small></div>
      <div class="sf-card rev-stat"><strong id="revWeakCount">0</strong><small>Weak / Saved</small></div>
      <div class="sf-card rev-stat"><strong id="revMasterPct">0%</strong><small>Mastery</small></div>
    </div>

    <div class="sf-row sf-filter-row" id="revMainTabs">
      <button type="button" class="sound-pill active" data-rev-tab="queue">🃏 Flashcard Queue</button>
      <button type="button" class="sound-pill" data-rev-tab="formulas">∑ Formula Sheets</button>
      <button type="button" class="sound-pill" data-rev-tab="sheets">⚡ Quick Revision Sheets</button>
      <button type="button" class="sound-pill" data-rev-tab="quiz">🧠 Quick Quiz</button>
    </div>

    <div id="revPaneQueue">
      <div class="sf-card rev-actions-card">
        <h3>Practice Mode</h3>
        <div class="sf-row">
          <select id="revSubjectSelect" class="cursor-select">
            <option value="all">All Subjects</option>
            <option value="NEET">🩺 NEET (Physics + Chem + Bio)</option>
            <option value="JEE">🚀 JEE (Physics + Chem + Maths)</option>
            <option value="Physics">⚡ Physics</option>
            <option value="Chemistry">⚗️ Chemistry</option>
            <option value="Mathematics">∑ Mathematics</option>
            <option value="Biology">🧬 Biology</option>
            <option value="English">📖 English</option>
          </select>
          <button type="button" class="sound-pill" id="revQueueDueBtn">📅 Due Queue</button>
          <button type="button" class="sound-pill" id="revQueueWeakBtn">⭐ Weak / Saved</button>
          <button type="button" class="sound-pill" id="revQueueNewBtn">✨ Learn 20 New</button>
          <button type="button" class="sound-pill active" id="revBrowseAllBtn">📚 Browse Decks</button>
        </div>
      </div>

      <div class="sf-card">
        <h3>Subject & Exam Mastery</h3>
        <div id="revSubjectBars" class="rev-subj-bars"></div>
      </div>
    </div>

    <div id="revPaneFormulas" hidden>
      <div class="sf-card">
        <div class="sf-row lb-toolbar">
          <input type="text" id="rsSearchInput" placeholder="Search formulas, laws, reactions, or traps...">
          <div class="sf-row" id="rsSubjTabs" style="margin-top:0">
            ${["All", "Physics", "Chemistry", "Mathematics", "Biology", "English"].map((s, i) =>
              `<button type="button" class="sound-pill${i === 0 ? " active" : ""}" data-rs-subj="${s}">${SUBJECT_ICONS[s]} ${s}</button>`
            ).join("")}
          </div>
        </div>
      </div>
      <div id="rsFormulaGrid" class="rs-grid"></div>
    </div>

    <div id="revPaneSheets" hidden>
      <div class="sf-card">
        <p class="sf-muted" style="margin:0">High-yield exam traps, exceptions, and rapid-fire hooks across subjects. Tap Print or Save to keep offline!</p>
      </div>
      <div id="rsNotesGrid" class="rs-grid"></div>
    </div>

    <div id="revPaneQuiz" hidden>
      <div class="sf-card" id="revQuizSetup">
        <h3>Generate Instant Revision Quiz</h3>
        <div class="sf-row">
          <select id="revQuizSubjSelect" class="cursor-select">
            <option value="all">All Subjects</option>
            <option value="NEET">🩺 NEET (Phy + Chem + Bio)</option>
            <option value="JEE">🚀 JEE (Phy + Chem + Maths)</option>
            <option value="Physics">⚡ Physics</option>
            <option value="Chemistry">⚗️ Chemistry</option>
            <option value="Mathematics">∑ Mathematics</option>
            <option value="Biology">🧬 Biology</option>
            <option value="English">📖 English</option>
          </select>
          <button type="button" class="primary-save-btn sf-inline-btn" id="revStartQuizBtn">Start 10-Q Quiz</button>
        </div>
      </div>

      <div class="sf-card" id="revQuizCard" hidden>
        <div class="fr-chat-head">
          <div>
            <p class="eyebrow" id="revQuizMeta">QUIZ MODE</p>
            <h3 id="revQuizQ">Question</h3>
          </div>
          <button type="button" class="sound-pill-mini" id="revQuizCloseBtn">Close</button>
        </div>
        <div id="revQuizOptions" class="rev-quiz-options"></div>
        <p id="revQuizFeedback" class="sf-muted"></p>
        <div class="sf-row">
          <button type="button" class="primary-save-btn sf-inline-btn" id="revQuizNextBtn" hidden>Next Question →</button>
        </div>
      </div>
    </div>
  `;

  page.querySelectorAll("[data-rev-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      reviseTab = btn.dataset.revTab;
      syncReviseTabs();
    });
  });

  page.querySelectorAll("[data-rs-subj]").forEach((btn) => {
    btn.addEventListener("click", () => {
      sheetSubjectFilter = btn.dataset.rsSubj;
      page.querySelectorAll("[data-rs-subj]").forEach((b) => b.classList.toggle("active", b.dataset.rsSubj === sheetSubjectFilter));
      renderSheets();
    });
  });
  document.getElementById("rsSearchInput")?.addEventListener("input", (e) => {
    sheetSearchQuery = e.target.value;
    renderSheets();
  });

  const subSel = () => document.getElementById("revSubjectSelect")?.value || "all";
  const openQueue = (entries, title) => {
    if (!entries.length) {
      alert(`No cards in "${title}" right now — try "Learn 20 New"!`);
      return;
    }
    launchQueue(entries, title);
  };

  document.getElementById("revStartDueBtn")?.addEventListener("click", () => {
    const due = getDueCards(subSel());
    openQueue(due.length ? due : getUnseenCards(subSel(), 20), due.length ? "Due Review Queue" : "Quick Revision (20 Cards)");
  });
  document.getElementById("revQueueDueBtn")?.addEventListener("click", () => openQueue(getDueCards(subSel()), "Due Today"));
  document.getElementById("revQueueWeakBtn")?.addEventListener("click", () => openQueue(getWeakOrBookmarkedCards(subSel()), "Weak & Bookmarked Cards"));
  document.getElementById("revQueueNewBtn")?.addEventListener("click", () => openQueue(getUnseenCards(subSel(), 20), "New Cards Session"));
  document.getElementById("revBrowseAllBtn")?.addEventListener("click", () => {
    const chosen = subSel();
    window.sfApp?.navigate("subjects");
    setTimeout(() => {
      if (chosen === "NEET") {
        activeSubject = "All";
        activeLevelFilter = "neet";
      } else if (chosen === "JEE") {
        activeSubject = "All";
        activeLevelFilter = "jee";
      } else if (chosen !== "all") {
        activeSubject = chosen;
        activeLevelFilter = "all";
      }
      syncStudioFilters();
      renderStudio();
      document.getElementById("flashcardsStudio")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  });

  document.getElementById("revStartQuizBtn")?.addEventListener("click", () => {
    startQuiz(document.getElementById("revQuizSubjSelect")?.value || "all");
  });
  document.getElementById("revQuizCloseBtn")?.addEventListener("click", () => {
    document.getElementById("revQuizCard").hidden = true;
  });
  document.getElementById("revQuizNextBtn")?.addEventListener("click", () => {
    quizIdx++;
    if (quizIdx < quizPool.length) renderQuizQuestion();
    else finishQuiz();
  });

  syncReviseTabs();
  renderReviseHub();
  renderSheets();
}

function syncReviseTabs() {
  document.querySelectorAll("#revMainTabs [data-rev-tab]").forEach((b) => b.classList.toggle("active", b.dataset.revTab === reviseTab));
  const map = { queue: "revPaneQueue", formulas: "revPaneFormulas", sheets: "revPaneSheets", quiz: "revPaneQuiz" };
  Object.entries(map).forEach(([k, id]) => {
    const node = document.getElementById(id);
    if (node) node.hidden = k !== reviseTab;
  });
}

function renderSheets() {
  const fGrid = document.getElementById("rsFormulaGrid");
  const nGrid = document.getElementById("rsNotesGrid");
  const q = normalize(sheetSearchQuery);

  if (fGrid) {
    const sheets = FORMULA_SHEETS.filter((s) => {
      if (sheetSubjectFilter !== "All" && s.subject !== sheetSubjectFilter) return false;
      if (!q) return true;
      return normalize(s.title).includes(q) || normalize(s.subject).includes(q) ||
        s.items.some((i) => normalize(i.label).includes(q) || normalize(i.expr).includes(q));
    });
    if (!sheets.length) {
      fGrid.replaceChildren(el("div", { className: "sf-card sf-empty", textContent: "No formula sheets match your search." }));
    } else {
      fGrid.replaceChildren(
        ...sheets.map((sheet) => {
          const card = el("div", { className: "sf-card rs-card" });
          const head = el("div", { className: "rs-card-head" });
          const hLeft = el("div");
          hLeft.append(
            el("span", { className: "fc-badge fc-badge-cls", textContent: `${SUBJECT_ICONS[sheet.subject] || "📘"} ${sheet.subject} · ${sheet.tag}` }),
            el("h3", { textContent: sheet.title })
          );
          const dlBtn = el("button", { type: "button", className: "sound-pill-mini", textContent: "⬇ Save" });
          dlBtn.onclick = () => downloadSheetAsHtml(sheet);
          head.append(hLeft, dlBtn);

          const list = el("div", { className: "rs-formula-list" });
          sheet.items.forEach((item) => {
            const row = el("div", { className: "rs-formula-row" });
            row.append(el("span", { className: "rs-formula-label", textContent: item.label }));
            const val = el("div", { className: "rs-formula-expr" });
            renderRichText(val, item.expr);
            row.append(val);
            list.append(row);
          });
          card.append(head, list);
          return card;
        })
      );
    }
  }

  if (nGrid) {
    nGrid.replaceChildren(
      ...REVISION_NOTES.map((sheet) => {
        const card = el("div", { className: "sf-card rs-card" });
        const head = el("div", { className: "rs-card-head" });
        const hLeft = el("div");
        hLeft.append(
          el("span", { className: "fc-badge fc-badge-neet", textContent: `${SUBJECT_ICONS[sheet.subject] || "⚡"} ${sheet.subject}` }),
          el("h3", { textContent: sheet.title })
        );
        const dlBtn = el("button", { type: "button", className: "sound-pill-mini", textContent: "⬇ Save" });
        dlBtn.onclick = () => downloadSheetAsHtml(sheet);
        head.append(hLeft, dlBtn);

        const ul = el("ul", { className: "rs-notes-list" });
        sheet.bullets.forEach((b) => {
          const li = el("li");
          renderRichText(li, b);
          ul.append(li);
        });
        card.append(head, ul);
        return card;
      })
    );
  }
}

function renderReviseHub() {
  if (!document.getElementById("revDueCount")) return;
  ensureRevToday();
  const allEntries = getCardEntryList();
  const masteredTotal = allEntries.filter((e) => mastery[e.id]).length;
  const pct = allEntries.length ? Math.round((masteredTotal / allEntries.length) * 100) : 0;

  if (document.getElementById("revTotalCards")) document.getElementById("revTotalCards").textContent = String(allEntries.length);
  document.getElementById("revDueCount").textContent = String(getDueCards().length);
  document.getElementById("revWeakCount").textContent = String(getWeakOrBookmarkedCards().length);
  document.getElementById("revMasterPct").textContent = `${pct}%`;

  const bars = document.getElementById("revSubjectBars");
  if (!bars) return;
  bars.replaceChildren(
    ...["Physics", "Chemistry", "Mathematics", "Biology", "English", "NEET"].map((sub) => {
      const pool = allEntries.filter((e) => matchesSubjectOrExam(e.deck, sub));
      const done = pool.filter((e) => mastery[e.id]).length;
      const p = pool.length ? Math.round((done / pool.length) * 100) : 0;
      const due = getDueCards(sub).length;
      const row = el("div", { className: "rev-subj-row" });
      const top = el("div", { className: "rev-subj-top" });
      const label = sub === "NEET" ? "🩺 NEET All-Subjects (Phy+Chem+Bio)" : `${SUBJECT_ICONS[sub]} ${sub}`;
      top.append(
        el("strong", { textContent: label }),
        el("small", { className: "sf-muted", textContent: `${done}/${pool.length} cards (${p}%)${due ? ` · ${due} due` : ""}` })
      );
      const track = el("div", { className: "progress-track" });
      const fill = el("div", { className: "syllabus-bar-fill" });
      fill.style.width = `${p}%`;
      track.append(fill);
      const btn = el("button", { type: "button", className: "sound-pill-mini", textContent: "Practice" });
      btn.onclick = () => {
        window.sfApp?.navigate("subjects");
        setTimeout(() => {
          if (sub === "NEET") {
            activeSubject = "All";
            activeLevelFilter = "neet";
          } else {
            activeSubject = sub;
            activeLevelFilter = "all";
          }
          syncStudioFilters();
          renderStudio();
          document.getElementById("flashcardsStudio")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 50);
      };
      row.append(top, track, btn);
      return row;
    })
  );
}

function startQuiz(subjectFilter) {
  const pool = getCardEntryList().filter((e) => matchesSubjectOrExam(e.deck, subjectFilter));
  if (pool.length < 4) {
    alert("Need at least 4 cards in this subject to generate a quiz.");
    return;
  }
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  quizPool = shuffled.slice(0, Math.min(10, shuffled.length));
  quizIdx = 0;
  quizScore = 0;
  document.getElementById("revQuizCard").hidden = false;
  renderQuizQuestion();
}

function renderQuizQuestion() {
  quizAnswered = false;
  const item = quizPool[quizIdx];
  document.getElementById("revQuizMeta").textContent = `${item.deck.subject.toUpperCase()} · ${item.deck.title} · Q ${quizIdx + 1}/${quizPool.length}`;
  document.getElementById("revQuizQ").textContent = item.card.q;
  document.getElementById("revQuizFeedback").textContent = "";
  document.getElementById("revQuizNextBtn").hidden = true;

  const distractors = getCardEntryList()
    .filter((e) => e.id !== item.id && e.deck.subject === item.deck.subject && e.card.a !== item.card.a)
    .sort(() => Math.random() - 0.5)
    .slice(0, 3)
    .map((e) => e.card.a);
  const options = [item.card.a, ...distractors].sort(() => Math.random() - 0.5);

  const optsWrap = document.getElementById("revQuizOptions");
  optsWrap.replaceChildren(
    ...options.map((ans) => {
      const b = el("button", { type: "button", className: "rev-quiz-opt" });
      renderFormula(b, ans);
      b.dataset.raw = ans;
      b.onclick = () => {
        if (quizAnswered) return;
        quizAnswered = true;
        const ok = ans === item.card.a;
        if (ok) {
          quizScore++;
          b.classList.add("correct");
          rateCard(item.id, 3);
          document.getElementById("revQuizFeedback").textContent = "✓ Correct! Scheduled for later review.";
        } else {
          b.classList.add("wrong");
          rateCard(item.id, 1);
          optsWrap.querySelectorAll("button").forEach((x) => {
            if (x.dataset.raw === item.card.a) x.classList.add("correct");
          });
          document.getElementById("revQuizFeedback").textContent = "Added to your Weak / Due queue!";
        }
        const nb = document.getElementById("revQuizNextBtn");
        nb.textContent = quizIdx < quizPool.length - 1 ? "Next Question →" : "See Score";
        nb.hidden = false;
      };
      return b;
    })
  );
}

function finishQuiz() {
  const pct = Math.round((quizScore / quizPool.length) * 100);
  document.getElementById("revQuizMeta").textContent = "QUIZ COMPLETE";
  document.getElementById("revQuizQ").textContent = `You scored ${quizScore} / ${quizPool.length} (${pct}%) 🎉`;
  document.getElementById("revQuizOptions").replaceChildren();
  document.getElementById("revQuizFeedback").textContent =
    pct >= 80 ? "Awesome recall! Missed cards are queued for review." : "Good practice! Open Weak / Saved cards to lock gaps.";
  document.getElementById("revQuizNextBtn").hidden = true;
}

/* =================================
   INJECT FLASHCARDS STUDIO INTO #subjects
================================= */
function syncStudioFilters() {
  const studio = document.getElementById("flashcardsStudio");
  if (!studio) return;
  studio.querySelectorAll("[data-fc-subject]").forEach((b) =>
    b.classList.toggle("active", b.dataset.fcSubject === activeSubject)
  );
  studio.querySelectorAll("[data-fc-class]").forEach((b) =>
    b.classList.toggle("active", b.dataset.fcClass === activeClassFilter)
  );
  studio.querySelectorAll("[data-fc-level]").forEach((b) =>
    b.classList.toggle("active", b.dataset.fcLevel === activeLevelFilter)
  );
}

function mountFlashcardsStudio() {
  const subjectsSection = document.getElementById("subjects");
  if (!subjectsSection || document.getElementById("flashcardsStudio")) return;

  const studio = el("div", { id: "flashcardsStudio", className: "fc-studio" });
  studio.innerHTML = `
    <div class="fc-studio-head">
      <div>
        <p class="eyebrow">ACTIVE RECALL • BOARDS + JEE + NEET</p>
        <h3>🃏 Chapter Flashcards</h3>
        <p class="fc-sub">Expanded revision decks for Physics, Chemistry, Maths, Biology & English — pick NEET to see all 3 sciences together!</p>
      </div>
      <div class="fc-mastery-pill" id="fcOverallMastery">
        <span id="fcMasteryLabel">0 / 0 mastered</span>
        <div class="fc-mastery-track"><div id="fcMasteryFill"></div></div>
      </div>
    </div>

    <div class="fc-subject-tabs" id="fcSubjectTabs">
      <button type="button" class="fc-tab" data-fc-subject="All">✨ All</button>
      <button type="button" class="fc-tab active" data-fc-subject="Physics">⚡ Physics</button>
      <button type="button" class="fc-tab" data-fc-subject="Chemistry">⚗️ Chemistry</button>
      <button type="button" class="fc-tab" data-fc-subject="Mathematics">∑ Maths</button>
      <button type="button" class="fc-tab" data-fc-subject="Biology">🧬 Biology</button>
      <button type="button" class="fc-tab" data-fc-subject="English">📖 English</button>
    </div>

    <div class="fc-toolbar">
      <input type="text" id="fcSearch" placeholder="Search chapter, law, or formula...">
      <div class="fc-filter-group" id="fcClassFilters">
        <button type="button" class="fc-chip active" data-fc-class="all">All Classes</button>
        <button type="button" class="fc-chip" data-fc-class="12">Class 12</button>
        <button type="button" class="fc-chip" data-fc-class="11">Class 11</button>
        <button type="button" class="fc-chip" data-fc-class="9-10">Class 9–10</button>
      </div>
      <div class="fc-filter-group" id="fcLevelFilters">
        <button type="button" class="fc-chip active" data-fc-level="all">All</button>
        <button type="button" class="fc-chip" data-fc-level="boards">Boards</button>
        <button type="button" class="fc-chip" data-fc-level="jee">JEE</button>
        <button type="button" class="fc-chip" data-fc-level="neet">🩺 NEET</button>
      </div>
    </div>

    <div class="fc-deck-grid" id="fcDeckGrid"></div>
  `;

  subjectsSection.appendChild(studio);

  studio.querySelectorAll("[data-fc-subject]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeSubject = btn.dataset.fcSubject;
      syncStudioFilters();
      renderStudio();
    });
  });
  studio.querySelectorAll("[data-fc-class]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeClassFilter = btn.dataset.fcClass;
      syncStudioFilters();
      renderStudio();
    });
  });
  studio.querySelectorAll("[data-fc-level]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeLevelFilter = btn.dataset.fcLevel;
      // Clicking NEET shows ALL 3 NEET sciences unless user narrows to Physics/Chem/Bio!
      if (activeLevelFilter === "neet" && !["All", "Physics", "Chemistry", "Biology"].includes(activeSubject)) {
        activeSubject = "All";
      } else if (activeLevelFilter === "jee" && activeSubject === "Biology") {
        activeSubject = "All";
      }
      syncStudioFilters();
      renderStudio();
    });
  });

  document.getElementById("fcSearch")?.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderStudio();
  });

  renderStudio();
}

function renderStudio() {
  const grid = document.getElementById("fcDeckGrid");
  const masteryLabel = document.getElementById("fcMasteryLabel");
  const masteryFill = document.getElementById("fcMasteryFill");
  if (!grid) return;

  let totalCards = 0;
  let totalMastered = 0;
  ALL_DECKS.forEach((d) => {
    totalCards += d.cards.length;
    totalMastered += getDeckMasteredCount(d);
  });
  if (masteryLabel) masteryLabel.textContent = `${totalMastered} / ${totalCards} mastered`;
  if (masteryFill) masteryFill.style.width = `${totalCards ? Math.round((totalMastered / totalCards) * 100) : 0}%`;

  const decks = filterDecks();
  if (decks.length === 0) {
    grid.replaceChildren(el("p", { className: "sf-empty", textContent: "No matching flashcard decks found — try switching to 'All' subjects." }));
    return;
  }

  grid.replaceChildren(
    ...decks.map((deck) => {
      const done = getDeckMasteredCount(deck);
      const total = deck.cards.length;
      const pct = total ? Math.round((done / total) * 100) : 0;
      const hasJee = deck.isJee || deck.cards.some((c) => (c.tag || "").includes("JEE"));
      const hasNeet = deck.isNeet || deck.cards.some((c) => (c.tag || "").includes("NEET"));
      const hasBoards = deck.cards.some((c) => (c.tag || "").includes("Boards"));

      const card = el("button", { type: "button", className: "fc-deck-card" });
      card.addEventListener("click", () => launchDeck(deck));

      const top = el("div", { className: "fc-deck-top" });
      const badges = el("div", { className: "fc-deck-badges" });
      if (activeSubject === "All") {
        badges.append(el("span", { className: "fc-badge fc-badge-cls", textContent: `${SUBJECT_ICONS[deck.subject] || ""} ${deck.subject}` }));
      }
      badges.append(el("span", { className: "fc-badge fc-badge-cls", textContent: `Class ${deck.levelClass}` }));
      if (hasNeet && hasJee) badges.append(el("span", { className: "fc-badge fc-badge-neet", textContent: "NEET + JEE" }));
      else if (hasNeet) badges.append(el("span", { className: "fc-badge fc-badge-neet", textContent: "🩺 NEET" }));
      else if (hasBoards && hasJee) badges.append(el("span", { className: "fc-badge fc-badge-both", textContent: "Boards + JEE" }));
      else if (hasJee) badges.append(el("span", { className: "fc-badge fc-badge-jee", textContent: "🚀 JEE" }));
      else badges.append(el("span", { className: "fc-badge fc-badge-boards", textContent: "Boards" }));
      top.append(badges, el("span", { className: "fc-card-count", textContent: `${total} cards` }));

      const title = el("h4", { textContent: deck.title });
      const foot = el("div", { className: "fc-deck-foot" });
      const progWrap = el("div", { className: "fc-deck-prog-wrap" });
      const progMeta = el("div", { className: "fc-deck-prog-meta" });
      progMeta.append(el("span", { textContent: `${done}/${total} mastered` }), el("strong", { textContent: `${pct}%` }));
      const track = el("div", { className: "progress-track" });
      const fill = el("div", { className: "syllabus-bar-fill" });
      fill.style.width = `${pct}%`;
      track.append(fill);
      progWrap.append(progMeta, track);
      foot.append(progWrap, el("span", { className: "fc-deck-cta", textContent: pct === 100 ? "✓ Review →" : "Practice →" }));
      card.append(top, title, foot);
      return card;
    })
  );
}

/* =================================
   3D FLIP FLASHCARD MODAL + SRS RATINGS
================================= */
function mountFlashcardModal() {
  if (document.getElementById("flashcardModal")) return;
  const modal = el("div", { id: "flashcardModal", className: "sf-modal", hidden: true });
  modal.innerHTML = `
    <div class="sf-modal-card fc-modal-card">
      <div class="sf-modal-head">
        <div>
          <p class="eyebrow" id="fcModalMeta">PHYSICS • CLASS 12</p>
          <h3 id="fcModalTitle">Chapter Flashcards</h3>
        </div>
        <button id="closeFcModal" class="modal-close-btn" type="button" aria-label="Close">×</button>
      </div>

      <div class="fc-modal-progress">
        <div class="syllabus-progress-top">
          <span id="fcCardCounter">Card 1 of 5</span>
          <strong id="fcDeckMasteryText">0 / 5 mastered</strong>
        </div>
        <div class="progress-track"><div id="fcDeckMasteryBar" class="syllabus-bar-fill"></div></div>
      </div>

      <div class="fc-stage" id="fcStage">
        <div class="fc-flip-card" id="fcFlipCard" role="button" tabindex="0" aria-label="Flip flashcard">
          <div class="fc-face fc-front">
            <div class="fc-face-top">
              <span class="fc-face-label">CONCEPT / QUESTION</span>
              <span class="fc-tag" id="fcCardTagFront">Boards</span>
            </div>
            <p class="fc-face-text" id="fcFrontText"></p>
            <span class="fc-tap-hint">Tap card or press Space to reveal ↻</span>
          </div>
          <div class="fc-face fc-back">
            <div class="fc-face-top">
              <span class="fc-face-label">ANSWER / KEY FORMULA</span>
              <span class="fc-tag" id="fcCardTagBack">Boards</span>
            </div>
            <p class="fc-face-text" id="fcBackText"></p>
            <span class="fc-tap-hint">Rate below to schedule smart revision</span>
          </div>
        </div>
      </div>

      <div class="fc-srs-row" id="fcSrsRow">
        <button type="button" class="fc-srs-btn again" data-srs="1">Again<small>Now</small></button>
        <button type="button" class="fc-srs-btn hard" data-srs="2">Hard<small>1d</small></button>
        <button type="button" class="fc-srs-btn good" data-srs="3">Good<small>3d</small></button>
        <button type="button" class="fc-srs-btn easy" data-srs="4">Easy<small>4–7d</small></button>
      </div>

      <div class="fc-done-view" id="fcDoneView" hidden>
        <div class="fc-done-emoji">🎉</div>
        <h3>Session Complete!</h3>
        <p id="fcDoneSummary">You reviewed every card in this session.</p>
        <div class="fc-done-actions">
          <button type="button" class="secondary-btn" id="fcReviewUnmasteredBtn">Review Remaining</button>
          <button type="button" class="primary-save-btn sf-inline-btn" id="fcNextDeckBtn">Next Chapter →</button>
        </div>
      </div>

      <div class="fc-controls" id="fcControls">
        <button type="button" class="fc-ctrl-btn" id="fcPrevBtn">← Prev</button>
        <button type="button" class="fc-ctrl-btn" id="fcBookmarkBtn">☆ Save</button>
        <button type="button" class="fc-ctrl-btn fc-primary-btn" id="fcFlipBtn">Flip ↻</button>
        <button type="button" class="fc-ctrl-btn" id="fcNextBtn">Next →</button>
      </div>

      <div class="fc-utility-row">
        <button type="button" class="fc-util-btn" id="fcShuffleBtn">🔀 Shuffle</button>
        <button type="button" class="fc-util-btn" id="fcResetDeckBtn">↺ Reset Deck</button>
        <span class="fc-keys-hint">Space: flip · 1–4: rate · ←/→: nav</span>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  const closeModal = () => {
    modal.hidden = true;
    renderStudio();
    renderReviseHub();
  };
  document.getElementById("closeFcModal")?.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });

  const flip = () => {
    if (!deckCards.length || !document.getElementById("fcDoneView")?.hidden) return;
    isFlipped = !isFlipped;
    document.getElementById("fcFlipCard")?.classList.toggle("is-flipped", isFlipped);
  };
  document.getElementById("fcFlipCard")?.addEventListener("click", flip);
  document.getElementById("fcFlipBtn")?.addEventListener("click", flip);

  modal.querySelectorAll("[data-srs]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const entry = deckCards[cardIndex];
      if (!entry) return;
      rateCard(entry.id, Number(btn.dataset.srs));
      if (cardIndex < deckCards.length - 1) {
        cardIndex++;
        renderActiveCard();
      } else showDeckComplete();
    });
  });

  document.getElementById("fcBookmarkBtn")?.addEventListener("click", () => {
    const entry = deckCards[cardIndex];
    if (!entry) return;
    const prev = srs[entry.id] || { due: 0, interval: 0, ease: 2.5, reps: 0, lapses: 0, bookmark: false };
    srs[entry.id] = { ...prev, bookmark: !prev.bookmark };
    persistAll();
    renderActiveCard(true);
    renderReviseHub();
  });

  document.getElementById("fcPrevBtn")?.addEventListener("click", () => {
    if (!deckCards.length) return;
    if (!document.getElementById("fcDoneView").hidden) {
      document.getElementById("fcDoneView").hidden = true;
      document.getElementById("fcStage").hidden = false;
      document.getElementById("fcControls").hidden = false;
      document.getElementById("fcSrsRow").hidden = false;
      cardIndex = deckCards.length - 1;
    } else if (cardIndex > 0) cardIndex--;
    renderActiveCard();
  });

  document.getElementById("fcNextBtn")?.addEventListener("click", () => {
    if (!deckCards.length) return;
    if (cardIndex < deckCards.length - 1) {
      cardIndex++;
      renderActiveCard();
    } else showDeckComplete();
  });

  document.getElementById("fcShuffleBtn")?.addEventListener("click", () => {
    for (let i = deckCards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deckCards[i], deckCards[j]] = [deckCards[j], deckCards[i]];
    }
    cardIndex = 0;
    document.getElementById("fcDoneView").hidden = true;
    document.getElementById("fcStage").hidden = false;
    document.getElementById("fcControls").hidden = false;
    document.getElementById("fcSrsRow").hidden = false;
    renderActiveCard();
  });

  document.getElementById("fcResetDeckBtn")?.addEventListener("click", () => {
    deckCards.forEach((e) => { delete mastery[e.id]; delete srs[e.id]; });
    persistAll();
    cardIndex = 0;
    document.getElementById("fcDoneView").hidden = true;
    document.getElementById("fcStage").hidden = false;
    document.getElementById("fcControls").hidden = false;
    document.getElementById("fcSrsRow").hidden = false;
    renderActiveCard();
    renderStudio();
    renderReviseHub();
  });

  document.getElementById("fcReviewUnmasteredBtn")?.addEventListener("click", () => {
    const remaining = deckCards.filter((e) => !mastery[e.id]);
    deckCards = remaining.length ? remaining : [...deckCards];
    cardIndex = 0;
    document.getElementById("fcDoneView").hidden = true;
    document.getElementById("fcStage").hidden = false;
    document.getElementById("fcControls").hidden = false;
    document.getElementById("fcSrsRow").hidden = false;
    renderActiveCard();
  });

  document.getElementById("fcNextDeckBtn")?.addEventListener("click", () => {
    if (isQueueMode || !currentDeck) { closeModal(); return; }
    const siblings = ALL_DECKS.filter((d) => d.subject === currentDeck.subject);
    const next = siblings[(siblings.indexOf(currentDeck) + 1) % siblings.length];
    if (next) launchDeck(next);
  });

  document.addEventListener("keydown", (e) => {
    if (modal.hidden) return;
    if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
    if (e.code === "Space") { e.preventDefault(); flip(); }
    else if (e.key === "ArrowRight") { e.preventDefault(); document.getElementById("fcNextBtn")?.click(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); document.getElementById("fcPrevBtn")?.click(); }
    else if (["1", "2", "3", "4"].includes(e.key)) {
      e.preventDefault();
      modal.querySelector(`[data-srs="${e.key}"]`)?.click();
    } else if (e.key === "Escape") closeModal();
  });
}

function launchQueue(entries, title) {
  mountFlashcardModal();
  isQueueMode = true;
  currentDeck = null;
  deckCards = entries.map((e) => ({ deck: e.deck, card: e.card, idx: e.idx, id: e.id }));
  cardIndex = 0;
  isFlipped = false;
  document.getElementById("fcModalMeta").textContent = "SPACED REPETITION REVISION";
  document.getElementById("fcModalTitle").textContent = `🔁 ${title}`;
  document.getElementById("fcDoneView").hidden = true;
  document.getElementById("fcStage").hidden = false;
  document.getElementById("fcControls").hidden = false;
  document.getElementById("fcSrsRow").hidden = false;
  renderActiveCard();
  document.getElementById("flashcardModal").hidden = false;
}

function launchDeck(deck) {
  mountFlashcardModal();
  isQueueMode = false;
  currentDeck = deck;
  deckCards = deck.cards.map((card, idx) => ({ deck, card, idx, id: makeCardId(deck, idx) }));
  cardIndex = 0;
  isFlipped = false;
  const icon = SUBJECT_ICONS[deck.subject] || "📘";
  document.getElementById("fcModalMeta").textContent =
    `${deck.subject.toUpperCase()} • CLASS ${deck.levelClass}` + (deck.isNeet ? " • NEET" : deck.isJee ? " • JEE" : " • BOARDS");
  document.getElementById("fcModalTitle").textContent = `${icon} ${deck.title}`;
  document.getElementById("fcDoneView").hidden = true;
  document.getElementById("fcStage").hidden = false;
  document.getElementById("fcControls").hidden = false;
  document.getElementById("fcSrsRow").hidden = false;
  renderActiveCard();
  document.getElementById("flashcardModal").hidden = false;
}

function renderActiveCard(keepFlip = false) {
  if (!deckCards.length) return;
  const entry = deckCards[cardIndex];
  const masteredCount = deckCards.filter((e) => mastery[e.id]).length;
  const pct = Math.round((masteredCount / deckCards.length) * 100);

  if (!keepFlip) {
    isFlipped = false;
    document.getElementById("fcFlipCard")?.classList.remove("is-flipped");
  }
  document.getElementById("fcCardCounter").textContent = `Card ${cardIndex + 1} of ${deckCards.length}`;
  document.getElementById("fcDeckMasteryText").textContent = `${masteredCount} / ${deckCards.length} mastered`;
  document.getElementById("fcDeckMasteryBar").style.width = `${pct}%`;

  const tag = entry.card.tag || "Boards";
  const tagClass = "fc-tag " + (tag.includes("NEET") ? "neet" : tag.includes("JEE") && tag.includes("Boards") ? "both" : tag.includes("JEE") ? "jee" : "boards");
  renderFormula(document.getElementById("fcFrontText"), entry.card.q);
  renderFormula(document.getElementById("fcBackText"), entry.card.a);
  const tf = document.getElementById("fcCardTagFront");
  const tb = document.getElementById("fcCardTagBack");
  if (tf) { tf.textContent = tag; tf.className = tagClass; }
  if (tb) { tb.textContent = tag; tb.className = tagClass; }

  const bm = Boolean(srs[entry.id]?.bookmark);
  const bmBtn = document.getElementById("fcBookmarkBtn");
  if (bmBtn) {
    bmBtn.textContent = bm ? "★ Saved" : "☆ Save";
    bmBtn.classList.toggle("is-mastered", bm);
  }
  document.getElementById("fcPrevBtn").disabled = cardIndex === 0;
}

function showDeckComplete() {
  const masteredCount = deckCards.filter((e) => mastery[e.id]).length;
  document.getElementById("fcStage").hidden = true;
  document.getElementById("fcControls").hidden = true;
  document.getElementById("fcSrsRow").hidden = true;
  document.getElementById("fcDoneView").hidden = false;
  document.getElementById("fcDoneSummary").textContent = `You mastered ${masteredCount} of ${deckCards.length} cards in this session.`;
  document.getElementById("fcReviewUnmasteredBtn").textContent =
    masteredCount < deckCards.length ? `Review Remaining (${deckCards.length - masteredCount})` : "Practice Again";
  document.getElementById("fcNextDeckBtn").textContent = isQueueMode ? "Done ✓" : "Next Chapter →";
}

window.sfFlashcards = {
  openDeck: (subject, chapterTitle, classLevel) => {
    const deck = findDeck(subject, chapterTitle, classLevel);
    if (deck) { launchDeck(deck); return true; }
    return false;
  },
  openSubject: (subject) => {
    if (!SUBJECT_ICONS[subject]) return;
    activeSubject = subject;
    activeLevelFilter = "all";
    syncStudioFilters();
    renderStudio();
    document.getElementById("flashcardsStudio")?.scrollIntoView({ behavior: "smooth", block: "start" });
  },
  hasDeck: (subject, chapterTitle, classLevel) => Boolean(findDeck(subject, chapterTitle, classLevel)),
  getDeckCardCount: (subject, chapterTitle, classLevel) => findDeck(subject, chapterTitle, classLevel)?.cards.length || 0,
  getSummary: () => {
    const all = getCardEntryList();
    return {
      totalCards: all.length,
      mastered: all.filter((e) => mastery[e.id]).length,
      dueCount: getDueCards().length,
      weakCount: getWeakOrBookmarkedCards().length,
      reviewedToday: revMeta.reviewedToday || 0
    };
  },
  mergeCloudMastery: (cloudMastery, cloudSrs, cloudMeta) => {
    if (cloudMastery && typeof cloudMastery === "object") mastery = { ...mastery, ...cloudMastery };
    if (cloudSrs && typeof cloudSrs === "object") srs = { ...srs, ...cloudSrs };
    if (cloudMeta && typeof cloudMeta === "object") {
      revMeta = {
        todayKey: cloudMeta.todayKey || revMeta.todayKey,
        reviewedToday: Math.max(revMeta.reviewedToday || 0, cloudMeta.reviewedToday || 0),
        totalReviewed: Math.max(revMeta.totalReviewed || 0, cloudMeta.totalReviewed || 0)
      };
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(mastery));
      localStorage.setItem(SRS_KEY, JSON.stringify(srs));
      localStorage.setItem(REV_META_KEY, JSON.stringify(revMeta));
    } catch {}
    renderStudio();
    renderReviseHub();
  },
  getMastery: () => ({ ...mastery }),
  getSrs: () => ({ ...srs }),
  getRevMeta: () => ({ ...revMeta })
};

mountReviseHub();
mountFlashcardsStudio();
mountFlashcardModal();

window.addEventListener("sf:page-change", (e) => {
  if (e.detail?.page === "subjects") renderStudio();
  if (e.detail?.page === "revise") { renderReviseHub(); renderSheets(); }
});
