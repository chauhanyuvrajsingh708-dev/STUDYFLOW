// StudyFlow Exam Tools Drawer — 100% Offline JEE / NEET / Boards Cockpit
// Tabs:
//   1. Interactive Periodic Table (ALL 118 elements, search, category filter, tap detail)
//   2. Physical Constants & Formula Values (one-tap copy)
//   3. Unit Converter (Energy, Pressure, Length, Temp, Angle, Mass)
//   4. Scientific Calculator (safe parser — zero eval, DEG/RAD, history)

const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);

// Compact tuple: [Z, symbol, name, mass, categoryCode, period, group]
// Category codes: am=alkali, ae=alkaline, tm=transition, pt=post-trans, ml=metalloid, nm=nonmetal, hl=halogen, ng=noble, la=lanthanide, ac=actinide
const CAT_META = {
  am: { label: "Alkali Metal", color: "#f87171" },
  ae: { label: "Alkaline Earth", color: "#fb923c" },
  tm: { label: "Transition Metal", color: "#fbbf24" },
  pt: { label: "Post-Transition", color: "#a3e635" },
  ml: { label: "Metalloid", color: "#2dd4bf" },
  nm: { label: "Reactive Nonmetal", color: "#34d399" },
  hl: { label: "Halogen", color: "#38bdf8" },
  ng: { label: "Noble Gas", color: "#a78bfa" },
  la: { label: "Lanthanide", color: "#f472b6" },
  ac: { label: "Actinide", color: "#fb7185" }
};

