// StudyFlow Chapter-Wise Revision Sheets & Formula Sheets (Goal-Based!)
// Automatically filters by the student's selected Exam Goal (NEET, JEE, Boards 11–12, Boards 9–10)
// and lets students filter by Goal, Subject, Class, and Chapter search — with offline Save & Print!

export const EXAM_GOALS = [
  { key: "auto", label: "🎯 My Goal" },
  { key: "neet", label: "🩺 NEET UG" },
  { key: "jee", label: "🚀 JEE Main & Adv" },
  { key: "boards-11-12", label: "📚 Boards 11–12" },
  { key: "boards-9-10", label: "📘 Boards 9–10" },
  { key: "all", label: "✨ All" }
];

export const FORMULA_SHEETS = [
  // === CLASS 9–10 ===
  {
    id: "phy-9-motion",
    subject: "Physics",
    classLevel: "9",
    chapter: "Motion, Force & Gravitation",
    goals: ["boards-9-10"],
    tag: "Class 9 • Boards",
    items: [
      { label: "Equations of Motion", expr: "$$v = u + at, \\quad s = ut + \\frac{1}{2}at^2, \\quad v^2 - u^2 = 2as$$" },
      { label: "Newton's 2nd & Momentum", expr: "$$p = mv, \\quad F = ma = \\frac{m(v - u)}{t}, \\quad m_1u_1 + m_2u_2 = m_1v_1 + m_2v_2$$" },
      { label: "Gravitation & Weight", expr: "$$F = \\frac{Gm_1m_2}{r^2}, \\quad g = \\frac{GM}{R^2} \\approx 9.8\\text{ m/s}^2, \\quad W = mg$$" },
      { label: "Work, Energy & Sound", expr: "$$KE = \\frac{1}{2}mv^2, \\quad PE = mgh, \\quad P = \\frac{W}{t}, \\quad v = f\\lambda$$" }
    ]
  },
  {
    id: "phy-10-light-elec",
    subject: "Physics",
    classLevel: "10",
    chapter: "Light & Electricity",
    goals: ["boards-9-10"],
    tag: "Class 10 • Boards",
    items: [
      { label: "Mirror Formula", expr: "$$\\frac{1}{v} + \\frac{1}{u} = \\frac{1}{f}, \\quad m = -\\frac{v}{u} = \\frac{h_i}{h_o}$$" },
      { label: "Lens Formula & Power", expr: "$$\\frac{1}{v} - \\frac{1}{u} = \\frac{1}{f}, \\quad m = \\frac{v}{u}, \\quad P = \\frac{1}{f(\\text{m})}\\text{ D}$$" },
      { label: "Snell's Law & Index", expr: "$$n = \\frac{\\sin i}{\\sin r} = \\frac{c}{v}$$" },
      { label: "Ohm, Resistance & Heat", expr: "$$V = IR, \\quad R = \\frac{\\rho l}{A}, \\quad H = I^2Rt = \\frac{V^2t}{R}, \\quad P = VI$$" }
    ]
  },
  {
    id: "maths-9-10-core",
    subject: "Mathematics",
    classLevel: "10",
    chapter: "Algebra, Trig, Stats & Mensuration",
    goals: ["boards-9-10"],
    tag: "Class 9–10 • Boards",
    items: [
      { label: "Quadratic & Roots", expr: "$$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}, \\quad D = b^2 - 4ac$$" },
      { label: "Arithmetic Progression", expr: "$$a_n = a + (n-1)d, \\quad S_n = \\frac{n}{2}[2a + (n-1)d]$$" },
      { label: "Trig Identities", expr: "$$\\sin^2\\theta + \\cos^2\\theta = 1, \\quad 1 + \\tan^2\\theta = \\sec^2\\theta, \\quad 1 + \\cot^2\\theta = \\csc^2\\theta$$" },
      { label: "Distance & Section", expr: "$$d = \\sqrt{(x_2-x_1)^2 + (y_2-y_1)^2}, \\quad \\left(\\frac{mx_2+nx_1}{m+n},\\;\\frac{my_2+ny_1}{m+n}\\right)$$" },
      { label: "Empirical Relation & Heron", expr: "$$3\\,\\text{Median} = \\text{Mode} + 2\\,\\text{Mean}, \\quad A = \\sqrt{s(s-a)(s-b)(s-c)}$$" }
    ]
  },

  // === PHYSICS CHAPTER-WISE (11–12 • BOARDS / JEE / NEET) ===
  {
    id: "phy-11-kinematics",
    subject: "Physics",
    classLevel: "11",
    chapter: "Kinematics & Laws of Motion",
    goals: ["jee", "neet", "boards-11-12"],
    tag: "Class 11 • JEE / NEET / Boards",
    items: [
      { label: "Average Speed (Equal Half Distance)", expr: "$$v_{avg} = \\frac{2v_1v_2}{v_1 + v_2}$$" },
      { label: "Projectile Motion", expr: "$$T = \\frac{2u\\sin\\theta}{g}, \\quad H = \\frac{u^2\\sin^2\\theta}{2g}, \\quad R = \\frac{u^2\\sin 2\\theta}{g}$$" },
      { label: "Friction & Banked Road", expr: "$$f_s \\le \\mu_s N, \\quad \\tan\\theta_{repose} = \\mu_s, \\quad v_{max} = \\sqrt{rg\\frac{\\mu + \\tan\\theta}{1 - \\mu\\tan\\theta}}$$" },
      { label: "Atwood Machine", expr: "$$a = \\frac{m_1 - m_2}{m_1 + m_2}g, \\quad T = \\frac{2m_1m_2g}{m_1 + m_2}$$" }
    ]
  },
  {
    id: "phy-11-wep-rotation",
    subject: "Physics",
    classLevel: "11",
    chapter: "Work-Energy, Rotation & Gravitation",
    goals: ["jee", "neet", "boards-11-12"],
    tag: "Class 11 • JEE / NEET / Boards",
    items: [
      { label: "1D Elastic Collision", expr: "$$v_1 = \\frac{(m_1-m_2)u_1 + 2m_2u_2}{m_1+m_2}, \\quad e = \\frac{v_2-v_1}{u_1-u_2}$$" },
      { label: "Rolling Kinetic Energy", expr: "$$K = \\frac{1}{2}mv^2\\left(1 + \\frac{k^2}{R^2}\\right), \\quad a_{incline} = \\frac{g\\sin\\theta}{1 + k^2/R^2}$$" },
      { label: "Moment of Inertia", expr: "Ring: $MR^2$ · Disc: $\\frac{1}{2}MR^2$ · Solid sphere: $\\frac{2}{5}MR^2$ · Hollow sphere: $\\frac{2}{3}MR^2$ · Rod(center): $\\frac{1}{12}ML^2$" },
      { label: "Orbits & Escape Speed", expr: "$$v_o = \\sqrt{\\frac{GM}{r}}, \\quad v_e = \\sqrt{\\frac{2GM}{R}} = \\sqrt{2}\\,v_o, \\quad g' = g\\left(1 - \\frac{2h}{R}\\right)$$" }
    ]
  },
  {
    id: "phy-11-thermo-waves",
    subject: "Physics",
    classLevel: "11",
    chapter: "Fluids, Thermodynamics, SHM & Waves",
    goals: ["jee", "neet", "boards-11-12"],
    tag: "Class 11 • JEE / NEET / Boards",
    items: [
      { label: "Bernoulli & Excess Pressure", expr: "$$P + \\frac{1}{2}\\rho v^2 + \\rho gh = \\text{const}, \\quad \\Delta P_{drop} = \\frac{2T}{R}, \\quad \\Delta P_{bubble} = \\frac{4T}{R}$$" },
      { label: "Terminal Velocity (Stokes)", expr: "$$v_T = \\frac{2r^2(\\rho - \\sigma)g}{9\\eta}$$" },
      { label: "Carnot & Adiabatic", expr: "$$PV^\\gamma = \\text{const}, \\quad W_{adia} = \\frac{nR(T_1 - T_2)}{\\gamma - 1}, \\quad \\eta = 1 - \\frac{T_C}{T_H}$$" },
      { label: "KTG Speeds", expr: "$$v_{rms} = \\sqrt{\\frac{3RT}{M}}, \\quad v_{avg} = \\sqrt{\\frac{8RT}{\\pi M}}, \\quad v_{mp} = \\sqrt{\\frac{2RT}{M}}$$" },
      { label: "SHM & Doppler", expr: "$$T_{pend} = 2\\pi\\sqrt{\\frac{l}{g}}, \\quad T_{spr} = 2\\pi\\sqrt{\\frac{m}{k}}, \\quad f' = f\\frac{v \\pm v_o}{v \\mp v_s}$$" }
    ]
  },
  {
    id: "phy-12-electrostatics",
    subject: "Physics",
    classLevel: "12",
    chapter: "Electrostatics & Capacitors",
    goals: ["jee", "neet", "boards-11-12"],
    tag: "Class 12 • JEE / NEET / Boards",
    items: [
      { label: "Coulomb & Electric Dipole", expr: "$$F = \\frac{kq_1q_2}{r^2}, \\quad E_{axial} = \\frac{2kp}{r^3}, \\quad E_{eq} = \\frac{kp}{r^3}, \\quad V_{dip} = \\frac{kp\\cos\\theta}{r^2}$$" },
      { label: "Gauss Law & Sheet/Conductor", expr: "$$\\Phi = \\frac{q_{in}}{\\varepsilon_0}, \\quad E_{sheet} = \\frac{\\sigma}{2\\varepsilon_0}, \\quad E_{conductor} = \\frac{\\sigma}{\\varepsilon_0}$$" },
      { label: "Capacitor & Energy", expr: "$$C = \\frac{K\\varepsilon_0 A}{d}, \\quad U = \\frac{1}{2}CV^2 = \\frac{Q^2}{2C}, \\quad u = \\frac{1}{2}\\varepsilon_0 E^2$$" },
      { label: "Common Potential & Loss", expr: "$$V_c = \\frac{C_1V_1 + C_2V_2}{C_1 + C_2}, \\quad \\Delta U = \\frac{C_1C_2}{2(C_1+C_2)}(V_1 - V_2)^2$$" }
    ]
  },
  {
    id: "phy-12-current-mag",
    subject: "Physics",
    classLevel: "12",
    chapter: "Current, Magnetism, EMI & AC",
    goals: ["jee", "neet", "boards-11-12"],
    tag: "Class 12 • JEE / NEET / Boards",
    items: [
      { label: "Drift, Cell & Wheatstone", expr: "$$I = n e A v_d, \\quad V = E - Ir, \\quad \\frac{P}{Q} = \\frac{R}{S}, \\quad P_{max} = \\frac{E^2}{4r}$$" },
      { label: "Circular Path & Biot-Savart", expr: "$$r = \\frac{mv}{qB}, \\quad T = \\frac{2\\pi m}{qB}, \\quad B_{wire} = \\frac{\\mu_0 I}{2\\pi r}, \\quad B_{sol} = \\mu_0 n I$$" },
      { label: "EMI & Inductance", expr: "$$\\varepsilon = -N\\frac{d\\Phi}{dt}, \\quad \\varepsilon_{rod} = Blv, \\quad q = \\frac{\\Delta\\Phi}{R}, \\quad U_L = \\frac{1}{2}LI^2$$" },
      { label: "Series LCR & Resonance", expr: "$$Z = \\sqrt{R^2 + (X_L - X_C)^2}, \\quad \\omega_0 = \\frac{1}{\\sqrt{LC}}, \\quad \\cos\\phi = \\frac{R}{Z}$$" }
    ]
  },
  {
    id: "phy-12-optics-modern",
    subject: "Physics",
    classLevel: "12",
    chapter: "Ray/Wave Optics & Modern Physics",
    goals: ["jee", "neet", "boards-11-12"],
    tag: "Class 12 • JEE / NEET / Boards",
    items: [
      { label: "Lens Maker & Prism", expr: "$$\\frac{1}{f} = \\left(\\frac{n_2}{n_1} - 1\\right)\\left(\\frac{1}{R_1} - \\frac{1}{R_2}\\right), \\quad n = \\frac{\\sin[(A+\\delta_m)/2]}{\\sin(A/2)}$$" },
      { label: "YDSE & Malus Law", expr: "$$\\beta = \\frac{\\lambda D}{d}, \\quad \\frac{I_{max}}{I_{min}} = \\left(\\frac{\\sqrt{I_1}+\\sqrt{I_2}}{\\sqrt{I_1}-\\sqrt{I_2}}\\right)^2, \\quad I = I_0\\cos^2\\theta$$" },
      { label: "Photoelectric & de Broglie", expr: "$$h\\nu = \\phi_0 + eV_0, \\quad \\lambda_e = \\frac{12.27}{\\sqrt{V}}\\text{ Å}, \\quad hc \\approx 12400\\text{ eV·Å}$$" },
      { label: "Bohr Model & Decay", expr: "$$r_n = 0.529\\frac{n^2}{Z}\\text{ Å}, \\quad E_n = -13.6\\frac{Z^2}{n^2}\\text{ eV}, \\quad T_{1/2} = \\frac{0.693}{\\lambda}$$" }
    ]
  },

  // === CHEMISTRY CHAPTER-WISE ===
  {
    id: "chem-11-mole-atom",
    subject: "Chemistry",
    classLevel: "11",
    chapter: "Mole Concept, Atomic Structure & Bonding",
    goals: ["jee", "neet", "boards-11-12"],
    tag: "Class 11 • JEE / NEET / Boards",
    items: [
      { label: "Moles & Concentration", expr: "$$n = \\frac{w}{M} = \\frac{N}{N_A} = \\frac{V_{STP}}{22.4\\text{ L}}, \\quad M_1V_1 = M_2V_2$$" },
      { label: "Rydberg & Uncertainty", expr: "$$\\frac{1}{\\lambda} = RZ^2\\left(\\frac{1}{n_1^2} - \\frac{1}{n_2^2}\\right), \\quad \\Delta x \\cdot \\Delta p \\ge \\frac{h}{4\\pi}$$" },
      { label: "Hybridisation Shortcut", expr: "$$H = \\frac{1}{2}(V + M - C + A)$$" },
      { label: "Bond Order (MOT)", expr: "$$\\text{BO} = \\frac{N_b - N_a}{2} \\quad (O_2^+=2.5,\\; O_2=2,\\; O_2^-=1.5)$$" }
    ]
  },
  {
    id: "chem-11-thermo-eq",
    subject: "Chemistry",
    classLevel: "11",
    chapter: "Thermodynamics & Equilibrium",
    goals: ["jee", "neet", "boards-11-12"],
    tag: "Class 11 • JEE / NEET / Boards",
    items: [
      { label: "Enthalpy & Gibbs", expr: "$$\\Delta H = \\Delta U + \\Delta n_g RT, \\quad \\Delta G = \\Delta H - T\\Delta S = -RT\\ln K$$" },
      { label: "Kp vs Kc", expr: "$$K_p = K_c(RT)^{\\Delta n_g}$$" },
      { label: "Buffer & Weak Acid pH", expr: "$$\\text{pH} = \\text{p}K_a + \\log\\frac{[\\text{Salt}]}{[\\text{Acid}]}, \\quad \\text{pH}_{WA} = \\frac{1}{2}(\\text{p}K_a - \\log C)$$" },
      { label: "Solubility Product Ksp", expr: "AB: $s^2$ · AB₂: $4s^3$ · A₂B₃: $108s^5$" }
    ]
  },
  {
    id: "chem-12-physical",
    subject: "Chemistry",
    classLevel: "12",
    chapter: "Solutions, Electrochemistry & Kinetics",
    goals: ["jee", "neet", "boards-11-12"],
    tag: "Class 12 • JEE / NEET / Boards",
    items: [
      { label: "Colligative & van 't Hoff", expr: "$$\\Delta T_b = iK_b m, \\quad \\Delta T_f = iK_f m, \\quad \\pi = iCRT$$" },
      { label: "Nernst & Faraday", expr: "$$E_{cell} = E^\\circ_{cell} - \\frac{0.0591}{n}\\log Q, \\quad m = \\frac{E_{eq} I t}{96500}$$" },
      { label: "0th & 1st Order Kinetics", expr: "$$t_{1/2}^{(0)} = \\frac{[A]_0}{2k}, \\quad k_1 = \\frac{2.303}{t}\\log\\frac{[A]_0}{[A]}, \\quad t_{1/2}^{(1)} = \\frac{0.693}{k}$$" },
      { label: "Arrhenius Equation", expr: "$$\\log\\frac{k_2}{k_1} = \\frac{E_a}{2.303R}\\left(\\frac{1}{T_1} - \\frac{1}{T_2}\\right)$$" }
    ]
  },
  {
    id: "chem-12-organic-inorg",
    subject: "Chemistry",
    classLevel: "12",
    chapter: "Named Reactions, d/f-Block & Coordination",
    goals: ["jee", "neet", "boards-11-12"],
    tag: "Class 12 • JEE / NEET / Boards",
    items: [
      { label: "Spin-only Moment & CFT", expr: "$$\\mu = \\sqrt{n(n+2)}\\text{ BM}, \\quad \\Delta_t = \\frac{4}{9}\\Delta_o$$" },
      { label: "Aldol vs Cannizzaro", expr: "**Aldol**: α-H present → β-hydroxy carbonyl · **Cannizzaro**: NO α-H → alcohol + acid salt" },
      { label: "Amines Basicity (aq)", expr: "Methyl: $2^\\circ > 1^\\circ > 3^\\circ > NH_3$ · Ethyl: $2^\\circ > 3^\\circ > 1^\\circ > NH_3$" },
      { label: "Carbylamine & Hinsberg", expr: "**Carbylamine**: 1° amine + CHCl₃/KOH → R–NC · **Hoffmann**: RCONH₂ + Br₂/KOH → RNH₂ (−1 C)" }
    ]
  },

  // === MATHEMATICS CHAPTER-WISE ===
  {
    id: "maths-11-algebra-conic",
    subject: "Mathematics",
    classLevel: "11",
    chapter: "Algebra, Sequences & Conic Sections",
    goals: ["jee", "boards-11-12"],
    tag: "Class 11 • JEE / Boards",
    items: [
      { label: "AP / GP & Infinite GP", expr: "$$S_{AP} = \\frac{n}{2}[2a + (n-1)d], \\quad S_{\\infty} = \\frac{a}{1 - r}\\;(|r|<1)$$" },
      { label: "Binomial General Term", expr: "$$T_{r+1} = {}^nC_r\\,x^{n-r}y^r$$" },
      { label: "Standard Limits", expr: "$$\\lim_{x\\to 0}\\frac{\\sin x}{x} = 1, \\quad \\lim_{x\\to 0}\\frac{e^x - 1}{x} = 1, \\quad \\lim_{x\\to 0}\\frac{\\ln(1+x)}{x} = 1$$" },
      { label: "Conics Eccentricity", expr: "Circle: $e=0$ · Parabola: $e=1$ · Ellipse: $0<e<1$ · Hyperbola: $e>1$" }
    ]
  },
  {
    id: "maths-12-calculus-vec",
    subject: "Mathematics",
    classLevel: "12",
    chapter: "Calculus, Differential Eq., Vectors & Probability",
    goals: ["jee", "boards-11-12"],
    tag: "Class 12 • JEE / Boards",
    items: [
      { label: "King's Rule & eˣ Trick", expr: "$$\\int_a^b f(x)\\,dx = \\int_a^b f(a+b-x)\\,dx, \\quad \\int e^x[f(x)+f'(x)]\\,dx = e^x f(x)+C$$" },
      { label: "1st Order Linear DE", expr: "$$\\frac{dy}{dx} + Py = Q \\implies \\text{IF} = e^{\\int P\\,dx}, \\quad y(\\text{IF}) = \\int Q(\\text{IF})\\,dx + C$$" },
      { label: "Determinants & Adjoint", expr: "$$|kA| = k^n|A|, \\quad |\\text{adj }A| = |A|^{n-1}, \\quad A^{-1} = \\frac{\\text{adj }A}{|A|}$$" },
      { label: "Skew Lines Distance", expr: "$$d = \\left|\\frac{(\\vec{a}_2 - \\vec{a}_1)\\cdot(\\vec{b}_1 \\times \\vec{b}_2)}{|\\vec{b}_1 \\times \\vec{b}_2|}\\right|$$" },
      { label: "Bayes' Theorem", expr: "$$P(E_i|A) = \\frac{P(E_i)P(A|E_i)}{\\sum P(E_k)P(A|E_k)}$$" }
    ]
  },

  // === BIOLOGY / NEET FORMULAS & QUANTITATIVE SHEET ===
  {
    id: "bio-neet-quant",
    subject: "Biology",
    classLevel: "12",
    chapter: "Quantitative Biology & Ecology",
    goals: ["neet", "boards-11-12"],
    tag: "Class 11–12 • NEET / Boards",
    items: [
      { label: "Vital Capacity & CO", expr: "$$VC = TV + IRV + ERV, \\quad CO = HR \\times SV \\approx 5\\text{ L/min}$$" },
      { label: "RQ (Respiratory Quotient)", expr: "$$RQ = \\frac{CO_2\\text{ evolved}}{O_2\\text{ consumed}} \\quad (\\text{Carb}=1,\\; \\text{Prot}=0.9,\\; \\text{Fat}=0.7)$$" },
      { label: "Hardy-Weinberg Equilibrium", expr: "$$p + q = 1, \\quad p^2 + 2pq + q^2 = 1$$" },
      { label: "Species–Area & Growth", expr: "$$\\log S = \\log C + Z\\log A, \\quad \\frac{dN}{dt} = rN\\left(\\frac{K - N}{K}\\right)$$" }
    ]
  },

  // === ENGLISH WRITING FORMATS ===
  {
    id: "eng-formats",
    subject: "English",
    classLevel: "12",
    chapter: "Writing Formats & Literary Devices",
    goals: ["boards-9-10", "boards-11-12", "jee", "neet"],
    tag: "Class 9–12 • Boards",
    items: [
      { label: "Notice (50 words, in box)", expr: "Institution → **NOTICE** → Date → Title → Body (What/When/Where/Who) → Name & Designation" },
      { label: "Formal Letter", expr: "Sender Addr → Date → Receiver Addr → **Subject** → Salutation → 3 Paras → Yours sincerely" },
      { label: "Report vs Article", expr: "**Report**: past tense, factual, Byline, Place+Date · **Article**: present/general, persuasive, Title + Byline" },
      { label: "Key Poetic Devices", expr: "**Simile** · **Metaphor** · **Personification** · **Oxymoron** · **Enjambment** · **Alliteration** · **Irony**" }
    ]
  }
];

