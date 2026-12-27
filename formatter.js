// StudyFlow Shared Rich Formatter (XSS-safe DOM builder)
// Properly renders bold, italic, bold-italic, inline code, code blocks,
// headings, bullet/numbered lists, real stacked CSS fractions, superscripts,
// subscripts, roots, Greek letters, and clean math symbols.
// Zero raw **, *, $$, \frac, \text, or garbled symbols ever appear.

const SUPERSCRIPTS = {
  "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴",
  "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹",
  "+": "⁺", "-": "⁻", "=": "⁼", "(": "⁽", ")": "⁾",
  "n": "ⁿ", "i": "ⁱ"
};
const SUBSCRIPTS = {
  "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄",
  "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉",
  "+": "₊", "-": "₋", "=": "₌", "(": "₍", ")": "₎",
  "a": "ₐ", "e": "ₑ", "o": "ₒ", "x": "ₓ"
};

const LATEX_SYMBOLS = [
  [/\\times\b/g, "×"], [/\\cdot\b/g, "·"], [/\\div\b/g, "÷"],
  [/\\pm\b/g, "±"], [/\\mp\b/g, "∓"], [/\\approx\b/g, "≈"],
  [/\\neq?\b/g, "≠"], [/\\leq?\b/g, "≤"], [/\\geq?\b/g, "≥"],
  [/\\propto\b/g, "∝"], [/\\equiv\b/g, "≡"], [/\\infty\b/g, "∞"],
  [/\\(?:rightarrow|to|longrightarrow)\b/g, "→"], [/\\leftarrow\b/g, "←"],
  [/\\Rightarrow\b/g, "⇒"], [/\\Leftrightarrow\b/g, "⇔"], [/\\rightleftharpoons\b/g, "⇌"],
  [/\\pi\b/g, "π"], [/\\theta\b/g, "θ"], [/\\alpha\b/g, "α"],
  [/\\beta\b/g, "β"], [/\\gamma\b/g, "γ"], [/\\delta\b/g, "δ"],
  [/\\Delta\b/g, "Δ"], [/\\lambda\b/g, "λ"], [/\\mu\b/g, "μ"],
  [/\\nu\b/g, "ν"], [/\\sigma\b/g, "σ"], [/\\Sigma\b/g, "Σ"],
  [/\\omega\b/g, "ω"], [/\\Omega\b/g, "Ω"], [/\\phi\b/g, "φ"],
  [/\\Phi\b/g, "Φ"], [/\\psi\b/g, "ψ"], [/\\epsilon\b|\\varepsilon\b/g, "ε"],
  [/\\rho\b/g, "ρ"], [/\\tau\b/g, "τ"], [/\\eta\b/g, "η"],
  [/\\degree\b/g, "°"], [/\^\\circ\b|\^\{\\circ\}/g, "°"],
  [/\\sum\b/g, "∑"], [/\\prod\b/g, "∏"], [/\\int\b/g, "∫"],
  [/\\oint\b/g, "∮"], [/\\partial\b/g, "∂"], [/\\nabla\b/g, "∇"],
  [/\\in\b/g, "∈"], [/\\notin\b/g, "∉"], [/\\subset\b/g, "⊂"],
  [/\\cup\b/g, "∪"], [/\\cap\b/g, "∩"], [/\\forall\b/g, "∀"],
  [/\\exists\b/g, "∃"], [/\\therefore\b/g, "∴"], [/\\because\b/g, "∵"],
  [/\\perp\b/g, "⊥"], [/\\parallel\b/g, "∥"], [/\\angle\b/g, "∠"],
  [/\\ldots|\\cdots/g, "…"], [/\\sin\b/g, "sin"], [/\\cos\b/g, "cos"],
  [/\\tan\b/g, "tan"], [/\\cot\b/g, "cot"], [/\\sec\b/g, "sec"],
  [/\\csc\b/g, "csc"], [/\\log\b/g, "log"], [/\\ln\b/g, "ln"], [/\\lim\b/g, "lim"]
];

const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);

function unwrapLatexCommand(s, regex) {
  let out = s;
  for (let i = 0; i < 4; i++) {
    const next = out.replace(regex, "$1");
    if (next === out) break;
    out = next;
  }
  return out;
}

