// StudyFlow Custom Flashcards (Manual + AI-Generated!)
// Lets students build their own chapter decks, add/delete cards manually,
// convert any Smart Note or topic into flashcards using Study AI,
// and save Mistake Notebook entries straight into playable 3D Flip Decks!

import { renderRichText } from "./formatter.js?v=1";

const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);
const SUBJECTS = ["Physics", "Chemistry", "Mathematics", "Biology", "English", "Other"];

let decks = [];
let activeDeck = null;
let deckIdx = 0;
let isFlipped = false;

function getDecks() {
  const d = window.sfApp?.getCustomDecks?.();
  return Array.isArray(d) ? d : [];
}

function saveDecks(next) {
  decks = next;
  window.sfApp?.saveCustomDecks?.(next);
  renderCustomStudio();
}

function findOrCreateDeck(subject, title) {
  const list = [...getDecks()];
  let hit = list.find((d) => d.subject === subject && d.title.toLowerCase() === title.toLowerCase());
  if (!hit) {
    hit = { id: `cd_${Date.now()}`, subject, title, cards: [], createdAt: Date.now() };
    list.unshift(hit);
    saveDecks(list);
  }
  return hit;
}

function addCardToDeck(subject, title, q, a, tag = "Custom") {
  const list = [...getDecks()];
  let hit = list.find((d) => d.subject === subject && d.title.toLowerCase() === title.toLowerCase());
  if (!hit) {
    hit = { id: `cd_${Date.now()}`, subject, title, cards: [], createdAt: Date.now() };
    list.unshift(hit);
  }
  hit.cards.push({ q: String(q || "").trim(), a: String(a || "").trim(), tag });
  saveDecks(list);
  return hit;
}

function mountCustomStudio() {
  // Mount cleanly inside #subjects (right below built-in flashcards studio if present)
  const host = document.getElementById("subjects");
  if (!host || document.getElementById("customCardsStudio")) return;

  const box = el("div", { id: "customCardsStudio", className: "fc-studio cc-studio" });
  box.innerHTML = `
    <div class="fc-studio-head">
      <div>
        <p class="eyebrow">YOUR PERSONAL DECKS • MANUAL + AI</p>
        <h3>✨ My Custom Flashcards</h3>
        <p class="fc-sub">Create your own flashcards, save mistakes as cards, or let Study AI turn any topic or note into a crisp deck.</p>
      </div>
      <div class="sf-row" style="margin-top:0">
        <button type="button" class="sound-pill-mini" id="ccOpenAiBtn">✦ AI Generate</button>
        <button type="button" class="primary-save-btn sf-inline-btn" id="ccOpenAddBtn">+ Add Card</button>
      </div>
    </div>

    <div id="ccDeckGrid" class="fc-deck-grid"></div>
  `;
  host.append(box);

  document.getElementById("ccOpenAddBtn")?.addEventListener("click", () => openAddModal());
  document.getElementById("ccOpenAiBtn")?.addEventListener("click", () => openAiModal());

  mountModals();
  renderCustomStudio();
}

