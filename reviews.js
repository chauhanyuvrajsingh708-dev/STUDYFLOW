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
  orderBy,
  limit
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";
import { getLevelInfo } from "./xp.js?v=2";

const db = getFirestore(getApp());
const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);
const CATEGORIES = ["Overall", "Planner", "AI Bot", "Flashcards", "Focus Room", "Design", "Study Guide", "Video Call", "Other"];

let user = null;
let myRating = 5;
let reviews = [];
let profileMap = new Map();
let sortMode = "newest";
let filterCat = "all";
let loadErrorMsg = "";
let isReviewAdmin = false;

const page = document.getElementById("reviews");
if (page) {
  page.innerHTML = `
    <div class="section-header">
      <div>
        <p class="eyebrow">COMMUNITY FEEDBACK</p>
        <h1>⭐ Ratings & Reviews</h1>
        <p>Share your experience — your name, @username, level & avatar appear beside your review.</p>
      </div>
      <button type="button" class="sound-pill-mini" id="rvRefreshBtn">↻ Refresh</button>
    </div>

    <div id="rvPermAlert" class="vc-perm-alert" hidden></div>

    <div class="rv-top-grid">
      <div class="sf-card rv-summary-card">
        <div class="rv-avg-big" id="rvAvgBig">—</div>
        <div class="rv-avg-stars" id="rvAvgStars">☆☆☆☆☆</div>
        <small class="sf-muted" id="rvTotalCount">0 reviews</small>
        <div id="rvBars" class="rv-bars"></div>
      </div>

      <div class="sf-card rv-form-card">
        <h3 id="rvFormTitle">Rate StudyFlow</h3>
        <div class="rv-star-picker" id="rvStarPicker" role="radiogroup" aria-label="Star rating"></div>
        <div class="sf-row">
          <select id="rvCategory" class="cursor-select">
            ${CATEGORIES.map((c) => `<option value="${c}">${c}</option>`).join("")}
          </select>
        </div>
        <textarea id="rvComment" rows="3" maxlength="500" placeholder="Share your experience, suggestions, or favorite feature..."></textarea>
        <div class="sf-row">
          <button type="button" class="primary-save-btn sf-inline-btn" id="rvSubmitBtn">Submit Review</button>
          <button type="button" class="sound-pill-mini" id="rvDeleteBtn" hidden>Delete Mine</button>
          <span id="rvStatus" class="sf-muted"></span>
        </div>
      </div>
    </div>

    <div class="sf-card">
      <div class="sf-row lb-toolbar">
        <select id="rvFilterCat" class="cursor-select">
          <option value="all">All Categories</option>
          ${CATEGORIES.map((c) => `<option value="${c}">${c}</option>`).join("")}
        </select>
        <div class="sf-row" id="rvSortBtns">
          <button type="button" class="sound-pill active" data-rv-sort="newest">Newest</button>
          <button type="button" class="sound-pill" data-rv-sort="highest">Highest</button>
          <button type="button" class="sound-pill" data-rv-sort="lowest">Lowest</button>
        </div>
      </div>
      <div id="rvList" class="nt-feed"></div>
    </div>
  `;

  const picker = document.getElementById("rvStarPicker");
  for (let i = 1; i <= 5; i++) {
    const b = el("button", { type: "button", className: "rv-star-btn", textContent: "★" });
    b.dataset.star = String(i);
    b.setAttribute("aria-label", `${i} star`);
    b.onclick = () => { myRating = i; syncStars(); };
    picker?.append(b);
  }
  syncStars();
}

function syncStars() {
  document.querySelectorAll("#rvStarPicker .rv-star-btn").forEach((b) => {
    b.classList.toggle("active", Number(b.dataset.star) <= myRating);
  });
}

const starsText = (n) => "★".repeat(Math.max(0, Math.min(5, Math.round(n)))) + "☆".repeat(Math.max(0, 5 - Math.round(n)));

