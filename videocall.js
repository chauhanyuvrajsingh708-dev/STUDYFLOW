import { getApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  addDoc,
  collection,
  query,
  where,
  orderBy,
  limitToLast,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

const db = getFirestore(getApp());
const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);

const RTC_CONFIG = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
    { urls: "stun:stun2.l.google.com:19302" }
  ]
};

let user = null;
let myName = "Student";
let myIcon = "🙂";
let activeCode = null;
let localStream = null;
let screenStream = null;
let isMuted = false;
let isCamOff = false;
let isSharing = false;
let peers = new Map(); // remoteUid -> { pc, videoEl, tileEl, iceQueue: [] }
let unsubs = [];
let heartbeat = null;
let chatOpen = true;

/* BUILT-IN IN-APP MEETING OVERLAY */
const overlay = el("div", { id: "sfCallOverlay", className: "vc-overlay", hidden: true });
overlay.innerHTML = `
  <div class="vc-header">
    <div class="vc-head-info">
      <strong id="vcRoomTitle">Study Room</strong>
      <span id="vcRoomCodePill" class="vc-code-pill">CODE</span>
      <span id="vcStatus" class="vc-status">Connecting...</span>
    </div>
    <div class="sf-row" style="margin-top:0">
      <button type="button" class="sound-pill-mini" id="vcCopyBtn">Copy Code</button>
      <button type="button" class="sound-pill-mini" id="vcToggleChatBtn">💬 Chat</button>
    </div>
  </div>
  <div class="vc-body">
    <div class="vc-grid" id="vcGrid"></div>
    <aside class="vc-chat" id="vcChatPanel">
      <div class="vc-chat-head"><b>Room Chat</b></div>
      <div class="vc-msgs" id="vcMsgs"></div>
      <div class="sf-row vc-send-row">
        <input type="text" id="vcChatInput" placeholder="Message room..." maxlength="500" autocomplete="off">
        <button type="button" class="sound-pill-mini" id="vcChatSend">Send</button>
      </div>
    </aside>
  </div>
  <div class="vc-controls">
    <button type="button" class="vc-ctrl-btn" id="vcMicBtn">🎤 Mic On</button>
    <button type="button" class="vc-ctrl-btn" id="vcCamBtn">📷 Cam On</button>
    <button type="button" class="vc-ctrl-btn" id="vcShareBtn">🖥 Share Screen</button>
    <button type="button" class="vc-ctrl-btn danger" id="vcLeaveBtn">📵 Leave</button>
  </div>
`;
document.body.append(overlay);

const $ = (id) => document.getElementById(id);
const setStatus = (t) => { if ($("vcStatus")) $("vcStatus").textContent = t; };

async function loadIdentity() {
  if (!user) return;
  try {
    const p = (await getDoc(doc(db, "profiles", user.uid)).catch(() => null))?.data();
    myName = String(p?.name || p?.username || user.displayName || "Student").slice(0, 40);
    myIcon = String(p?.icon || "🙂").slice(0, 16);
  } catch {}
}

function makeTile(uid, label, icon, isLocal = false) {
  let existing = document.querySelector(`.vc-tile[data-uid="${CSS.escape(uid)}"]`);
  if (existing) return existing;
  const tile = el("div", { className: "vc-tile" + (isLocal ? " is-local" : "") });
  tile.dataset.uid = uid;
  const video = el("video", { autoplay: true, playsInline: true, muted: isLocal });
  const fallback = el("div", { className: "vc-tile-fallback" });
  fallback.append(el("span", { className: "vc-avatar", textContent: icon || "🙂" }));
  const badge = el("div", { className: "vc-tile-badge", textContent: isLocal ? `${label} (You)` : label });
  tile.append(video, fallback, badge);
  $("vcGrid")?.append(tile);
  return tile;
}

function removeTile(uid) {
  document.querySelector(`.vc-tile[data-uid="${CSS.escape(uid)}"]`)?.remove();
}

function updatePeerState() {
  if (!activeCode || !user) return;
  setDoc(doc(db, "videoRooms", activeCode, "peers", user.uid), {
    name: myName,
    icon: myIcon,
    muted: isMuted,
    camOff: isCamOff,
    screen: isSharing,
    seen: Date.now()
  }, { merge: true }).catch(() => {});
}

async function sendSignal(to, type, data) {
  if (!activeCode || !user) return;
  try {
    await addDoc(collection(db, "videoRooms", activeCode, "signals"), {
      from: user.uid,
      to,
      type,
      payload: JSON.stringify(data),
      at: Date.now()
    });
  } catch (e) {
    console.warn("[VideoCall] signal failed:", e);
  }
}

