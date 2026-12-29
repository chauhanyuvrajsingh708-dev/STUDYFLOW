import { getApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  limitToLast,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";
import { getStorage, ref as storageRef, uploadBytesResumable, getDownloadURL } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-storage.js";
import { getLevelInfo } from "./xp.js?v=2";

const app = getApp();
const db = getFirestore(app);
const storage = getStorage(app);
const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);

let user = null;
let myName = null;
let friendships = [];
let directory = [];
let activeTab = "friends";
let openId = null;
let openFriendName = "";
let openFriendUid = null;
let focusEnd = 0;
let stopList = null;
let stopChat = null;
let chatRecorder = null;

const container = document.getElementById("friends");
if (container) {
  container.innerHTML = `
    <div class="section-header">
      <div>
        <p class="eyebrow">STUDY TOGETHER</p>
        <h1>Friends</h1>
        <p>Find friends, check everyone's level & streak, share photos/videos/documents, and start voice or video calls.</p>
      </div>
      <span class="profile-pill" id="frMyHandle">Not signed in</span>
    </div>

    <div class="sf-card" id="frAddCard">
      <div class="sf-row">
        <input type="text" id="frName" placeholder="Add friend by username (e.g. aditya_07)" maxlength="20" autocomplete="off">
        <button type="button" class="primary-save-btn sf-inline-btn" id="frAdd">+ Add Friend</button>
      </div>
      <p id="frStatus" class="sf-muted">Sign in to connect with friends.</p>
    </div>

    <div class="sf-row sf-filter-row" id="frTabs">
      <button type="button" class="sound-pill active" data-fr-tab="friends">Friends <span id="frCountFriends">0</span></button>
      <button type="button" class="sound-pill" data-fr-tab="incoming">Requests <span id="frCountIncoming">0</span></button>
      <button type="button" class="sound-pill" data-fr-tab="outgoing">Sent <span id="frCountOutgoing">0</span></button>
      <button type="button" class="sound-pill" data-fr-tab="discover">Find Users</button>
    </div>

    <div class="sf-card" id="frTabBody">
      <div id="frList" class="fr-list"></div>
      <div id="frDiscoverWrap" hidden>
        <div class="sf-row">
          <input type="text" id="frDiscoverSearch" placeholder="Search users by name or @username...">
          <button type="button" class="sound-pill-mini" id="frRefreshUsers">Refresh</button>
        </div>
        <div id="frDiscoverList" class="fr-list"></div>
      </div>
    </div>

    <div class="sf-card" id="frChat" hidden>
      <div class="fr-chat-head">
        <div>
          <h2 id="frTitle">Chat</h2>
          <b id="frTimer" class="fr-timer-pill"></b>
        </div>
        <div class="sf-row fr-chat-actions">
          <button type="button" class="sound-pill-mini" id="frCloseChat">← Back</button>
          <button type="button" class="sound-pill-mini" id="frChatProfile">Profile</button>
          <button type="button" class="sound-pill-mini" id="frFocus">Focus 25m</button>
          <button type="button" class="sound-pill-mini" id="frVoiceCall" title="Start Voice Call">📞 Voice</button>
          <button type="button" class="sound-pill-mini" id="frVideo" title="Start Video Call">📹 Video</button>
        </div>
      </div>
      <div id="frMsgs" class="fr-msgs"></div>
      <input type="file" id="frFileInput" hidden accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt,.md,.csv,.ppt,.pptx,.xls,.xlsx,.zip">
      <div id="frUploadStatus" class="sf-muted" style="font-size:12px;margin-top:6px" hidden></div>
      <div class="sf-row fr-send-row ai-compose-row">
        <button type="button" class="ai-tool-btn" id="frAttachBtn" title="Share photo, video, or document">📎</button>
        <button type="button" class="ai-tool-btn" id="frMicBtn" title="Send voice note">🎤</button>
        <input type="text" id="frText" placeholder="Write a message..." maxlength="500" autocomplete="off">
        <button type="button" class="primary-save-btn sf-inline-btn" id="frSend">Send</button>
      </div>
    </div>
  `;
}

