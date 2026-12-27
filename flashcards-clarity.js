// StudyFlow Crystal-Clear Revision Flashcards (Class 9, 10, 11 & 12)
// Adds clear, well-structured, exam-ready Q&A cards with formulas, units,
// sign rules, exceptions & memory hooks so EVERY class & chapter is revision-ready.

export const CLARITY_DECKS = [
  // ================= CLASS 9 =================
  {
    subject: "Physics",
    levelClass: "9",
    title: "Motion & Laws of Motion (Class 9)",
    aliases: ["Motion", "Force and Laws of Motion"],
    cards: [
      { q: "Distance vs Displacement — key difference?", a: "Distance = total path length (scalar, always ≥ 0). Displacement = shortest straight-line vector from start to end (can be 0 or negative!).", tag: "Boards" },
      { q: "Three Equations of Motion (uniform accel a)", a: "1) v = u + at  ·  2) s = ut + \\frac{1}{2}at^2  ·  3) v^2 - u^2 = 2as. (Units: m, m/s, m/s², s.)", tag: "Boards" },
      { q: "Slope & Area of v–t Graph", a: "Slope = acceleration (a = \\frac{\\Delta v}{\\Delta t}). Area under curve = displacement (s)!", tag: "Boards" },
      { q: "Newton's 1st, 2nd & 3rd Laws in 1 line each", a: "1st: Inertia (keeps state). 2nd: F = \\frac{\\Delta p}{\\Delta t} = ma. 3rd: Every action has equal & opposite reaction (on DIFFERENT bodies!).", tag: "Boards" },
      { q: "Conservation of Linear Momentum", a: "No net external force ⇒ m₁u₁ + m₂u₂ = m₁v₁ + m₂v₂ (used in gun recoil & collisions!).", tag: "Boards" },
      { q: "Speed of Circular Motion", a: "v = \\frac{2\\pi r}{T}. Uniform circular motion IS accelerated because direction keeps changing!", tag: "Boards" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "9",
    title: "Gravitation, Work, Energy & Sound (Class 9)",
    aliases: ["Gravitation", "Work and Energy", "Sound"],
    cards: [
      { q: "Universal Law of Gravitation & g value", a: "F = \\frac{Gm_1m_2}{r^2} (G = 6.67×10⁻¹¹ N·m²/kg²). Earth g = \\frac{GM}{R^2} ≈ 9.8 m/s².", tag: "Boards" },
      { q: "Mass vs Weight", a: "Mass (kg): constant everywhere. Weight (W = mg, N): changes with g (Moon weight = \\frac{1}{6} Earth weight!).", tag: "Boards" },
      { q: "Archimedes' Principle & Relative Density", a: "Buoyant force = weight of displaced fluid. Relative Density = \\frac{\\rho_{substance}}{\\rho_{water}} (no unit!).", tag: "Boards" },
      { q: "Kinetic vs Potential Energy & Power", a: "KE = \\frac{1}{2}mv^2 · PE = mgh · Power P = \\frac{W}{t} (1 W = 1 J/s; 1 kWh = 3.6×10⁶ J!).", tag: "Boards" },
      { q: "Echo minimum distance in air (344 m/s)", a: "Human persistence = 0.1 s ⇒ d = \\frac{344 × 0.1}{2} = 17.2 m minimum!", tag: "Boards" },
      { q: "Wave speed & hearing range", a: "v = f × λ. Audible: 20 Hz – 20 kHz. <20 Hz = Infrasound; >20 kHz = Ultrasound.", tag: "Boards" }
    ]
  },
  {
    subject: "Chemistry",
    levelClass: "9",
    title: "Matter, Atoms & Structure (Class 9)",
    aliases: ["Matter in Our Surroundings", "Atoms and Molecules", "Structure of the Atom"],
    cards: [
      { q: "Kelvin ↔ Celsius conversion", a: "T(K) = T(°C) + 273.15 (0°C = 273 K, 100°C = 373 K). Boiling stays constant due to latent heat!", tag: "Boards" },
      { q: "Evaporation vs Boiling", a: "Evaporation: surface phenomenon, ANY temp below BP, causes cooling! Boiling: bulk phenomenon, fixed BP.", tag: "Boards" },
      { q: "True Solution vs Colloid vs Suspension", a: "Solution (<1 nm, transparent, no Tyndall) · Colloid (1–1000 nm, shows Tyndall!) · Suspension (>1000 nm, settles).", tag: "Boards" },
      { q: "Law of Conservation of Mass & Constant Proportions", a: "Mass neither created nor destroyed. Compound always has elements in fixed mass ratio (H₂O = 1:8).", tag: "Boards" },
      { q: "Isotopes vs Isobars", a: "Isotopes: SAME Z, different A (¹²C, ¹⁴C — chemical props same). Isobars: SAME A, different Z (⁴⁰Ar, ⁴⁰Ca).", tag: "Boards" },
      { q: "Shell capacity (Bohr-Bury rule)", a: "Max electrons = 2n² (K=2, L=8, M=18, N=32). Outermost shell holds max 8 (octet!).", tag: "Boards" }
    ]
  },
  {
    subject: "Biology",
    levelClass: "9",
    title: "Cell, Tissues & Food Resources (Class 9)",
    aliases: ["The Fundamental Unit of Life (Cell)", "Tissues (Plant & Animal)", "Improvement in Food Resources"],
    cards: [
      { q: "Prokaryotic vs Eukaryotic cell", a: "Prokaryote: NO true nucleus/membrane-bound organelles, 70S ribosomes (bacteria). Eukaryote: true nucleus + organelles.", tag: "Boards" },
      { q: "Osmosis: Hypotonic / Isotonic / Hypertonic", a: "Hypotonic → cell swells (endosmosis). Isotonic → no net change. Hypertonic → cell shrinks (plasmolysis!).", tag: "Boards" },
      { q: "Powerhouse vs Suicide bag vs Protein factory", a: "Mitochondria (ATP, own DNA!) · Lysosome (digestive enzymes) · Ribosome (protein synthesis).", tag: "Boards" },
      { q: "Parenchyma vs Collenchyma vs Sclerenchyma", a: "Parenchyma: thin wall, storage (living). Collenchyma: corner thick, flexibility. Sclerenchyma: lignified dead, rigid!", tag: "Boards" },
      { q: "Xylem vs Phloem direction", a: "Xylem: water + minerals (unidirectional ↑, mostly dead). Phloem: food/sugar (bidirectional ↕, mostly living!).", tag: "Boards" },
      { q: "Kharif vs Rabi crops", a: "Kharif (rainy, Jun–Oct): paddy, maize, cotton. Rabi (winter, Nov–Apr): wheat, gram, mustard.", tag: "Boards" }
    ]
  },
  {
    subject: "Mathematics",
    levelClass: "9",
    title: "Algebra, Triangles, Circles & Mensuration (Class 9)",
    aliases: ["Polynomials", "Triangles", "Circles", "Heron's Formula", "Surface Areas and Volumes"],
    cards: [
      { q: "Top Algebraic Identities", a: "(a+b)² = a²+2ab+b² · a²−b² = (a−b)(a+b) · a³+b³ = (a+b)(a²−ab+b²). If a+b+c=0 ⇒ a³+b³+c³ = 3abc!", tag: "Boards" },
      { q: "Remainder & Factor Theorem", a: "p(x) ÷ (x − a) leaves remainder p(a). (x − a) is a factor iff p(a) = 0.", tag: "Boards" },
      { q: "5 Triangle Congruence Criteria", a: "SSS, SAS, ASA, AAS, RHS (NOTE: SSA / AAA do NOT prove congruence!).", tag: "Boards" },
      { q: "Heron's Formula (triangle area)", a: "s = \\frac{a+b+c}{2}, Area = √[s(s−a)(s−b)(s−c)].", tag: "Boards" },
      { q: "Circle Theorem (angle at center)", a: "Angle subtended by arc at center = 2 × angle at remaining circle. Angle in semicircle = 90°!", tag: "Boards" },
      { q: "Cone & Sphere Volume/CSA", a: "Cone: CSA = πrl, V = \\frac{1}{3}πr²h. Sphere: SA = 4πr², V = \\frac{4}{3}πr³. Hemisphere TSA = 3πr²!", tag: "Boards" }
    ]
  },

  // ================= CLASS 10 =================
  {
    subject: "Physics",
    levelClass: "10",
    title: "Light, Eye, Electricity & Magnetism (Class 10)",
    aliases: ["Light – Reflection and Refraction", "The Human Eye and the Colourful World", "Electricity", "Magnetic Effects of Electric Current"],
    cards: [
      { q: "Mirror vs Lens Formula & Power", a: "Mirror: \\frac{1}{v} + \\frac{1}{u} = \\frac{1}{f} (m = −\\frac{v}{u}). Lens: \\frac{1}{v} − \\frac{1}{u} = \\frac{1}{f} (m = \\frac{v}{u}). P = \\frac{1}{f(m)} D.", tag: "Boards" },
      { q: "Sign Convention (Cartesian) cheat sheet", a: "u is ALWAYS negative! Concave mirror/lens: f < 0. Convex mirror/lens: f > 0. Real image: m < 0 (inverted).", tag: "Boards" },
      { q: "Myopia vs Hypermetropia correction", a: "Myopia (near-sighted, image before retina) → Concave (−) lens. Hypermetropia (far-sighted) → Convex (+) lens!", tag: "Boards" },
      { q: "Ohm's Law, Resistance & Joule Heating", a: "V = IR · R = \\frac{\\rho l}{A} · H = I²Rt = VIt = \\frac{V²t}{R} (1 kWh = 3.6×10⁶ J).", tag: "Boards" },
      { q: "Right-Hand Thumb vs Fleming's Left-Hand", a: "RH Thumb: B direction around current wire. Fleming LH (FBI): Force on current wire in B (electric motor!).", tag: "Boards" },
      { q: "Why is sky blue & sunset red?", a: "Rayleigh scattering (∝ 1/λ⁴): short blue scatters most overhead; at sunset sunlight travels farther so red dominates!", tag: "Boards" }
    ]
  },
  {
    subject: "Chemistry",
    levelClass: "10",
    title: "Reactions, Acids, Metals & Carbon (Class 10)",
    aliases: ["Chemical Reactions and Equations", "Acids, Bases and Salts", "Metals and Non-metals", "Carbon and its Compounds"],
    cards: [
      { q: "OIL RIG — Oxidation vs Reduction", a: "Oxidation: +O / −H / loss of e⁻. Reduction: −O / +H / gain of e⁻. Oxidizing agent gets reduced!", tag: "Boards" },
      { q: "Baking Soda vs Washing Soda vs Plaster of Paris", a: "Baking: NaHCO₃ · Washing: Na₂CO₃·10H₂O · Bleaching: CaOCl₂ · POP: CaSO₄·\\frac{1}{2}H₂O (sets to gypsum 2H₂O).", tag: "Boards" },
      { q: "Reactivity Series mnemonic", a: "K > Na > Ca > Mg > Al > Zn > Fe > Pb > [H] > Cu > Hg > Ag > Au. (Please Stop Calling Me A Zebra…)", tag: "Boards" },
      { q: "Calcination vs Roasting", a: "Calcination: heat carbonate ore in LIMITED air. Roasting: heat sulphide ore in EXCESS air.", tag: "Boards" },
      { q: "Homologous series & functional groups", a: "Successive members differ by –CH₂– (14 u). –OH (ol), –CHO (al), >C=O (one), –COOH (oic acid).", tag: "Boards" },
      { q: "Esterification vs Saponification", a: "Esterification: acid + alcohol ⇌ sweet ester (conc. H₂SO₄). Saponification: ester + NaOH → soap + glycerol!", tag: "Boards" }
    ]
  },
  {
    subject: "Biology",
    levelClass: "10",
    title: "Life Processes, Control, Repro & Heredity (Class 10)",
    aliases: ["Life Processes", "Control and Coordination", "How do Organisms Reproduce?", "Heredity", "Our Environment"],
    cards: [
      { q: "Photosynthesis balanced equation", a: "6CO₂ + 12H₂O → C₆H₁₂O₆ + 6O₂ + 6H₂O (sunlight + chlorophyll). O₂ comes from H₂O!", tag: "Boards" },
      { q: "Aerobic vs Anaerobic respiration", a: "Aerobic (mitochondria): 38 ATP, CO₂ + H₂O. Yeast: ethanol + CO₂ (2 ATP). Muscle cramps: lactic acid!", tag: "Boards" },
      { q: "Nephron steps in urine formation", a: "1) Glomerular filtration (Bowman's) → 2) Selective reabsorption (glucose/water) → 3) Tubular secretion.", tag: "Boards" },
      { q: "Double circulation & heart chambers", a: "4 chambers keep O₂-rich (left) & O₂-poor (right) blood separate. Arteries = thick wall, high P; Veins = valves!", tag: "Boards" },
      { q: "Plant hormones (quick 1-liner)", a: "Auxin (phototropism bend) · Gibberellin (stem growth) · Cytokinin (cell division) · ABA (wilting/stop growth!).", tag: "Boards" },
      { q: "10% Energy Law (Lindeman)", a: "Only 10% energy transfers to next trophic level (rest lost as heat). Biomagnification increases up the chain!", tag: "Boards" }
    ]
  },
  {
    subject: "Mathematics",
    levelClass: "10",
    title: "Quadratics, AP, Trig, Circles & Stats (Class 10)",
    aliases: ["Quadratic Equations", "Arithmetic Progressions", "Introduction to Trigonometry", "Statistics", "Probability"],
    cards: [
      { q: "Quadratic Formula & Discriminant (D)", a: "x = \\frac{-b ± √D}{2a}, D = b² − 4ac. D>0: 2 distinct real · D=0: equal real · D<0: no real roots.", tag: "Boards" },
      { q: "AP nth term & Sum formulas", a: "a_n = a + (n−1)d · S_n = \\frac{n}{2}[2a + (n−1)d] = \\frac{n}{2}(a + l).", tag: "Boards" },
      { q: "Basic Proportionality (Thales) Theorem", a: "Line ∥ to one side of △ divides other two sides in equal ratio: \\frac{AD}{DB} = \\frac{AE}{EC}.", tag: "Boards" },
      { q: "3 Fundamental Trig Identities", a: "sin²θ + cos²θ = 1 · 1 + tan²θ = sec²θ · 1 + cot²θ = csc²θ. (Remember: sin(30°)=½, cos(60°)=½!)", tag: "Boards" },
      { q: "Empirical Mean–Median–Mode relation", a: "3 Median = Mode + 2 Mean! (Guaranteed 1-marker in Boards!)", tag: "Boards" },
      { q: "Distance & Section Formula", a: "d = √[(x₂−x₁)² + (y₂−y₁)²]. Internal (m:n): (\\frac{mx₂+nx₁}{m+n}, \\frac{my₂+ny₁}{m+n}).", tag: "Boards" }
    ]
  },

  // ================= EXTRA CLARITY: CLASS 11 & 12 HIGH-CONFUSION TOPICS =================
  {
    subject: "Physics",
    levelClass: "11",
    title: "High-Confusion Clarity Pack (Class 11)",
    isNeet: true,
    isJee: true,
    cards: [
      { q: "Thermodynamics Sign Convention (Physics vs Chemistry!)", a: "Physics: W = +PΔV (by gas), ΔU = Q − W. Chemistry: W = −PΔV (on gas), ΔU = q + w. SAME energy law!", tag: "NEET + JEE" },
      { q: "Average velocity vs Average speed (equal halves)", a: "Equal distance halves: v_avg = \\frac{2v_1v_2}{v_1+v_2} (harmonic mean!). Equal time halves: \\frac{v_1+v_2}{2}.", tag: "NEET + JEE" },
      { q: "Projectile flight time & max height", a: "T = \\frac{2u\\sin\\theta}{g}, H = \\frac{u^2\\sin^2\\theta}{2g} ⇒ H = \\frac{gT^2}{8}! (Angle θ and 90°−θ have same Range!)", tag: "NEET + JEE" },
      { q: "Banking of roads: no friction vs friction", a: "Smooth: v = √(rg tanθ). Rough: v_max = √[rg \\frac{\\mu + \\tan\\theta}{1 - \\mu\\tan\\theta}].", tag: "NEET + JEE" },
      { q: "Isothermal vs Adiabatic Bulk Modulus", a: "K_isothermal = P. K_adiabatic = γP (always steeper by factor γ!).", tag: "NEET + JEE" },
      { q: "Velocity of longitudinal wave in gas", a: "Newton used isothermal (wrong: 280 m/s). Laplace fixed with adiabatic: v = √(\\frac{\\gamma P}{\\rho}) ≈ 332 m/s!", tag: "NEET + Boards" }
    ]
  },
  {
    subject: "Chemistry",
    levelClass: "12",
    title: "Organic Conversions & Reagents Clarity (Class 12)",
    isNeet: true,
    isJee: true,
    cards: [
      { q: "PCC vs KMnO₄/K₂Cr₂O₇ on 1° alcohol", a: "PCC (mild, anhydrous): stops at ALDEHYDE (RCHO). Hot KMnO₄/CrO₃ (strong): goes all the way to CARBOXYLIC ACID!", tag: "NEET + JEE" },
      { q: "LiAlH₄ vs NaBH₄ reducing power", a: "LiAlH₄: strong (reduces acids, esters, amides, aldehydes, ketones). NaBH₄: mild (aldehydes, ketones, acyl halides ONLY!).", tag: "NEET + JEE" },
      { q: "Diazonium Salt quick map (ArN₂⁺Cl⁻)", a: "+CuCl → ArCl (Sandmeyer) · +CuBr → ArBr · +KI → ArI · +H₃PO₂ → ArH · +warm H₂O → Phenol · +HBF₄/heat → ArF!", tag: "NEET + JEE" },
      { q: "Distinguishing Tests (1-line exam cheat!)", a: "Aldehyde vs Ketone: Tollens' (+ve aldehyde). Phenol vs Acid: NaHCO₃ (acid fizzes CO₂!). 1° vs 2° vs 3° alcohol: Lucas test.", tag: "NEET + Boards" },
      { q: "Gabriel Phthalimide vs Hoffmann Bromamide", a: "Gabriel: makes pure 1° aliphatic amine (NOT aniline!). Hoffmann (Br₂/KOH): amide → amine with 1 fewer carbon!", tag: "NEET + Boards" },
      { q: "Aniline Bromination (Br₂/H₂O vs Br₂/Ac₂O)", a: "Br₂/H₂O: instant white ppt (2,4,6-tribromoaniline). Protect with Ac₂O first → major p-bromoaniline!", tag: "NEET + JEE" }
    ]
  },
  {
    subject: "Biology",
    levelClass: "12",
    title: "NEET Numbers, Dates & Enzymes Clarity Pack",
    isNeet: true,
    cards: [
      { q: "All key NEET DNA enzymes & roles", a: "Helicase (unwinds) · Topoisomerase (relieves tension) · Primase (RNA primer) · DNA Pol III (5'→3') · Ligase (joins Okazaki!).", tag: "NEET" },
      { q: "EcoRI sticky end recognition sequence", a: "5'-G↓AATTC-3' / 3'-CTTAA↑G-5' (palindromic!). From *E. coli* RY 13.", tag: "NEET" },
      { q: "Hormones of Pituitary (Anterior vs Posterior)", a: "Anterior: GH, PRL, TSH, ACTH, LH, FSH. Posterior (stored, made in hypothalamus!): Oxytocin & ADH (Vasopressin)!", tag: "NEET" },
      { q: "Normal Human Values (NEET loves these!)", a: "GFR = 125 mL/min (180 L/day) · Tidal Vol = 500 mL · Cardiac Output = 5 L/min · BP = 120/80 mmHg · pH blood = 7.4!", tag: "NEET" },
      { q: "Important Ecology Years & Summits", a: "Earth Summit (Rio): 1992 · World Summit (Johannesburg): 2002 · Montreal Protocol (ozone): 1987 · Environment Act India: 1986.", tag: "NEET" },
      { q: "Key Diseases & Pathogens", a: "Typhoid (*Salmonella*) · Malaria (*Plasmodium*, female *Anopheles*) · Dengue (*Aedes*) · Amoebiasis (*Entamoeba*) · AIDS (HIV retrovirus).", tag: "NEET + Boards" }
    ]
  },
  {
    subject: "English",
    levelClass: "10",
    title: "Class 10 First Flight & Footprints Core Pack",
    aliases: ["A Letter to God", "Nelson Mandela", "Bholi", "The Necklace"],
    cards: [
      { q: "A Letter to God — Core irony", a: "Lencho calls the helpful post-office employees 'a bunch of crooks' — blind faith in God vs distrust in humans!", tag: "Boards" },
      { q: "Dust of Snow & Fire and Ice (Robert Frost)", a: "Dust of Snow: tiny nature moment saves a gloomy day. Fire = desire/greed; Ice = cold hatred — both can end the world.", tag: "Boards" },
      { q: "Nelson Mandela — Twin obligations", a: "1) To family/parents. 2) To community & country. Courage = NOT absence of fear, but triumph over it!", tag: "Boards" },
      { q: "The Necklace (Mathilde) — Turning point", a: "Spent 10 miserable years repaying 36,000 francs for a lost necklace that turned out to be paste worth only 500 francs!", tag: "Boards" },
      { q: "Bholi — Why did she refuse Bishamber?", a: "Teacher's love gave Bholi self-respect; she boldly rejected a greedy 50-year-old demanding 5,000 rupees dowry!", tag: "Boards" }
    ]
  }
];
