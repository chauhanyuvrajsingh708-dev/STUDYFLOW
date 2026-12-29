// StudyFlow Shareable Weekly Progress Card (1080×1350 PNG Poster)
// One-tap export / mobile native share for WhatsApp & Instagram Stories!

const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function buildWeeklyCardCanvas() {
  const s = window.sfApp?.getStats?.() || {};
  const prof = window.sfSocial?.getMyProfile?.() || {};
  const lv = window.sfXP?.getLevelInfo?.(s.score || 0) || { level: 1, grade: "D", title: "Spark Starter", color: "#a78bfa", icon: "🌱", progressPct: 0 };
  const fc = window.sfFlashcards?.getSummary?.() || {};
  const mocks = window.sfApp?.getMockTests?.() || [];
  const bestMock = mocks.length ? Math.max(...mocks.map((m) => Number(m.pct || 0))) : null;
  const daily = window.sfApp?.getDailyCompletions?.() || {};
  const tasks = window.sfApp?.getTasksSnapshot?.() || [];

  const W = 1080, H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  // Rich cosmic gradient background
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#090d1f");
  bg.addColorStop(0.5, "#111633");
  bg.addColorStop(1, "#1b0e2e");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Decorative glow orbs
  const g1 = ctx.createRadialGradient(900, 180, 20, 900, 180, 420);
  g1.addColorStop(0, `${lv.color}55`);
  g1.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, W, 700);

  const g2 = ctx.createRadialGradient(180, 1180, 20, 180, 1180, 380);
  g2.addColorStop(0, "rgba(56,189,248,0.28)");
  g2.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g2;
  ctx.fillRect(0, 700, W, 650);

  // Header brand
  ctx.fillStyle = "#c4b5fd";
  ctx.font = "800 34px system-ui, -apple-system, sans-serif";
  ctx.fillText("✦ StudyFlow.", 78, 108);
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  roundRect(ctx, 730, 68, 272, 54, 27);
  ctx.fill();
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "700 22px system-ui, -apple-system, sans-serif";
  ctx.fillText("WEEKLY REPORT", 772, 103);

  // Hero Identity Card
  ctx.fillStyle = "rgba(255,255,255,0.06)";
  roundRect(ctx, 78, 168, W - 156, 250, 36);
  ctx.fill();
  ctx.strokeStyle = `${lv.color}88`;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Avatar circle
  ctx.fillStyle = "rgba(255,255,255,0.1)";
  ctx.beginPath();
  ctx.arc(198, 293, 76, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = lv.color;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.font = "72px system-ui, apple color emoji, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(prof.icon || "🚀", 198, 318);
  ctx.textAlign = "left";

  ctx.fillStyle = "#ffffff";
  ctx.font = "800 46px system-ui, -apple-system, sans-serif";
  ctx.fillText(String(prof.name || "StudyFlow Student").slice(0, 20), 308, 266);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "600 26px system-ui, -apple-system, sans-serif";
  const handleLine = [prof.username ? `@${prof.username}` : "", s.classLevel ? `Class ${s.classLevel}` : "", s.board || ""].filter(Boolean).join(" · ");
  ctx.fillText(handleLine || "Focused Student", 308, 308);

  // Level / Grade Pill
  ctx.fillStyle = lv.color;
  roundRect(ctx, 308, 336, 330, 52, 26);
  ctx.fill();
  ctx.fillStyle = "#0b0d17";
  ctx.font = "900 24px system-ui, -apple-system, sans-serif";
  ctx.fillText(`${lv.grade}  ·  LV. ${lv.level}  ·  ${lv.title}`, 332, 371);

  // 4 Big Stat Tiles
  const tiles = [
    { label: "WEEKLY XP", value: `+${s.weeklyScore || 0}`, sub: `${(s.score || 0).toLocaleString()} total XP`, color: lv.color },
    { label: "STUDY STREAK", value: `${s.streak || 0} DAYS`, sub: "Consecutive focus", color: "#fb923c" },
    { label: "TASKS DONE", value: String(s.completedTasks || 0), sub: `${s.weeklyCompletedTasks || 0} this week`, color: "#34d399" },
    { label: "FOCUS SESSIONS", value: String(s.focusSessions || 0), sub: `${fc.reviewedToday || 0} cards today`, color: "#38bdf8" }
  ];

  tiles.forEach((t, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 78 + col * 474;
    const y = 468 + row * 218;
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    roundRect(ctx, x, y, 450, 194, 30);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#94a3b8";
    ctx.font = "800 20px system-ui, -apple-system, sans-serif";
    ctx.fillText(t.label, x + 36, y + 54);

    ctx.fillStyle = t.color;
    ctx.font = "900 62px system-ui, -apple-system, sans-serif";
    ctx.fillText(t.value, x + 36, y + 128);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "500 22px system-ui, -apple-system, sans-serif";
    ctx.fillText(t.sub, x + 36, y + 166);
  });

  // Mini 12-week Consistency Heatmap Strip
  ctx.fillStyle = "rgba(255,255,255,0.06)";
  roundRect(ctx, 78, 922, W - 156, 250, 30);
  ctx.fill();
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "800 24px system-ui, -apple-system, sans-serif";
  ctx.fillText("12-WEEK CONSISTENCY", 118, 974);
  if (bestMock !== null) {
    ctx.fillStyle = "#fbbf24";
    ctx.font = "800 22px system-ui, -apple-system, sans-serif";
    ctx.fillText(`🏆 Best Mock: ${bestMock}%`, 730, 974);
  }

  const end = new Date();
  end.setHours(0, 0, 0, 0);
  const counts = new Map();
  Object.entries(daily).forEach(([k, v]) => counts.set(k, Number(v || 0)));
  tasks.forEach((t) => {
    if (!t.done || !t.completedAt) return;
    const d = new Date(t.completedAt);
    if (Number.isNaN(d.getTime())) return;
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    counts.set(k, Math.max(counts.get(k) || 0, 1));
  });

  const cols = 24;
  const rows = 4;
  const cellW = 30, gap = 6;
  const startX = 118, startY = 1004;
  for (let i = 0; i < cols * rows; i++) {
    const d = new Date(end);
    d.setDate(end.getDate() - (cols * rows - 1 - i));
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const c = counts.get(k) || 0;
    const cx = startX + Math.floor(i / rows) * (cellW + gap);
    const cy = startY + (i % rows) * (cellW + gap);
    ctx.fillStyle = c === 0 ? "rgba(255,255,255,0.08)" : c <= 1 ? `${lv.color}55` : c <= 3 ? `${lv.color}99` : lv.color;
    roundRect(ctx, cx, cy, cellW, cellW, 7);
    ctx.fill();
  }

  // Footer
  ctx.fillStyle = "#94a3b8";
  ctx.font = "600 24px system-ui, -apple-system, sans-serif";
  ctx.fillText("chauhanyuvrajsingh708-dev.github.io/STUDYFLOW", 78, 1272);
  ctx.fillStyle = "#c4b5fd";
  ctx.font = "700 22px system-ui, -apple-system, sans-serif";
  ctx.fillText("Built by JEE Students ✦", 740, 1272);

  return canvas;
}