function mountModals() {
  // 1. Add Manual Card Modal
  if (!document.getElementById("ccAddModal")) {
    const m = el("div", { id: "ccAddModal", className: "sf-modal", hidden: true });
    m.innerHTML = `
      <div class="sf-modal-card edit-modal-card">
        <div class="sf-modal-head">
          <div><p class="eyebrow">CUSTOM FLASHCARD</p><h3>Add a Card</h3></div>
          <button type="button" class="modal-close-btn" id="ccAddClose">×</button>
        </div>
        <div class="edit-form-grid">
          <div class="edit-field">
            <label for="ccSub">Subject</label>
            <select id="ccSub">${SUBJECTS.map((s) => `<option>${s}</option>`).join("")}</select>
          </div>
          <div class="edit-field">
            <label for="ccDeckTitle">Deck / Chapter Name</label>
            <input type="text" id="ccDeckTitle" placeholder="e.g. Electrostatics Traps" maxlength="60">
          </div>
        </div>
        <div class="edit-field" style="margin-top:10px">
          <label for="ccQ">Front (Question / Formula Prompt)</label>
          <textarea id="ccQ" rows="2" placeholder="e.g. Condition for pure rolling on an incline?" maxlength="350"></textarea>
        </div>
        <div class="edit-field" style="margin-top:10px">
          <label for="ccA">Back (Answer / Key Takeaway)</label>
          <textarea id="ccA" rows="3" placeholder="e.g. v = ωR and static friction f ≤ μ_s N" maxlength="500"></textarea>
        </div>
        <div class="sf-row" style="margin-top:14px">
          <button type="button" class="primary-save-btn sf-inline-btn" id="ccSaveCardBtn">Save Card</button>
          <button type="button" class="secondary-btn" id="ccAddCancel">Cancel</button>
        </div>
      </div>
    `;
    document.body.append(m);
    const close = () => { m.hidden = true; };
    document.getElementById("ccAddClose")?.addEventListener("click", close);
    document.getElementById("ccAddCancel")?.addEventListener("click", close);
    m.addEventListener("click", (e) => { if (e.target === m) close(); });
    document.getElementById("ccSaveCardBtn")?.addEventListener("click", () => {
      const sub = document.getElementById("ccSub").value;
      const title = (document.getElementById("ccDeckTitle").value || "").trim() || "My Deck";
      const q = (document.getElementById("ccQ").value || "").trim();
      const a = (document.getElementById("ccA").value || "").trim();
      if (!q || !a) return window.sfToast?.("Fill both Question and Answer.", "warn");
      addCardToDeck(sub, title, q, a, "Custom");
      document.getElementById("ccQ").value = "";
      document.getElementById("ccA").value = "";
      window.sfToast?.("Flashcard saved!", "success", `${sub} · ${title}`);
      close();
    });
  }

  // 2. AI Flashcard Generator Modal
  if (!document.getElementById("ccAiModal")) {
    const m = el("div", { id: "ccAiModal", className: "sf-modal", hidden: true });
    m.innerHTML = `
      <div class="sf-modal-card edit-modal-card">
        <div class="sf-modal-head">
          <div><p class="eyebrow">POWERED BY STUDY AI</p><h3>✦ Generate Flashcards</h3></div>
          <button type="button" class="modal-close-btn" id="ccAiClose">×</button>
        </div>
        <div class="edit-form-grid">
          <div class="edit-field">
            <label for="ccAiSub">Subject</label>
            <select id="ccAiSub">${SUBJECTS.map((s) => `<option>${s}</option>`).join("")}</select>
          </div>
          <div class="edit-field">
            <label for="ccAiTitle">Deck Name</label>
            <input type="text" id="ccAiTitle" placeholder="e.g. Haloalkanes Reactions" maxlength="60">
          </div>
        </div>
        <div class="edit-field" style="margin-top:10px">
          <label for="ccAiCount">Number of Cards</label>
          <select id="ccAiCount">
            <option value="5">5 crisp cards</option>
            <option value="8" selected>8 crisp cards</option>
            <option value="12">12 crisp cards</option>
          </select>
        </div>
        <div class="edit-field" style="margin-top:10px">
          <label for="ccAiInput">Topic or Paste Notes</label>
          <textarea id="ccAiInput" rows="4" placeholder="Paste your notes OR write a topic (e.g. 'Thermodynamics Class 11 JEE key formulas and exceptions')"></textarea>
        </div>
        <div class="sf-row" style="margin-top:14px">
          <button type="button" class="primary-save-btn sf-inline-btn" id="ccAiRunBtn">✦ Generate Deck</button>
          <span id="ccAiStatus" class="sf-muted"></span>
        </div>
      </div>
    `;
    document.body.append(m);
    const close = () => { m.hidden = true; };
    document.getElementById("ccAiClose")?.addEventListener("click", close);
    m.addEventListener("click", (e) => { if (e.target === m) close(); });
    document.getElementById("ccAiRunBtn")?.addEventListener("click", async () => {
      const sub = document.getElementById("ccAiSub").value;
      const title = (document.getElementById("ccAiTitle").value || "").trim() || `${sub} AI Deck`;
      const text = (document.getElementById("ccAiInput").value || "").trim();
      const count = Number(document.getElementById("ccAiCount").value || 8);
      if (!text) return window.sfToast?.("Enter a topic or paste some notes first.", "warn");
      await generateFromText(sub, title, text, count);
    });
  }

  // 3. Play Custom Deck Modal (3D Flip!)
  if (!document.getElementById("ccPlayModal")) {
    const m = el("div", { id: "ccPlayModal", className: "sf-modal", hidden: true });
    m.innerHTML = `
      <div class="sf-modal-card fc-modal-card">
        <div class="sf-modal-head">
          <div>
            <p class="eyebrow" id="ccPlayMeta">CUSTOM DECK</p>
            <h3 id="ccPlayTitle">My Deck</h3>
          </div>
          <button type="button" class="modal-close-btn" id="ccPlayClose">×</button>
        </div>
        <div class="fc-modal-progress">
          <div class="syllabus-progress-top">
            <span id="ccPlayCounter">Card 1 / 1</span>
            <button type="button" class="sound-pill-mini" id="ccDelCardBtn">🗑 Delete Card</button>
          </div>
        </div>
        <div class="fc-stage">
          <div class="fc-flip-card" id="ccFlipCard" role="button" tabindex="0">
            <div class="fc-face fc-front">
              <div class="fc-face-top"><span class="fc-face-label">QUESTION</span><span class="fc-tag both" id="ccTagFront">Custom</span></div>
              <div class="fc-face-text" id="ccFrontBody"></div>
              <span class="fc-tap-hint">Tap to flip ↻</span>
            </div>
            <div class="fc-face fc-back">
              <div class="fc-face-top"><span class="fc-face-label">ANSWER</span><span class="fc-tag boards" id="ccTagBack">Custom</span></div>
              <div class="fc-face-text" id="ccBackBody"></div>
              <span class="fc-tap-hint">Tap to flip back ↺</span>
            </div>
          </div>
        </div>
        <div class="fc-controls">
          <button type="button" class="fc-ctrl-btn" id="ccPrevBtn">← Prev</button>
          <button type="button" class="fc-ctrl-btn" id="ccAddMoreBtn">+ Add Card</button>
          <button type="button" class="fc-ctrl-btn fc-primary-btn" id="ccFlipBtn">Flip ↻</button>
          <button type="button" class="fc-ctrl-btn" id="ccNextBtn">Next →</button>
        </div>
      </div>
    `;
    document.body.append(m);
    const close = () => { m.hidden = true; renderCustomStudio(); };
    document.getElementById("ccPlayClose")?.addEventListener("click", close);
    m.addEventListener("click", (e) => { if (e.target === m) close(); });

    const doFlip = () => {
      isFlipped = !isFlipped;
      document.getElementById("ccFlipCard")?.classList.toggle("is-flipped", isFlipped);
    };
    document.getElementById("ccFlipCard")?.addEventListener("click", doFlip);
    document.getElementById("ccFlipBtn")?.addEventListener("click", doFlip);
    document.getElementById("ccPrevBtn")?.addEventListener("click", () => {
      if (deckIdx > 0) { deckIdx--; renderPlayCard(); }
    });
    document.getElementById("ccNextBtn")?.addEventListener("click", () => {
      if (activeDeck && deckIdx < activeDeck.cards.length - 1) { deckIdx++; renderPlayCard(); }
    });
    document.getElementById("ccAddMoreBtn")?.addEventListener("click", () => {
      if (!activeDeck) return;
      openAddModal(activeDeck.subject, activeDeck.title);
    });
    document.getElementById("ccDelCardBtn")?.addEventListener("click", () => {
      if (!activeDeck || !activeDeck.cards.length) return;
      const list = [...getDecks()];
      const d = list.find((x) => x.id === activeDeck.id);
      if (!d) return;
      d.cards.splice(deckIdx, 1);
      const filtered = d.cards.length ? list : list.filter((x) => x.id !== d.id);
      saveDecks(filtered);
      if (!d.cards.length) { m.hidden = true; window.sfToast?.("Empty deck removed.", "info"); return; }
      activeDeck = d;
      deckIdx = Math.max(0, Math.min(deckIdx, d.cards.length - 1));
      renderPlayCard();
    });
  }
}