function getPeerRecord(remoteUid, remoteName = "Student", remoteIcon = "🙂") {
  if (peers.has(remoteUid)) return peers.get(remoteUid);
  const pc = new RTCPeerConnection(RTC_CONFIG);
  const tile = makeTile(remoteUid, remoteName, remoteIcon, false);
  const videoEl = tile.querySelector("video");
  const rec = { pc, tileEl: tile, videoEl, iceQueue: [], remoteDescSet: false };
  peers.set(remoteUid, rec);

  const activeTrackStream = screenStream || localStream;
  if (localStream) {
    localStream.getTracks().forEach((track) => {
      if (track.kind === "video" && isSharing && screenStream?.getVideoTracks()[0]) {
        pc.addTrack(screenStream.getVideoTracks()[0], screenStream);
      } else {
        pc.addTrack(track, localStream);
      }
    });
  } else if (activeTrackStream) {
    activeTrackStream.getTracks().forEach((t) => pc.addTrack(t, activeTrackStream));
  }

  pc.ontrack = (ev) => {
    const stream = ev.streams?.[0];
    if (stream && videoEl.srcObject !== stream) {
      videoEl.srcObject = stream;
      tile.classList.add("has-video");
    }
  };
  pc.onicecandidate = (ev) => {
    if (ev.candidate) sendSignal(remoteUid, "ice", ev.candidate.toJSON());
  };
  pc.onconnectionstatechange = () => {
    if (pc.connectionState === "connected") setStatus("Live • Connected");
    if (pc.connectionState === "failed" || pc.connectionState === "closed") {
      closePeer(remoteUid);
    }
  };
  return rec;
}

function closePeer(remoteUid) {
  const rec = peers.get(remoteUid);
  if (!rec) return;
  try { rec.pc.close(); } catch {}
  peers.delete(remoteUid);
  removeTile(remoteUid);
}

async function handleSignal(sigId, data) {
  const { from, type, payload } = data;
  if (!from || from === user?.uid || !payload) return;
  let parsed;
  try { parsed = JSON.parse(payload); } catch { return; }

  const rec = getPeerRecord(from);
  try {
    if (type === "offer") {
      await rec.pc.setRemoteDescription(new RTCSessionDescription(parsed));
      rec.remoteDescSet = true;
      for (const c of rec.iceQueue) await rec.pc.addIceCandidate(new RTCIceCandidate(c)).catch(() => {});
      rec.iceQueue = [];
      const answer = await rec.pc.createAnswer();
      await rec.pc.setLocalDescription(answer);
      await sendSignal(from, "answer", answer);
    } else if (type === "answer") {
      if (rec.pc.signalingState === "have-local-offer") {
        await rec.pc.setRemoteDescription(new RTCSessionDescription(parsed));
        rec.remoteDescSet = true;
        for (const c of rec.iceQueue) await rec.pc.addIceCandidate(new RTCIceCandidate(c)).catch(() => {});
        rec.iceQueue = [];
      }
    } else if (type === "ice") {
      if (rec.remoteDescSet) await rec.pc.addIceCandidate(new RTCIceCandidate(parsed)).catch(() => {});
      else rec.iceQueue.push(parsed);
    }
  } catch (e) {
    console.warn("[VideoCall] signal error:", e);
  }
  // Clean up handled signal doc
  deleteDoc(doc(db, "videoRooms", activeCode, "signals", sigId)).catch(() => {});
}

async function acquireMedia() {
  try {
    localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    isMuted = false;
    isCamOff = false;
    return "Media ready";
  } catch {
    try {
      localStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      isMuted = false;
      isCamOff = true;
      return "Audio only (no camera)";
    } catch {
      localStream = null;
      isMuted = true;
      isCamOff = true;
      return "Observer mode (mic/cam blocked)";
    }
  }
}

function syncControlLabels() {
  $("vcMicBtn").textContent = isMuted ? "🔇 Mic Off" : "🎤 Mic On";
  $("vcMicBtn").classList.toggle("is-off", isMuted);
  $("vcCamBtn").textContent = isCamOff ? "🚫 Cam Off" : "📷 Cam On";
  $("vcCamBtn").classList.toggle("is-off", isCamOff);
  $("vcShareBtn").textContent = isSharing ? "⏹ Stop Share" : "🖥 Share Screen";
  $("vcShareBtn").classList.toggle("is-active", isSharing);
}

