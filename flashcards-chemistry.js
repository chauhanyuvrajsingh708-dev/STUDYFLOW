// Crisp & Concise Chemistry Flashcards (Boards + JEE Combined)

export const CHEMISTRY_FLASHCARDS = [
  // === CLASS 12 CBSE / BOARDS + JEE ===
  {
    subject: "Chemistry",
    levelClass: "12",
    title: "Solutions",
    cards: [
      { q: "Raoult's Law & ideal solutions", a: "P_A = P°_A x_A. Ideal: ΔH_mix = 0, ΔV_mix = 0 (e.g. benzene + toluene).", tag: "Boards + JEE" },
      { q: "4 Colligative properties", a: "RLVP, ΔT_b = iK_b m, ΔT_f = iK_f m, π = iCRT (all depend on particle count!).", tag: "Boards + JEE" },
      { q: "van 't Hoff factor (i)", a: "Dissociation: i = 1 + α(n − 1). Association: i = 1 − α(1 − 1/n).", tag: "Boards + JEE" },
      { q: "Henry's Law", a: "p = K_H · x. Higher T ⇒ higher K_H ⇒ lower gas solubility.", tag: "Boards" },
      { q: "Positive vs Negative deviation azeotropes", a: "+ve: min boiling (ethanol + water). −ve: max boiling (HNO₃ + water).", tag: "JEE" }
    ]
  },
  {
    subject: "Chemistry",
    levelClass: "12",
    title: "Electrochemistry",
    cards: [
      { q: "Nernst equation (298 K)", a: "E_cell = E°_cell − (0.0591/n) log Q. At equilibrium: E_cell = 0.", tag: "Boards + JEE" },
      { q: "Gibbs energy & equilibrium constant", a: "ΔG° = −nFE°_cell = −2.303 RT log K_c.", tag: "Boards + JEE" },
      { q: "Kohlrausch's Law", a: "Λ°_m = ν₊λ°₊ + ν₋λ°₋ (used to find Λ°_m of weak electrolytes).", tag: "Boards + JEE" },
      { q: "Faraday's 1st Law", a: "m = ZIt = (E_eq × I × t) / 96500.", tag: "Boards + JEE" },
      { q: "Dilution effect on κ vs Λ_m", a: "Conductivity κ ↓ (fewer ions/vol). Molar conductivity Λ_m ↑.", tag: "JEE" }
    ]
  },
  {
    subject: "Chemistry",
    levelClass: "12",
    title: "Chemical Kinetics",
    aliases: ["Chemical Kinetics (Radioactivity & Parallel Reactions)"],
    cards: [
      { q: "Zero-order rate & t½", a: "[A] = [A]₀ − kt; t½ = [A]₀/(2k). Units of k: mol L⁻¹ s⁻¹.", tag: "Boards + JEE" },
      { q: "First-order rate & t½", a: "k = (2.303/t) log([A]₀/[A]); t½ = 0.693/k (independent of [A]₀!).", tag: "Boards + JEE" },
      { q: "Arrhenius equation", a: "k = A e^(−Ea/RT); log(k₂/k₁) = (Ea/2.303R)(1/T₁ − 1/T₂).", tag: "Boards + JEE" },
      { q: "Order vs Molecularity", a: "Order: experimental, can be 0/fraction. Molecularity: theoretical, integer 1–3.", tag: "Boards" },
      { q: "Parallel first-order reactions", a: "k_eff = k₁ + k₂, t½ = 0.693/(k₁ + k₂). Product ratio = k₁/k₂.", tag: "JEE" }
    ]
  },
  {
    subject: "Chemistry",
    levelClass: "12",
    title: "The d- and f-Block Elements",
    aliases: ["d- and f-Block Elements"],
    cards: [
      { q: "Why transition metals form coloured ions?", a: "Partially filled d-orbitals allow d–d electronic transitions in visible light.", tag: "Boards" },
      { q: "Spin-only magnetic moment", a: "μ = √[n(n + 2)] BM, where n = unpaired electrons.", tag: "Boards + JEE" },
      { q: "Lanthanoid contraction cause & effect", a: "Poor shielding of 4f electrons ⇒ Zr ≈ Hf size & similar properties.", tag: "Boards + JEE" },
      { q: "KMnO₄ oxidation colour change", a: "Acidic: purple → colourless (Mn²⁺). Basic/neutral: → MnO₂ (brown).", tag: "Boards + JEE" },
      { q: "Exceptions in 3d config", a: "Cr: [Ar] 3d⁵4s¹ | Cu: [Ar] 3d¹⁰4s¹ (extra stability of half/full d).", tag: "Boards + JEE" }
    ]
  },
  {
    subject: "Chemistry",
    levelClass: "12",
    title: "Coordination Compounds",
    aliases: ["Coordination Chemistry (Isomerism & CFT)"],
    cards: [
      { q: "CFSE & Spectrochemical series", a: "I⁻ < Br⁻ < Cl⁻ < F⁻ < H₂O < NH₃ < en < CN⁻ < CO (strong field → low spin).", tag: "Boards + JEE" },
      { q: "Octahedral vs Tetrahedral Δ", a: "Δ_t = (4/9) Δ_o. Tetrahedral complexes are almost always high-spin.", tag: "JEE" },
      { q: "Geometrical isomers (MA₂B₂ vs M(AA)₂B₂)", a: "Square planar MA₂B₂: cis/trans. Octahedral M(AA)₂B₂: cis is optically active!", tag: "JEE" },
      { q: "Hybridisation of [Ni(CN)₄]²⁻ vs [NiCl₄]²⁻", a: "[Ni(CN)₄]²⁻: dsp² square planar, diamagnetic. [NiCl₄]²⁻: sp³ tetrahedral, paramagnetic.", tag: "Boards + JEE" }
    ]
  },
  {
    subject: "Chemistry",
    levelClass: "12",
    title: "Haloalkanes and Haloarenes",
    cards: [
      { q: "SN1 vs SN2 kinetics & stereo", a: "SN1: 2 steps, carbocation, 3°>2°>1°, racemic. SN2: 1 step, 1°>2°>3°, inversion.", tag: "Boards + JEE" },
      { q: "Best solvents for SN1 & SN2", a: "SN1: polar protic (H₂O, ROH). SN2: polar aprotic (DMSO, acetone, DMF).", tag: "JEE" },
      { q: "Why aryl halides resist SN reactions?", a: "Resonance (partial double C–X bond), sp² carbon, phenyl cation unstable.", tag: "Boards" },
      { q: "Saytzeff / Zaitsev Rule", a: "In E2 elimination, more substituted alkene is the major product.", tag: "Boards + JEE" }
    ]
  },
  {
    subject: "Chemistry",
    levelClass: "12",
    title: "Alcohols, Phenols and Ethers",
    cards: [
      { q: "Lucas test (conc. HCl + ZnCl₂)", a: "3°: instant turbidity | 2°: 5 min | 1°: no turbidity at room temp.", tag: "Boards + JEE" },
      { q: "Why phenol is more acidic than alcohol?", a: "Phenoxide ion is resonance-stabilized. EWG (–NO₂) ↑ acidity.", tag: "Boards + JEE" },
      { q: "Reimer-Tiemann vs Kolbe's reaction", a: "Reimer-Tiemann (CHCl₃/NaOH): salicylaldehyde. Kolbe (CO₂/NaOH): salicylic acid.", tag: "Boards + JEE" },
      { q: "Williamson ether synthesis rule", a: "Use 1° alkyl halide + alkoxide (3° halide undergoes elimination!).", tag: "JEE" }
    ]
  },
  {
    subject: "Chemistry",
    levelClass: "12",
    title: "Aldehydes, Ketones and Carboxylic Acids",
    aliases: ["Named Organic Reactions (Aldol, Cannizzaro, Grignard)"],
    cards: [
      { q: "Tollens' & Fehling's tests", a: "Aldehydes give silver mirror (Tollens) & red ppt (Fehling; benzaldehyde fails Fehling!).", tag: "Boards + JEE" },
      { q: "Iodoform test (I₂/NaOH)", a: "Positive for CH₃–CO– or CH₃–CH(OH)– groups → yellow CHI₃ ppt.", tag: "Boards + JEE" },
      { q: "Aldol vs Cannizzaro", a: "Aldol: HAS α-H → β-hydroxy carbonyl. Cannizzaro: NO α-H → alcohol + acid salt.", tag: "Boards + JEE" },
      { q: "Clemmensen vs Wolff-Kishner", a: "Both convert C=O → CH₂. Clemmensen: acid (Zn-Hg/HCl). WK: base (N₂H₄/KOH).", tag: "JEE" }
    ]
  },
  {
    subject: "Chemistry",
    levelClass: "12",
    title: "Amines",
    aliases: ["Organic Compounds Containing Nitrogen"],
    cards: [
      { q: "Basicity in aqueous solution (methyl vs ethyl)", a: "Methyl: 2° > 1° > 3° > NH₃. Ethyl: 2° > 3° > 1° > NH₃.", tag: "Boards + JEE" },
      { q: "Hinsberg test (C₆H₅SO₂Cl)", a: "1°: soluble in KOH. 2°: insoluble in KOH. 3°: no reaction.", tag: "Boards + JEE" },
      { q: "Carbylamine test (isocyanide)", a: "ONLY 1° amines (aliphatic/aromatic) + CHCl₃/KOH → foul smell.", tag: "Boards + JEE" },
      { q: "Sandmeyer vs Gattermann", a: "ArN₂⁺Cl⁻ + CuCl/HCl → ArCl (Sandmeyer) vs Cu powder/HCl (Gattermann).", tag: "Boards + JEE" }
    ]
  },
  {
    subject: "Chemistry",
    levelClass: "12",
    title: "Biomolecules",
    cards: [
      { q: "Reducing vs non-reducing sugars", a: "Reducing: glucose, fructose, maltose, lactose. Non-reducing: sucrose.", tag: "Boards + JEE" },
      { q: "Essential vs zwitterion", a: "Amino acids exist as dipolar zwitterions at isoelectric point (pI).", tag: "Boards + JEE" },
      { q: "DNA vs RNA bases", a: "DNA: A, T, G, C (deoxyribose). RNA: A, U, G, C (ribose).", tag: "Boards" },
      { q: "Protein denaturation", a: "Breaks 2°, 3°, 4° structures; 1° peptide chain stays intact.", tag: "Boards" }
    ]
  },
  // === CLASS 12 JEE EXTRA ===
  {
    subject: "Chemistry",
    levelClass: "12",
    title: "Solid State & Surface Chemistry (JEE Advanced)",
    isJee: true,
    cards: [
      { q: "Atoms per unit cell (Z) & Packing efficiency", a: "SC: Z=1 (52.4%) | BCC: Z=2 (68%) | FCC: Z=4 (74%).", tag: "JEE" },
      { q: "Density of crystal", a: "ρ = (Z × M) / (a³ × N_A).", tag: "JEE" },
      { q: "Schottky vs Frenkel defect", a: "Schottky: missing cation+anion pair, density ↓. Frenkel: ion shifts to interstitial, density same.", tag: "JEE" },
      { q: "Hardy-Schulze Rule (coagulation)", a: "Higher charge on counter-ion ⇒ greater flocculating power (Al³⁺ > Ba²⁺ > Na⁺).", tag: "JEE" }
    ]
  },
  {
    subject: "Chemistry",
    levelClass: "12",
    title: "Qualitative Inorganic Salt Analysis",
    isJee: true,
    cards: [
      { q: "Brown ring test (NO₃⁻)", a: "Fe²⁺ + NO + H₂SO₄ → [Fe(H₂O)₅(NO)]²⁺ brown ring at junction.", tag: "JEE" },
      { q: "Group II vs IV cation reagents", a: "Group II: H₂S + dil. HCl. Group IV: H₂S + NH₄OH (higher S²⁻).", tag: "JEE" },
      { q: "Chromyl chloride test (Cl⁻)", a: "Red vapours of CrO₂Cl₂ confirm ionic chlorides (fails for covalent AgCl, HgCl₂).", tag: "JEE" },
      { q: "Flame colours (Li, Na, K, Ca, Ba)", a: "Li: crimson | Na: golden yellow | K: violet | Ca: brick red | Ba: apple green.", tag: "JEE" }
    ]
  },
  {
    subject: "Chemistry",
    levelClass: "12",
    title: "Polymers & Practical Organic Chemistry",
    isJee: true,
    cards: [
      { q: "Lassaigne's test (N, S, Halogens)", a: "N: Prussian blue (Fe₄[Fe(CN)₆]₃). S: violet with Na-nitroprusside.", tag: "JEE" },
      { q: "Nylon-6,6 vs Bakelite", a: "Nylon-6,6: adipic acid + HMDA (condensation). Bakelite: phenol + HCHO (thermosetting).", tag: "JEE" },
      { q: "Teflon & Buna-S monomers", a: "Teflon: CF₂=CF₂. Buna-S: 1,3-butadiene + styrene.", tag: "JEE" },
      { q: "Kjeldahl's method limitation", a: "Cannot estimate N in nitro, azo, or pyridine rings.", tag: "JEE" }
    ]
  },

  // === CLASS 11 CBSE / BOARDS + JEE ===
  {
    subject: "Chemistry",
    levelClass: "11",
    title: "Some Basic Concepts of Chemistry",
    aliases: ["Stoichiometry & Equivalent Concept (Advanced)"],
    cards: [
      { q: "Molarity (M) vs Molality (m)", a: "M = mol/L (temp-dependent). m = mol/kg solvent (temp-independent!).", tag: "Boards + JEE" },
      { q: "STP gas molar volume", a: "22.4 L at 0°C, 1 atm (22.7 L at 1 bar IUPAC).", tag: "Boards + JEE" },
      { q: "POAC & Equivalent concept", a: "Number of equivalents of all reactants & products in redox are EQUAL: N₁V₁ = N₂V₂.", tag: "JEE" },
      { q: "Limiting reagent check", a: "Compute (moles / stoichiometric coeff) for each reactant; smallest value limits.", tag: "Boards + JEE" }
    ]
  },
  {
    subject: "Chemistry",
    levelClass: "11",
    title: "Structure of Atom",
    cards: [
      { q: "Heisenberg Uncertainty Principle", a: "Δx · Δp ≥ h/(4π). Rules out fixed Bohr orbits.", tag: "Boards + JEE" },
      { q: "Nodes formula (n, l)", a: "Radial nodes = n − l − 1. Angular nodes = l. Total = n − 1.", tag: "Boards + JEE" },
      { q: "Aufbau (n + l) rule", a: "Lower (n + l) fills first; tie → lower n fills first.", tag: "Boards" },
      { q: "Quantum numbers allowed", a: "n≥1 | l: 0..n−1 | m: −l..+l | s: ±½.", tag: "Boards + JEE" }
    ]
  },
  {
    subject: "Chemistry",
    levelClass: "11",
    title: "Classification of Elements and Periodicity",
    aliases: ["Classification of Elements & Periodicity"],
    cards: [
      { q: "Across period (L→R) trends", a: "Radius ↓, IE ↑, EN ↑, metallic character ↓.", tag: "Boards" },
      { q: "Key IE exceptions (Period 2)", a: "Be > B (2s² full) and N > O (2p³ half-filled).", tag: "Boards + JEE" },
      { q: "Most negative electron gain enthalpy", a: "Cl > F (F has strong 2p inter-electronic repulsion).", tag: "Boards + JEE" },
      { q: "Isoelectronic species size", a: "Higher nuclear charge (Z) ⇒ smaller radius: O²⁻ > F⁻ > Na⁺ > Mg²⁺.", tag: "JEE" }
    ]
  },
  {
    subject: "Chemistry",
    levelClass: "11",
    title: "Chemical Bonding and Molecular Structure",
    aliases: ["Chemical Bonding"],
    cards: [
      { q: "Steric number → Geometry", a: "2: linear | 3: trig. planar | 4: tetrahedral | 5: TBP | 6: octahedral.", tag: "Boards + JEE" },
      { q: "MOT Bond Order", a: "BO = ½(N_b − N_a). BO > 0 stable; O₂ has 2 unpaired e⁻ (paramagnetic!).", tag: "Boards + JEE" },
      { q: "Fajans' Rule (covalent character)", a: "Small cation + large anion + high charge + pseudo-noble config ⇒ more covalent.", tag: "JEE" },
      { q: "Dipole moment exceptions", a: "CO₂, BF₃, CCl₄ = 0 (symmetric). NH₃ (1.47 D) > NF₃ (0.23 D).", tag: "Boards + JEE" }
    ]
  },
  {
    subject: "Chemistry",
    levelClass: "11",
    title: "Chemical Thermodynamics",
    cards: [
      { q: "1st Law (Chemistry sign)", a: "ΔU = q + w, where w = −P_ext ΔV (work ON gas is +).", tag: "Boards + JEE" },
      { q: "ΔH vs ΔU relation", a: "ΔH = ΔU + Δn_g RT.", tag: "Boards + JEE" },
      { q: "Spontaneity criterion (ΔG)", a: "ΔG = ΔH − TΔS < 0 ⇒ spontaneous; = 0 ⇒ equilibrium.", tag: "Boards + JEE" },
      { q: "Hess's Law", a: "ΔH_rxn = ΣΔH_f(products) − ΣΔH_f(reactants) = ΣBE(react) − ΣBE(prod).", tag: "JEE" }
    ]
  },
  {
    subject: "Chemistry",
    levelClass: "11",
    title: "Equilibrium",
    aliases: ["Ionic Equilibrium (Buffers, Hydrolysis & Solubility)"],
    cards: [
      { q: "Kp vs Kc", a: "Kp = Kc (RT)^Δn_g.", tag: "Boards + JEE" },
      { q: "Le Chatelier's Principle", a: "Temp ↑ favors endothermic. Pressure ↑ favors fewer gas moles.", tag: "Boards + JEE" },
      { q: "Henderson buffer equation", a: "Acidic: pH = pK_a + log([Salt]/[Acid]). Basic: pOH = pK_b + log([Salt]/[Base]).", tag: "JEE" },
      { q: "Common ion effect & K_sp", a: "Adding common ion suppresses dissociation & lowers solubility of sparingly soluble salt.", tag: "JEE" }
    ]
  },
  {
    subject: "Chemistry",
    levelClass: "11",
    title: "Redox Reactions",
    cards: [
      { q: "Oxidation vs Reduction", a: "OIL RIG: Oxidation Is Loss of e⁻ (ON ↑); Reduction Is Gain (ON ↓).", tag: "Boards" },
      { q: "Disproportionation", a: "Same element is BOTH oxidized and reduced (e.g. 2H₂O₂ → 2H₂O + O₂).", tag: "Boards + JEE" },
      { q: "n-factor of KMnO₄", a: "Acidic: 5 (→Mn²⁺) | Neutral/faint base: 3 (→MnO₂) | Strong base: 1 (→MnO₄²⁻).", tag: "JEE" }
    ]
  },
  {
    subject: "Chemistry",
    levelClass: "11",
    title: "Organic Chemistry – Basic Principles",
    aliases: ["Organic Chemistry Basics", "General Organic Chemistry (Isomerism & Resonance)", "Reaction Mechanisms & Aromaticity"],
    cards: [
      { q: "Hückel's aromaticity rule", a: "Cyclic + planar + fully conjugated + (4n + 2) π e⁻ (2, 6, 10…). 4n = anti-aromatic.", tag: "JEE" },
      { q: "Carbocation & radical stability", a: "3° > 2° > 1° > CH₃ (resonance > hyperconjugation > +I).", tag: "Boards + JEE" },
      { q: "Order of electronic effects", a: "Mesomeric (R) > Hyperconjugation (H) > Inductive (I).", tag: "JEE" },
      { q: "Optical isomerism max count", a: "2ⁿ (for n chiral carbons with no symmetry).", tag: "JEE" }
    ]
  },
  {
    subject: "Chemistry",
    levelClass: "11",
    title: "Hydrocarbons",
    cards: [
      { q: "Markovnikov vs Anti-Markovnikov", a: "HBr adds H to C with more H (Markovnikov). With peroxide (HBr only!): Anti-M.", tag: "Boards + JEE" },
      { q: "Ozonolysis shortcut", a: "Break C=C and put =O on each carbon!", tag: "Boards + JEE" },
      { q: "Lindlar vs Birch reduction", a: "Alkyne → cis-alkene (Lindlar H₂/Pd-BaSO₄); trans-alkene (Na/liq. NH₃).", tag: "JEE" },
      { q: "Directing groups in benzene", a: "EDG (–OH, –NH₂, –R): o/p & activating. EWG (–NO₂, –CHO, –CN): meta & deactivating.", tag: "Boards + JEE" }
    ]
  },
  {
    subject: "Chemistry",
    levelClass: "11",
    title: "Gaseous State (Real Gases & Van der Waals)",
    isJee: true,
    cards: [
      { q: "van der Waals equation", a: "(P + an²/V²)(V − nb) = nRT. a = attraction, b = excluded volume.", tag: "JEE" },
      { q: "Compressibility factor (Z)", a: "Z = PV/(nRT). Ideal: 1. Z < 1 ⇒ attractive forces dominate (more compressible).", tag: "JEE" },
      { q: "Graham's Law of diffusion", a: "r₁/r₂ = √(M₂/M₁) (at same T, P).", tag: "JEE" }
    ]
  },
  {
    subject: "Chemistry",
    levelClass: "11",
    title: "s-Block & p-Block (Group 13–14) Essentials",
    isJee: true,
    cards: [
      { q: "Inert pair effect", a: "Heavier p-block elements prefer lower oxidation state (Tl⁺, Pb²⁺ > Tl³⁺, Pb⁴⁺).", tag: "JEE" },
      { q: "Diagonal relationships", a: "Li–Mg | Be–Al | B–Si (similar polarizing power).", tag: "JEE" },
      { q: "Diborane (B₂H₆) bonding", a: "Two 3c–2e banana bonds (bridge H) + four 2c–2e terminal B–H bonds.", tag: "JEE" }
    ]
  },

  // === CLASS 9 & 10 KEY CHEMISTRY ===
  {
    subject: "Chemistry",
    levelClass: "10",
    title: "Chemical Reactions and Equations",
    cards: [
      { q: "5 Main reaction types", a: "Combination, Decomposition, Displacement, Double Displacement, Redox.", tag: "Boards" },
      { q: "Rancidity prevention", a: "Antioxidants, airtight containers, flushing with nitrogen (N₂).", tag: "Boards" }
    ]
  },
  {
    subject: "Chemistry",
    levelClass: "10",
    title: "Acids, Bases and Salts",
    aliases: ["Hydrogen Chloride", "Ammonia", "Nitric Acid", "Sulphuric Acid"],
    cards: [
      { q: "pH scale", a: "pH < 7 acidic | = 7 neutral | > 7 basic. Stronger acid ⇒ lower pH.", tag: "Boards" },
      { q: "Plaster of Paris formula", a: "CaSO₄·½H₂O (heating gypsum at 373 K). Sets back to gypsum with water.", tag: "Boards" },
      { q: "Baking soda vs Washing soda", a: "Baking: NaHCO₃. Washing: Na₂CO₃·10H₂O.", tag: "Boards" },
      { q: "Industrial processes (ICSE)", a: "NH₃: Haber | HNO₃: Ostwald | H₂SO₄: Contact process (V₂O₅ catalyst).", tag: "Boards" }
    ]
  },
  {
    subject: "Chemistry",
    levelClass: "10",
    title: "Metals and Non-metals",
    aliases: ["Metallurgy", "Electrolysis", "Analytical Chemistry"],
    cards: [
      { q: "Reactivity series top → bottom", a: "K > Na > Ca > Mg > Al > Zn > Fe > Pb > [H] > Cu > Hg > Ag > Au.", tag: "Boards" },
      { q: "Amphoteric oxides", a: "Al₂O₃ and ZnO react with BOTH acids and bases to give salt + water.", tag: "Boards" },
      { q: "Roasting vs Calcination", a: "Roasting: sulphide ore heated in excess air. Calcination: carbonate ore in limited air.", tag: "Boards" }
    ]
  },
  {
    subject: "Chemistry",
    levelClass: "10",
    title: "Carbon and its Compounds",
    cards: [
      { q: "Homologous series", a: "Consecutive members differ by –CH₂– (14 u); same functional group.", tag: "Boards" },
      { q: "Esterification vs Saponification", a: "Acid + alcohol → ester + H₂O. Ester + NaOH → alcohol + soap salt.", tag: "Boards" },
      { q: "Why carbon forms covalent bonds?", a: "Tetravalent (4 valence e⁻); can't lose/gain 4 e⁻ + strong catenation.", tag: "Boards" }
    ]
  },
  {
    subject: "Chemistry",
    levelClass: "9",
    title: "Matter in Our Surroundings",
    aliases: ["Is Matter Around Us Pure?", "Water", "Atmospheric Pollution"],
    cards: [
      { q: "Evaporation cooling factors", a: "Surface area ↑, Temp ↑, Wind ↑, Humidity ↓ ⇒ faster evaporation & cooling.", tag: "Boards" },
      { q: "Solution vs Colloid vs Suspension", a: "True soln: homogeneous, no Tyndall. Colloid: heterogeneous, shows Tyndall. Suspension: settles.", tag: "Boards" }
    ]
  },
  {
    subject: "Chemistry",
    levelClass: "9",
    title: "Atoms and Molecules",
    aliases: ["The Language of Chemistry", "Chemical Changes and Reactions", "Mole Concept and Stoichiometry", "Study of Hydrogen", "Study of Gas Laws"],
    cards: [
      { q: "Law of conservation of mass", a: "Total mass of reactants = total mass of products in chemical reaction.", tag: "Boards" },
      { q: "Avogadro number & Mole", a: "1 mole = 6.022 × 10²³ particles = molar mass in grams.", tag: "Boards" }
    ]
  },
  {
    subject: "Chemistry",
    levelClass: "9",
    title: "Structure of the Atom",
    aliases: ["The Periodic Table", "Periodic Table & Properties"],
    cards: [
      { q: "Subatomic particles & Isotopes", a: "Z = protons (= e⁻ neutral). A = p + n. Isotopes: same Z, diff A. Isobars: same A, diff Z.", tag: "Boards" },
      { q: "Valency & Shell capacity", a: "Max e⁻ in shell n = 2n² (K=2, L=8, M=18). Outermost shell max 8 (octet rule).", tag: "Boards" }
    ]
  }
];