function openAddModal(subject = "Physics", title = "") {
  mountModals();
  document.getElementById("ccSub").value = SUBJECTS.includes(subject) ? subject : "Other";
  document.getElementById("ccDeckTitle").value = title;
  document.getElementById("ccAddModal").hidden = false;
}

function openAiModal(subject = "Physics", title = "", body = "") {
  mountModals();
  document.getElementById("ccAiSub").value = SUBJECTS.includes(subject) ? subject : "Other";
  document.getElementById("ccAiTitle").value = title;
  document.getElementById("ccAiInput").value = body;
  document.getElementById("ccAiStatus").textContent = "";
  document.getElementById("ccAiModal").hidden = false;
}

async function generateFromText(subject, title, sourceText, count = 8) {
  mountModals();
  const modal = document.getElementById("ccAiModal");
  const status = document.getElementById("ccAiStatus");
  const btn = document.getElementById("ccAiRunBtn");
  modal.hidden = false;
  document.getElementById("ccAiSub").value = SUBJECTS.includes(subject) ? subject : "Other";
  document.getElementById("ccAiTitle").value = title;
  document.getElementById("ccAiInput").value = sourceText;
  if (btn) btn.disabled = true;
  if (status) status.textContent = "Generating crisp flashcards with Study AI…";

  if (!window.askAI) {
    if (status) status.textContent = "Study AI is still loading. Try again in a moment.";
    if (btn) btn.disabled = false;
    return;
  }

  const prompt =
    `Create exactly ${count} ultra-crisp, exam-ready flashcards for ${subject} ("${title}") from the content below. ` +
    `Return ONLY valid JSON inside a \`\`\`json code block: ` +
    `{"cards":[{"q":"short question/formula prompt","a":"concise 1-2 line answer","tag":"Boards + JEE"}]}\n\n` +
    `Content:\n${sourceText.slice(0, 6000)}`;

  try {
    const raw = await window.askAI(prompt, null, { useHistory: false, maxOutputTokens: 1200 });
    const match = String(raw || "").match(/```(?:json)?\s*([\s\S]*?)```/i) || String(raw || "").match(/(\{[\s\S]*"cards"\s*:\s*\[[\s\S]*\]\s*\})/);
    if (!match) throw new Error("Could not parse AI cards. Try again with a shorter note.");
    const parsed = JSON.parse(match[1]);
    const cards = Array.isArray(parsed.cards)
      ? parsed.cards.filter((c) => c && c.q && c.a).slice(0, 20).map((c) => ({
          q: String(c.q).slice(0, 300),
          a: String(c.a).slice(0, 450),
          tag: String(c.tag || "AI Generated").slice(0, 24)
        }))
      : [];
    if (!cards.length) throw new Error("No cards generated.");

    const list = [...getDecks()];
    const newDeck = { id: `cd_${Date.now()}`, subject, title, cards, createdAt: Date.now() };
    list.unshift(newDeck);
    saveDecks(list);
    modal.hidden = true;
    window.sfToast?.(`Created ${cards.length} AI flashcards!`, "success", title);
    playDeck(newDeck);
  } catch (err) {
    if (status) status.textContent = err?.message || "Generation failed.";
    window.sfToast?.("AI flashcard generation failed.", "error", err?.message || "");
  } finally {
    if (btn) btn.disabled = false;
  }
}

