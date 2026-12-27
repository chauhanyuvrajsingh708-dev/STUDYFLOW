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

const db = getFirestore(getApp());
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

const container = document.getElementById("friends");
if (container) {
  container.innerHTML = `
    <div class="section-header">
      <div>
        <p class="eyebrow">STUDY TOGETHER</p>
        <h1>Friends</h1>
        <p>Find friends, send requests, view profiles, chat live, and focus together.</p>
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
          <button type="button" class="sound-pill-mini" id="frChatProfile">Profile</button>
          <button type="button" class="sound-pill-mini" id="frFocus">Focus 25m</button>
          <button type="button" class="sound-pill-mini" id="frFocus50">Focus 50m</button>
          <button type="button" class="sound-pill-mini" id="frVideo">Video call</button>
          <button type="button" class="sound-pill-mini" id="frCloseChat">Close</button>
        </div>
      </div>
      <div id="frMsgs" class="fr-msgs"></div>
      <div class="sf-row fr-send-row">
        <input type="text" id="frText" placeholder="Write a message..." maxlength="500" autocomplete="off">
        <button type="button" class="primary-save-btn sf-inline-btn" id="frSend">Send</button>
      </div>
    </div>
  `;
}

const $ = (id) => document.getElementById(id);
const say = (t) => { if ($("frStatus")) $("frStatus").textContent = t; };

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
  openId = null;
  openFriendUid = null;
  openFriendName = "";
  focusEnd = 0;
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

