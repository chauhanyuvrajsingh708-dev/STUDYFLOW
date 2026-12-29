// StudyFlow Mock Test Score & Mistake Tracker (#mocks)
// Log JEE (/300), NEET (/720), Boards (/80 or custom) tests with subject split,
// view score/accuracy SVG trend charts, and maintain a Mistake Notebook
// connected to Planner, Study AI, and Custom Flashcards!

const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);

const EXAM_MODES = {
  "JEE Main": { max: 300, negPerWrong: 1, subjects: ["Physics", "Chemistry", "Mathematics"] },
  "NEET UG":  { max: 720, negPerWrong: 1, subjects: ["Physics", "Chemistry", "Biology"] },
  "Boards":   { max: 80,  negPerWrong: 0, subjects: ["Physics", "Chemistry", "Mathematics", "English"] },
  "Custom":   { max: 100, negPerWrong: 0, subjects: ["Physics", "Chemistry", "Mathematics", "Biology", "English"] }
};

const MISTAKE_TAGS = ["Silly Mistake", "Concept Gap", "Forgot Formula", "Time Pressure"];
const TAG_COLORS = {
  "Silly Mistake": "#fbbf24",
  "Concept Gap": "#f87171",
  "Forgot Formula": "#a78bfa",
  "Time Pressure": "#38bdf8"
};

let activeTab = "scores"; // "scores" | "mistakes"
let mistakeFilterTag = "all";
let mistakeFilterSub = "all";
let pendingPhotoDataUrl = "";