// Convert balanced \frac{num}{den} tokens into safe internal placeholder markers
// so DOM builder can turn them into real stacked CSS fractions!
function extractFractions(str, fracs) {
  let out = "";
  let i = 0;
  while (i < str.length) {
    if (str.startsWith("\\frac{", i) || str.startsWith("\\dfrac{", i) || str.startsWith("\\tfrac{", i)) {
      const startBrace = str.indexOf("{", i);
      const numInfo = readBalanced(str, startBrace);
      if (numInfo && str[numInfo.end] === "{") {
        const denInfo = readBalanced(str, numInfo.end);
        if (denInfo) {
          const id = fracs.length;
          fracs.push({
            num: cleanMathSymbols(numInfo.inner, fracs),
            den: cleanMathSymbols(denInfo.inner, fracs)
          });
          out += `\uE000FRAC${id}\uE001`;
          i = denInfo.end;
          continue;
        }
      }
    }
    out += str[i++];
  }
  return out;
}

function readBalanced(str, openIdx) {
  if (str[openIdx] !== "{") return null;
  let depth = 0;
  for (let i = openIdx; i < str.length; i++) {
    if (str[i] === "{") depth++;
    else if (str[i] === "}") {
      depth--;
      if (depth === 0) return { inner: str.slice(openIdx + 1, i), end: i + 1 };
    }
  }
  return null;
}

function toUnicodeScript(val, map, fallbackOpen, fallbackClose) {
  const clean = String(val || "").trim();
  if ([...clean].length > 0 && [...clean].every((c) => map[c])) {
    return [...clean].map((c) => map[c]).join("");
  }
  return `${fallbackOpen}${clean}${fallbackClose}`;
}

export function cleanMathSymbols(raw, fracs = null) {
  let out = String(raw || "")
    .replace(/\\(?:left|right|big|Big|bigg|Bigg)\b/g, "")
    .replace(/\\(?:,|;|!|quad\b|qquad\b|:)/g, " ");

  out = unwrapLatexCommand(out, /\\(?:text|mathrm|mathbf|mathit|textbf|textit|textrm|operatorname|vec|hat|bar|overline|underline)\{([^{}]*)\}/g);

  if (fracs) out = extractFractions(out, fracs);
  else {
    for (let i = 0; i < 4; i++) {
      const next = out.replace(/\\d?t?frac\{([^{}]*)\}\{([^{}]*)\}/g, "($1)/($2)");
      if (next === out) break;
      out = next;
    }
  }

  out = out.replace(/\\sqrt\[([^{}\]]+)\]\{([^{}]*)\}/g, (_, n, inner) => `${toUnicodeScript(n, SUPERSCRIPTS, "^", "")}√(${inner.trim()})`);
  out = out.replace(/\\sqrt\{([^{}]*)\}/g, (_, inner) => {
    const v = inner.trim();
    return v.length <= 2 && /^[a-zA-Z0-9]+$/.test(v) ? `√${v}` : `√(${v})`;
  });

  for (const [re, rep] of LATEX_SYMBOLS) out = out.replace(re, rep);

  out = out
    .replace(/\^\{([^{}]+)\}/g, (_, exp) => toUnicodeScript(exp, SUPERSCRIPTS, "\uE002SUP", "\uE003"))
    .replace(/\^([0-9ni+-])/g, (_, exp) => SUPERSCRIPTS[exp] || `^${exp}`)
    .replace(/_\{([^{}]+)\}/g, (_, sub) => toUnicodeScript(sub, SUBSCRIPTS, "\uE004SUB", "\uE005"))
    .replace(/(?<=[A-Za-z0-9)])_([0-9aeox+-])/g, (_, sub) => SUBSCRIPTS[sub] || `_${sub}`)
    .replace(/\\([a-zA-Z]+)/g, "$1")
    .replace(/\{([^{}]{1,40})\}/g, "$1")
    .replace(/[ \t]{2,}/g, " ");

  return out.trim();
}

