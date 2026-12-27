import { getApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  addDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

const db = getFirestore(getApp());
const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);

const SEEN_KEY = "sf_notif_seen_at";
const getSeen = () => Number(localStorage.getItem(SEEN_KEY) || 0);
const markAllRead = () => {
  localStorage.setItem(SEEN_KEY, String(Date.now()));
  drawAll();
};

const formatTime = (ms) => {
  if (!ms) return "";
  const diff = Math.max(0, Date.now() - ms);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(ms).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
};

let user = null;
let isAdmin = false;
let adminProfile = { name: "Developer", icon: "🛠️" };
let news = [];
let requests = [];
let stops = [];
let pageFilter = "all";

/* FLOATING BELL NOTIFICATION BOX */
const wrap = el("div", { id: "ntWrap" });
const bell = el("button", { id: "ntBell", type: "button", className: "sound-pill-mini", textContent: "🔔" });
bell.setAttribute("aria-label", "Open notifications");
const box = el("div", { id: "ntBox", hidden: true });
box.setAttribute("role", "dialog");
box.setAttribute("aria-label", "Notifications");
wrap.append(bell, box);
document.body.append(wrap);

/* DEDICATED NOTIFICATIONS PAGE */
const page = document.getElementById("notifications");
if (page) {
  const head = el("div", { className: "section-header" });
  const hWrap = el("div");
  hWrap.append(
    el("p", { className: "eyebrow", textContent: "STAY UPDATED" }),
    el("h1", { textContent: "Notifications" }),
    el("p", { textContent: "Developer updates, friend requests, and study reminders — all in one box." })
  );
  const markBtn = el("button", { type: "button", className: "sound-pill-mini", id: "ntMarkRead", textContent: "Mark all read" });
  markBtn.onclick = markAllRead;
  head.append(hWrap, markBtn);

  const adminCard = el("div", { className: "sf-card", id: "ntAdminCard", hidden: true });
  const adminTitle = el("h3", { textContent: "📣 Push Developer Notification" });
  const adminMeta = el("p", { className: "sf-muted", id: "ntAdminMeta" });
  const adminRow = el("div", { className: "sf-row" });
  const adminInput = el("input", { type: "text", id: "ntAdminInput", placeholder: "Write an update for all students...", maxLength: 200 });
  const adminSend = el("button", { type: "button", className: "primary-save-btn sf-inline-btn", id: "ntAdminSend", textContent: "Send Notification" });
  adminRow.append(adminInput, adminSend);
  const adminStatus = el("p", { className: "sf-muted", id: "ntAdminStatus" });
  adminCard.append(adminTitle, adminMeta, adminRow, adminStatus);

  const filterBar = el("div", { className: "sf-row sf-filter-row", id: "ntFilters" });
  [
    ["all", "All"],
    ["dev", "Developer"],
    ["friends", "Friends"],
    ["tasks", "Tasks"]
  ].forEach(([key, label]) => {
    const b = el("button", {
      type: "button",
      className: "sound-pill" + (key === pageFilter ? " active" : ""),
      textContent: label
    });
    b.dataset.ntFilter = key;
    b.onclick = () => {
      pageFilter = key;
      filterBar.querySelectorAll("button").forEach((btn) => btn.classList.toggle("active", btn.dataset.ntFilter === key));
      drawPage();
    };
    filterBar.append(b);
  });

  const feed = el("div", { id: "ntPageFeed", className: "nt-feed" });
  page.replaceChildren(head, adminCard, filterBar, feed);

  const sendAdminNote = async () => {
    const text = adminInput.value.trim();
    if (!text) return;
    adminSend.disabled = true;
    adminStatus.textContent = "Sending...";
    try {
      await sendAnnouncement(text);
      adminInput.value = "";
      adminStatus.textContent = "Notification pushed to everyone ✓";
    } catch (e) {
      adminStatus.textContent = "Failed: " + (e.code || e.message);
    } finally {
      adminSend.disabled = false;
    }
  };
  adminSend.onclick = sendAdminNote;
  adminInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      sendAdminNote();
    }
  });
}

/* POPUP ADMIN COMPOSER */
const popSend = el("div", { className: "sf-row" });
const popInput = el("input", { type: "text", placeholder: "Push dev notification...", maxLength: 200 });
const popSendBtn = el("button", { type: "button", className: "sound-pill-mini", textContent: "Push" });
popSend.append(popInput, popSendBtn);
popSendBtn.onclick = async () => {
  const text = popInput.value.trim();
  if (!text) return;
  popSendBtn.disabled = true;
  try {
    await sendAnnouncement(text);
    popInput.value = "";
  } catch (e) {
    alert("Not sent: " + (e.code || e.message));
  } finally {
    popSendBtn.disabled = false;
  }
};
popInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    popSendBtn.click();
  }
});

