import { getApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app-check.js";
import { getAI, getGenerativeModel, GoogleAIBackend } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-ai.js";
import { renderRichText } from "./formatter.js?v=1";

// reCAPTCHA Enterprise SITE key: public and safe to commit
const SITE_KEY = "6LcmFVIuAAAAAJvJTE46V_4bpOc9mARyDaOr51q2";

const app = getApp();
if (!SITE_KEY.startsWith("PASTE")) {
  initializeAppCheck(app, { provider: new ReCaptchaEnterpriseProvider(SITE_KEY), isTokenAutoRefreshEnabled: true });
}
const ai = getAI(app, { backend: new GoogleAIBackend() });

const DEFAULT_SYSTEM_PROMPT =
  "You are StudyFlow's fast, clear, friendly study assistant. Format answers cleanly so students can read them easily: " +
  "use **bold** for key terms, *italic* for emphasis, clear bullet lists (- item) or numbered lists (1. item), " +
  "short headings (### Title), and write fractions with \\frac{numerator}{denominator} (inside $...$ or $$...$$) so our UI renders real stacked fractions. " +
  "Never emit garbage characters or random symbols. Keep explanations concise, accurate, and exam-focused. If an image, PDF, document, or voice message is attached, analyze it carefully and answer directly.";

const MODELS = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-3.5-flash", "gemini-3.8-flash"];
const REQUEST_TIMEOUT_MS = 22000;
const modelCache = new Map();
const modelThinkingOverride = new Map();
const histories = new Map(); // historyKey -> turns

const isLiteModel = (name) => name.includes("flash-lite");

const getModel = (name, thinkingMode, sysPrompt, maxOutputTokens = 1024) => {
  const key = `${name}|${thinkingMode}|${maxOutputTokens}|${sysPrompt.slice(0, 48)}`;
  if (!modelCache.has(key)) {
    const generationConfig = { maxOutputTokens };
    if (thinkingMode === "LOW") {
      generationConfig.thinkingConfig = { thinkingLevel: "LOW" };
    }
    modelCache.set(
      key,
      getGenerativeModel(
        ai,
        { model: name, systemInstruction: sysPrompt, generationConfig },
        { timeout: REQUEST_TIMEOUT_MS }
      )
    );
  }
  return modelCache.get(key);
};

const isOverloaded = (e) => /429|503|overloaded|resource_exhausted|unavailable|too many requests/i.test(String(e?.message || e));
const isTimeout = (e) => /timeout|aborted|deadline/i.test(String(e?.message || e));
const isModelMissing = (e) => /404|not found|not supported/i.test(String(e?.message || e));
const isBadThinkingConfig = (e) => /thinking|thought_signature|thought signature/i.test(String(e?.message || e)) && /400|invalid|unknown|require/i.test(String(e?.message || e));

let currentModelIdx = 0;

function getHistory(key = "studyai") {
  if (!histories.has(key)) histories.set(key, []);
  return histories.get(key);
}

function saveTurn(key, userText, modelText, attachmentNames = []) {
  const h = getHistory(key);
  const label = attachmentNames.length ? `${userText}\n[Attached: ${attachmentNames.join(", ")}]` : userText;
  h.push(
    { role: "user", parts: [{ text: label || "(sent attachment)" }] },
    { role: "model", parts: [{ text: modelText }] }
  );
  if (h.length > 14) histories.set(key, h.slice(-14));
}

function buildUserParts(text, attachments = []) {
  const parts = [];
  if (text && text.trim()) parts.push({ text: text.trim() });
  else if (attachments.length) {
    parts.push({ text: "Please analyze the attached file(s) / voice message and explain clearly." });
  }

  for (const att of attachments) {
    if (!att) continue;
    if (att.kind === "text" && att.textContent) {
      parts.push({ text: `\n--- Attached Document: ${att.name} ---\n${att.textContent.slice(0, 18000)}\n--- End Document ---\n` });
    } else if (att.data && att.mimeType) {
      parts.push({ inlineData: { mimeType: att.mimeType, data: att.data } });
    }
  }
  return parts;
}

async function askMultimodal({
  text = "",
  attachments = [],
  systemInstruction = DEFAULT_SYSTEM_PROMPT,
  maxOutputTokens = 1024,
  historyKey = "studyai",
  useHistory = true,
  onChunk = null
} = {}) {
  const parts = buildUserParts(text, attachments);
  if (!parts.length) return "Please type a question or attach a photo, document, or voice note.";
  const attNames = attachments.map((a) => a?.name || a?.kind).filter(Boolean);
  let lastErr = null;

  for (let i = 0; i < MODELS.length; i++) {
    const idx = (currentModelIdx + i) % MODELS.length;
    const name = MODELS[idx];
    const override = modelThinkingOverride.get(name);
    const modes = override ? [override] : isLiteModel(name) ? ["DEFAULT", "LOW"] : ["LOW", "DEFAULT"];

    for (const thinkingMode of modes) {
      let full = "";
      try {
        const model = getModel(name, thinkingMode, systemInstruction, maxOutputTokens);
        const snap = useHistory
          ? getHistory(historyKey).map((m) => ({ role: m.role, parts: m.parts.map((p) => ({ ...p })) }))
          : [];
        const result = useHistory && snap.length
          ? await model.startChat({ history: snap }).sendMessageStream(parts)
          : await model.generateContentStream(parts);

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
        if (full && useHistory) saveTurn(historyKey, text, full, attNames);
        return full || "No response received. Please try again.";
      } catch (e) {
        lastErr = e;
        console.warn(`[Study AI] ${name} (thinking=${thinkingMode}) failed:`, e);
        if (full) {
          if (useHistory) saveTurn(historyKey, text, full, attNames);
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
}

// Backward-compatible wrapper used by Guide Bot & others
window.askAI = (text, onChunk, opts = {}) =>
  askMultimodal({ text, onChunk, ...opts });

/* =================================
   MULTIMODAL ATTACHMENT & VOICE HELPERS (SHARED BY ALL BOTS)
================================= */
function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => {
      const s = String(r.result || "");
      resolve(s.includes(",") ? s.split(",")[1] : s);
    };
    r.onerror = () => reject(new Error("Read failed"));
    r.readAsDataURL(blob);
  });
}

function compressImageToJpeg(file, maxDim = 1280, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const scale = Math.min(maxDim / width, maxDim / height);
        width = Math.max(1, Math.round(width * scale));
        height = Math.max(1, Math.round(height * scale));
      }
      const c = document.createElement("canvas");
      c.width = width;
      c.height = height;
      c.getContext("2d").drawImage(img, 0, 0, width, height);
      const dataUrl = c.toDataURL("image/jpeg", quality);
      resolve({
        kind: "image",
        name: file.name || "photo.jpg",
        mimeType: "image/jpeg",
        data: dataUrl.split(",")[1],
        previewUrl: dataUrl
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Image decode failed"));
    };
    img.src = url;
  });
}