const $ = (id) => document.getElementById(id);
const say = (t) => { if ($("frStatus")) $("frStatus").textContent = t; };
const setUploadStatus = (t) => {
  const s = $("frUploadStatus");
  if (!s) return;
  s.hidden = !t;
  s.textContent = t || "";
};

function btn(text, fn, cls = "sound-pill-mini") {
  const b = el("button", { type: "button", className: cls, textContent: text });
  b.onclick = fn;
  return b;
}

function getOtherUid(f) {
  return (f.users || []).find((uid) => uid !== user?.uid) || null;
}

function getRelation(otherUid) {
  if (!user || !otherUid || otherUid === user.uid) return { status: "self" };
  const f = friendships.find((x) => (x.users || []).includes(otherUid));
  if (!f) return { status: "none" };
  if (f.status === "accepted") return { status: "friends", id: f.id, name: f.from === user.uid ? f.toName : f.fromName };
  if (f.from === user.uid) return { status: "outgoing", id: f.id, name: f.toName };
  return { status: "incoming", id: f.id, name: f.fromName };
}

function closeChat() {
  stopChat?.();
  stopChat = null;
  chatRecorder?.stop?.();
  openId = null;
  openFriendUid = null;
  openFriendName = "";
  focusEnd = 0;
  setUploadStatus("");
  if ($("frChat")) $("frChat").hidden = true;
}

async function claimUsername() {
  if (!user) return null;
  const raw = prompt("Choose a username first (3-20 chars: a-z, 0-9, _)")?.trim().toLowerCase();
  if (!raw) return null;
  if (!/^[a-z0-9_]{3,20}$/.test(raw)) {
    say("Username must be 3-20 chars: lowercase letters, numbers, or _.");
    return null;
  }
  try {
    await setDoc(doc(db, "usernames", raw), { uid: user.uid, username: raw, email: user.email });
    await setDoc(doc(db, "users", user.uid), { username: raw }, { merge: true });
    await setDoc(doc(db, "profiles", user.uid), { username: raw, updatedAt: Date.now() }, { merge: true });
    myName = raw;
    updateHandlePill();
    window.sfApp?.setTopbarName(`@${myName}`);
    window.dispatchEvent(new CustomEvent("sf:profile-updated"));
    say(`Username set to @${myName}.`);
    return myName;
  } catch {
    say("That username is already taken.");
    return null;
  }
}

function updateHandlePill() {
  const pill = $("frMyHandle");
  if (!pill) return;
  if (!user) pill.textContent = "Not signed in";
  else if (myName) pill.textContent = `@${myName}`;
  else pill.textContent = "Set username in Profile";
}

function formatUserStatsBadge(prof) {
  if (!prof) return null;
  const score = Number(prof.score || 0);
  const lv = getLevelInfo(score);
  const streak = Number(prof.streak || 0);
  const wrap = el("span", { className: "xp-inline-badges", style: "margin-top:4px;justify-content:flex-start" });
  const gp = el("span", { className: "xp-grade-pill xs", textContent: prof.grade || lv.grade });
  gp.style.setProperty("--grade-color", lv.color);
  gp.style.setProperty("--grade-glow", lv.glow);
  wrap.append(
    gp,
    el("span", { className: "xp-level-pill xs", textContent: `Lv. ${prof.level || lv.level}` }),
    el("span", { className: "xp-level-pill xs", textContent: `${score} XP` }),
    el("span", { className: "xp-level-pill xs", textContent: `🔥 ${streak}d` })
  );
  return wrap;
}

