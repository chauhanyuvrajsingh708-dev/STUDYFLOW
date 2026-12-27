// StudyFlow Quick Revision Sheets & Formula Sheets (Physics, Chemistry, Maths, Biology/NEET, English)
// Uses formatter.js to render crisp stacked fractions, superscripts, bold/italic & tables.

export const FORMULA_SHEETS = [
  {
    id: "phy-mechanics",
    subject: "Physics",
    title: "Mechanics, Gravitation & Rotation",
    tag: "Class 11 • JEE / NEET",
    items: [
      { label: "Equations of Motion", expr: "$$v = u + at, \\quad s = ut + \\frac{1}{2}at^2, \\quad v^2 - u^2 = 2as$$" },
      { label: "Projectile Range & Height", expr: "$$R = \\frac{u^2 \\sin 2\\theta}{g}, \\quad H = \\frac{u^2 \\sin^2 \\theta}{2g}, \\quad T = \\frac{2u \\sin \\theta}{g}$$" },
      { label: "Circular & Centripetal", expr: "$$a_c = \\frac{v^2}{r} = \\omega^2 r, \\quad v_{max,\\,bank} = \\sqrt{rg \\frac{\\mu + \\tan\\theta}{1 - \\mu \\tan\\theta}}$$" },
      { label: "Work-Energy & Power", expr: "$$W_{net} = \\Delta K = \\frac{1}{2}m(v^2 - u^2), \\quad P = \\vec{F} \\cdot \\vec{v}$$" },
      { label: "Elastic Collision (1D)", expr: "$$v_1 = \\frac{(m_1 - m_2)u_1 + 2m_2 u_2}{m_1 + m_2}, \\quad e = \\frac{v_2 - v_1}{u_1 - u_2}$$" },
      { label: "Rotational Analogs", expr: "$$\\tau = I\\alpha, \\quad L = I\\omega, \\quad K_{roll} = \\frac{1}{2}mv^2\\left(1 + \\frac{k^2}{R^2}\\right)$$" },
      { label: "Moment of Inertia (Key)", expr: "Ring: $MR^2$ · Disc: $\\frac{1}{2}MR^2$ · Solid Sphere: $\\frac{2}{5}MR^2$ · Hollow Sphere: $\\frac{2}{3}MR^2$ · Rod (mid): $\\frac{1}{12}ML^2$" },
      { label: "Gravitation & Orbits", expr: "$$g' = g\\left(1 - \\frac{2h}{R}\\right), \\quad v_o = \\sqrt{\\frac{GM}{r}}, \\quad v_e = \\sqrt{2}\\,v_o = \\sqrt{\\frac{2GM}{R}}$$" },
      { label: "Kepler's 3rd Law", expr: "$$T^2 \\propto r^3 \\quad (T^2 = \\frac{4\\pi^2}{GM}r^3)$$" }
    ]
  },
  {
    id: "phy-thermo-waves",
    subject: "Physics",
    title: "Fluids, Thermodynamics, SHM & Waves",
    tag: "Class 11 • JEE / NEET",
    items: [
      { label: "Bernoulli & Pressure", expr: "$$P + \\frac{1}{2}\\rho v^2 + \\rho gh = \\text{const}, \\quad P_{excess,\\,bubble} = \\frac{4T}{R}$$" },
      { label: "Stokes & Poiseuille", expr: "$$F = 6\\pi\\eta r v, \\quad v_T = \\frac{2r^2(\\rho - \\sigma)g}{9\\eta}$$" },
      { label: "1st Law & Ideal Gas", expr: "$$\\Delta Q = \\Delta U + \\Delta W, \\quad PV = nRT, \\quad C_p - C_v = R$$" },
      { label: "Adiabatic & Carnot", expr: "$$PV^\\gamma = \\text{const}, \\quad W = \\frac{nR(T_1 - T_2)}{\\gamma - 1}, \\quad \\eta = 1 - \\frac{T_C}{T_H}$$" },
      { label: "KTG Speeds", expr: "$$v_{rms} = \\sqrt{\\frac{3RT}{M}}, \\quad v_{avg} = \\sqrt{\\frac{8RT}{\\pi M}}, \\quad v_{mp} = \\sqrt{\\frac{2RT}{M}}$$" },
      { label: "SHM Time Period", expr: "Spring: $T = 2\\pi\\sqrt{\\frac{m}{k}}$ · Pendulum: $T = 2\\pi\\sqrt{\\frac{l}{g}}$" },
      { label: "Waves & Organ Pipes", expr: "$$v = \\sqrt{\\frac{T}{\\mu}}, \\quad f_{closed} = \\frac{(2n-1)v}{4L}, \\quad f_{open} = \\frac{nv}{2L}$$" },
      { label: "Doppler Effect", expr: "$$f' = f \\frac{v \\pm v_o}{v \\mp v_s}$$" }
    ]
  },
  {
    id: "phy-em-optics",
    subject: "Physics",
    title: "Electrostatics, Current, Magnetism & AC",
    tag: "Class 12 • Boards / JEE / NEET",
    items: [
      { label: "Coulomb, Field & Dipole", expr: "$$F = \\frac{kq_1q_2}{r^2}, \\quad E_{axial} = \\frac{2kp}{r^3}, \\quad E_{eq} = \\frac{kp}{r^3}$$" },
      { label: "Gauss Law & Capacitance", expr: "$$\\Phi = \\frac{q_{in}}{\\varepsilon_0}, \\quad C = \\frac{K\\varepsilon_0 A}{d}, \\quad U = \\frac{1}{2}CV^2 = \\frac{Q^2}{2C}$$" },
      { label: "Current & Drift", expr: "$$I = n e A v_d, \\quad R = \\frac{\\rho l}{A}, \\quad V = E - Ir, \\quad P = \\frac{V^2}{R} = I^2 R$$" },
      { label: "Magnetism Core", expr: "$$r = \\frac{mv}{qB}, \\quad B_{wire} = \\frac{\\mu_0 I}{2\\pi r}, \\quad B_{solenoid} = \\mu_0 n I, \\quad B_{center\\,loop} = \\frac{\\mu_0 I}{2R}$$" },
      { label: "EMI & Inductance", expr: "$$\\varepsilon = -N\\frac{d\\Phi}{dt}, \\quad \\varepsilon_{motional} = Blv, \\quad U = \\frac{1}{2}LI^2$$" },
      { label: "AC LCR Circuit", expr: "$$Z = \\sqrt{R^2 + (X_L - X_C)^2}, \\quad \\omega_0 = \\frac{1}{\\sqrt{LC}}, \\quad \\cos\\phi = \\frac{R}{Z}$$" },
      { label: "Optics & YDSE", expr: "$$\\frac{1}{f} = \\left(\\frac{n_2}{n_1} - 1\\right)\\left(\\frac{1}{R_1} - \\frac{1}{R_2}\\right), \\quad \\beta = \\frac{\\lambda D}{d}$$" },
      { label: "Modern Physics", expr: "$$h\\nu = \\phi_0 + K_{max}, \\quad \\lambda = \\frac{h}{p}, \\quad E_n = -\\frac{13.6 Z^2}{n^2}\\text{ eV}, \\quad N = N_0 e^{-\\lambda t}$$" }
    ]
  },
  {
    id: "chem-physical",
    subject: "Chemistry",
    title: "Physical Chemistry Master Sheet",
    tag: "Class 11–12 • Boards / JEE / NEET",
    items: [
      { label: "Mole & Molarity", expr: "$$n = \\frac{w}{M} = \\frac{N}{N_A} = \\frac{V_{STP}}{22.4\\text{ L}}, \\quad M_1 V_1 = M_2 V_2$$" },
      { label: "Atomic Structure (Bohr)", expr: "$$r_n = 0.529\\frac{n^2}{Z}\\text{ Å}, \\quad v_n = 2.18\\times10^6 \\frac{Z}{n}\\text{ m/s}, \\quad \\frac{1}{\\lambda} = RZ^2\\left(\\frac{1}{n_1^2} - \\frac{1}{n_2^2}\\right)$$" },
      { label: "Thermodynamics", expr: "$$\\Delta G = \\Delta H - T\\Delta S, \\quad \\Delta G^\\circ = -RT\\ln K, \\quad \\Delta H = \\Delta U + \\Delta n_g RT$$" },
      { label: "Equilibrium & Buffers", expr: "$$K_p = K_c(RT)^{\\Delta n_g}, \\quad \\text{pH} = \\text{p}K_a + \\log\\frac{[\\text{Salt}]}{[\\text{Acid}]}$$" },
      { label: "Colligative Properties", expr: "$$\\Delta T_b = i K_b m, \\quad \\Delta T_f = i K_f m, \\quad \\pi = iCRT$$" },
      { label: "Electrochemistry (298 K)", expr: "$$E_{cell} = E^\\circ_{cell} - \\frac{0.0591}{n}\\log Q, \\quad \\Delta G^\\circ = -nFE^\\circ$$" },
      { label: "Chemical Kinetics", expr: "0th order: $t_{1/2} = \\frac{[A]_0}{2k}$ · 1st order: $k = \\frac{2.303}{t}\\log\\frac{[A]_0}{[A]},\\; t_{1/2} = \\frac{0.693}{k}$" },
      { label: "Arrhenius Equation", expr: "$$\\log\\frac{k_2}{k_1} = \\frac{E_a}{2.303 R}\\left(\\frac{1}{T_1} - \\frac{1}{T_2}\\right)$$" }
    ]
  },
  {
    id: "chem-organic-inorganic",
    subject: "Chemistry",
    title: "Organic Named Reactions & Inorganic Trends",
    tag: "Class 11–12 • JEE / NEET",
    items: [
      { label: "Acidity Order (GOC)", expr: "Sulfonic acid > Carboxylic > Phenol > Water > Alcohol > Alkyne > NH₃ (EWG increases acidity!)" },
      { label: "Basicity (Amines in H₂O)", expr: "Methyl: $2^\\circ > 1^\\circ > 3^\\circ > NH_3$ · Ethyl: $2^\\circ > 3^\\circ > 1^\\circ > NH_3$" },
      { label: "Aldol vs Cannizzaro", expr: "**Aldol**: has α-H → β-hydroxy carbonyl. **Cannizzaro**: NO α-H → alcohol + carboxylic salt." },
      { label: "Sandmeyer vs Reimer-Tiemann", expr: "**Sandmeyer**: $ArN_2^+Cl^- + CuCl/HCl \\rightarrow ArCl$. **Reimer-Tiemann**: Phenol + CHCl₃/NaOH → salicylaldehyde." },
      { label: "Tollens' vs Iodoform", expr: "**Tollens'**: silver mirror (all aldehydes). **Iodoform**: yellow CHI₃ for $CH_3CO-$ or $CH_3CH(OH)-$." },
      { label: "SN1 vs SN2 Quick Check", expr: "**SN1**: carbocation, $3^\\circ > 2^\\circ > 1^\\circ$, racemic, polar protic. **SN2**: 1 step, $1^\\circ > 2^\\circ > 3^\\circ$, inversion, polar aprotic." },
      { label: "Periodic Trends (L → R)", expr: "Atomic size ↓ · IE ↑ · EN ↑ · Metallic character ↓ · Exceptions: **IE(N) > IE(O)**, **IE(Be) > IE(B)**, **EA(Cl) > EA(F)**." },
      { label: "Magnetic Moment & CFT", expr: "$$\\mu = \\sqrt{n(n+2)}\\text{ BM}, \\quad \\Delta_t = \\frac{4}{9}\\Delta_o$$" }
    ]
  },
  {
    id: "maths-calculus-algebra",
    subject: "Mathematics",
    title: "Calculus, Algebra & Coordinate Geometry",
    tag: "Class 11–12 • Boards / JEE",
    items: [
      { label: "Quadratic & Roots", expr: "$$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}, \\quad \\alpha + \\beta = -\\frac{b}{a}, \\quad \\alpha\\beta = \\frac{c}{a}$$" },
      { label: "AP & GP Sums", expr: "$$S_{AP} = \\frac{n}{2}[2a + (n-1)d], \\quad S_{GP,\\infty} = \\frac{a}{1-r}\\;(|r|<1)$$" },
      { label: "Binomial General Term", expr: "$$T_{r+1} = {}^nC_r\\,x^{n-r}y^r$$" },
      { label: "Limits Shortcuts", expr: "$$\\lim_{x\\to 0}\\frac{\\sin x}{x} = 1, \\quad \\lim_{x\\to 0}\\frac{e^x - 1}{x} = 1, \\quad \\lim_{x\\to 0}\\frac{\\ln(1+x)}{x} = 1$$" },
      { label: "Key Integrals", expr: "$$\\int\\frac{dx}{x^2 + a^2} = \\frac{1}{a}\\tan^{-1}\\frac{x}{a} + C, \\quad \\int e^x[f(x)+f'(x)]dx = e^x f(x) + C$$" },
      { label: "King's Rule (Definite)", expr: "$$\\int_a^b f(x)\\,dx = \\int_a^b f(a + b - x)\\,dx$$" },
      { label: "Linear Diff. Eq. (1st)", expr: "$$\\frac{dy}{dx} + Py = Q \\implies \\text{IF} = e^{\\int P\\,dx},\\quad y(\\text{IF}) = \\int Q(\\text{IF})\\,dx + C$$" },
      { label: "Conics Eccentricity", expr: "Circle: $e = 0$ · Ellipse: $0 < e < 1$ · Parabola: $e = 1$ · Hyperbola: $e > 1$" },
      { label: "Vectors & 3D Distance", expr: "$$d_{skew} = \\left|\\frac{(\\vec{a}_2 - \\vec{a}_1)\\cdot(\\vec{b}_1 \\times \\vec{b}_2)}{|\\vec{b}_1 \\times \\vec{b}_2|}\\right|$$" },
      { label: "Bayes' Theorem", expr: "$$P(E_i|A) = \\frac{P(E_i)P(A|E_i)}{\\sum P(E_k)P(A|E_k)}$$" }
    ]
  },
  {
    id: "bio-neet-sheet",
    subject: "Biology",
    title: "NEET Biology High-Yield Quick Sheet",
    tag: "Class 11–12 • NEET UG",
    items: [
      { label: "ATP Accounting (Respiration)", expr: "Glycolysis: **2 ATP + 2 NADH** · Link: **2 NADH** · Krebs: **2 GTP + 6 NADH + 2 FADH₂** → Net ≈ **36–38 ATP**" },
      { label: "RQ Values", expr: "Carbs: **1.0** · Proteins: **0.9** · Fats: **0.7** · Organic acids: **> 1** · Anaerobic: **∞**" },
      { label: "Mendelian Ratios", expr: "Monohybrid: **3:1** (pheno), **1:2:1** (geno) · Dihybrid: **9:3:3:1** · Test cross: **1:1 / 1:1:1:1**" },
      { label: "Stop & Start Codons", expr: "**Start**: AUG (Methionine) · **Stop**: UAA, UAG, UGA (no tRNA!)" },
      { label: "Plant Growth Regulators", expr: "**Auxin**: apical dominance · **GA**: bolting · **Cytokinin**: cell division · **ABA**: stress/dormancy · **Ethylene**: ripening" },
      { label: "Human Heart & ECG", expr: "**P**: atrial depolarisation · **QRS**: ventricular depolarisation · **T**: ventricular repolarisation · **CO** = HR × SV (≈ 5 L/min)" },
      { label: "Immunity & Antibodies", expr: "**IgG**: crosses placenta · **IgA**: colostrum/mucosa · **IgE**: allergy · **IgM**: pentamer (1st response)" },
      { label: "Biotech Golden Facts", expr: "**pBR322** markers: $amp^R$, $tet^R$ · **EcoRI**: GAATTC (5'→3') · **Taq** polymerase from *Thermus aquaticus*" },
      { label: "Species-Area Relationship", expr: "$$S = CA^Z \\implies \\log S = \\log C + Z\\log A \\quad (Z \\approx 0.1\\text{–}0.2)$$" }
    ]
  },
  {
    id: "eng-writing",
    subject: "English",
    title: "Writing Formats & Literary Devices",
    tag: "Class 9–12 • CBSE / ICSE",
    items: [
      { label: "Notice Writing (Box!)", expr: "Institution Name → **NOTICE** → Date → Heading → Body (What, When, Where, Who) → Signature + Name + Designation *(50 words)*" },
      { label: "Formal Letter Order", expr: "Sender's Addr → Date → Receiver's Addr → **Subject** → Salutation → 3 Paragraphs (Intro, Issue/Impact, Request) → Yours truly/sincerely" },
      { label: "Job Application", expr: "Cover letter + neat **Bio-Data / Resume** (Name, Contact, Objective, Qualification table, Experience, Skills, References)" },
      { label: "Report vs Article", expr: "**Report**: past tense, factual, Byline, Place+Date, passive tone. **Article**: present/general, persuasive, Title + Byline, 3–4 paras." },
      { label: "Top Poetic Devices", expr: "**Simile** (like/as) · **Metaphor** (direct) · **Personification** · **Oxymoron** (sweet sorrow) · **Enjambment** · **Alliteration** · **Irony**" }
    ]
  }
];

