import { getApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, updateDoc, deleteDoc, addDoc, collection, query, orderBy, limitToLast, onSnapshot }
  from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

const db = getFirestore(getApp());
const panel = document.createElement("div");
panel.className = "analytics-panel";
panel.id = "privateRoom";
panel.innerHTML = `<h2>Private Focus Room</h2><p id="prStatus">Sign in to use private rooms.</p>
  <div class="sf-row"><input id="pfIcon" placeholder="🙂" maxlength="4" size="3"><input id="pfName" placeholder="Your name" maxlength="30"><input id="pfBio" placeholder="About you" maxlength="80"><button class="sound-pill-mini" id="pfSave">Save profile</button></div>
  <div class="sf-row" id="prLobby"><button class="sound-pill-mini" id="prCreate">Create room</button>
    <input id="prCode" placeholder="Invite code" maxlength="12"><button class="sound-pill-mini" id="prJoin">Join</button></div>
  <div id="prRoom" hidden>
    <div class="sf-row"><b id="prTitle"></b><button class="sound-pill-mini" id="prCopy">Copy code</button><button class="sound-pill-mini" id="prVideoBtn">🎥 Video Call</button><button class="sound-pill-mini" id="prLeave">Leave</button></div>
    <b id="prTimer"></b><p id="prNow"></p>
    <div class="sf-row" id="prAdmin"><button class="sound-pill-mini" data-min="25">Focus 25</button><button class="sound-pill-mini" data-min="50">Focus 50</button><button class="sound-pill-mini" data-min="0">Stop</button>
      <select id="prSound" class="sound-pill-mini"></select><input id="prHz" type="number" min="40" max="1000" value="432" size="5"></div>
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
let user, name, code, goal = "", icon = "🙂", bio = "", admins = [], focusEnd = 0, members = [], stops = [], beat;
const ref = (...p) => doc(db, "focusRooms", code, ...p);
const announce = () => setDoc(ref("members", user.uid), { name, icon, bio, goal, seen: Date.now() });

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
  const p = (await getDoc(doc(db, "profiles", u.uid)).catch(() => null))?.data();
  name = p?.name || (await getDoc(doc(db, "users", u.uid))).data()?.username || u.displayName || "Student";
  icon = p?.icon || "🙂";
  bio = p?.bio || "";
  $("pfName").value = name; $("pfIcon").value = icon; $("pfBio").value = bio;
  say("Create a room or enter an invite code.");
});

function showMembers() {
  const online = members.filter((m) => Date.now() - m.seen < 75000);
  const amAdmin = admins.includes(user?.uid);
  $("prAdmin").hidden = !amAdmin;
  $("prMembers").replaceChildren(line(`Online: ${online.length}`), ...online.map((m) => {
    const row = line(`${m.icon || "🙂"} ${m.name}${admins.includes(m.id) ? " 👑" : ""}${m.goal ? " · " + m.goal : ""}`);
    row.title = m.bio || "";
    if (m.bio) row.append(Object.assign(document.createElement("small"), { textContent: ` (${m.bio})` }));
    if (amAdmin && !admins.includes(m.id)) row.append(Object.assign(document.createElement("button"),
      { className: "sound-pill-mini", textContent: "Make admin", onclick: () => updateDoc(ref(), { admins: [...admins, m.id] }).catch(oops) }));
    return row;
  }));
}
const oops = (e) => say("Failed: " + (e.code || e.message));

async function enter(id, isNew) {
  if (!user) return say("Sign in first.");
  reset();
  code = id;
  try {
    if (isNew) await setDoc(ref(), { createdAt: Date.now(), focusEnd: 0, sound: "none", hz: 432, admins: [user.uid] });
    else if (!(await getDoc(ref())).exists()) return say("Room not found.");
    await announce();
  } catch (e) { code = null; return oops(e); }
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
      admins = r.admins || [];
      const next = `${r.sound}|${r.hz}`;
      if (next !== sound && (sound !== undefined || r.sound !== "none")) {
        document.getElementById("freqInput").value = r.hz;
        document.getElementById("freqValue").textContent = r.hz;
        document.querySelector(`.sound-pill[data-sound="${CSS.escape(r.sound)}"]`)?.click();
      }
      sound = next;
      $("prSound").value = r.sound;
      $("prHz").value = r.hz;
      $("prNow").textContent = "Room sound: " + ($("prSound").selectedOptions[0]?.text || r.sound);
      showMembers();
    }, fail),
    onSnapshot(collection(db, "focusRooms", code, "members"), (s) => { members = s.docs.map((d) => ({ id: d.id, ...d.data() })); showMembers(); }, fail),
    onSnapshot(query(collection(db, "focusRooms", code, "messages"), orderBy("at"), limitToLast(50)), (s) => {
      s.docChanges().forEach((chg) => {
        if (chg.type !== "added") return;
        const m = chg.doc.data();
        if (m.uid !== user.uid && m.at > Date.now() - 10000) {
          const focusHidden = document.getElementById("focus")?.hidden;
          if (document.hidden || focusHidden) {
            window.sfNotify?.pushChatAlert?.({
              kind: "chat",
              title: `${m.name || "Friend"} (Room ${code.slice(0, 4)})`,
              text: m.text,
              at: m.at || Date.now(),
              page: "focus"
            });
          }
        }
      });
      $("prMsgs").replaceChildren(...s.docs.map((d) => {
        const m = d.data();
        const p = line(m.uid === user.uid ? m.text : `${m.name}: ${m.text}`);
        p.className = m.uid === user.uid ? "mine" : "";
        return p;
      }));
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
$("prVideoBtn")?.addEventListener("click", () => {
  if (!code) return;
  if (window.sfVideoCall?.joinRoom) window.sfVideoCall.joinRoom(code, `Private Room ${code.slice(0, 6)}`);
  else say("Video call module is still loading.");
});
$("prLeave").onclick = async () => { const me = ref("members", user.uid); reset(); await deleteDoc(me); say("You left the room."); };
panel.querySelectorAll("[data-min]").forEach((b) => b.onclick = () =>
  updateDoc(ref(), { focusEnd: +b.dataset.min ? Date.now() + b.dataset.min * 60000 : 0 }));
document.querySelectorAll(".sound-pill[data-sound]").forEach((p) => $("prSound").add(new Option(p.textContent, p.dataset.sound)));
const setSound = () => updateDoc(ref(), { sound: $("prSound").value, hz: +$("prHz").value || 432 }).catch(oops);
$("prSound").onchange = $("prHz").onchange = setSound;
$("pfSave").onclick = async () => {
  if (!user) return say("Sign in first.");
  name = $("pfName").value.trim() || name;
  icon = $("pfIcon").value.trim() || "🙂";
  bio = $("pfBio").value.trim();
  try {
    await setDoc(doc(db, "profiles", user.uid), { name, icon, bio }, { merge: true });
    if (code) await announce();
    say("Profile saved.");
  } catch (e) { oops(e); }
};
$("prGoalBtn").onclick = () => { goal = $("prGoal").value.trim(); announce(); };
async function send() {
  const text = $("prText").value.trim();
  if (!text || !code) return;
  $("prText").value = "";
  try { await addDoc(collection(db, "focusRooms", code, "messages"), { uid: user.uid, name, text, at: Date.now() }); }
  catch (e) { $("prText").value = text; alert("Message not sent: " + (e.code || e.message)); }
}
$("prSend").onclick = send;
$("prText").onkeydown = (e) => e.key === "Enter" && send();
setInterval(() => {
  const s = Math.max(0, Math.round((focusEnd - Date.now()) / 1000));
  $("prTimer").textContent = s ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : "";
}, 1000);

// Tabs: one area at a time instead of one long page
const video = document.getElementById("studyRooms");
const timer = document.createElement("div");
timer.append(...[...focus.children].filter((c) => ![panel, video].includes(c) && !c.matches(".section-header")));
const bar = Object.assign(document.createElement("div"), { className: "sf-row" });
focus.append(bar, timer, panel, video);
const tabs = [["⏱ Timer & Sounds", timer], ["🔒 Private Room", panel], ["🎥 Video", video]];
const show = (el) => tabs.forEach(([, v], i) => { v.hidden = v !== el; bar.children[i].classList.toggle("active", v === el); });
tabs.forEach(([label, el]) => bar.append(Object.assign(document.createElement("button"), { className: "sound-pill", textContent: label, onclick: () => show(el) })));
show(timer);
style.textContent += `#prMsgs,#frMsgs{display:flex;flex-direction:column;align-items:flex-start}
#prMsgs p,#frMsgs p{background:var(--soft);color:var(--text);padding:8px 14px;border-radius:16px;max-width:80%}
#focus #prMsgs p.mine{align-self:flex-end;background:var(--accent);color:#fff}
#prTimer{display:block;font-size:2.5rem}`;