async function loadAdminIdentity() {
  if (!user) return;
  try {
    const [pSnap, uSnap] = await Promise.all([
      getDoc(doc(db, "profiles", user.uid)).catch(() => null),
      getDoc(doc(db, "users", user.uid)).catch(() => null)
    ]);
    const p = pSnap?.data() || {};
    const u = uSnap?.data() || {};
    adminProfile = {
      name: String(p.name || u.username || user.displayName || "Developer").slice(0, 40),
      icon: String(p.icon || "🛠️").slice(0, 16)
    };
  } catch {
    adminProfile = { name: "Developer", icon: "🛠️" };
  }
  const meta = document.getElementById("ntAdminMeta");
  if (meta) meta.textContent = `Posting as ${adminProfile.icon} ${adminProfile.name} (your name appears with the notification).`;
}

async function sendAnnouncement(text) {
  await loadAdminIdentity();
  await addDoc(collection(db, "announcements"), {
    text: text.slice(0, 200),
    at: Date.now(),
    authorUid: user.uid,
    authorName: adminProfile.name,
    authorIcon: adminProfile.icon
  });
}

function getPendingTasksCount() {
  try {
    const list = JSON.parse(localStorage.getItem("sf_tasks")) || [];
    return list.filter((t) => !t.done).length;
  } catch {
    return 0;
  }
}

function buildUnifiedItems() {
  const seenAt = getSeen();
  const list = [];

  // Developer notifications (with developer name + icon)
  news.forEach((n) => {
    const authorName = n.authorName || "StudyFlow Team";
    const authorIcon = n.authorIcon || "🛠️";
    list.push({
      kind: "dev",
      at: Number(n.at || 0),
      unread: Number(n.at || 0) > seenAt,
      icon: authorIcon,
      title: `${authorName}`,
      badge: "Developer",
      text: n.text || "",
      authorUid: n.authorUid || null
    });
  });

  // Friend requests
  requests.forEach((req) => {
    list.push({
      kind: "friends",
      at: Number(req.at || Date.now()),
      unread: true,
      icon: "👥",
      title: `Friend request from ${req.fromName}`,
      badge: "Friend Request",
      text: `@${req.fromName} wants to study together with you.`,
      req
    });
  });

  // Pending tasks reminder
  const pending = getPendingTasksCount();
  if (pending > 0) {
    list.push({
      kind: "tasks",
      at: 0,
      unread: false,
      icon: "📝",
      title: `${pending} pending task${pending === 1 ? "" : "s"}`,
      badge: "Planner",
      text: "Tap to open Today's Planner and check them off."
    });
  }

  return list.sort((a, b) => {
    if (a.kind === "friends" && b.kind !== "friends") return -1;
    if (b.kind === "friends" && a.kind !== "friends") return 1;
    return b.at - a.at;
  });
}

function renderNotifCard(item, compact = false) {
  const card = el("div", { className: `nt-item nt-${item.kind}` + (item.unread ? " unread" : "") + (compact ? " compact" : "") });

  const top = el("div", { className: "nt-item-top" });
  const who = el("div", { className: "nt-author" });
  who.append(el("span", { className: "nt-icon", textContent: item.icon }));

  if (item.authorUid && window.openUserProfile) {
    const authorBtn = el("button", {
      type: "button",
      className: "nt-author-btn",
      textContent: item.title,
      title: "View developer profile"
    });
    authorBtn.onclick = () => {
      box.hidden = true;
      window.openUserProfile(item.authorUid, item.title);
    };
    who.append(authorBtn);
  } else if (item.req && window.openUserProfile) {
    const authorBtn = el("button", {
      type: "button",
      className: "nt-author-btn",
      textContent: item.title,
      title: "View profile"
    });
    authorBtn.onclick = () => {
      box.hidden = true;
      window.openUserProfile(item.req.from, item.req.fromName);
    };
    who.append(authorBtn);
  } else {
    who.append(el("strong", { textContent: item.title }));
  }

  const meta = el("div", { className: "nt-meta" });
  meta.append(el("span", { className: `nt-tag nt-tag-${item.kind}`, textContent: item.badge }));
  if (item.at > 0) meta.append(el("small", { className: "sf-muted", textContent: formatTime(item.at) }));
  top.append(who, meta);

  card.append(top, el("p", { className: "nt-text", textContent: item.text }));

  if (item.kind === "friends" && item.req) {
    const actions = el("div", { className: "sf-row nt-actions" });
    const acceptBtn = el("button", { type: "button", className: "sound-pill-mini nt-accept", textContent: "Accept" });
    const declineBtn = el("button", { type: "button", className: "sound-pill-mini", textContent: "Decline" });
    const profileBtn = el("button", { type: "button", className: "sound-pill-mini", textContent: "Profile" });
    acceptBtn.onclick = () => window.sfFriends?.acceptRequest(item.req.id);
    declineBtn.onclick = () => window.sfFriends?.declineOrRemove(item.req.id, item.req.fromName, true);
    profileBtn.onclick = () => {
      box.hidden = true;
      window.openUserProfile?.(item.req.from, item.req.fromName);
    };
    actions.append(acceptBtn, declineBtn, profileBtn);
    card.append(actions);
  } else if (item.kind === "tasks") {
    card.style.cursor = "pointer";
    card.onclick = () => {
      box.hidden = true;
      window.sfApp?.navigate("planner");
    };
  }

  return card;
}

