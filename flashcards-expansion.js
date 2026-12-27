// Massive High-Yield Flashcard Expansion (Physics, Chemistry, Biology, Maths & English)
// Merged into existing decks by (subject + levelClass + title) in flashcards.js,
// AND adds dedicated NEET Physics, NEET Chemistry & NEET Biology revision decks.
// Brings core revision decks from 2–5 cards up to 8–14+ comprehensive cards!

export const EXTRA_CARDS_BY_DECK = [
  // ================= PHYSICS CLASS 12 (Boards + JEE + NEET) =================
  {
    subject: "Physics", levelClass: "12", title: "Electric Charges and Fields", isNeet: true,
    extra: [
      { q: "Quantization & conservation of charge", a: "q = ±ne (e = 1.6×10⁻¹⁹ C). Total charge in an isolated system is strictly conserved.", tag: "NEET + Boards" },
      { q: "Electric field inside a hollow charged conductor", a: "Always ZERO (electrostatic shielding). All excess charge resides on the outer surface.", tag: "NEET + Boards" },
      { q: "Torque & PE of electric dipole in uniform E", a: "τ = pE sinθ (vector: p × E). U = −pE cosθ = −p·E (min at θ = 0°).", tag: "NEET + JEE" },
      { q: "Electric field on axis of a charged ring", a: "E = kQx / (R² + x²)^(3/2). Maximum at x = ±R/√2.", tag: "NEET + JEE" },
      { q: "Solid sphere E (inside vs outside)", a: "Outside (r ≥ R): kQ/r². Inside (r < R): kQr/R³ (linear in r!).", tag: "NEET + JEE" }
    ]
  },
  {
    subject: "Physics", levelClass: "12", title: "Electrostatic Potential and Capacitance", isNeet: true,
    extra: [
      { q: "Potential inside a hollow conducting sphere", a: "Constant everywhere and equal to surface potential: V = kQ/R.", tag: "NEET + Boards" },
      { q: "Equipotential surface properties", a: "Work done moving charge along surface = 0. E is always ⊥ to surface. Never intersect.", tag: "NEET + Boards" },
      { q: "Series vs Parallel capacitors", a: "Series: 1/C_eq = Σ1/Cᵢ (same Q). Parallel: C_eq = ΣCᵢ (same V).", tag: "NEET + Boards" },
      { q: "Common potential on sharing charge", a: "V_c = (C₁V₁ + C₂V₂)/(C₁ + C₂). Energy loss ΔU = ½[C₁C₂/(C₁+C₂)](V₁ − V₂)².", tag: "NEET + JEE" },
      { q: "Spherical capacitor & isolated sphere", a: "Isolated sphere: C = 4πε₀R (Earth ≈ 711 μF).", tag: "NEET" }
    ]
  },
  {
    subject: "Physics", levelClass: "12", title: "Current Electricity", isNeet: true,
    extra: [
      { q: "Resistivity temperature dependence", a: "ρ = ρ₀[1 + α(T − T₀)]. Metals: α > 0 (ρ↑). Semiconductors: α < 0 (ρ↓).", tag: "NEET + Boards" },
      { q: "Stretching a wire to n times length", a: "Volume constant ⇒ A drops by n ⇒ R_new = n² · R_old!", tag: "NEET + JEE" },
      { q: "Cells in series vs parallel", a: "Series: E_eq = ΣE, r_eq = Σr. Parallel (identical n): E_eq = E, r_eq = r/n.", tag: "NEET + Boards" },
      { q: "Max power transfer theorem", a: "Power delivered to load R is maximum when external R = internal r. P_max = E²/(4r).", tag: "NEET + JEE" },
      { q: "Bulb brightness (series vs parallel)", a: "Same voltage (parallel): lower R (higher rated W) glows brighter. Series: higher R glows brighter!", tag: "NEET" }
    ]
  },
  {
    subject: "Physics", levelClass: "12", title: "Moving Charges and Magnetism", isNeet: true,
    extra: [
      { q: "Magnetic field at center of circular arc", a: "B = (μ₀Iθ) / (4πR), where θ is in radians. Full loop: μ₀I/(2R).", tag: "NEET + JEE" },
      { q: "Force between two parallel current wires", a: "F/L = μ₀I₁I₂/(2πd). Same direction → ATTRACT; opposite → REPEL.", tag: "NEET + Boards" },
      { q: "Cyclotron frequency", a: "f = qB / (2πm) — independent of velocity and radius (non-relativistic).", tag: "NEET" },
      { q: "Shunt formula for Ammeter", a: "S = (I_g · G) / (I − I_g). Voltmeter series R = (V / I_g) − G.", tag: "NEET + Boards" },
      { q: "Toroid magnetic field", a: "Inside core: B = μ₀NI/(2πr). Outside & center hole: B = 0.", tag: "NEET + Boards" }
    ]
  },
  {
    subject: "Physics", levelClass: "12", title: "Magnetism and Matter", isNeet: true,
    extra: [
      { q: "Relation between μᵣ and χ", a: "μᵣ = 1 + χ (where χ = I/H = magnetic susceptibility).", tag: "NEET + Boards" },
      { q: "Curie Law & Curie-Weiss Law", a: "Paramagnetic: χ = C/T. Ferromagnetic (T > T_c): χ = C/(T − T_c).", tag: "NEET + JEE" },
      { q: "Earth's magnetic field components", a: "B_H = B cosδ, B_V = B sinδ, tanδ = B_V/B_H (δ = angle of dip).", tag: "NEET + Boards" }
    ]
  },
  {
    subject: "Physics", levelClass: "12", title: "Electromagnetic Induction", isNeet: true,
    extra: [
      { q: "Induced charge independent of time!", a: "q = ΔΦ / R = N(Φ₁ − Φ₂) / R. Does NOT depend on how fast flux changed!", tag: "NEET + JEE" },
      { q: "Mutual inductance of coaxial solenoids", a: "M = μ₀n₁n₂πr₁²l (uses inner smaller radius r₁!).", tag: "NEET + Boards" },
      { q: "Energy density of magnetic field", a: "u_B = B² / (2μ₀). Compare electric: u_E = ½ε₀E².", tag: "NEET + JEE" },
      { q: "Eddy currents uses & minimization", a: "Uses: induction furnace, maglev brakes. Reduced by laminating cores.", tag: "NEET + Boards" }
    ]
  },
  {
    subject: "Physics", levelClass: "12", title: "Alternating Current", isNeet: true,
    extra: [
      { q: "Phase angle in pure L and pure C", a: "Pure L: Voltage leads current by 90°. Pure C: Current leads voltage by 90° (ELI the ICE man).", tag: "NEET + Boards" },
      { q: "Wattless current", a: "I_wattless = I_rms sinφ. Average power = 0 in pure L or pure C (cos90° = 0).", tag: "NEET" },
      { q: "Half-power bandwidth (Δω)", a: "Δω = R / L. Quality factor Q = ω₀ / Δω = (1/R)√(L/C).", tag: "NEET + JEE" },
      { q: "Transformer power losses", a: "Copper loss (I²R), eddy currents, hysteresis, flux leakage.", tag: "NEET + Boards" }
    ]
  },
  {
    subject: "Physics", levelClass: "12", title: "Ray Optics and Optical Instruments", isNeet: true,
    extra: [
      { q: "Linear & longitudinal magnification", a: "Mirror: m = −v/u = f/(f−u). Lens: m = v/u. Power in contact: P = P₁ + P₂.", tag: "NEET + Boards" },
      { q: "Two lenses separated by distance d", a: "1/F = 1/f₁ + 1/f₂ − d/(f₁f₂).", tag: "NEET + JEE" },
      { q: "Apparent depth formula", a: "d_app = d_real / n (viewing normally from rarer medium).", tag: "NEET" },
      { q: "Compound microscope magnification", a: "M = (L/f_o)(1 + D/f_e) for near point D = 25 cm; normal ≈ −(L/f_o)(D/f_e).", tag: "NEET + Boards" },
      { q: "Critical angle relation", a: "sin i_c = 1/n (water ≈ 49°, glass ≈ 42°, diamond ≈ 24°!).", tag: "NEET" }
    ]
  },
  {
    subject: "Physics", levelClass: "12", title: "Wave Optics", isNeet: true,
    extra: [
      { q: "YDSE fringe width & intensity", a: "β = λD/d. In liquid n: β' = β/n. I = I₁ + I₂ + 2√(I₁I₂)cosφ.", tag: "NEET + JEE" },
      { q: "I_max / I_min ratio", a: "I_max/I_min = (√I₁ + √I₂)² / (√I₁ − √I₂)² = (a₁ + a₂)² / (a₁ − a₂)².", tag: "NEET + JEE" },
      { q: "Single slit diffraction width", a: "Central max angular width = 2λ/a (double of secondary maxima!).", tag: "NEET + Boards" },
      { q: "Brewster's Law & Malus Law", a: "tan i_p = n (reflected ⊥ refracted). Malus: I = I₀ cos²θ.", tag: "NEET + Boards" }
    ]
  },
  {
    subject: "Physics", levelClass: "12", title: "Dual Nature of Radiation and Matter", isNeet: true,
    extra: [
      { q: "Einstein's photoelectric equation", a: "K_max = eV₀ = hν − φ₀ = hc(1/λ − 1/λ₀). hc ≈ 12400 eV·Å.", tag: "NEET + Boards" },
      { q: "de Broglie λ of electron accelerated by V", a: "λ ≈ 12.27 / √V Å. General: λ = h / √(2mK).", tag: "NEET + JEE" },
      { q: "Momentum of photon", a: "p = E/c = h/λ. Photon rest mass = 0, neutral (undeflected by E/B).", tag: "NEET + Boards" },
      { q: "Intensity vs Frequency graphs", a: "Saturation current ∝ Intensity. Stopping potential V₀ depends linearly on ν (NOT I).", tag: "NEET" }
    ]
  },
  {
    subject: "Physics", levelClass: "12", title: "Atoms", isNeet: true,
    extra: [
      { q: "Bohr radius, velocity & energy", a: "r_n = 0.529 n²/Z Å · v_n = 2.18×10⁶ Z/n m/s · E_n = −13.6 Z²/n² eV.", tag: "NEET + Boards" },
      { q: "Spectral series of Hydrogen", a: "Lyman (UV, n₁=1) · Balmer (Visible, 2) · Paschen (IR, 3) · Brackett (4) · Pfund (5).", tag: "NEET + Boards" },
      { q: "Relation between KE, PE & Total E", a: "KE = −E, PE = 2E, |PE| = 2 KE.", tag: "NEET + JEE" },
      { q: "Max emission lines from level n", a: "Number of spectral lines = n(n − 1) / 2.", tag: "NEET" }
    ]
  },
  {
    subject: "Physics", levelClass: "12", title: "Nuclei", isNeet: true,
    extra: [
      { q: "Nuclear radius & density", a: "R = R₀ A^(1/3) (R₀ ≈ 1.2 fm). Density ≈ 2.3×10¹⁷ kg/m³ (INDEPENDENT of A!).", tag: "NEET + Boards" },
      { q: "Mass defect & Binding Energy", a: "Δm = [Zm_p + (A−Z)m_n] − M_nuc. BE = Δm × 931.5 MeV.", tag: "NEET + Boards" },
      { q: "Most stable nucleus (peak BE/A)", a: "⁵⁶Fe (~8.8 MeV/nucleon). Light nuclei fuse; heavy nuclei fission.", tag: "NEET + Boards" },
      { q: "Radioactive decay law & half-life", a: "N = N₀e^(−λt) = N₀(½)^(t/T½). T½ = 0.693/λ, mean life τ = 1/λ.", tag: "NEET + JEE" }
    ]
  },
  {
    subject: "Physics", levelClass: "12", title: "Semiconductor Electronics", isNeet: true,
    extra: [
      { q: "Mass action law", a: "n_e · n_h = n_i². Pure Si: n_e = n_h. n-type: pentavalent (P/As). p-type: trivalent (B/Al).", tag: "NEET + Boards" },
      { q: "Rectifier ripple frequency", a: "Half-wave: f_out = f_in. Full-wave: f_out = 2 f_in.", tag: "NEET" },
      { q: "Zener diode role", a: "Always operated in REVERSE breakdown as a voltage regulator.", tag: "NEET + Boards" },
      { q: "De Morgan's Theorems & Universal gates", a: "Universal gates: NAND & NOR. ¬(A·B) = ¬A + ¬B; ¬(A+B) = ¬A·¬B.", tag: "NEET + JEE" }
    ]
  },

  // ================= PHYSICS CLASS 11 (NEET + JEE + Boards) =================
  {
    subject: "Physics", levelClass: "11", title: "Units and Measurements", isNeet: true,
    extra: [
      { q: "Error propagation for Z = A^a B^b / C^c", a: "ΔZ/Z = a(ΔA/A) + b(ΔB/B) + c(ΔC/C) — errors ALWAYS add!", tag: "NEET + JEE" },
      { q: "Least count of Vernier & Screw Gauge", a: "Vernier LC = 1 MSD − 1 VSD. Screw Gauge LC = Pitch / Circular divisions.", tag: "NEET" },
      { q: "Same dimensions pairs (NEET fav!)", a: "Work = Torque = Energy | Impulse = Momentum | Pressure = Stress = Young's modulus.", tag: "NEET + Boards" },
      { q: "Significant figures rules", a: "Add/sub: fewest decimal places. Multiply/div: fewest total sig figs.", tag: "NEET" }
    ]
  },
  {
    subject: "Physics", levelClass: "11", title: "Laws of Motion", isNeet: true,
    extra: [
      { q: "Static vs Kinetic friction", a: "f_s ≤ μ_s N (self-adjusting!). f_k = μ_k N (μ_s > μ_k). Angle of repose: tanθ = μ_s.", tag: "NEET + Boards" },
      { q: "Apparent weight in lift", a: "Up accel: N = m(g + a). Down accel: m(g − a). Free fall: N = 0.", tag: "NEET" },
      { q: "Atwood machine accel & tension", a: "a = [(m₁−m₂)/(m₁+m₂)]g; T = 2m₁m₂g/(m₁+m₂).", tag: "NEET + JEE" },
      { q: "Safe car speed on banked road (no friction)", a: "v = √(rg tanθ). Flat road with friction: v_max = √(μrg).", tag: "NEET + Boards" }
    ]
  },
  {
    subject: "Physics", levelClass: "11", title: "Gravitation", isNeet: true,
    extra: [
      { q: "Variation of g (depth vs height)", a: "Height h≪R: g' = g(1 − 2h/R). Depth d: g' = g(1 − d/R). At Earth center: g = 0.", tag: "NEET + Boards" },
      { q: "Escape velocity value & relation", a: "v_e = √(2GM/R) = √(2gR) ≈ 11.2 km/s (Earth). Independent of mass & launch angle!", tag: "NEET + Boards" },
      { q: "Satellite total energy & binding energy", a: "KE = GMm/(2r), PE = −GMm/r, TE = −GMm/(2r). BE = +GMm/(2r).", tag: "NEET + JEE" },
      { q: "Weightlessness & geostationary height", a: "Geostationary: T = 24 h, h ≈ 36,000 km above equator.", tag: "NEET" }
    ]
  },
  {
    subject: "Physics", levelClass: "11", title: "Thermodynamics", isNeet: true,
    extra: [
      { q: "Work in Isothermal vs Adiabatic", a: "Isothermal: W = nRT ln(V₂/V₁). Adiabatic: W = (P₁V₁ − P₂V₂)/(γ − 1).", tag: "NEET + JEE" },
      { q: "Cp/Cv (γ) values by gas type", a: "Monoatomic: 5/3 (1.67) | Diatomic: 7/5 (1.4) | Nonlinear poly: 4/3 (1.33).", tag: "NEET + Boards" },
      { q: "Slope ratio of Adiabatic vs Isothermal PV", a: "Slope_adiabatic = γ × Slope_isothermal (adiabatic curve is steeper!).", tag: "NEET" },
      { q: "Refrigerator COP vs Carnot η", a: "η = 1 − T_C/T_H. COP β = T_C/(T_H − T_C) = (1 − η)/η.", tag: "NEET + JEE" }
    ]
  },

  // ================= CHEMISTRY CLASS 12 (Boards + JEE + NEET) =================
  {
    subject: "Chemistry", levelClass: "12", title: "Solutions", isNeet: true,
    extra: [
      { q: "Molality vs Molarity (temp effect!)", a: "Molality (m) & mole fraction are TEMP-INDEPENDENT (mass-based). Molarity (M) decreases as T↑.", tag: "NEET + Boards" },
      { q: "RLVP formula", a: "(P° − P)/P° = i·x_solute ≈ (i·n_solute)/n_solvent (dilute).", tag: "NEET + JEE" },
      { q: "Isotonic, hypertonic & hypotonic", a: "Isotonic: same π (0.9% NaCl saline). Cell shrinks in hypertonic, swells in hypotonic.", tag: "NEET" },
      { q: "Negative deviation examples", a: "CHCl₃ + acetone (H-bond!), HNO₃ + H₂O, HCl + H₂O (ΔH_mix < 0, ΔV_mix < 0).", tag: "NEET" }
    ]
  },
  {
    subject: "Chemistry", levelClass: "12", title: "Electrochemistry", isNeet: true,
    extra: [
      { q: "Anode & Cathode sign (Galvanic vs Electrolytic)", a: "Oxidation ALWAYS at Anode, Reduction at Cathode! Galvanic: Anode −. Electrolytic: Anode +.", tag: "NEET + Boards" },
      { q: "Electrolysis of aq. NaCl vs molten NaCl", a: "Molten: Na (cathode), Cl₂ (anode). Aqueous: H₂ (cathode), Cl₂ (anode), NaOH left!", tag: "NEET" },
      { q: "Faraday's constant value", a: "1 F = 96,487 ≈ 96,500 C/mol e⁻. Charge of 1 mol e⁻.", tag: "NEET + Boards" },
      { q: "H₂-O₂ fuel cell efficiency", a: "~70% (far higher than thermal plants ~40%), byproduct is pure water!", tag: "NEET + Boards" }
    ]
  },
  {
    subject: "Chemistry", levelClass: "12", title: "Chemical Kinetics", isNeet: true,
    extra: [
      { q: "Time for 99.9% completion (1st order)", a: "t_99.9% ≈ 10 × t_½! t_99% ≈ 6.64 × t_½, t_75% = 2 × t_½.", tag: "NEET + JEE" },
      { q: "Units of k for n-th order reaction", a: "(mol L⁻¹)^(1−n) s⁻¹. 0th: mol L⁻¹ s⁻¹. 1st: s⁻¹. 2nd: L mol⁻¹ s⁻¹.", tag: "NEET + Boards" },
      { q: "Effect of catalyst on kinetics", a: "Lowers Ea for BOTH forward & reverse → speeds up equilibrium, NO change in ΔH or K!", tag: "NEET + Boards" },
      { q: "Pseudo-first-order example", a: "Acid hydrolysis of ester or cane sugar inversion (H₂O in huge excess).", tag: "NEET" }
    ]
  },
  {
    subject: "Chemistry", levelClass: "12", title: "Coordination Compounds", isNeet: true,
    extra: [
      { q: "Chelate effect & polydentate ligands", a: "EDTA⁴⁻ is hexadentate (6 donor atoms). Chelate rings boost stability!", tag: "NEET + Boards" },
      { q: "EAN (Effective Atomic Number) rule", a: "EAN = Z − O.S. + 2×CN. Often equals next noble gas (e.g. [Fe(CN)₆]⁴⁻ = 36 = Kr).", tag: "NEET + JEE" },
      { q: "Ambidentate ligand examples", a: "NO₂⁻ (N/O), SCN⁻ (S/N), CN⁻ (C/N) → cause linkage isomerism!", tag: "NEET" },
      { q: "VBT shapes for CN = 4 vs CN = 6", a: "CN 4: sp³ (tetrahedral) or dsp² (sq planar). CN 6: d²sp³ (inner) or sp³d² (outer).", tag: "NEET + Boards" }
    ]
  },
  {
    subject: "Chemistry", levelClass: "12", title: "Aldehydes, Ketones and Carboxylic Acids", isNeet: true,
    extra: [
      { q: "HVZ (Hell-Volhard-Zelinsky) reaction", a: "Carboxylic acid with α-H + X₂/Red P → α-halo carboxylic acid.", tag: "NEET + Boards" },
      { q: "Rosenmund & Stephen reductions", a: "Rosenmund: RCOCl + H₂/Pd-BaSO₄ → RCHO. Stephen: RCN + SnCl₂/HCl → RCHO.", tag: "NEET + JEE" },
      { q: "Etard reaction", a: "Toluene + CrO₂Cl₂ (chromyl chloride) → Benzaldehyde.", tag: "NEET" },
      { q: "Acidic strength with EWGs on benzoic acid", a: "−NO₂ > −CN > −F > −Cl > H > −CH₃ > −OH > −OCH₃ (ortho effect boosts o-benzoic!).", tag: "NEET + JEE" }
    ]
  },
  {
    subject: "Chemistry", levelClass: "12", title: "Biomolecules", isNeet: true,
    extra: [
      { q: "Reducing vs Non-reducing sugars", a: "All monosaccharides + maltose + lactose = REDUCING. Sucrose = NON-reducing!", tag: "NEET + Boards" },
      { q: "DNA vs RNA bases", a: "DNA: A, T, G, C (deoxyribose). RNA: A, U, G, C (ribose).", tag: "NEET + Boards" },
      { q: "Fat-soluble vs Water-soluble vitamins", a: "Fat: A, D, E, K (stored in liver). Water: B complex & C (must take daily!).", tag: "NEET" },
      { q: "Denaturation of protein", a: "Destroys 2° & 3° structure (H-bonds/coiling); **1° peptide sequence stays intact!**", tag: "NEET + Boards" }
    ]
  },

  // ================= CHEMISTRY CLASS 11 (NEET + JEE + Boards) =================
  {
    subject: "Chemistry", levelClass: "11", title: "Chemical Bonding and Molecular Structure", isNeet: true,
    extra: [
      { q: "Bond order of O₂, O₂⁺, O₂⁻, O₂²⁻", a: "O₂⁺ = 2.5 | O₂ = 2.0 (paramag!) | O₂⁻ = 1.5 | O₂²⁻ = 1.0 (diamag!).", tag: "NEET + JEE" },
      { q: "VSEPR lone pairs & shapes (steric 4)", a: "0 LP: tetrahedral (109.5°). 1 LP (NH₃): pyramidal (107°). 2 LP (H₂O): bent (104.5°).", tag: "NEET + Boards" },
      { q: "Fajans' Rule (covalent character ↑)", a: "Small cation, large anion, high charge, pseudo-noble-gas config (d¹⁰).", tag: "NEET + JEE" },
      { q: "Zero dipole moment molecules", a: "CO₂, BF₃, CH₄, CCl₄, PCl₅, SF₆, BeCl₂ (symmetrical!).", tag: "NEET" }
    ]
  },
  {
    subject: "Chemistry", levelClass: "11", title: "Equilibrium", isNeet: true,
    extra: [
      { q: "Le Chatelier — pressure effect", a: "Increasing P shifts equilibrium to the side with FEWER moles of gas (n_g).", tag: "NEET + Boards" },
      { q: "pH of weak acid & buffer", a: "Weak acid: pH = ½(pKa − log C). Buffer: pH = pKa + log([Salt]/[Acid]).", tag: "NEET + JEE" },
      { q: "Solubility product K_sp for AB₂ & A₂B₃", a: "AB₂: K_sp = 4s³. A₂B₃: K_sp = 108s⁵. Precipitate forms if Q_sp > K_sp.", tag: "NEET + JEE" },
      { q: "Relation between Kp and Kc", a: "Kp = Kc (RT)^(Δn_g), where Δn_g = n_products(g) − n_reactants(g).", tag: "NEET + Boards" }
    ]
  },

  // ================= BIOLOGY CLASS 11 & 12 EXTRA (HIGH-YIELD NEET) =================
  {
    subject: "Biology", levelClass: "11", title: "Biological Classification", isNeet: true,
    extra: [
      { q: "Fungi 4 classes examples", a: "Phyco: Rhizopus/Mucor | Asco: Yeast/Penicillium | Basidio: Mushroom/Puccinia | Deutero: Alternaria/Trichoderma.", tag: "NEET" },
      { q: "Dinoflagellates red tide", a: "Gonyaulax multiplies rapidly releasing toxins that kill marine fishes.", tag: "NEET" },
      { q: "Cyanobacteria heterocysts", a: "Special thick-walled cells in Nostoc & Anabaena for atmospheric N₂ fixation.", tag: "NEET" },
      { q: "Mycoplasma key fact", a: "Smallest living cells, completely LACK cell wall, survive without oxygen!", tag: "NEET" }
    ]
  },
  {
    subject: "Biology", levelClass: "11", title: "Cell: The Unit of Life", isNeet: true,
    extra: [
      { q: "Lysosomes enzymes", a: "Acid hydrolases (lipases, proteases, carbohydrases) — active at acidic pH ~5.", tag: "NEET" },
      { q: "Chromosome centromere types", a: "Metacentric (V), Sub-metacentric (L), Acrocentric (J), Telocentric (I).", tag: "NEET + Boards" },
      { q: "Plastid types", a: "Chloroplast (green), Chromoplast (carotenoids), Leucoplast: Amylo (starch), Elaio (oil), Aleuro (protein).", tag: "NEET" },
      { q: "Nucleolus function", a: "Non-membranous site for active ribosomal RNA (rRNA) synthesis.", tag: "NEET + Boards" }
    ]
  },
  {
    subject: "Biology", levelClass: "11", title: "Photosynthesis in Higher Plants", isNeet: true,
    extra: [
      { q: "Action vs Absorption spectrum", a: "Max photosynthesis in Blue & Red light (Chl-a is chief pigment; Chl-b, xanthophyll, carotenoids = accessory).", tag: "NEET" },
      { q: "ATP & NADPH per 1 glucose in C₃ vs C₄", a: "C₃: 18 ATP + 12 NADPH. C₄: 30 ATP + 12 NADPH (extra 12 ATP in bundle sheath loop).", tag: "NEET" },
      { q: "Blackman's Law of Limiting Factors", a: "Rate is governed by the factor nearest to its minimum value (CO₂ is major limiting factor in C₃!).", tag: "NEET + Boards" },
      { q: "Photorespiration organelles", a: "Occurs in C₃ plants only: Chloroplast → Peroxisome → Mitochondria (wastes ATP, no sugar!).", tag: "NEET" }
    ]
  },
  {
    subject: "Biology", levelClass: "11", title: "Cell Cycle and Cell Division", isNeet: true,
    extra: [
      { q: "G₀ (quiescent) phase example", a: "Heart cells & neurons stay metabolically active in G₀ without dividing.", tag: "NEET + Boards" },
      { q: "Anaphase I vs Anaphase II", a: "Anaphase I: homologous chromosomes separate (reductional). Anaphase II: sister chromatids split.", tag: "NEET" },
      { q: "Cytokinesis in plant vs animal", a: "Plant: cell plate (centrifugal). Animal: cleavage furrow (centripetal).", tag: "NEET + Boards" }
    ]
  },
  {
    subject: "Biology", levelClass: "12", title: "Principles of Inheritance and Variation", isNeet: true,
    extra: [
      { q: "Incomplete dominance vs Codominance", a: "Incomplete (Snapdragon): 1:2:1 pink! Codominance (ABO IᴬIᴮ): both alleles fully expressed.", tag: "NEET + Boards" },
      { q: "Sex determination types", a: "XY (humans, Drosophila), ZW (birds), XO (grasshopper), Haplo-diploid (honeybee!).", tag: "NEET" },
      { q: "Mendelian vs Chromosomal disorders", a: "Mendelian: Haemophilia, Sickle-cell, PKU, Thalassemia. Chromosomal: Down (47, +21), Turner (45, XO), Klinefelter (47, XXY).", tag: "NEET + Boards" },
      { q: "Linkage & recombination (Morgan)", a: "Tight linkage → low recombination. Loose linkage (far apart on chromosome) → high recombination (max 50%).", tag: "NEET" }
    ]
  },
  {
    subject: "Biology", levelClass: "12", title: "Molecular Basis of Inheritance", isNeet: true,
    extra: [
      { q: "DNA length in human diploid cell", a: "6.6×10⁹ bp × 0.34 nm ≈ 2.2 meters! Wrapped around histone octamer (H2A, H2B, H3, H4 × 2) = nucleosome.", tag: "NEET" },
      { q: "Lac operon structural genes", a: "z: β-galactosidase | y: permease | a: transacetylase. Induced by lactose (allolactose).", tag: "NEET + Boards" },
      { q: "DNA polymerase direction & strands", a: "Synthesizes 5'→3' only! Leading = continuous; Lagging = Okazaki fragments joined by DNA ligase.", tag: "NEET + Boards" },
      { q: "Genetic code properties", a: "Triplet, nearly universal, degenerate, non-overlapping, commaless, unambiguous.", tag: "NEET" }
    ]
  },
  {
    subject: "Biology", levelClass: "12", title: "Biotechnology: Principles and Processes", isNeet: true,
    extra: [
      { q: "PCR 3 steps & temperatures", a: "1) Denaturation (~94°C) → 2) Annealing (~50–65°C) → 3) Extension (~72°C, Taq polymerase!).", tag: "NEET + Boards" },
      { q: "Gel electrophoresis", a: "DNA (−ve) moves toward ANODE (+ve) through agarose gel; smaller fragments travel farthest!", tag: "NEET" },
      { q: "Insertional inactivation", a: "Recombinants lose β-gal activity → WHITE colonies; non-recombinants stay BLUE (chromogenic substrate).", tag: "NEET" },
      { q: "Making host cell competent", a: "Divalent cation Ca²⁺ + ice → heat shock (42°C) → ice. Also: gene gun (Au/W), microinjection.", tag: "NEET + Boards" }
    ]
  },

  // ================= MATHS CLASS 11 & 12 EXTRA =================
  {
    subject: "Mathematics", levelClass: "12", title: "Integrals",
    extra: [
      { q: "Walli's Formula (0 to π/2)", a: "∫sinⁿx dx = [(n−1)(n−3)... / n(n−2)...] × (π/2 if n even, else 1).", tag: "JEE" },
      { q: "Queen's property (0 to 2a)", a: "If f(2a−x) = f(x): 2∫[0→a] f(x)dx. If f(2a−x) = −f(x): 0!", tag: "Boards + JEE" },
      { q: "Standard root integrals", a: "∫dx/√(a²−x²) = sin⁻¹(x/a). ∫dx/(x²+a²) = (1/a)tan⁻¹(x/a).", tag: "Boards" },
      { q: "∫[0→π/2] ln(sin x) dx", a: "Classic value = −(π/2) ln 2!", tag: "JEE" }
    ]
  },
  {
    subject: "Mathematics", levelClass: "12", title: "Matrices",
    extra: [
      { q: "Idempotent, Nilpotent & Involutory", a: "Idempotent: A² = A. Nilpotent: Aᵏ = O. Involutory: A² = I.", tag: "JEE" },
      { q: "Trace properties", a: "tr(A + B) = tr(A) + tr(B), tr(AB) = tr(BA), tr(A) = sum of eigenvalues.", tag: "JEE" },
      { q: "Unique decomposition into sym + skew", a: "A = ½(A + Aᵀ) + ½(A − Aᵀ).", tag: "Boards + JEE" }
    ]
  },
  {
    subject: "Mathematics", levelClass: "12", title: "Determinants",
    extra: [
      { q: "Area of triangle via determinant", a: "½ |det([x₁,y₁,1],[x₂,y₂,1],[x₃,y₃,1])| — collinear iff det = 0.", tag: "Boards" },
      { q: "Inverse of diagonal matrix", a: "diag(a, b, c)⁻¹ = diag(1/a, 1/b, 1/c), valid if none is 0.", tag: "JEE" },
      { q: "det(A⁻¹) & det(Aᵀ)", a: "det(A⁻¹) = 1/det(A) and det(Aᵀ) = det(A).", tag: "Boards + JEE" }
    ]
  },
  {
    subject: "Mathematics", levelClass: "12", title: "Probability",
    extra: [
      { q: "Conditional probability & Independence", a: "P(A|B) = P(A∩B)/P(B). Independent iff P(A∩B) = P(A)·P(B).", tag: "Boards + JEE" },
      { q: "Binomial distribution mean & variance", a: "Mean μ = np, Variance σ² = npq (q = 1 − p). Note: μ > σ²!", tag: "Boards + JEE" },
      { q: "Bayes' Theorem formula", a: "P(Eᵢ|A) = [P(Eᵢ)P(A|Eᵢ)] / Σ[P(Eₖ)P(A|Eₖ)].", tag: "Boards + JEE" }
    ]
  },

  // ================= ENGLISH EXTRA =================
  {
    subject: "English", levelClass: "12", title: "The Last Lesson",
    extra: [
      { q: "What did Franz notice unusual about school?", a: "Complete Sunday-like silence, elders on back benches, M. Hamel in his ceremonial green coat & frilled shirt.", tag: "Boards" },
      { q: "Why did Franz skip learning participles?", a: "Warm sunny day, chirping birds & Prussian soldiers drilling looked tempting — he kept postponing learning!", tag: "Boards" },
      { q: "M. Hamel's key metaphor for language", a: "When people are enslaved, holding fast to their language is like having the 'key to their prison'.", tag: "Boards" }
    ]
  },
  {
    subject: "English", levelClass: "12", title: "My Mother at Sixty-Six",
    extra: [
      { q: "Contrast inside vs outside the car", a: "Inside: pale, dozing, aging mother (decay/fear). Outside: young trees sprinting & merry children (youth/energy).", tag: "Boards" },
      { q: "Poet's parting words & mood", a: "'See you soon, Amma' + repeated smiling — masking deep childhood fear of losing her mother.", tag: "Boards" },
      { q: "Poet name & meter", a: "Kamala Das — single continuous sentence (enjambment) mirroring flowing stream of thought.", tag: "Boards" }
    ]
  }
];

