import { getApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app-check.js";
import { getAI, getGenerativeModel, GoogleAIBackend } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-ai.js";

// reCAPTCHA Enterprise SITE key: this one is public and safe to commit
const SITE_KEY = "6LcmFVIuAAAAAJvJTE46V_4bpOc9mARyDaOr51q2";

const app = getApp();
if (!SITE_KEY.startsWith("PASTE")) {
  initializeAppCheck(app, { provider: new ReCaptchaEnterpriseProvider(SITE_KEY), isTokenAutoRefreshEnabled: true });
}
const ai = getAI(app, { backend: new GoogleAIBackend() });
const systemInstruction = "You are StudyFlow's fast, friendly study assistant. Give short, clear, direct answers.";
const MODELS = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-3.5-flash", "gemini-3.8-flash"];
const REQUEST_TIMEOUT_MS = 12000;
const modelCache = new Map();
const modelThinkingOverride = new Map();

const isLiteModel = (name) => name.includes("flash-lite");

const getModel = (name, thinkingMode) => {
  const key = `${name}|${thinkingMode}`;
  if (!modelCache.has(key)) {
    const generationConfig = { maxOutputTokens: 512 };
    if (thinkingMode === "LOW") {
      generationConfig.thinkingConfig = { thinkingLevel: "LOW" };
    }
    modelCache.set(
      key,
      getGenerativeModel(ai, { model: name, systemInstruction, generationConfig }, { timeout: REQUEST_TIMEOUT_MS })
    );
  }
  return modelCache.get(key);
};

let currentModelIdx = 0;
let history = [];
const isOverloaded = (e) => /429|503|overloaded|resource_exhausted|unavailable|too many requests/i.test(String(e?.message || e));
const isTimeout = (e) => /timeout|aborted|deadline/i.test(String(e?.message || e));
const isModelMissing = (e) => /404|not found|not supported/i.test(String(e?.message || e));
const isBadThinkingConfig = (e) => /thinking|thought_signature|thought signature/i.test(String(e?.message || e)) && /400|invalid|unknown|require/i.test(String(e?.message || e));

const saveTurn = (userText, modelText) => {
  history.push(
    { role: "user", parts: [{ text: userText }] },
    { role: "model", parts: [{ text: modelText }] }
  );
  if (history.length > 16) history = history.slice(-16);
};

window.askAI = async (text, onChunk) => {
  let lastErr = null;

  for (let i = 0; i < MODELS.length; i++) {
    const idx = (currentModelIdx + i) % MODELS.length;
    const name = MODELS[idx];
    const override = modelThinkingOverride.get(name);
    // Flash-Lite defaults to MINIMAL (fastest); switch to LOW/default only if rejected on multi-turn.
    const modes = override ? [override] : isLiteModel(name) ? ["DEFAULT", "LOW"] : ["LOW", "DEFAULT"];

    for (const thinkingMode of modes) {
      let full = "";
      try {
        const snapshot = history.map((m) => ({ role: m.role, parts: m.parts.map((p) => ({ ...p })) }));
        const chat = getModel(name, thinkingMode).startChat({ history: snapshot });
        const result = await chat.sendMessageStream(text);
        for await (const chunk of result.stream) {
          const piece = chunk.text();
          if (piece) {
            full += piece;
            onChunk?.(full);
          }
        }
        if (!full) {
          const finalText = (await result.response).text();
          if (finalText) {
            full = finalText;
            onChunk?.(full);
          }
        }
        currentModelIdx = idx;
        if (full) saveTurn(text, full);
        return full || "No response received. Please try again.";
      } catch (e) {
        lastErr = e;
        console.warn(`[Study AI] ${name} (thinking=${thinkingMode}) failed:`, e);
        if (full) {
          saveTurn(text, full);
          return full;
        }
        if (isBadThinkingConfig(e)) {
          const nextMode = thinkingMode === "LOW" ? "DEFAULT" : "LOW";
          if (!override && modes.includes(nextMode)) {
            modelThinkingOverride.set(name, nextMode);
            continue;
          }
          break;
        }
        if (isModelMissing(e) || isOverloaded(e) || isTimeout(e)) break;
        return "AI error: " + (e?.message || "Something went wrong. Please try again.");
      }
    }
  }

  return isOverloaded(lastErr) || isTimeout(lastErr)
    ? "Study AI is busy right now. Please try again in a few seconds."
    : "AI error: " + (lastErr?.message || "Something went wrong. Please try again.");
};

if (!document.getElementById("aiFab")) {
  const el = (tag, props) => Object.assign(document.createElement(tag), props);
  const fab = el("button", { id: "aiFab", type: "button", textContent: "🤖", title: "Study AI" });
  fab.setAttribute("aria-label", "Open Study AI");

  const box = el("div", { id: "aiBox", hidden: true });
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-label", "Study AI Assistant");

  const head = el("div", { className: "ai-float-head" });
  const close = el("button", { className: "ai-float-close", type: "button", textContent: "×", title: "Close" });
  close.setAttribute("aria-label", "Close Study AI");
  head.append(el("b", { textContent: "Study AI" }), close);

  const log = el("div", { id: "aiLog" });
  const row = el("div", { className: "sf-row" });
  const input = el("input", {
    type: "text",
    id: "aiFloatInput",
    placeholder: "Ask anything...",
    autocomplete: "off"
  });
  input.setAttribute("enterkeyhint", "send");
  input.setAttribute("aria-label", "Ask Study AI");
  const send = el("button", { type: "button", className: "sound-pill-mini", textContent: "Send" });
  row.append(input, send);
  box.append(head, log, row);
  document.body.append(box, fab);

  document.head.append(el("style", { textContent: `#aiFab{position:fixed;right:16px;bottom:calc(140px + env(safe-area-inset-bottom,0px));z-index:10000;width:52px;height:52px;border:0;border-radius:50%;font-size:24px;background:var(--accent);cursor:pointer !important;box-shadow:var(--shadow);display:flex;align-items:center;justify-content:center}
#aiBox{position:fixed;right:12px;bottom:calc(200px + env(safe-area-inset-bottom,0px));z-index:10001;width:min(340px,92vw);max-height:min(460px,calc(100vh - 216px - env(safe-area-inset-bottom,0px)));max-height:min(460px,calc(100dvh - 216px - env(safe-area-inset-bottom,0px)));display:flex;flex-direction:column;padding:14px;border-radius:18px;background:var(--card);color:var(--text);border:1px solid var(--border);box-shadow:0 16px 40px rgba(0,0,0,0.32);cursor:auto !important}
#aiBox[hidden]{display:none !important}
#aiBox .ai-float-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-shrink:0}
#aiBox .ai-float-close{background:transparent;border:1px solid var(--border);color:var(--text);width:28px;height:28px;border-radius:50%;font-size:16px;line-height:1;cursor:pointer !important;display:flex;align-items:center;justify-content:center;padding:0}
#aiLog{flex:1 1 auto;min-height:100px;max-height:300px;overflow-y:auto;margin-top:8px;display:flex;flex-direction:column;gap:8px;padding-right:2px}
#aiLog p{white-space:pre-wrap;overflow-wrap:anywhere;background:color-mix(in srgb,var(--accent) 16%,var(--card));border:1px solid color-mix(in srgb,var(--accent) 26%,transparent);color:var(--text);padding:8px 12px;border-radius:12px;margin:0;align-self:flex-start;max-width:88%}
#aiLog p.user{background:var(--accent);border-color:var(--accent);color:#10121d;align-self:flex-end}
body.light #aiLog p.user{color:#fff}
#aiBox .sf-row{display:flex;flex-wrap:nowrap;gap:8px;align-items:center;margin-top:10px;flex-shrink:0}
#aiBox input[type="text"]{flex:1 1 auto;min-width:0;width:100%;padding:10px 12px;border-radius:10px;border:1px solid var(--border);background:var(--card);color:var(--text);-webkit-text-fill-color:var(--text);caret-color:var(--text);font-size:16px;line-height:1.3;pointer-events:auto !important;user-select:text !important;-webkit-user-select:text !important;cursor:text !important}
#aiBox input[type="text"]::placeholder{color:var(--muted,#8d93aa);opacity:1}
#aiBox input[type="text"]:focus{border-color:var(--accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 22%,transparent);outline:none}
#aiBox .sf-row button{flex-shrink:0;cursor:pointer !important}
@media (max-height:560px){#aiBox{bottom:12px;max-height:calc(100dvh - 24px)}}` }));

  const add = (text, cls = "") => {
    const p = el("p", { textContent: text, className: cls });
    log.append(p);
    log.scrollTop = log.scrollHeight;
    return p;
  };
  add("Hi! I'm StudyFlow AI. Ask me anything about your studies.");

  const syncViewport = () => {
    if (!window.visualViewport || box.hidden) return;
    const vv = window.visualViewport;
    const kb = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
    if (kb > 80) {
      box.style.bottom = `${Math.round(kb + 12)}px`;
      box.style.maxHeight = `${Math.max(180, Math.round(vv.height - 24))}px`;
    } else {
      box.style.bottom = "";
      box.style.maxHeight = "";
    }
  };
  window.visualViewport?.addEventListener("resize", syncViewport);
  window.visualViewport?.addEventListener("scroll", syncViewport);

  const setOpen = (open) => {
    box.hidden = !open;
    fab.setAttribute("aria-expanded", String(open));
    if (open) {
      const ntBox = document.getElementById("ntBox");
      if (ntBox) ntBox.hidden = true;
    }
    syncViewport();
    if (open) setTimeout(() => input.focus(), 0);
  };
  window.openStudyAI = () => setOpen(true);

  async function ask() {
    const text = input.value.trim();
    if (!text || send.disabled) return;
    input.value = "";
    add(text, "user");
    const reply = add("Thinking...");
    send.disabled = true;
    try {
      reply.textContent = await window.askAI(text, (partial) => {
        reply.textContent = partial;
        log.scrollTop = log.scrollHeight;
      });
    } catch (e) {
      reply.textContent = "AI error: " + (e?.message || e);
    } finally {
      send.disabled = false;
      log.scrollTop = log.scrollHeight;
    }
  }

  fab.onclick = () => setOpen(box.hidden);
  close.onclick = () => setOpen(false);
  send.onclick = ask;
  input.addEventListener("keydown", (e) => {
    e.stopPropagation();
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      ask();
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  });
  document.getElementById("aiNavLink")?.addEventListener("click", (e) => {
    e.preventDefault();
    setOpen(true);
  });
}