function openShareModal() {
  let modal = document.getElementById("sfShareCardModal");
  if (!modal) {
    modal = el("div", { id: "sfShareCardModal", className: "sf-modal", hidden: true });
    modal.innerHTML = `
      <div class="sf-modal-card sf-share-modal-card">
        <div class="sf-modal-head">
          <div>
            <p class="eyebrow">STORY / WHATSAPP READY</p>
            <h3>📸 Weekly Progress Card</h3>
          </div>
          <button type="button" class="modal-close-btn" id="scCloseBtn">×</button>
        </div>
        <div id="scCanvasHost" class="sc-canvas-host"></div>
        <div class="sf-row" style="justify-content:center;margin-top:14px">
          <button type="button" class="primary-save-btn sf-inline-btn" id="scDownloadBtn">⬇ Download PNG</button>
          <button type="button" class="sound-pill-mini" id="scNativeShareBtn">📤 Share</button>
        </div>
      </div>
    `;
    document.body.append(modal);
    document.getElementById("scCloseBtn").onclick = () => { modal.hidden = true; };
    modal.addEventListener("click", (e) => { if (e.target === modal) modal.hidden = true; });
  }

  const canvas = buildWeeklyCardCanvas();
  canvas.className = "sc-preview-canvas";
  document.getElementById("scCanvasHost").replaceChildren(canvas);

  document.getElementById("scDownloadBtn").onclick = () => {
    const a = document.createElement("a");
    a.download = `StudyFlow-Week-${new Date().toISOString().slice(0, 10)}.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
    window.sfToast?.("Weekly Card downloaded!", "success");
  };

  document.getElementById("scNativeShareBtn").onclick = async () => {
    try {
      const blob = await new Promise((res) => canvas.toBlob(res, "image/png"));
      const file = new File([blob], "StudyFlow-Week.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ title: "My StudyFlow Week", text: "Tracking my Boards/JEE prep on StudyFlow!", files: [file] });
      } else {
        document.getElementById("scDownloadBtn").click();
      }
    } catch {}
  };

  modal.hidden = false;
}

function injectShareButtons() {
  // Add button in Analytics header
  const anHead = document.querySelector("#analytics .section-header");
  if (anHead && !document.getElementById("anShareWeekBtn")) {
    const b = el("button", { id: "anShareWeekBtn", type: "button", className: "primary-save-btn sf-inline-btn", textContent: "📸 Share Week Card" });
    b.onclick = openShareModal;
    anHead.append(b);
  }
  // Add button in Leaderboard header
  const lbHead = document.querySelector("#leaderboard .section-header .sf-row");
  if (lbHead && !document.getElementById("lbShareWeekBtn")) {
    const b = el("button", { id: "lbShareWeekBtn", type: "button", className: "sound-pill-mini", textContent: "📸 Share Card" });
    b.onclick = openShareModal;
    lbHead.prepend(b);
  }
}

injectShareButtons();
window.addEventListener("sf:page-change", injectShareButtons);
window.sfShareCard = { open: openShareModal };
