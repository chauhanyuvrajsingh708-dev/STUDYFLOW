// StudyFlow Smart Notes — Multiple Subject-Wise Notes with Live LaTeX & Markdown Preview
// Automatically migrates any existing single note (#notesInput) so nothing is ever lost!
// Includes Search, Subject Filter, Pin, Word Count, Split/Toggle Preview, and "Turn into Flashcards (AI)"!

import { renderRichText } from "./formatter.js?v=1";

const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);
const SUBJECTS = ["General", "Physics", "Chemistry", "Mathematics", "Biology", "English", "Revision", "Other"];

let notesList = [];
let activeId = null;
let filterSub = "All";
let searchTerm = "";
let previewMode = false; // mobile toggle or split

function loadNotes() {
  const cloud = window.sfApp?.getMultiNotes?.();
  if (Array.isArray(cloud) && cloud.length > 0) {
    notesList = cloud;
  } else {
    const legacy = localStorage.getItem("sf_notes") || "";
    notesList = [{
      id: "note_initial",
      title: legacy.trim() ? "My Study Notes" : "Welcome Note",
      subject: "General",
      body: legacy || "### Quick Tips\n- Write formulas with `$E = mc^2$` or `$$\\frac{1}{2}mv^2$$`\n- Use **bold**, *italic*, and `- bullets`\n- Click **Preview** to render crisp LaTeX & formatting\n- Click **🃏 AI Flashcards** to convert any note into a flip deck!",
      pinned: true,
      updatedAt: Date.now()
    }];
  }
  activeId = notesList[0]?.id || null;
}

function persistNotes() {
  window.sfApp?.saveMultiNotes?.(notesList);
  const active = getActiveNote();
  const legacyEl = document.getElementById("notesInput");
  if (active && legacyEl) {
    legacyEl.value = active.body;
    localStorage.setItem("sf_notes", active.body);
  }
}

const getActiveNote = () => notesList.find((n) => n.id === activeId) || notesList[0] || null;

function mountSmartNotes() {
  const section = document.getElementById("notes");
  if (!section) return;
  loadNotes();

  // Keep #notesInput hidden for full backward compatibility with script.js cloud sync
  const legacyTextarea = document.getElementById("notesInput");
  if (legacyTextarea) legacyTextarea.hidden = true;
  const legacySaved = document.getElementById("savedLabel");

  const wrap = el("div", { id: "smartNotesApp", className: "sn-app" });
  wrap.innerHTML = `
    <div class="sn-header">
      <div>
        <p class="eyebrow">SMART MULTI-NOTES • MARKDOWN + LATEX</p>
        <h2>My Notes</h2>
      </div>
      <button type="button" class="primary-save-btn sf-inline-btn" id="snNewNoteBtn">+ New Note</button>
    </div>

    <div class="sn-layout">
      <aside class="sn-sidebar">
        <input type="text" id="snSearch" placeholder="Search notes...">
        <select id="snFilterSub" class="cursor-select">
          <option value="All">All Subjects</option>
          ${SUBJECTS.map((s) => `<option value="${s}">${s}</option>`).join("")}
        </select>
        <div id="snList" class="sn-list"></div>
      </aside>

      <div class="sn-editor-card">
        <div class="sn-toolbar">
          <input type="text" id="snTitleInput" placeholder="Note title..." maxlength="80">
          <select id="snSubjectSelect" class="cursor-select">
            ${SUBJECTS.map((s) => `<option value="${s}">${s}</option>`).join("")}
          </select>
          <button type="button" class="sound-pill-mini" id="snPinBtn" title="Pin note">📌</button>
          <button type="button" class="sound-pill-mini" id="snPreviewToggleBtn">👁 Preview</button>
          <button type="button" class="sound-pill-mini" id="snToCardsBtn" title="Generate AI flashcards from this note">🃏 AI Cards</button>
          <button type="button" class="sound-pill-mini" id="snDeleteBtn" title="Delete note">🗑</button>
        </div>

        <div class="sn-body-split" id="snBodySplit">
          <textarea id="snBodyInput" placeholder="Write notes here... Supports **bold**, *italic*, - lists, and $$\\frac{a}{b}$$ LaTeX!"></textarea>
          <div id="snPreviewPane" class="sn-preview-pane" hidden></div>
        </div>

        <div class="sn-footer">
          <span id="snWordCount">0 words</span>
          <span id="snSavedStatus">● Auto-save on</span>
        </div>
      </div>
    </div>
  `;

  if (legacySaved) legacySaved.hidden = true;
  section.append(wrap);

  // Events
  document.getElementById("snNewNoteBtn")?.addEventListener("click", () => {
    const n = {
      id: `note_${Date.now()}`,
      title: "Untitled Note",
      subject: filterSub !== "All" ? filterSub : "General",
      body: "",
      pinned: false,
      updatedAt: Date.now()
    };
    notesList.unshift(n);
    activeId = n.id;
    persistNotes();
    renderNotesList();
    renderEditor();
    document.getElementById("snTitleInput")?.focus();
  });

  document.getElementById("snSearch")?.addEventListener("input", (e) => {
    searchTerm = e.target.value.trim().toLowerCase();
    renderNotesList();
  });
  document.getElementById("snFilterSub")?.addEventListener("change", (e) => {
    filterSub = e.target.value;
    renderNotesList();
  });

  const onEdit = () => {
    const n = getActiveNote();
    if (!n) return;
    n.title = document.getElementById("snTitleInput").value;
    n.subject = document.getElementById("snSubjectSelect").value;
    n.body = document.getElementById("snBodyInput").value;
    n.updatedAt = Date.now();
    persistNotes();
    updateWordCount();
    renderPreview();
    renderNotesList();
    const st = document.getElementById("snSavedStatus");
    if (st) st.textContent = "☁ Saved";
  };

  document.getElementById("snTitleInput")?.addEventListener("input", onEdit);
  document.getElementById("snSubjectSelect")?.addEventListener("change", onEdit);
  document.getElementById("snBodyInput")?.addEventListener("input", onEdit);

  document.getElementById("snPinBtn")?.addEventListener("click", () => {
    const n = getActiveNote();
    if (!n) return;
    n.pinned = !n.pinned;
    persistNotes();
    renderNotesList();
    renderEditor();
  });

  document.getElementById("snPreviewToggleBtn")?.addEventListener("click", () => {
    previewMode = !previewMode;
    const pane = document.getElementById("snPreviewPane");
    const split = document.getElementById("snBodySplit");
    const btn = document.getElementById("snPreviewToggleBtn");
    if (pane) pane.hidden = !previewMode;
    split?.classList.toggle("show-preview", previewMode);
    if (btn) btn.textContent = previewMode ? "✎ Edit Only" : "👁 Preview";
    if (previewMode) renderPreview();
  });

  document.getElementById("snDeleteBtn")?.addEventListener("click", () => {
    const n = getActiveNote();
    if (!n) return;
    if (!confirm(`Delete note "${n.title || "Untitled"}"?`)) return;
    notesList = notesList.filter((x) => x.id !== n.id);
    if (!notesList.length) {
      notesList.push({ id: `note_${Date.now()}`, title: "Untitled Note", subject: "General", body: "", pinned: false, updatedAt: Date.now() });
    }
    activeId = notesList[0].id;
    persistNotes();
    renderNotesList();
    renderEditor();
    window.sfToast?.("Note deleted.", "info");
  });

  document.getElementById("snToCardsBtn")?.addEventListener("click", async () => {
    const n = getActiveNote();
    if (!n || !n.body.trim()) {
      window.sfToast?.("Write some note content first to generate flashcards.", "warn");
      return;
    }
    if (window.sfCustomCards?.generateFromText) {
      await window.sfCustomCards.generateFromText(n.subject, n.title || "My Note", n.body);
    } else {
      window.sfToast?.("Custom Flashcards module is still loading.", "info");
    }
  });

  renderNotesList();
  renderEditor();
}