async function sendFriendRequest(targetUsername, targetUid = null) {
  if (!user) { say("Sign in first."); return false; }
  if (!myName) {
    await claimUsername();
    if (!myName) return false;
  }
  let uname = (targetUsername || "").trim().toLowerCase().replace(/^@/, "");
  let otherUid = targetUid;
  if (!uname && otherUid) uname = (directory.find((x) => x.uid === otherUid)?.username || "").trim().toLowerCase();
  if (!otherUid && uname) {
    try { otherUid = (await getDoc(doc(db, "usernames", uname))).data()?.uid || null; } catch { otherUid = null; }
  }
  if (!uname && otherUid) { say("This user hasn't set a username yet."); return false; }
  if (!otherUid || otherUid === user.uid) { say("User not found."); return false; }

  const users = [user.uid, otherUid].sort();
  try {
    await setDoc(doc(db, "friendships", users.join("_")), {
      users, from: user.uid, fromName: myName, toName: uname, status: "pending"
    });
    say(`Friend request sent to @${uname}!`);
    return true;
  } catch {
    say("Could not send request. You may already be friends or have a pending request.");
    return false;
  }
}

async function acceptRequest(id) {
  try {
    await updateDoc(doc(db, "friendships", id), { status: "accepted" });
    say("Friend request accepted!");
  } catch (e) { say("Could not accept: " + (e.code || e.message)); }
}

async function declineOrRemove(id, label = "this user", skipConfirm = false) {
  if (!skipConfirm && !confirm(`Remove ${label}?`)) return;
  try {
    await deleteDoc(doc(db, "friendships", id));
    if (openId === id) closeChat();
    say(`Removed ${label}.`);
  } catch (e) { say("Failed: " + (e.code || e.message)); }
}