const page = document.getElementById("mocks");
if (page) {
  const todayIso = new Date().toISOString().slice(0, 10);
  page.innerHTML = `
    <div class="section-header">
      <div>
        <p class="eyebrow">TRACK RESULTS, NOT JUST EFFORT</p>
        <h1>🎯 Mocks & Mistakes</h1>
        <p>Log JEE, NEET, or Board mock scores, visualize your growth, and turn wrong questions into flashcards.</p>
      </div>
    </div>

    <div class="sf-row sf-filter-row" id="mkTabs">
      <button type="button" class="sound-pill active" data-mk-tab="scores">📊 Mock Scores</button>
      <button type="button" class="sound-pill" data-mk-tab="mistakes">🧠 Mistake Notebook <span id="mkMistakeBadge" class="nav-badge" hidden>0</span></button>
    </div>

    <!-- MOCK SCORES TAB -->
    <div id="mkPaneScores">
      <div class="analytics-grid" id="mkKpis"></div>

      <div class="sf-card" id="mkChartCard">
        <h3>Score Trend (%)</h3>
        <div id="mkTrendChart" class="mk-trend-wrap"></div>
      </div>

      <div class="sf-card">
        <h3>Log a Mock Test</h3>
        <div class="edit-form-grid">
          <div class="edit-field">
            <label for="mkExamType">Exam Pattern</label>
            <select id="mkExamType">
              <option value="JEE Main">🚀 JEE Main (/300)</option>
              <option value="NEET UG">🩺 NEET UG (/720)</option>
              <option value="Boards">📚 Boards (/80)</option>
              <option value="Custom">✨ Custom</option>
            </select>
          </div>
          <div class="edit-field">
            <label for="mkTitle">Test Name</label>
            <input type="text" id="mkTitle" placeholder="e.g. Full Syllabus Mock #4" maxlength="60">
          </div>
          <div class="edit-field">
            <label for="mkDate">Date</label>
            <input type="date" id="mkDate" value="${todayIso}">
          </div>
          <div class="edit-field">
            <label for="mkMax">Max Marks</label>
            <input type="number" id="mkMax" min="10" max="2000" value="300">
          </div>
          <div class="edit-field">
            <label for="mkScore">Marks Scored</label>
            <input type="number" id="mkScore" min="0" max="2000" placeholder="e.g. 214">
          </div>
          <div class="edit-field">
            <label for="mkCorrect">Correct Qs</label>
            <input type="number" id="mkCorrect" min="0" max="500" placeholder="e.g. 56">
          </div>
          <div class="edit-field">
            <label for="mkWrong">Wrong Qs</label>
            <input type="number" id="mkWrong" min="0" max="500" placeholder="e.g. 10">
          </div>
          <div class="edit-field">
            <label for="mkNeg">Negative Marks Lost</label>
            <input type="number" id="mkNeg" min="0" max="500" value="0">
          </div>
        </div>
        <div class="edit-field" style="margin-top:10px">
          <label for="mkBreakdown">Subject Breakdown / Notes (optional)</label>
          <input type="text" id="mkBreakdown" placeholder="e.g. Phy 68 · Chem 82 · Maths 64 — Silly calc errors in integration" maxlength="160">
        </div>
        <div class="sf-row" style="margin-top:12px">
          <button type="button" class="primary-save-btn sf-inline-btn" id="mkSaveBtn">+ Save Mock Test</button>
        </div>
      </div>

      <div class="sf-card">
        <h3>Test History</h3>
        <div id="mkHistoryList" class="mk-list"></div>
      </div>
    </div>

    <!-- MISTAKE NOTEBOOK TAB -->
    <div id="mkPaneMistakes" hidden>
      <div class="sf-card">
        <h3>Log a Mistake</h3>
        <div class="edit-form-grid">
          <div class="edit-field">
            <label for="msSubject">Subject</label>
            <select id="msSubject">
              <option>Physics</option>
              <option>Chemistry</option>
              <option>Mathematics</option>
              <option>Biology</option>
              <option>English</option>
              <option>Other</option>
            </select>
          </div>
          <div class="edit-field">
            <label for="msChapter">Chapter / Topic</label>
            <input type="text" id="msChapter" placeholder="e.g. Rotational Motion" maxlength="60">
          </div>
          <div class="edit-field">
            <label for="msTag">Why Did I Miss It?</label>
            <select id="msTag">
              ${MISTAKE_TAGS.map((t) => `<option value="${t}">${t}</option>`).join("")}
            </select>
          </div>
        </div>
        <div class="edit-field" style="margin-top:10px">
          <label for="msQuestion">Question / What Went Wrong</label>
          <textarea id="msQuestion" rows="2" placeholder="Briefly note the question or trap you fell into..." maxlength="400"></textarea>
        </div>
        <div class="edit-field" style="margin-top:10px">
          <label for="msFix">Correct Concept / Fix</label>
          <textarea id="msFix" rows="2" placeholder="Write the exact rule, formula, or trick to never miss it again..." maxlength="400"></textarea>
        </div>
        <input type="file" id="msPhotoInput" accept="image/*" hidden>
        <div id="msPhotoPreview" class="mk-photo-preview" hidden></div>
        <div class="sf-row" style="margin-top:12px">
          <button type="button" class="sound-pill-mini" id="msPhotoBtn">📷 Attach Photo</button>
          <button type="button" class="primary-save-btn sf-inline-btn" id="msSaveBtn">+ Save to Notebook</button>
        </div>
      </div>

      <div class="sf-card">
        <div class="sf-row lb-toolbar">
          <div class="sf-row" style="margin-top:0">
            <select id="msFilterSub" class="cursor-select">
              <option value="all">All Subjects</option>
              <option>Physics</option><option>Chemistry</option><option>Mathematics</option><option>Biology</option><option>English</option><option>Other</option>
            </select>
            <select id="msFilterTag" class="cursor-select">
              <option value="all">All Error Types</option>
              ${MISTAKE_TAGS.map((t) => `<option value="${t}">${t}</option>`).join("")}
            </select>
          </div>
          <span class="sf-muted" id="msSummaryText">0 mistakes logged</span>
        </div>
        <div id="msList" class="mk-list"></div>
      </div>
    </div>
  `;

  // Wire tabs
  page.querySelectorAll("[data-mk-tab]").forEach((b) => {
    b.addEventListener("click", () => {
      activeTab = b.dataset.mkTab;
      page.querySelectorAll("[data-mk-tab]").forEach((x) => x.classList.toggle("active", x.dataset.mkTab === activeTab));
      document.getElementById("mkPaneScores").hidden = activeTab !== "scores";
      document.getElementById("mkPaneMistakes").hidden = activeTab !== "mistakes";
    });
  });

  // Auto-fill max marks on exam preset change
  document.getElementById("mkExamType")?.addEventListener("change", (e) => {
    const cfg = EXAM_MODES[e.target.value];
    if (cfg && document.getElementById("mkMax")) {
      document.getElementById("mkMax").value = String(cfg.max);
    }
  });

  // Save Mock Test
  document.getElementById("mkSaveBtn")?.addEventListener("click", () => {
    const examType = document.getElementById("mkExamType").value;
    const title = (document.getElementById("mkTitle").value || "").trim() || `${examType} Mock`;
    const date = document.getElementById("mkDate").value || todayIso;
    const maxMarks = Math.max(1, Number(document.getElementById("mkMax").value || 100));
    const scoredRaw = document.getElementById("mkScore").value;
    if (scoredRaw === "") {
      window.sfToast?.("Enter the marks you scored.", "warn");
      return;
    }
    const score = Math.max(0, Math.min(maxMarks, Number(scoredRaw)));
    const correct = Math.max(0, Number(document.getElementById("mkCorrect").value || 0));
    const wrong = Math.max(0, Number(document.getElementById("mkWrong").value || 0));
    const negLost = Math.max(0, Number(document.getElementById("mkNeg").value || 0));
    const breakdown = (document.getElementById("mkBreakdown").value || "").trim();

    const list = [...(window.sfApp?.getMockTests?.() || [])];
    list.unshift({
      id: `mk_${Date.now()}`,
      examType, title, date, maxMarks, score,
      pct: Math.round((score / maxMarks) * 100),
      correct, wrong, negLost, breakdown
    });
    window.sfApp?.saveMockTests?.(list);
    document.getElementById("mkTitle").value = "";
    document.getElementById("mkScore").value = "";
    document.getElementById("mkCorrect").value = "";
    document.getElementById("mkWrong").value = "";
    document.getElementById("mkNeg").value = "0";
    document.getElementById("mkBreakdown").value = "";
    window.sfToast?.("Mock test saved!", "success", `${score}/${maxMarks} (${Math.round((score / maxMarks) * 100)}%)`);
    renderAll();
  });

  // Photo attach (compressed small JPEG so cloud sync stays fast & tiny!)
  document.getElementById("msPhotoBtn")?.addEventListener("click", () => document.getElementById("msPhotoInput")?.click());
  document.getElementById("msPhotoInput")?.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const maxDim = 640;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const sc = Math.min(maxDim / width, maxDim / height);
        width = Math.max(1, Math.round(width * sc));
        height = Math.max(1, Math.round(height * sc));
      }
      const c = document.createElement("canvas");
      c.width = width;
      c.height = height;
      c.getContext("2d").drawImage(img, 0, 0, width, height);
      pendingPhotoDataUrl = c.toDataURL("image/jpeg", 0.65);
      const prev = document.getElementById("msPhotoPreview");
      if (prev) {
        prev.hidden = false;
        prev.replaceChildren(
          el("img", { src: pendingPhotoDataUrl, alt: "Mistake photo" }),
          Object.assign(el("button", { type: "button", className: "sound-pill-mini", textContent: "× Remove" }), {
            onclick: () => { pendingPhotoDataUrl = ""; prev.hidden = true; prev.replaceChildren(); }
          })
        );
      }
    };
    img.onerror = () => { URL.revokeObjectURL(url); window.sfToast?.("Could not load photo.", "error"); };
    img.src = url;
  });

  // Save Mistake
  document.getElementById("msSaveBtn")?.addEventListener("click", () => {
    const subject = document.getElementById("msSubject").value;
    const chapter = (document.getElementById("msChapter").value || "").trim() || "General";
    const tag = document.getElementById("msTag").value;
    const question = (document.getElementById("msQuestion").value || "").trim();
    const fix = (document.getElementById("msFix").value || "").trim();
    if (!question && !fix) {
      window.sfToast?.("Write the question or correct concept first.", "warn");
      return;
    }
    const list = [...(window.sfApp?.getMistakes?.() || [])];
    list.unshift({
      id: `ms_${Date.now()}`,
      subject, chapter, tag, question, fix,
      photo: pendingPhotoDataUrl || "",
      fixed: false,
      at: Date.now()
    });
    window.sfApp?.saveMistakes?.(list);
    pendingPhotoDataUrl = "";
    document.getElementById("msChapter").value = "";
    document.getElementById("msQuestion").value = "";
    document.getElementById("msFix").value = "";
    const prev = document.getElementById("msPhotoPreview");
    if (prev) { prev.hidden = true; prev.replaceChildren(); }
    window.sfToast?.("Saved to Mistake Notebook!", "success", `${subject} · ${tag}`);
    renderAll();
  });

  document.getElementById("msFilterSub")?.addEventListener("change", (e) => { mistakeFilterSub = e.target.value; renderMistakes(); });
  document.getElementById("msFilterTag")?.addEventListener("change", (e) => { mistakeFilterTag = e.target.value; renderMistakes(); });
}

