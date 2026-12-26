import { getApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";
import { getFirestore, doc, setDoc, collection, getDocs, query, orderBy, limit }
  from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

const $ = (id) => document.getElementById(id);
const db = getFirestore(getApp());

// Custom frequency
function setHz(hz) {
  $("freqInput").value = hz;
  $("freqValue").textContent = hz;
  document.querySelector('[data-sound="custom"]').click();
}
$("freqInput").addEventListener("input", (e) => setHz(e.target.value));
document.querySelectorAll("[data-hz]").forEach((b) => b.addEventListener("click", () => setHz(b.dataset.hz)));

// Spotify / YouTube
$("musicBtn").addEventListener("click", () => {
  let src = "";
  try {
    const u = new URL($("musicUrl").value.trim());
    const host = u.hostname.replace("www.", "");
    const sp = u.pathname.match(/(track|playlist|album|episode)\/(\w+)/);
    const video = host === "youtu.be" ? u.pathname.slice(1) : u.searchParams.get("v");
    const list = u.searchParams.get("list");
    if (host === "open.spotify.com" && sp) src = `https://open.spotify.com/embed/${sp[1]}/${sp[2]}`;
    else if (["youtube.com", "music.youtube.com", "youtu.be"].includes(host)) {
      if (video) src = `https://www.youtube.com/embed/${encodeURIComponent(video)}`;
      else if (list) src = `https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(list)}`;
    }
  } catch {}
  if (!src) return alert("Paste a valid Spotify or YouTube link.");
  const frame = document.createElement("iframe");
  frame.src = src;
  frame.allow = "autoplay; encrypted-media";
  $("musicPlayer").replaceChildren(frame);
});

// Study rooms: video runs on Jitsi Meet; public rooms are listed in Firestore
const open_ = (code) => window.open(`https://meet.jit.si/StudyFlow-${code}`, "_blank", "noopener");

$("createRoom").addEventListener("click", async () => {
  const code = crypto.randomUUID().slice(0, 8).toUpperCase();
  const name = $("roomName").value.trim() || "Study Room";
  open_(code);
  $("roomStatus").textContent = `Room code: ${code} (share it with friends)`;
  if (!$("roomPublic").checked) return;
  try {
    await setDoc(doc(db, "studyRooms", code), { name, createdAt: Date.now() });
    loadRooms();
  } catch {
    $("roomStatus").textContent += ". Public listing failed: sign in and check Firestore rules.";
  }
});

$("joinRoom").addEventListener("click", () => {
  const code = $("roomCode").value.trim().toUpperCase();
  if (/^[A-Z0-9]{8}$/.test(code)) open_(code);
  else $("roomStatus").textContent = "Enter the 8-character code.";
});

async function loadRooms() {
  try {
    const snap = await getDocs(query(collection(db, "studyRooms"), orderBy("createdAt", "desc"), limit(10)));
    const recent = snap.docs.filter((d) => Date.now() - d.data().createdAt < 3 * 3600e3);
    $("publicRooms").replaceChildren(...recent.map((d) => {
      const b = document.createElement("button");
      b.className = "sound-pill-mini";
      b.textContent = "Join " + d.data().name;
      b.onclick = () => open_(d.id);
      return b;
    }));
  } catch {}
}
loadRooms();
document.querySelector('nav a[href="#focus"]')?.addEventListener("click", loadRooms);