const ELEMENTS = [
  [1,"H","Hydrogen",1.008,"nm",1,1],[2,"He","Helium",4.003,"ng",1,18],
  [3,"Li","Lithium",6.94,"am",2,1],[4,"Be","Beryllium",9.012,"ae",2,2],[5,"B","Boron",10.81,"ml",2,13],[6,"C","Carbon",12.011,"nm",2,14],[7,"N","Nitrogen",14.007,"nm",2,15],[8,"O","Oxygen",15.999,"nm",2,16],[9,"F","Fluorine",18.998,"hl",2,17],[10,"Ne","Neon",20.18,"ng",2,18],
  [11,"Na","Sodium",22.99,"am",3,1],[12,"Mg","Magnesium",24.305,"ae",3,2],[13,"Al","Aluminium",26.982,"pt",3,13],[14,"Si","Silicon",28.085,"ml",3,14],[15,"P","Phosphorus",30.974,"nm",3,15],[16,"S","Sulfur",32.06,"nm",3,16],[17,"Cl","Chlorine",35.45,"hl",3,17],[18,"Ar","Argon",39.948,"ng",3,18],
  [19,"K","Potassium",39.098,"am",4,1],[20,"Ca","Calcium",40.078,"ae",4,2],[21,"Sc","Scandium",44.956,"tm",4,3],[22,"Ti","Titanium",47.867,"tm",4,4],[23,"V","Vanadium",50.942,"tm",4,5],[24,"Cr","Chromium",51.996,"tm",4,6],[25,"Mn","Manganese",54.938,"tm",4,7],[26,"Fe","Iron",55.845,"tm",4,8],[27,"Co","Cobalt",58.933,"tm",4,9],[28,"Ni","Nickel",58.693,"tm",4,10],[29,"Cu","Copper",63.546,"tm",4,11],[30,"Zn","Zinc",65.38,"tm",4,12],[31,"Ga","Gallium",69.723,"pt",4,13],[32,"Ge","Germanium",72.63,"ml",4,14],[33,"As","Arsenic",74.922,"ml",4,15],[34,"Se","Selenium",78.971,"nm",4,16],[35,"Br","Bromine",79.904,"hl",4,17],[36,"Kr","Krypton",83.798,"ng",4,18],
  [37,"Rb","Rubidium",85.468,"am",5,1],[38,"Sr","Strontium",87.62,"ae",5,2],[39,"Y","Yttrium",88.906,"tm",5,3],[40,"Zr","Zirconium",91.224,"tm",5,4],[41,"Nb","Niobium",92.906,"tm",5,5],[42,"Mo","Molybdenum",95.95,"tm",5,6],[43,"Tc","Technetium",98,"tm",5,7],[44,"Ru","Ruthenium",101.07,"tm",5,8],[45,"Rh","Rhodium",102.91,"tm",5,9],[46,"Pd","Palladium",106.42,"tm",5,10],[47,"Ag","Silver",107.87,"tm",5,11],[48,"Cd","Cadmium",112.41,"tm",5,12],[49,"In","Indium",114.82,"pt",5,13],[50,"Sn","Tin",118.71,"pt",5,14],[51,"Sb","Antimony",121.76,"ml",5,15],[52,"Te","Tellurium",127.6,"ml",5,16],[53,"I","Iodine",126.9,"hl",5,17],[54,"Xe","Xenon",131.29,"ng",5,18],
  [55,"Cs","Caesium",132.91,"am",6,1],[56,"Ba","Barium",137.33,"ae",6,2],
  [57,"La","Lanthanum",138.91,"la",8,3],[58,"Ce","Cerium",140.12,"la",8,4],[59,"Pr","Praseodymium",140.91,"la",8,5],[60,"Nd","Neodymium",144.24,"la",8,6],[61,"Pm","Promethium",145,"la",8,7],[62,"Sm","Samarium",150.36,"la",8,8],[63,"Eu","Europium",151.96,"la",8,9],[64,"Gd","Gadolinium",157.25,"la",8,10],[65,"Tb","Terbium",158.93,"la",8,11],[66,"Dy","Dysprosium",162.5,"la",8,12],[67,"Ho","Holmium",164.93,"la",8,13],[68,"Er","Erbium",167.26,"la",8,14],[69,"Tm","Thulium",168.93,"la",8,15],[70,"Yb","Ytterbium",173.05,"la",8,16],[71,"Lu","Lutetium",174.97,"la",8,17],
  [72,"Hf","Hafnium",178.49,"tm",6,4],[73,"Ta","Tantalum",180.95,"tm",6,5],[74,"W","Tungsten",183.84,"tm",6,6],[75,"Re","Rhenium",186.21,"tm",6,7],[76,"Os","Osmium",190.23,"tm",6,8],[77,"Ir","Iridium",192.22,"tm",6,9],[78,"Pt","Platinum",195.08,"tm",6,10],[79,"Au","Gold",196.97,"tm",6,11],[80,"Hg","Mercury",200.59,"tm",6,12],[81,"Tl","Thallium",204.38,"pt",6,13],[82,"Pb","Lead",207.2,"pt",6,14],[83,"Bi","Bismuth",208.98,"pt",6,15],[84,"Po","Polonium",209,"ml",6,16],[85,"At","Astatine",210,"hl",6,17],[86,"Rn","Radon",222,"ng",6,18],
  [87,"Fr","Francium",223,"am",7,1],[88,"Ra","Radium",226,"ae",7,2],
  [89,"Ac","Actinium",227,"ac",9,3],[90,"Th","Thorium",232.04,"ac",9,4],[91,"Pa","Protactinium",231.04,"ac",9,5],[92,"U","Uranium",238.03,"ac",9,6],[93,"Np","Neptunium",237,"ac",9,7],[94,"Pu","Plutonium",244,"ac",9,8],[95,"Am","Americium",243,"ac",9,9],[96,"Cm","Curium",247,"ac",9,10],[97,"Bk","Berkelium",247,"ac",9,11],[98,"Cf","Californium",251,"ac",9,12],[99,"Es","Einsteinium",252,"ac",9,13],[100,"Fm","Fermium",257,"ac",9,14],[101,"Md","Mendelevium",258,"ac",9,15],[102,"No","Nobelium",259,"ac",9,16],[103,"Lr","Lawrencium",266,"ac",9,17],
  [104,"Rf","Rutherfordium",267,"tm",7,4],[105,"Db","Dubnium",268,"tm",7,5],[106,"Sg","Seaborgium",269,"tm",7,6],[107,"Bh","Bohrium",270,"tm",7,7],[108,"Hs","Hassium",277,"tm",7,8],[109,"Mt","Meitnerium",278,"tm",7,9],[110,"Ds","Darmstadtium",281,"tm",7,10],[111,"Rg","Roentgenium",282,"tm",7,11],[112,"Cn","Copernicium",285,"tm",7,12],[113,"Nh","Nihonium",286,"pt",7,13],[114,"Fl","Flerovium",289,"pt",7,14],[115,"Mc","Moscovium",290,"pt",7,15],[116,"Lv","Livermorium",293,"pt",7,16],[117,"Ts","Tennessine",294,"hl",7,17],[118,"Og","Oganesson",294,"ng",7,18]
];