function renderScores() {
  const list = [...(window.sfApp?.getMockTests?.() || [])].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const kpiWrap = document.getElementById("mkKpis");
  const chartWrap = document.getElementById("mkTrendChart");
  const listWrap = document.getElementById("mkHistoryList");
  if (!kpiWrap || !chartWrap || !listWrap) return;

  const avgPct = list.length ? Math.round(list.reduce((s, m) => s + Number(m.pct || 0), 0) / list.length) : 0;
  const bestPct = list.length ? Math.max(...list.map((m) => Number(m.pct || 0))) : 0;
  const totC = list.reduce((s, m) => s + Number(m.correct || 0), 0);
  const totW = list.reduce((s, m) => s + Number(m.wrong || 0), 0);
  const acc = totC + totW > 0 ? Math.round((totC / (totC + totW)) * 100) : 0;

  kpiWrap.innerHTML = `
    <div class="analytics-card"><span>Tests Logged</span><h2>${list.length}</h2><small>Mock & coaching tests</small></div>
    <div class="analytics-card"><span>Average Score</span><h2>${avgPct}%</h2><small>Across all tests</small></div>
    <div class="analytics-card"><span>Personal Best</span><h2>${bestPct}%</h2><small>Highest percentage</small></div>
    <div class="analytics-card"><span>Accuracy</span><h2>${acc}%</h2><small>${totC}✓ / ${totW}✗</small></div>
  `;

  // Simple crisp SVG trend chart
  if (list.length < 2) {
    chartWrap.innerHTML = `<p class="sf-muted">Log at least 2 mock tests to see your score trend graph.</p>`;
  } else {
    const chron = [...list].reverse().slice(-12);
    const W = 640, H = 190, PX = 34, PY = 22;
    const stepX = (W - PX * 2) / Math.max(1, chron.length - 1);
    const pts = chron.map((m, i) => ({
      x: PX + i * stepX,
      y: H - PY - (Math.min(100, Math.max(0, m.pct)) / 100) * (H - PY * 2),
      pct: m.pct,
      label: m.title.slice(0, 10)
    }));
    const poly = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    const area = `${PX},${H - PY} ${poly} ${pts[pts.length - 1].x.toFixed(1)},${H - PY}`;
    chartWrap.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" class="mk-trend-svg" role="img" aria-label="Mock test score trend">
        <line x1="${PX}" y1="${PY}" x2="${W - PX}" y2="${PY}" stroke="var(--border)" stroke-dasharray="4 4"/>
        <line x1="${PX}" y1="${H / 2}" x2="${W - PX}" y2="${H / 2}" stroke="var(--border)" stroke-dasharray="4 4"/>
        <line x1="${PX}" y1="${H - PY}" x2="${W - PX}" y2="${H - PY}" stroke="var(--border)"/>
        <polygon points="${area}" fill="var(--accent)" opacity="0.16"/>
        <polyline points="${poly}" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        ${pts.map((p) => `
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="5" fill="var(--accent)"/>
          <text x="${p.x.toFixed(1)}" y="${(p.y - 10).toFixed(1)}" text-anchor="middle" fill="var(--text)" font-size="11" font-weight="700">${p.pct}%</text>
          <text x="${p.x.toFixed(1)}" y="${H - 5}" text-anchor="middle" fill="var(--muted)" font-size="9">${p.label}</text>
        `).join("")}
      </svg>
    `;
  }

  if (!list.length) {
    listWrap.replaceChildren(el("p", { className: "sf-empty", textContent: "No mock tests logged yet. Add your first score above!" }));
    return;
  }

  listWrap.replaceChildren(
    ...list.map((m) => {
      const card = el("div", { className: "mk-item" });
      const left = el("div", { className: "mk-item-main" });
      const top = el("div", { className: "mk-item-top" });
      top.append(
        el("strong", { textContent: m.title }),
        el("span", { className: "profile-pill", textContent: m.examType }),
        el("small", { className: "sf-muted", textContent: m.date })
      );
      const subParts = [`${m.score}/${m.maxMarks} (${m.pct}%)`];
      if (m.correct || m.wrong) subParts.push(`✓ ${m.correct} · ✗ ${m.wrong}`);
      if (m.negLost) subParts.push(`−${m.negLost} negative`);
      left.append(top, el("div", { className: "mk-stats-line", textContent: subParts.join(" · ") }));
      if (m.breakdown) left.append(el("small", { className: "sf-muted", textContent: m.breakdown }));

      const delBtn = el("button", { type: "button", className: "sound-pill-mini", textContent: "🗑" });
      delBtn.title = "Delete test";
      delBtn.onclick = () => {
        const next = (window.sfApp?.getMockTests?.() || []).filter((x) => x.id !== m.id);
        window.sfApp?.saveMockTests?.(next);
        renderScores();
      };
      card.append(left, delBtn);
      return card;
    })
  );
}

function renderMistakes() {
  const all = window.sfApp?.getMistakes?.() || [];
  const badge = document.getElementById("mkMistakeBadge");
  const unfixed = all.filter((m) => !m.fixed).length;
  if (badge) { badge.hidden = unfixed === 0; badge.textContent = String(unfixed); }

  const filtered = all.filter((m) => {
    if (mistakeFilterSub !== "all" && m.subject !== mistakeFilterSub) return false;
    if (mistakeFilterTag !== "all" && m.tag !== mistakeFilterTag) return false;
    return true;
  });

  const sumEl = document.getElementById("msSummaryText");
  if (sumEl) sumEl.textContent = `${filtered.length} shown · ${unfixed} to review`;

  const listWrap = document.getElementById("msList");
  if (!listWrap) return;
  if (!filtered.length) {
    listWrap.replaceChildren(el("p", { className: "sf-empty", textContent: "No mistakes logged yet — log tricky questions above!" }));
    return;
  }

  listWrap.replaceChildren(
    ...filtered.map((m) => {
      const card = el("div", { className: `mk-item ms-card${m.fixed ? " is-fixed" : ""}` });
      const body = el("div", { className: "mk-item-main" });
      const top = el("div", { className: "mk-item-top" });
      const tagBadge = el("span", { className: "ms-tag-pill", textContent: m.tag });
      tagBadge.style.setProperty("--ms-color", TAG_COLORS[m.tag] || "#94a3b8");
      top.append(
        el("strong", { textContent: `${m.subject} · ${m.chapter}` }),
        tagBadge,
        m.fixed ? el("span", { className: "fc-badge fc-badge-boards", textContent: "✓ Fixed" }) : el("span")
      );
      body.append(top);
      if (m.question) body.append(el("p", { className: "ms-q", textContent: `Q: ${m.question}` }));
      if (m.fix) body.append(el("p", { className: "ms-fix", textContent: `Fix: ${m.fix}` }));
      if (m.photo) {
        const img = el("img", { src: m.photo, className: "ms-photo", alt: "Mistake attachment" });
        body.append(img);
      }

      const actions = el("div", { className: "sf-row", style: "margin-top:8px" });
      const fixBtn = el("button", { type: "button", className: "sound-pill-mini", textContent: m.fixed ? "↺ Reopen" : "✓ Fixed" });
      fixBtn.onclick = () => {
        const next = (window.sfApp?.getMistakes?.() || []).map((x) => (x.id === m.id ? { ...x, fixed: !x.fixed } : x));
        window.sfApp?.saveMistakes?.(next);
        renderMistakes();
      };
      const planBtn = el("button", { type: "button", className: "sound-pill-mini", textContent: "+ Planner" });
      planBtn.onclick = () => {
        window.sfApp?.addTasksBatch?.([{
          name: `Revise mistake: ${m.chapter} (${m.tag})`,
          subject: m.subject,
          priority: "high"
        }]);
        window.sfToast?.("Added to Today's Planner!", "success");
      };
      const cardBtn = el("button", { type: "button", className: "sound-pill-mini", textContent: "🃏 Make Card" });
      cardBtn.onclick = () => {
        window.sfCustomCards?.addCardToDeck?.(
          m.subject,
          `${m.chapter} (Mistakes)`,
          m.question || `Key trap in ${m.chapter}`,
          m.fix || "Review this mistake concept carefully.",
          "Mistake"
        );
        window.sfToast?.("Saved to My Custom Flashcards!", "success");
      };
      const aiBtn = el("button", { type: "button", className: "sound-pill-mini", textContent: "✦ Ask AI" });
      aiBtn.onclick = () => {
        const prompt = `Explain why I might get this ${m.subject} (${m.chapter}) question wrong (${m.tag}) and teach the exact concept clearly:\n${m.question}${m.fix ? `\nMy note: ${m.fix}` : ""}`;
        document.getElementById("aiNavLink")?.click();
        setTimeout(() => {
          const inp = document.getElementById("aiInput");
          if (inp) { inp.value = prompt; inp.focus(); }
        }, 180);
      };
      const delBtn = el("button", { type: "button", className: "sound-pill-mini", textContent: "🗑" });
      delBtn.onclick = () => {
        const next = (window.sfApp?.getMistakes?.() || []).filter((x) => x.id !== m.id);
        window.sfApp?.saveMistakes?.(next);
        renderMistakes();
      };
      actions.append(fixBtn, planBtn, cardBtn, aiBtn, delBtn);
      body.append(actions);
      card.append(body);
      return card;
    })
  );
}

function renderAll() {
  renderScores();
  renderMistakes();
}

renderAll();
window.addEventListener("sf:cloud-hydrated", renderAll);
window.addEventListener("sf:page-change", (e) => {
  if (e.detail?.page === "mocks") renderAll();
});
