import { getApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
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

const DEFAULT_STUN_SERVERS = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun1.l.google.com:19302" },
  { urls: "stun:stun2.l.google.com:19302" },
  { urls: "stun:stun.cloudflare.com:3478" },
  { urls: "stun:global.stun.twilio.com:3478" }
];

// Pluggable TURN config: set window.STUDYFLOW_TURN_CONFIG = [{ urls, username, credential }]
// OR save JSON array via the in-call "⚙ TURN" button (Cloudflare Realtime 1TB/mo free or Metered 20GB/mo free!).
function getRtcConfig() {
  let turnServers = [];
  if (Array.isArray(window.STUDYFLOW_TURN_CONFIG)) {
    turnServers = window.STUDYFLOW_TURN_CONFIG;
  } else {
    try {
      const saved = JSON.parse(localStorage.getItem("sf_turn_config") || "[]");
      if (Array.isArray(saved)) turnServers = saved;
    } catch {}
  }
  const validTurn = turnServers.filter((s) => s && (s.urls || s.url));
  return {
    iceServers: [...DEFAULT_STUN_SERVERS, ...validTurn],
    iceCandidatePoolSize: 6
  };
}

let user = null;
let myName = "Student";
let myIcon = "🙂";
let activeCode = null;
let activeInviteId = null;
let activeCallType = "video"; // "voice" | "video"
let localStream = null;
let screenStream = null;
let isMuted = false;
let isCamOff = false;
let isSharing = false;
let peers = new Map();
let unsubs = [];
let inviteUnsub = null;
let outgoingInviteUnsub = null;
let heartbeat = null;
let chatOpen = true;
let ringTimer = null;
let ringAudioCtx = null;

/* =================================
   IN-APP CALL OVERLAY (VIDEO & VOICE)
================================= */
const overlay = el("div", { id: "sfCallOverlay", className: "vc-overlay", hidden: true });
overlay.innerHTML = `
  <div class="vc-header">
    <div class="vc-head-info">
      <strong id="vcRoomTitle">Study Room</strong>
      <span id="vcRoomCodePill" class="vc-code-pill">CODE</span>
      <span id="vcStatus" class="vc-status">Connecting...</span>
    </div>
    <div class="sf-row" style="margin-top:0">
      <button type="button" class="sound-pill-mini" id="vcTurnBtn" title="Configure TURN relay for 4G/5G & school Wi-Fi">⚙ TURN</button>
      <button type="button" class="sound-pill-mini" id="vcCopyBtn">Copy Code</button>
      <button type="button" class="sound-pill-mini" id="vcToggleChatBtn">💬 Chat</button>
    </div>
  </div>
  <div id="vcPermAlert" class="vc-perm-alert" hidden></div>
  <div class="vc-body">
    <div class="vc-grid" id="vcGrid"></div>
    <aside class="vc-chat" id="vcChatPanel">
      <div class="vc-chat-head"><b>Room Chat</b></div>
      <div class="vc-msgs" id="vcMsgs"></div>
      <div class="sf-row vc-send-row">
        <input type="text" id="vcChatInput" placeholder="Message call..." maxlength="500" autocomplete="off">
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

/* =================================
   INCOMING CALL POPUP MODAL
================================= */
const incomingModal = el("div", { id: "sfIncomingCall", className: "vc-incoming-modal", hidden: true });
incomingModal.innerHTML = `
  <div class="vc-incoming-card">
    <div class="vc-ring-avatar" id="vcIncAvatar">🙂</div>
    <p class="eyebrow" id="vcIncKind">INCOMING VOICE CALL</p>
    <h3 id="vcIncName">Friend</h3>
    <p class="sf-muted">is calling you on StudyFlow…</p>
    <div class="vc-inc-actions">
      <button type="button" class="vc-inc-btn decline" id="vcIncDecline">✕ Decline</button>
      <button type="button" class="vc-inc-btn accept" id="vcIncAccept">📞 Answer</button>
    </div>
  </div>