export const REVISION_NOTES = [
  {
    id: "rn-9-10-sci",
    subject: "Physics",
    classLevel: "10",
    chapter: "Light & Electricity Traps (9–10)",
    goals: ["boards-9-10"],
    bullets: [
      "**Object distance `u`** is ALWAYS negative for mirrors & lenses.",
      "**Concave** mirror/lens → focal length `f < 0`; **Convex** mirror/lens → `f > 0`.",
      "**Echo** needs ≥ `17.2 m` at room temp (`344 m/s`); **1 kWh = 3.6 × 10⁶ J**.",
      "**3 Median = Mode + 2 Mean** — quick check for Class 10 Statistics."
    ]
  },
  {
    id: "rn-phy-traps",
    subject: "Physics",
    classLevel: "12",
    chapter: "High-Yield Exam Traps (11–12)",
    goals: ["jee", "neet", "boards-11-12"],
    bullets: [
      "**Magnetic force** does ZERO work ($F \\perp v$ always — speed & KE unchanged!).",
      "**Rolling race down incline**: solid sphere wins ($k^2/R^2 = \\frac{2}{5}$), ring finishes last ($1$).",
      "**Dielectric in capacitor**: battery *connected* → V const, Q↑K, U↑K; *removed* → Q const, V↓K, U↓K.",
      "**Photoelectric effect**: intensity controls *current*; frequency controls *KE_max & stopping voltage*."
    ]
  },
  {
    id: "rn-chem-exceptions",
    subject: "Chemistry",
    classLevel: "12",
    chapter: "Most-Asked Exceptions & Tests",
    goals: ["jee", "neet", "boards-11-12"],
    bullets: [
      "**Config exceptions**: Cr = $[Ar]3d^5 4s^1$, Cu = $[Ar]3d^{10} 4s^1$.",
      "**IE & EA exceptions**: IE(**N > O**, **Be > B**); Electron gain(**Cl > F**, **S > O**).",
      "**Fehling's test**: Benzaldehyde gives **−ve** Fehling's, **+ve** Tollens'!",
      "**Anti-Markovnikov** (peroxide effect) works with **HBr ONLY** (not HCl or HI!)."
    ]
  },
  {
    id: "rn-bio-neet-hooks",
    subject: "Biology",
    classLevel: "12",
    chapter: "NEET Rapid-Fire Bio Hooks",
    goals: ["neet", "boards-11-12"],
    bullets: [
      "**Most abundant protein**: Animal world = **Collagen** · Biosphere = **RuBisCO**.",
      "**Meiosis I**: Pachytene = *crossing over* · Diplotene = *chiasmata* · Diakinesis = *terminalisation*.",
      "**ATP yield (C₃ vs C₄ per glucose)**: C₃ = 18 ATP + 12 NADPH · C₄ = 30 ATP + 12 NADPH.",
      "**Codons**: Start = **AUG** (Met) · Stop = **UAA, UAG, UGA** (nonsense codons).",
      "**Antibodies**: **IgG** (placenta), **IgA** (colostrum), **IgE** (allergy), **IgM** (1st response pentamer)."
    ]
  },
  {
    id: "rn-maths-jee-hooks",
    subject: "Mathematics",
    classLevel: "12",
    chapter: "Calculus & Algebra Pitfalls",
    goals: ["jee", "boards-11-12"],
    bullets: [
      "**Determinants**: $|kA| = k^n |A|$ (never $k|A|$!).",
      "**Parametric 2nd derivative**: $\\frac{d^2y}{dx^2} = \\frac{d/dt(dy/dx)}{dx/dt}$, NEVER $y''/x''$.",
      "**Inverse trig**: $\\cos^{-1}(-x) = \\pi - \\cos^{-1}x$, NOT $-\\cos^{-1}x$.",
      "**Definite integral**: always check *even/odd* & **King's Rule** before integrating by parts."
    ]
  },
  {
    id: "rn-bio-class10",
    subject: "Biology",
    classLevel: "10",
    chapter: "Class 10 Life Processes & Heredity",
    goals: ["boards-9-10"],
    bullets: [
      "**O₂ from photosynthesis** comes from splitting **H₂O** (NOT CO₂!).",
      "**Nephron**: Filtration → Reabsorption → Secretion.",
      "**Mendel ratios**: Monohybrid **3:1** (pheno), **1:2:1** (geno) · Dihybrid **9:3:3:1**."
    ]
  }
];