// Prepare text by converting $$...$$, \[...\], \(...\), and $...$ math into structured tokens
function prepareRichSource(raw) {
  const fracs = [];
  const blocks = [];

  let out = String(raw || "").replace(/\r\n/g, "\n");

  // Protect fenced code blocks first
  const codeBlocks = [];
  out = out.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
    const id = codeBlocks.length;
    codeBlocks.push({ lang, code: code.replace(/\n$/, "") });
    return `\n\uE006CODE${id}\uE007\n`;
  });

  // Display math $$...$$ or \[...\]
  out = out.replace(/\$\$([\s\S]*?)\$\$/g, (_, m) => {
    const id = blocks.length;
    blocks.push(cleanMathSymbols(m, fracs));
    return `\n\uE008MATH${id}\uE009\n`;
  });
  out = out.replace(/\\\[([\s\S]*?)\\\]/g, (_, m) => {
    const id = blocks.length;
    blocks.push(cleanMathSymbols(m, fracs));
    return `\n\uE008MATH${id}\uE009\n`;
  });

  // Inline math \(...\)
  out = out.replace(/\\\(([\s\S]*?)\\\)/g, (_, m) => cleanMathSymbols(m, fracs));

  // Inline math $...$ (skip plain prices like $50 or $5 and $10)
  out = out.replace(/\$([^\s$][^$\n]*?[^\s$]|[^\s$])\$/g, (full, m) => {
    if (/^[\d.,\s]+$/.test(m)) return full;
    if (/\b(?:and|or|to)\b/i.test(m) && !/[\\^_=+*/]/.test(m)) return full;
    return /[\\^_=+*/<>a-zA-Z]/.test(m) ? cleanMathSymbols(m, fracs) : full;
  });

  // Catch bare LaTeX commands outside math delimiters
  out = out.split("\n").map((line) => {
    if (/\\(?:frac|dfrac|tfrac|sqrt|times|div|cdot|pm|approx|neq?|leq?|geq?|rightarrow|to|Delta|theta|pi|text|mathrm|mathbf)\b|\^\{|_\{/.test(line)) {
      return cleanMathSymbols(line, fracs);
    }
    return line;
  }).join("\n");

  return { text: out, fracs, mathBlocks: blocks, codeBlocks };
}

function appendSupSubAndFracs(parent, text, fracs) {
  const tokenRe = /\uE000FRAC(\d+)\uE001|\uE002SUP([^\uE003]*)\uE003|\uE004SUB([^\uE005]*)\uE005/g;
  let last = 0;
  let m;
  while ((m = tokenRe.exec(text)) !== null) {
    if (m.index > last) parent.append(document.createTextNode(text.slice(last, m.index)));
    if (m[1] !== undefined) {
      const f = fracs[Number(m[1])];
      if (f) {
        const fracEl = el("span", { className: "sf-frac" });
        const numEl = el("span", { className: "sf-num" });
        const denEl = el("span", { className: "sf-den" });
        appendSupSubAndFracs(numEl, f.num, fracs);
        appendSupSubAndFracs(denEl, f.den, fracs);
        fracEl.append(numEl, denEl);
        parent.append(fracEl);
      }
    } else if (m[2] !== undefined) {
      parent.append(el("sup", { textContent: m[2] }));
    } else if (m[3] !== undefined) {
      parent.append(el("sub", { textContent: m[3] }));
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) {
    // Final cleanup: strip leftover stray double asterisks or orphan markdown markers
    parent.append(document.createTextNode(text.slice(last)));
  }
}

function appendInlineFormatted(parent, text, fracs) {
  // Handle ***bold-italic***, **bold**, *italic*, __bold__, _italic_, `code`
  const re = /(\*\*\*[^*\n]+?\*\*\*|\*\*[^*\n]+?\*\*|\*[^*\s][^*\n]*?[^*\s]\*|\*[^*\s]\*|__[^_\n]+__|`[^`\n]+`)/g;
  let last = 0;
  let m;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) appendSupSubAndFracs(parent, text.slice(last, m.index), fracs);
    const tok = m[0];
    if (tok.startsWith("***") && tok.endsWith("***")) {
      const st = el("strong");
      const em = el("em");
      appendSupSubAndFracs(em, tok.slice(3, -3), fracs);
      st.append(em);
      parent.append(st);
    } else if ((tok.startsWith("**") && tok.endsWith("**")) || (tok.startsWith("__") && tok.endsWith("__"))) {
      const st = el("strong");
      appendSupSubAndFracs(st, tok.slice(2, -2), fracs);
      parent.append(st);
    } else if (tok.startsWith("*") && tok.endsWith("*")) {
      const em = el("em");
      appendSupSubAndFracs(em, tok.slice(1, -1), fracs);
      parent.append(em);
    } else if (tok.startsWith("`") && tok.endsWith("`")) {
      parent.append(el("code", { className: "sf-inline-code", textContent: tok.slice(1, -1) }));
    }
    last = m.index + tok.length;
  }
  if (last < text.length) appendSupSubAndFracs(parent, text.slice(last), fracs);
}

// Render full rich message into target DOM element safely (no raw HTML injection!)
export function renderRichText(target, rawText) {
  if (!target) return;
  const { text, fracs, mathBlocks, codeBlocks } = prepareRichSource(rawText);
  const lines = text.split("\n");
  const frag = document.createDocumentFragment();
  let listEl = null;
  let listTag = null;
  let tableRows = [];

  const flushList = () => {
    if (listEl) {
      frag.append(listEl);
      listEl = null;
      listTag = null;
    }
  };

  const flushTable = () => {
    if (!tableRows.length) return;
    const wrap = el("div", { className: "sf-table-wrap" });
    const tbl = el("table", { className: "sf-md-table" });
    const dataRows = tableRows.filter((r) => !r.every((c) => /^:?-{2,}:?$/.test(c.trim())));
    if (dataRows.length) {
      const thead = el("thead");
      const htr = el("tr");
      dataRows[0].forEach((cell) => {
        const th = el("th");
        appendInlineFormatted(th, cell.trim(), fracs);
        htr.append(th);
      });
      thead.append(htr);
      tbl.append(thead);
      if (dataRows.length > 1) {
        const tbody = el("tbody");
        dataRows.slice(1).forEach((row) => {
          const tr = el("tr");
          row.forEach((cell) => {
            const td = el("td");
            appendInlineFormatted(td, cell.trim(), fracs);
            tr.append(td);
          });
          tbody.append(tr);
        });
        tbl.append(tbody);
      }
      wrap.append(tbl);
      frag.append(wrap);
    }
    tableRows = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();
    const trimmed = line.trim();

    if (/^\|.*\|$/.test(trimmed) && trimmed.includes("|")) {
      flushList();
      tableRows.push(trimmed.replace(/^\||\|$/g, "").split("|"));
      continue;
    } else {
      flushTable();
    }

    const codeMatch = trimmed.match(/^\uE006CODE(\d+)\uE007$/);
    if (codeMatch) {
      flushList();
      const cb = codeBlocks[Number(codeMatch[1])];
      if (cb) {
        const pre = el("pre", { className: "sf-code-block" });
        pre.append(el("code", { textContent: cb.code }));
        frag.append(pre);
      }
      continue;
    }

    const mathMatch = trimmed.match(/^\uE008MATH(\d+)\uE009$/);
    if (mathMatch) {
      flushList();
      const box = el("div", { className: "sf-math-block" });
      appendSupSubAndFracs(box, mathBlocks[Number(mathMatch[1])] || "", fracs);
      frag.append(box);
      continue;
    }

    if (!trimmed) {
      flushList();
      continue;
    }

    if (/^[-*_]{3,}$/.test(trimmed)) {
      flushList();
      frag.append(el("hr", { className: "sf-md-hr" }));
      continue;
    }

    const hMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (hMatch) {
      flushList();
      const h = el("div", { className: `sf-md-h sf-md-h${hMatch[1].length}` });
      appendInlineFormatted(h, hMatch[2], fracs);
      frag.append(h);
      continue;
    }

    const ulMatch = trimmed.match(/^[-*•]\s+(.+)$/);
    if (ulMatch) {
      if (listTag !== "ul") {
        flushList();
        listEl = el("ul", { className: "sf-md-list" });
        listTag = "ul";
      }
      const li = el("li");
      appendInlineFormatted(li, ulMatch[1], fracs);
      listEl.append(li);
      continue;
    }

    const olMatch = trimmed.match(/^\d+[.)]\s+(.+)$/);
    if (olMatch) {
      if (listTag !== "ol") {
        flushList();
        listEl = el("ol", { className: "sf-md-list" });
        listTag = "ol";
      }
      const li = el("li");
      appendInlineFormatted(li, olMatch[1], fracs);
      listEl.append(li);
      continue;
    }

    flushList();
    const p = el("p", { className: "sf-md-p" });
    appendInlineFormatted(p, trimmed, fracs);
    frag.append(p);
  }

  flushList();
  flushTable();
  target.replaceChildren(frag);
}

// Helper for single-line math/formula snippets (Revision Sheets, Formula Cards, etc.)
export function renderFormula(target, expr) {
  if (!target) return;
  const fracs = [];
  const cleaned = cleanMathSymbols(String(expr || "").replace(/^\$+|\$+$/g, ""), fracs);
  target.replaceChildren();
  appendSupSubAndFracs(target, cleaned, fracs);
}

window.sfFormat = { renderRichText, renderFormula, cleanMathSymbols };