const CONSTANTS = [
  { name: "Speed of light (c)", sym: "c", val: "3.00 × 10⁸ m/s", copy: "3e8" },
  { name: "Planck's constant (h)", sym: "h", val: "6.626 × 10⁻³⁴ J·s", copy: "6.626e-34" },
  { name: "Reduced Planck (ħ)", sym: "ħ", val: "1.055 × 10⁻³⁴ J·s", copy: "1.055e-34" },
  { name: "Elementary charge (e)", sym: "e", val: "1.602 × 10⁻¹⁹ C", copy: "1.602e-19" },
  { name: "Electron mass (mₑ)", sym: "mₑ", val: "9.109 × 10⁻³¹ kg", copy: "9.109e-31" },
  { name: "Proton mass (mₚ)", sym: "mₚ", val: "1.673 × 10⁻²⁷ kg", copy: "1.673e-27" },
  { name: "Avogadro number (Nₐ)", sym: "Nₐ", val: "6.022 × 10²³ mol⁻¹", copy: "6.022e23" },
  { name: "Gas constant (R)", sym: "R", val: "8.314 J/(mol·K) | 0.0821 L·atm", copy: "8.314" },
  { name: "Boltzmann constant (k_B)", sym: "k_B", val: "1.381 × 10⁻²³ J/K", copy: "1.381e-23" },
  { name: "Permittivity (ε₀)", sym: "ε₀", val: "8.854 × 10⁻¹² F/m", copy: "8.854e-12" },
  { name: "Coulomb constant (1/4πε₀)", sym: "k_e", val: "8.988 × 10⁹ N·m²/C²", copy: "9e9" },
  { name: "Permeability (μ₀)", sym: "μ₀", val: "4π × 10⁻⁷ H/m", copy: "1.257e-6" },
  { name: "Gravitational constant (G)", sym: "G", val: "6.674 × 10⁻¹¹ N·m²/kg²", copy: "6.674e-11" },
  { name: "Stefan-Boltzmann (σ)", sym: "σ", val: "5.670 × 10⁻⁸ W/(m²·K⁴)", copy: "5.67e-8" },
  { name: "Faraday constant (F)", sym: "F", val: "96485 C/mol (≈ 96500)", copy: "96485" },
  { name: "Rydberg constant (R∞)", sym: "R∞", val: "1.097 × 10⁷ m⁻¹", copy: "1.097e7" },
  { name: "Bohr radius (a₀)", sym: "a₀", val: "0.529 Å (5.29 × 10⁻¹¹ m)", copy: "5.29e-11" },
  { name: "Photon shortcut (hc)", sym: "hc", val: "12400 eV·Å = 1240 eV·nm", copy: "12400" },
  { name: "Atomic mass energy (1 u)", sym: "u", val: "931.5 MeV/c²", copy: "931.5" },
  { name: "1 kWh in Joules", sym: "kWh", val: "3.6 × 10⁶ J", copy: "3.6e6" }
];

const UNIT_GROUPS = {
  Energy: { base: "J", units: { J: 1, kJ: 1000, eV: 1.602176634e-19, MeV: 1.602176634e-13, cal: 4.184, kcal: 4184, kWh: 3.6e6 } },
  Pressure: { base: "Pa", units: { Pa: 1, kPa: 1000, bar: 1e5, atm: 101325, mmHg: 133.322368, torr: 133.322368 } },
  Length: { base: "m", units: { m: 1, cm: 0.01, mm: 0.001, km: 1000, nm: 1e-9, "Å": 1e-10, pm: 1e-12, fm: 1e-15 } },
  Mass: { base: "kg", units: { kg: 1, g: 0.001, mg: 1e-6, "u (amu)": 1.6605390666e-27 } },
  Angle: { base: "rad", units: { rad: 1, deg: Math.PI / 180 } },
  Temperature: { special: true, units: ["°C", "K", "°F"] }
};

