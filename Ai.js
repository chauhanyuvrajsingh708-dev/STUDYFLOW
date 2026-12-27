import { getApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app-check.js";
import { getAI, getGenerativeModel, GoogleAIBackend } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-ai.js";

// reCAPTCHA Enterprise SITE key: this one is public and safe to commit
const SITE_KEY = "6LcmFVIuAAAAAJvJTE46V_4bpOc9mARyDaOr51q2";

const app = getApp();
if (!SITE_KEY.startsWith("PASTE")) {
  initializeAppCheck(app, { provider: new ReCaptchaEnterpriseProvider(SITE_KEY), isTokenAutoRefreshEnabled: true });
}
const model = getGenerativeModel(getAI(app, { backend: new GoogleAIBackend() }), {
  model: "gemini-3.8-flash",
  systemInstruction: "You are StudyFlow's concise, friendly study assistant."
});
const chat = model.startChat();

window.askAI = async (text) => {
  try { return (await chat.sendMessage(text)).response.text(); }
  catch (e) { return "AI error: " + e.message; }
};

const el = (tag, props) => Object.assign(document.createElement(tag), props);
const fab = el("button", { id: "aiFab", textContent: "🤖", title: "Study AI" });
const box = el("div", { id: "aiBox", hidden: true });
const log = el("div", { id: "aiLog" });
const row = el("div", { className: "sf-row" });
const input = el("input", { placeholder: "Ask anything..." });
const send = el("button", { className: "sound-pill-mini", textContent: "Send" });
row.append(input, send);
box.append(el("b", { textContent: "Study AI" }), log, row);
document.body.append(box, fab);
document.head.append(el("style", { textContent: `#aiFab{position:fixed;right:16px;bottom:calc(140px + env(safe-area-inset-bottom,0px));z-index:9999;width:52px;height:52px;border:0;border-radius:50%;font-size:24px;background:var(--accent);cursor:pointer;box-shadow:var(--shadow)}
#aiBox{position:fixed;right:12px;bottom:calc(200px + env(safe-area-inset-bottom,0px));z-index:10000;width:min(340px,92vw);padding:14px;border-radius:18px;background:var(--card);color:var(--text);border:1px solid var(--border);box-shadow:var(--shadow)}
#aiBox[hidden]{display:none}
#aiLog{height:min(300px,45vh);overflow-y:auto;margin-top:8px}
#aiLog p{white-space:pre-wrap;overflow-wrap:anywhere;background:var(--soft);color:var(--text);padding:8px 12px;border-radius:12px;margin:8px 0}` }));

const add = (text) => {
  const p = el("p", { textContent: text });
  log.append(p);
  log.scrollTop = log.scrollHeight;
  return p;
};
async function ask() {
  const text = input.value.trim();
  if (!text || send.disabled) return;
  input.value = "";
  add("You: " + text);
  const reply = add("Thinking...");
  send.disabled = true;
  reply.textContent = await window.askAI(text);
  send.disabled = false;
  log.scrollTop = log.scrollHeight;
}
fab.onclick = () => (box.hidden = !box.hidden);
send.onclick = ask;
input.onkeydown = (e) => e.key === "Enter" && ask();