export const REVISION_NOTES = [
  {
    id: "rev-neet-phy-traps",
    subject: "Physics",
    title: "NEET & JEE Physics Common Traps",
    bullets: [
      "**Magnetic force** never changes speed or kinetic energy (always $F \\perp v$).",
      "**Rolling down an incline**: solid sphere reaches *first* (smallest $k^2/R^2 = \\frac{2}{5}$), ring reaches *last* ($1$).",
      "**Dielectric in capacitor**: battery *connected* → V constant, Q↑K, U↑K. Battery *removed* → Q constant, V↓K, U↓K.",
      "**Resonance LCR**: impedance is minimum ($Z = R$), power factor $\\cos\\phi = 1$, voltage across L/C can exceed source V!",
      "**Photoelectric effect**: intensity controls **photocurrent**; frequency controls **max KE & stopping potential**."
    ]
  },
  {
    id: "rev-chem-exceptions",
    subject: "Chemistry",
    title: "Most-Asked Chemistry Exceptions",
    bullets: [
      "**Electronic configs**: Cr = $[Ar]3d^5 4s^1$, Cu = $[Ar]3d^{10} 4s^1$ (extra stability).",
      "**Electron gain enthalpy**: Cl > F, S > O (tiny 2p atom causes repulsion!).",
      "**Ionisation enthalpy**: N > O (half-filled $2p^3$), Be > B (full $2s^2$).",
      "**Fehling's test**: Benzaldehyde gives **negative** Fehling's, **positive** Tollens'!",
      "**Bond angle**: $CH_4$ (109.5°) > $NH_3$ (107°) > $H_2O$ (104.5°) due to lone pair repulsion."
    ]
  },
  {
    id: "rev-bio-tables",
    subject: "Biology",
    title: "NEET Rapid-Fire Bio Memory Hooks",
    bullets: [
      "**Mitosis vs Meiosis**: DNA doubles in **S-phase**; crossing over in **Pachytene**; chiasmata visible in **Diplotene**.",
      "**C₃ vs C₄**: C₃ = 3-PGA (RuBisCO); C₄ = OAA (PEPcase, Kranz anatomy, no photorespiration!).",
      "**Most abundant protein**: Animal world = **Collagen**; Whole biosphere = **RuBisCO**.",
      "**Placenta & Hormones**: hCG, hPL, Relaxin (late pregnancy), Estrogen & Progesterone.",
      "**Hotspots & Biodiversity**: 34 global hotspots (3 in India: Western Ghats, Indo-Burma, Himalaya)."
    ]
  },
  {
    id: "rev-maths-pitfalls",
    subject: "Mathematics",
    title: "Maths Exam Traps to Avoid",
    bullets: [
      "**Determinants**: $|kA| = k^n |A|$ (NOT $k|A|$!).",
      "**Parametric 2nd derivative**: $\\frac{d^2y}{dx^2} = \\frac{d/dt(dy/dx)}{dx/dt}$, NEVER $y''/x''$.",
      "**Definite integral**: check **even/odd** & **King's Rule** before integrating by parts!",
      "**Inverse trig**: $\\cos^{-1}(-x) = \\pi - \\cos^{-1}x$, NOT $-\\cos^{-1}x$."
    ]
  }
];

export function downloadSheetAsHtml(sheet) {
  const esc = (s) => String(s || "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  const rows = (sheet.items || sheet.bullets || []).map((it) => {
    if (typeof it === "string") return `<li>${esc(it)}</li>`;
    return `<tr><th>${esc(it.label)}</th><td>${esc(it.expr)}</td></tr>`;
  }).join("");
  const body = sheet.items
    ? `<table><tbody>${rows}</tbody></table>`
    : `<ul>${rows}</ul>`;
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(sheet.title)} — StudyFlow</title>
<style>body{font-family:system-ui,sans-serif;max-width:800px;margin:28px auto;padding:0 20px;color:#111}
h1{margin-bottom:4px}p.meta{color:#555;margin-top:0}table{width:100%;border-collapse:collapse;margin-top:16px}
th,td{border:1px solid #ddd;padding:10px 12px;text-align:left;vertical-align:top}th{background:#f3f4f6;width:30%}
li{margin:8px 0;line-height:1.5}</style></head><body>
<h1>${esc(sheet.title)}</h1><p class="meta">${esc(sheet.subject)} · ${esc(sheet.tag || "Quick Revision")} · Generated by StudyFlow</p>
${body}</body></html>`;
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `StudyFlow-${sheet.id}.html`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}
