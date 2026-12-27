// Crisp & Concise Physics Flashcards (Boards + JEE Combined)
// Each chapter deck: { subject, levelClass, title, aliases?, cards: [{ q, a, tag }] }

export const PHYSICS_FLASHCARDS = [
  // === CLASS 12 CBSE / BOARDS + JEE ===
  {
    subject: "Physics",
    levelClass: "12",
    title: "Electric Charges and Fields",
    aliases: ["Electrostatics"],
    cards: [
      { q: "Coulomb's Law (vector/scalar)", a: "F = k·|q₁q₂|/r², where k = 1/(4πε₀) = 9×10⁹ N·m²/C².", tag: "Boards + JEE" },
      { q: "Electric field of a point charge", a: "E = kq/r² radially outward (+q) or inward (−q). Units: N/C or V/m.", tag: "Boards" },
      { q: "Electric dipole field (axial vs equatorial)", a: "E_axial = 2kp/r³ (along p); E_eq = kp/r³ (opposite p). Ratio = 2:1.", tag: "Boards + JEE" },
      { q: "Gauss's Law", a: "Φ = ∮ E·dA = q_enclosed / ε₀. Valid for any closed surface.", tag: "Boards + JEE" },
      { q: "Field of infinite sheet vs conductor", a: "Thin sheet: σ/(2ε₀). Conducting surface: σ/ε₀ (independent of distance).", tag: "JEE" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "12",
    title: "Electrostatic Potential and Capacitance",
    aliases: ["Gauss's Law & Dielectrics in Capacitors (Advanced)"],
    cards: [
      { q: "Potential due to a dipole", a: "V = (kp cosθ) / r². Zero everywhere on the equatorial plane.", tag: "Boards + JEE" },
      { q: "Relation between E and V", a: "E = −dV/dr (points toward steepest drop in potential).", tag: "Boards + JEE" },
      { q: "Parallel plate capacitor", a: "C = ε₀A/d. With dielectric K filling gap: C' = K·C₀.", tag: "Boards" },
      { q: "Energy stored in a capacitor", a: "U = ½CV² = Q²/(2C) = ½QV. Energy density u = ½ε₀E².", tag: "Boards + JEE" },
      { q: "Dielectric inserted (battery connected vs off)", a: "Connected: V const, Q↑K, U↑K. Disconnected: Q const, V↓K, U↓K.", tag: "JEE" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "12",
    title: "Current Electricity",
    aliases: ["RC & LR Transient Circuits"],
    cards: [
      { q: "Drift velocity & current", a: "I = n·e·A·v_d, where v_d = (eEτ)/m.", tag: "Boards + JEE" },
      { q: "Kirchhoff's Laws (KCL & KVL)", a: "KCL: ΣI = 0 (charge conservation). KVL: ΣV = 0 (energy conservation).", tag: "Boards" },
      { q: "Terminal voltage of a cell", a: "Discharging: V = E − Ir. Charging: V = E + Ir.", tag: "Boards + JEE" },
      { q: "Wheatstone bridge balance", a: "P/Q = R/S ⇒ zero current through galvanometer.", tag: "Boards + JEE" },
      { q: "RC circuit charging & time constant", a: "q(t) = q₀(1 − e^(−t/RC)), time constant τ = RC.", tag: "JEE" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "12",
    title: "Moving Charges and Magnetism",
    aliases: ["Magnetic Effects of Current and Magnetism", "Biot-Savart & Ampere's Law Applications"],
    cards: [
      { q: "Lorentz force", a: "F = q(E + v × B). Magnetic force does ZERO work (F ⊥ v).", tag: "Boards + JEE" },
      { q: "Radius & period in uniform B", a: "r = mv/(qB), T = 2πm/(qB) (T is independent of speed!).", tag: "Boards + JEE" },
      { q: "Biot-Savart Law", a: "dB = (μ₀/4π) · (I dl sinθ)/r². Straight infinite wire: B = μ₀I/(2πr).", tag: "Boards" },
      { q: "Magnetic field inside long solenoid", a: "B = μ₀nI (n = turns/length). At ends: μ₀nI/2.", tag: "Boards + JEE" },
      { q: "Galvanometer → Ammeter & Voltmeter", a: "Ammeter: small shunt S in parallel. Voltmeter: large R in series.", tag: "Boards + JEE" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "12",
    title: "Magnetism and Matter",
    cards: [
      { q: "Magnetic dipole torque & energy", a: "τ = m × B (mB sinθ); U = −m·B = −mB cosθ.", tag: "Boards" },
      { q: "Diamagnetic materials (χ, μᵣ)", a: "Weakly repelled. χ < 0 (tiny negative), 0 ≤ μᵣ < 1. E.g. Bi, Cu, water.", tag: "Boards + JEE" },
      { q: "Paramagnetic materials (χ, μᵣ)", a: "Weakly attracted. χ > 0 (small), follows Curie's law χ ∝ 1/T. E.g. Al, O₂.", tag: "Boards + JEE" },
      { q: "Ferromagnetic materials", a: "Strongly attracted, domains align, χ ≫ 1. Above Curie temp → paramagnetic.", tag: "Boards" },
      { q: "Gauss's law for magnetism", a: "∮ B·dA = 0 (magnetic monopoles do not exist).", tag: "Boards" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "12",
    title: "Electromagnetic Induction",
    aliases: ["Electromagnetic Induction and Alternating Currents", "Motional EMF, Self/Mutual Inductance & Eddy Currents"],
    cards: [
      { q: "Faraday's & Lenz's Law", a: "ε = −N (dΦ/dt). Negative sign: induced current opposes flux change.", tag: "Boards + JEE" },
      { q: "Motional EMF in rod", a: "ε = B·l·v (for B, l, v mutually ⊥). Rotating rod: ε = ½Bωl².", tag: "Boards + JEE" },
      { q: "Self & mutual inductance", a: "Φ = LI, ε = −L(dI/dt). Solenoid L = μ₀n²Al. Energy U = ½LI².", tag: "Boards + JEE" },
      { q: "LR circuit current growth", a: "I(t) = (E/R)(1 − e^(−t/τ)), where τ = L/R.", tag: "JEE" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "12",
    title: "Alternating Current",
    cards: [
      { q: "RMS & peak values", a: "I_rms = I₀/√2 ≈ 0.707 I₀; V_rms = V₀/√2.", tag: "Boards" },
      { q: "Impedance of series LCR", a: "Z = √[R² + (X_L − X_C)²], where X_L = ωL, X_C = 1/(ωC).", tag: "Boards + JEE" },
      { q: "Resonance condition & Q-factor", a: "ω₀ = 1/√(LC), Z_min = R. Q = (1/R)√(L/C).", tag: "Boards + JEE" },
      { q: "Average AC power", a: "P_avg = V_rms I_rms cosφ, power factor cosφ = R/Z.", tag: "Boards + JEE" },
      { q: "Ideal transformer ratio", a: "V_s/V_p = N_s/N_p = I_p/I_s (power conserved).", tag: "Boards" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "12",
    title: "Electromagnetic Waves",
    cards: [
      { q: "Speed & field ratio in vacuum", a: "c = 1/√(μ₀ε₀) = E₀/B₀ = 3×10⁸ m/s.", tag: "Boards + JEE" },
      { q: "Direction of EM wave", a: "Along E × B. E and B oscillate in phase, mutually ⊥ to wave travel.", tag: "Boards + JEE" },
      { q: "Displacement current", a: "I_d = ε₀ (dΦ_E/dt). Fixes Ampère's law inside capacitor gap.", tag: "Boards" },
      { q: "Spectrum (increasing λ)", a: "γ → X-ray → UV → Visible → IR → Micro → Radio (energy decreases).", tag: "Boards + JEE" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "12",
    title: "Ray Optics and Optical Instruments",
    aliases: ["Optics (Ray & Wave Optics)"],
    cards: [
      { q: "Mirror & Lens formula", a: "Mirror: 1/v + 1/u = 1/f. Lens: 1/v − 1/u = 1/f. Power P = 1/f(m).", tag: "Boards" },
      { q: "Lens Maker's formula", a: "1/f = (n₂/n₁ − 1)(1/R₁ − 1/R₂).", tag: "Boards + JEE" },
      { q: "Total Internal Reflection (TIR)", a: "Denser → rarer medium with i > i_c, where sin(i_c) = n₂/n₁.", tag: "Boards + JEE" },
      { q: "Prism minimum deviation", a: "n = sin[(A + δ_m)/2] / sin(A/2). Thin prism: δ = (n − 1)A.", tag: "Boards + JEE" },
      { q: "Telescope magnification (normal)", a: "M = f_o / f_e, tube length L = f_o + f_e.", tag: "Boards" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "12",
    title: "Wave Optics",
    aliases: ["YDSE Variations & Thin Film Interference"],
    cards: [
      { q: "YDSE fringe width", a: "β = λD/d. Same for bright and dark fringes.", tag: "Boards + JEE" },
      { q: "YDSE resultant intensity", a: "I = I₁ + I₂ + 2√(I₁I₂) cosφ. If I₁=I₂=I₀: I = 4I₀ cos²(φ/2).", tag: "Boards + JEE" },
      { q: "Slab shift in YDSE", a: "Central fringe shifts by Δy = (μ − 1)t·D/d toward slab side.", tag: "JEE" },
      { q: "Single-slit diffraction minima", a: "a sinθ = nλ (n = ±1, ±2…). Central max width = 2λD/a.", tag: "Boards + JEE" },
      { q: "Malus's Law (Polarization)", a: "I = I₀ cos²θ. Unpolarized light through 1 polarizer → I₀/2.", tag: "Boards + JEE" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "12",
    title: "Dual Nature of Radiation and Matter",
    aliases: ["Photoelectric Effect, X-Rays & Nuclear Reactions"],
    cards: [
      { q: "Einstein's photoelectric equation", a: "K_max = hν − φ₀ = eV₀. Stopping potential V₀ depends on ν, not intensity.", tag: "Boards + JEE" },
      { q: "de Broglie wavelength", a: "λ = h/p = h/(mv) = 12.27/√V Å (for electrons accelerated by V volts).", tag: "Boards + JEE" },
      { q: "Photon energy shortcut", a: "E (in eV) ≈ 12400 / λ(Å) = 1240 / λ(nm).", tag: "JEE" },
      { q: "Intensity vs Frequency effect", a: "Intensity ↑ ⇒ photocurrent ↑. Frequency ↑ ⇒ K_max & V₀ ↑.", tag: "Boards + JEE" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "12",
    title: "Atoms",
    aliases: ["Atoms and Nuclei"],
    cards: [
      { q: "Bohr radius & energy (H-like)", a: "rₙ = 0.529·n²/Z Å; Eₙ = −13.6·Z²/n² eV.", tag: "Boards + JEE" },
      { q: "Bohr angular momentum", a: "L = mvr = nh/(2π) (quantized).", tag: "Boards" },
      { q: "Rydberg spectral formula", a: "1/λ = R·Z²(1/n₁² − 1/n₂²), R ≈ 1.097×10⁷ m⁻¹.", tag: "Boards + JEE" },
      { q: "Hydrogen series regions", a: "Lyman (n₁=1): UV. Balmer (n₁=2): Visible. Paschen+ (n₁≥3): IR.", tag: "Boards + JEE" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "12",
    title: "Nuclei",
    cards: [
      { q: "Nuclear radius", a: "R = R₀ A^(1/3), R₀ ≈ 1.2 fm. Nuclear density is CONSTANT (independent of A).", tag: "Boards + JEE" },
      { q: "Mass defect & binding energy", a: "BE = Δm·c² = Δm(u) × 931.5 MeV.", tag: "Boards + JEE" },
      { q: "Peak stability (BE/nucleon)", a: "Maximum around Fe-56 (~8.75 MeV/nucleon).", tag: "Boards" },
      { q: "Radioactive decay law", a: "N = N₀ e^(−λt), half-life T½ = ln2/λ = 0.693/λ.", tag: "JEE" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "12",
    title: "Semiconductor Electronics",
    aliases: ["Electronic Devices", "Logic Gates & Semiconductor Diode Circuits"],
    cards: [
      { q: "Intrinsic carrier law", a: "nₑ·nₕ = nᵢ². Doping with pentavalent → n-type; trivalent → p-type.", tag: "Boards + JEE" },
      { q: "p-n junction bias", a: "Forward: barrier ↓, conducts. Reverse: barrier ↑, tiny leakage current.", tag: "Boards" },
      { q: "Rectifier output frequency", a: "Half-wave: f_out = f. Full-wave: f_out = 2f.", tag: "Boards + JEE" },
      { q: "Zener diode use", a: "Operates in reverse breakdown as a voltage regulator.", tag: "JEE" },
      { q: "Universal logic gates", a: "NAND and NOR can build any other gate (AND, OR, NOT).", tag: "JEE" }
    ]
  },
  // === CLASS 12 JEE EXTRA ===
  {
    subject: "Physics",
    levelClass: "12",
    title: "Gauss's Law & Dielectrics in Capacitors (Advanced)",
    isJee: true,
    cards: [
      { q: "Field inside solid charged sphere", a: "E(r < R) = ρr/(3ε₀) = kQr/R³. Surface max, center = 0.", tag: "JEE" },
      { q: "Partially filled dielectric capacitor", a: "C = ε₀A / (d − t + t/K). Metal slab (K = ∞): d − t.", tag: "JEE" },
      { q: "Common potential on sharing charge", a: "V_c = (C₁V₁ + C₂V₂)/(C₁ + C₂). Heat loss = ½[C₁C₂/(C₁+C₂)](V₁−V₂)².", tag: "JEE" },
      { q: "Pressure on charged conductor surface", a: "Electrostatic pressure P = σ²/(2ε₀) outward.", tag: "JEE" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "12",
    title: "RC & LR Transient Circuits",
    isJee: true,
    cards: [
      { q: "Capacitor at t=0 vs t=∞ (uncharged)", a: "At t=0: short circuit (wire). At t=∞: open circuit (I = 0).", tag: "JEE" },
      { q: "Inductor at t=0 vs t=∞", a: "At t=0: open circuit (I = 0). At t=∞: short circuit (V = 0).", tag: "JEE" },
      { q: "Discharge equation of RC", a: "q(t) = q₀ e^(−t/RC), I(t) = I₀ e^(−t/RC).", tag: "JEE" },
      { q: "Effective R_eq for τ", a: "Short all ideal batteries; find R_eq across C or L ⇒ τ = R_eq·C or L/R_eq.", tag: "JEE" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "12",
    title: "Biot-Savart & Ampere's Law Applications",
    isJee: true,
    cards: [
      { q: "Field of circular arc at center", a: "B = (μ₀I / 4πR)·θ (θ in radians). Full loop: μ₀I/(2R).", tag: "JEE" },
      { q: "Finite straight wire field", a: "B = (μ₀I / 4πd)(sinθ₁ + sinθ₂).", tag: "JEE" },
      { q: "Axis of circular current loop", a: "B = μ₀IR² / [2(R² + x²)^(3/2)].", tag: "JEE" },
      { q: "Inside thick wire of radius R", a: "B(r < R) = μ₀Ir/(2πR²) ∝ r. Outside: ∝ 1/r.", tag: "JEE" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "12",
    title: "Motional EMF, Self/Mutual Inductance & Eddy Currents",
    isJee: true,
    cards: [
      { q: "Coaxial mutual inductance", a: "M = μ₀n₁n₂πr₂²l (r₂ < r₁). Coupling: M = k√(L₁L₂).", tag: "JEE" },
      { q: "Series & parallel inductors (no coupling)", a: "Series: L_eq = L₁ + L₂. Parallel: 1/L_eq = 1/L₁ + 1/L₂.", tag: "JEE" },
      { q: "Induced electric field (non-conservative)", a: "∮ E·dl = −dΦ_B/dt. Inside changing B cylinder: E = (r/2)|dB/dt|.", tag: "JEE" },
      { q: "Eddy current loss reduction", a: "Use laminated soft-iron core (thin insulated sheets) to raise resistance.", tag: "JEE" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "12",
    title: "YDSE Variations & Thin Film Interference",
    isJee: true,
    cards: [
      { q: "Thin film reflection maxima (air-film-air)", a: "2μt cosr = (n − ½)λ (π phase jump at denser reflection).", tag: "JEE" },
      { q: "Missing wavelengths in YDSE", a: "At distance y: Δx = yd/D = (2n−1)λ/2 gives missing (dark) λ.", tag: "JEE" },
      { q: "Angular fringe width", a: "θ = λ/d (independent of screen distance D).", tag: "JEE" },
      { q: "Rayleigh resolution limit", a: "θ_min = 1.22 λ/D (circular aperture).", tag: "JEE" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "12",
    title: "Photoelectric Effect, X-Rays & Nuclear Reactions",
    isJee: true,
    cards: [
      { q: "Minimum X-ray wavelength (cutoff)", a: "λ_min = hc/(eV) ≈ 12400/V Å (independent of target metal!).", tag: "JEE" },
      { q: "Moseley's Law", a: "√ν = a(Z − b). For Kα: b = 1.", tag: "JEE" },
      { q: "Q-value of nuclear reaction", a: "Q = (m_reactants − m_products)·931.5 MeV = KE_products − KE_reactants.", tag: "JEE" },
      { q: "Mean life vs half life", a: "τ = 1/λ = T½ / ln2 ≈ 1.44 T½.", tag: "JEE" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "12",
    title: "Logic Gates & Semiconductor Diode Circuits",
    isJee: true,
    cards: [
      { q: "De Morgan's Theorems", a: "!(A·B) = !A + !B   and   !(A + B) = !A·!B.", tag: "JEE" },
      { q: "XOR gate output", a: "Y = A⊕B = A·!B + !A·B (1 only when inputs differ).", tag: "JEE" },
      { q: "Ideal diode model", a: "Forward: 0 Ω (short). Reverse: ∞ Ω (open). Si drop ≈ 0.7 V.", tag: "JEE" },
      { q: "Parallel diodes rule", a: "The diode with lower cut-in voltage turns ON first and clamps voltage.", tag: "JEE" }
    ]
  },

  // === CLASS 11 CBSE / BOARDS + JEE ===
  {
    subject: "Physics",
    levelClass: "11",
    title: "Units and Measurements",
    aliases: ["Physical World and Measurement", "Errors, Vernier Callipers & Experimental Physics"],
    cards: [
      { q: "Error propagation (Z = AᵃBᵇ/Cᶜ)", a: "ΔZ/Z = a(ΔA/A) + b(ΔB/B) + c(ΔC/C) (errors always ADD).", tag: "Boards + JEE" },
      { q: "Vernier Callipers Least Count", a: "LC = 1 MSD − 1 VSD. Reading = MSR + (VSR × LC) − zero error.", tag: "JEE" },
      { q: "Screw Gauge Least Count", a: "LC = Pitch / No. of circular scale divisions.", tag: "JEE" },
      { q: "Dimensions of Planck's constant h", a: "[h] = [E/ν] = [M¹L²T⁻¹] (same as angular momentum).", tag: "Boards + JEE" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "11",
    title: "Motion in a Straight Line",
    aliases: ["Kinematics"],
    cards: [
      { q: "3 Equations of constant-a motion", a: "v = u + at | s = ut + ½at² | v² − u² = 2as.", tag: "Boards" },
      { q: "Distance in nth second", a: "sₙ = u + (a/2)(2n − 1).", tag: "Boards + JEE" },
      { q: "Graph slopes & areas", a: "Slope of x-t = v; v-t = a. Area of v-t = displacement; a-t = Δv.", tag: "Boards + JEE" },
      { q: "Stopping distance", a: "s = u²/(2a) ∝ u² (double speed ⇒ 4× stopping distance).", tag: "JEE" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "11",
    title: "Motion in a Plane",
    aliases: ["Relative Motion & River-Boat / Rain-Man Problems", "Circular Motion Dynamics"],
    cards: [
      { q: "Projectile Time of Flight, Max H, Range", a: "T = 2u sinθ/g | H = u² sin²θ/(2g) | R = u² sin2θ/g (max at 45°).", tag: "Boards + JEE" },
      { q: "Trajectory equation", a: "y = x tanθ − gx²/(2u² cos²θ) = x tanθ(1 − x/R).", tag: "JEE" },
      { q: "Centripetal acceleration", a: "a_c = v²/r = ω²r (directed toward center).", tag: "Boards + JEE" },
      { q: "Minimum drift vs minimum time (river)", a: "Min time: swim ⊥ to flow. Min drift: sinθ = v_river/v_man.", tag: "JEE" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "11",
    title: "Laws of Motion",
    cards: [
      { q: "Newton's 2nd Law & Impulse", a: "F = dp/dt = ma (const m). Impulse J = F·Δt = Δp.", tag: "Boards + JEE" },
      { q: "Static vs Kinetic friction", a: "f_s ≤ μ_s N (self-adjusting!). f_k = μ_k N (μ_k < μ_s).", tag: "Boards + JEE" },
      { q: "Angle of repose", a: "tanθ = μ_s (block just begins to slide).", tag: "Boards" },
      { q: "Maximum safe speed on banked road (friction)", a: "v_max = √[Rg(μ + tanθ)/(1 − μ tanθ)].", tag: "JEE" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "11",
    title: "Work, Energy and Power",
    cards: [
      { q: "Work-Energy Theorem", a: "W_net (all forces) = ΔK = ½mv² − ½mu².", tag: "Boards + JEE" },
      { q: "Conservative force relation", a: "F = −dU/dx. At stable equilibrium: dU/dx = 0 & d²U/dx² > 0.", tag: "JEE" },
      { q: "Vertical circle min speed (string)", a: "At bottom: √(5gR); at top: √(gR); at horizontal: √(3gR).", tag: "JEE" },
      { q: "Instantaneous power", a: "P = dW/dt = F·v.", tag: "Boards + JEE" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "11",
    title: "System of Particles and Rotational Motion",
    aliases: ["Motion of System of Particles and Rigid Body", "Center of Mass, Impulse & Collisions", "Moment of Inertia & Rolling Motion (Advanced)"],
    cards: [
      { q: "Torque & Angular Momentum", a: "τ = r × F = Iα = dL/dt. If τ_ext = 0, L = Iω is conserved.", tag: "Boards + JEE" },
      { q: "Parallel & Perpendicular Axis Theorems", a: "Parallel: I = I_cm + Md². Perp (lamina): I_z = I_x + I_y.", tag: "Boards + JEE" },
      { q: "Key Moments of Inertia", a: "Ring: MR² | Disc: MR²/2 | Solid sphere: 2/5 MR² | Hollow: 2/3 MR².", tag: "Boards + JEE" },
      { q: "Pure rolling acceleration on incline", a: "a = g sinθ / (1 + I/MR²). Solid sphere wins the race!", tag: "JEE" },
      { q: "Coefficient of restitution (e)", a: "e = (v₂ − v₁)/(u₁ − u₂). Elastic: e = 1; perfectly inelastic: e = 0.", tag: "JEE" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "11",
    title: "Gravitation",
    cards: [
      { q: "Variation of g with height & depth", a: "Height (h≪R): g(1 − 2h/R). Depth: g(1 − d/R). At center: g = 0.", tag: "Boards + JEE" },
      { q: "Escape vs Orbital velocity", a: "v_o = √(GM/R) ≈ 7.9 km/s; v_e = √2·v_o = √(2GM/R) ≈ 11.2 km/s.", tag: "Boards + JEE" },
      { q: "Satellite total energy", a: "K = GMm/(2r), U = −GMm/r, E = −GMm/(2r) = −K.", tag: "Boards + JEE" },
      { q: "Kepler's 3rd Law", a: "T² ∝ r³ (areal velocity dA/dt = L/2m = const).", tag: "Boards + JEE" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "11",
    title: "Mechanical Properties of Solids",
    aliases: ["Properties of Bulk Matter"],
    cards: [
      { q: "Young's, Bulk & Shear modulus", a: "Y = (F/A)/(ΔL/L) | B = −P/(ΔV/V) | η = shear stress/strain.", tag: "Boards" },
      { q: "Elastic potential energy density", a: "u = ½ × stress × strain = ½ Y(strain)² = (stress)²/(2Y).", tag: "Boards + JEE" },
      { q: "Poisson's ratio (σ)", a: "σ = −(lateral strain)/(longitudinal strain). Theoretical: −1 to 0.5.", tag: "JEE" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "11",
    title: "Mechanical Properties of Fluids",
    aliases: ["Fluid Dynamics, Bernoulli & Viscosity"],
    cards: [
      { q: "Continuity & Bernoulli's equation", a: "A₁v₁ = A₂v₂ | P + ½ρv² + ρgh = constant.", tag: "Boards + JEE" },
      { q: "Torricelli's speed of efflux", a: "v = √(2gh), range R = 2√[h(H − h)] (max at h = H/2).", tag: "JEE" },
      { q: "Stokes' Law & terminal velocity", a: "F = 6πηrv; v_t = 2r²(ρ − σ)g / (9η).", tag: "Boards + JEE" },
      { q: "Excess pressure (drop vs bubble)", a: "Liquid drop: 2T/R. Soap bubble (2 surfaces): 4T/R.", tag: "Boards + JEE" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "11",
    title: "Thermal Properties of Matter",
    aliases: ["Calorimetry & Heat Transfer"],
    cards: [
      { q: "Thermal expansion coefficients", a: "β = 2α (area), γ = 3α (volume).", tag: "Boards + JEE" },
      { q: "Conduction heat current", a: "dQ/dt = kAΔT/L. Thermal resistance R = L/(kA).", tag: "Boards + JEE" },
      { q: "Stefan-Boltzmann & Wien's Law", a: "P = eσAT⁴ (radiation). Wien: λ_m·T = b (const).", tag: "Boards + JEE" },
      { q: "Newton's law of cooling", a: "−dT/dt = k(T − T_s) (valid for small ΔT).", tag: "Boards + JEE" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "11",
    title: "Thermodynamics",
    aliases: ["Heat and Thermodynamics"],
    cards: [
      { q: "1st Law of Thermodynamics (Physics sign)", a: "Q = ΔU + W, where W = ∫P dV (work BY gas).", tag: "Boards + JEE" },
      { q: "Work in Isothermal vs Adiabatic", a: "Isothermal: nRT ln(V₂/V₁). Adiabatic: (P₁V₁ − P₂V₂)/(γ−1).", tag: "Boards + JEE" },
      { q: "Mayer's relation & γ", a: "C_p − C_v = R, γ = C_p/C_v = 1 + 2/f.", tag: "Boards + JEE" },
      { q: "Carnot efficiency", a: "η = 1 − T_cold/T_hot (temperatures strictly in Kelvin!).", tag: "Boards + JEE" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "11",
    title: "Kinetic Theory",
    aliases: ["Kinetic Theory of Gases"],
    cards: [
      { q: "RMS, Average & Most Probable speed", a: "v_rms = √(3RT/M) > v_avg = √(8RT/πM) > v_mp = √(2RT/M).", tag: "Boards + JEE" },
      { q: "Degrees of freedom (f) & internal energy", a: "Mono: 3, Diatomic: 5, Poly: 6. U = (f/2)nRT.", tag: "Boards + JEE" },
      { q: "Ideal gas pressure", a: "P = ⅓ ρ v_rms² = (2/3) (KE/V).", tag: "Boards" },
      { q: "Mean free path", a: "λ = 1 / (√2 n π d²).", tag: "JEE" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "11",
    title: "Oscillations",
    aliases: ["Oscillations and Waves"],
    cards: [
      { q: "SHM defining equation", a: "a = −ω²x, x = A sin(ωt + φ), v = ω√(A² − x²).", tag: "Boards + JEE" },
      { q: "Spring & Simple Pendulum T", a: "Spring: T = 2π√(m/k). Pendulum: T = 2π√(l/g).", tag: "Boards + JEE" },
      { q: "Energy in SHM", a: "E = ½kA² (const). KE = ½k(A² − x²); PE = ½kx².", tag: "Boards + JEE" },
      { q: "Springs in series vs parallel", a: "Series: 1/k_eq = 1/k₁ + 1/k₂. Parallel: k_eq = k₁ + k₂.", tag: "JEE" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "11",
    title: "Waves",
    aliases: ["Doppler Effect, Beats & Standing Waves"],
    cards: [
      { q: "Wave speed on string & in gas", a: "String: v = √(T/μ). Gas (Laplace): v = √(γRT/M).", tag: "Boards + JEE" },
      { q: "Open vs Closed organ pipe harmonics", a: "Open: fₙ = nv/(2L) (all n). Closed: odd harmonics only (2n−1)v/(4L).", tag: "Boards + JEE" },
      { q: "Beat frequency", a: "f_beat = |f₁ − f₂|. Loading fork with wax ↓ f; filing ↑ f.", tag: "Boards + JEE" },
      { q: "Doppler shift (sound)", a: "f' = f·(v ± v_o)/(v ∓ v_s) (top signs = approaching).", tag: "JEE" }
    ]
  },

  // === CLASS 9 & 10 KEY PHYSICS ===
  {
    subject: "Physics",
    levelClass: "10",
    title: "Light – Reflection and Refraction",
    cards: [
      { q: "Snell's Law", a: "n₁ sin i = n₂ sin r. Refractive index n = c/v.", tag: "Boards" },
      { q: "Mirror vs Lens magnification", a: "Mirror: m = −v/u. Lens: m = +v/u.", tag: "Boards" },
      { q: "Power of a lens", a: "P = 1/f (f in metres). Unit: Dioptre (D). Convex +, Concave −.", tag: "Boards" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "10",
    title: "Electricity",
    cards: [
      { q: "Ohm's Law & Resistivity", a: "V = IR; R = ρl/A (ρ depends only on material & temp).", tag: "Boards" },
      { q: "Electric Power & Joule Heat", a: "P = VI = I²R = V²/R. Heat H = I²Rt.", tag: "Boards" },
      { q: "1 kWh in Joules", a: "1 kWh = 3.6 × 10⁶ J (1 commercial unit).", tag: "Boards" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "10",
    title: "Magnetic Effects of Electric Current",
    cards: [
      { q: "Right-hand thumb rule", a: "Thumb → current; curled fingers → magnetic field direction.", tag: "Boards" },
      { q: "Fleming's left-hand rule", a: "Force (Thumb), Field (Forefinger), Current (Middle) — for motors.", tag: "Boards" },
      { q: "Solenoid magnetic field", a: "Uniform inside; acts like a bar magnet. Strengthened with soft iron core.", tag: "Boards" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "10",
    title: "The Human Eye and the Colourful World",
    aliases: ["Spectrum", "Refraction of Light at Plane Surfaces", "Refraction through a Lens"],
    cards: [
      { q: "Myopia vs Hypermetropia", a: "Myopia (nearsighted): concave lens. Hypermetropia (farsighted): convex lens.", tag: "Boards" },
      { q: "Atmospheric refraction & Tyndall effect", a: "Stars twinkle due to refraction. Sky appears blue due to Rayleigh scattering (∝ 1/λ⁴).", tag: "Boards" },
      { q: "Dispersion order (VIBGYOR)", a: "Violet bends MOST (shortest λ). Red bends LEAST (longest λ).", tag: "Boards" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "10",
    title: "Force",
    aliases: ["Machines", "Household Circuits", "Electro-magnetism", "Radioactivity"],
    cards: [
      { q: "Moment of force (Torque)", a: "τ = F × perpendicular distance d. Unit: N·m.", tag: "Boards" },
      { q: "Mechanical Advantage (MA), VR & Efficiency", a: "MA = Load/Effort | VR = d_E/d_L | η = MA/VR.", tag: "Boards" },
      { q: "Household wiring colour & safety", a: "Parallel circuit. Fuse always on LIVE wire. Earth wire prevents shocks.", tag: "Boards" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "9",
    title: "Motion",
    aliases: ["Measurements and Experimentation"],
    cards: [
      { q: "Speed vs Velocity", a: "Speed = distance/time (scalar). Velocity = displacement/time (vector).", tag: "Boards" },
      { q: "Uniform circular motion", a: "Speed constant, velocity changes constantly ⇒ accelerated motion.", tag: "Boards" },
      { q: "3 Equations of Motion", a: "v = u + at | s = ut + ½at² | v² − u² = 2as.", tag: "Boards" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "9",
    title: "Work and Energy",
    aliases: ["Heat and Energy"],
    cards: [
      { q: "Work, Kinetic & Potential Energy", a: "W = Fs cosθ | KE = ½mv² | PE = mgh.", tag: "Boards" },
      { q: "Power & Law of Conservation", a: "P = W/t (Watt = J/s). Energy is conserved (only transforms).", tag: "Boards" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "9",
    title: "Sound",
    aliases: ["Reflection of Light"],
    cards: [
      { q: "Wave relation & Echo", a: "v = f·λ. Echo needs min distance d = 17.2 m (time gap ≥ 0.1 s).", tag: "Boards" },
      { q: "Pitch vs Loudness", a: "Pitch depends on frequency. Loudness depends on amplitude.", tag: "Boards" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "9",
    title: "Gravitation",
    aliases: ["Pressure in Fluids", "Upthrust & Archimedes' Principle"],
    cards: [
      { q: "Universal law of gravitation", a: "F = Gm₁m₂/r², G = 6.67 × 10⁻¹¹ N·m²/kg².", tag: "Boards" },
      { q: "Weight on Moon vs Earth", a: "W_moon = (1/6) W_earth. Mass stays constant everywhere.", tag: "Boards" },
      { q: "Archimedes' Principle", a: "Buoyant force = weight of fluid displaced by the body.", tag: "Boards" }
    ]
  }
];