function formatChatDateHeading(ms) {
  if (!ms) return "";
  const d = new Date(ms);
  const now = new Date();
  const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  if (sameDay(d, now)) return "Today";
  const y = new Date(now); y.setDate(now.getDate() - 1);
  if (sameDay(d, y)) return "Yesterday";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function formatChatTime(ms) {
  if (!ms) return "";
  return new Date(ms).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
}

const EDIT_WINDOW_MS = 5 * 60 * 1000;

function renderMessageNode(msgId, m) {
  const mine = m.from === user.uid;
  const bubble = el("div", { className: mine ? "fr-msg mine" : "fr-msg" });
  const senderPrefix = !mine ? `${openFriendName}: ` : "";

  if (m.fileUrl && (m.type === "image" || String(m.mimeType || "").startsWith("image/"))) {
    if (!mine) bubble.append(el("small", { className: "fr-msg-sender", textContent: openFriendName }));
    const img = el("img", { src: m.fileUrl, alt: m.fileName || "Photo", className: "fr-chat-img", loading: "lazy" });
    img.onclick = () => window.open(m.fileUrl, "_blank", "noopener");
    bubble.append(img);
    if (m.text) bubble.append(el("div", { textContent: m.text, style: "margin-top:4px" }));
  } else if (m.fileUrl && (m.type === "video" || String(m.mimeType || "").startsWith("video/"))) {
    if (!mine) bubble.append(el("small", { className: "fr-msg-sender", textContent: openFriendName }));
    const vid = el("video", { src: m.fileUrl, controls: true, className: "fr-chat-vid", preload: "metadata" });
    bubble.append(vid);
    if (m.text) bubble.append(el("div", { textContent: m.text, style: "margin-top:4px" }));
  } else if (m.fileUrl && (m.type === "audio" || String(m.mimeType || "").startsWith("audio/"))) {
    if (!mine) bubble.append(el("small", { className: "fr-msg-sender", textContent: openFriendName }));
    const aud = el("audio", { src: m.fileUrl, controls: true, className: "fr-chat-audio" });
    bubble.append(aud);
  } else if (m.fileUrl) {
    if (!mine) bubble.append(el("small", { className: "fr-msg-sender", textContent: openFriendName }));
    const link = el("a", {
      href: m.fileUrl,
      target: "_blank",
      rel: "noopener",
      download: m.fileName || "document",
      className: "fr-file-pill",
      textContent: `📄 ${m.fileName || "Document"}${m.fileSize ? ` (${Math.max(1, Math.round(m.fileSize / 1024))} KB)` : ""}`
    });
    bubble.append(link);
    if (m.text) bubble.append(el("div", { textContent: m.text, style: "margin-top:4px" }));
  } else {
    bubble.append(el("div", { textContent: `${senderPrefix}${m.text || ""}` }));
  }

  // Date & Time + 5-min Edit / Delete controls for own messages!
  const meta = el("div", { className: "fr-msg-meta" });
  const dateLbl = formatChatDateHeading(m.at);
  const timeLbl = formatChatTime(m.at);
  meta.append(el("span", { textContent: `${dateLbl ? dateLbl + ", " : ""}${timeLbl}${m.editedAt ? " · edited" : ""}` }));

  const canModify = mine && openId && msgId && Date.now() - Number(m.at || 0) <= EDIT_WINDOW_MS;
  if (canModify) {
    const editBtn = el("button", { type: "button", className: "fr-msg-act", textContent: "✎ Edit", title: "Edit message (within 5 min)" });
    editBtn.onclick = async () => {
      const updated = prompt("Edit message (within 5 mins of sending):", m.text || "");
      if (updated === null) return;
      const trimmed = updated.trim().slice(0, 500);
      if (!trimmed && !m.fileUrl) return;
      try {
        await updateDoc(doc(db, "friendships", openId, "messages", msgId), {
          text: trimmed,
          editedAt: Date.now()
        });
      } catch (e) {
        window.sfToast?.(e?.code === "permission-denied"
          ? "Edit window expired (5 mins) or unavailable right now."
          : "Edit failed: " + (e.code || e.message), "error");
      }
    };
    const delBtn = el("button", { type: "button", className: "fr-msg-act del", textContent: "🗑 Delete", title: "Delete message (within 5 min)" });
    delBtn.onclick = async () => {
      if (!confirm("Delete this message for both of you?")) return;
      try {
        await deleteDoc(doc(db, "friendships", openId, "messages", msgId));
      } catch (e) {
        window.sfToast?.(e?.code === "permission-denied"
          ? "Delete window expired (5 mins) or unavailable right now."
          : "Delete failed: " + (e.code || e.message), "error");
      }
    };
    meta.append(editBtn, delBtn);
  }
  bubble.append(meta);
  return bubble;
}

function openChatById(id, name, otherUid = null) {
  if (!id || !user) return;
  window.sfApp?.navigate("friends");
  closeChat();
  openId = id;
  openFriendName = name || "Friend";
  openFriendUid = otherUid;
  $("frChat").hidden = false;
  $("frTitle").textContent = `Chat with ${openFriendName}`;
  getDoc(doc(db, "friendships", id)).then((d) => { focusEnd = d.data()?.focusEnd || 0; }).catch(() => {});
  stopChat = onSnapshot(
    query(collection(db, "friendships", id, "messages"), orderBy("at"), limitToLast(60)),
    (snap) => {
      const box = $("frMsgs");
      if (!box) return;
      if (snap.empty) {
        box.replaceChildren(el("p", { className: "sf-muted", textContent: "No messages yet. Say hi or share a note! 👋" }));
        return;
      }
      const nodes = [];
      let lastDay = "";
      snap.docs.forEach((d) => {
        const m = d.data();
        const dayLabel = formatChatDateHeading(m.at);
        if (dayLabel && dayLabel !== lastDay) {
          nodes.push(el("div", { className: "fr-date-sep", textContent: dayLabel }));
          lastDay = dayLabel;
        }
        nodes.push(renderMessageNode(d.id, m));
      });
      box.replaceChildren(...nodes);
      box.scrollTop = box.scrollHeight;
    },
    () => say("Chat failed to load.")
  );
  setTimeout(() => $("frText")?.focus(), 40);
}

function findProfile(uid) {
  return directory.find((p) => p.uid === uid) || null;
}

function renderList() {
  const accepted = friendships.filter((f) => f.status === "accepted");
  const incoming = friendships.filter((f) => f.status === "pending" && f.from !== user?.uid);
  const outgoing = friendships.filter((f) => f.status === "pending" && f.from === user?.uid);

  if ($("frCountFriends")) $("frCountFriends").textContent = String(accepted.length);
  if ($("frCountIncoming")) $("frCountIncoming").textContent = String(incoming.length);
  if ($("frCountOutgoing")) $("frCountOutgoing").textContent = String(outgoing.length);

  if (openId && !friendships.some((f) => f.id === openId)) closeChat();
  const active = friendships.find((f) => f.id === openId);
  if (active) focusEnd = active.focusEnd || 0;

  const listEl = $("frList");
  const discoverWrap = $("frDiscoverWrap");
  if (!listEl || !discoverWrap) return;

  if (activeTab === "discover") {
    listEl.hidden = true;
    discoverWrap.hidden = false;
    renderDiscover();
    return;
  }
  listEl.hidden = false;
  discoverWrap.hidden = true;

  const rows = activeTab === "friends" ? accepted : activeTab === "incoming" ? incoming : outgoing;
  if (!user) {
    listEl.replaceChildren(el("p", { className: "sf-muted", textContent: "Sign in to view your friends." }));
    return;
  }
  if (!rows.length) {
    listEl.replaceChildren(el("p", {
      className: "sf-muted",
      textContent: activeTab === "friends" ? "No friends yet. Add someone by username or browse Find Users!" :
        activeTab === "incoming" ? "No pending friend requests." : "No sent requests waiting."
    }));
    return;
  }

  listEl.replaceChildren(
    ...rows.map((f) => {
      const mine = f.from === user.uid;
      const otherUid = getOtherUid(f);
      const prof = findProfile(otherUid);
      const handle = mine ? f.toName : f.fromName;
      const display = prof?.name || handle;

      const row = el("div", { className: "fr-user-row" });
      const info = el("div", { className: "fr-user-info" });
      info.append(el("span", { className: "sf-avatar-sm", textContent: prof?.icon || "🙂" }));
      const textWrap = el("div");
      const nameBtn = el("button", { type: "button", className: "fr-name-btn", textContent: display });
      nameBtn.onclick = () => window.openUserProfile?.(otherUid, handle);
      textWrap.append(
        nameBtn,
        el("small", { className: "sf-muted", textContent: `@${handle}${prof?.status ? " · " + prof.status : ""}` })
      );
      const badgeRow = formatUserStatsBadge(prof);
      if (badgeRow) textWrap.append(badgeRow);
      info.append(textWrap);

      const actions = el("div", { className: "sf-row fr-row-actions" });
      actions.append(btn("Profile", () => window.openUserProfile?.(otherUid, handle)));
      if (f.status === "accepted") {
        actions.append(
          btn("Chat", () => openChatById(f.id, display, otherUid)),
          btn("📞", () => window.sfVideoCall?.startVoiceCall?.(f.id, otherUid, display)),
          btn("📹", () => window.sfVideoCall?.startFriendCall?.(f.id, otherUid, display, "video")),
          btn("Remove", () => declineOrRemove(f.id, display))
        );
      } else if (activeTab === "incoming") {
        actions.append(
          btn("Accept", () => acceptRequest(f.id), "sound-pill-mini nt-accept"),
          btn("Decline", () => declineOrRemove(f.id, display, true))
        );
      } else {
        actions.append(btn("Cancel", () => declineOrRemove(f.id, display, true)));
      }
      row.append(info, actions);
      return row;
    })
  );
}

async function loadDirectory() {
  if (!user) { directory = []; return; }
  try {
    const snap = await getDocs(query(collection(db, "profiles"), limit(150)));
    directory = snap.docs.map((d) => ({ uid: d.id, ...d.data() }));
    renderDiscover();
    renderList();
  } catch (e) {
    console.warn("Directory load failed:", e);
  }
}

function renderDiscover() {
  const box = $("frDiscoverList");
  if (!box) return;
  if (!user) { box.replaceChildren(el("p", { className: "sf-muted", textContent: "Sign in to browse users." })); return; }
  const term = ($("frDiscoverSearch")?.value || "").trim().toLowerCase();
  const filtered = directory.filter((p) =>
    !term ||
    String(p.name || "").toLowerCase().includes(term) ||
    String(p.username || "").toLowerCase().includes(term) ||
    String(p.classLevel || "").toLowerCase().includes(term)
  );
  if (!filtered.length) {
    box.replaceChildren(el("p", { className: "sf-muted", textContent: "No matching users found." }));
    return;
  }

  box.replaceChildren(
    ...filtered.map((p) => {
      const rel = getRelation(p.uid);
      const row = el("div", { className: "fr-user-row" });
      const info = el("div", { className: "fr-user-info" });
      info.append(el("span", { className: "sf-avatar-sm", textContent: p.icon || "🙂" }));
      const textWrap = el("div");
      const nameBtn = el("button", { type: "button", className: "fr-name-btn", textContent: p.name || p.username || "Student" });
      nameBtn.onclick = () => window.openUserProfile?.(p.uid, p.name || p.username);
      textWrap.append(
        nameBtn,
        el("small", { className: "sf-muted", textContent: [p.username ? `@${p.username}` : "", p.classLevel ? `Class ${p.classLevel}` : ""].filter(Boolean).join(" · ") || "StudyFlow student" })
      );
      const badgeRow = formatUserStatsBadge(p);
      if (badgeRow) textWrap.append(badgeRow);
      info.append(textWrap);

      const actions = el("div", { className: "sf-row fr-row-actions" });
      actions.append(btn("Profile", () => window.openUserProfile?.(p.uid, p.name || p.username)));
      if (rel.status === "self") actions.append(el("span", { className: "profile-pill", textContent: "You" }));
      else if (rel.status === "friends") actions.append(btn("Chat", () => openChatById(rel.id, p.name || rel.name, p.uid)));
      else if (rel.status === "incoming") actions.append(btn("Accept", () => acceptRequest(rel.id), "sound-pill-mini nt-accept"));
      else if (rel.status === "outgoing") actions.append(el("span", { className: "profile-pill", textContent: "Pending" }));
      else if (p.username) actions.append(btn("+ Add", () => sendFriendRequest(p.username, p.uid)));
      row.append(info, actions);
      return row;
    })
  );
}

/* =================================
   RICH FILE / PHOTO / VIDEO / VOICE UPLOAD
================================= */
function compressImageForChat(file, maxDim = 960, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const s = Math.min(maxDim / width, maxDim / height);
        width = Math.max(1, Math.round(width * s));
        height = Math.max(1, Math.round(height * s));
      }
      const c = document.createElement("canvas");
      c.width = width;
      c.height = height;
      c.getContext("2d").drawImage(img, 0, 0, width, height);
      resolve(c.toDataURL("image/jpeg", quality));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Image decode error")); };
    img.src = url;
  });
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result || ""));
    r.onerror = () => reject(new Error("File read failed"));
    r.readAsDataURL(file);
  });
}

