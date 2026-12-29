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
  limitToLast,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

const db = getFirestore(getApp());
const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);

const READ_KEY = "sf_notif_read_ids";
const DISMISSED_KEY = "sf_notif_dismissed_ids";

function loadIdSet(key) {
  try {
    const arr = JSON.parse(localStorage.getItem(key) || "[]");
    return new Set(Array.isArray(arr) ? arr.map(String) : []);
  } catch {
    return new Set();
  }
}
function saveIdSet(key, set) {
  try {
    localStorage.setItem(key, JSON.stringify([...set].slice(-400)));
  } catch {}
}

let readIds = loadIdSet(READ_KEY);
let dismissedIds = loadIdSet(DISMISSED_KEY);

function markOneRead(id) {
  if (!id) return;
  readIds.add(String(id));
  saveIdSet(READ_KEY, readIds);
  chatAlerts = chatAlerts.map((c) => (String(c.id) === String(id) ? { ...c, unread: false } : c));
  drawAll();
}

function dismissOne(id) {
  if (!id) return;
  dismissedIds.add(String(id));
  readIds.add(String(id));
  saveIdSet(DISMISSED_KEY, dismissedIds);
  saveIdSet(READ_KEY, readIds);
  chatAlerts = chatAlerts.filter((c) => String(c.id) !== String(id));
  drawAll();
}

function markAllRead() {
  buildUnifiedItems().forEach((item) => readIds.add(String(item.id)));
  saveIdSet(READ_KEY, readIds);
  chatAlerts = chatAlerts.map((c) => ({ ...c, unread: false }));
  drawAll();
  showToast("✓ All Caught Up", "Every notification marked as read.");
}

function clearAllNotifications() {
  buildUnifiedItems().forEach((item) => {
    dismissedIds.add(String(item.id));
    readIds.add(String(item.id));
  });
  saveIdSet(DISMISSED_KEY, dismissedIds);
  saveIdSet(READ_KEY, readIds);
  chatAlerts = [];
  drawAll();
  showToast("🗑 Cleared", "All notifications cleared.");
}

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
let chatAlerts = [];
let seenMsgIds = new Set();
let stops = [];
let chatStops = new Map();
let pageFilter = "all";
let appStartedAt = Date.now();
let initialNewsLoaded = false;

/* TOAST CONTAINER */
const toastWrap = el("div", { id: "sfToastWrap", className: "sf-toast-wrap" });
document.body.append(toastWrap);

function showToast(title, body, onClick = null) {
  const t = el("div", { className: "sf-toast" });
  t.append(el("strong", { textContent: title }), el("span", { textContent: body }));
  if (onClick) {
    t.style.cursor = "pointer";
    t.onclick = () => { t.remove(); onClick(); };
  }
  toastWrap.append(t);
  requestAnimationFrame(() => t.classList.add("show"));
  setTimeout(() => {
    t.classList.remove("show");
    setTimeout(() => t.remove(), 300);
  }, 4200);
}

/* BROWSER / BACKGROUND NOTIFICATIONS */
function getPermStatus() {
  if (!("Notification" in window)) return "unsupported";
  return Notification.permission;
}