function updateBadges() {
  const unread = requests.length + news.filter((n) => Number(n.at || 0) > getSeen()).length;
  bell.textContent = unread ? `🔔 ${unread}` : "🔔";
  ["navNotifBadge", "topbarNotifBadge"].forEach((id) => {
    const b = document.getElementById(id);
    if (!b) return;
    b.hidden = unread === 0;
    b.textContent = String(unread > 99 ? "99+" : unread);
  });
}

function drawPopup() {
  const items = buildUnifiedItems();
  const head = el("div", { className: "nt-pop-head" });
  const viewAll = el("button", { type: "button", className: "nt-link-btn", textContent: "View all →" });
  viewAll.onclick = () => {
    box.hidden = true;
    window.sfApp?.navigate("notifications");
  };
  head.append(el("b", { textContent: "Notifications" }), viewAll);

  const listWrap = el("div", { className: "nt-pop-list" });
  if (items.length === 0) {
    listWrap.append(el("p", { className: "sf-muted", textContent: "Nothing new right now." }));
  } else {
    items.slice(0, 6).forEach((item) => listWrap.append(renderNotifCard(item, true)));
  }

  box.replaceChildren(head, ...(isAdmin ? [popSend] : []), listWrap);
}

function drawPage() {
  const adminCard = document.getElementById("ntAdminCard");
  if (adminCard) adminCard.hidden = !isAdmin;

  const feed = document.getElementById("ntPageFeed");
  if (!feed) return;
  const all = buildUnifiedItems();
  const filtered = pageFilter === "all" ? all : all.filter((i) => i.kind === pageFilter);
  if (filtered.length === 0) {
    feed.replaceChildren(el("div", { className: "sf-card sf-empty", textContent: "No notifications in this category yet." }));
    return;
  }
  feed.replaceChildren(...filtered.map((item) => renderNotifCard(item, false)));
}

function drawAll() {
  updateBadges();
  drawPopup();
  drawPage();
}

bell.onclick = () => {
  box.hidden = !box.hidden;
  if (!box.hidden) {
    const aiBox = document.getElementById("aiBox");
    if (aiBox) aiBox.hidden = true;
    localStorage.setItem(SEEN_KEY, String(Date.now()));
  }
  drawAll();
};

document.addEventListener("click", (e) => {
  if (!box.hidden && !wrap.contains(e.target)) {
    box.hidden = true;
  }
});

onSnapshot(
  query(collection(db, "announcements"), orderBy("at", "desc"), limit(25)),
  (s) => {
    news = s.docs.map((d) => ({ id: d.id, ...d.data() }));
    drawAll();
  },
  () => {}
);

onAuthStateChanged(getAuth(getApp()), async (u) => {
  isAdmin = false;
  stops.forEach((s) => s());
  stops = [];
  requests = [];
  user = u;
  drawAll();
  if (!u) return;

  stops = [
    onSnapshot(
      query(collection(db, "friendships"), where("users", "array-contains", u.uid)),
      (s) => {
        requests = s.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((f) => f.status === "pending" && f.from !== u.uid);
        drawAll();
      },
      () => {}
    )
  ];

  isAdmin = !!(await getDoc(doc(db, "admins", u.uid)).catch(() => null))?.exists();
  if (isAdmin) await loadAdminIdentity();
  drawAll();
});

window.addEventListener("sf:stats-updated", drawAll);
window.addEventListener("sf:profile-updated", () => {
  if (isAdmin) loadAdminIdentity();
});
window.addEventListener("sf:page-change", (e) => {
  if (e.detail?.page === "notifications") {
    localStorage.setItem(SEEN_KEY, String(Date.now()));
    drawAll();
  }
});

window.sfNotify = { refresh: drawAll };