async function joinVideoRoom(code, title = "Study Room", { isNew = false, isPublic = false, allowedUsers = null } = {}) {
  if (!user) {
    alert("Please sign in first to join a video call.");
    return;
  }
  await leaveCall();
  await loadIdentity();
  activeCode = code;

  try {
    const roomRef = doc(db, "videoRooms", code);
    const snap = await getDoc(roomRef).catch(() => null);
    if (!snap?.exists() || isNew) {
      const payload = {
        name: String(title || "Study Room").slice(0, 40),
        host: user.uid,
        isPublic: Boolean(isPublic),
        createdAt: Date.now()
      };
      if (Array.isArray(allowedUsers)) payload.allowedUsers = allowedUsers;
      await setDoc(roomRef, payload, { merge: true });
      title = payload.name;
    } else {
      title = snap.data().name || title;
    }
  } catch (e) {
    console.warn("[VideoCall] room doc error:", e);
  }

  overlay.hidden = false;
  $("vcRoomTitle").textContent = title;
  $("vcRoomCodePill").textContent = code.startsWith("f_") ? "1-ON-1 CALL" : code;
  $("vcGrid").replaceChildren();
  $("vcMsgs").replaceChildren();
  setStatus("Requesting mic & camera...");

  const mediaNote = await acquireMedia();
  const localTile = makeTile(user.uid, myName, myIcon, true);
  if (localStream) {
    const vid = localTile.querySelector("video");
    vid.srcObject = localStream;
    if (!isCamOff) localTile.classList.add("has-video");
  }
  syncControlLabels();
  setStatus(mediaNote);

  await updatePeerState();
  heartbeat = setInterval(updatePeerState, 20000);

  // Listen for peers (deterministic offerer: lexicographically lower UID creates offer!)
  unsubs.push(
    onSnapshot(collection(db, "videoRooms", code, "peers"), (snap) => {
      const now = Date.now();
      const activeIds = new Set();
      snap.docs.forEach((d) => {
        const p = d.data();
        if (now - Number(p.seen || 0) > 65000) return;
        activeIds.add(d.id);
        if (d.id === user.uid) return;
        const rec = getPeerRecord(d.id, p.name || "Student", p.icon || "🙂");
        rec.tileEl.classList.toggle("has-video", !p.camOff || p.screen);
        const badge = rec.tileEl.querySelector(".vc-tile-badge");
        if (badge) badge.textContent = `${p.name || "Student"}${p.muted ? " 🔇" : ""}${p.screen ? " (Screen)" : ""}`;
        if (!peers.has(d.id)) return;
        if (user.uid < d.id && rec.pc.signalingState === "stable" && !rec.remoteDescSet && !rec.offering) {
          rec.offering = true;
          rec.pc.createOffer()
            .then((offer) => rec.pc.setLocalDescription(offer).then(() => sendSignal(d.id, "offer", offer)))
            .catch(() => { rec.offering = false; });
        }
      });
      [...peers.keys()].forEach((rid) => {
        if (!activeIds.has(rid)) closePeer(rid);
      });
      const count = activeIds.size;
      setStatus(count > 1 ? `Live • ${count} in room` : `Waiting for others (${mediaNote})`);
    }, () => setStatus("Reconnecting..."))
  );

  // Listen for incoming WebRTC signals addressed to me
  unsubs.push(
    onSnapshot(
      query(collection(db, "videoRooms", code, "signals"), where("to", "==", user.uid)),
      (snap) => {
        snap.docChanges().forEach((chg) => {
          if (chg.type === "added") handleSignal(chg.doc.id, chg.doc.data());
        });
      },
      () => {}
    )
  );

  // Listen for in-room live chat
  unsubs.push(
    onSnapshot(
      query(collection(db, "videoRooms", code, "messages"), orderBy("at"), limitToLast(60)),
      (snap) => {
        const box = $("vcMsgs");
        if (!box) return;
        box.replaceChildren(
          ...snap.docs.map((d) => {
            const m = d.data();
            const mine = m.uid === user.uid;
            return el("p", {
              className: mine ? "fr-msg mine" : "fr-msg",
              textContent: mine ? m.text : `${m.name}: ${m.text}`
            });
          })
        );
        box.scrollTop = box.scrollHeight;
      },
      () => {}
    )
  );
}

async function leaveCall() {
  unsubs.forEach((u) => u());
  unsubs = [];
  clearInterval(heartbeat);
  heartbeat = null;
  if (activeCode && user) {
    deleteDoc(doc(db, "videoRooms", activeCode, "peers", user.uid)).catch(() => {});
  }
  [...peers.keys()].forEach(closePeer);
  localStream?.getTracks().forEach((t) => t.stop());
  screenStream?.getTracks().forEach((t) => t.stop());
  localStream = null;
  screenStream = null;
  isSharing = false;
  activeCode = null;
  overlay.hidden = true;
}

