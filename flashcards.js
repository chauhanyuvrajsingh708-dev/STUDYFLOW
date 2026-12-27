import { PHYSICS_FLASHCARDS } from "./flashcards-physics.js?v=1";
import { CHEMISTRY_FLASHCARDS } from "./flashcards-chemistry.js?v=1";
import { MATHS_FLASHCARDS } from "./flashcards-maths.js?v=1";
import { ENGLISH_FLASHCARDS } from "./flashcards-english.js?v=1";

const ALL_DECKS = [
  ...PHYSICS_FLASHCARDS,
  ...CHEMISTRY_FLASHCARDS,
  ...MATHS_FLASHCARDS,
  ...ENGLISH_FLASHCARDS
];

const SUBJECT_ICONS = {
  Physics: "⚡",
  Chemistry: "⚗️",
  Mathematics: "∑",
  English: "📖"
};

const STORAGE_KEY = "sf_flashcard_mastery";

function loadMastery() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return raw && typeof raw === "object" ? raw : {};
  } catch {
    return {};
  }
}

let mastery = loadMastery();
let activeSubject = "Physics";
let activeClassFilter = "all";
let activeLevelFilter = "all";
let searchQuery = "";

// Modal state
let currentDeck = null;
let deckCards = [];
let cardIndex = 0;
let isFlipped = false;

const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);
const normalize = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

function makeDeckId(deck) {
  return `${deck.subject}_${deck.levelClass}_${normalize(deck.title).replace(/\s+/g, "_")}`;
}

function makeCardId(deck, originalIdx) {
  return `${makeDeckId(deck)}__${originalIdx}`;
}

function saveMastery() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mastery));
  } catch {}
  window.sfApp?.saveFlashcardProgress?.(mastery);
}

function getDeckMasteredCount(deck) {
  return deck.cards.reduce((acc, _c, idx) => acc + (mastery[makeCardId(deck, idx)] ? 1 : 0), 0);
}

function findDeck(subject, chapterTitle, classLevel) {
  const normTitle = normalize(chapterTitle);
  const pool = ALL_DECKS.filter((d) => d.subject === subject);

  // 1. Exact title match in same class
  let hit = pool.find((d) => d.levelClass === String(classLevel) && normalize(d.title) === normTitle);
  if (hit) return hit;

  // 2. Alias match in same class
  hit = pool.find(
    (d) =>
      d.levelClass === String(classLevel) &&
      Array.isArray(d.aliases) &&
      d.aliases.some((a) => normalize(a) === normTitle)
  );
  if (hit) return hit;

  // 3. Exact or alias match across classes
  hit = pool.find(
    (d) =>
      normalize(d.title) === normTitle ||
      (Array.isArray(d.aliases) && d.aliases.some((a) => normalize(a) === normTitle))
  );
  if (hit) return hit;

  // 4. Fuzzy substring match
  hit = pool.find((d) => {
    const dt = normalize(d.title);
    return (
      (dt.length > 4 && normTitle.includes(dt)) ||
      (normTitle.length > 4 && dt.includes(normTitle)) ||
      (Array.isArray(d.aliases) &&
        d.aliases.some((a) => {
          const na = normalize(a);
          return (na.length > 4 && normTitle.includes(na)) || (normTitle.length > 4 && na.includes(normTitle));
        }))
    );
  });
  return hit || null;
}

function deckMatchesLevel(deck, level) {
  if (level === "all") return true;
  if (level === "jee") return deck.isJee || deck.cards.some((c) => c.tag.includes("JEE"));
  if (level === "boards") return deck.cards.some((c) => c.tag.includes("Boards"));
  return true;
}

function filterDecks() {
  const q = normalize(searchQuery);
  return ALL_DECKS.filter((deck) => {
    if (deck.subject !== activeSubject) return false;
    if (activeClassFilter === "12" && deck.levelClass !== "12") return false;
    if (activeClassFilter === "11" && deck.levelClass !== "11") return false;
    if (activeClassFilter === "9-10" && !["9", "10"].includes(deck.levelClass)) return false;
    if (!deckMatchesLevel(deck, activeLevelFilter)) return false;
    if (!q) return true;
    return (
      normalize(deck.title).includes(q) ||
      (deck.aliases || []).some((a) => normalize(a).includes(q)) ||
      deck.cards.some((c) => normalize(c.q).includes(q) || normalize(c.a).includes(q))
    );
  });
}