`;
document.body.append(incomingModal);

let pendingIncoming = null;

const $ = (id) => document.getElementById(id);
const setStatus = (t) => { if ($("vcStatus")) $("vcStatus").textContent = t; };
let isCallAdmin = false;
const showPermAlert = (msg) => {
  const elAlert = $("vcPermAlert");
  if (!elAlert) return;
  if (!msg) { elAlert.hidden = true; elAlert.textContent = ""; return; }
  elAlert.hidden = false;
  elAlert.innerHTML = "";
  if (isCallAdmin) {
    elAlert.append(document.createTextNode(msg + " "));
    const fbLink = el("a", {
      href: "https://console.firebase.google.com/project/studyflow-7f652/firestore/rules",
      target: "_blank",
      rel: "noopener",
      textContent: "Open Firebase Rules ↗"
    });
    const ghLink = el("a", {
      href: "https://github.com/chauhanyuvrajsingh708-dev/STUDYFLOW/blob/main/firestore.rules",
      target: "_blank",
      rel: "noopener",
      textContent: "View firestore.rules ↗"
    });
    elAlert.append(fbLink, document.createTextNode(" · "), ghLink);
  } else {
    elAlert.textContent = "Video/voice calls are temporarily unavailable. Please try again later.";
  }
};

/* SOFT WEB AUDIO RINGTONE */
function startRingtone() {
  stopRingtone();
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    ringAudioCtx = new AudioCtx();
    const beep = () => {
      if (!ringAudioCtx || ringAudioCtx.state === "closed") return;
      const now = ringAudioCtx.currentTime;
      [523.25, 659.25].forEach((freq, i) => {
        const osc = ringAudioCtx.createOscillator();
        const g = ringAudioCtx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        g.gain.setValueAtTime(0.001, now + i * 0.18);
        g.gain.exponentialRampToValueAtTime(0.11, now + i * 0.18 + 0.04);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.18 + 0.35);
        osc.connect(g);
        g.connect(ringAudioCtx.destination);
        osc.start(now + i * 0.18);
        osc.stop(now + i * 0.18 + 0.4);
      });
    };
    beep();
    ringTimer = setInterval(beep, 2200);
  } catch {}
}

function stopRingtone() {
  clearInterval(ringTimer);
  ringTimer = null;
  if (ringAudioCtx) {
    try { ringAudioCtx.close(); } catch {}
    ringAudioCtx = null;
  }
}

function showIncomingPopup(invite) {
  if (activeCode) return; // Already in a call
  pendingIncoming = invite;
  $("vcIncAvatar").textContent = invite.fromIcon || "🙂";
  $("vcIncName").textContent = invite.fromName || "Friend";
  $("vcIncKind").textContent = invite.callType === "voice" ? "📞 INCOMING VOICE CALL" : "📹 INCOMING VIDEO CALL";
  $("vcIncAccept").textContent = invite.callType === "voice" ? "📞 Answer Voice" : "📹 Answer Video";
  incomingModal.hidden = false;
  startRingtone();

  if (document.hidden && "Notification" in window && Notification.permission === "granted") {
    try {
      new Notification(`${invite.fromName} is calling you`, {
        body: invite.callType === "voice" ? "Incoming StudyFlow Voice Call" : "Incoming StudyFlow Video Call",
        icon: "./icon-192.png"
      });
    } catch {}
  }
}

function hideIncomingPopup() {
  pendingIncoming = null;
  incomingModal.hidden = true;
  stopRingtone();
}

$("vcIncDecline")?.addEventListener("click", async () => {
  const inv = pendingIncoming;
  hideIncomingPopup();
  if (inv?.id) {
    updateDoc(doc(db, "callInvites", inv.id), { status: "declined", updatedAt: Date.now() }).catch(() => {});
  }
});

$("vcIncAccept")?.addEventListener("click", async () => {
  const inv = pendingIncoming;
  hideIncomingPopup();
  if (!inv) return;
  await updateDoc(doc(db, "callInvites", inv.id), { status: "accepted", updatedAt: Date.now() }).catch(() => {});
  activeInviteId = inv.id;
  joinVideoRoom(inv.roomCode, `Call with ${inv.fromName || "Friend"}`, {
    isNew: false,
    isPublic: false,
    callType: inv.callType || "video",
    allowedUsers: [inv.from, inv.to].filter(Boolean)
  });
});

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
  const tile = el("div", { className: "vc-tile" + (isLocal ? " is-local" : "") + (activeCallType === "voice" ? " is-voice" : "") });
  tile.dataset.uid = uid;
  const video = el("video", { autoplay: true, playsInline: true, muted: isLocal });
  const fallback = el("div", { className: "vc-tile-fallback" });
  const av = el("span", { className: "vc-avatar", textContent: icon || "🙂" });
  fallback.append(av);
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
  const pc = new RTCPeerConnection(getRtcConfig());
  const tile = makeTile(remoteUid, remoteName, remoteIcon, false);
  const videoEl = tile.querySelector("video");
  const rec = { pc, tileEl: tile, videoEl, iceQueue: [], remoteDescSet: false, iceRestarts: 0 };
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
      const hasLiveVideo = stream.getVideoTracks().some((t) => t.enabled);
      tile.classList.toggle("has-video", hasLiveVideo);
    }
  };
  pc.onicecandidate = (ev) => {
    if (ev.candidate) sendSignal(remoteUid, "ice", ev.candidate.toJSON());
  };
  pc.oniceconnectionstatechange = async () => {
    const st = pc.iceConnectionState;
    if (st === "connected" || st === "completed") {
      rec.iceRestarts = 0;
      let viaRelay = false;
      try {
        const stats = await pc.getStats();
        stats.forEach((rep) => {
          if (rep.type === "candidate-pair" && rep.state === "succeeded" && rep.nominated) {
            const loc = stats.get(rep.localCandidateId);
            if (loc?.candidateType === "relay") viaRelay = true;
          }
        });
      } catch {}
      const modeLabel = activeCallType === "voice" ? "Voice Call" : "Live";
      setStatus(`${modeLabel} • Connected (${viaRelay ? "TURN Relay" : "Direct P2P"})`);
    } else if (st === "disconnected") {
      setStatus("Reconnecting…");
      if (rec.iceRestarts < 2 && typeof pc.restartIce === "function") {
        rec.iceRestarts++;
        try { pc.restartIce(); } catch {}
      }
    } else if (st === "failed") {
      if (rec.iceRestarts < 2 && typeof pc.restartIce === "function") {
        rec.iceRestarts++;
        setStatus("Network drop — retrying via relay…");
        try { pc.restartIce(); } catch {}
      } else {
        setStatus("Connection blocked — tap ⚙ TURN to add a relay server");
      }
    }
  };
  pc.onconnectionstatechange = () => {
    if (pc.connectionState === "closed") {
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
      // Polite rollback prevents offer collisions when turning camera on mid-call
      if (rec.pc.signalingState !== "stable") {
        await rec.pc.setLocalDescription({ type: "rollback" }).catch(() => {});
      }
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
  deleteDoc(doc(db, "videoRooms", activeCode, "signals", sigId)).catch(() => {});
}

async function acquireMedia(callType = "video") {
  if (callType === "voice") {
    try {
      localStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true }, video: false });
      isMuted = false;
      isCamOff = true;
      return "Voice ready (mic active)";
    } catch {
      localStream = null;
      isMuted = true;
      isCamOff = true;
      return "Listen-only mode (mic blocked)";
    }
  }
  // Constrained fast-boot video params cut mobile camera warm-up from ~2.5s down to ~300ms
  const fastVideo = {
    width: { ideal: 640, max: 960 },
    height: { ideal: 480, max: 720 },
    frameRate: { ideal: 24, max: 30 },
    facingMode: "user"
  };
  try {
    localStream = await navigator.mediaDevices.getUserMedia({
      video: fastVideo,
      audio: { echoCancellation: true, noiseSuppression: true }
    });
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

async function renegotiatePeer(remoteUid, rec) {
  if (!rec?.pc || rec.pc.signalingState !== "stable") return;
  try {
    const offer = await rec.pc.createOffer();
    await rec.pc.setLocalDescription(offer);
    await sendSignal(remoteUid, "offer", offer);
  } catch (e) {
    console.warn("[VideoCall] renegotiate failed:", e);
  }
}

function syncControlLabels() {
  $("vcMicBtn").textContent = isMuted ? "🔇 Mic Off" : "🎤 Mic On";
  $("vcMicBtn").classList.toggle("is-off", isMuted);
  $("vcCamBtn").textContent = isCamOff ? "📷 Cam Off" : "📷 Cam On";
  $("vcCamBtn").classList.toggle("is-off", isCamOff);
  $("vcShareBtn").textContent = isSharing ? "⏹ Stop Share" : "🖥 Share Screen";
  $("vcShareBtn").classList.toggle("is-active", isSharing);
}

async function joinVideoRoom(code, title = "Study Room", { isNew = false, isPublic = false, callType = "video", allowedUsers = null } = {}) {
  if (!user) {
    window.sfToast?.("Please sign in first to join a call.", "warn");
    return;
  }
  await leaveCall(false);
  await loadIdentity();
  activeCode = code;
  activeCallType = callType === "voice" ? "voice" : "video";
  showPermAlert("");

  try {
    const roomRef = doc(db, "videoRooms", code);
    let exists = false;
    let existingData = null;
    try {
      const snap = await getDoc(roomRef);
      exists = snap.exists();
      existingData = snap.data() || null;
    } catch (ge) {
      if (ge?.code === "permission-denied") {
        showPermAlert("⚠ Firestore permissions denied for calls/chat. Re-publish firestore.rules in Firebase Console.");
      }
      throw ge;
    }

    if (!exists) {
      const payload = {
        name: String(title || "Study Room").slice(0, 40),
        host: user.uid,
        isPublic: Boolean(isPublic),
        callType: activeCallType,
        createdAt: Date.now()
      };
      if (Array.isArray(allowedUsers) && allowedUsers.length) {
        payload.allowedUsers = [...new Set([user.uid, ...allowedUsers])];
      }
      await setDoc(roomRef, payload);
      title = payload.name;
    } else {
      title = existingData?.name || title;
      if (existingData?.callType !== activeCallType && code.startsWith("f_")) {
        await updateDoc(roomRef, { callType: activeCallType }).catch(() => {});
      }
    }
  } catch (e) {
    console.warn("[VideoCall] room doc error:", e);
    if (e?.code === "permission-denied") {
      showPermAlert("⚠ Live call/chat needs the latest firestore.rules published in Firebase Console (Database → Rules).");
    }
  }

  overlay.hidden = false;
  $("vcRoomTitle").textContent = title;
  $("vcRoomCodePill").textContent = code.startsWith("f_")
    ? (activeCallType === "voice" ? "VOICE CALL" : "VIDEO CALL")
    : code;
  $("vcGrid").replaceChildren();
  $("vcMsgs").replaceChildren();
  setStatus(activeCallType === "voice" ? "Requesting microphone..." : "Requesting mic & camera...");

  const mediaNote = await acquireMedia(activeCallType);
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

  // Peers listener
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
      setStatus(count > 1 ? `Live • ${count} in call` : `Calling / waiting (${mediaNote})`);
    }, (err) => {
      if (err?.code === "permission-denied") showPermAlert("⚠ Call sync blocked: publish updated firestore.rules in Firebase Console.");
      setStatus("Reconnecting...");
    })
  );

  // WebRTC signals listener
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

  // In-room live chat listener
  unsubs.push(
    onSnapshot(
      query(collection(db, "videoRooms", code, "messages"), orderBy("at"), limitToLast(60)),
      (snap) => {
        const box = $("vcMsgs");
        if (!box) return;
        if (snap.empty) {
          box.replaceChildren(el("p", { className: "sf-muted", textContent: "No call messages yet." }));
          return;
        }
        box.replaceChildren(
          ...snap.docs.map((d) => {
            const m = d.data();
            const mine = m.uid === user.uid;
            const wrap = el("div", { className: mine ? "fr-msg mine" : "fr-msg" });
            wrap.append(el("div", { textContent: mine ? m.text : `${m.name}: ${m.text}` }));
            const meta = el("div", { className: "fr-msg-meta" });
            const tm = m.at ? new Date(m.at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "";
            meta.append(el("span", { textContent: `${tm}${m.editedAt ? " · edited" : ""}` }));
            if (mine && Date.now() - Number(m.at || 0) <= 5 * 60 * 1000) {
              const ed = el("button", { type: "button", className: "fr-msg-act", textContent: "✎", title: "Edit (5 min)" });
              ed.onclick = async () => {
                const next = prompt("Edit message:", m.text || "")?.trim();
                if (!next || next === m.text) return;
                await updateDoc(doc(db, "videoRooms", code, "messages", d.id), { text: next.slice(0, 500), editedAt: Date.now() }).catch((e) => window.sfToast?.("Edit failed: " + (e.code || e.message), "error"));
              };
              const dl = el("button", { type: "button", className: "fr-msg-act", textContent: "🗑", title: "Delete (5 min)" });
              dl.onclick = async () => {
                if (!confirm("Delete this message?")) return;
                await deleteDoc(doc(db, "videoRooms", code, "messages", d.id)).catch((e) => window.sfToast?.("Delete failed: " + (e.code || e.message), "error"));
              };
              meta.append(ed, dl);
            }
            wrap.append(meta);
            return wrap;
          })
        );
        box.scrollTop = box.scrollHeight;
      },
      (err) => {
        const box = $("vcMsgs");
        if (!box) return;
        if (err?.code === "permission-denied") {
          box.replaceChildren(el("p", { className: "sf-muted", textContent: "⚠ In-call chat blocked by Firestore rules. Admin: re-publish firestore.rules in Firebase Console." }));
        }
      }
    )
  );
}

async function leaveCall(updateInvite = true) {
  unsubs.forEach((u) => u());
  unsubs = [];
  outgoingInviteUnsub?.();
  outgoingInviteUnsub = null;
  clearInterval(heartbeat);
  heartbeat = null;
  if (updateInvite && activeInviteId) {
    updateDoc(doc(db, "callInvites", activeInviteId), { status: "ended", updatedAt: Date.now() }).catch(() => {});
    activeInviteId = null;
  }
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

$("vcCamBtn")?.addEventListener("click", async () => {
  const camBtn = $("vcCamBtn");
  const tracks = localStream?.getVideoTracks() || [];
  if (!tracks.length) {
    // Fast-boot camera upgrade from Voice Call → Video Call + immediate SDP renegotiation!
    camBtn.disabled = true;
    camBtn.textContent = "⏳ Starting cam...";
    try {
      const camStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640, max: 960 },
          height: { ideal: 480, max: 720 },
          frameRate: { ideal: 24, max: 30 },
          facingMode: "user"
        }
      });
      const vt = camStream.getVideoTracks()[0];
      if (!localStream) localStream = camStream;
      else localStream.addTrack(vt);
      isCamOff = false;
      activeCallType = "video";

      // Paint local preview immediately before peer signaling finishes
      const localTile = document.querySelector(`.vc-tile[data-uid="${CSS.escape(user?.uid || "")}"]`);
      if (localTile) {
        const vid = localTile.querySelector("video");
        if (vid) vid.srcObject = localStream;
        localTile.classList.add("has-video");
        localTile.classList.remove("is-voice");
      }
      syncControlLabels();
      updatePeerState();

      // Add track & renegotiate EVERY peer immediately so remote sees video right away!
      for (const [remoteUid, rec] of peers.entries()) {
        const existingSender = rec.pc.getSenders().find((s) => s.track?.kind === "video");
        if (existingSender) await existingSender.replaceTrack(vt).catch(() => {});
        else rec.pc.addTrack(vt, localStream);
        await renegotiatePeer(remoteUid, rec);
      }
    } catch {
      syncControlLabels();
      window.sfToast?.("Could not turn on camera — check browser permissions.", "error");
    } finally {
      camBtn.disabled = false;
    }
    return;
  }
  isCamOff = !isCamOff;
  tracks.forEach((t) => (t.enabled = !isCamOff));
  document.querySelector(`.vc-tile[data-uid="${CSS.escape(user?.uid || "")}"]`)?.classList.toggle("has-video", !isCamOff || isSharing);
  syncControlLabels();
  updatePeerState();
});

$("vcShareBtn")?.addEventListener("click", async () => {
  if (!navigator.mediaDevices?.getDisplayMedia) {
    window.sfToast?.("Screen sharing isn't supported on this browser.", "warn");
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

$("vcLeaveBtn")?.addEventListener("click", () => leaveCall(true));
// Compact TURN relay configuration modal (Cloudflare Realtime 1 TB/mo free or Metered Open Relay 20 GB/mo free)
const turnModal = el("div", { id: "sfTurnModal", className: "sf-modal", hidden: true });
turnModal.innerHTML = `
  <div class="sf-modal-card edit-modal-card">
    <div class="sf-modal-head">
      <div><p class="eyebrow">CALL RELIABILITY (4G / 5G / SCHOOL WI-FI)</p><h3>⚙ TURN Relay Config</h3></div>
      <button type="button" class="modal-close-btn" id="vcTurnClose">×</button>
    </div>
    <p class="sf-muted" style="margin-bottom:10px">
      StudyFlow uses 5 STUN servers + automatic ICE restart by default. To traverse strict 4G/5G or school firewalls, paste your free TURN server JSON array from <strong>Cloudflare Realtime TURN</strong> (1 TB/mo free) or <strong>Metered Open Relay</strong> (20 GB/mo free).
    </p>
    <textarea id="vcTurnJson" rows="5" placeholder='[{"urls":"turn:your-host:3478","username":"...","credential":"..."}]'></textarea>
    <div class="sf-row" style="margin-top:12px">
      <button type="button" class="primary-save-btn sf-inline-btn" id="vcTurnSave">Save TURN Config</button>
      <button type="button" class="sound-pill-mini" id="vcTurnClear">Reset to Default</button>
    </div>
  </div>
