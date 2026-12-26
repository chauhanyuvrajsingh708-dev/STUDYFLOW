import { getApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, updateDoc, deleteDoc, addDoc, collection, query, orderBy, limitToLast, onSnapshot }
  from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

const db = getFirestore(getApp());
const panel = document.createElement("div");
panel.className = "analytics-panel";
panel.id = "privateRoom";
panel.innerHTML = `<h2>Private Focus Room</h2><p id="prStatus">Sign in to use private rooms.</p>
  <div class="sf-row" id="prLobby"><button class="sound-pill-mini" id="prCreate">Create room</button>
    <input id="prCode" placeholder="Invite code" maxlength="12"><button class="sound-pill-mini" id="prJoin">Join</button></div>
  <div id="prRoom" hidden>
    <div class="sf-row"><b id="prTitle"></b><button class="sound-pill-mini" id="prCopy">Copy code</button><button class="sound-pill-mini" id="prLeave">Leave</button></div>
    <div class="sf-row"><button class="sound-pill-mini" data-min="25">Focus 25</button><button class="sound-pill-mini" data-min="50">Focus 50</button><button class="sound-pill-mini" data-min="0">Stop</button><b id="prTimer"></b></div>
    <div class="sf-row"><button class="sound-pill-mini" id="prShare">Share my sound with room</button></div>
    <div class="sf-row"><input id="prGoal" placeholder="What are you studying?" maxlength="60"><button class="sound-pill-mini" id="prGoalBtn">Set</button></div>
    <div id="prMembers"></div><div id="prMsgs"></div>
    <div class="sf-row"><input id="prText" placeholder="Message" maxlength="500"><button class="sound-pill-mini" id="prSend">Send</button></div>
  </div>`;
const focus = document.getElementById("focus");
focus.insertBefore(panel, focus.querySelector("#studyRooms"));
const style = document.createElement("style");
style.textContent = `#focus #privateRoom{background:var(--card);color:var(--text);border:1px solid var(--border)}
#focus #privateRoom h2,#focus #privateRoom p{color:var(--text)}
#prMsgs{max-height:240px;overflow-y:auto;margin-top:12px}#prMsgs p,#prMembers p{overflow-wrap:anywhere;margin:6px 0}`;
document.head.append(style);

const $ = (id) => document.getElementById(id);
const say = (t) => ($("prStatus").textContent = t);
const line = (text) => Object.assign(document.createElement("p"), { textContent: text });
let user, name, code, goal = "", focusEnd = 0, members = [], stops = [], beat;
const ref = (...p) => doc(db, "focusRooms", code, ...p);
const announce = () => setDoc(ref("members", user.uid), { name, goal, seen: Date.now() });

function reset() {
  stops.forEach((s) => s());
  stops = [];
  clearInterval(beat);
  code = null;
  focusEnd = 0;
  members = [];
  $("prRoom").hidden = true;
  $("prLobby").hidden = false;
}

onAuthStateChanged(getAuth(getApp()), async (u) => {
  reset();
  user = u;
  if (!u) return say("Sign in to use private rooms.");
  name = (await getDoc(doc(db, "users", u.uid))).data()?.username || u.displayName || "Student";
  say("Create a room or enter an invite code.");
});

function showMembers() {
  const online = members.filter((m) => Date.now() - m.seen < 75000);
  $("prMembers").replaceChildren(line(`Online: ${online.length}`), ...online.map((m) => line(`• ${m.name}${m.goal ? " – " + m.goal : ""}`)));
}

async function enter(id, isNew) {
  if (!user) return say("Sign in first.");
  reset();
  code = id;
  try {
    if (isNew) await setDoc(ref(), { createdAt: Date.now(), focusEnd: 0, sound: "none" });
    else if (!(await getDoc(ref())).exists()) return say("Room not found.");
    await announce();
  } catch { return say("Could not open the room. Check the Firestore rules."); }
  $("prLobby").hidden = true;
  $("prRoom").hidden = false;
  $("prTitle").textContent = `Code: ${code}`;
  say("Share the code only with people you trust.");
  let sound;
  const fail = () => say("Connection lost.");
  stops = [
    onSnapshot(ref(), (d) => {
      const r = d.data() || {};
      focusEnd = r.focusEnd || 0;
      if (sound !== undefined && r.sound !== sound) document.querySelector(`.sound-pill[data-sound="${CSS.escape(r.sound)}"]`)?.click();
      sound = r.sound;
    }, fail),
    onSnapshot(collection(db, "focusRooms", code, "members"), (s) => { members = s.docs.map((d) => d.data()); showMembers(); }, fail),
    onSnapshot(query(collection(db, "focusRooms", code, "messages"), orderBy("at"), limitToLast(50)), (s) => {
      $("prMsgs").replaceChildren(...s.docs.map((d) => line(`${d.data().name}: ${d.data().text}`)));
      $("prMsgs").scrollTop = $("prMsgs").scrollHeight;
    }, fail)
  ];
  beat = setInterval(() => { announce(); showMembers(); }, 30000);
}

$("prCreate").onclick = () => enter(crypto.randomUUID().replaceAll("-", "").slice(0, 12).toUpperCase(), true);
$("prJoin").onclick = () => {
  const id = $("prCode").value.trim().toUpperCase();
  /^[A-F0-9]{12}$/.test(id) ? enter(id) : say("Enter the 12-character code.");
};
$("prCopy").onclick = () => navigator.clipboard.writeText(code).then(() => say("Code copied."));
$("prLeave").onclick = async () => { const me = ref("members", user.uid); reset(); await deleteDoc(me); say("You left the room."); };
panel.querySelectorAll("[data-min]").forEach((b) => b.onclick = () =>
  updateDoc(ref(), { focusEnd: +b.dataset.min ? Date.now() + b.dataset.min * 60000 : 0 }));
$("prShare").onclick = () => updateDoc(ref(), { sound: document.querySelector(".sound-pill.active")?.dataset.sound || "none" });
$("prGoalBtn").onclick = () => { goal = $("prGoal").value.trim(); announce(); };
async function send() {
  const text = $("prText").value.trim();
  if (!text || !code) return;
  $("prText").value = "";
  try { await addDoc(collection(db, "focusRooms", code, "messages"), { uid: user.uid, name, text, at: Date.now() }); }
  catch { say("Message not sent."); }
}
$("prSend").onclick = send;
$("prText").onkeydown = (e) => e.key === "Enter" && send();
setInterval(() => {
  const s = Math.max(0, Math.round((focusEnd - Date.now()) / 1000));
  $("prTimer").textContent = s ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : "";
}, 1000);