/* =================================
   INJECT FLASHCARDS STUDIO INTO #subjects
================================= */
function mountFlashcardsStudio() {
  const subjectsSection = document.getElementById("subjects");
  if (!subjectsSection || document.getElementById("flashcardsStudio")) return;

  const studio = el("div", { id: "flashcardsStudio", className: "fc-studio" });
  studio.innerHTML = `
    <div class="fc-studio-head">
      <div>
        <p class="eyebrow">ACTIVE RECALL • BOARDS + JEE</p>
        <h3>🃏 Chapter Flashcards</h3>
        <p class="fc-sub">Short, crisp & exam-ready flashcards for Physics, Chemistry, Maths & English — every chapter separate.</p>
      </div>
      <div class="fc-mastery-pill" id="fcOverallMastery">
        <span id="fcMasteryLabel">0 / 0 mastered</span>
        <div class="fc-mastery-track"><div id="fcMasteryFill"></div></div>
      </div>
    </div>

    <div class="fc-subject-tabs" id="fcSubjectTabs">
      <button type="button" class="fc-tab active" data-fc-subject="Physics">⚡ Physics</button>
      <button type="button" class="fc-tab" data-fc-subject="Chemistry">⚗️ Chemistry</button>
      <button type="button" class="fc-tab" data-fc-subject="Mathematics">∑ Maths</button>
      <button type="button" class="fc-tab" data-fc-subject="English">📖 English</button>
    </div>

    <div class="fc-toolbar">
      <input type="text" id="fcSearch" placeholder="Search chapter or formula...">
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
      </div>
    </div>

    <div class="fc-deck-grid" id="fcDeckGrid"></div>
  `;

  subjectsSection.appendChild(studio);

  studio.querySelectorAll("[data-fc-subject]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeSubject = btn.dataset.fcSubject;
      studio.querySelectorAll("[data-fc-subject]").forEach((b) =>
        b.classList.toggle("active", b.dataset.fcSubject === activeSubject)
      );
      renderStudio();
    });
  });

  studio.querySelectorAll("[data-fc-class]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeClassFilter = btn.dataset.fcClass;
      studio.querySelectorAll("[data-fc-class]").forEach((b) =>
        b.classList.toggle("active", b.dataset.fcClass === activeClassFilter)
      );
      renderStudio();
    });
  });

  studio.querySelectorAll("[data-fc-level]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeLevelFilter = btn.dataset.fcLevel;
      studio.querySelectorAll("[data-fc-level]").forEach((b) =>
        b.classList.toggle("active", b.dataset.fcLevel === activeLevelFilter)
      );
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

  // Overall mastery across all decks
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
    grid.replaceChildren(el("p", { className: "sf-empty", textContent: "No matching flashcard decks found." }));
    return;
  }

  grid.replaceChildren(
    ...decks.map((deck) => {
      const done = getDeckMasteredCount(deck);
      const total = deck.cards.length;
      const pct = total ? Math.round((done / total) * 100) : 0;
      const hasJee = deck.isJee || deck.cards.some((c) => c.tag.includes("JEE"));
      const hasBoards = deck.cards.some((c) => c.tag.includes("Boards"));

      const card = el("button", { type: "button", className: "fc-deck-card" });
      card.addEventListener("click", () => launchDeck(deck));

      const top = el("div", { className: "fc-deck-top" });
      const badges = el("div", { className: "fc-deck-badges" });
      badges.append(el("span", { className: "fc-badge fc-badge-cls", textContent: `Class ${deck.levelClass}` }));
      if (hasBoards && hasJee) {
        badges.append(el("span", { className: "fc-badge fc-badge-both", textContent: "Boards + JEE" }));
      } else if (hasJee) {
        badges.append(el("span", { className: "fc-badge fc-badge-jee", textContent: "🚀 JEE" }));
      } else {
        badges.append(el("span", { className: "fc-badge fc-badge-boards", textContent: "Boards" }));
      }
      top.append(badges, el("span", { className: "fc-card-count", textContent: `${total} cards` }));

      const title = el("h4", { textContent: deck.title });

      const foot = el("div", { className: "fc-deck-foot" });
      const progWrap = el("div", { className: "fc-deck-prog-wrap" });
      const progMeta = el("div", { className: "fc-deck-prog-meta" });
      progMeta.append(
        el("span", { textContent: `${done}/${total} mastered` }),
        el("strong", { textContent: `${pct}%` })
      );
      const track = el("div", { className: "progress-track" });
      const fill = el("div", { className: "syllabus-bar-fill" });
      fill.style.width = `${pct}%`;
      track.append(fill);
      progWrap.append(progMeta, track);

      const cta = el("span", { className: "fc-deck-cta", textContent: pct === 100 ? "✓ Review →" : "Practice →" });
      foot.append(progWrap, cta);

      card.append(top, title, foot);
      return card;
    })
  );
}