function playDeck(deck) {
  if (!deck || !deck.cards.length) return;
  mountModals();
  activeDeck = deck;
  deckIdx = 0;
  isFlipped = false;
  document.getElementById("ccPlayMeta").textContent = `${deck.subject.toUpperCase()} • CUSTOM DECK`;
  document.getElementById("ccPlayTitle").textContent = `✨ ${deck.title}`;
  renderPlayCard();
  document.getElementById("ccPlayModal").hidden = false;
}

function renderPlayCard() {
  if (!activeDeck || !activeDeck.cards[deckIdx]) return;
  isFlipped = false;
  document.getElementById("ccFlipCard")?.classList.remove("is-flipped");
  const c = activeDeck.cards[deckIdx];
  document.getElementById("ccPlayCounter").textContent = `Card ${deckIdx + 1} of ${activeDeck.cards.length}`;
  document.getElementById("ccTagFront").textContent = c.tag || "Custom";
  document.getElementById("ccTagBack").textContent = c.tag || "Custom";
  const fb = document.getElementById("ccFrontBody");
  const bb = document.getElementById("ccBackBody");
  if (fb) { fb.replaceChildren(); renderRichText(fb, c.q); }
  if (bb) { bb.replaceChildren(); renderRichText(bb, c.a); }
  document.getElementById("ccPrevBtn").disabled = deckIdx === 0;
  document.getElementById("ccNextBtn").disabled = deckIdx >= activeDeck.cards.length - 1;
}

function renderCustomStudio() {
  const grid = document.getElementById("ccDeckGrid");
  if (!grid) return;
  decks = getDecks();
  if (!decks.length) {
    grid.innerHTML = `<p class="sf-empty">No custom decks yet. Click <strong>+ Add Card</strong> or <strong>✦ AI Generate</strong> to build your own!</p>`;
    return;
  }
  grid.replaceChildren(
    ...decks.map((d) => {
      const card = el("div", { className: "fc-deck-card cc-deck-card" });
      card.onclick = () => playDeck(d);
      const top = el("div", { className: "fc-deck-top" });
      const b = el("div", { className: "fc-deck-badges" });
      b.append(
        el("span", { className: "fc-badge fc-badge-cls", textContent: d.subject }),
        el("span", { className: "fc-badge fc-badge-both", textContent: "Custom" })
      );
      const del = el("button", { type: "button", className: "sound-pill-mini", textContent: "🗑" });
      del.title = "Delete deck";
      del.onclick = (e) => {
        e.stopPropagation();
        if (!confirm(`Delete deck "${d.title}"?`)) return;
        saveDecks(getDecks().filter((x) => x.id !== d.id));
      };
      top.append(b, del);
      const foot = el("div", { className: "fc-deck-foot" });
      foot.append(
        el("span", { className: "fc-card-count", textContent: `${d.cards.length} card${d.cards.length === 1 ? "" : "s"}` }),
        el("span", { className: "fc-deck-cta", textContent: "Practice →" })
      );
      card.append(
        top,
        el("h4", { textContent: d.title }),
        foot
      );
      return card;
    })
  );
}

mountCustomStudio();
window.addEventListener("sf:cloud-hydrated", renderCustomStudio);
window.addEventListener("sf:page-change", (e) => {
  if (e.detail?.page === "subjects") renderCustomStudio();
});

window.sfCustomCards = {
  addCardToDeck,
  findOrCreateDeck,
  openAddModal,
  openAiModal,
  generateFromText
};