async function fireSystemNotification(title, body, hash = "#notifications") {
  if (getPermStatus() !== "granted") return;
  try {
    if ("serviceWorker" in navigator) {
      const reg = await navigator.serviceWorker.ready.catch(() => null);
      if (reg?.showNotification) {
        await reg.showNotification(title, {
          body,
          icon: "./icon-192.png",
          badge: "./icon-192.png",
          tag: `sf-${Date.now()}`,
          data: { url: `./${hash}` }
        });
        return;
      }
    }
    const n = new Notification(title, { body, icon: "./icon-192.png" });
    n.onclick = () => {
      window.focus();
      if (hash) window.sfApp?.navigate(hash.replace(/^#/, ""));
      n.close();
    };
  } catch {}
}

function updatePermUI() {
  const st = getPermStatus();
  const pill = document.getElementById("ntPermStatus");
  const btn = document.getElementById("ntEnableBgBtn");
  const testBtn = document.getElementById("ntTestBgBtn");
  if (pill) {
    pill.textContent =
      st === "granted" ? "✓ Background Alerts On"
      : st === "denied" ? "✗ Blocked in Browser Settings"
      : st === "unsupported" ? "Not supported on this browser"
      : "Not enabled yet";
  }
  if (btn) btn.hidden = st === "granted" || st === "unsupported";
  if (testBtn) testBtn.hidden = st !== "granted";
}

function pushChatAlert({ id, title, text, at, friendshipId, otherUid, otherName, page: targetPage }) {
  const key = `chat_${id || `${title}|${at}`}`;
  if (seenMsgIds.has(key) || dismissedIds.has(key)) return;
  seenMsgIds.add(key);

  const alertObj = {
    id: key,
    kind: "chat",
    title,
    text,
    at: at || Date.now(),
    unread: !readIds.has(key),
    friendshipId: friendshipId || null,
    otherUid: otherUid || null,
    otherName: otherName || title,
    page: targetPage || "friends"
  };
  chatAlerts = [alertObj, ...chatAlerts].slice(0, 35);
  drawAll();

  const openFn = () => {
    markOneRead(key);
    if (friendshipId && window.sfFriends?.openChatById) {
      window.sfFriends.openChatById(friendshipId, otherName || title, otherUid);
    } else {
      window.sfApp?.navigate(targetPage || "friends");
    }
  };
  showToast(`💬 ${title}`, text, openFn);
  if (document.hidden || getPermStatus() === "granted") {
    fireSystemNotification(`💬 ${title}`, text, `#${targetPage || "friends"}`);
  }
}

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
    el("p", { textContent: "Tap any message to mark it read, remove individual alerts, or clear everything at once." })
  );
  const headBtns = el("div", { className: "sf-row", style: "margin-top:0" });
  const markBtn = el("button", { type: "button", className: "sound-pill-mini", id: "ntMarkRead", textContent: "✓ Mark all read" });
  markBtn.onclick = markAllRead;
  const clearBtn = el("button", { type: "button", className: "sound-pill-mini nt-danger-btn", id: "ntClearAll", textContent: "🗑 Clear all" });
  clearBtn.onclick = clearAllNotifications;
  headBtns.append(markBtn, clearBtn);
  head.append(hWrap, headBtns);

  const permCard = el("div", { className: "sf-card nt-perm-card" });
  const permInfo = el("div");
  permInfo.append(
    el("strong", { textContent: "🔔 Background Alerts" }),
    el("p", { className: "sf-muted", id: "ntPermStatus", textContent: "Checking permission..." })
  );
  const permBtns = el("div", { className: "sf-row", style: "margin-top:0" });
  const enableBtn = el("button", { type: "button", className: "primary-save-btn sf-inline-btn", id: "ntEnableBgBtn", textContent: "Allow Notifications" });
  const testBtn = el("button", { type: "button", className: "sound-pill-mini", id: "ntTestBgBtn", textContent: "Send Test Alert", hidden: true });
  enableBtn.onclick = async () => {
    if (!("Notification" in window)) return;
    try {
      const res = await Notification.requestPermission();
      updatePermUI();
      if (res === "granted") {
        fireSystemNotification("StudyFlow Alerts Enabled!", "You'll now get chat, call & developer updates.", "#notifications");
      }
    } catch {}
  };
  testBtn.onclick = () => fireSystemNotification("StudyFlow Test", "Background notifications are working! 🎉", "#notifications");
  permBtns.append(enableBtn, testBtn);
  permCard.append(permInfo, permBtns);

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
    ["unread", "Unread"],
    ["chat", "Chats"],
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
  page.replaceChildren(head, permCard, adminCard, filterBar, feed);
  updatePermUI();

  const sendAdminNote = async () => {
    const text = adminInput.value.trim();
    if (!text) return;
    adminSend.disabled = true;
    adminStatus.textContent = "Sending...";
    try {
      const legacyOnly = await sendAnnouncement(text);
      adminInput.value = "";
      adminStatus.textContent = legacyOnly
        ? "Sent! (Publish firestore.rules in Firebase Console so your name & icon appear too.)"
        : "Notification pushed to everyone ✓";
    } catch (e) {
      adminStatus.textContent = e?.code === "permission-denied"
        ? "Blocked: publish firestore.rules in Firebase Console AND confirm your UID exists under /admins/{UID}."
        : "Failed: " + (e.code || e.message);
    } finally {
      adminSend.disabled = false;
    }
  };
  adminSend.onclick = sendAdminNote;
  adminInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); sendAdminNote(); }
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
  try { await sendAnnouncement(text); popInput.value = ""; }
  catch (e) { window.sfToast?.("Not sent: " + (e.code || e.message), "error"); }
  finally { popSendBtn.disabled = false; }
};
popInput.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); popSendBtn.click(); } });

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
  } catch { adminProfile = { name: "Developer", icon: "🛠️" }; }
  const meta = document.getElementById("ntAdminMeta");
  if (meta) meta.textContent = `Posting as ${adminProfile.icon} ${adminProfile.name}.`;
}