const MAX_UPLOAD_BYTES = 20 * 1024 * 1024; // 20 MB

function uploadWithProgress(refPath, file, mimeType) {
  return new Promise((resolve, reject) => {
    const task = uploadBytesResumable(refPath, file, { contentType: mimeType });
    task.on(
      "state_changed",
      (snap) => {
        const pct = snap.totalBytes ? Math.round((snap.bytesTransferred / snap.totalBytes) * 100) : 0;
        const mbDone = (snap.bytesTransferred / (1024 * 1024)).toFixed(1);
        const mbTot = (snap.totalBytes / (1024 * 1024)).toFixed(1);
        setUploadStatus(`Uploading ${file.name} — ${pct}% (${mbDone}/${mbTot} MB)`);
      },
      (err) => reject(err),
      async () => {
        try { resolve(await getDownloadURL(task.snapshot.ref)); }
        catch (e) { reject(e); }
      }
    );
  });
}

async function sendMediaFile(file) {
  if (!openId || !user || !file) return;
  if (file.size > MAX_UPLOAD_BYTES) {
    window.sfToast?.(`Max file size is 20 MB. "${file.name}" is ${(file.size / (1024 * 1024)).toFixed(1)} MB.`, "warn");
    return;
  }

  const isImg = file.type.startsWith("image/");
  const isVid = file.type.startsWith("video/");
  const isAud = file.type.startsWith("audio/");
  const msgType = isImg ? "image" : isVid ? "video" : isAud ? "audio" : "file";

  setUploadStatus(`Uploading ${file.name}...`);
  let fileUrl = "";
  let mimeType = file.type || "application/octet-stream";

  // Block dangerous HTML/SVG inline uploads
  if (/^(text\/html|image\/svg\+xml)$/i.test(mimeType) || /\.(html?|svg)$/i.test(file.name)) {
    setUploadStatus("");
    window.sfToast?.("HTML and SVG files are blocked for security.", "warn", "Upload a PDF, photo, video, audio, or document.");
    return;
  }

  // Upload up to 20 MB via Firebase Storage with live progress bar
  try {
    const safeName = String(file.name || "file").replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80);
    const refPath = storageRef(storage, `chats/${openId}/${Date.now()}_${safeName}`);
    fileUrl = await uploadWithProgress(refPath, file, mimeType);
  } catch (stErr) {
    // Graceful inline fallback only for small photos/audio/PDFs if Storage isn't enabled yet
    try {
      if (isImg) {
        fileUrl = await compressImageForChat(file);
        mimeType = "image/jpeg";
      } else if (file.size <= 300 * 1024 && (isAud || file.type === "application/pdf" || file.type.startsWith("text/"))) {
        fileUrl = await fileToDataUrl(file);
      } else {
        setUploadStatus("");
        window.sfToast?.(`Couldn't upload "${file.name}" (max 20 MB).`, "error", "Storage may need to be enabled for large files.");
        return;
      }
    } catch {
      setUploadStatus("");
      window.sfToast?.("Upload failed. Please try again.", "error");
      return;
    }
  }

  try {
    await addDoc(collection(db, "friendships", openId, "messages"), {
      from: user.uid,
      text: ($("frText")?.value || "").trim().slice(0, 500),
      type: msgType,
      fileName: String(file.name || msgType).slice(0, 120),
      mimeType: String(mimeType).slice(0, 120),
      fileSize: Math.min(25000000, Number(file.size || 0)),
      fileUrl,
      at: Date.now()
    });
    if ($("frText")) $("frText").value = "";
    setUploadStatus("");
  } catch (e) {
    setUploadStatus("");
    window.sfToast?.("Could not send attachment.", "error", e.code === "permission-denied" ? "Temporarily unavailable." : e.message);
  }
}

