import { getApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";
import { getFirestore, collection, doc, getDoc, addDoc, query, where, orderBy, limit, onSnapshot }
  from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

const db = getFirestore(getApp());
const el = (tag, props) => Object.assign(document.createElement(tag), props);
const wrap = el("div", { id: "ntWrap" });
const bell = el("button", { className: "sound-pill-mini", textContent: "🔔" });
const box = el("div", { id: "ntBox", hidden: true });
wrap.append(bell, box);
document.body.append(wrap);
document.head.append(el("style", { textContent: `#ntWrap{position:fixed;right:16px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:9999}
#ntBox{position:absolute;right:0;bottom:110%;width:min(300px,80vw);max-height:360px;overflow-y:auto;background:var(--card);color:var(--text);border:1px solid var(--border);border-radius:16px;box-shadow:var(--shadow);padding:12px}
#ntBox p{margin:8px 0;color:var(--text);overflow-wrap:anywhere}` }));

let news = [], requests = [], stops = [], isAdmin = false;

// Send box, shown only to admins
const send = el("div", { className: "sf-row" });
const input = el("input", { placeholder: "Message for everyone", maxLength: 200 });
const sendBtn = el("button", { className: "sound-pill-mini", textContent: "Send" });
send.append(input, sendBtn);
sendBtn.onclick = async () => {
  const text = input.value.trim();
  if (!text) return;
  sendBtn.disabled = true;
  try {
    await addDoc(collection(db, "announcements"), { text, at: Date.now() });
    input.value = "";
  } catch (e) { alert("Not sent: " + e.code); }
  sendBtn.disabled = false;
};
const seen = () => Number(localStorage.getItem("sf_seen") || 0);

function items() {
  let tasks = [];
  try { tasks = JSON.parse(localStorage.getItem("sf_tasks")) || []; } catch {}
  const pending = tasks.filter((t) => !t.done).length;
  return [
    ...news.map((n) => `📢 ${n.text}`),
    ...requests.map((name) => `👥 Friend request from ${name}`),
    ...(pending ? [`📝 ${pending} task(s) pending`] : [])
  ];
}

function draw() {
  const unread = requests.length + news.filter((n) => n.at > seen()).length;
  bell.textContent = unread ? `🔔 ${unread}` : "🔔";
  const list = items();
  box.replaceChildren(el("b", { textContent: "Notifications" }), ...(isAdmin ? [send] : []),
    ...(list.length ? list : ["Nothing new."]).map((t) => el("p", { textContent: t })));
}

bell.onclick = () => {
  box.hidden = !box.hidden;
  if (!box.hidden) localStorage.setItem("sf_seen", Date.now());
  draw();
};

onSnapshot(query(collection(db, "announcements"), orderBy("at", "desc"), limit(10)),
  (s) => { news = s.docs.map((d) => d.data()); draw(); }, () => {});

onAuthStateChanged(getAuth(getApp()), async (user) => {
  isAdmin = false;
  stops.forEach((s) => s());
  stops = [];
  requests = [];
  draw();
  if (!user) return;
  stops = [onSnapshot(query(collection(db, "friendships"), where("users", "array-contains", user.uid)), (s) => {
    requests = s.docs.map((d) => d.data()).filter((f) => f.status === "pending" && f.from !== user.uid).map((f) => f.fromName);
    draw();
  }, () => {})];
  isAdmin = !!(await getDoc(doc(db, "admins", user.uid)).catch(() => null))?.exists();
  draw();
});