async function processFilesForAI(fileList) {
  const results = [];
  for (const file of Array.from(fileList || []).slice(0, 4)) {
    if (file.size > 20 * 1024 * 1024) {
      window.sfToast?.(`"${file.name}" is larger than 20 MB. Please choose a smaller file.`, "warn");
      continue;
    }
    try {
      if (file.type.startsWith("image/")) {
        results.push(await compressImageToJpeg(file));
      } else if (file.type === "application/pdf" || /\.pdf$/i.test(file.name)) {
        const data = await blobToBase64(file);
        results.push({ kind: "pdf", name: file.name, mimeType: "application/pdf", data });
      } else if (file.type.startsWith("audio/")) {
        const data = await blobToBase64(file);
        results.push({
          kind: "audio",
          name: file.name,
          mimeType: file.type || "audio/webm",
          data,
          previewUrl: URL.createObjectURL(file)
        });
      } else if (/\.(txt|md|csv|json|js|py|html|css|java|c|cpp|xml|tsv)$/i.test(file.name) || file.type.startsWith("text/")) {
        const textContent = await file.text();
        results.push({ kind: "text", name: file.name, mimeType: "text/plain", textContent });
      } else {
        // Best-effort inlineData for other readable documents
        const data = await blobToBase64(file);
        results.push({ kind: "file", name: file.name, mimeType: file.type || "application/octet-stream", data });
      }
    } catch (e) {
      console.warn("Could not read attachment:", file.name, e);
      window.sfToast?.(`Could not read "${file.name}".`, "error");
    }
  }
  return results;
}