async function sendAnnouncement(text) {
  await loadAdminIdentity();
  const payload = {
    text: text.slice(0, 200),
    at: Date.now(),
    authorUid: user.uid,
    authorName: adminProfile.name,
    authorIcon: adminProfile.icon
  };
  try {
    await addDoc(collection(db, "announcements"), payload);
    return false;
  } catch (e) {
    // Fallback for older live Firestore rules that only allow ['text', 'at']
    if (e?.code === "permission-denied") {
      await addDoc(collection(db, "announcements"), {
        text: text.slice(0, 200),
        at: Date.now()
      });
      return true;
    }
    throw e;
  }
}

function getPendingTasksCount() {
  try {
    const list = JSON.parse(localStorage.getItem("sf_tasks")) || [];
    return list.filter((t) => !t.done).length;
  } catch { return 0; }
}

function buildUnifiedItems() {
  const list = [];

  chatAlerts.forEach((c) => {
    const id = String(c.id);
    if (dismissedIds.has(id)) return;
    list.push({
      id,
      kind: "chat",
      at: c.at,
      unread: c.unread && !readIds.has(id),
      icon: "💬",
      title: c.title,
      badge: "Chat",
      text: c.text,
      chat: c
    });
  });

  news.forEach((n) => {
    const id = `dev_${n.id}`;
    if (dismissedIds.has(id)) return;
    list.push({
      id,
      kind: "dev",
      at: Number(n.at || 0),
      unread: !readIds.has(id),
      icon: n.authorIcon || "🛠️",
      title: n.authorName || "StudyFlow Team",
      badge: "Developer",
      text: n.text || "",
      authorUid: n.authorUid || null
    });
  });

  requests.forEach((req) => {
    const id = `req_${req.id}`;
    if (dismissedIds.has(id)) return;
    list.push({
      id,
      kind: "friends",
      at: Number(req.at || Date.now()),
      unread: !readIds.has(id),
      icon: "👥",
      title: `Friend request from ${req.fromName}`,
      badge: "Request",
      text: `@${req.fromName} wants to study together with you.`,
      req
    });
  });

  const pending = getPendingTasksCount();
  if (pending > 0) {
    const id = `tasks_${new Date().toISOString().slice(0, 10)}_${pending}`;
    if (!dismissedIds.has(id)) {
      list.push({
        id,
        kind: "tasks",
        at: 0,
        unread: !readIds.has(id),
        icon: "📝",
        title: `${pending} pending task${pending === 1 ? "" : "s"}`,
        badge: "Planner",
        text: "Tap to open Today's Planner and check them off."
      });
    }
  }

  return list.sort((a, b) => {
    if (a.unread !== b.unread) return a.unread ? -1 : 1;
    return b.at - a.at;
  });
}