function convertTemp(val, from, to) {
  let c = val;
  if (from === "K") c = val - 273.15;
  else if (from === "°F") c = (val - 32) * (5 / 9);
  if (to === "K") return c + 273.15;
  if (to === "°F") return c * (9 / 5) + 32;
  return c;
}

// Compute simple Bohr shell distribution for element Z (helpful for quick JEE/NEET checks!)
function getShells(z) {
  const caps = [2, 8, 18, 32, 32, 18, 8];
  const out = [];
  let rem = z;
  for (let i = 0; i < caps.length && rem > 0; i++) {
    const take = Math.min(caps[i], rem);
    out.push(take);
    rem -= take;
  }
  return out.join(", ");
}

// Safe Scientific Calculator evaluator (NO eval on raw untrusted text — recursive descent parser!)
function evalMathSafe(expr, isDeg = true) {
  let s = String(expr || "").replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/π/g, `(${Math.PI})`).replace(/\s+/g, "");
  if (!s) return 0;
  let pos = 0;
  const peek = () => s[pos];
  const next = () => s[pos++];

  function parseExpr() {
    let val = parseTerm();
    while (peek() === "+" || peek() === "-") {
      const op = next();
      val = op === "+" ? val + parseTerm() : val - parseTerm();
    }
    return val;
  }
  function parseTerm() {
    let val = parsePow();
    while (peek() === "*" || peek() === "/") {
      const op = next();
      const rhs = parsePow();
      val = op === "*" ? val * rhs : val / rhs;
    }
    return val;
  }
  function parsePow() {
    let base = parseUnary();
    if (peek() === "^") { next(); return Math.pow(base, parsePow()); }
    return base;
  }
  function parseUnary() {
    if (peek() === "+") { next(); return parseUnary(); }
    if (peek() === "-") { next(); return -parseUnary(); }
    return parsePrimary();
  }
  function parsePrimary() {
    if (peek() === "(") {
      next();
      const val = parseExpr();
      if (peek() === ")") next();
      return val;
    }
    const fnMatch = s.slice(pos).match(/^(asin|acos|atan|sin|cos|tan|log|ln|sqrt|exp|abs|e)\b?/i);
    if (fnMatch) {
      const fn = fnMatch[1].toLowerCase();
      if (fn === "e" && s[pos + 1] !== "x") { pos += 1; return Math.E; }
      if (fn !== "e") {
        pos += fn.length;
        const arg = peek() === "(" ? (() => { next(); const v = parseExpr(); if (peek() === ")") next(); return v; })() : parseUnary();
        const rad = isDeg ? (arg * Math.PI) / 180 : arg;
        if (fn === "sin") return Math.sin(rad);
        if (fn === "cos") return Math.cos(rad);
        if (fn === "tan") return Math.tan(rad);
        if (fn === "asin") return isDeg ? (Math.asin(arg) * 180) / Math.PI : Math.asin(arg);
        if (fn === "acos") return isDeg ? (Math.acos(arg) * 180) / Math.PI : Math.acos(arg);
        if (fn === "atan") return isDeg ? (Math.atan(arg) * 180) / Math.PI : Math.atan(arg);
        if (fn === "log") return Math.log10(arg);
        if (fn === "ln") return Math.log(arg);
        if (fn === "sqrt") return Math.sqrt(arg);
        if (fn === "exp") return Math.exp(arg);
        if (fn === "abs") return Math.abs(arg);
      }
    }
    const numMatch = s.slice(pos).match(/^\d+(?:\.\d+)?(?:e[+-]?\d+)?/i);
    if (numMatch) { pos += numMatch[0].length; return Number(numMatch[0]); }
    throw new Error("Invalid syntax");
  }
  const result = parseExpr();
  if (pos < s.length || !Number.isFinite(result)) throw new Error("Invalid expression");
  return result;
}