function renderAttachmentChips(container, list, onRemove) {
  if (!container) return;
  container.hidden = list.length === 0;
  container.replaceChildren(
    ...list.map((att, idx) => {
      const chip = document.createElement("span");
      chip.className = "ai-att-chip";
      const icon = att.kind === "image" ? "🖼️" : att.kind === "audio" ? "🎤" : att.kind === "pdf" ? "📕" : "📄";
      if (att.kind === "image" && att.previewUrl) {
        const img = document.createElement("img");
        img.src = att.previewUrl;
        img.alt = att.name;
        chip.append(img);
      }
      const lbl = document.createElement("span");
      lbl.textContent = `${icon} ${att.name.slice(0, 18)}`;
      const x = document.createElement("button");
      x.type = "button";
      x.textContent = "×";
      x.setAttribute("aria-label", `Remove ${att.name}`);
      x.onclick = () => onRemove(idx);
      chip.append(lbl, x);
      return chip;
    })
  );
}

function createVoiceRecorder(button, onAudioReady) {
  let recorder = null;
  let chunks = [];
  let timer = null;
  let secs = 0;
  const origText = button?.textContent || "🎤";

  const stop = () => {
    clearInterval(timer);
    timer = null;
    if (recorder && recorder.state !== "inactive") {
      try { recorder.stop(); } catch {}
    }
    if (button) {
      button.textContent = origText;
      button.classList.remove("recording");
    }
  };

  button?.addEventListener("click", async () => {
    if (recorder && recorder.state === "recording") {
      stop();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      window.sfToast?.("Voice recording is not supported in this browser.", "warn");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : MediaRecorder.isTypeSupported("audio/mp4")
            ? "audio/mp4"
            : "";
      recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      chunks = [];
      secs = 0;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const type = recorder.mimeType || "audio/webm";
        const baseType = type.split(";")[0];
        const blob = new Blob(chunks, { type: baseType });
        if (blob.size < 400) return;
        const data = await blobToBase64(blob);
        onAudioReady({
          kind: "audio",
          name: `Voice (${Math.max(1, secs)}s)`,
          mimeType: baseType,
          data,
          previewUrl: URL.createObjectURL(blob)
        });
      };

      recorder.start();
      button.classList.add("recording");
      button.textContent = "⏹ 0:00";
      timer = setInterval(() => {
        secs++;
        const m = Math.floor(secs / 60);
        const s = String(secs % 60).padStart(2, "0");
        button.textContent = `⏹ ${m}:${s}`;
        if (secs >= 120) stop();
      }, 1000);
    } catch {
      window.sfToast?.("Microphone permission denied. Allow mic access to send voice messages.", "error");
    }
  });

  return { stop };
}

window.sfAI = {
  ask: askMultimodal,
  processFiles: processFilesForAI,
  renderAttachmentChips,
  createVoiceRecorder,
  renderRichText,
  clearHistory: (key = "studyai") => histories.set(key, [])
};

