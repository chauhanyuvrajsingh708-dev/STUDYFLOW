import { getApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, updateDoc, deleteDoc, addDoc, collection, query, where, orderBy, limitToLast, onSnapshot }
  from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

const db = getFirestore(getApp());
const panel = document.createElement("div");
panel.className = "analytics-panel";
panel.id = "friendsPanel";
panel.innerHTML = `<h2>Friends</h2><p id="frStatus">Sign in to add friends.</p>
  <div class="sf-row"><input id="frName" placeholder="Friend's username"><button class="sound-pill-mini" id="frAdd">Add friend</button></div>
  <div id="frList"></div>
  <div id="frChat" hidden>
    <h2 id="frTitle"></h2>
    <div class="sf-row"><button class="sound-pill-mini" id="frFocus">Focus 25 min together</button>
      <button class="sound-pill-mini" id="frVideo">Video call</button><b id="frTimer"></b></div>
    <div id="frMsgs"></div>
    <div class="sf-row"><input id="frText" placeholder="Message" maxlength="500"><button class="sound-pill-mini" id="frSend">Send</button></div>
  </div>`;
document.getElementById("focus").append(panel);
const style = document.createElement("style");
style.textContent = `#focus #friendsPanel{background:var(--card);color:var(--text);border:1px solid var(--border)}
#focus #friendsPanel h2,#focus #friendsPanel p{color:var(--text)}
#frMsgs{max-height:240px;overflow-y:auto;margin-top:12px}#frMsgs p{overflow-wrap:anywhere;margin:6px 0}`;
document.head.append(style);

const $ = (id) => document.getElementById(id);
const say = (t) => ($("frStatus").textContent = t);
const button = (text, fn) => Object.assign(document.createElement("button"), { className: "sound-pill-mini", textContent: text, onclick: fn });

let user, myName, openId, focusEnd = 0, stopList, stopChat;

function closeChat() {
  stopChat?.();
  openId = null;
  focusEnd = 0;
  $("frChat").hidden = true;
}

onAuthStateChanged(getAuth(getApp()), async (u) => {
  stopList?.();
  closeChat();
  user = u;
  myName = null;
  $("frList").replaceChildren();
  if (!u) return say("Sign in to add friends.");
  myName = (await getDoc(doc(db, "users", u.uid))).data()?.username?.toLowerCase();
  say(myName ? `Your username: ${myName}` : "Add a friend to set your username.");
  stopList = onSnapshot(query(collection(db, "friendships"), where("users", "array-contains", u.uid)),
    showFriends, () => say("Friends failed to load. Check the Firestore rules."));
});

function showFriends(snap) {
  if (openId && !snap.docs.some((d) => d.id === openId)) closeChat();
  $("frList").replaceChildren(...snap.docs.map((d) => {
    const f = d.data();
    const mine = f.from === user.uid;
    const name = mine ? f.toName : f.fromName;
    const row = document.createElement("div");
    row.className = "sf-row";
    row.append(Object.assign(document.createElement("b"), { textContent: name }));
    if (f.status === "accepted") {
      row.append(button("Chat", () => openChat(d.id, name)));
      if (d.id === openId) focusEnd = f.focusEnd || 0;
    } else if (mine) row.append("request sent");
    else row.append(button("Accept", () => updateDoc(d.ref, { status: "accepted" })));
    row.append(button("Remove", () => confirm(`Remove ${name}?`) && deleteDoc(d.ref)));
    d.id === openId && (focusEnd = f.focusEnd || 0);
    return row;
  }));
}

async function claimName() {
  const name = prompt("Choose a username (3-20: a-z, 0-9, _)")?.trim().toLowerCase();
  if (!name) return;
  try {
    await setDoc(doc(db, "usernames", name), { uid: user.uid, username: name, email: user.email });
    await setDoc(doc(db, "users", user.uid), { username: name }, { merge: true });
    myName = name;
    say(`Your username: ${name}`);
  } catch { say("That username is not available."); }
}

$("frAdd").onclick = async () => {
  if (!user) return say("Sign in first.");
  if (!myName) await claimName();
  const name = $("frName").value.trim().toLowerCase();
  if (!myName || !name) return;
  try {
    const other = (await getDoc(doc(db, "usernames", name))).data()?.uid;
    if (!other || other === user.uid) return say("User not found.");
    const users = [user.uid, other].sort();
    await setDoc(doc(db, "friendships", users.join("_")),
      { users, from: user.uid, fromName: myName, toName: name, status: "pending" });
    say("Request sent.");
  } catch { say("Could not send. You may already be friends or have a pending request."); }
};

function openChat(id, name) {
  closeChat();
  openId = id;
  $("frChat").hidden = false;
  $("frTitle").textContent = `Chat with ${name}`;
  getDoc(doc(db, "friendships", id)).then((d) => (focusEnd = d.data()?.focusEnd || 0));
  stopChat = onSnapshot(query(collection(db, "friendships", id, "messages"), orderBy("at"), limitToLast(50)), (snap) => {
    $("frMsgs").replaceChildren(...snap.docs.map((d) => Object.assign(document.createElement("p"),
      { textContent: `${d.data().from === user.uid ? "You" : name}: ${d.data().text}` })));
    $("frMsgs").scrollTop = $("frMsgs").scrollHeight;
  }, () => say("Chat failed to load."));
}

async function send() {
  const text = $("frText").value.trim();
  if (!text || !openId) return;
  $("frText").value = "";
  try { await addDoc(collection(db, "friendships", openId, "messages"), { from: user.uid, text, at: Date.now() }); }
  catch (e) { alert("Message not sent: " + e.code); }
}
$("frSend").onclick = send;
$("frText").onkeydown = (e) => e.key === "Enter" && send();
$("frFocus").onclick = () => updateDoc(doc(db, "friendships", openId), { focusEnd: Date.now() + 25 * 60000 });
$("frVideo").onclick = () => window.open(`https://meet.jit.si/StudyFlow-f-${openId}`, "_blank", "noopener");

setInterval(() => {
  const s = Math.max(0, Math.round((focusEnd - Date.now()) / 1000));
  $("frTimer").textContent = s ? `Together: ${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : "";
}, 1000);
