// Crisp & Concise Mathematics Flashcards (Boards + JEE Combined)

export const MATHS_FLASHCARDS = [
  // === CLASS 12 CBSE / BOARDS + JEE ===
  {
    subject: "Mathematics",
    levelClass: "12",
    title: "Relations and Functions",
    aliases: ["Functional Equations & Inverse Functions"],
    cards: [
      { q: "Equivalence relation", a: "Reflexive (a,a), Symmetric (a,b)⇒(b,a), AND Transitive (a,b)&(b,c)⇒(a,c).", tag: "Boards + JEE" },
      { q: "Count of injective (1-1) functions A→B", a: "ⁿP_m = n!/(n−m)!, where |A|=m, |B|=n (n ≥ m).", tag: "JEE" },
      { q: "Bijective condition", a: "Both one-one (injective) AND onto (surjective). Only bijective functions have f⁻¹.", tag: "Boards + JEE" },
      { q: "Count of reflexive relations on n items", a: "2^(n² − n). Symmetric: 2^[n(n+1)/2].", tag: "JEE" }
    ]
  },
  {
    subject: "Mathematics",
    levelClass: "12",
    title: "Inverse Trigonometric Functions",
    cards: [
      { q: "Principal value branches", a: "sin⁻¹: [−π/2, π/2] | cos⁻¹: [0, π] | tan⁻¹: (−π/2, π/2).", tag: "Boards + JEE" },
      { q: "Complementary identities", a: "sin⁻¹x + cos⁻¹x = π/2 | tan⁻¹x + cot⁻¹x = π/2 | sec⁻¹x + csc⁻¹x = π/2.", tag: "Boards + JEE" },
      { q: "Negative argument rules", a: "sin⁻¹(−x) = −sin⁻¹x; tan⁻¹(−x) = −tan⁻¹x. cos⁻¹(−x) = π − cos⁻¹x!", tag: "Boards + JEE" },
      { q: "tan⁻¹x + tan⁻¹y (xy < 1)", a: "tan⁻¹[(x + y)/(1 − xy)]. If xy > 1 & x,y > 0: add π!", tag: "JEE" }
    ]
  },
  {
    subject: "Mathematics",
    levelClass: "12",
    title: "Matrices",
    cards: [
      { q: "Symmetric vs Skew-symmetric", a: "Symmetric: Aᵀ = A. Skew: Aᵀ = −A (diagonal = 0; odd order |A| = 0!).", tag: "Boards + JEE" },
      { q: "Transpose & inverse reversal", a: "(AB)ᵀ = BᵀAᵀ and (AB)⁻¹ = B⁻¹A⁻¹.", tag: "Boards + JEE" },
      { q: "Orthogonal matrix", a: "A·Aᵀ = I ⇒ A⁻¹ = Aᵀ and |A| = ±1.", tag: "JEE" },
      { q: "Cayley-Hamilton quick power", a: "Every square matrix satisfies its own characteristic equation |A − λI| = 0.", tag: "JEE" }
    ]
  },
  {
    subject: "Mathematics",
    levelClass: "12",
    title: "Determinants",
    cards: [
      { q: "|k·A| for n×n matrix", a: "|k·A| = kⁿ |A| (NOT k|A|!).", tag: "Boards + JEE" },
      { q: "|adj A| & adj(adj A)", a: "|adj A| = |A|^(n−1). adj(adj A) = |A|^(n−2) · A.", tag: "Boards + JEE" },
      { q: "Inverse formula", a: "A⁻¹ = (adj A) / |A|, exists iff |A| ≠ 0 (non-singular).", tag: "Boards" },
      { q: "Cramer's Rule system check", a: "D≠0: unique. D=0 & all Dᵢ=0: infinite/none. D=0 & any Dᵢ≠0: NO solution.", tag: "JEE" }
    ]
  },
  {
    subject: "Mathematics",
    levelClass: "12",
    title: "Continuity and Differentiability",
    cards: [
      { q: "Continuity & Differentiability", a: "Differentiable ⇒ Continuous. Converse FALSE (e.g. |x| at x = 0).", tag: "Boards + JEE" },
      { q: "Standard key derivatives", a: "d(tan⁻¹x)/dx = 1/(1+x²) | d(aˣ)/dx = aˣ ln a | d(xˣ)/dx = xˣ(1 + ln x).", tag: "Boards + JEE" },
      { q: "Parametric 2nd derivative trap!", a: "d²y/dx² = [d/dt(dy/dx)] / (dx/dt) — DO NOT divide y'' by x''!", tag: "Boards + JEE" },
      { q: "L'Hôpital's Rule", a: "For 0/0 or ∞/∞: lim f/g = lim f'/g'. (Always verify form first!)", tag: "JEE" }
    ]
  },
  {
    subject: "Mathematics",
    levelClass: "12",
    title: "Applications of Derivatives",
    cards: [
      { q: "Increasing / Decreasing", a: "f'(x) > 0 strictly increasing; f'(x) < 0 strictly decreasing.", tag: "Boards" },
      { q: "2nd derivative test", a: "At f'(c)=0: f''(c) < 0 ⇒ local max; f''(c) > 0 ⇒ local min.", tag: "Boards + JEE" },
      { q: "AM ≥ GM shortcut for extrema", a: "Sum fixed ⇒ product max when equal. Product fixed ⇒ sum min when equal.", tag: "JEE" },
      { q: "Rate of change chain", a: "dy/dt = (dy/dx)·(dx/dt).", tag: "Boards" }
    ]
  },
  {
    subject: "Mathematics",
    levelClass: "12",
    title: "Integrals",
    aliases: ["Definite Integration (Leibniz & King's Rule)"],
    cards: [
      { q: "King's Rule (most used in JEE!)", a: "∫[a→b] f(x)dx = ∫[a→b] f(a + b − x)dx.", tag: "Boards + JEE" },
      { q: "By parts (ILATE) & eˣ trick", a: "∫eˣ[f(x) + f'(x)]dx = eˣ f(x) + C.", tag: "Boards + JEE" },
      { q: "Even vs Odd integral (−a to a)", a: "Odd f(−x) = −f(x) ⇒ 0. Even f(−x) = f(x) ⇒ 2∫[0→a] f(x)dx.", tag: "Boards + JEE" },
      { q: "Newton-Leibniz rule", a: "d/dx ∫[u(x)→v(x)] f(t)dt = f(v)·v'(x) − f(u)·u'(x).", tag: "JEE" }
    ]
  },
  {
    subject: "Mathematics",
    levelClass: "12",
    title: "Applications of Integrals",
    aliases: ["Area Under Curves & Orthogonal Trajectories"],
    cards: [
      { q: "Area between curves y₁ ≥ y₂", a: "A = ∫[a→b] (y_upper − y_lower) dx. Always sketch intersections first!", tag: "Boards + JEE" },
      { q: "Parabola-line classic area", a: "y² = 4ax and y = mx enclose A = 8a² / (3m³).", tag: "JEE" },
      { q: "Orthogonal trajectory trick", a: "Replace dy/dx with −dx/dy in the differential equation, then integrate.", tag: "JEE" }
    ]
  },
  {
    subject: "Mathematics",
    levelClass: "12",
    title: "Differential Equations",
    cards: [
      { q: "Order vs Degree", a: "Order = highest derivative. Degree = its power (only after clearing fractions/radicals).", tag: "Boards + JEE" },
      { q: "Linear DE (dy/dx + Py = Q)", a: "IF = e^(∫P dx). Solution: y · IF = ∫(Q · IF) dx + C.", tag: "Boards + JEE" },
      { q: "Homogeneous substitution", a: "Put y = vx ⇒ dy/dx = v + x(dv/dx), then separate variables.", tag: "Boards" }
    ]
  },
  {
    subject: "Mathematics",
    levelClass: "12",
    title: "Vector Algebra",
    aliases: ["Vectors", "Vector Triple Products"],
    cards: [
      { q: "Dot & Cross magnitude", a: "a·b = |a||b|cosθ (scalar). |a × b| = |a||b|sinθ (area of parallelogram).", tag: "Boards + JEE" },
      { q: "Projection of a on b", a: "(a · b) / |b|.", tag: "Boards + JEE" },
      { q: "Lagrange's identity", a: "|a × b|² + (a · b)² = |a|² |b|².", tag: "JEE" },
      { q: "Vector Triple Product (BAC-CAB)", a: "a × (b × c) = b(a·c) − c(a·b). Coplanar iff [a b c] = 0.", tag: "JEE" }
    ]
  },
  {
    subject: "Mathematics",
    levelClass: "12",
    title: "Three Dimensional Geometry",
    aliases: ["3D Geometry (Skew Lines & Planes)"],
    cards: [
      { q: "Direction cosines identity", a: "l² + m² + n² = 1 (cos²α + cos²β + cos²γ = 1).", tag: "Boards + JEE" },
      { q: "Shortest distance (skew lines)", a: "d = |(a₂ − a₁) · (b₁ × b₂)| / |b₁ × b₂|.", tag: "Boards + JEE" },
      { q: "Distance of point from plane", a: "d = |ax₁ + by₁ + cz₁ + d| / √(a² + b² + c²).", tag: "JEE" },
      { q: "Angle between two lines", a: "cosθ = |b₁ · b₂| / (|b₁||b₂|).", tag: "Boards" }
    ]
  },
  {
    subject: "Mathematics",
    levelClass: "12",
    title: "Linear Programming",
    cards: [
      { q: "Corner point theorem", a: "Max/Min of Z = ax + by occurs at a corner point of feasible region.", tag: "Boards" },
      { q: "Unbounded region check", a: "Check if open half-plane ax + by > M (or < m) overlaps feasible region.", tag: "Boards" }
    ]
  },
  {
    subject: "Mathematics",
    levelClass: "12",
    title: "Probability",
    aliases: ["Probability (Bayes' Theorem & Distributions)"],
    cards: [
      { q: "Conditional & Independence", a: "P(A|B) = P(A∩B)/P(B). Independent iff P(A∩B) = P(A)·P(B).", tag: "Boards + JEE" },
      { q: "Bayes' Theorem", a: "P(Eᵢ|A) = [P(Eᵢ)P(A|Eᵢ)] / Σ[P(Eⱼ)P(A|Eⱼ)].", tag: "Boards + JEE" },
      { q: "Binomial distribution mean & var", a: "P(X=r) = ⁿC_r pʳ q^(n−r). Mean = np, Variance = npq.", tag: "JEE" }
    ]
  },

  // === CLASS 11 CBSE / BOARDS + JEE ===
  {
    subject: "Mathematics",
    levelClass: "11",
    title: "Sets",
    cards: [
      { q: "Subsets & Power set size", a: "If |A| = n, |P(A)| = 2ⁿ. Proper subsets = 2ⁿ − 1.", tag: "Boards" },
      { q: "Inclusion-Exclusion (2 & 3 sets)", a: "n(A∪B) = n(A) + n(B) − n(A∩B). De Morgan: (A∪B)' = A'∩B'.", tag: "Boards + JEE" }
    ]
  },
  {
    subject: "Mathematics",
    levelClass: "11",
    title: "Trigonometric Functions",
    aliases: ["Trigonometry", "Trigonometric Equations & Properties of Triangles"],
    cards: [
      { q: "ASTC quadrant signs", a: "All (I) | Sin, csc (II) | Tan, cot (III) | Cos, sec (IV).", tag: "Boards" },
      { q: "Double & triple angle", a: "sin2x = 2sinx cosx | cos2x = cos²x − sin²x = 1 − 2sin²x | sin3x = 3sinx − 4sin³x.", tag: "Boards + JEE" },
      { q: "General solutions", a: "sinx = sinα ⇒ x = nπ + (−1)ⁿα | cosx = cosα ⇒ 2nπ ± α | tanx = tanα ⇒ nπ + α.", tag: "JEE" },
      { q: "Range of a sinx + b cosx", a: "[−√(a² + b²), +√(a² + b²)].", tag: "JEE" }
    ]
  },
  {
    subject: "Mathematics",
    levelClass: "11",
    title: "Complex Numbers & Quadratic Equations",
    aliases: ["Complex Numbers", "Quadratic Equations", "Quadratic Equations (Location of Roots)", "Complex Numbers (Geometry & Rotation Theorem)"],
    cards: [
      { q: "Vieta's formulas (ax²+bx+c=0)", a: "α + β = −b/a | αβ = c/a | |α − β| = √D / |a|.", tag: "Boards + JEE" },
      { q: "Powers of i & cube roots ω", a: "i⁴ = 1. 1 + ω + ω² = 0, ω³ = 1.", tag: "Boards + JEE" },
      { q: "Location of roots (both > k)", a: "D ≥ 0, a·f(k) > 0, and −b/(2a) > k.", tag: "JEE" },
      { q: "Rotation theorem (Coni's)", a: "(z₂ − z₀)/(z₁ − z₀) = (|z₂−z₀|/|z₁−z₀|) · e^(iθ).", tag: "JEE" }
    ]
  },
  {
    subject: "Mathematics",
    levelClass: "11",
    title: "Linear Inequalities",
    cards: [
      { q: "Sign flip rule", a: "Multiplying or dividing by a NEGATIVE number flips < to >.", tag: "Boards" },
      { q: "Modulus inequalities", a: "|x| < a ⇒ −a < x < a. |x| > a ⇒ x < −a or x > a.", tag: "Boards + JEE" }
    ]
  },
  {
    subject: "Mathematics",
    levelClass: "11",
    title: "Permutations and Combinations",
    cards: [
      { q: "ⁿP_r vs ⁿC_r", a: "Order matters: ⁿP_r = n!/(n−r)!. Selection: ⁿC_r = n!/[r!(n−r)!].", tag: "Boards + JEE" },
      { q: "Circular permutation", a: "(n − 1)! (divide by 2 for necklaces/garlands).", tag: "JEE" },
      { q: "Stars & Bars (n identical → r distinct)", a: "Non-negative: ⁿ⁺ʳ⁻¹C_(r−1). Positive (≥1 each): ⁿ⁻¹C_(r−1).", tag: "JEE" },
      { q: "Derangement (no item in own spot)", a: "D_n = n!(1 − 1/1! + 1/2! − … + (−1)ⁿ/n!). D₂=1, D₃=2, D₄=9, D₅=44.", tag: "JEE" }
    ]
  },
  {
    subject: "Mathematics",
    levelClass: "11",
    title: "Binomial Theorem",
    cards: [
      { q: "General term (a + b)ⁿ", a: "T_(r+1) = ⁿC_r · a^(n−r) · bʳ.", tag: "Boards + JEE" },
      { q: "Sum of binomial coefficients", a: "ΣⁿC_r = 2ⁿ. Even-indexed sum = Odd-indexed sum = 2^(n−1).", tag: "Boards + JEE" },
      { q: "Remainder tip", a: "Express base as (divisor·k ± 1)ⁿ and expand!", tag: "JEE" }
    ]
  },
  {
    subject: "Mathematics",
    levelClass: "11",
    title: "Sequences and Series",
    aliases: ["Sequence and Series", "Sequences & Series (AGP & Telescoping Sums)"],
    cards: [
      { q: "AP & GP sums", a: "AP: Sₙ = (n/2)[2a + (n−1)d]. GP∞ (|r|<1): S = a/(1 − r).", tag: "Boards + JEE" },
      { q: "AM ≥ GM ≥ HM", a: "(a+b)/2 ≥ √(ab) ≥ 2ab/(a+b) (for positive a, b). Equality iff a = b.", tag: "JEE" },
      { q: "Sum of k, k², k³", a: "Σk = n(n+1)/2 | Σk² = n(n+1)(2n+1)/6 | Σk³ = [n(n+1)/2]².", tag: "Boards + JEE" }
    ]
  },
  {
    subject: "Mathematics",
    levelClass: "11",
    title: "Straight Lines",
    aliases: ["Pair of Straight Lines"],
    cards: [
      { q: "Point-line & parallel lines distance", a: "d = |ax₁+by₁+c|/√(a²+b²). Parallel: |c₁ − c₂|/√(a²+b²).", tag: "Boards + JEE" },
      { q: "Angle between two lines", a: "tanθ = |(m₁ − m₂)/(1 + m₁m₂)|. Perp iff m₁m₂ = −1.", tag: "Boards + JEE" },
      { q: "Foot & image of point in line", a: "(x−x₁)/a = (y−y₁)/b = −k(ax₁+by₁+c)/(a²+b²). k=1 foot, k=2 image.", tag: "JEE" },
      { q: "Homogeneous pair of lines angle", a: "tanθ = 2√(h² − ab) / |a + b|. Perp iff a + b = 0.", tag: "JEE" }
    ]
  },
  {
    subject: "Mathematics",
    levelClass: "11",
    title: "Conic Sections",
    aliases: ["Circles & Conic Sections", "Circles (Radical Axis & Family of Circles)", "Parabola, Ellipse & Hyperbola (Tangents & Normals)"],
    cards: [
      { q: "Circle equation & radius", a: "x²+y²+2gx+2fy+c=0 ⇒ center (−g, −f), r = √(g² + f² − c).", tag: "Boards + JEE" },
      { q: "Eccentricity (e) rules", a: "Circle: 0 | Ellipse: 0<e<1 | Parabola: 1 | Hyperbola: e>1.", tag: "Boards + JEE" },
      { q: "Parabola y²=4ax tangent & focal chord", a: "Tangent: y = mx + a/m. Focal chord ends: t₁t₂ = −1.", tag: "JEE" },
      { q: "Ellipse & Hyperbola e²", a: "Ellipse: b² = a²(1 − e²). Hyperbola: b² = a²(e² − 1). Rect. hyp: e = √2.", tag: "Boards + JEE" }
    ]
  },
  {
    subject: "Mathematics",
    levelClass: "11",
    title: "Introduction to 3D Geometry",
    aliases: ["3D Geometry"],
    cards: [
      { q: "3D Distance & Section formula", a: "d = √[(Δx)²+(Δy)²+(Δz)²]. Section: (mx₂+nx₁)/(m+n) etc.", tag: "Boards" },
      { q: "Octant signs", a: "8 octants determined by signs of (x, y, z).", tag: "Boards" }
    ]
  },
  {
    subject: "Mathematics",
    levelClass: "11",
    title: "Limits and Derivatives",
    cards: [
      { q: "Core standard limits (x→0)", a: "sinx/x = 1 | tanx/x = 1 | (eˣ−1)/x = 1 | ln(1+x)/x = 1 | (1−cosx)/x² = ½.", tag: "Boards + JEE" },
      { q: "1^∞ Indeterminate shortcut", a: "lim f(x)^g(x) = exp(lim g(x)·[f(x) − 1]).", tag: "JEE" },
      { q: "Quotient rule", a: "(u/v)' = (v·u' − u·v') / v².", tag: "Boards" }
    ]
  },
  {
    subject: "Mathematics",
    levelClass: "11",
    title: "Statistics",
    cards: [
      { q: "Variance & Standard Deviation", a: "σ² = (Σxᵢ²/n) − x̄². SD σ = √(Variance).", tag: "Boards + JEE" },
      { q: "Shift of origin & scale", a: "Adding c: mean+c, σ unchanged. Multiply k: mean×k, σ×|k|, σ²×k².", tag: "JEE" }
    ]
  },

  // === CLASS 9 & 10 KEY MATHS ===
  {
    subject: "Mathematics",
    levelClass: "10",
    title: "Quadratic Equations",
    cards: [
      { q: "Quadratic formula & Discriminant", a: "x = (−b ± √D)/(2a), D = b² − 4ac. D>0 real distinct | =0 equal | <0 complex.", tag: "Boards" }
    ]
  },
  {
    subject: "Mathematics",
    levelClass: "10",
    title: "Arithmetic Progressions",
    aliases: ["AP & GP", "GST, Banking & Shares and Dividends", "Compound Interest"],
    cards: [
      { q: "nth term & Sum of n terms", a: "aₙ = a + (n−1)d | Sₙ = (n/2)[2a + (n−1)d] = (n/2)(a + l).", tag: "Boards" },
      { q: "Compound Interest formula", a: "A = P(1 + r/100)ⁿ, CI = A − P.", tag: "Boards" }
    ]
  },
  {
    subject: "Mathematics",
    levelClass: "10",
    title: "Introduction to Trigonometry",
    aliases: ["Trigonometrical Identities & Heights/Distances"],
    cards: [
      { q: "3 Pythagorean identities", a: "sin²θ + cos²θ = 1 | 1 + tan²θ = sec²θ | 1 + cot²θ = csc²θ.", tag: "Boards" }
    ]
  },
  {
    subject: "Mathematics",
    levelClass: "10",
    title: "Real Numbers",
    aliases: ["Number Systems", "Rational and Irrational Numbers"],
    cards: [
      { q: "HCF × LCM Identity", a: "For any two positive integers a, b: HCF(a, b) × LCM(a, b) = a × b.", tag: "Boards" },
      { q: "Terminating decimal test", a: "p/q (coprime) terminates iff prime factors of q are ONLY 2 and/or 5.", tag: "Boards" }
    ]
  },
  {
    subject: "Mathematics",
    levelClass: "10",
    title: "Pair of Linear Equations in Two Variables",
    aliases: ["Linear Equations in Two Variables", "Simultaneous Linear Equations"],
    cards: [
      { q: "Consistency ratio test", a: "a₁/a₂ ≠ b₁/b₂: unique | all equal: infinite | a₁/a₂ = b₁/b₂ ≠ c₁/c₂: parallel (no soln).", tag: "Boards" }
    ]
  },
  {
    subject: "Mathematics",
    levelClass: "10",
    title: "Coordinate Geometry",
    aliases: ["Reflection, Section Formula & Equation of a Line"],
    cards: [
      { q: "Distance & Section formula", a: "d = √[(x₂−x₁)² + (y₂−y₁)²]. Section: [(m₁x₂+m₂x₁)/(m₁+m₂), (m₁y₂+m₂y₁)/(m₁+m₂)].", tag: "Boards" },
      { q: "Midpoint & Centroid", a: "Mid: ((x₁+x₂)/2, (y₁+y₂)/2). Centroid: ((x₁+x₂+x₃)/3, (y₁+y₂+y₃)/3).", tag: "Boards" }
    ]
  },
  {
    subject: "Mathematics",
    levelClass: "10",
    title: "Surface Areas and Volumes",
    aliases: ["Areas Related to Circles", "Mensuration (Cylinder, Cone, Sphere)", "Heron's Formula"],
    cards: [
      { q: "Sector & Arc formulas", a: "Arc l = (θ/360°)·2πr. Area = (θ/360°)·πr².", tag: "Boards" },
      { q: "Core 3D volumes", a: "Cylinder: πr²h | Cone: ⅓πr²h | Sphere: (4/3)πr³ | Hemisphere: (2/3)πr³.", tag: "Boards" },
      { q: "Heron's Formula", a: "Area = √[s(s−a)(s−b)(s−c)], where s = (a+b+c)/2.", tag: "Boards" }
    ]
  },
  {
    subject: "Mathematics",
    levelClass: "9",
    title: "Polynomials",
    aliases: ["Expansions", "Factorisation", "Ratio, Proportion & Factor Theorem", "Indices & Logarithms"],
    cards: [
      { q: "Remainder & Factor theorem", a: "p(x)/(x−a) leaves remainder p(a). (x−a) is a factor iff p(a) = 0.", tag: "Boards" },
      { q: "Cubic algebraic identity", a: "x³+y³+z³−3xyz = (x+y+z)(x²+y²+z²−xy−yz−zx). If x+y+z=0 ⇒ x³+y³+z³ = 3xyz.", tag: "Boards" }
    ]
  },
  {
    subject: "Mathematics",
    levelClass: "9",
    title: "Lines and Angles",
    aliases: ["Euclid's Geometry", "Quadrilaterals", "Triangles & Mid-point Theorem", "Pythagoras Theorem", "Rectilinear Figures & Circle", "Similarity, Loci & Circles", "Tangents, Chords & Constructions"],
    cards: [
      { q: "Triangle angle & Mid-point theorem", a: "Angles sum = 180°. Line joining midpoints of 2 sides is ∥ to 3rd side & half its length.", tag: "Boards" },
      { q: "Tangent & Circle chord rules", a: "Tangent ⊥ radius at contact. Two tangents from external point are EQUAL in length.", tag: "Boards" }
    ]
  }
];