$("frAttachBtn")?.addEventListener("click", () => $("frFileInput")?.click());
$("frFileInput")?.addEventListener("change", async (e) => {
  const f = e.target.files?.[0];
  e.target.value = "";
  if (f) await sendMediaFile(f);
});

setTimeout(() => {
  chatRecorder = window.sfAI?.createVoiceRecorder($("frMicBtn"), async (audioAtt) => {
    if (!openId || !audioAtt?.data) return;
    const bytes = Uint8Array.from(atob(audioAtt.data), (c) => c.charCodeAt(0));
    const blob = new Blob([bytes], { type: audioAtt.mimeType || "audio/webm" });
    const file = new File([blob], `voice-${Date.now()}.webm`, { type: audioAtt.mimeType || "audio/webm" });
    await sendMediaFile(file);
  });
}, 100);

/* EVENT WIRING */
$("frTabs")?.querySelectorAll("[data-fr-tab]").forEach((b) => {
  b.addEventListener("click", () => {
    activeTab = b.dataset.frTab;
    $("frTabs").querySelectorAll("[data-fr-tab]").forEach((x) => x.classList.toggle("active", x.dataset.frTab === activeTab));
    if (activeTab === "discover") loadDirectory();
    renderList();
  });
});

$("frAdd")?.addEventListener("click", async () => {
  const val = $("frName")?.value || "";
  if (!val.trim()) return say("Enter a friend's username.");
  const ok = await sendFriendRequest(val);
  if (ok && $("frName")) $("frName").value = "";
});
$("frName")?.addEventListener("keydown", (e) => {
  if (e.key === "Enter") { e.preventDefault(); $("frAdd")?.click(); }
});
$("frDiscoverSearch")?.addEventListener("input", renderDiscover);
$("frRefreshUsers")?.addEventListener("click", loadDirectory);