/* =================================
   3D FLIP FLASHCARD MODAL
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
              <span class="fc-tag" id="fcCardTagFront">Boards + JEE</span>
            </div>
            <p class="fc-face-text" id="fcFrontText"></p>
            <span class="fc-tap-hint">Tap card or press Space to reveal ↻</span>
          </div>
          <div class="fc-face fc-back">
            <div class="fc-face-top">
              <span class="fc-face-label">ANSWER / KEY FORMULA</span>
              <span class="fc-tag" id="fcCardTagBack">Boards + JEE</span>
            </div>
            <p class="fc-face-text" id="fcBackText"></p>
            <span class="fc-tap-hint">Tap to flip back ↺</span>
          </div>
        </div>
      </div>

      <div class="fc-done-view" id="fcDoneView" hidden>
        <div class="fc-done-emoji">🎉</div>
        <h3>Deck Complete!</h3>
        <p id="fcDoneSummary">You reviewed every card in this chapter.</p>
        <div class="fc-done-actions">
          <button type="button" class="secondary-btn" id="fcReviewUnmasteredBtn">Review Remaining</button>
          <button type="button" class="primary-save-btn sf-inline-btn" id="fcNextDeckBtn">Next Chapter →</button>
        </div>
      </div>

      <div class="fc-controls" id="fcControls">
        <button type="button" class="fc-ctrl-btn" id="fcPrevBtn">← Prev</button>
        <button type="button" class="fc-ctrl-btn fc-master-btn" id="fcMasterBtn">○ Mark Mastered</button>
        <button type="button" class="fc-ctrl-btn fc-primary-btn" id="fcFlipBtn">Flip ↻</button>
        <button type="button" class="fc-ctrl-btn" id="fcNextBtn">Next →</button>
      </div>

      <div class="fc-utility-row">
        <button type="button" class="fc-util-btn" id="fcShuffleBtn">🔀 Shuffle</button>
        <button type="button" class="fc-util-btn" id="fcResetDeckBtn">↺ Reset Mastery</button>
        <span class="fc-keys-hint">Keys: Space flip · ←/→ nav · M mastered</span>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  const closeModal = () => {
    modal.hidden = true;
    renderStudio();
  };
  document.getElementById("closeFcModal")?.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });

  const flip = () => {
    if (!currentDeck || document.getElementById("fcDoneView")?.hidden === false) return;
    isFlipped = !isFlipped;
    document.getElementById("fcFlipCard")?.classList.toggle("is-flipped", isFlipped);
  };

  document.getElementById("fcFlipCard")?.addEventListener("click", flip);
  document.getElementById("fcFlipBtn")?.addEventListener("click", flip);

  document.getElementById("fcPrevBtn")?.addEventListener("click", () => {
    if (!deckCards.length) return;
    if (!document.getElementById("fcDoneView").hidden) {
      document.getElementById("fcDoneView").hidden = true;
      document.getElementById("fcStage").hidden = false;
      document.getElementById("fcControls").hidden = false;
      cardIndex = deckCards.length - 1;
    } else if (cardIndex > 0) {
      cardIndex--;
    }
    renderActiveCard();
  });

  document.getElementById("fcNextBtn")?.addEventListener("click", () => {
    if (!deckCards.length) return;
    if (cardIndex < deckCards.length - 1) {
      cardIndex++;
      renderActiveCard();
    } else {
      showDeckComplete();
    }
  });

  document.getElementById("fcMasterBtn")?.addEventListener("click", () => toggleMastered());

  document.getElementById("fcShuffleBtn")?.addEventListener("click", () => {
    if (!currentDeck) return;
    for (let i = deckCards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deckCards[i], deckCards[j]] = [deckCards[j], deckCards[i]];
    }
    cardIndex = 0;
    document.getElementById("fcDoneView").hidden = true;
    document.getElementById("fcStage").hidden = false;
    document.getElementById("fcControls").hidden = false;
    renderActiveCard();
  });

  document.getElementById("fcResetDeckBtn")?.addEventListener("click", () => {
    if (!currentDeck) return;
    currentDeck.cards.forEach((_c, idx) => delete mastery[makeCardId(currentDeck, idx)]);
    saveMastery();
    cardIndex = 0;
    document.getElementById("fcDoneView").hidden = true;
    document.getElementById("fcStage").hidden = false;
    document.getElementById("fcControls").hidden = false;
    renderActiveCard();
    renderStudio();
  });

  document.getElementById("fcReviewUnmasteredBtn")?.addEventListener("click", () => {
    if (!currentDeck) return;
    const remaining = currentDeck.cards
      .map((card, idx) => ({ card, idx }))
      .filter(({ idx }) => !mastery[makeCardId(currentDeck, idx)]);
    deckCards = remaining.length
      ? remaining
      : currentDeck.cards.map((card, idx) => ({ card, idx }));
    cardIndex = 0;
    document.getElementById("fcDoneView").hidden = true;
    document.getElementById("fcStage").hidden = false;
    document.getElementById("fcControls").hidden = false;
    renderActiveCard();
  });

  document.getElementById("fcNextDeckBtn")?.addEventListener("click", () => {
    if (!currentDeck) return;
    const siblings = ALL_DECKS.filter((d) => d.subject === currentDeck.subject);
    const idx = siblings.indexOf(currentDeck);
    const next = siblings[(idx + 1) % siblings.length];
    if (next) launchDeck(next);
  });

  document.addEventListener("keydown", (e) => {
    if (modal.hidden) return;
    if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
    if (e.code === "Space") {
      e.preventDefault();
      flip();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      document.getElementById("fcNextBtn")?.click();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      document.getElementById("fcPrevBtn")?.click();
    } else if (e.key.toLowerCase() === "m") {
      e.preventDefault();
      toggleMastered();
    } else if (e.key === "Escape") {
      closeModal();
    }
  });
}

function toggleMastered() {
  if (!currentDeck || !deckCards[cardIndex]) return;
  const { idx } = deckCards[cardIndex];
  const key = makeCardId(currentDeck, idx);
  if (mastery[key]) delete mastery[key];
  else mastery[key] = true;
  saveMastery();
  renderActiveCard(true);
  renderStudio();
}

function launchDeck(deck) {
  mountFlashcardModal();
  currentDeck = deck;
  deckCards = deck.cards.map((card, idx) => ({ card, idx }));
  cardIndex = 0;
  isFlipped = false;

  const icon = SUBJECT_ICONS[deck.subject] || "📘";
  document.getElementById("fcModalMeta").textContent =
    `${deck.subject.toUpperCase()} • CLASS ${deck.levelClass}` + (deck.isJee ? " • JEE EXTRA" : " • BOARDS + JEE");
  document.getElementById("fcModalTitle").textContent = `${icon} ${deck.title}`;
  document.getElementById("fcDoneView").hidden = true;
  document.getElementById("fcStage").hidden = false;
  document.getElementById("fcControls").hidden = false;

  renderActiveCard();
  document.getElementById("flashcardModal").hidden = false;
}

function renderActiveCard(keepFlip = false) {
  if (!currentDeck || !deckCards.length) return;
  const entry = deckCards[cardIndex];
  const totalInDeck = currentDeck.cards.length;
  const masteredCount = getDeckMasteredCount(currentDeck);
  const pct = totalInDeck ? Math.round((masteredCount / totalInDeck) * 100) : 0;

  if (!keepFlip) {
    isFlipped = false;
    document.getElementById("fcFlipCard")?.classList.remove("is-flipped");
  }

  document.getElementById("fcCardCounter").textContent = `Card ${cardIndex + 1} of ${deckCards.length}`;
  document.getElementById("fcDeckMasteryText").textContent = `${masteredCount} / ${totalInDeck} mastered`;
  document.getElementById("fcDeckMasteryBar").style.width = `${pct}%`;

  const tag = entry.card.tag || "Boards + JEE";
  const tagClass = "fc-tag " + (tag.includes("JEE") && tag.includes("Boards") ? "both" : tag.includes("JEE") ? "jee" : "boards");

  document.getElementById("fcFrontText").textContent = entry.card.q;
  document.getElementById("fcBackText").textContent = entry.card.a;
  const tf = document.getElementById("fcCardTagFront");
  const tb = document.getElementById("fcCardTagBack");
  if (tf) { tf.textContent = tag; tf.className = tagClass; }
  if (tb) { tb.textContent = tag; tb.className = tagClass; }

  const isDone = Boolean(mastery[makeCardId(currentDeck, entry.idx)]);
  const masterBtn = document.getElementById("fcMasterBtn");
  if (masterBtn) {
    masterBtn.textContent = isDone ? "✓ Mastered" : "○ Mark Mastered";
    masterBtn.classList.toggle("is-mastered", isDone);
  }
  const prevBtn = document.getElementById("fcPrevBtn");
  if (prevBtn) prevBtn.disabled = cardIndex === 0;
}

function showDeckComplete() {
  const masteredCount = getDeckMasteredCount(currentDeck);
  const totalInDeck = currentDeck.cards.length;
  document.getElementById("fcStage").hidden = true;
  document.getElementById("fcControls").hidden = true;
  document.getElementById("fcDoneView").hidden = false;
  document.getElementById("fcDoneSummary").textContent =
    `You mastered ${masteredCount} of ${totalInDeck} cards in "${currentDeck.title}".`;
  document.getElementById("fcReviewUnmasteredBtn").textContent =
    masteredCount < totalInDeck ? `Review Remaining (${totalInDeck - masteredCount})` : "Practice All Again";
}

/* =================================
   PUBLIC API & CLOUD SYNC HOOK
================================= */
window.sfFlashcards = {
  openDeck: (subject, chapterTitle, classLevel) => {
    const deck = findDeck(subject, chapterTitle, classLevel);
    if (deck) {
      launchDeck(deck);
      return true;
    }
    return false;
  },
  openSubject: (subject) => {
    if (!SUBJECT_ICONS[subject]) return;
    activeSubject = subject;
    const studio = document.getElementById("flashcardsStudio");
    studio?.querySelectorAll("[data-fc-subject]").forEach((b) =>
      b.classList.toggle("active", b.dataset.fcSubject === activeSubject)
    );
    renderStudio();
    studio?.scrollIntoView({ behavior: "smooth", block: "start" });
  },
  hasDeck: (subject, chapterTitle, classLevel) => Boolean(findDeck(subject, chapterTitle, classLevel)),
  getDeckCardCount: (subject, chapterTitle, classLevel) => findDeck(subject, chapterTitle, classLevel)?.cards.length || 0,
  getSubjectSummary: (subject) => {
    const decks = ALL_DECKS.filter((d) => d.subject === subject);
    const cards = decks.reduce((s, d) => s + d.cards.length, 0);
    const mastered = decks.reduce((s, d) => s + getDeckMasteredCount(d), 0);
    return { decks: decks.length, cards, mastered };
  },
  mergeCloudMastery: (cloudObj) => {
    if (!cloudObj || typeof cloudObj !== "object") return;
    mastery = { ...mastery, ...cloudObj };
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(mastery)); } catch {}
    renderStudio();
  },
  getMastery: () => ({ ...mastery })
};

mountFlashcardsStudio();
mountFlashcardModal();

window.addEventListener("sf:page-change", (e) => {
  if (e.detail?.page === "subjects") renderStudio();
});