function updateWordCount() {
  const n = getActiveNote();
  const words = (n?.body || "").trim().split(/\s+/).filter(Boolean).length;
  const elWc = document.getElementById("snWordCount");
  if (elWc) elWc.textContent = `${words} word${words === 1 ? "" : "s"}`;
}

function renderPreview() {
  const pane = document.getElementById("snPreviewPane");
  const n = getActiveNote();
  if (!pane || !n) return;
  pane.replaceChildren();
  renderRichText(pane, n.body || "*Nothing to preview yet.*");
}

function renderNotesList() {
  const listEl = document.getElementById("snList");
  if (!listEl) return;

  const sorted = [...notesList].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || Number(b.updatedAt || 0) - Number(a.updatedAt || 0));
  const filtered = sorted.filter((n) => {
    if (filterSub !== "All" && n.subject !== filterSub) return false;
    if (!searchTerm) return true;
    return String(n.title || "").toLowerCase().includes(searchTerm) || String(n.body || "").toLowerCase().includes(searchTerm);
  });

  if (!filtered.length) {
    listEl.replaceChildren(el("p", { className: "sf-muted", textContent: "No matching notes." }));
    return;
  }

  listEl.replaceChildren(
    ...filtered.map((n) => {
      const item = el("button", { type: "button", className: `sn-item${n.id === activeId ? " active" : ""}` });
      item.onclick = () => {
        activeId = n.id;
        renderNotesList();
        renderEditor();
      };
      const top = el("div", { className: "sn-item-top" });
      top.append(
        el("strong", { textContent: `${n.pinned ? "📌 " : ""}${n.title || "Untitled Note"}` }),
        el("span", { className: "fc-badge fc-badge-cls", textContent: n.subject || "General" })
      );
      const snippet = (n.body || "").replace(/\s+/g, " ").trim().slice(0, 62) || "Empty note…";
      item.append(top, el("small", { textContent: snippet }));
      return item;
    })
  );
}

function renderEditor() {
  const n = getActiveNote();
  if (!n) return;
  const ti = document.getElementById("snTitleInput");
  const su = document.getElementById("snSubjectSelect");
  const bi = document.getElementById("snBodyInput");
  const pb = document.getElementById("snPinBtn");
  if (ti) ti.value = n.title || "";
  if (su) su.value = SUBJECTS.includes(n.subject) ? n.subject : "General";
  if (bi) bi.value = n.body || "";
  if (pb) pb.classList.toggle("active", Boolean(n.pinned));
  updateWordCount();
  if (previewMode) renderPreview();
}

mountSmartNotes();
window.addEventListener("sf:cloud-hydrated", () => {
  loadNotes();
  renderNotesList();
  renderEditor();
});