function renderNotifCard(item, compact = false) {
  const card = el("div", {
    className: `nt-item nt-${item.kind}` + (item.unread ? " unread" : " is-read") + (compact ? " compact" : "")
  });
  const top = el("div", { className: "nt-item-top" });
  const who = el("div", { className: "nt-author" });
  who.append(el("span", { className: "nt-icon", textContent: item.icon }));

  if (item.authorUid && window.openUserProfile) {
    const authorBtn = el("button", { type: "button", className: "nt-author-btn", textContent: item.title });
    authorBtn.onclick = (e) => { e.stopPropagation(); markOneRead(item.id); box.hidden = true; window.openUserProfile(item.authorUid, item.title); };
    who.append(authorBtn);
  } else if (item.req && window.openUserProfile) {
    const authorBtn = el("button", { type: "button", className: "nt-author-btn", textContent: item.title });
    authorBtn.onclick = (e) => { e.stopPropagation(); markOneRead(item.id); box.hidden = true; window.openUserProfile(item.req.from, item.req.fromName); };
    who.append(authorBtn);
  } else {
    who.append(el("strong", { textContent: item.title }));
  }

  const meta = el("div", { className: "nt-meta" });
  meta.append(el("span", { className: `nt-tag nt-tag-${item.kind}`, textContent: item.badge }));
  if (item.at > 0) meta.append(el("small", { className: "sf-muted", textContent: formatTime(item.at) }));

  // Individual Read + Remove buttons!
  const itemCtrls = el("div", { className: "nt-item-ctrls" });
  if (item.unread) {
    const readBtn = el("button", { type: "button", className: "nt-ctrl-btn", textContent: "✓", title: "Mark as read" });
    readBtn.onclick = (e) => { e.stopPropagation(); markOneRead(item.id); };
    itemCtrls.append(readBtn);
  }
  const delBtn = el("button", { type: "button", className: "nt-ctrl-btn nt-del-btn", textContent: "×", title: "Remove notification" });
  delBtn.onclick = (e) => { e.stopPropagation(); dismissOne(item.id); };
  itemCtrls.append(delBtn);
  meta.append(itemCtrls);

  top.append(who, meta);
  card.append(top, el("p", { className: "nt-text", textContent: item.text }));

  card.style.cursor = "pointer";
  card.onclick = () => {
    markOneRead(item.id);
    if (item.kind === "chat" && item.chat) {
      box.hidden = true;
      if (item.chat.friendshipId && window.sfFriends?.openChatById) {
        window.sfFriends.openChatById(item.chat.friendshipId, item.chat.otherName, item.chat.otherUid);
      } else window.sfApp?.navigate(item.chat.page || "friends");
    } else if (item.kind === "tasks") {
      box.hidden = true;
      window.sfApp?.navigate("planner");
    }
  };

  if (item.kind === "friends" && item.req) {
    const actions = el("div", { className: "sf-row nt-actions" });
    const acceptBtn = el("button", { type: "button", className: "sound-pill-mini nt-accept", textContent: "Accept" });
    const declineBtn = el("button", { type: "button", className: "sound-pill-mini", textContent: "Decline" });
    acceptBtn.onclick = (e) => { e.stopPropagation(); markOneRead(item.id); window.sfFriends?.acceptRequest(item.req.id); };
    declineBtn.onclick = (e) => { e.stopPropagation(); dismissOne(item.id); window.sfFriends?.declineOrRemove(item.req.id, item.req.fromName, true); };
    actions.append(acceptBtn, declineBtn);
    card.append(actions);
  }
  return card;
}

function updateBadges() {
  const unread = buildUnifiedItems().filter((i) => i.unread).length;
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
  const headActs = el("div", { style: "display:flex;gap:8px;align-items:center" });
  const mrBtn = el("button", { type: "button", className: "nt-link-btn", textContent: "Read all" });
  mrBtn.onclick = (e) => { e.stopPropagation(); markAllRead(); };
  const clBtn = el("button", { type: "button", className: "nt-link-btn", textContent: "Clear" });
  clBtn.onclick = (e) => { e.stopPropagation(); clearAllNotifications(); };
  const viewAll = el("button", { type: "button", className: "nt-link-btn", textContent: "All →" });
  viewAll.onclick = () => { box.hidden = true; window.sfApp?.navigate("notifications"); };
  headActs.append(mrBtn, clBtn, viewAll);
  head.append(el("b", { textContent: "Notifications" }), headActs);

  const listWrap = el("div", { className: "nt-pop-list" });
  if (!items.length) listWrap.append(el("p", { className: "sf-muted", textContent: "All clear! No notifications." }));
  else items.slice(0, 8).forEach((item) => listWrap.append(renderNotifCard(item, true)));

  box.replaceChildren(head, ...(isAdmin ? [popSend] : []), listWrap);
}