async function loadReviews() {
  const alertEl = document.getElementById("rvPermAlert");
  loadErrorMsg = "";
  if (alertEl) alertEl.hidden = true;
  if (!user) { renderReviews(); return; }

  try {
    const [rvSnap, prSnap] = await Promise.all([
      getDocs(query(collection(db, "reviews"), orderBy("at", "desc"), limit(200))),
      getDocs(query(collection(db, "profiles"), limit(200))).catch(() => null)
    ]);
    profileMap = new Map();
    prSnap?.docs?.forEach((d) => profileMap.set(d.id, d.data()));
    reviews = rvSnap.docs.map((d) => ({ uid: d.id, ...d.data() }));

    const mine = reviews.find((r) => r.uid === user.uid);
    if (mine) {
      myRating = Number(mine.rating || 5);
      syncStars();
      if (document.getElementById("rvComment")) document.getElementById("rvComment").value = mine.comment || "";
      if (document.getElementById("rvCategory")) document.getElementById("rvCategory").value = mine.category || "Overall";
      if (document.getElementById("rvFormTitle")) document.getElementById("rvFormTitle").textContent = "Update Your Review";
      if (document.getElementById("rvDeleteBtn")) document.getElementById("rvDeleteBtn").hidden = false;
    } else {
      if (document.getElementById("rvFormTitle")) document.getElementById("rvFormTitle").textContent = "Rate StudyFlow";
      if (document.getElementById("rvDeleteBtn")) document.getElementById("rvDeleteBtn").hidden = true;
    }
    renderReviews();
  } catch (e) {
    console.warn("[Reviews] load failed:", e);
    if (e?.code === "permission-denied") {
      if (isReviewAdmin) {
        loadErrorMsg = "⚠ Reviews are blocked by live Firestore rules. Publish firestore.rules:";
        if (alertEl) {
          alertEl.innerHTML = `${loadErrorMsg} <a href="https://console.firebase.google.com/project/studyflow-7f652/firestore/rules" target="_blank" rel="noopener">Open Firebase Rules ↗</a> · <a href="https://github.com/chauhanyuvrajsingh708-dev/STUDYFLOW/blob/main/firestore.rules" target="_blank" rel="noopener">View firestore.rules ↗</a>`;
          alertEl.hidden = false;
        }
      } else {
        loadErrorMsg = "Reviews are temporarily unavailable right now. Please check back soon.";
        if (alertEl) {
          alertEl.textContent = loadErrorMsg;
          alertEl.hidden = false;
        }
      }
      renderReviews();
      return;
    } else {
      loadErrorMsg = `Could not load reviews (${e?.code || e?.message}).`;
    }
    if (alertEl) { alertEl.textContent = loadErrorMsg; alertEl.hidden = false; }
    renderReviews();
  }
}