export function detectUserGoalKey() {
  const s = window.sfApp?.getStats?.() || {};
  if (s.includeNeet) return "neet";
  if (s.includeJee) return "jee";
  if (s.classLevel === "9" || s.classLevel === "10") return "boards-9-10";
  return "boards-11-12";
}

export function downloadSheetAsHtml(sheet) {
  const esc = (s) => String(s || "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  const rows = (sheet.items || sheet.bullets || []).map((it) => {
    if (typeof it === "string") return `<li>${esc(it)}</li>`;
    return `<tr><th>${esc(it.label)}</th><td>${esc(it.expr)}</td></tr>`;
  }).join("");
  const body = sheet.items ? `<table><tbody>${rows}</tbody></table>` : `<ul>${rows}</ul>`;
  const title = sheet.chapter || sheet.title || "Revision Sheet";
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(title)} — StudyFlow</title>
<style>body{font-family:system-ui,sans-serif;max-width:820px;margin:28px auto;padding:0 20px;color:#111}
h1{margin-bottom:4px}p.meta{color:#555;margin-top:0}table{width:100%;border-collapse:collapse;margin-top:16px}
th,td{border:1px solid #ddd;padding:10px 12px;text-align:left;vertical-align:top}th{background:#f3f4f6;width:32%}
li{margin:8px 0;line-height:1.55}</style></head><body>
<h1>${esc(title)}</h1><p class="meta">${esc(sheet.subject)} · Class ${esc(sheet.classLevel || "")} · ${esc(sheet.tag || "Quick Revision")} · StudyFlow</p>
${body}</body></html>`;
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `StudyFlow-${sheet.id}.html`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}


// ================= PER-CHAPTER EXPANDED FORMULA & REVISION SHEETS =================
FORMULA_SHEETS.push(
  {
    id: "phy-11-shm-detail",
    subject: "Physics",
    classLevel: "11",
    chapter: "Oscillations (SHM) — Complete Formula Sheet",
    goals: ["jee", "neet", "boards-11-12"],
    tag: "Class 11 • Chapter Sheet",
    items: [
      { label: "Displacement, Velocity & Accel", expr: "$$x = A\\sin(\\omega t + \\phi), \\quad v = \\omega\\sqrt{A^2 - x^2}, \\quad a = -\\omega^2 x$$" },
      { label: "Kinetic & Potential Energy", expr: "$$K = \\frac{1}{2}m\\omega^2(A^2 - x^2), \\quad U = \\frac{1}{2}m\\omega^2 x^2, \\quad E = \\frac{1}{2}m\\omega^2 A^2$$" },
      { label: "Pendulums & Springs", expr: "Simple: $2\\pi\\sqrt{\\frac{l}{g}}$ · Physical: $2\\pi\\sqrt{\\frac{I}{mgd}}$ · Spring series: $\\frac{1}{k_{eq}}=\\sum\\frac{1}{k_i}$" }
    ]
  },
  {
    id: "phy-12-semiconductors",
    subject: "Physics",
    classLevel: "12",
    chapter: "Semiconductors & Logic Gates — Complete Sheet",
    goals: ["jee", "neet", "boards-11-12"],
    tag: "Class 12 • Chapter Sheet",
    items: [
      { label: "Mass Action & Conductivity", expr: "$$n_e n_h = n_i^2, \\quad \\sigma = e(n_e\\mu_e + n_h\\mu_h)$$" },
      { label: "Rectifier Output Freq", expr: "Half-wave: $f_{out} = f_{in}$ · Full-wave: $f_{out} = 2f_{in}$" },
      { label: "De Morgan's Laws", expr: "$$\\overline{A\\cdot B} = \\bar{A} + \\bar{B}, \\quad \\overline{A+B} = \\bar{A}\\cdot\\bar{B}$$" }
    ]
  },
  {
    id: "chem-11-hydrocarbons",
    subject: "Chemistry",
    classLevel: "11",
    chapter: "Hydrocarbons & GOC — Complete Sheet",
    goals: ["jee", "neet", "boards-11-12"],
    tag: "Class 11 • Chapter Sheet",
    items: [
      { label: "Hückel Aromaticity", expr: "Planar, cyclic, conjugated & $(4n+2)\\pi\\;e^-$ (n = 0, 1, 2…)" },
      { label: "Carbocation Stability", expr: "Benzyl ≈ Allyl > $3^\\circ > 2^\\circ > 1^\\circ > CH_3^+$" },
      { label: "Ozonolysis Shortcut", expr: "Break $C=C$ and put $=O$ on both carbons → aldehydes/ketones!" }
    ]
  },
  {
    id: "maths-12-matrices-det",
    subject: "Mathematics",
    classLevel: "12",
    chapter: "Matrices & Determinants — Complete Sheet",
    goals: ["jee", "boards-11-12"],
    tag: "Class 12 • Chapter Sheet",
    items: [
      { label: "Adjoint & Scalar Rules", expr: "$$|kA| = k^n|A|, \\quad |\\text{adj }A| = |A|^{n-1}, \\quad \\text{adj}(\\text{adj }A) = |A|^{n-2}A$$" },
      { label: "Reversal Laws", expr: "$$(AB)^T = B^TA^T, \\quad (AB)^{-1} = B^{-1}A^{-1}, \\quad |A^{-1}| = \\frac{1}{|A|}$$" },
      { label: "Orthogonal & Skew-Sym", expr: "Orthogonal: $AA^T = I,\\; |A|=\\pm 1$ · Odd-order skew: $|A|=0$" }
    ]
  },
  {
    id: "bio-12-genetics-sheet",
    subject: "Biology",
    classLevel: "12",
    chapter: "Genetics & Molecular Basis — Complete Sheet",
    goals: ["neet", "boards-11-12"],
    tag: "Class 12 • Chapter Sheet",
    items: [
      { label: "DNA Length & Packaging", expr: "$$L = 6.6\\times 10^9 \\times 0.34\\text{ nm} \\approx 2.2\\text{ m}$$" },
      { label: "Chargaff's Rule", expr: "$$[A]=[T],\\quad [G]=[C],\\quad \\frac{A+G}{T+C} = 1$$" },
      { label: "Genetic Disorders", expr: "Down: 47 (+21) · Turner: 45 (XO) · Klinefelter: 47 (XXY) · Haemophilia: X-linked recessive" }
    ]
  }
);

REVISION_NOTES.push(
  {
    id: "rn-phy-11-mechanics",
    subject: "Physics",
    classLevel: "11",
    chapter: "Kinematics, NLM & Rotation Quick Sheet",
    goals: ["jee", "neet", "boards-11-12"],
    bullets: [
      "**Range equality**: complementary launch angles $\\theta$ and $(90^\\circ - \\theta)$ give the exact SAME horizontal range!",
      "**Pseudo force**: in a frame accelerating at $\\vec{a}$, apply $-m\\vec{a}$ on the object in the opposite direction.",
      "**Impulse** equals change in momentum ($J = \\Delta p$) = area under the **F–t graph**.",
      "**Rolling check**: $v_{cm} = \\omega R$ holds for pure rolling; bottom contact point has zero instantaneous velocity!"
    ]
  },
  {
    id: "rn-chem-12-organic-tests",
    subject: "Chemistry",
    classLevel: "12",
    chapter: "Organic Lab Tests & Conversions Quick Sheet",
    goals: ["jee", "neet", "boards-11-12"],
    bullets: [
      "**Lucas test** (conc. HCl + ZnCl₂): **3°** instant · **2°** ~5 min · **1°** none at room temp.",
      "**Tollens' vs Fehling's**: aliphatic aldehydes pass both; **benzaldehyde** passes Tollens', FAILS Fehling's!",
      "**Iodoform** (I₂/NaOH): yellow CHI₃ ppt for $CH_3CO-$ or $CH_3CH(OH)-$ groups.",
      "**Carbylamine test**: foul smell ONLY for **1° amines** (both aliphatic & aromatic)."
    ]
  },
  {
    id: "rn-bio-11-plant-phys",
    subject: "Biology",
    classLevel: "11",
    chapter: "Plant Physiology (C3/C4, Respiration, PGRs)",
    goals: ["neet", "boards-11-12"],
    bullets: [
      "**Splitting of water** occurs at **PS II** (lumen side), needs $Mn^{2+}$ and $Cl^-$.",
      "**Glycolysis** happens in cytoplasm (common to aerobic & anaerobic); **Krebs** in mitochondrial matrix.",
      "**RQ**: Carbs `1` · Proteins `0.9` · Fats `0.7` · Anaerobic `∞`.",
      "**Ethylene** = only gaseous PGR (fruit ripening); **ABA** = stress hormone (closes stomata!)."
    ]
  },
  {
    id: "rn-eng-writing-sheet",
    subject: "English",
    classLevel: "12",
    chapter: "English Full-Marks Writing Checklist",
    goals: ["boards-9-10", "boards-11-12"],
    bullets: [
      "**Notice**: ALWAYS draw a clean rectangular box; stay within ~50 words; include Date, Time, Venue, Contact.",
      "**Job Application**: formal cover letter + neatly aligned **Bio-Data / Resume** block (Qualifications in a table!).",
      "**Article**: catchy title + *By [Name]* + 3–4 paragraphs (Hook → Causes/Analysis → Actionable Solution).",
      "**Literature long answers**: author/poet name + 2 textual quotes/incidents + closing universal message."
    ]
  }
);