async function sendFriendRequest(targetUsername, targetUid = null) {
  if (!user) {
    say("Sign in first.");
    return false;
  }
  if (!myName) {
    await claimUsername();
    if (!myName) return false;
  }

  let uname = (targetUsername || "").trim().toLowerCase().replace(/^@/, "");
  let otherUid = targetUid;

  if (!uname && otherUid) {
    const p = directory.find((x) => x.uid === otherUid);
    uname = (p?.username || "").trim().toLowerCase();
  }
  if (!otherUid && uname) {
    try {
      otherUid = (await getDoc(doc(db, "usernames", uname))).data()?.uid || null;
    } catch {
      otherUid = null;
    }
  }

  if (!uname && otherUid) {
    say("This user hasn't set a username yet.");
    return false;
  }
  if (!otherUid || otherUid === user.uid) {
    say("User not found.");
    return false;
  }

  const users = [user.uid, otherUid].sort();
  try {
    await setDoc(doc(db, "friendships", users.join("_")), {
      users,
      from: user.uid,
      fromName: myName,
      toName: uname,
      status: "pending"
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
  } catch (e) {
    say("Could not accept: " + (e.code || e.message));
  }
}

async function declineOrRemove(id, label = "this user", skipConfirm = false) {
  if (!skipConfirm && !confirm(`Remove ${label}?`)) return;
  try {
    await deleteDoc(doc(db, "friendships", id));
    if (openId === id) closeChat();
    say(`Removed ${label}.`);
  } catch (e) {
    say("Failed: " + (e.code || e.message));
  }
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
  getDoc(doc(db, "friendships", id)).then((d) => {
    focusEnd = d.data()?.focusEnd || 0;
  }).catch(() => {});
  stopChat = onSnapshot(
    query(collection(db, "friendships", id, "messages"), orderBy("at"), limitToLast(60)),
    (snap) => {
      const box = $("frMsgs");
      if (!box) return;
      if (snap.empty) {
        box.replaceChildren(el("p", { className: "sf-muted", textContent: "No messages yet. Say hi! 👋" }));
        return;
      }
      box.replaceChildren(
        ...snap.docs.map((d) => {
          const m = d.data();
          const mine = m.from === user.uid;
          const p = el("p", {
            className: mine ? "fr-msg mine" : "fr-msg",
            textContent: mine ? m.text : `${openFriendName}: ${m.text}`
          });
          return p;
        })
      );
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
  if (rows.length === 0) {
    const emptyText =
      activeTab === "friends" ? "No friends yet. Add someone by username or check Find Users!" :
      activeTab === "incoming" ? "No pending friend requests." :
      "No sent requests waiting.";
    listEl.replaceChildren(el("p", { className: "sf-muted", textContent: emptyText }));
    return;
  }

  listEl.replaceChildren(
    ...rows.map((f) => {
      const mine = f.from === user.uid;
      const otherUid = getOtherUid(f);
      const prof = findProfile(otherUid);
      const handle = mine ? f.toName : f.fromName;
      const display = prof?.name || handle;
      const icon = prof?.icon || "🙂";

      const row = el("div", { className: "fr-user-row" });
      const info = el("div", { className: "fr-user-info" });
      const av = el("span", { className: "sf-avatar-sm", textContent: icon });
      const textWrap = el("div");
      const nameBtn = el("button", { type: "button", className: "fr-name-btn", textContent: display });
      nameBtn.onclick = () => window.openUserProfile?.(otherUid, handle);
      textWrap.append(
        nameBtn,
        el("small", { className: "sf-muted", textContent: `@${handle}${prof?.status ? " · " + prof.status : ""}` })
      );
      info.append(av, textWrap);

      const actions = el("div", { className: "sf-row fr-row-actions" });
      actions.append(btn("Profile", () => window.openUserProfile?.(otherUid, handle)));

      if (f.status === "accepted") {
        actions.append(
          btn("Chat", () => openChatById(f.id, display, otherUid)),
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
  if (!user) {
    directory = [];
    return;
  }
  try {
    const snap = await getDocs(query(collection(db, "profiles"), limit(100)));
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
  if (!user) {
    box.replaceChildren(el("p", { className: "sf-muted", textContent: "Sign in to browse users." }));
    return;
  }
  const term = ($("frDiscoverSearch")?.value || "").trim().toLowerCase();
  const filtered = directory.filter((p) => {
    if (!term) return true;
    return (
      String(p.name || "").toLowerCase().includes(term) ||
      String(p.username || "").toLowerCase().includes(term) ||
      String(p.classLevel || "").toLowerCase().includes(term)
    );
  });

  if (filtered.length === 0) {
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
      const subParts = [];
      if (p.username) subParts.push(`@${p.username}`);
      if (p.classLevel) subParts.push(`Class ${p.classLevel}`);
      if (typeof p.score === "number") {
        const lv = window.sfXP?.getLevelInfo?.(p.score);
        subParts.push(lv ? `Lv. ${lv.level} (${lv.grade}) · ${p.score} XP` : `${p.score} XP`);
      }
      textWrap.append(nameBtn, el("small", { className: "sf-muted", textContent: subParts.join(" · ") || "StudyFlow student" }));
      info.append(textWrap);

      const actions = el("div", { className: "sf-row fr-row-actions" });
      actions.append(btn("Profile", () => window.openUserProfile?.(p.uid, p.name || p.username)));
      if (rel.status === "self") {
        actions.append(el("span", { className: "profile-pill", textContent: "You" }));
      } else if (rel.status === "friends") {
        actions.append(btn("Chat", () => openChatById(rel.id, p.name || rel.name, p.uid)));
      } else if (rel.status === "incoming") {
        actions.append(btn("Accept", () => acceptRequest(rel.id), "sound-pill-mini nt-accept"));
      } else if (rel.status === "outgoing") {
        actions.append(el("span", { className: "profile-pill", textContent: "Pending" }));
      } else if (p.username) {
        actions.append(btn("+ Add", () => sendFriendRequest(p.username, p.uid)));
      } else {
        actions.append(el("small", { className: "sf-muted", textContent: "No username" }));
      }

      row.append(info, actions);
      return row;
    })
  );
}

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
  if (e.key === "Enter") {
    e.preventDefault();
    $("frAdd")?.click();
  }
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
      at: Date.now()
    });
  } catch (e) {
    input.value = text;
    alert("Message not sent: " + (e.code || e.message));
  }
}
$("frSend")?.addEventListener("click", sendMsg);
$("frText")?.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    sendMsg();
  }
});
$("frChatProfile")?.addEventListener("click", () => openFriendUid && window.openUserProfile?.(openFriendUid, openFriendName));
$("frFocus")?.addEventListener("click", () => openId && updateDoc(doc(db, "friendships", openId), { focusEnd: Date.now() + 25 * 60000 }));
$("frFocus50")?.addEventListener("click", () => openId && updateDoc(doc(db, "friendships", openId), { focusEnd: Date.now() + 50 * 60000 }));
$("frVideo")?.addEventListener("click", () => {
  if (!openId || !openFriendUid) return;
  if (window.sfVideoCall?.startFriendCall) {
    window.sfVideoCall.startFriendCall(openId, openFriendUid, openFriendName);
  } else {
    alert("Video call module is still loading. Please try again.");
  }
});
$("frCloseChat")?.addEventListener("click", closeChat);

setInterval(() => {
  const timerEl = $("frTimer");
  if (!timerEl) return;
  const s = Math.max(0, Math.round((focusEnd - Date.now()) / 1000));
  timerEl.textContent = s ? `⏱ Together: ${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : "";
}, 1000);

onAuthStateChanged(getAuth(getApp()), async (u) => {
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
  say(myName ? `Signed in as @${myName}. Add friends by username or browse Find Users.` : "Set your username in Profile (or add a friend to claim one).");

  stopList = onSnapshot(
    query(collection(db, "friendships"), where("users", "array-contains", u.uid)),
    (snap) => {
      friendships = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      renderList();
      window.dispatchEvent(new CustomEvent("sf:friends-updated"));
    },
    () => say("Friends failed to load. Check the Firestore rules.")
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