`;
document.body.append(turnModal);
$("vcTurnBtn")?.addEventListener("click", () => {
  $("vcTurnJson").value = localStorage.getItem("sf_turn_config") || "";
  turnModal.hidden = false;
});
$("vcTurnClose")?.addEventListener("click", () => { turnModal.hidden = true; });
turnModal.addEventListener("click", (e) => { if (e.target === turnModal) turnModal.hidden = true; });
$("vcTurnSave")?.addEventListener("click", () => {
  const raw = ($("vcTurnJson").value || "").trim();
  if (!raw) { localStorage.removeItem("sf_turn_config"); turnModal.hidden = true; window.sfToast?.("Using default STUN servers.", "info"); return; }
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new Error("Must be a JSON array [...]");
    localStorage.setItem("sf_turn_config", JSON.stringify(parsed));
    turnModal.hidden = true;
    window.sfToast?.("TURN relay saved!", "success", "Rejoin call to apply.");
  } catch (e) {
    window.sfToast?.("Invalid JSON: " + e.message, "error");
  }
});
$("vcTurnClear")?.addEventListener("click", () => {
  localStorage.removeItem("sf_turn_config");
  $("vcTurnJson").value = "";
  window.sfToast?.("TURN config cleared.", "info");
});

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
    if (e?.code === "permission-denied") {
      showPermAlert("⚠ Chat permission denied. Re-publish firestore.rules in Firebase Console.");
    } else {
      window.sfToast?.("Chat failed: " + (e.code || e.message), "error");
    }
  }
}
$("vcChatSend")?.addEventListener("click", sendRoomMsg);
$("vcChatInput")?.addEventListener("keydown", (e) => {
  if (e.key === "Enter") { e.preventDefault(); sendRoomMsg(); }
});

/* START OUTGOING 1-ON-1 CALL WITH POPUP INVITE */
async function startFriendCall(friendshipId, otherUid, otherName, callType = "video") {
  if (!user || !friendshipId || !otherUid) return;
  await loadIdentity();
  const code = `f_${friendshipId}`;
  try {
    const invRef = await addDoc(collection(db, "callInvites"), {
      from: user.uid,
      to: otherUid,
      friendshipId,
      roomCode: code,
      callType: callType === "voice" ? "voice" : "video",
      fromName: myName,
      fromIcon: myIcon,
      status: "ringing",
      at: Date.now()
    });
    activeInviteId = invRef.id;
    outgoingInviteUnsub?.();
    outgoingInviteUnsub = onSnapshot(invRef, (snap) => {
      const d = snap.data();
      if (!d) return;
      if (d.status === "declined") {
        window.sfNotify?.showToast?.("Call Declined", `${otherName || "Friend"} declined your call.`);
        leaveCall(false);
      } else if (d.status === "accepted") {
        setStatus("Answered • Connecting...");
      }
    });
    setTimeout(() => {
      if (activeInviteId === invRef.id && peers.size === 0) {
        updateDoc(invRef, { status: "missed", updatedAt: Date.now() }).catch(() => {});
      }
    }, 45000);
  } catch (e) {
    console.warn("[VideoCall] invite failed:", e);
  }
  return joinVideoRoom(code, `${callType === "voice" ? "Voice" : "Video"} Call • ${otherName || "Friend"}`, {
    isNew: false,
    isPublic: false,
    callType,
    allowedUsers: [user.uid, otherUid]
  });
}

window.addEventListener("beforeunload", () => {
  if (activeCode && user) {
    deleteDoc(doc(db, "videoRooms", activeCode, "peers", user.uid)).catch(() => {});
  }
  if (activeInviteId) {
    updateDoc(doc(db, "callInvites", activeInviteId), { status: "ended", updatedAt: Date.now() }).catch(() => {});
  }
});

onAuthStateChanged(getAuth(getApp()), async (u) => {
  inviteUnsub?.();
  inviteUnsub = null;
  hideIncomingPopup();
  user = u;
  isCallAdmin = false;
  if (!u) {
    if (activeCode) leaveCall(false);
    return;
  }
  try {
    const adm = await getDoc(doc(db, "admins", u.uid));
    isCallAdmin = adm.exists();
  } catch {}

  // Listen for incoming voice & video call invites!
  inviteUnsub = onSnapshot(
    query(collection(db, "callInvites"), where("to", "==", u.uid), where("status", "==", "ringing")),
    (snap) => {
      const fresh = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .filter((inv) => Date.now() - Number(inv.at || 0) < 60000)
        .sort((a, b) => Number(b.at || 0) - Number(a.at || 0));
      if (fresh.length) {
        if (!pendingIncoming || pendingIncoming.id !== fresh[0].id) showIncomingPopup(fresh[0]);
      } else if (pendingIncoming) {
        hideIncomingPopup();
      }
    },
    () => {}
  );
});

window.sfVideoCall = {
  createRoom: (name, isPublic = false, callType = "video") => {
    const code = crypto.randomUUID().replaceAll("-", "").slice(0, 8).toUpperCase();
    return joinVideoRoom(code, name || "Study Room", { isNew: true, isPublic, callType });
  },
  joinRoom: (code, name = "Study Room", opts = {}) =>
    joinVideoRoom(String(code || "").trim().toUpperCase(), name, opts),
  startFriendCall,
  startVoiceCall: (friendshipId, otherUid, otherName) => startFriendCall(friendshipId, otherUid, otherName, "voice"),
  leave: () => leaveCall(true)
};