async function sendMsg() {
  const input = $("frText");
  const text = input?.value.trim();
  if (!text || !openId) return;
  input.value = "";
  try {
    await addDoc(collection(db, "friendships", openId, "messages"), {
      from: user.uid,
      text,
      type: "text",
      at: Date.now()
    });
  } catch (e) {
    input.value = text;
    window.sfToast?.("Message not sent: " + (e.code || e.message), "error");
  }
}
$("frSend")?.addEventListener("click", sendMsg);
$("frText")?.addEventListener("keydown", (e) => {
  if (e.key === "Enter") { e.preventDefault(); sendMsg(); }
});
$("frChatProfile")?.addEventListener("click", () => openFriendUid && window.openUserProfile?.(openFriendUid, openFriendName));
$("frFocus")?.addEventListener("click", () => openId && updateDoc(doc(db, "friendships", openId), { focusEnd: Date.now() + 25 * 60000 }));
$("frVoiceCall")?.addEventListener("click", () => {
  if (!openId || !openFriendUid) return;
  window.sfVideoCall?.startVoiceCall?.(openId, openFriendUid, openFriendName);
});
$("frVideo")?.addEventListener("click", () => {
  if (!openId || !openFriendUid) return;
  window.sfVideoCall?.startFriendCall?.(openId, openFriendUid, openFriendName, "video");
});
$("frCloseChat")?.addEventListener("click", closeChat);