/* =================================
   MOUNT FLOATING BUTTON & TOOLS MODAL
================================= */
let activeTab = "ptable";
let selectedCat = "all";
let isDeg = true;
let calcHistory = [];

function mountTools() {
  if (document.getElementById("sfToolsFab")) return;

  // Floating sleek button (left bottom, safe from AI bot & Notif bell on right!)
  const fab = el("button", {
    id: "sfToolsFab",
    type: "button",
    className: "sf-tools-fab",
    title: "Exam Tools: Periodic Table, Constants, Converter & Calculator",
    innerHTML: `<span>🧪</span><strong>Tools</strong>`
  });
  document.body.append(fab);

  const modal = el("div", { id: "sfToolsModal", className: "sf-modal", hidden: true });
  modal.innerHTML = `
    <div class="sf-modal-card sf-tools-card">
      <div class="sf-modal-head">
        <div>
          <p class="eyebrow">OFFLINE EXAM COCKPIT</p>
          <h3>🧪 Exam Tools</h3>
        </div>
        <button type="button" class="modal-close-btn" id="tlCloseBtn">×</button>
      </div>

      <div class="sf-row sf-tools-tabs" id="tlTabs">
        <button type="button" class="sound-pill active" data-tl-tab="ptable">⚗ Periodic Table</button>
        <button type="button" class="sound-pill" data-tl-tab="constants">📐 Constants</button>
        <button type="button" class="sound-pill" data-tl-tab="convert">🔁 Converter</button>
        <button type="button" class="sound-pill" data-tl-tab="calc">🧮 Calculator</button>
      </div>

      <!-- TAB 1: PERIODIC TABLE -->
      <div id="tlPanePtable" class="tl-pane">
        <div class="tl-pt-controls">
          <input type="text" id="tlElSearch" placeholder="Search element name, symbol or atomic #...">
          <select id="tlCatSelect" class="cursor-select">
            <option value="all">All Categories</option>
            ${Object.entries(CAT_META).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join("")}
          </select>
        </div>
        <div id="tlElDetail" class="tl-el-detail">Tap any element below to inspect atomic mass, category & shells.</div>
        <div class="tl-pt-scroll"><div id="tlPtGrid" class="tl-pt-grid"></div></div>
      </div>

      <!-- TAB 2: CONSTANTS -->
      <div id="tlPaneConstants" class="tl-pane" hidden>
        <input type="text" id="tlConstSearch" placeholder="Filter constants (e.g. Planck, gas, mass)..." class="tl-search">
        <div id="tlConstList" class="tl-const-list"></div>
      </div>

      <!-- TAB 3: CONVERTER -->
      <div id="tlPaneConvert" class="tl-pane" hidden>
        <div class="sf-row" id="tlConvGroups" style="margin-top:0;margin-bottom:12px">
          ${Object.keys(UNIT_GROUPS).map((g, i) => `<button type="button" class="fc-chip${i === 0 ? " active" : ""}" data-cg="${g}">${g}</button>`).join("")}
        </div>
        <div class="tl-conv-box">
          <div class="edit-form-grid">
            <div class="edit-field">
              <label for="tlConvVal">Value</label>
              <input type="number" id="tlConvVal" value="1" step="any">
            </div>
            <div class="edit-field">
              <label for="tlConvFrom">From</label>
              <select id="tlConvFrom"></select>
            </div>
            <div class="edit-field">
              <label for="tlConvTo">To</label>
              <select id="tlConvTo"></select>
            </div>
          </div>
          <div class="tl-conv-result" id="tlConvResult">= 1</div>
        </div>
      </div>

      <!-- TAB 4: SCIENTIFIC CALCULATOR -->
      <div id="tlPaneCalc" class="tl-pane" hidden>
        <div class="tl-calc-display">
          <div class="tl-calc-top">
            <button type="button" class="fc-chip active" id="tlDegRadBtn">DEG</button>
            <small id="tlCalcHistory" class="sf-muted"></small>
          </div>
          <input type="text" id="tlCalcInput" placeholder="e.g. sin(30) + sqrt(16)" autocomplete="off">
          <div id="tlCalcOut" class="tl-calc-out">0</div>
        </div>
        <div class="tl-calc-grid" id="tlCalcKeys">
          ${["sin(","cos(","tan(","ln(","log(","sqrt(","("," )","^","π","7","8","9","÷","C","4","5","6","×","⌫","1","2","3","−","=","0",".","e","+","abs("]
            .map((k) => `<button type="button" class="tl-key${k === "=" ? " eq" : ""}" data-key="${k.trim()}">${k.trim()}</button>`).join("")}
        </div>
      </div>
    </div>
  `;
  document.body.append(modal);

  fab.onclick = () => { modal.hidden = false; };
  document.getElementById("tlCloseBtn").onclick = () => { modal.hidden = true; };
  modal.addEventListener("click", (e) => { if (e.target === modal) modal.hidden = true; });

  // Tabs
  modal.querySelectorAll("[data-tl-tab]").forEach((b) => {
    b.addEventListener("click", () => {
      activeTab = b.dataset.tlTab;
      modal.querySelectorAll("[data-tl-tab]").forEach((x) => x.classList.toggle("active", x.dataset.tlTab === activeTab));
      document.getElementById("tlPanePtable").hidden = activeTab !== "ptable";
      document.getElementById("tlPaneConstants").hidden = activeTab !== "constants";
      document.getElementById("tlPaneConvert").hidden = activeTab !== "convert";
      document.getElementById("tlPaneCalc").hidden = activeTab !== "calc";
    });
  });

  // Periodic Table rendering
  const renderPtable = () => {
    const q = (document.getElementById("tlElSearch")?.value || "").trim().toLowerCase();
    const grid = document.getElementById("tlPtGrid");
    if (!grid) return;
    grid.replaceChildren(
      ...ELEMENTS.map(([z, sym, name, mass, cat, period, group]) => {
        const hitQ = !q || name.toLowerCase().includes(q) || sym.toLowerCase().includes(q) || String(z) === q;
        const hitC = selectedCat === "all" || cat === selectedCat;
        const cell = el("button", { type: "button", className: `tl-el-cell${hitQ && hitC ? "" : " dim"}` });
        cell.style.gridRow = String(period);
        cell.style.gridColumn = String(group);
        cell.style.setProperty("--el-color", CAT_META[cat]?.color || "#94a3b8");
        cell.innerHTML = `<span class="tl-el-z">${z}</span><strong>${sym}</strong><small>${mass}</small>`;
        cell.onclick = () => {
          const det = document.getElementById("tlElDetail");
          if (det) {
            det.innerHTML = `
              <div class="tl-det-row">
                <div class="tl-det-badge" style="background:${CAT_META[cat].color}"><span>${z}</span><strong>${sym}</strong></div>
                <div class="tl-det-info">
                  <strong>${name} <span class="tl-det-cat">${CAT_META[cat].label}</span></strong>
                  <small>Atomic Mass: <b>${mass} u</b> · Period ${period <= 7 ? period : period === 8 ? 6 : 7} · Shells: <b>${getShells(z)}</b></small>
                </div>
              </div>
            `;
          }
        };
        return cell;
      })
    );
  };
  document.getElementById("tlElSearch")?.addEventListener("input", renderPtable);
  document.getElementById("tlCatSelect")?.addEventListener("change", (e) => { selectedCat = e.target.value; renderPtable(); });
  renderPtable();

  // Constants
  const renderConsts = () => {
    const q = (document.getElementById("tlConstSearch")?.value || "").trim().toLowerCase();
    const list = document.getElementById("tlConstList");
    if (!list) return;
    list.replaceChildren(
      ...CONSTANTS.filter((c) => !q || c.name.toLowerCase().includes(q) || c.sym.toLowerCase().includes(q)).map((c) => {
        const row = el("div", { className: "tl-const-row" });
        const info = el("div");
        info.append(el("strong", { textContent: c.name }), el("small", { textContent: c.val }));
        const copyBtn = el("button", { type: "button", className: "sound-pill-mini", textContent: "Copy" });
        copyBtn.onclick = () => {
          navigator.clipboard?.writeText(c.copy).then(() => window.sfToast?.(`Copied ${c.sym} = ${c.copy}`, "success"));
        };
        row.append(info, copyBtn);
        return row;
      })
    );
  };
  document.getElementById("tlConstSearch")?.addEventListener("input", renderConsts);
  renderConsts();

  // Unit Converter
  let convGroup = "Energy";
  const syncConvDropdowns = () => {
    const g = UNIT_GROUPS[convGroup];
    const keys = g.special ? g.units : Object.keys(g.units);
    const fSel = document.getElementById("tlConvFrom");
    const tSel = document.getElementById("tlConvTo");
    fSel.replaceChildren(...keys.map((k) => new Option(k, k)));
    tSel.replaceChildren(...keys.map((k) => new Option(k, k)));
    if (keys[1]) tSel.value = keys[1];
    runConv();
  };
  const runConv = () => {
    const val = Number(document.getElementById("tlConvVal")?.value || 0);
    const from = document.getElementById("tlConvFrom")?.value;
    const to = document.getElementById("tlConvTo")?.value;
    const g = UNIT_GROUPS[convGroup];
    let out = val;
    if (g.special) out = convertTemp(val, from, to);
    else out = (val * g.units[from]) / g.units[to];
    const fmt = Math.abs(out) !== 0 && (Math.abs(out) < 1e-3 || Math.abs(out) >= 1e6) ? out.toExponential(4) : Number(out.toPrecision(6));
    document.getElementById("tlConvResult").textContent = `= ${fmt} ${to}`;
  };
  modal.querySelectorAll("[data-cg]").forEach((b) => {
    b.addEventListener("click", () => {
      convGroup = b.dataset.cg;
      modal.querySelectorAll("[data-cg]").forEach((x) => x.classList.toggle("active", x.dataset.cg === convGroup));
      syncConvDropdowns();
    });
  });
  ["tlConvVal", "tlConvFrom", "tlConvTo"].forEach((id) => document.getElementById(id)?.addEventListener("input", runConv));
  syncConvDropdowns();

  // Scientific Calculator
  const calcInp = document.getElementById("tlCalcInput");
  const calcOut = document.getElementById("tlCalcOut");
  const evalNow = () => {
    const txt = (calcInp?.value || "").trim();
    if (!txt) { calcOut.textContent = "0"; return; }
    try {
      const r = evalMathSafe(txt, isDeg);
      const fmt = Math.abs(r) !== 0 && (Math.abs(r) < 1e-5 || Math.abs(r) >= 1e9) ? r.toExponential(5) : Number(r.toPrecision(8));
      calcOut.textContent = String(fmt);
      calcHistory.unshift(`${txt} = ${fmt}`);
      calcHistory = calcHistory.slice(0, 3);
      document.getElementById("tlCalcHistory").textContent = calcHistory[0] || "";
    } catch {
      calcOut.textContent = "Error";
    }
  };
  document.getElementById("tlDegRadBtn")?.addEventListener("click", (e) => {
    isDeg = !isDeg;
    e.currentTarget.textContent = isDeg ? "DEG" : "RAD";
    evalNow();
  });
  calcInp?.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); evalNow(); } });
  modal.querySelectorAll("[data-key]").forEach((b) => {
    b.addEventListener("click", () => {
      const k = b.dataset.key;
      if (k === "C") { calcInp.value = ""; calcOut.textContent = "0"; return; }
      if (k === "⌫") { calcInp.value = calcInp.value.slice(0, -1); return; }
      if (k === "=") { evalNow(); return; }
      calcInp.value += k;
      calcInp.focus();
    });
  });

  // Expose quick launcher
  window.sfTools = {
    open: (tab = "ptable") => {
      modal.hidden = false;
      modal.querySelector(`[data-tl-tab="${tab}"]`)?.click();
    }
  };
}

mountTools();