// Dedicated NEW cross-subject NEET & Revision decks (guarantees Physics, Chemistry & Biology all have rich NEET decks!)
export const DEDICATED_NEET_DECKS = [
  {
    subject: "Physics",
    levelClass: "11",
    title: "NEET Physics Rapid-Fire Pack (Class 11)",
    isNeet: true,
    aliases: ["NEET Physics 11"],
    cards: [
      { q: "Dimensional formula of Universal Gravitation G", a: "[M⁻¹ L³ T⁻²]. Check: G = Fr²/(m₁m₂).", tag: "NEET" },
      { q: "Max height vs Range ratio at angle θ", a: "H / R = (tan θ) / 4. Equal (H = R) at tanθ = 4 (≈ 76°).", tag: "NEET" },
      { q: "Work done by centripetal force", a: "Always ZERO (force is ⊥ to instantaneous velocity).", tag: "NEET" },
      { q: "Conservative vs Non-conservative force", a: "Conservative (gravity, spring, electrostatic): closed-loop work = 0. Non-conservative (friction): path-dependent.", tag: "NEET" },
      { q: "Escape speed from Moon vs Earth", a: "Earth ≈ 11.2 km/s | Moon ≈ 2.4 km/s (low gravity → no atmosphere!).", tag: "NEET" },
      { q: "Bernoulli equation assumptions", a: "Ideal fluid: steady, incompressible, non-viscous, irrotational flow.", tag: "NEET" },
      { q: "Excess pressure: drop vs soap bubble", a: "Liquid drop (1 surface): 2T/R. Soap bubble (2 surfaces): 4T/R.", tag: "NEET" },
      { q: "Wien's displacement law", a: "λ_m · T = b ≈ 2.9 × 10⁻³ m·K (hotter stars look bluer!).", tag: "NEET" },
      { q: "Stefan-Boltzmann law", a: "P = eσAT⁴ (doubling absolute temp T makes radiation 16×!).", tag: "NEET" },
      { q: "Speed of sound in gas (Laplace)", a: "v = √(γP/ρ) = √(γRT/M). Humid air > dry air (lower density!).", tag: "NEET" },
      { q: "Beats frequency formula", a: "f_beat = |f₁ − f₂|. Waxing a prong ↓ frequency; filing a prong ↑ frequency.", tag: "NEET" },
      { q: "SHM acceleration & max speed", a: "a = −ω²x (max at extremes). v_max = Aω (at mean position).", tag: "NEET" }
    ]
  },
  {
    subject: "Physics",
    levelClass: "12",
    title: "NEET Physics Rapid-Fire Pack (Class 12)",
    isNeet: true,
    aliases: ["NEET Physics 12"],
    cards: [
      { q: "Coulomb force in medium of dielectric K", a: "F_med = F_air / K (e.g. water K ≈ 80 weakens force 80×!).", tag: "NEET" },
      { q: "Work done moving charge in electric field", a: "W = qΔV. Zero on equipotential surface or closed path.", tag: "NEET" },
      { q: "Color code of resistor (BB ROY...)", a: "0 Black, 1 Brown, 2 Red, 3 Orange, 4 Yellow, 5 Green, 6 Blue, 7 Violet, 8 Grey, 9 White.", tag: "NEET" },
      { q: "Kirchhoff's junction & loop conservation", a: "KCL = conservation of charge. KVL = conservation of energy.", tag: "NEET" },
      { q: "Meter bridge balance condition", a: "R / S = l / (100 − l) (works on balanced Wheatstone principle).", tag: "NEET" },
      { q: "Lenz's law conservation principle", a: "Conservation of energy (induced emf opposes cause).", tag: "NEET" },
      { q: "Transformer step-up vs step-down", a: "Step-up: N_s > N_p ⇒ V_s > V_p, I_s < I_p (power same!).", tag: "NEET" },
      { q: "Lens power in Dioptre", a: "P = 1/f(in meters) = 100/f(in cm). Convex +, Concave −.", tag: "NEET" },
      { q: "Angular dispersion & dispersive power", a: "ω = (δ_v − δ_r) / δ_y = (n_v − n_r) / (n_y − 1).", tag: "NEET" },
      { q: "Optical path in medium n", a: "L_opt = n × L_geom. Shift = (n − 1)t.", tag: "NEET" },
      { q: "Alpha, Beta⁻ & Gamma decay effect on (Z, A)", a: "α: (Z−2, A−4). β⁻: (Z+1, A). γ: no change in Z or A.", tag: "NEET" },
      { q: "Intrinsic vs Extrinsic semiconductor T effect", a: "Conductivity ↑ rapidly with T because covalent bonds break (α < 0).", tag: "NEET" }
    ]
  },
  {
    subject: "Chemistry",
    levelClass: "11",
    title: "NEET Chemistry Rapid-Fire Pack (Class 11)",
    isNeet: true,
    aliases: ["NEET Chemistry 11"],
    cards: [
      { q: "Quantum numbers (n, l, m, s) quick rule", a: "n≥1 · l = 0..n−1 · m = −l..+l · s = ±½. Orbitals in shell = n², max e⁻ = 2n².", tag: "NEET" },
      { q: "Aufbau energy order rule", a: "(n + l) rule! Lower (n+l) fills first; tie → lower n fills first (4s before 3d!).", tag: "NEET" },
      { q: "Heisenberg Uncertainty Principle", a: "Δx · Δp ≥ h / (4π) ⇒ Δx · Δv ≥ h / (4πm).", tag: "NEET" },
      { q: "Hybridisation shortcut", a: "H = ½[V + M − C + A] (V=valence e⁻ central, M=monovalent, C=cation, A=anion).", tag: "NEET" },
      { q: "Isoelectronic species radius trend", a: "More −ve charge ⇒ BIGGER radius: N³⁻ > O²⁻ > F⁻ > Na⁺ > Mg²⁺ > Al³⁺.", tag: "NEET" },
      { q: "Spontaneity condition (ΔG = ΔH − TΔS)", a: "ΔH−, ΔS+: always spontaneous! ΔH+, ΔS−: never! Same signs: depends on T.", tag: "NEET" },
      { q: "Ideal gas vs Real gas compressibility Z", a: "Z = PV/(nRT). Ideal: Z = 1. Z < 1: attraction dominates. Z > 1: repulsion dominates.", tag: "NEET" },
      { q: "Markovnikov vs Anti-Markovnikov (Kharasch)", a: "HBr alone: H to more-H carbon. HBr + peroxide: Br to more-H carbon (radical, HBr ONLY!).", tag: "NEET" },
      { q: "Hückel aromaticity rule", a: "Cyclic, planar, fully conjugated, (4n + 2) π electrons (2, 6, 10, 14…).", tag: "NEET" },
      { q: "Carbocation stability order", a: "Benzyl ≈ Allyl > 3° > 2° > 1° > CH₃⁺ (hyperconjugation + resonance!).", tag: "NEET" }
    ]
  },
  {
    subject: "Chemistry",
    levelClass: "12",
    title: "NEET Chemistry Rapid-Fire Pack (Class 12)",
    isNeet: true,
    aliases: ["NEET Chemistry 12"],
    cards: [
      { q: "Lanthanoids common oxidation state", a: "+3 is most common! Ce shows +4 (oxidizing), Eu & Yb show +2 (reducing).", tag: "NEET" },
      { q: "Color of K₂Cr₂O₇ vs KMnO₄", a: "K₂Cr₂O₇: orange (Cr⁶⁺, diamagnetic!). KMnO₄: dark purple (Mn⁷⁺, d⁰, charge transfer!).", tag: "NEET" },
      { q: "Carbylamine (Isocyanide) test", a: "ONLY 1° amines (aliphatic or aromatic) + CHCl₃/alc. KOH → foul-smelling R–NC!", tag: "NEET" },
      { q: "Hinsberg test (1°, 2°, 3° amines)", a: "1°: soluble in alkali. 2°: insoluble ppt. 3°: no reaction!", tag: "NEET" },
      { q: "Gabriel phthalimide synthesis limit", a: "Gives pure 1° aliphatic amines ONLY (cannot make aniline — aryl halide resists SN2!).", tag: "NEET" },
      { q: "Hoffmann bromamide degradation", a: "RCONH₂ + Br₂/KOH → RNH₂ (1 carbon LESS than amide!).", tag: "NEET" },
      { q: "Wurtz & Fittig reactions", a: "Wurtz: 2 RX + 2Na → R–R. Fittig: 2 ArX + 2Na → Ar–Ar (dry ether).", tag: "NEET" },
      { q: "Friedel-Crafts fails on?", a: "Aniline (forms salt with AlCl₃) and nitrobenzene (strongly deactivated!).", tag: "NEET" },
      { q: "Essential amino acids count", a: "10 essential amino acids (PVT TIM HALL — must come from diet!).", tag: "NEET" },
      { q: "Mutarotation & anomers", a: "α-D-glucose and β-D-glucose differ at C-1 (anomeric carbon).", tag: "NEET" }
    ]
  }
];