function drawPage() {
  const adminCard = document.getElementById("ntAdminCard");
  if (adminCard) adminCard.hidden = !isAdmin;
  const feed = document.getElementById("ntPageFeed");
  if (!feed) return;
  const all = buildUnifiedItems();
  const filtered = pageFilter === "all" ? all
    : pageFilter === "unread" ? all.filter((i) => i.unread)
    : all.filter((i) => i.kind === pageFilter);
  if (!filtered.length) {
    feed.replaceChildren(el("div", { className: "sf-card sf-empty", textContent: pageFilter === "unread" ? "No unread notifications! 🎉" : "No notifications in this category." }));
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
  }
  drawAll();
};

document.addEventListener("click", (e) => {
  if (!box.hidden && !wrap.contains(e.target)) box.hidden = true;
});

onSnapshot(
  query(collection(db, "announcements"), orderBy("at", "desc"), limit(25)),
  (s) => {
    if (initialNewsLoaded) {
      s.docChanges().forEach((chg) => {
        if (chg.type === "added") {
          const n = chg.doc.data();
          if (Number(n.at || 0) > appStartedAt - 5000 && n.authorUid !== user?.uid) {
            showToast(`${n.authorIcon || "🛠️"} ${n.authorName || "Developer"}`, n.text, () => window.sfApp?.navigate("notifications"));
            fireSystemNotification(`${n.authorName || "StudyFlow"} posted an update`, n.text, "#notifications");
          }
        }
      });
    }
    initialNewsLoaded = true;
    news = s.docs.map((d) => ({ id: d.id, ...d.data() }));
    drawAll();
  },
  () => {}
);

function syncChatListeners(acceptedFriendships, myUid) {
  const activeIds = new Set(acceptedFriendships.map((f) => f.id));
  for (const [id, stop] of chatStops.entries()) {
    if (!activeIds.has(id)) { stop(); chatStops.delete(id); }
  }
  acceptedFriendships.forEach((f) => {
    if (chatStops.has(f.id)) return;
    const otherUid = (f.users || []).find((x) => x !== myUid);
    const otherName = f.from === myUid ? f.toName : f.fromName;
    const stop = onSnapshot(
      query(collection(db, "friendships", f.id, "messages"), orderBy("at"), limitToLast(1)),
      (snap) => {
        snap.docChanges().forEach((chg) => {
          if (chg.type !== "added") return;
          const m = chg.doc.data();
          if (m.from === myUid) return;
          const msgAt = Number(m.at || 0);
          if (msgAt < appStartedAt - 5000) return;
          const preview = m.text || (m.type === "image" ? "📷 Photo" : m.type === "video" ? "🎬 Video" : m.type === "audio" ? "🎤 Voice note" : `📄 ${m.fileName || "Document"}`);
          pushChatAlert({
            id: chg.doc.id,
            title: otherName || "Friend",
            text: preview,
            at: msgAt,
            friendshipId: f.id,
            otherUid,
            otherName: otherName || "Friend",
            page: "friends"
          });
        });
      },
      () => {}
    );
    chatStops.set(f.id, stop);
  });
}

onAuthStateChanged(getAuth(getApp()), async (u) => {
  isAdmin = false;
  stops.forEach((s) => s());
  stops = [];
  for (const stop of chatStops.values()) stop();
  chatStops.clear();
  requests = [];
  chatAlerts = [];
  user = u;
  drawAll();
  if (!u) return;

  stops = [
    onSnapshot(
      query(collection(db, "friendships"), where("users", "array-contains", u.uid)),
      (s) => {
        const all = s.docs.map((d) => ({ id: d.id, ...d.data() }));
        requests = all.filter((f) => f.status === "pending" && f.from !== u.uid);
        syncChatListeners(all.filter((f) => f.status === "accepted"), u.uid);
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
window.addEventListener("sf:profile-updated", () => { if (isAdmin) loadAdminIdentity(); });
window.addEventListener("sf:page-change", (e) => {
  if (e.detail?.page === "notifications") {
    updatePermUI();
    drawAll();
  }
});

window.sfNotify = { refresh: drawAll, pushChatAlert, showToast, markAllRead, clearAllNotifications };