function renderReviews() {
  const avgEl = document.getElementById("rvAvgBig");
  const starsEl = document.getElementById("rvAvgStars");
  const countEl = document.getElementById("rvTotalCount");
  const barsEl = document.getElementById("rvBars");
  const listEl = document.getElementById("rvList");
  if (!listEl) return;

  if (!user) {
    listEl.replaceChildren(el("p", { className: "sf-muted", textContent: "Sign in to read and post reviews." }));
    return;
  }

  const total = reviews.length;
  const avg = total ? reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / total : 0;
  if (avgEl) avgEl.textContent = total ? avg.toFixed(1) : "—";
  if (starsEl) starsEl.textContent = starsText(avg);
  if (countEl) countEl.textContent = `${total} review${total === 1 ? "" : "s"}`;

  if (barsEl) {
    barsEl.replaceChildren(
      ...[5, 4, 3, 2, 1].map((star) => {
        const cnt = reviews.filter((r) => Math.round(r.rating) === star).length;
        const pct = total ? Math.round((cnt / total) * 100) : 0;
        const row = el("div", { className: "rv-bar-row" });
        const track = el("div", { className: "rv-bar-track" });
        const fill = el("div");
        fill.style.width = `${pct}%`;
        track.append(fill);
        row.append(el("span", { textContent: `${star}★` }), track, el("small", { textContent: String(cnt) }));
        return row;
      })
    );
  }

  let rows = filterCat === "all" ? [...reviews] : reviews.filter((r) => r.category === filterCat);
  if (sortMode === "highest") rows.sort((a, b) => Number(b.rating) - Number(a.rating) || Number(b.at) - Number(a.at));
  else if (sortMode === "lowest") rows.sort((a, b) => Number(a.rating) - Number(b.rating) || Number(b.at) - Number(a.at));
  else rows.sort((a, b) => Number(b.at) - Number(a.at));

  if (!rows.length) {
    listEl.replaceChildren(el("p", {
      className: "sf-empty",
      textContent: loadErrorMsg || "No reviews yet — be the first to rate StudyFlow!"
    }));
    return;
  }

  listEl.replaceChildren(
    ...rows.map((r) => {
      const prof = profileMap.get(r.uid) || {};
      const handle = (r.username || prof.username || "").replace(/^@/, "");
      const displayName = r.name || prof.name || (handle ? `@${handle}` : "Student");
      const lv = getLevelInfo(prof.score || 0);

      const card = el("div", { className: "nt-item" + (r.uid === user.uid ? " unread" : "") });
      const top = el("div", { className: "nt-item-top" });
      const who = el("div", { className: "nt-author" });
      who.append(el("span", { className: "nt-icon", textContent: r.icon || prof.icon || "🙂" }));

      const identityWrap = el("div", { className: "rv-who-stack" });
      const nameRow = el("div", { style: "display:flex;align-items:center;gap:6px;flex-wrap:wrap" });
      const nameBtn = el("button", { type: "button", className: "nt-author-btn", textContent: displayName });
      nameBtn.onclick = () => window.openUserProfile?.(r.uid, displayName);
      nameRow.append(nameBtn);
      if (handle) {
        nameRow.append(el("span", { className: "rv-username-pill", textContent: `@${handle}` }));
      }
      if (prof.score !== undefined) {
        const gp = el("span", { className: "xp-grade-pill xs", textContent: prof.grade || lv.grade });
        gp.style.setProperty("--grade-color", lv.color);
        gp.style.setProperty("--grade-glow", lv.glow);
        nameRow.append(
          gp,
          el("span", { className: "xp-level-pill xs", textContent: `Lv.${prof.level || lv.level}` })
        );
      }
      identityWrap.append(nameRow);
      who.append(identityWrap);

      const meta = el("div", { className: "nt-meta" });
      meta.append(
        el("span", { className: "rv-stars-sm", textContent: starsText(r.rating) }),
        el("span", { className: "nt-tag", textContent: r.category || "Overall" })
      );
      top.append(who, meta);

      const dateStr = r.at ? new Date(r.at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "";
      card.append(
        top,
        el("p", { className: "nt-text", textContent: r.comment || "(Star rating only)" }),
        el("small", { className: "sf-muted", textContent: dateStr })
      );
      return card;
    })
  );
}

async function submitReview() {
  if (!user) return;
  const st = document.getElementById("rvStatus");
  const btn = document.getElementById("rvSubmitBtn");
  const comment = (document.getElementById("rvComment")?.value || "").trim().slice(0, 500);
  const category = document.getElementById("rvCategory")?.value || "Overall";
  btn.disabled = true;
  st.textContent = "Saving...";

  try {
    const [pSnap, uSnap] = await Promise.all([
      getDoc(doc(db, "profiles", user.uid)).catch(() => null),
      getDoc(doc(db, "users", user.uid)).catch(() => null)
    ]);
    const p = pSnap?.data() || {};
    const u = uSnap?.data() || {};
    const uname = String(p.username || u.username || "").trim().replace(/^@/, "").slice(0, 30);
    await setDoc(doc(db, "reviews", user.uid), {
      rating: myRating,
      comment,
      category,
      name: String(p.name || uname || user.displayName || "Student").slice(0, 40),
      username: uname,
      icon: String(p.icon || "🙂").slice(0, 16),
      at: Date.now()
    });
    st.textContent = "Thank you for your review! ✓";
    await loadReviews();
  } catch (e) {
    st.textContent = e?.code === "permission-denied"
      ? "Blocked by Firestore rules — re-publish firestore.rules in Firebase Console."
      : "Failed: " + (e.code || e.message);
  } finally {
    btn.disabled = false;
  }
}

document.getElementById("rvSubmitBtn")?.addEventListener("click", submitReview);
document.getElementById("rvDeleteBtn")?.addEventListener("click", async () => {
  if (!user || !confirm("Delete your review?")) return;
  await deleteDoc(doc(db, "reviews", user.uid)).catch(() => {});
  if (document.getElementById("rvComment")) document.getElementById("rvComment").value = "";
  document.getElementById("rvStatus").textContent = "Review deleted.";
  loadReviews();
});
document.getElementById("rvRefreshBtn")?.addEventListener("click", loadReviews);
document.getElementById("rvFilterCat")?.addEventListener("change", (e) => {
  filterCat = e.target.value;
  renderReviews();
});
document.getElementById("rvSortBtns")?.querySelectorAll("[data-rv-sort]").forEach((b) => {
  b.addEventListener("click", () => {
    sortMode = b.dataset.rvSort;
    document.querySelectorAll("#rvSortBtns [data-rv-sort]").forEach((x) => x.classList.toggle("active", x.dataset.rvSort === sortMode));
    renderReviews();
  });
});

onAuthStateChanged(getAuth(getApp()), async (u) => {
  user = u;
  reviews = [];
  isReviewAdmin = false;
  if (u) {
    try {
      const adm = await getDoc(doc(db, "admins", u.uid));
      isReviewAdmin = adm.exists();
    } catch {}
  }
  loadReviews();
});

window.addEventListener("sf:page-change", (e) => {
  if (e.detail?.page === "reviews" && user) loadReviews();
});