/* CONTROLS */
$("vcMicBtn")?.addEventListener("click", () => {
  const tracks = localStream?.getAudioTracks() || [];
  if (!tracks.length) return;
  isMuted = !isMuted;
  tracks.forEach((t) => (t.enabled = !isMuted));
  syncControlLabels();
  updatePeerState();
});

$("vcCamBtn")?.addEventListener("click", () => {
  const tracks = localStream?.getVideoTracks() || [];
  if (!tracks.length) return;
  isCamOff = !isCamOff;
  tracks.forEach((t) => (t.enabled = !isCamOff));
  document.querySelector(`.vc-tile[data-uid="${CSS.escape(user?.uid || "")}"]`)?.classList.toggle("has-video", !isCamOff || isSharing);
  syncControlLabels();
  updatePeerState();
});

$("vcShareBtn")?.addEventListener("click", async () => {
  if (!navigator.mediaDevices?.getDisplayMedia) {
    alert("Screen sharing isn't supported on this browser.");
    return;
  }
  if (isSharing) {
    screenStream?.getTracks().forEach((t) => t.stop());
    screenStream = null;
    isSharing = false;
    const camTrack = localStream?.getVideoTracks()[0];
    peers.forEach((rec) => {
      const sender = rec.pc.getSenders().find((s) => s.track?.kind === "video");
      if (sender && camTrack) sender.replaceTrack(camTrack).catch(() => {});
    });
    const localVid = document.querySelector(`.vc-tile[data-uid="${CSS.escape(user?.uid || "")}"] video`);
    if (localVid && localStream) localVid.srcObject = localStream;
    syncControlLabels();
    updatePeerState();
    return;
  }
  try {
    screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
    const screenTrack = screenStream.getVideoTracks()[0];
    isSharing = true;
    screenTrack.onended = () => { if (isSharing) $("vcShareBtn")?.click(); };
    peers.forEach((rec) => {
      const sender = rec.pc.getSenders().find((s) => s.track?.kind === "video");
      if (sender) sender.replaceTrack(screenTrack).catch(() => {});
      else rec.pc.addTrack(screenTrack, screenStream);
    });
    const localVid = document.querySelector(`.vc-tile[data-uid="${CSS.escape(user?.uid || "")}"] video`);
    if (localVid) localVid.srcObject = screenStream;
    document.querySelector(`.vc-tile[data-uid="${CSS.escape(user?.uid || "")}"]`)?.classList.add("has-video");
    syncControlLabels();
    updatePeerState();
  } catch {}
});

$("vcLeaveBtn")?.addEventListener("click", leaveCall);
$("vcToggleChatBtn")?.addEventListener("click", () => {
  chatOpen = !chatOpen;
  $("vcChatPanel").hidden = !chatOpen;
});
$("vcCopyBtn")?.addEventListener("click", () => {
  if (!activeCode) return;
  navigator.clipboard?.writeText(activeCode).then(() => setStatus("Code copied!"));
});

async function sendRoomMsg() {
  const input = $("vcChatInput");
  const text = input?.value.trim();
  if (!text || !activeCode || !user) return;
  input.value = "";
  try {
    await addDoc(collection(db, "videoRooms", activeCode, "messages"), {
      uid: user.uid,
      name: myName,
      text: text.slice(0, 500),
      at: Date.now()
    });
  } catch (e) {
    input.value = text;
    alert("Chat failed: " + (e.code || e.message));
  }
}
$("vcChatSend")?.addEventListener("click", sendRoomMsg);
$("vcChatInput")?.addEventListener("keydown", (e) => {
  if (e.key === "Enter") { e.preventDefault(); sendRoomMsg(); }
});

window.addEventListener("beforeunload", () => {
  if (activeCode && user) {
    deleteDoc(doc(db, "videoRooms", activeCode, "peers", user.uid)).catch(() => {});
  }
});

onAuthStateChanged(getAuth(getApp()), (u) => {
  user = u;
  if (!u && activeCode) leaveCall();
});

window.sfVideoCall = {
  createRoom: (name, isPublic = false) => {
    const code = crypto.randomUUID().replaceAll("-", "").slice(0, 8).toUpperCase();
    return joinVideoRoom(code, name || "Study Room", { isNew: true, isPublic });
  },
  joinRoom: (code, name = "Study Room", opts = {}) =>
    joinVideoRoom(String(code || "").trim().toUpperCase(), name, opts),
  startFriendCall: (friendshipId, otherUid, otherName) => {
    const code = `f_${friendshipId}`;
    return joinVideoRoom(code, `Call with ${otherName || "Friend"}`, {
      isNew: false,
      isPublic: false,
      allowedUsers: [user?.uid, otherUid].filter(Boolean)
    });
  },
  leave: leaveCall
};