/* =================================
   FLOATING STUDY AI WIDGET
================================= */
if (!document.getElementById("aiFab")) {
  const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);
  const fab = el("button", { id: "aiFab", type: "button", textContent: "✦", title: "Study AI" });
  fab.setAttribute("aria-label", "Open Study AI");

  const box = el("div", { id: "aiBox", hidden: true });
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-label", "Study AI Assistant");

  const head = el("div", { className: "ai-float-head" });
  const headLeft = el("div", { className: "ai-float-title" });
  headLeft.append(el("span", { className: "ai-pulse-dot" }), el("b", { textContent: "Study AI" }));
  const headBtns = el("div", { className: "ai-float-btns" });
  const clearBtn = el("button", { className: "ai-float-close", type: "button", textContent: "🗑", title: "Clear chat" });
  const expandBtn = el("button", { className: "ai-float-close", type: "button", textContent: "⤢", title: "Expand / Shrink" });
  const close = el("button", { className: "ai-float-close", type: "button", textContent: "×", title: "Close" });
  headBtns.append(clearBtn, expandBtn, close);
  head.append(headLeft, headBtns);

  const log = el("div", { id: "aiLog" });
  const chipStrip = el("div", { id: "aiAttChips", className: "ai-att-strip", hidden: true });
  const fileInput = el("input", {
    type: "file",
    id: "aiFileInput",
    multiple: true,
    hidden: true,
    accept: "image/*,application/pdf,.txt,.md,.csv,.json,.py,.js,.html,.css,.java,.c,.cpp,audio/*"
  });

  const row = el("div", { className: "sf-row ai-compose-row" });
  const attachBtn = el("button", { type: "button", className: "ai-tool-btn", textContent: "📎", title: "Attach photo or document" });
  const micBtn = el("button", { type: "button", className: "ai-tool-btn", textContent: "🎤", title: "Record voice message" });
  const input = el("input", {
    type: "text",
    id: "aiFloatInput",
    placeholder: "Ask, attach photo/PDF, or speak...",
    autocomplete: "off"
  });
  input.setAttribute("enterkeyhint", "send");
  input.setAttribute("aria-label", "Ask Study AI");
  const send = el("button", { type: "button", className: "sound-pill-mini ai-send-btn", textContent: "Send" });
  row.append(attachBtn, micBtn, input, send);
  box.append(head, log, chipStrip, fileInput, row);
  document.body.append(box, fab);

  let pendingAtts = [];
  const syncChips = () => renderAttachmentChips(chipStrip, pendingAtts, (i) => {
    pendingAtts.splice(i, 1);
    syncChips();
  });

  attachBtn.onclick = () => fileInput.click();
  fileInput.onchange = async () => {
    const added = await processFilesForAI(fileInput.files);
    pendingAtts = [...pendingAtts, ...added].slice(0, 4);
    fileInput.value = "";
    syncChips();
  };
  createVoiceRecorder(micBtn, (audioAtt) => {
    pendingAtts = [...pendingAtts, audioAtt].slice(0, 4);
    syncChips();
  });

  const addBubble = (cls = "") => {
    const div = el("div", { className: `ai-bubble${cls ? " " + cls : ""}` });
    log.append(div);
    log.scrollTop = log.scrollHeight;
    return div;
  };

  const welcomeMsg = () => {
    const b = addBubble();
    renderRichText(b, "Hi! I'm **StudyFlow AI**. Send text, **photos**, **PDF/documents**, or a **voice message** — I'll solve & explain clearly with neat formulas!");
  };
  welcomeMsg();

  clearBtn.onclick = () => {
    histories.set("studyai", []);
    log.replaceChildren();
    welcomeMsg();
  };
  expandBtn.onclick = () => {
    box.classList.toggle("expanded");
    expandBtn.textContent = box.classList.contains("expanded") ? "⤡" : "⤢";
  };

  const syncViewport = () => {
    if (!window.visualViewport || box.hidden) return;
    const vv = window.visualViewport;
    const kb = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
    if (kb > 80) {
      box.style.bottom = `${Math.round(kb + 12)}px`;
      box.style.maxHeight = `${Math.max(190, Math.round(vv.height - 24))}px`;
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
    fab.classList.toggle("open", open);
    if (open) {
      const ntBox = document.getElementById("ntBox");
      if (ntBox) ntBox.hidden = true;
    }
    syncViewport();
    if (open) setTimeout(() => input.focus(), 40);
  };
  window.openStudyAI = () => setOpen(true);

  async function ask() {
    const text = input.value.trim();
    const atts = [...pendingAtts];
    if ((!text && !atts.length) || send.disabled) return;
    input.value = "";
    pendingAtts = [];
    syncChips();

    const userBubble = addBubble("user");
    if (atts.length) {
      const meta = el("div", { className: "ai-sent-atts" });
      atts.forEach((a) => {
        if (a.kind === "image" && a.previewUrl) {
          const im = el("img", { src: a.previewUrl, alt: a.name });
          meta.append(im);
        } else if (a.kind === "audio" && a.previewUrl) {
          const au = el("audio", { src: a.previewUrl, controls: true });
          meta.append(au);
        } else {
          meta.append(el("span", { className: "ai-sent-file", textContent: `📎 ${a.name}` }));
        }
      });
      userBubble.append(meta);
    }
    if (text) userBubble.append(el("div", { textContent: text }));

    const reply = addBubble();
    reply.innerHTML = `<span class="ai-typing"><span></span><span></span><span></span></span>`;
    send.disabled = true;
    try {
      const finalReply = await askMultimodal({
        text,
        attachments: atts,
        historyKey: "studyai",
        onChunk: (partial) => {
          renderRichText(reply, partial);
          log.scrollTop = log.scrollHeight;
        }
      });
      renderRichText(reply, finalReply);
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