setInterval(() => {
  const timerEl = $("frTimer");
  if (!timerEl) return;
  const s = Math.max(0, Math.round((focusEnd - Date.now()) / 1000));
  timerEl.textContent = s ? `⏱ Together: ${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : "";
}, 1000);

onAuthStateChanged(getAuth(app), async (u) => {
  stopList?.();
  stopList = null;
  closeChat();
  user = u;
  myName = null;
  friendships = [];
  directory = [];
  updateHandlePill();
  renderList();
  if (!u) return say("Sign in to connect with friends.");

  const uData = (await getDoc(doc(db, "users", u.uid)).catch(() => null))?.data();
  myName = uData?.username?.toLowerCase() || null;
  updateHandlePill();
  say(myName ? `Signed in as @${myName}. Add friends or browse Find Users.` : "Set your username in Profile (or add a friend to claim one).");

  stopList = onSnapshot(
    query(collection(db, "friendships"), where("users", "array-contains", u.uid)),
    (snap) => {
      friendships = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      renderList();
      window.dispatchEvent(new CustomEvent("sf:friends-updated"));
    },
    () => say("Friends failed to load. Check Firestore rules.")
  );

  loadDirectory();
});

window.addEventListener("sf:profile-updated", async () => {
  if (!user) return;
  const uData = (await getDoc(doc(db, "users", user.uid)).catch(() => null))?.data();
  myName = uData?.username?.toLowerCase() || myName;
  updateHandlePill();
  loadDirectory();
});

window.addEventListener("sf:page-change", (e) => {
  if (e.detail?.page === "friends" && user) loadDirectory();
});

window.sfFriends = {
  getRelation,
  sendRequest: sendFriendRequest,
  acceptRequest,
  declineOrRemove,
  openChatById,
  refreshDirectory: loadDirectory
};
