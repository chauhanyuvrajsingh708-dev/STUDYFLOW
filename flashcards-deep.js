// StudyFlow Deep Explanatory Flashcards (Richer, Longer Revision Explanations!)
// Subject-wise high-detail flashcards with intuition, worked examples, SI units,
// sign rules, common mistakes & exam-winning shortcuts across all 5 subjects.

export const DEEP_FLASHCARDS = [
  // ================= PHYSICS (DEEPER EXPLANATIONS + EXAMPLES) =================
  {
    subject: "Physics",
    levelClass: "12",
    title: "Deep Revision: Electrostatics & Capacitors",
    isNeet: true,
    isJee: true,
    cards: [
      {
        q: "Explain Gauss's Law clearly — when does it actually help solve E?",
        a: "Gauss's Law states the total electric flux leaving any closed surface equals the net enclosed charge divided by ε₀: Φ = ∮ E·dA = \\frac{q_{in}}{ε₀}. It holds for EVERY shape, but it lets you pull E outside the integral easily only when symmetry makes |E| constant on the Gaussian surface — namely spherical (point/shell/sphere), cylindrical (infinite wire), or planar (infinite sheet). Remember: charges OUTSIDE the surface still affect E at a point, even though their net flux contribution cancels to zero!",
        tag: "NEET + JEE"
      },
      {
        q: "Why does inserting a dielectric K change C, V, Q, E, and U differently with battery ON vs OFF?",
        a: "Always lock what stays constant first! With battery CONNECTED, voltage V stays fixed: capacitance rises to KC₀, so extra charge flows in (Q = KC₀V), E = V/d stays unchanged, and stored energy U = ½CV² INCREASES by K. With battery DISCONNECTED, charge Q is trapped: capacitance still rises to KC₀, so voltage drops to V₀/K, electric field drops to E₀/K (opposing polarization field), and stored energy U = \\frac{Q²}{2C} DECREASES by K (work is done pulling the slab in!).",
        tag: "Boards + JEE + NEET"
      },
      {
        q: "Worked Trap: Two capacitors C₁ = 4 μF (100 V) and C₂ = 6 μF (0 V) are joined in parallel. Find final voltage & energy lost.",
        a: "Charge is conserved: total Q = C₁V₁ = 4×100 = 400 μC. Total C = 4 + 6 = 10 μF, so common potential V_c = \\frac{400}{10} = 40 V. Initial energy U_i = ½(4)(100)² = 20,000 μJ. Final energy U_f = ½(10)(40)² = 8,000 μJ. Heat lost ΔU = 12,000 μJ = 12 mJ (shortcut: \\frac{C₁C₂}{2(C₁+C₂)}(V₁−V₂)²). Note: energy is ALWAYS lost as spark/heat unless V₁ = V₂!",
        tag: "JEE + NEET"
      }
    ]
  },
  {
    subject: "Physics",
    levelClass: "12",
    title: "Deep Revision: Current, Magnetism & AC",
    isNeet: true,
    isJee: true,
    cards: [
      {
        q: "Explain Drift Velocity vs Thermal Speed — why does a bulb glow instantly when we flip the switch?",
        a: "Free electrons bounce randomly at huge thermal speeds (~10⁵ m/s) with zero net current. When a field E is applied, they drift slowly toward +ve potential at only v_d = \\frac{eEτ}{m} (~1 mm/s!). The bulb glows instantaneously NOT because an electron sprints from the switch to the bulb, but because the electric field signal propagates along the wire at near the speed of light, nudging ALL free electrons everywhere in the filament simultaneously!",
        tag: "Boards + NEET"
      },
      {
        q: "Why does Magnetic Force NEVER change a charged particle's speed or kinetic energy?",
        a: "Magnetic Lorentz force is F = q(v × B). By definition of cross product, F is ALWAYS perpendicular to instantaneous velocity v (angle = 90°). Therefore instantaneous power P = F·v = Fv cos90° = 0! Zero work means kinetic energy stays strictly constant—the magnet can only bend the trajectory (circular or helical), never speed the particle up or slow it down. To accelerate a charge, you always need an electric field E!",
        tag: "NEET + JEE"
      },
      {
        q: "Series LCR at Resonance — what happens to Z, I, cosφ, V_L, and V_C?",
        a: "At resonant frequency ω₀ = \\frac{1}{√(LC)}, inductive reactance X_L = ωL exactly cancels capacitive reactance X_C = \\frac{1}{ωC}. Thus impedance hits its minimum Z = R (purely resistive), current spikes to its maximum I = V/R in phase with source voltage (phase φ = 0, power factor cosφ = 1). Crucial exam trap: individual voltages V_L and V_C can be Q-times LARGER than the supply voltage V (they are 180° out of phase, so they cancel each other across L+C!).",
        tag: "Boards + JEE + NEET"
      }
    ]
  },
  {
    subject: "Chemistry",
    levelClass: "12",
    title: "Deep Revision: Electrochemistry & Kinetics",
    isNeet: true,
    isJee: true,
    cards: [
      {
        q: "Explain the Nernst Equation intuitively — when does cell voltage rise or fall?",
        a: "At 298 K, E_cell = E°_cell − \\frac{0.0591}{n} log Q, where reaction quotient Q = \\frac{[Products]}{[Reactants]} (pure solids & liquids = 1!). If you INCREASE reactant concentration (or decrease product concentration), Q becomes smaller, so log Q drops (or goes negative) and E_cell INCREASES—Le Chatelier in electrical form! At equilibrium, Q = K_c and the battery dies completely (E_cell = 0), giving E°_cell = \\frac{0.0591}{n} log K_c.",
        tag: "Boards + JEE + NEET"
      },
      {
        q: "Worked Example: Why does a 1st-order reaction take ~10 half-lives to reach 99.9% completion?",
        a: "First-order rate constant k = \\frac{2.303}{t} log(\\frac{[A]₀}{[A]}), and half-life t_½ = \\frac{0.693}{k} is independent of initial concentration! For 99.9% completion, 0.1% remains, so \\frac{[A]₀}{[A]} = 1000 ⇒ log(1000) = 3. Thus t_99.9% = \\frac{2.303 × 3}{k} = \\frac{6.909}{k}. Dividing by t_½ = \\frac{0.693}{k} gives exactly t_99.9% ≈ 10 × t_½! (Also remember: t_75% = 2 t_½ and t_99% ≈ 6.64 t_½.)",
        tag: "NEET + JEE"
      },
      {
        q: "Why does conductivity κ decrease on dilution while molar conductivity Λ_m increases?",
        a: "Conductivity κ is the conductance of 1 cm³ of solution. Adding water spreads ions farther apart, so fewer ions exist per unit volume → κ ALWAYS decreases on dilution. Molar conductivity Λ_m = κ × V accounts for the growing volume V holding 1 full mole of electrolyte! As dilution grows, inter-ionic attractions weaken (strong electrolytes, Debye-Hückel) and dissociation α jumps dramatically (weak electrolytes, Ostwald) → Λ_m ALWAYS increases!",
        tag: "Boards + NEET"
      }
    ]
  },
  {
    subject: "Chemistry",
    levelClass: "11",
    title: "Deep Revision: Chemical Bonding & GOC",
    isNeet: true,
    isJee: true,
    cards: [
      {
        q: "Why is O₂ paramagnetic even though its Lewis structure looks fully paired?",
        a: "Lewis dot structures fail to show molecular orbital energy levels! In Molecular Orbital Theory (MOT), O₂ has 16 electrons: the bonding σ and π orbitals fill cleanly, leaving the final 2 electrons in TWO degenerate antibonding π*2p_x and π*2p_y orbitals. By Hund's rule, they sit UNPAIRED with parallel spins! That gives bond order = \\frac{10−6}{2} = 2 and makes liquid O₂ visibly attracted to magnets (paramagnetic!).",
        tag: "NEET + JEE"
      },
      {
        q: "Explain Inductive (+I/−I), Resonance (+R/−R), and Hyperconjugation stability hierarchy.",
        a: "In carbocation & carbanion stability, always evaluate in order: **Aromaticity > Resonance (Mesomeric) > Hyperconjugation > Inductive effect**. Exception to memorize: for **halogens** (–F, –Cl, –Br, –I) attached to benzene, their **−I (withdrawing)** beats **+R (donating)** so they deactivate the ring overall—yet their +R still directs incoming electrophiles to *ortho & para* positions!",
        tag: "JEE + NEET"
      }
    ]
  },
  {
    subject: "Biology",
    levelClass: "12",
    title: "Deep Revision: Genetics, Biotech & Physiology",
    isNeet: true,
    cards: [
      {
        q: "Explain Lac Operon clearly: Switched OFF vs Switched ON (Jacob & Monod)",
        a: "The regulator gene *i* constantly produces an active repressor protein. **Without lactose (OFF):** repressor binds tightly to the Operator (*o*), physically blocking RNA polymerase from reading structural genes *z* (β-galactosidase), *y* (permease), and *a* (transacetylase). **With lactose (ON):** allolactose (inducer) binds the repressor, changing its shape so it falls off the operator → RNA polymerase transcribes all three genes together as one polycistronic mRNA!",
        tag: "NEET + Boards"
      },
      {
        q: "Why do C₄ plants outperform C₃ plants in hot, bright tropical climates?",
        a: "In C₃ plants, RuBisCO grabs O₂ instead of CO₂ when temperature rises and stomata close, wasting ATP and releasing CO₂ via **photorespiration** (zero sugar produced!). C₄ plants (maize, sugarcane) evolved **Kranz anatomy**: mesophyll cells fix CO₂ with PEP carboxylase (zero affinity for O₂!) into 4-C oxaloacetic acid (OAA), then pump malate deep into bundle-sheath cells where RuBisCO sits in a CO₂-rich chamber—completely shutting down photorespiration!",
        tag: "NEET + Boards"
      },
      {
        q: "Explain PCR (Polymerase Chain Reaction) step by step & why Taq polymerase is essential.",
        a: "Each cycle doubles the DNA copy count (30 cycles ≈ 1 billion copies!): **1) Denaturation (~94°C):** heat breaks H-bonds separating the two strands. **2) Annealing (~50–65°C):** short primers bind complementary 3' ends of each template. **3) Extension (~72°C):** DNA polymerase synthesizes the new strand. Normal human polymerase denatures at 94°C, so PCR uses thermostable **Taq polymerase** isolated from hot-spring bacterium *Thermus aquaticus*!",
        tag: "NEET + Boards"
      }
    ]
  },
  {
    subject: "Mathematics",
    levelClass: "12",
    title: "Deep Revision: Calculus & Vectors Tricks",
    isJee: true,
    cards: [
      {
        q: "Why is King's Property ∫[a→b] f(x)dx = ∫[a→b] f(a+b−x)dx the #1 Definite Integral shortcut?",
        a: "When an integrand looks ugly (like \\frac{√sin x}{√sin x + √cos x} from 0 to π/2), substituting x → (a + b − x) leaves the denominator identical while swapping the numerator! Add the original integral I and the transformed integral I together: 2I = ∫[a→b] 1 dx = b − a, giving I = \\frac{b − a}{2} in two lines without ever finding an antiderivative! Always check King's Rule whenever limits are symmetric or complementary.",
        tag: "Boards + JEE"
      },
      {
        q: "How do you instantly recognize a Linear First-Order Differential Equation & solve it?",
        a: "Rearrange to isolate \\frac{dy}{dx} with coefficient 1: \\frac{dy}{dx} + P(x)·y = Q(x). Check that y appears only to power 1 (never y² or sin y). Compute Integrating Factor IF = e^(∫P dx). Multiplying the equation by IF turns the left side into an exact product-rule derivative \\frac{d}{dx}(y·IF), so integrate directly: **y × IF = ∫(Q × IF) dx + C**. Always remember constant C!",
        tag: "Boards + JEE"
      }
    ]
  },
  {
    subject: "English",
    levelClass: "12",
    title: "Deep Revision: Answer Writing & Analysis Tips",
    cards: [
      {
        q: "How to score full 5/5 in Class 12 Board Long-Answer Literature questions?",
        a: "Structure every 120–150 word answer in **3 crisp paragraphs**: 1) **Opening hook (2 lines):** directly answer the prompt naming both chapter & author/poet. 2) **Evidence body (5–6 lines):** weave 2–3 exact incidents, symbols, or short quotes from the text (e.g. *'Vive La France!'*, *'massive weight of Uncle's wedding band'*). 3) **Takeaway/Message (2 lines):** connect back to the universal human theme or irony. Avoid retelling the entire plot!",
        tag: "Boards"
      },
      {
        q: "What common Notice & Letter mistakes cost students easy 1–2 marks?",
        a: "For **Notice**: forgetting the rectangular **box**, exceeding ~50 words, or omitting date/venue/time/issuer designation. For **Formal Letter (Editor/Job)**: mixing up sender & receiver address order, writing vague subjects longer than 6–7 words, using contractions (*don't/can't*) or *Yours faithfully* vs *Yours sincerely* incorrectly, and forgetting to attach a clean **Bio-Data table** inside Job Applications!",
        tag: "Boards"
      }
    ]
  }
];
