import { initializeApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  deleteUser,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
  runTransaction
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCM7aWhhwg8rjynUtsNgR7qyrFzH7jzpMw",
  authDomain: "studyflow-7f652.firebaseapp.com",
  projectId: "studyflow-7f652",
  storageBucket: "studyflow-7f652.firebasestorage.app",
  messagingSenderId: "909147349092",
  appId: "1:909147349092:web:e042b776cf831eed227f71",
  measurementId: "G-L0QYV6251W"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

/* =================================
   SCREEN CONTROLLER (NO BLANK SCREEN / NO CLASH)
================================= */

function showOnlyScreen(name) {
  const w = document.getElementById("welcomeOverlay");
  const a = document.getElementById("authScreen");
  const appEl = document.querySelector(".app");

  [w, a, appEl].forEach((el) => {
    if (!el) return;
    el.hidden = true;
    el.style.display = "none";
  });

  if (name === "welcome" && w) {
    w.hidden = false;
    w.style.display = "flex";
  } else if (name === "auth" && a) {
    a.hidden = false;
    a.style.display = "flex";
  } else if (name === "app" && appEl) {
    appEl.hidden = false;
    appEl.style.display = "";
  }
}

/* =================================
   SUBJECTS, STREAMS & SYLLABUS DATABASE (PCM, PCB, PCMB, COMMERCE, HUMANITIES + NEET + FINE ARTS)
================================= */

const SUBJECT_META = {
  Physics: { icon: "⚡", subtitle: "Concepts, derivations & numericals" },
  Chemistry: { icon: "⚗️", subtitle: "Reactions, equations & concepts" },
  Biology: { icon: "🧬", subtitle: "Botany, Zoology, NCERT & NEET" },
  Mathematics: { icon: "∑", subtitle: "Theorems & problem solving" },
  English: { icon: "📖", subtitle: "Literature, grammar & writing" },
  "Social Science": { icon: "🗺️", subtitle: "History, Civics, Geo & Eco" },
  "Computer Applications": { icon: "💻", subtitle: "Programming & IT fundamentals" },
  "Computer Science": { icon: "💻", subtitle: "Python, SQL & networking" },
  Hindi: { icon: "✍️", subtitle: "Sahitya, vyakaran & lekhan" },
  "Physical Education": { icon: "🏃", subtitle: "Fitness, sports & yoga" },
  "Fine Arts": { icon: "🎨", subtitle: "Painting, Indian art history & theory" },
  Accountancy: { icon: "📒", subtitle: "Financial statements & ledgers" },
  "Business Studies": { icon: "💼", subtitle: "Management, finance & markets" },
  Economics: { icon: "📈", subtitle: "Micro, macro & Indian economy" },
  History: { icon: "🏛️", subtitle: "World & Indian historical themes" },
  "Political Science": { icon: "⚖️", subtitle: "Constitution & global politics" },
  Geography: { icon: "🌍", subtitle: "Physical & human geography" },
  Psychology: { icon: "🧠", subtitle: "Human behavior & cognition" },
  Sociology: { icon: "👥", subtitle: "Society, culture & social change" }
};

const STREAM_LABELS = {
  PCM: "Science (PCM)",
  PCB: "Science (PCB / Bio)",
  PCMB: "Science (PCMB)",
  Commerce: "Commerce",
  Humanities: "Humanities / Arts"
};

const AVAILABLE_SUBJECTS = {
  "9": ["Physics", "Chemistry", "Biology", "Mathematics", "English", "Social Science", "Computer Applications", "Hindi"],
  "10": ["Physics", "Chemistry", "Biology", "Mathematics", "English", "Social Science", "Computer Applications", "Hindi"],
  "11": {
    PCM: ["Physics", "Chemistry", "Mathematics", "English", "Computer Science", "Physical Education", "Fine Arts"],
    PCB: ["Physics", "Chemistry", "Biology", "English", "Psychology", "Physical Education", "Fine Arts"],
    PCMB: ["Physics", "Chemistry", "Mathematics", "Biology", "English", "Computer Science", "Fine Arts"],
    Commerce: ["Accountancy", "Business Studies", "Economics", "Mathematics", "English", "Computer Science", "Physical Education", "Fine Arts"],
    Humanities: ["History", "Political Science", "Geography", "Economics", "Psychology", "Sociology", "English", "Fine Arts"]
  },
  "12": {
    PCM: ["Physics", "Chemistry", "Mathematics", "English", "Computer Science", "Physical Education", "Fine Arts"],
    PCB: ["Physics", "Chemistry", "Biology", "English", "Psychology", "Physical Education", "Fine Arts"],
    PCMB: ["Physics", "Chemistry", "Mathematics", "Biology", "English", "Computer Science", "Fine Arts"],
    Commerce: ["Accountancy", "Business Studies", "Economics", "Mathematics", "English", "Computer Science", "Physical Education", "Fine Arts"],
    Humanities: ["History", "Political Science", "Geography", "Economics", "Psychology", "Sociology", "English", "Fine Arts"]
  }
};

const SYLLABUS_DB = {
  "9": {
    CBSE: {
      Physics: ["Motion", "Force and Laws of Motion", "Gravitation", "Work and Energy", "Sound"],
      Chemistry: ["Matter in Our Surroundings", "Is Matter Around Us Pure?", "Atoms and Molecules", "Structure of the Atom"],
      Biology: ["The Fundamental Unit of Life (Cell)", "Tissues (Plant & Animal)", "Improvement in Food Resources", "Diversity in Living Organisms", "Why Do We Fall Ill?", "Natural Resources"],
      Mathematics: ["Number Systems", "Polynomials", "Coordinate Geometry", "Linear Equations in Two Variables", "Euclid's Geometry", "Lines and Angles", "Triangles", "Quadrilaterals", "Circles", "Heron's Formula", "Surface Areas and Volumes", "Statistics"],
      English: [
        "Reading Comprehension (Discursive & Factual Passages)",
        "Beehive Ch 1: The Fun They Had",
        "Beehive Ch 2: The Sound of Music",
        "Beehive Ch 3: The Little Girl",
        "Beehive Ch 4: A Truly Beautiful Mind",
        "Beehive Ch 5: The Snake and the Mirror",
        "Beehive Ch 6: My Childhood",
        "Beehive Ch 7: Reach for the Top",
        "Beehive Ch 8: Kathmandu",
        "Beehive Ch 9: If I Were You",
        "Beehive Poem: The Road Not Taken",
        "Beehive Poem: Wind",
        "Beehive Poem: Rain on the Roof",
        "Beehive Poem: The Lake Isle of Innisfree",
        "Beehive Poem: A Legend of the Northland",
        "Beehive Poem: No Men Are Foreign",
        "Beehive Poem: On Killing a Tree",
        "Beehive Poem: A Slumber Did My Spirit Seal",
        "Moments Ch 1: The Lost Child",
        "Moments Ch 2: The Adventures of Toto",
        "Moments Ch 3: Iswaran the Storyteller",
        "Moments Ch 4: In the Kingdom of Fools",
        "Moments Ch 5: The Happy Prince",
        "Moments Ch 6: The Last Leaf",
        "Moments Ch 7: A House Is Not a Home",
        "Moments Ch 8: The Beggar",
        "Grammar (Determiners, Tenses, Modals, Subject-Verb Concord, Reported Speech)",
        "Writing: Descriptive Paragraph, Diary Entry & Story Writing"
      ],
      "Social Science": ["The French Revolution", "Socialism in Europe & Russian Revolution", "Nazism and the Rise of Hitler", "India – Size and Location", "Physical Features of India", "Drainage & Climate", "What is Democracy? Why Democracy?", "Constitutional Design & Electoral Politics", "The Story of Village Palampur", "People as Resource & Poverty as a Challenge"],
      "Computer Applications": ["Basics of Information Technology", "Cyber-safety & Digital Footprint", "Word Processing & Spreadsheets", "Presentation Tools", "Scratch / Python Programming Basics"],
      Hindi: ["Kshitij Gadya Khand", "Kshitij Kavya Khand", "Kritika Supplementary", "Vyakaran (Upsarg, Pratyay, Samas, Alankar)", "Anuchhed, Patra & Samvad Lekhan"]
    },
    ICSE: {
      Physics: ["Measurements and Experimentation", "Motion in One Dimension", "Laws of Motion", "Pressure in Fluids", "Upthrust & Archimedes' Principle", "Heat and Energy", "Reflection of Light", "Propagation of Sound Waves", "Current Electricity", "Magnetism"],
      Chemistry: ["The Language of Chemistry", "Chemical Changes and Reactions", "Water", "Atomic Structure & Chemical Bonding", "The Periodic Table", "Study of Hydrogen", "Study of Gas Laws", "Atmospheric Pollution"],
      Biology: ["Introducing Biology & Cell: The Unit of Life", "Tissues: Plant and Animal Tissues", "The Flower, Pollination & Fertilisation", "Seeds: Structure and Germination", "Respiration in Plants", "Five Kingdom Classification", "Economic Importance of Bacteria & Fungi", "Nutrition, Digestive System & Skeleton", "Skin & Respiratory System", "Hygiene, Diseases & Waste Management"],
      Mathematics: ["Rational and Irrational Numbers", "Compound Interest", "Expansions", "Factorisation", "Simultaneous Linear Equations", "Indices & Logarithms", "Triangles & Mid-point Theorem", "Pythagoras Theorem", "Rectilinear Figures & Circle", "Statistics & Mensuration", "Trigonometry & Coordinate Geometry"],
      English: [
        "Composition, Letter, Notice & Email Writing",
        "Grammar & Transformation of Sentences",
        "Comprehension & Summary Writing",
        "Julius Caesar — Act 1",
        "Julius Caesar — Act 2",
        "Treasure Chest Story: Bonku Babu's Friend",
        "Treasure Chest Story: Oliver Asks for More",
        "Treasure Chest Story: The Model Millionaire",
        "Treasure Chest Story: Home-coming",
        "Treasure Chest Story: The Boy Who Broke the Bank",
        "Treasure Chest Poem: The Night Mail",
        "Treasure Chest Poem: Skimbleshanks: The Railway Cat",
        "Treasure Chest Poem: I Remember, I Remember",
        "Treasure Chest Poem: A Doctor's Journal Entry",
        "Treasure Chest Poem: A Work of Artifice"
      ],
      "Social Science": ["The Harappan Civilisation & Vedic Period", "Jainism, Buddhism & Mauryan Empire", "The Delhi Sultanate & Mughal Empire", "The Indian Constitution & Fundamental Rights", "Earth as a Planet & Latitudes/Longitudes", "Rotation, Revolution & Volcanoes/Earthquakes", "Atmosphere, Insolation & Hydrosphere"],
      "Computer Applications": ["Introduction to OOP Concepts", "Values, Data Types & Operators in Java", "Input in Java & Math Library Methods", "Conditional Constructs (if-else, switch)", "Iterative Constructs (for, while, do-while)", "Computing and Ethics"],
      Hindi: ["Sahitya Sagar (Gadya & Padya)", "Ekanki Sanchay", "Vyakaran (Muhavare, Vilom, Paryayvachi, Vakya Shuddhi)", "Nibandh & Patra Lekhan"]
    }
  },
  "10": {
    CBSE: {
      Physics: ["Light – Reflection and Refraction", "The Human Eye and the Colourful World", "Electricity", "Magnetic Effects of Electric Current"],
      Chemistry: ["Chemical Reactions and Equations", "Acids, Bases and Salts", "Metals and Non-metals", "Carbon and its Compounds"],
      Biology: ["Life Processes (Nutrition, Respiration, Transport, Excretion)", "Control and Coordination", "How do Organisms Reproduce?", "Heredity", "Our Environment"],
      Mathematics: ["Real Numbers", "Polynomials", "Pair of Linear Equations in Two Variables", "Quadratic Equations", "Arithmetic Progressions", "Triangles", "Coordinate Geometry", "Introduction to Trigonometry", "Applications of Trigonometry", "Circles", "Areas Related to Circles", "Surface Areas and Volumes", "Statistics", "Probability"],
      English: [
        "Reading Comprehension (Discursive & Case-Based)",
        "First Flight Ch 1: A Letter to God",
        "First Flight Ch 2: Nelson Mandela: Long Walk to Freedom",
        "First Flight Ch 3: Two Stories about Flying",
        "First Flight Ch 4: From the Diary of Anne Frank",
        "First Flight Ch 5: Glimpses of India",
        "First Flight Ch 6: Mijbil the Otter",
        "First Flight Ch 7: Madam Rides the Bus",
        "First Flight Ch 8: The Sermon at Benares",
        "First Flight Ch 9: The Proposal",
        "First Flight Poem: Dust of Snow & Fire and Ice",
        "First Flight Poem: A Tiger in the Zoo",
        "First Flight Poem: How to Tell Wild Animals & The Ball Poem",
        "First Flight Poem: Amanda!",
        "First Flight Poem: The Trees & Fog",
        "First Flight Poem: The Tale of Custard the Dragon",
        "First Flight Poem: For Anne Gregory",
        "Footprints Ch 1: A Triumph of Surgery",
        "Footprints Ch 2: The Thief's Story",
        "Footprints Ch 3: The Midnight Visitor",
        "Footprints Ch 4: A Question of Trust",
        "Footprints Ch 5: Footprints without Feet",
        "Footprints Ch 6: The Making of a Scientist",
        "Footprints Ch 7: The Necklace",
        "Footprints Ch 8: Bholi",
        "Footprints Ch 9: The Book That Saved the Earth",
        "Grammar (Determiners, Tenses, Modals, Subject-Verb Concord, Reported Speech)",
        "Writing: Formal Letter & Analytical Paragraph"
      ],
      "Social Science": ["The Rise of Nationalism in Europe", "Nationalism in India", "The Making of a Global World & Print Culture", "Resources and Development & Agriculture", "Minerals, Energy & Manufacturing Industries", "Power-sharing, Federalism & Political Parties", "Outcomes of Democracy", "Development, Sectors of Indian Economy & Money and Credit", "Globalisation and the Indian Economy"],
      "Computer Applications": ["Networking & Internet Protocols", "HTML Basics, Tables, Forms & Links", "Cascading Style Sheets (CSS)", "Cyber Ethics & E-Commerce"],
      Hindi: ["Kshitij Gadya", "Kshitij Kavya", "Kritika", "Vyakaran (Vakya, Vachya, Pad Parichay, Alankar)", "Anuchhed, Patra, Vigyapan & Sandesh Lekhan"]
    },
    ICSE: {
      Physics: ["Force", "Work, Energy and Power", "Machines", "Refraction of Light at Plane Surfaces", "Refraction through a Lens", "Spectrum", "Sound", "Current Electricity", "Household Circuits", "Electro-magnetism", "Calorimetry", "Radioactivity"],
      Chemistry: ["Periodic Table & Properties", "Chemical Bonding", "Acids, Bases and Salts", "Analytical Chemistry", "Mole Concept and Stoichiometry", "Electrolysis", "Metallurgy", "Hydrogen Chloride", "Ammonia", "Nitric Acid", "Sulphuric Acid", "Organic Chemistry"],
      Biology: ["Cell Cycle, Cell Division & Structure of Chromosomes", "Genetics: Some Basic Fundamentals", "Absorption by Roots & Transpiration", "Photosynthesis & Chemical Coordination in Plants", "The Circulatory & Excretory Systems", "The Nervous System & Sense Organs", "The Endocrine & Reproductive Systems", "Human Evolution, Population & Pollution"],
      Mathematics: ["GST, Banking & Shares and Dividends", "Linear Inequations & Quadratic Equations", "Ratio, Proportion & Factor Theorem", "Matrices", "AP & GP", "Reflection, Section Formula & Equation of a Line", "Similarity, Loci & Circles", "Tangents, Chords & Constructions", "Mensuration (Cylinder, Cone, Sphere)", "Trigonometrical Identities & Heights/Distances", "Statistics & Probability"],
      English: [
        "Essay, Letter, Notice & Email Writing",
        "Functional Grammar & Comprehension",
        "Julius Caesar — Act 3",
        "Julius Caesar — Act 4",
        "Julius Caesar — Act 5",
        "Treasure Chest Story: With the Photographer",
        "Treasure Chest Story: The Elevator",
        "Treasure Chest Story: The Girl Who Can",
        "Treasure Chest Story: The Pedestrian",
        "Treasure Chest Story: The Last Lesson",
        "Treasure Chest Poem: Haunted Houses",
        "Treasure Chest Poem: The Glove and the Lions",
        "Treasure Chest Poem: When Great Trees Fall",
        "Treasure Chest Poem: A Considerable Speck",
        "Treasure Chest Poem: The Power of Music"
      ],
      "Social Science": ["The First War of Independence (1857)", "Indian National Movement & Mahatma Gandhi", "World Wars I & II and United Nations", "The Union Parliament, President & Supreme Court", "Climate, Soil, Natural Vegetation & Water Resources of India", "Minerals, Agriculture, Industries & Transport"],
      "Computer Applications": ["Class as the Basis of All Computation", "User-Defined Methods & Constructors", "Library Classes & Encapsulation", "Arrays (1D & 2D, Sorting & Searching)", "String Handling in Java"],
      Hindi: ["Sahitya Sagar (Full Stories & Poems)", "Ekanki Sanchay", "Vyakaran & Shabd Bhandar", "Nibandh, Patra & Apathit Gadyansh"]
    }
  },
  "11": {
    CBSE: {
      Physics: ["Units and Measurements", "Motion in a Straight Line", "Motion in a Plane", "Laws of Motion", "Work, Energy and Power", "System of Particles and Rotational Motion", "Gravitation", "Mechanical Properties of Solids", "Mechanical Properties of Fluids", "Thermal Properties of Matter", "Thermodynamics", "Kinetic Theory", "Oscillations", "Waves"],
      Chemistry: ["Some Basic Concepts of Chemistry", "Structure of Atom", "Classification of Elements and Periodicity", "Chemical Bonding and Molecular Structure", "Chemical Thermodynamics", "Equilibrium", "Redox Reactions", "Organic Chemistry – Basic Principles", "Hydrocarbons"],
      Biology: ["The Living World", "Biological Classification", "Plant Kingdom", "Animal Kingdom", "Morphology of Flowering Plants", "Anatomy of Flowering Plants", "Structural Organisation in Animals", "Cell: The Unit of Life", "Biomolecules", "Cell Cycle and Cell Division", "Photosynthesis in Higher Plants", "Respiration in Plants", "Plant Growth and Development", "Breathing and Exchange of Gases", "Body Fluids and Circulation", "Excretory Products and their Elimination", "Locomotion and Movement", "Neural Control and Coordination", "Chemical Coordination and Integration"],
      Mathematics: ["Sets", "Relations and Functions", "Trigonometric Functions", "Complex Numbers & Quadratic Equations", "Linear Inequalities", "Permutations and Combinations", "Binomial Theorem", "Sequences and Series", "Straight Lines", "Conic Sections", "Introduction to 3D Geometry", "Limits and Derivatives", "Statistics", "Probability"],
      English: [
        "Reading Comprehension & Note Making / Summarizing",
        "Hornbill Ch 1: The Portrait of a Lady",
        "Hornbill Ch 2: We're Not Afraid to Die... if We Can All Be Together",
        "Hornbill Ch 3: Discovering Tut: the Saga Continues",
        "Hornbill Ch 4: The Adventure",
        "Hornbill Ch 5: Silk Road",
        "Hornbill Poem: A Photograph",
        "Hornbill Poem: The Laburnum Top",
        "Hornbill Poem: The Voice of the Rain",
        "Hornbill Poem: Childhood",
        "Hornbill Poem: Father to Son",
        "Snapshots Ch 1: The Summer of the Beautiful White Horse",
        "Snapshots Ch 2: The Address",
        "Snapshots Ch 3: Mother's Day",
        "Snapshots Ch 4: Birth",
        "Snapshots Ch 5: The Tale of Melon City",
        "Grammar (Gap Filling, Tenses, Clauses & Sentence Transformation)",
        "Writing: Classified Ads, Poster Designing, Speech & Debate"
      ],
      "Fine Arts": [
        "Pre-Historic Rock Paintings & Indus Valley Art",
        "Buddhist, Jain & Hindu Art (Mauryan, Gupta, Ajanta Caves)",
        "Temple Sculpture, Bronzes & Artistic Aspects of Indo-Islamic Architecture",
        "Elements & Principles of Art (Line, Colour, Tone, Texture, Balance, Rhythm)",
        "Practical: Still Life, Nature Study & Folk/Traditional Composition"
      ],
      Sociology: [
        "Sociology and Society",
        "Terms, Concepts and their Use in Sociology",
        "Understanding Social Institutions",
        "Culture and Socialisation",
        "Social Change and Social Order in Rural & Urban Society",
        "Introducing Western & Indian Sociologists"
      ],
      "Computer Science": ["Computer Systems & Number System", "Boolean Logic & Encoding Schemes", "Problem Solving & Flowcharts", "Getting Started with Python", "Flow of Control (if-else, loops)", "Strings, Lists, Tuples & Dictionaries", "Python Modules & Society, Law and Ethics"],
      "Physical Education": ["Changing Trends & Career in Physical Education", "Olympism Value Education", "Yoga", "Physical Education & Sports for CWSN", "Physical Fitness, Wellness & Lifestyle", "Test, Measurement & Evaluation", "Fundamentals of Anatomy & Physiology", "Kinesiology, Biomechanics & Sports", "Psychology & Sports", "Training and Doping in Sports"],
      Accountancy: ["Introduction to Accounting", "Theory Base of Accounting", "Recording of Business Transactions (Journal & Ledger)", "Cash Book & Subsidiary Books", "Bank Reconciliation Statement", "Trial Balance and Rectification of Errors", "Depreciation, Provisions and Reserves", "Financial Statements of Sole Proprietorship"],
      "Business Studies": ["Evolution and Fundamentals of Business", "Forms of Business Organisations", "Public, Private and Global Enterprises", "Business Services", "Emerging Modes of Business", "Social Responsibility & Business Ethics", "Sources of Business Finance", "Small Business & Internal Trade", "International Business"],
      Economics: ["Introduction to Statistics for Economics", "Collection, Organisation & Presentation of Data", "Statistical Tools (Mean, Median, Mode, Correlation, Index Numbers)", "Introduction to Microeconomics", "Consumer's Equilibrium and Demand", "Producer Behaviour and Supply", "Forms of Market and Price Determination"],
      History: ["Writing and City Life (Mesopotamia)", "An Empire Across Three Continents (Roman)", "Nomadic Empires", "The Three Orders", "Changing Cultural Traditions", "Displacing Indigenous Peoples", "Paths to Modernisation"],
      "Political Science": ["Constitution: Why and How?", "Rights in the Indian Constitution", "Election and Representation", "Executive, Legislature & Judiciary", "Federalism & Local Governments", "Political Theory: Freedom, Equality & Social Justice", "Rights, Citizenship, Nationalism & Secularism"],
      Geography: ["Geography as a Discipline", "Origin and Evolution of the Earth", "Interior of the Earth & Plate Tectonics", "Landforms and their Evolution", "Atmosphere, Solar Radiation & Water in Atmosphere", "Oceans & Movements of Ocean Water", "India: Location, Structure, Drainage, Climate & Natural Vegetation"],
      Psychology: ["What is Psychology?", "Methods of Enquiry in Psychology", "Human Development", "Sensory, Attentional and Perceptual Processes", "Learning", "Human Memory", "Thinking", "Motivation and Emotion"]
    },
    ICSE: {
      Physics: ["Physical World and Measurement", "Kinematics", "Laws of Motion", "Work, Energy and Power", "Motion of System of Particles and Rigid Body", "Gravitation", "Properties of Bulk Matter", "Heat and Thermodynamics", "Kinetic Theory of Gases", "Oscillations and Waves"],
      Chemistry: ["Some Basic Concepts of Chemistry", "Structure of Atom", "Classification of Elements & Periodicity", "Chemical Bonding", "Chemical Thermodynamics", "Equilibrium", "Redox Reactions", "Organic Chemistry Basics", "Hydrocarbons"],
      Biology: ["Diversity of Living Organisms", "Structural Organisation in Animals & Plants", "Cell: Structure and Function", "Plant Physiology (Transport, Photosynthesis, Respiration, Growth)", "Human Physiology (Digestion, Breathing, Circulation, Excretion, Neural & Chemical Control)"],
      Mathematics: ["Sets", "Relations and Functions", "Trigonometry", "Complex Numbers", "Quadratic Equations", "Linear Inequalities", "Permutations and Combinations", "Binomial Theorem", "Sequence and Series", "Straight Lines", "Circles & Conic Sections", "3D Geometry", "Limits and Derivatives", "Statistics & Probability"],
      English: [
        "Directed Writing, Proposal Writing & Composition",
        "Functional Grammar & Reading Comprehension",
        "Macbeth — Act 1",
        "Macbeth — Act 2",
        "Prism Story: A Living God",
        "Prism Story: Advice to Youth",
        "Prism Story: The Paper Menagerie",
        "Prism Story: The Great Automatic Grammatizator",
        "Prism Story: Thank You, Ma'am",
        "Rhapsody Poem: Abhisara: The Tryst",
        "Rhapsody Poem: Why I Like the Hospital",
        "Rhapsody Poem: Sonnet 116",
        "Rhapsody Poem: Death of a Naturalist",
        "Rhapsody Poem: Strange Meeting"
      ],
      "Fine Arts": [
        "Elements of Visual Art & Principles of Composition",
        "Pre-Historic, Indus Valley & Classical Indian Art",
        "Drawing & Painting from Still Life & Nature",
        "Imaginative Painting / Graphic Design Fundamentals"
      ],
      Sociology: [
        "Origin and Development of Sociology",
        "Research Methodology in Sociology",
        "Basic Concepts (Society, Community, Culture, Norms)",
        "Social Structure & Social Problems"
      ],
      "Computer Science": ["Numbers & Encodings", "Propositional Logic & Boolean Algebra", "Java OOP & Primitive Data Types", "Control Flow, Methods & Recursion", "Arrays & Strings", "File Handling & Ethical Computing"],
      "Physical Education": ["Concept of Physical Education", "Individual Aspects & Group Dynamics", "Effects of Physical Exercise on Human Body", "Nutrition, Weight Control & Exercise", "Games & Sports Rules"],
      Accountancy: ["Basic Accounting Concepts", "Journal, Ledger & Trial Balance", "Bank Reconciliation Statement", "Depreciation", "Bills of Exchange", "Final Accounts & Rectification of Errors"],
      "Business Studies": ["Business Environment", "Entrepreneurship", "Managers and Managerial Roles", "Automation at Workplaces"],
      Economics: ["Understanding Economics", "Indian Economic Development", "Parameters of Development & Sustainable Development", "Statistics: Measures of Central Value & Dispersion", "Correlation & Index Numbers"],
      History: ["Growth of Nationalism", "Emergence of the Colonial Economy", "Social & Religious Movements", "World War I & Peace Settlements", "The Great Depression & Rise of Fascism/Nazism"],
      "Political Science": ["Introduction to Political Science", "Fundamental Concepts (State, Sovereignty, Law, Liberty, Equality)", "Contemporary World: Disintegration of USSR & Unipolar World", "Regional Organisations & South Asia"],
      Geography: ["Geography as a Discipline", "Principles of Physical Geography", "Atmosphere & Hydrosphere", "Biosphere & Environmental Management"],
      Psychology: ["The Subject Psychology", "Methods of Psychology", "Attention and Perception", "Emotions and Motivation", "Learning, Remembering & Thinking"]
    },
    JEE: {
      Physics: ["Errors, Vernier Callipers & Experimental Physics", "Relative Motion & River-Boat / Rain-Man Problems", "Circular Motion Dynamics", "Center of Mass, Impulse & Collisions", "Moment of Inertia & Rolling Motion (Advanced)", "Fluid Dynamics, Bernoulli & Viscosity", "Calorimetry & Heat Transfer", "Doppler Effect, Beats & Standing Waves"],
      Chemistry: ["Stoichiometry & Equivalent Concept (Advanced)", "Gaseous State (Real Gases & Van der Waals)", "Ionic Equilibrium (Buffers, Hydrolysis & Solubility)", "General Organic Chemistry (Isomerism & Resonance)", "Reaction Mechanisms & Aromaticity", "s-Block & p-Block (Group 13–14) Essentials"],
      Mathematics: ["Quadratic Equations (Location of Roots)", "Sequences & Series (AGP & Telescoping Sums)", "Trigonometric Equations & Properties of Triangles", "Pair of Straight Lines", "Circles (Radical Axis & Family of Circles)", "Parabola, Ellipse & Hyperbola (Tangents & Normals)", "Complex Numbers (Geometry & Rotation Theorem)"]
    },
    NEET: {
      Physics: ["Units, Errors & Experimental Skills (Vernier/Screw Gauge)", "Kinematics Graphs & Projectile Shortcuts", "Laws of Motion, Friction & Circular Dynamics", "Work, Energy, Power & Collisions", "Rotational Motion & Moment of Inertia (NEET PYQs)", "Gravitation & Orbital Velocity", "Fluids, Elasticity & Thermal Properties", "Thermodynamics, KTG, SHM & Waves"],
      Chemistry: ["Mole Concept, Limiting Reagent & Concentrations", "Atomic Structure & Quantum Numbers", "Periodic Trends & Exceptions", "Chemical Bonding, VSEPR, MOT & Hybridisation", "Thermodynamics & Chemical/Ionic Equilibrium", "Redox Reactions & GOC (Isomerism, Resonance, Acidity/Basicity)", "Hydrocarbons (Named Reactions & Mechanisms)"],
      Biology: ["NEET Botany: Living World, Biological Classification & Plant Kingdom", "NEET Botany: Morphology, Anatomy & Families (Fabaceae, Solanaceae, Liliaceae)", "NEET Botany: Cell, Biomolecules & Cell Division (High Yield!)", "NEET Botany: Photosynthesis (C3/C4), Respiration & Plant Hormones", "NEET Zoology: Animal Kingdom (Phylum Examples & Exceptions)", "NEET Zoology: Human Physiology (Breathing, Circulation, Excretion, Neural & Endocrine)"]
    }
  },
  "12": {
    CBSE: {
      Physics: ["Electric Charges and Fields", "Electrostatic Potential and Capacitance", "Current Electricity", "Moving Charges and Magnetism", "Magnetism and Matter", "Electromagnetic Induction", "Alternating Current", "Electromagnetic Waves", "Ray Optics and Optical Instruments", "Wave Optics", "Dual Nature of Radiation and Matter", "Atoms", "Nuclei", "Semiconductor Electronics"],
      Chemistry: ["Solutions", "Electrochemistry", "Chemical Kinetics", "The d- and f-Block Elements", "Coordination Compounds", "Haloalkanes and Haloarenes", "Alcohols, Phenols and Ethers", "Aldehydes, Ketones and Carboxylic Acids", "Amines", "Biomolecules"],
      Biology: ["Sexual Reproduction in Flowering Plants", "Human Reproduction", "Reproductive Health", "Principles of Inheritance and Variation", "Molecular Basis of Inheritance", "Evolution", "Human Health and Disease", "Microbes in Human Welfare", "Biotechnology: Principles and Processes", "Biotechnology and its Applications", "Organisms and Populations", "Ecosystem", "Biodiversity and Conservation"],
      Mathematics: ["Relations and Functions", "Inverse Trigonometric Functions", "Matrices", "Determinants", "Continuity and Differentiability", "Applications of Derivatives", "Integrals", "Applications of Integrals", "Differential Equations", "Vector Algebra", "Three Dimensional Geometry", "Linear Programming", "Probability"],
      English: [
        "Reading Comprehension (Unseen Passages & Case-Based)",
        "Flamingo Ch 1: The Last Lesson",
        "Flamingo Ch 2: Lost Spring",
        "Flamingo Ch 3: Deep Water",
        "Flamingo Ch 4: The Rattrap",
        "Flamingo Ch 5: Indigo",
        "Flamingo Ch 6: Poets and Pancakes",
        "Flamingo Ch 7: The Interview",
        "Flamingo Ch 8: Going Places",
        "Flamingo Poem: My Mother at Sixty-Six",
        "Flamingo Poem: Keeping Quiet",
        "Flamingo Poem: A Thing of Beauty",
        "Flamingo Poem: A Roadside Stand",
        "Flamingo Poem: Aunt Jennifer's Tigers",
        "Vistas Ch 1: The Third Level",
        "Vistas Ch 2: The Tiger King",
        "Vistas Ch 3: Journey to the End of the Earth",
        "Vistas Ch 4: The Enemy",
        "Vistas Ch 5: On the Face of It",
        "Vistas Ch 6: Memories of Childhood",
        "Writing: Notice Writing",
        "Writing: Formal & Informal Invitations and Replies",
        "Writing: Letter to the Editor",
        "Writing: Job Application & Bio-Data",
        "Writing: Article Writing & Report Writing"
      ],
      "Fine Arts": [
        "The Rajasthani & Pahari Schools of Miniature Painting",
        "The Mughal & Deccan Schools of Miniature Painting",
        "The Bengal School of Painting & Modern Trends in Indian Art",
        "Evolution of the Indian National Flag",
        "Practical: Painting Composition, Applied Art & Portfolio"
      ],
      Sociology: [
        "The Demographic Structure of Indian Society",
        "Social Institutions: Continuity and Change",
        "Patterns of Social Inequality and Exclusion",
        "The Challenges of Cultural Diversity",
        "Structural & Cultural Change in India",
        "Social Movements & Globalisation"
      ],
      "Computer Science": ["Python Revision Tour & Functions", "Exception & File Handling (Text, Binary, CSV)", "Data Structures (Stack)", "Computer Networks & Protocols", "Database Concepts & SQL Queries", "Interface Python with MySQL"],
      "Physical Education": ["Management of Sporting Events", "Children & Women in Sports", "Yoga as Preventive Measure for Lifestyle Disease", "PE & Sports for CWSN", "Sports & Nutrition", "Test & Measurement in Sports", "Physiology & Injuries in Sports", "Biomechanics & Sports", "Psychology & Sports", "Training in Sports"],
      Accountancy: ["Accounting for Partnership Firms – Fundamentals", "Goodwill: Nature and Valuation", "Admission, Retirement & Death of a Partner", "Dissolution of a Partnership Firm", "Accounting for Share Capital & Debentures", "Financial Statements of a Company", "Accounting Ratios & Cash Flow Statement"],
      "Business Studies": ["Nature and Significance of Management", "Principles of Management", "Business Environment", "Planning & Organising", "Staffing, Directing & Controlling", "Financial Management & Financial Markets", "Marketing Management", "Consumer Protection"],
      Economics: ["National Income and Related Aggregates", "Money and Banking", "Determination of Income and Employment", "Government Budget and the Economy", "Balance of Payments", "Indian Economy on the Eve of Independence & 1950–1990", "Economic Reforms Since 1991", "Human Capital Formation, Rural Development & Employment", "Sustainable Development & Comparative Development"],
      History: ["Bricks, Beads and Bones (Harappan)", "Kings, Farmers and Towns", "Kinship, Caste and Class", "Thinkers, Beliefs and Buildings", "Through the Eyes of Travellers", "Bhakti-Sufi Traditions", "An Imperial Capital: Vijayanagara", "Peasants, Zamindars and the State", "Colonialism and the Countryside", "Rebels and the Raj (1857)", "Mahatma Gandhi and the Nationalist Movement", "Framing the Constitution"],
      "Political Science": ["The End of Bipolarity", "Contemporary Centres of Power", "Contemporary South Asia", "International Organisations & Security", "Environment, Natural Resources & Globalisation", "Challenges of Nation Building", "Era of One-Party Dominance & Planned Development", "India's External Relations", "Crisis of Democratic Order & Regional Aspirations", "Recent Developments in Indian Politics"],
      Geography: ["Human Geography: Nature and Scope", "The World Population & Human Development", "Primary, Secondary, Tertiary & Quaternary Activities", "Transport, Communication & International Trade", "India: Population, Human Settlements & Land Resources", "Water, Mineral & Energy Resources in India", "Planning & Sustainable Development in India"],
      Psychology: ["Variations in Psychological Attributes", "Self and Personality", "Meeting Life Challenges", "Psychological Disorders", "Therapeutic Approaches", "Attitude and Social Cognition", "Social Influence and Group Processes"]
    },
    ICSE: {
      Physics: ["Electrostatics", "Current Electricity", "Magnetic Effects of Current and Magnetism", "Electromagnetic Induction and Alternating Currents", "Electromagnetic Waves", "Optics (Ray & Wave Optics)", "Dual Nature of Radiation and Matter", "Atoms and Nuclei", "Electronic Devices"],
      Chemistry: ["Solutions", "Electrochemistry", "Chemical Kinetics", "d- and f-Block Elements", "Coordination Compounds", "Haloalkanes and Haloarenes", "Alcohols, Phenols and Ethers", "Aldehydes, Ketones and Carboxylic Acids", "Organic Compounds Containing Nitrogen", "Biomolecules"],
      Biology: ["Reproduction in Flowering Plants & Humans", "Genetics and Evolution", "Biology and Human Welfare", "Biotechnology and Its Applications", "Ecology and Environment"],
      Mathematics: ["Relations and Functions", "Inverse Trigonometric Functions", "Matrices", "Determinants", "Continuity and Differentiability", "Applications of Derivatives", "Integrals", "Applications of Integrals", "Differential Equations", "Vectors", "Three Dimensional Geometry", "Linear Programming", "Probability"],
      English: [
        "Composition, Directed Writing & Proposal Writing",
        "Functional Grammar & Comprehension",
        "Macbeth — Act 3",
        "Macbeth — Act 4",
        "Macbeth — Act 5",
        "Prism Story: Atithi / Guest",
        "Prism Story: The Cookie Lady",
        "Prism Story: There Will Come Soft Rains",
        "Prism Story: Indigo",
        "Prism Story: The Medicine Bag",
        "Rhapsody Poem: Telephone Conversation",
        "Rhapsody Poem: Tithonus",
        "Rhapsody Poem: Beethoven",
        "Rhapsody Poem: Small Towns and the River",
        "Rhapsody Poem: Death Be Not Proud"
      ],
      "Fine Arts": [
        "Still Life & Nature Study (Colour/Shading)",
        "Original Imaginative Composition & Applied Art",
        "History of Modern Indian & Western Art",
        "Portfolio & Practical Examination"
      ],
      Sociology: [
        "Social Institutions (Family, Kinship, Religion)",
        "Social Stratification & Caste/Class",
        "Tribal India & Rural/Urban Change",
        "Social Movements & Change in India"
      ],
      "Computer Science": ["Boolean Algebra & Computer Hardware", "Java Objects, Recursion & Inheritance", "Data Structures (Stacks, Queues, Linked Lists, Trees)", "Complexity & Computational Thinking"],
      "Physical Education": ["Sociological Aspects of Physical Education", "Training Methods", "Career Aspects & Competitions", "Health Education & Sports Injuries"],
      Accountancy: ["Partnership Accounts (Fundamentals, Admission, Retirement, Dissolution)", "Joint Stock Company Accounts (Shares & Debentures)", "Financial Statement Analysis", "Cash Flow Statement & Ratio Analysis"],
      "Business Studies": ["Human Resource Management", "Business Communication", "Business Correspondence", "Business Regulators and Intermediaries"],
      Economics: ["Microeconomic Theory", "Theory of Income and Employment", "Money and Banking", "Balance of Payment and Exchange Rate", "Public Finance & National Income"],
      History: ["Towards Independence and Partition (1935–1947)", "Establishment of Indian Democracy", "Development of Indian Democracy & Foreign Policy", "World War II & Decolonisation", "Cold War, Protest Movements & Middle East"],
      "Political Science": ["Forms of Government", "Constitution & Franchise/Representation", "Organs of the Government", "Indian Democracy: Fundamental Rights, DPSP & Local Self-Government"],
      Geography: ["Physical Environment of India", "Population & Human Settlements", "Resources of India & their Utilisation", "Infrastructural Resources & Industries", "Regional Economic Development"],
      Psychology: ["Intelligence and Ability", "Personality", "Lifespan Development", "Stress and Stress Management", "Psychological Disorders & Psychotherapy", "Social Thought and Social Behaviour"]
    },
    JEE: {
      Physics: ["Gauss's Law & Dielectrics in Capacitors (Advanced)", "RC & LR Transient Circuits", "Biot-Savart & Ampere's Law Applications", "Motional EMF, Self/Mutual Inductance & Eddy Currents", "YDSE Variations & Thin Film Interference", "Photoelectric Effect, X-Rays & Nuclear Reactions", "Logic Gates & Semiconductor Diode Circuits"],
      Chemistry: ["Solid State & Surface Chemistry (JEE Advanced)", "Chemical Kinetics (Radioactivity & Parallel Reactions)", "Coordination Chemistry (Isomerism & CFT)", "Named Organic Reactions (Aldol, Cannizzaro, Grignard)", "Qualitative Inorganic Salt Analysis", "Polymers & Practical Organic Chemistry"],
      Mathematics: ["Functional Equations & Inverse Functions", "Definite Integration (Leibniz & King's Rule)", "Area Under Curves & Orthogonal Trajectories", "3D Geometry (Skew Lines & Planes)", "Vector Triple Products", "Probability (Bayes' Theorem & Distributions)"]
    },
    NEET: {
      Physics: ["Electrostatics, Gauss Law & Capacitors (NEET Numericals)", "Current Electricity & Kirchhoff's Shortcuts", "Magnetism, EMI & AC Circuits", "Ray & Wave Optics (Prism, Lenses, YDSE)", "Modern Physics (Dual Nature, Atoms, Nuclei — High Weightage!)", "Semiconductors & Logic Gates"],
      Chemistry: ["Solutions & Colligative Properties", "Electrochemistry (Nernst & Faraday)", "Chemical Kinetics (1st Order Half-Life)", "d/f-Block & Coordination Compounds (CFT/VBT)", "Haloalkanes, Alcohols, Carbonyls, Amines (All Named Reactions)", "Biomolecules (Vitamins, Amino Acids, Carbohydrates)"],
      Biology: ["NEET Botany: Sexual Reproduction in Flowering Plants", "NEET Genetics: Inheritance, Molecular Basis & Lac Operon (Highest Weightage!)", "NEET Biotech: Principles, pBR322, PCR & Applications", "NEET Zoology: Human Reproduction, Health, Evolution & Immunity", "NEET Ecology: Populations, Ecosystem & Biodiversity"]
    }
  }
};

/* =================================
   SAFE LOCAL STORAGE & STATE
================================= */

function loadData(key, fallback) {
  try {
    const data = localStorage.getItem(key);
    return data === null ? fallback : JSON.parse(data);
  } catch {
    return fallback;
  }
}

const DEFAULT_PROFILE = {
  classLevel: "11",
  stream: "PCM",
  board: "CBSE",
  includeJee: false,
  includeNeet: false,
  visibleSubjects: ["Physics", "Chemistry", "Mathematics"],
  userGoal: "",
  setupDone: false
};

let academicProfile = { ...DEFAULT_PROFILE, ...loadData("sf_profile", {}) };
let syllabusProgress = loadData("sf_syllabus_progress", {});
let flashcardProgress = loadData("sf_flashcard_mastery", {});
let flashcardSrs = loadData("sf_flashcard_srs", {});
let flashcardRevMeta = loadData("sf_revision_meta", { todayKey: "", reviewedToday: 0, totalReviewed: 0 });
let tasks = loadData("sf_tasks", []);
let calendarDate = new Date();
let selectedCalendarDate = new Date();

// Permanent lifetime history (survives task deletions so XP, streak, weekly chart & calendar never drop!)
let dailyCompletions = loadData("sf_daily_completions", {}); // { "YYYY-MM-DD": count }
let completedDays = loadData("sf_completed_days", []); // ["YYYY-MM-DD", ...]
let calendarArchive = loadData("sf_calendar_archive", []); // [{ id, name, subject, dueDate, completedAt }]
let weeklyHistory = loadData("sf_weekly_history", {}); // { "YYYY-MM-DD": count }
let lifetimeCompletedTasks = Math.max(0, Number(localStorage.getItem("sf_lifetime_completed") || 0));

if (!dailyCompletions || typeof dailyCompletions !== "object") dailyCompletions = {};
if (!Array.isArray(completedDays)) completedDays = [];
if (!Array.isArray(calendarArchive)) calendarArchive = [];
if (!weeklyHistory || typeof weeklyHistory !== "object") weeklyHistory = {};

const notesInput = document.getElementById("notesInput");
const savedLabel = document.getElementById("savedLabel");

function getWeekKey(input = Date.now()) {
  const d = input instanceof Date ? new Date(input.getTime()) : new Date(input);
  if (Number.isNaN(d.getTime())) return getWeekKey(Date.now());
  const utc = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = (utc.getUTCDay() + 6) % 7; // Monday = 0
  utc.setUTCDate(utc.getUTCDate() - day);
  return `${utc.getUTCFullYear()}-${String(utc.getUTCMonth() + 1).padStart(2, "0")}-${String(utc.getUTCDate()).padStart(2, "0")}`;
}

let currentWeekKey = getWeekKey();
let sessionsToday = Math.max(0, Number(localStorage.getItem("sf_sessions_today") || 0));
let totalFocusSessions = Math.max(sessionsToday, Number(localStorage.getItem("sf_total_focus_sessions") || 0));
let storedWeekKey = localStorage.getItem("sf_week_key") || "";
let weeklyFocusSessions = storedWeekKey === currentWeekKey
  ? Math.min(totalFocusSessions, Math.max(0, Number(localStorage.getItem("sf_weekly_focus_sessions") || 0)))
  : 0;
if (storedWeekKey !== currentWeekKey) {
  localStorage.setItem("sf_week_key", currentWeekKey);
  localStorage.setItem("sf_weekly_focus_sessions", "0");
}

function ensureCurrentWeek() {
  const latest = getWeekKey();
  if (latest !== currentWeekKey) {
    currentWeekKey = latest;
    weeklyFocusSessions = 0;
    localStorage.setItem("sf_week_key", currentWeekKey);
    localStorage.setItem("sf_weekly_focus_sessions", "0");
    scheduleCloudSave();
  }
  return currentWeekKey;
}

function getWeeklyCompletedTasks() {
  const wk = ensureCurrentWeek();
  const fromHistory = Number(weeklyHistory[wk] || 0);
  const fromTasks = tasks.filter((t) => t.done && t.completedAt && getWeekKey(t.completedAt) === wk).length;
  return Math.max(fromHistory, fromTasks);
}

function getEffectiveCompletedCount() {
  const activeDone = tasks.filter((t) => t.done).length;
  return Math.max(lifetimeCompletedTasks, activeDone);
}

function persistHistoryLocal() {
  try {
    localStorage.setItem("sf_daily_completions", JSON.stringify(dailyCompletions));
    localStorage.setItem("sf_completed_days", JSON.stringify(completedDays));
    localStorage.setItem("sf_calendar_archive", JSON.stringify(calendarArchive.slice(-500)));
    localStorage.setItem("sf_weekly_history", JSON.stringify(weeklyHistory));
    localStorage.setItem("sf_lifetime_completed", String(lifetimeCompletedTasks));
  } catch {}
}

function recordTaskCompletion(task) {
  if (!task || task.counted) return;
  task.counted = true;
  const ts = task.completedAt || Date.now();
  const dayKey = getCalendarDateKey(new Date(ts));
  const wk = getWeekKey(ts);

  lifetimeCompletedTasks = Math.max(lifetimeCompletedTasks + 1, tasks.filter((t) => t.done).length);
  dailyCompletions[dayKey] = Number(dailyCompletions[dayKey] || 0) + 1;
  weeklyHistory[wk] = Number(weeklyHistory[wk] || 0) + 1;
  if (!completedDays.includes(dayKey)) completedDays.push(dayKey);
  if (!calendarArchive.some((a) => String(a.id) === String(task.id))) {
    calendarArchive.push({
      id: task.id,
      name: task.name,
      subject: task.subject || "General",
      dueDate: task.dueDate || dayKey,
      completedAt: ts
    });
    if (calendarArchive.length > 500) calendarArchive = calendarArchive.slice(-500);
  }
  persistHistoryLocal();
}

function seedHistoryFromActiveTasks() {
  let changed = false;
  tasks.forEach((t) => {
    if (!t.done) return;
    if (!t.completedAt) {
      t.completedAt = t.dueDate ? new Date(t.dueDate + "T12:00:00").getTime() : (Number(t.createdAt) || Date.now());
      changed = true;
    }
    const dayKey = getCalendarDateKey(new Date(t.completedAt));
    const wk = getWeekKey(t.completedAt);
    if (!completedDays.includes(dayKey)) { completedDays.push(dayKey); changed = true; }
    if (!dailyCompletions[dayKey]) { dailyCompletions[dayKey] = 0; }
    if (!calendarArchive.some((a) => String(a.id) === String(t.id))) {
      calendarArchive.push({
        id: t.id,
        name: t.name,
        subject: t.subject || "General",
        dueDate: t.dueDate || dayKey,
        completedAt: t.completedAt
      });
      changed = true;
    }
    if (!t.counted) {
      t.counted = true;
      dailyCompletions[dayKey] = Math.max(Number(dailyCompletions[dayKey] || 0) + 1, 1);
      weeklyHistory[wk] = Math.max(Number(weeklyHistory[wk] || 0) + 1, 1);
      changed = true;
    }
  });
  const activeDone = tasks.filter((t) => t.done).length;
  if (activeDone > lifetimeCompletedTasks) { lifetimeCompletedTasks = activeDone; changed = true; }
  if (changed) persistHistoryLocal();
}

if (!Array.isArray(tasks)) tasks = [];

function getSubjectsForProfile(classLevel, stream) {
  if (classLevel === "11" || classLevel === "12") {
    return AVAILABLE_SUBJECTS[classLevel][stream] || AVAILABLE_SUBJECTS[classLevel].PCM;
  }
  return AVAILABLE_SUBJECTS[classLevel] || AVAILABLE_SUBJECTS["9"];
}

/* =================================
   WELCOME & FOUNDERS INTRO FLOW
================================= */

const welcomeStep1 = document.getElementById("welcomeStep1");
const welcomeStep2 = document.getElementById("welcomeStep2");
const welcomeNextBtn = document.getElementById("welcomeNextBtn");
const welcomeBackBtn = document.getElementById("welcomeBackBtn");
const welcomeFinishBtn = document.getElementById("welcomeFinishBtn");
const goalCards = document.querySelectorAll(".goal-card");
const openFoundersBtn = document.getElementById("openFoundersBtn");
const userGoalBanner = document.getElementById("userGoalBanner");

let selectedGoal = academicProfile.userGoal || localStorage.getItem("sf_goal") || "";

function updateGoalBanner() {
  if (userGoalBanner) {
    userGoalBanner.textContent = selectedGoal
      ? `Goal: ${selectedGoal}`
      : "Your space to focus and grow";
  }
}

function showWelcomeOverlay(startStep = 1) {
  if (welcomeStep1) welcomeStep1.hidden = startStep !== 1;
  if (welcomeStep2) welcomeStep2.hidden = startStep !== 2;
  goalCards.forEach((c) => c.classList.toggle("active", c.dataset.goal === selectedGoal));
  showOnlyScreen("welcome");
}

updateGoalBanner();

welcomeNextBtn?.addEventListener("click", () => {
  if (welcomeStep1) welcomeStep1.hidden = true;
  if (welcomeStep2) welcomeStep2.hidden = false;
});

welcomeBackBtn?.addEventListener("click", () => {
  if (welcomeStep2) welcomeStep2.hidden = true;
  if (welcomeStep1) welcomeStep1.hidden = false;
});

goalCards.forEach((card) => {
  card.addEventListener("click", () => {
    selectedGoal = card.dataset.goal;
    goalCards.forEach((c) => c.classList.remove("active"));
    card.classList.add("active");
  });
});

welcomeFinishBtn?.addEventListener("click", () => {
  if (!selectedGoal) selectedGoal = "Ace Board Exams (Class 9–12)";
  localStorage.setItem("sf_goal", selectedGoal);
  localStorage.setItem("sf_welcome_seen", "1");
  academicProfile.userGoal = selectedGoal;

  if (selectedGoal.includes("JEE") && (academicProfile.classLevel === "11" || academicProfile.classLevel === "12")) {
    academicProfile.includeJee = true;
  }

  localStorage.setItem("sf_profile", JSON.stringify(academicProfile));
  updateGoalBanner();
  scheduleCloudSave();

  if (currentUser) {
    showOnlyScreen("app");
  } else {
    showOnlyScreen("auth");
  }
});

openFoundersBtn?.addEventListener("click", () => showWelcomeOverlay(1));

/* =================================
   FIRESTORE CLOUD SYNC
================================= */

let currentUser = null;
let dataLoaded = false;
let cloudSaveTimer = null;
let retentionData = loadData("sf_retention", {});
let multiNotes = loadData("sf_multi_notes", null);
let mockTests = loadData("sf_mock_tests", []);
let mistakes = loadData("sf_mistakes", []);
let customDecks = loadData("sf_custom_decks", []);
let chapterConfidence = loadData("sf_chapter_confidence", {});

function scheduleCloudSave(immediate = false) {
  if (!currentUser || !dataLoaded) return;

  clearTimeout(cloudSaveTimer);
  const runSave = async () => {
    try {
      const userRef = doc(db, "users", currentUser.uid);
      await setDoc(userRef, {
        tasks,
        notes: notesInput ? notesInput.value : "",
        academicProfile,
        syllabusProgress,
        flashcardProgress,
        flashcardSrs,
        flashcardRevMeta,
        retentionData,
        ...(Array.isArray(multiNotes) ? { multiNotes: multiNotes.slice(0, 100) } : {}),
        mockTests: Array.isArray(mockTests) ? mockTests.slice(0, 200) : [],
        mistakes: Array.isArray(mistakes) ? mistakes.slice(0, 250) : [],
        customDecks: Array.isArray(customDecks) ? customDecks.slice(0, 50) : [],
        chapterConfidence,
        dailyCompletions,
        completedDays: completedDays.slice(-730),
        calendarArchive: calendarArchive.slice(-500),
        weeklyHistory,
        lifetimeCompletedTasks,
        totalFocusSessions,
        sessionsToday,
        focusGoal: localStorage.getItem("sf_focus_goal") || "",
        theme: localStorage.getItem("sf_theme") || "dark",
        cursorStyle: localStorage.getItem("sf_cursor") || "liquid",
        weekKey: ensureCurrentWeek(),
        weeklyFocusSessions: Math.min(totalFocusSessions, weeklyFocusSessions),
        updatedAt: serverTimestamp()
      }, { merge: true });
      if (savedLabel) savedLabel.textContent = "☁ Cloud Saved";
      emitStatsUpdated();
    } catch (error) {
      console.error("Cloud save error:", error);
      if (savedLabel) savedLabel.textContent = "Offline — saved locally";
    }
  };
  if (immediate) runSave();
  else cloudSaveTimer = setTimeout(runSave, 700);
}

window.addEventListener("beforeunload", () => scheduleCloudSave(true));
document.addEventListener("visibilitychange", () => {
  if (document.hidden) scheduleCloudSave(true);
});

/* =================================
   AUTH: LOGIN (USERNAME OR EMAIL + PASS) | SIGNUP (USERNAME + EMAIL + PASS)
================================= */

const authForm = document.getElementById("authForm");
const authUsername = document.getElementById("authUsername");
const authEmail = document.getElementById("authEmail");
const authPassword = document.getElementById("authPassword");
const authSubmit = document.getElementById("authSubmit");
const authToggle = document.getElementById("authToggle");
const authSubtitle = document.getElementById("authSubtitle");
const authMessage = document.getElementById("authMessage");
const logoutBtn = document.getElementById("logoutBtn");
const userEmail = document.getElementById("userEmail");

let isSignup = false;

function syncAuthMode() {
  if (!authSubmit || !authUsername || !authEmail || !authPassword) return;
  authSubmit.textContent = isSignup ? "Create Account" : "Sign In";
  if (authSubtitle) {
    authSubtitle.textContent = isSignup
      ? "Create your StudyFlow account."
      : "Welcome back! Sign in with your username or email.";
  }
  if (authToggle) {
    authToggle.textContent = isSignup
      ? "Already have an account? Sign in"
      : "New here? Create an account";
  }

  authUsername.placeholder = isSignup ? "Choose a username" : "Enter your username or email";
  authPassword.autocomplete = isSignup ? "new-password" : "current-password";

  authEmail.hidden = !isSignup;
  authEmail.required = isSignup;
  authEmail.disabled = !isSignup;
  if (!isSignup) authEmail.value = "";
  if (authMessage) authMessage.textContent = "";
}

syncAuthMode();

authToggle?.addEventListener("click", () => {
  isSignup = !isSignup;
  syncAuthMode();
});

authForm?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const usernameInput = authUsername.value.trim();
  const usernameKey = usernameInput.toLowerCase();
  const email = authEmail.value.trim();
  const password = authPassword.value;

  if (authMessage) authMessage.textContent = "";

  try {
    authSubmit.disabled = true;

    if (isSignup) {
      if (!/^[a-zA-Z0-9_]{3,20}$/.test(usernameInput)) {
        throw new Error("Username must be 3–20 characters (letters, numbers or _).");
      }

      const credential = await createUserWithEmailAndPassword(auth, email, password);
      const user = credential.user;

      try {
        await runTransaction(db, async (transaction) => {
          const usernameRef = doc(db, "usernames", usernameKey);
          const userRef = doc(db, "users", user.uid);
          const usernameSnap = await transaction.get(usernameRef);

          if (usernameSnap.exists()) {
            throw new Error("USERNAME_TAKEN");
          }

          transaction.set(usernameRef, {
            uid: user.uid,
            username: usernameKey,
            email: email
          });

          transaction.set(userRef, {
            username: usernameInput,
            email: email,
            tasks: [],
            notes: "",
            academicProfile: { ...DEFAULT_PROFILE, userGoal: selectedGoal },
            syllabusProgress: {},
            createdAt: serverTimestamp()
          });
        });

        if (authMessage) authMessage.textContent = "Account created successfully!";
        showOnlyScreen("app");
      } catch (error) {
        await deleteUser(user).catch(() => {});
        throw error;
      }
    } else {
      let loginEmail = usernameInput;

      if (!usernameInput.includes("@")) {
        const usernameRef = doc(db, "usernames", usernameKey);
        const usernameSnap = await getDoc(usernameRef);

        if (!usernameSnap.exists() || !usernameSnap.data().email) {
          throw new Error("Username not found. Try signing in with your Email + Password instead!");
        }
        loginEmail = usernameSnap.data().email;
      }

      await signInWithEmailAndPassword(auth, loginEmail, password);
      if (authMessage) authMessage.textContent = "Login successful!";
      showOnlyScreen("app");
    }
  } catch (error) {
    console.error("Authentication error:", error);
    if (authMessage) {
      if (error.code === "auth/email-already-in-use") {
        authMessage.textContent = "This email is already registered! Switch to Sign In instead.";
      } else if (error.code === "auth/invalid-credential" || error.code === "auth/wrong-password") {
        authMessage.textContent = "Incorrect email/username or password.";
      } else if (error.message === "USERNAME_TAKEN") {
        authMessage.textContent = "This username is already taken!";
      } else {
        authMessage.textContent = error.message;
      }
    }
  } finally {
    authSubmit.disabled = false;
  }
});

// Forgot Password flow
document.getElementById("forgotPasswordBtn")?.addEventListener("click", async () => {
  const raw = (authUsername?.value || authEmail?.value || "").trim();
  let targetEmail = raw.includes("@") ? raw : "";
  if (!targetEmail && raw) {
    try {
      const snap = await getDoc(doc(db, "usernames", raw.toLowerCase()));
      if (snap.exists() && snap.data()?.email) targetEmail = snap.data().email;
    } catch {}
  }
  if (!targetEmail) {
    const prompted = prompt("Enter your account email to receive a password reset link:")?.trim();
    if (!prompted) return;
    targetEmail = prompted;
  }
  try {
    await sendPasswordResetEmail(auth, targetEmail);
    if (authMessage) authMessage.textContent = `Password reset link sent to ${targetEmail}! Check Inbox / Spam.`;
    window.sfToast?.("Password reset email sent!", "success", targetEmail);
  } catch (err) {
    const msg = err?.code === "auth/invalid-email"
      ? "Please enter a valid email address."
      : err?.code === "auth/user-not-found"
        ? "No account found with that email."
        : (err?.message || "Could not send reset email.");
    if (authMessage) authMessage.textContent = msg;
    window.sfToast?.(msg, "error");
  }
});

// Google Sign-In flow
document.getElementById("googleSignInBtn")?.addEventListener("click", async () => {
  const gBtn = document.getElementById("googleSignInBtn");
  try {
    if (gBtn) gBtn.disabled = true;
    if (authMessage) authMessage.textContent = "";
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    const cred = await signInWithPopup(auth, provider);
    const gUser = cred.user;
    const uRef = doc(db, "users", gUser.uid);
    const snap = await getDoc(uRef).catch(() => null);
    if (!snap || !snap.exists()) {
      await setDoc(uRef, {
        email: gUser.email || "",
        tasks: [],
        notes: "",
        academicProfile: { ...DEFAULT_PROFILE, userGoal: selectedGoal },
        syllabusProgress: {},
        createdAt: serverTimestamp()
      }, { merge: true });
    }
    showOnlyScreen("app");
    window.sfToast?.("Signed in with Google!", "success");
  } catch (err) {
    console.warn("Google Sign-In error:", err);
    if (err?.code === "auth/popup-closed-by-user") return;
    const msg = err?.code === "auth/unauthorized-domain"
      ? "Add this domain in Firebase Auth → Authorized domains."
      : err?.code === "auth/operation-not-allowed"
        ? "Enable Google provider in Firebase Authentication → Sign-in method."
        : (err?.message || "Google Sign-In failed.");
    if (authMessage) authMessage.textContent = msg;
    window.sfToast?.(msg, "error");
  } finally {
    if (gBtn) gBtn.disabled = false;
  }
});

onAuthStateChanged(auth, async (user) => {
  dataLoaded = false;
  clearTimeout(cloudSaveTimer);
  currentUser = user;

  if (!user) {
    if (localStorage.getItem("sf_welcome_seen") === "1") {
      showOnlyScreen("auth");
    } else {
      showWelcomeOverlay(1);
    }
    if (userEmail) userEmail.textContent = "";
    return;
  }

  showOnlyScreen("app");
  if (userEmail) userEmail.textContent = user.email || "Signed in";

  try {
    const userRef = doc(db, "users", user.uid);
    const snapshot = await getDoc(userRef);
    if (auth.currentUser?.uid !== user.uid) return;

    if (snapshot.exists()) {
      const cloudData = snapshot.data();
      if (cloudData.username && userEmail) {
        userEmail.textContent = `@${cloudData.username}`;
      }
      tasks = Array.isArray(cloudData.tasks) ? cloudData.tasks : [];
      if (notesInput) {
        notesInput.value = typeof cloudData.notes === "string" ? cloudData.notes : "";
      }

      if (cloudData.academicProfile) {
        academicProfile = { ...DEFAULT_PROFILE, ...cloudData.academicProfile };
        if (academicProfile.userGoal) {
          selectedGoal = academicProfile.userGoal;
          updateGoalBanner();
        }
        localStorage.setItem("sf_profile", JSON.stringify(academicProfile));
      }
      if (cloudData.syllabusProgress && typeof cloudData.syllabusProgress === "object") {
        syllabusProgress = cloudData.syllabusProgress;
        localStorage.setItem("sf_syllabus_progress", JSON.stringify(syllabusProgress));
      }
      if (cloudData.flashcardProgress && typeof cloudData.flashcardProgress === "object") {
        flashcardProgress = { ...flashcardProgress, ...cloudData.flashcardProgress };
        localStorage.setItem("sf_flashcard_mastery", JSON.stringify(flashcardProgress));
      }
      if (cloudData.flashcardSrs && typeof cloudData.flashcardSrs === "object") {
        flashcardSrs = { ...flashcardSrs, ...cloudData.flashcardSrs };
        localStorage.setItem("sf_flashcard_srs", JSON.stringify(flashcardSrs));
      }
      if (cloudData.flashcardRevMeta && typeof cloudData.flashcardRevMeta === "object") {
        flashcardRevMeta = { ...flashcardRevMeta, ...cloudData.flashcardRevMeta };
        localStorage.setItem("sf_revision_meta", JSON.stringify(flashcardRevMeta));
      }
      window.sfFlashcards?.mergeCloudMastery?.(flashcardProgress, flashcardSrs, flashcardRevMeta);

      if (cloudData.retentionData && typeof cloudData.retentionData === "object") {
        retentionData = { ...retentionData, ...cloudData.retentionData };
        localStorage.setItem("sf_retention", JSON.stringify(retentionData));
      }
      if (Array.isArray(cloudData.multiNotes) && cloudData.multiNotes.length > 0) {
        multiNotes = cloudData.multiNotes;
        localStorage.setItem("sf_multi_notes", JSON.stringify(multiNotes));
      }
      if (Array.isArray(cloudData.mockTests)) {
        mockTests = cloudData.mockTests;
        localStorage.setItem("sf_mock_tests", JSON.stringify(mockTests));
      }
      if (Array.isArray(cloudData.mistakes)) {
        mistakes = cloudData.mistakes;
        localStorage.setItem("sf_mistakes", JSON.stringify(mistakes));
      }
      if (Array.isArray(cloudData.customDecks)) {
        customDecks = cloudData.customDecks;
        localStorage.setItem("sf_custom_decks", JSON.stringify(customDecks));
      }
      if (cloudData.chapterConfidence && typeof cloudData.chapterConfidence === "object") {
        chapterConfidence = { ...chapterConfidence, ...cloudData.chapterConfidence };
        localStorage.setItem("sf_chapter_confidence", JSON.stringify(chapterConfidence));
      }
      window.dispatchEvent(new CustomEvent("sf:cloud-hydrated"));

      if (cloudData.dailyCompletions && typeof cloudData.dailyCompletions === "object") {
        Object.entries(cloudData.dailyCompletions).forEach(([k, v]) => {
          dailyCompletions[k] = Math.max(Number(dailyCompletions[k] || 0), Number(v || 0));
        });
      }
      if (Array.isArray(cloudData.completedDays)) {
        const mergedDays = new Set([...completedDays, ...cloudData.completedDays]);
        completedDays = [...mergedDays].sort();
      }
      if (Array.isArray(cloudData.calendarArchive)) {
        const seenIds = new Set(calendarArchive.map((a) => String(a.id)));
        cloudData.calendarArchive.forEach((a) => {
          if (a && !seenIds.has(String(a.id))) { calendarArchive.push(a); seenIds.add(String(a.id)); }
        });
      }
      if (cloudData.weeklyHistory && typeof cloudData.weeklyHistory === "object") {
        Object.entries(cloudData.weeklyHistory).forEach(([k, v]) => {
          weeklyHistory[k] = Math.max(Number(weeklyHistory[k] || 0), Number(v || 0));
        });
      }
      if (typeof cloudData.lifetimeCompletedTasks === "number" && cloudData.lifetimeCompletedTasks >= 0) {
        lifetimeCompletedTasks = Math.max(lifetimeCompletedTasks, Math.floor(cloudData.lifetimeCompletedTasks));
      }
      if (typeof cloudData.focusGoal === "string" && cloudData.focusGoal) {
        localStorage.setItem("sf_focus_goal", cloudData.focusGoal);
        const fg = document.getElementById("focusGoalInput");
        if (fg) fg.value = cloudData.focusGoal;
      }
      if (typeof cloudData.theme === "string" && THEMES.includes(cloudData.theme)) {
        theme = cloudData.theme;
        localStorage.setItem("sf_theme", theme);
        applyTheme();
      }
      if (typeof cloudData.cursorStyle === "string") {
        cursorStyle = cloudData.cursorStyle;
        localStorage.setItem("sf_cursor", cursorStyle);
        applyCursorStyle();
      }
      seedHistoryFromActiveTasks();
      persistHistoryLocal();
      if (typeof cloudData.totalFocusSessions === "number" && cloudData.totalFocusSessions >= 0) {
        totalFocusSessions = Math.max(totalFocusSessions, Math.floor(cloudData.totalFocusSessions), sessionsToday);
        localStorage.setItem("sf_total_focus_sessions", String(totalFocusSessions));
      }
      const wk = ensureCurrentWeek();
      if (cloudData.weekKey === wk && typeof cloudData.weeklyFocusSessions === "number" && cloudData.weeklyFocusSessions >= 0) {
        weeklyFocusSessions = Math.min(totalFocusSessions, Math.max(weeklyFocusSessions, Math.floor(cloudData.weeklyFocusSessions)));
      } else if (cloudData.weekKey && cloudData.weekKey !== wk) {
        weeklyFocusSessions = 0;
      }
      localStorage.setItem("sf_week_key", wk);
      localStorage.setItem("sf_weekly_focus_sessions", String(weeklyFocusSessions));
      dataLoaded = true;
    } else {
      tasks = loadData("sf_tasks", []);
      if (notesInput) notesInput.value = localStorage.getItem("sf_notes") || "";
      dataLoaded = true;
      scheduleCloudSave();
    }

    renderTasks();
    renderSubjectsUI();
    window.sfXP?.syncXPFeedback?.(window.sfApp?.getStats?.() || {}, true);
    emitStatsUpdated();
    if (savedLabel) savedLabel.textContent = "☁ Cloud Synced";

    if (!academicProfile.setupDone) {
      openProfileSetupModal();
    }
  } catch (error) {
    console.error("Cloud loading error:", error);
    dataLoaded = true;
    renderTasks();
    renderSubjectsUI();
  }
});

logoutBtn?.addEventListener("click", async () => {
  await signOut(auth);
});

/* =================================
   1. DATE
================================= */

const dateElement = document.getElementById("todayDate");
if (dateElement) {
  dateElement.textContent = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

/* =================================
   2. TASK PLANNER + EDITABLE TASKS
================================= */

const taskInput = document.getElementById("taskInput");
const subjectSelect = document.getElementById("subjectSelect");
const taskList = document.getElementById("taskList");
const addTaskBtn = document.getElementById("addTaskBtn");
const filterButtons = document.querySelectorAll(".filter-btn");
const prioritySelect = document.getElementById("prioritySelect");
const dueDateInput = document.getElementById("dueDateInput");

const editModal = document.getElementById("editModal");
const closeEditModal = document.getElementById("closeEditModal");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const saveEditBtn = document.getElementById("saveEditBtn");
const editTaskName = document.getElementById("editTaskName");
const editSubject = document.getElementById("editSubject");
const editPriority = document.getElementById("editPriority");
const editDueDate = document.getElementById("editDueDate");

const analyticsTotal = document.getElementById("analyticsTotal");
const analyticsCompleted = document.getElementById("analyticsCompleted");
const analyticsPending = document.getElementById("analyticsPending");
const analyticsRate = document.getElementById("analyticsRate");

let currentFilter = "all";
let editingTaskId = null;

function saveTasks() {
  localStorage.setItem("sf_tasks", JSON.stringify(tasks));
  scheduleCloudSave();
}

function updateStats() {
  const activeTotal = tasks.length;
  const activeDone = tasks.filter((task) => task.done).length;
  const lifetimeDone = getEffectiveCompletedCount();
  const displayTotal = Math.max(activeTotal, lifetimeDone);
  const percent = activeTotal === 0 ? (lifetimeDone > 0 ? 100 : 0) : Math.round((activeDone / activeTotal) * 100);

  const totalEl = document.getElementById("totalTasks");
  const compEl = document.getElementById("completedTasks");
  const pctEl = document.getElementById("progressPercent");
  const barEl = document.getElementById("progressBar");

  if (totalEl) totalEl.textContent = displayTotal;
  if (compEl) compEl.textContent = lifetimeDone;
  if (pctEl) pctEl.textContent = percent + "%";
  if (barEl) barEl.style.width = percent + "%";

  if (analyticsTotal) analyticsTotal.textContent = displayTotal;
  if (analyticsCompleted) analyticsCompleted.textContent = lifetimeDone;
  if (analyticsPending) analyticsPending.textContent = Math.max(0, activeTotal - activeDone);
  if (analyticsRate) analyticsRate.textContent = (displayTotal ? Math.round((lifetimeDone / displayTotal) * 100) : 0) + "%";

  const streak = computeStudyStreak();
  const streakEl = document.getElementById("studyStreak");
  if (streakEl) streakEl.textContent = `${streak} Day${streak === 1 ? "" : "s"}`;

  renderWeeklyChart();
  renderSubjectStats();
  renderCalendar();
  emitStatsUpdated();
}

function computeStudyStreak() {
  const days = new Set(completedDays);
  tasks.forEach((t) => {
    if (!t.done || !t.completedAt) return;
    const d = new Date(t.completedAt);
    if (Number.isNaN(d.getTime())) return;
    days.add(getCalendarDateKey(d));
  });
  Object.entries(dailyCompletions).forEach(([k, v]) => {
    if (Number(v || 0) > 0) days.add(k);
  });
  // Streak Freeze: frozen days bridge a missed day without losing the streak!
  const frozen = Array.isArray(retentionData?.frozenDays) ? retentionData.frozenDays : [];
  frozen.forEach((k) => { if (typeof k === "string") days.add(k); });
  if (days.size === 0) return 0;

  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  if (!days.has(getCalendarDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!days.has(getCalendarDateKey(cursor))) return 0;
  }

  let streak = 0;
  while (days.has(getCalendarDateKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function computeScore() {
  const completed = getEffectiveCompletedCount();
  const streak = computeStudyStreak();
  return completed * 10 + totalFocusSessions * 25 + streak * 15;
}

function computeTodayTasksDone() {
  const todayKey = getCalendarDateKey(new Date());
  const fromHistory = Number(dailyCompletions[todayKey] || 0);
  const fromTasks = tasks.filter((t) => {
    if (!t.done || !t.completedAt) return false;
    const d = new Date(t.completedAt);
    return !Number.isNaN(d.getTime()) && getCalendarDateKey(d) === todayKey;
  }).length;
  return Math.max(fromHistory, fromTasks);
}

function updateDashboardXPBanner() {
  const banner = document.getElementById("dashXpBanner");
  if (!banner || !window.sfXP) return;
  const completed = getEffectiveCompletedCount();
  const streak = computeStudyStreak();
  const xpTotal = window.sfXP.calculateXP({ completedTasks: completed, focusSessions: totalFocusSessions, streak });
  const info = window.sfXP.getLevelInfo(xpTotal);
  const todayTasks = computeTodayTasksDone();
  const gEl = document.getElementById("dashXpGrade");
  const tEl = document.getElementById("dashXpTitle");
  const aEl = document.getElementById("dashXpAmount");
  const bEl = document.getElementById("dashXpBar");
  const sEl = document.getElementById("dashXpSub");
  banner.style.setProperty("--grade-color", info.color);
  banner.style.setProperty("--grade-glow", info.glow);
  if (gEl) gEl.textContent = info.grade;
  if (tEl) tEl.textContent = `Lv. ${info.level} · ${info.icon} ${info.title}`;
  if (aEl) aEl.textContent = `${info.xp.toLocaleString()} XP`;
  if (bEl) bEl.style.width = `${info.progressPct}%`;
  if (sEl) {
    sEl.textContent = `${info.xpToNextLevel} XP to Lv. ${info.level + 1} · Today: ${todayTasks} task${todayTasks === 1 ? "" : "s"} (+${todayTasks * 10} XP) · Streak: ${streak}d 🔥`;
  }
}

function emitStatsUpdated() {
  updateDashboardXPBanner();
  window.dispatchEvent(new CustomEvent("sf:stats-updated", { detail: window.sfApp?.getStats?.() }));
}

function renderSubjectStats() {
  const box = document.getElementById("subjectAnalytics");
  if (!box) return;
  const stats = {};
  tasks.forEach((t) => {
    const s = (stats[t.subject || "General"] ||= { done: 0, total: 0 });
    s.total++;
    if (t.done) s.done++;
  });
  box.innerHTML = Object.entries(stats).map(([name, s]) => {
    const pct = Math.round((s.done / s.total) * 100);
    const safe = name.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
    return `<div class="subj-row"><span>${safe}</span><small>${s.done}/${s.total} · ${pct}%</small>
      <div class="subj-track"><div style="width:${pct}%"></div></div></div>`;
  }).join("") || "<p>Add tasks to see subject progress.</p>";
}

/* WEEKLY PRODUCTIVITY CHART (INCLUDES ALL STORED + ARCHIVED + ACTIVE TASKS!) */

function renderWeeklyChart() {
  const chart = document.getElementById("weeklyChart");
  if (!chart) return;

  const today = new Date();
  const weekData = [];
  let weeklyTotalDone = 0;

  // Deduplicate completed tasks across both active list & permanent archive by task ID
  const uniqueByDay = new Map();
  const addDayEntry = (dayKey, id) => {
    if (!uniqueByDay.has(dayKey)) uniqueByDay.set(dayKey, new Set());
    uniqueByDay.get(dayKey).add(String(id));
  };
  tasks.forEach((t) => {
    if (!t.done) return;
    const ts = t.completedAt || (t.dueDate ? new Date(t.dueDate + "T12:00:00").getTime() : t.createdAt);
    if (!ts) return;
    const d = new Date(ts);
    if (!Number.isNaN(d.getTime())) addDayEntry(getCalendarDateKey(d), t.id);
  });
  calendarArchive.forEach((a) => {
    const ts = a.completedAt || (a.dueDate ? new Date(a.dueDate + "T12:00:00").getTime() : null);
    if (!ts) return;
    const d = new Date(ts);
    if (!Number.isNaN(d.getTime())) addDayEntry(getCalendarDateKey(d), a.id);
  });

  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setHours(0, 0, 0, 0);
    date.setDate(today.getDate() - i);
    const dayKey = getCalendarDateKey(date);

    const uniqueCount = uniqueByDay.get(dayKey)?.size || 0;
    const storedCount = Number(dailyCompletions[dayKey] || 0);
    const count = Math.max(uniqueCount, storedCount);
    weeklyTotalDone += count;

    weekData.push({
      day: date.toLocaleDateString("en-US", { weekday: "short" }),
      count
    });
  }

  const best = weekData.reduce((a, b) => (b.count > a.count ? b : a), { day: "—", count: 0 });
  const sumEl = document.getElementById("weeklySummaryText");
  if (sumEl) {
    sumEl.textContent = `${weeklyTotalDone} task${weeklyTotalDone === 1 ? "" : "s"} stored in the last 7 days` +
      (best.count > 0 ? ` · Best day: ${best.day} (${best.count} done)` : " · Complete a task to light up your chart!");
  }

  const maxCount = Math.max(...weekData.map((item) => item.count), 1);

  chart.innerHTML = weekData.map((item) => `
    <div class="chart-bar">
      <small class="chart-bar-val">${item.count}</small>
      <div class="chart-bar-track">
        <div class="chart-bar-fill${item.count > 0 ? " has-data" : ""}"
             style="height: ${item.count > 0 ? Math.max(12, Math.round((item.count / maxCount) * 100)) : 4}%">
        </div>
      </div>
      <span class="chart-bar-day">${item.day}</span>
    </div>
  `).join("");
}

function openEditModal(task) {
  if (!editModal) return;
  editingTaskId = task.id;
  editTaskName.value = task.name;
  editPriority.value = ["low", "medium", "high"].includes(task.priority) ? task.priority : "medium";
  editDueDate.value = task.dueDate || "";

  if (![...editSubject.options].some((o) => o.value === task.subject)) {
    const opt = document.createElement("option");
    opt.value = task.subject;
    opt.textContent = task.subject;
    editSubject.appendChild(opt);
  }
  editSubject.value = task.subject;
  editModal.hidden = false;
  editTaskName.focus();
}

function closeEditTaskModal() {
  editingTaskId = null;
  if (editModal) editModal.hidden = true;
}

saveEditBtn?.addEventListener("click", () => {
  const newName = editTaskName.value.trim();
  if (!newName) {
    window.sfToast?.("Task name cannot be empty.", "warn");
    return;
  }

  const target = tasks.find((t) => t.id === editingTaskId);
  if (target) {
    target.name = newName;
    target.subject = editSubject.value;
    target.priority = editPriority.value;
    target.dueDate = editDueDate.value;
    saveTasks();
    renderTasks();
  }
  closeEditTaskModal();
});

cancelEditBtn?.addEventListener("click", closeEditTaskModal);
closeEditModal?.addEventListener("click", closeEditTaskModal);
editModal?.addEventListener("click", (e) => {
  if (e.target === editModal) closeEditTaskModal();
});

function renderTasks() {
  if (!taskList) return;
  taskList.innerHTML = "";

  const filteredTasks = tasks.filter((task) => {
    if (currentFilter === "pending") return !task.done;
    if (currentFilter === "completed") return task.done;
    return true;
  });

  if (filteredTasks.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent =
      currentFilter === "pending"
        ? "No pending tasks!"
        : currentFilter === "completed"
          ? "No completed tasks yet!"
          : "No tasks yet. Add your first task!";
    taskList.appendChild(empty);
  }

  filteredTasks.forEach((task) => {
    const item = document.createElement("div");
    item.className = "task-item" + (task.done ? " done" : "");

    const left = document.createElement("div");
    left.className = "task-left";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.addEventListener("change", () => {
      task.done = checkbox.checked;
      if (task.done) {
        task.completedAt = Date.now();
        recordTaskCompletion(task);
      } else {
        task.completedAt = null;
      }
      saveTasks();
      renderTasks();
      scheduleCloudSave(true);
      window.sfXP?.syncXPFeedback?.(window.sfApp?.getStats?.() || {}, !task.done);
    });

    const info = document.createElement("div");
    info.className = "task-info";

    const title = document.createElement("span");
    title.className = "task-title";
    title.textContent = task.name;

    const subject = document.createElement("small");
    subject.textContent = task.subject;

    const meta = document.createElement("div");
    meta.className = "task-meta";

    const priority = document.createElement("span");
    const priorityValue = ["low", "medium", "high"].includes(task.priority) ? task.priority : "medium";
    priority.className = `priority-badge priority-${priorityValue}`;
    priority.textContent = priorityValue.charAt(0).toUpperCase() + priorityValue.slice(1);
    meta.appendChild(priority);

    if (task.dueDate) {
      const due = document.createElement("span");
      due.className = "due-badge";
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const deadline = new Date(task.dueDate + "T00:00:00");
      due.textContent = "Due: " + deadline.toLocaleDateString("en-IN");
      if (!task.done && deadline < today) {
        due.classList.add("overdue");
        due.textContent += " • Overdue";
      }
      meta.appendChild(due);
    }

    info.append(title, subject, meta);
    left.append(checkbox, info);

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "edit-btn";
    editBtn.textContent = "✎";
    editBtn.title = "Edit task";
    editBtn.addEventListener("click", () => openEditModal(task));

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "×";
    deleteBtn.title = "Delete task";
    deleteBtn.addEventListener("click", () => {
      tasks = tasks.filter((t) => t.id !== task.id);
      saveTasks();
      renderTasks();
    });

    actions.append(editBtn, deleteBtn);
    item.append(left, actions);
    taskList.appendChild(item);
  });

  updateStats();
}

function addTask() {
  const name = taskInput.value.trim();
  if (!name) {
    window.sfToast?.("Please enter a task first!", "warn");
    return;
  }

  tasks.push({
    id: Date.now() + Math.random(),
    name,
    subject: subjectSelect.value,
    done: false,
    createdAt: Date.now(),
    completedAt: null,
    priority: prioritySelect.value,
    dueDate: dueDateInput.value
  });

  taskInput.value = "";
  dueDateInput.value = "";
  prioritySelect.value = "medium";
  saveTasks();
  renderTasks();
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    filterButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");
    renderTasks();
  });
});

addTaskBtn?.addEventListener("click", addTask);
taskInput?.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addTask();
});

renderTasks();

/* =================================
   3. STREAMS, SUBJECTS & FULL SYLLABUS
================================= */

const subjectGrid = document.getElementById("subjectGrid");
const badgeClass = document.getElementById("badgeClass");
const badgeStream = document.getElementById("badgeStream");
const badgeBoard = document.getElementById("badgeBoard");
const badgeJee = document.getElementById("badgeJee");
const subjectToggleChipsContainer = document.getElementById("subjectToggleChips");

const profileSetupModal = document.getElementById("profileSetupModal");
const openProfileSetupBtn = document.getElementById("openProfileSetupBtn");
const closeProfileModal = document.getElementById("closeProfileModal");
const classChoiceBtns = document.querySelectorAll("[data-class]");
const streamOptionBox = document.getElementById("streamOptionBox");
const streamChoiceBtns = document.querySelectorAll("[data-stream]");
const boardChoiceBtns = document.querySelectorAll("[data-board]");
const icseBoardBtn = document.getElementById("icseBoardBtn");
const jeeOptionBox = document.getElementById("jeeOptionBox");
const jeeToggleInput = document.getElementById("jeeToggleInput");
const modalSubjectChoices = document.getElementById("modalSubjectChoices");
const saveProfileSetupBtn = document.getElementById("saveProfileSetupBtn");

const syllabusModal = document.getElementById("syllabusModal");
const closeSyllabusModal = document.getElementById("closeSyllabusModal");
const syllabusModalMeta = document.getElementById("syllabusModalMeta");
const syllabusModalTitle = document.getElementById("syllabusModalTitle");
const syllabusProgressText = document.getElementById("syllabusProgressText");
const syllabusProgressPercent = document.getElementById("syllabusProgressPercent");
const syllabusModalBar = document.getElementById("syllabusModalBar");
const syllabusSearch = document.getElementById("syllabusSearch");
const syllabusFilterBtns = document.querySelectorAll(".syl-filter");
const sylFilterJee = document.getElementById("sylFilterJee");
const syllabusChapterList = document.getElementById("syllabusChapterList");

let draftProfile = { ...academicProfile };
let activeSyllabusSubject = null;
let activeSyllabusFilter = "all";

function saveAcademicState() {
  localStorage.setItem("sf_profile", JSON.stringify(academicProfile));
  localStorage.setItem("sf_syllabus_progress", JSON.stringify(syllabusProgress));
  scheduleCloudSave();
}

function getBoardDisplayLabel(classLevel, board) {
  return board === "ICSE" && (classLevel === "11" || classLevel === "12")
    ? "ICSE / ISC"
    : board;
}

function getChaptersForSubject(subject) {
  const { classLevel, board, stream, includeJee, includeNeet } = academicProfile;
  const classData = SYLLABUS_DB[classLevel] || SYLLABUS_DB["11"];
  const boardChapters = (classData[board] && classData[board][subject]) || [];

  const chapters = boardChapters.map((title, index) => ({
    key: `${classLevel}_${board}_${subject}_B_${index}`,
    title,
    isJee: false,
    isNeet: false
  }));

  const isJeeActive = (classLevel === "11" || classLevel === "12") && ["PCM", "PCMB"].includes(stream) && includeJee;
  if (isJeeActive && classData.JEE?.[subject]) {
    classData.JEE[subject].forEach((title, index) => {
      chapters.push({
        key: `${classLevel}_JEE_${subject}_J_${index}`,
        title,
        isJee: true,
        isNeet: false
      });
    });
  }

  const isNeetActive = (classLevel === "11" || classLevel === "12") && ["PCB", "PCMB"].includes(stream) && includeNeet;
  if (isNeetActive && classData.NEET?.[subject]) {
    classData.NEET[subject].forEach((title, index) => {
      chapters.push({
        key: `${classLevel}_NEET_${subject}_N_${index}`,
        title,
        isJee: false,
        isNeet: true
      });
    });
  }

  return chapters;
}

function syncPlannerDropdowns() {
  const allowed = getSubjectsForProfile(academicProfile.classLevel, academicProfile.stream);
  const activeSubs = academicProfile.visibleSubjects.filter((s) => allowed.includes(s));
  const list = [...(activeSubs.length ? activeSubs : allowed), "Revision", "Other"];

  [subjectSelect, editSubject].forEach((selectEl) => {
    if (!selectEl) return;
    const prev = selectEl.value;
    selectEl.innerHTML = "";
    list.forEach((sub) => {
      const opt = document.createElement("option");
      opt.value = sub;
      opt.textContent = sub;
      selectEl.appendChild(opt);
    });
    if (list.includes(prev)) selectEl.value = prev;
  });
}

function renderSubjectsUI() {
  const { classLevel, stream, board, includeJee, includeNeet } = academicProfile;
  const isSenior = classLevel === "11" || classLevel === "12";
  const allowedSubjects = getSubjectsForProfile(classLevel, stream);

  academicProfile.visibleSubjects = academicProfile.visibleSubjects.filter((s) =>
    allowedSubjects.includes(s)
  );
  if (academicProfile.visibleSubjects.length === 0) {
    academicProfile.visibleSubjects = allowedSubjects.slice(0, 3);
  }

  const showJee = isSenior && ["PCM", "PCMB"].includes(stream) && includeJee;
  const showNeet = isSenior && ["PCB", "PCMB"].includes(stream) && includeNeet;
  const badgeNeet = document.getElementById("badgeNeet");
  if (badgeClass) badgeClass.textContent = `Class ${classLevel}`;
  if (badgeStream) {
    badgeStream.hidden = !isSenior;
    badgeStream.textContent = STREAM_LABELS[stream] || "Science (PCM)";
  }
  if (badgeBoard) badgeBoard.textContent = getBoardDisplayLabel(classLevel, board);
  if (badgeJee) badgeJee.hidden = !showJee;
  if (badgeNeet) badgeNeet.hidden = !showNeet;

  if (subjectToggleChipsContainer) {
    subjectToggleChipsContainer.innerHTML = "";
    allowedSubjects.forEach((sub) => {
      const meta = SUBJECT_META[sub] || { icon: "📘" };
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "subject-toggle-chip" + (academicProfile.visibleSubjects.includes(sub) ? " active" : "");
      chip.textContent = `${meta.icon} ${sub}`;
      chip.addEventListener("click", () => {
        if (academicProfile.visibleSubjects.includes(sub)) {
          if (academicProfile.visibleSubjects.length === 1) {
            window.sfToast?.("Keep at least one subject visible on your homepage.", "warn");
            return;
          }
          academicProfile.visibleSubjects = academicProfile.visibleSubjects.filter((s) => s !== sub);
        } else {
          academicProfile.visibleSubjects.push(sub);
        }
        saveAcademicState();
        renderSubjectsUI();
      });
      subjectToggleChipsContainer.appendChild(chip);
    });
  }

  syncPlannerDropdowns();

  if (!subjectGrid) return;
  subjectGrid.innerHTML = "";

  academicProfile.visibleSubjects.forEach((subject) => {
    const meta = SUBJECT_META[subject] || { icon: "📘", subtitle: "Full chapter syllabus" };
    const chapters = getChaptersForSubject(subject);
    const total = chapters.length;
    const completed = chapters.filter((ch) => syllabusProgress[ch.key]).length;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

    const card = document.createElement("div");
    card.className = "subject-card";
    const hasFc = ["Physics", "Chemistry", "Mathematics", "Biology", "English"].includes(subject);
    card.innerHTML = `
      <div>
        <div class="subject-card-top">
          <div class="subject-icon">${meta.icon}</div>
          <span class="subject-percent-badge">${percent}%</span>
        </div>
        <h3>${subject}</h3>
        <p>${meta.subtitle}</p>
      </div>
      <div class="subject-card-progress">
        <div class="subject-card-meta">
          <span>${completed} / ${total} chapters</span>
          <span>Class ${classLevel} ${getBoardDisplayLabel(classLevel, board)}</span>
        </div>
        <div class="progress-track">
          <div class="syllabus-bar-fill" style="width: ${percent}%"></div>
        </div>
        <div class="subject-card-actions-row">
          <span class="open-syllabus-hint">Open Full Syllabus →</span>
          ${hasFc ? `<button type="button" class="subject-fc-btn" data-open-fc="${subject}">🃏 Flashcards</button>` : ""}
        </div>
      </div>
    `;
    const fcBtn = card.querySelector("[data-open-fc]");
    if (fcBtn) {
      fcBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        window.sfFlashcards?.openSubject?.(subject);
      });
    }
    card.addEventListener("click", () => openSyllabusModal(subject));
    subjectGrid.appendChild(card);
  });
}

function syncProfileModalUI() {
  const isSenior = draftProfile.classLevel === "11" || draftProfile.classLevel === "12";
  const allowedSubjects = getSubjectsForProfile(draftProfile.classLevel, draftProfile.stream);

  classChoiceBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.class === draftProfile.classLevel);
  });

  if (streamOptionBox) streamOptionBox.hidden = !isSenior;
  streamChoiceBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.stream === draftProfile.stream);
  });

  if (icseBoardBtn) icseBoardBtn.textContent = isSenior ? "ICSE / ISC" : "ICSE";
  boardChoiceBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.board === draftProfile.board);
  });

  const canUseJee = isSenior && ["PCM", "PCMB"].includes(draftProfile.stream);
  if (jeeOptionBox) jeeOptionBox.hidden = !canUseJee;
  if (!canUseJee) draftProfile.includeJee = false;
  if (jeeToggleInput) jeeToggleInput.checked = Boolean(draftProfile.includeJee);

  const canUseNeet = isSenior && ["PCB", "PCMB"].includes(draftProfile.stream);
  const neetOptionBox = document.getElementById("neetOptionBox");
  const neetToggleInput = document.getElementById("neetToggleInput");
  if (neetOptionBox) neetOptionBox.hidden = !canUseNeet;
  if (!canUseNeet) draftProfile.includeNeet = false;
  if (neetToggleInput) neetToggleInput.checked = Boolean(draftProfile.includeNeet);

  draftProfile.visibleSubjects = draftProfile.visibleSubjects.filter((s) => allowedSubjects.includes(s));
  if (draftProfile.visibleSubjects.length === 0) {
    draftProfile.visibleSubjects = allowedSubjects.slice(0, 3);
  }

  if (modalSubjectChoices) {
    modalSubjectChoices.innerHTML = "";
    allowedSubjects.forEach((sub) => {
      const meta = SUBJECT_META[sub] || { icon: "📘" };
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-pill" + (draftProfile.visibleSubjects.includes(sub) ? " active" : "");
      btn.textContent = `${meta.icon} ${sub}`;
      btn.addEventListener("click", () => {
        if (draftProfile.visibleSubjects.includes(sub)) {
          if (draftProfile.visibleSubjects.length === 1) return;
          draftProfile.visibleSubjects = draftProfile.visibleSubjects.filter((s) => s !== sub);
        } else {
          draftProfile.visibleSubjects.push(sub);
        }
        syncProfileModalUI();
      });
      modalSubjectChoices.appendChild(btn);
    });
  }
}

function openProfileSetupModal() {
  if (!profileSetupModal) return;
  draftProfile = {
    ...academicProfile,
    visibleSubjects: [...academicProfile.visibleSubjects]
  };
  syncProfileModalUI();
  profileSetupModal.hidden = false;
}

openProfileSetupBtn?.addEventListener("click", openProfileSetupModal);
closeProfileModal?.addEventListener("click", () => {
  if (profileSetupModal) profileSetupModal.hidden = true;
});
profileSetupModal?.addEventListener("click", (e) => {
  if (e.target === profileSetupModal) profileSetupModal.hidden = true;
});

classChoiceBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    draftProfile.classLevel = btn.dataset.class;
    syncProfileModalUI();
  });
});

streamChoiceBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    draftProfile.stream = btn.dataset.stream;
    draftProfile.visibleSubjects = getSubjectsForProfile(draftProfile.classLevel, draftProfile.stream).slice(0, 4);
    syncProfileModalUI();
  });
});

boardChoiceBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    draftProfile.board = btn.dataset.board;
    syncProfileModalUI();
  });
});

jeeToggleInput?.addEventListener("change", () => {
  draftProfile.includeJee = jeeToggleInput.checked;
});
document.getElementById("neetToggleInput")?.addEventListener("change", (e) => {
  draftProfile.includeNeet = e.target.checked;
});

saveProfileSetupBtn?.addEventListener("click", () => {
  academicProfile = { ...draftProfile, setupDone: true };
  saveAcademicState();
  renderSubjectsUI();
  if (profileSetupModal) profileSetupModal.hidden = true;
});

function openSyllabusModal(subject) {
  if (!syllabusModal) return;
  activeSyllabusSubject = subject;
  activeSyllabusFilter = "all";
  if (syllabusSearch) syllabusSearch.value = "";

  const { classLevel, stream, board, includeJee, includeNeet } = academicProfile;
  const showJee = (classLevel === "11" || classLevel === "12") && ["PCM", "PCMB"].includes(stream) && includeJee &&
    Boolean(SYLLABUS_DB[classLevel]?.JEE?.[subject]);
  const showNeet = (classLevel === "11" || classLevel === "12") && ["PCB", "PCMB"].includes(stream) && includeNeet &&
    Boolean(SYLLABUS_DB[classLevel]?.NEET?.[subject]);
  const meta = SUBJECT_META[subject] || { icon: "📘" };

  if (syllabusModalTitle) syllabusModalTitle.textContent = `${meta.icon} ${subject} Syllabus`;
  if (syllabusModalMeta) {
    syllabusModalMeta.textContent =
      `CLASS ${classLevel} • ${getBoardDisplayLabel(classLevel, board)}` +
      (showJee ? " • + JEE" : "") +
      (showNeet ? " • + NEET" : "");
  }

  if (sylFilterJee) sylFilterJee.hidden = !showJee;
  const sylFilterNeet = document.getElementById("sylFilterNeet");
  if (sylFilterNeet) sylFilterNeet.hidden = !showNeet;
  syllabusFilterBtns.forEach((btn) => btn.classList.toggle("active", btn.dataset.sylFilter === "all"));

  renderSyllabusChapters();
  syllabusModal.hidden = false;
}

function renderSyllabusChapters() {
  if (!activeSyllabusSubject || !syllabusChapterList) return;

  const allChapters = getChaptersForSubject(activeSyllabusSubject);
  const completedCount = allChapters.filter((ch) => syllabusProgress[ch.key]).length;
  const totalCount = allChapters.length;
  const percent = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  if (syllabusProgressText) syllabusProgressText.textContent = `${completedCount} of ${totalCount} chapters completed`;
  if (syllabusProgressPercent) syllabusProgressPercent.textContent = `${percent}%`;
  if (syllabusModalBar) syllabusModalBar.style.width = `${percent}%`;

  const query = (syllabusSearch?.value || "").trim().toLowerCase();
  const filtered = allChapters.filter((ch) => {
    const isDone = Boolean(syllabusProgress[ch.key]);
    if (activeSyllabusFilter === "pending" && isDone) return false;
    if (activeSyllabusFilter === "completed" && !isDone) return false;
    if (activeSyllabusFilter === "jee" && !ch.isJee) return false;
    if (activeSyllabusFilter === "neet" && !ch.isNeet) return false;
    if (query && !ch.title.toLowerCase().includes(query)) return false;
    return true;
  });

  syllabusChapterList.innerHTML = "";
  if (filtered.length === 0) {
    syllabusChapterList.innerHTML = `<p class="empty">No matching chapters found.</p>`;
    return;
  }

  filtered.forEach((ch) => {
    const isDone = Boolean(syllabusProgress[ch.key]);
    const row = document.createElement("div");
    row.className = "chapter-row" + (isDone ? " done" : "");

    const label = document.createElement("label");
    label.className = "chapter-left";

    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = isDone;
    cb.addEventListener("change", () => {
      if (cb.checked) {
        syllabusProgress[ch.key] = true;
        chapterConfidence[ch.key] = "mastered";
      } else {
        delete syllabusProgress[ch.key];
        if (chapterConfidence[ch.key] === "mastered") delete chapterConfidence[ch.key];
      }
      localStorage.setItem("sf_chapter_confidence", JSON.stringify(chapterConfidence));
      saveAcademicState();
      renderSyllabusChapters();
      renderSubjectsUI();
      window.sfWeightage?.refreshBanner?.();
    });

    const nameSpan = document.createElement("span");
    nameSpan.className = "chapter-name";
    nameSpan.textContent = ch.title;

    // Weightage badge (High / Med / Core)
    const wt = window.sfWeightage?.getWeightage?.(ch.title);
    if (wt) {
      const wtSpan = document.createElement("span");
      wtSpan.className = `wt-pill wt-${wt.level}`;
      wtSpan.textContent = wt.label;
      nameSpan.appendChild(wtSpan);
    }

    if (ch.isJee) {
      const jeeBadge = document.createElement("span");
      jeeBadge.className = "chapter-jee-tag";
      jeeBadge.textContent = "JEE";
      nameSpan.appendChild(jeeBadge);
    }
    if (ch.isNeet) {
      const neetBadge = document.createElement("span");
      neetBadge.className = "chapter-neet-tag";
      neetBadge.textContent = "NEET";
      nameSpan.appendChild(neetBadge);
    }

    label.append(cb, nameSpan);

    const rowActions = document.createElement("div");
    rowActions.className = "chapter-row-actions";

    // 4-state Confidence pill (New -> Reading -> Weak -> Strong)
    if (window.sfWeightage) {
      const curState = isDone ? "mastered" : (chapterConfidence[ch.key] || "none");
      const meta = window.sfWeightage.getConfMeta(curState);
      const confBtn = document.createElement("button");
      confBtn.type = "button";
      confBtn.className = "conf-pill";
      confBtn.textContent = meta.short;
      confBtn.title = `Confidence: ${meta.label} (click to cycle)`;
      confBtn.style.setProperty("--conf-c", meta.color);
      confBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const nextSt = window.sfWeightage.nextConfState(curState);
        if (nextSt === "mastered") syllabusProgress[ch.key] = true;
        else delete syllabusProgress[ch.key];
        chapterConfidence[ch.key] = nextSt;
        localStorage.setItem("sf_chapter_confidence", JSON.stringify(chapterConfidence));
        saveAcademicState();
        renderSyllabusChapters();
        renderSubjectsUI();
        window.sfWeightage.refreshBanner();
      });
      rowActions.appendChild(confBtn);
    }

    const deckCount = window.sfFlashcards?.getDeckCardCount?.(
      activeSyllabusSubject,
      ch.title,
      academicProfile.classLevel
    ) || 0;
    if (deckCount > 0) {
      const cardsBtn = document.createElement("button");
      cardsBtn.type = "button";
      cardsBtn.className = "chapter-cards-btn";
      cardsBtn.textContent = `🃏 ${deckCount}`;
      cardsBtn.title = `Open ${ch.title} flashcards`;
      cardsBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        window.sfFlashcards?.openDeck?.(
          activeSyllabusSubject,
          ch.title,
          academicProfile.classLevel
        );
      });
      rowActions.appendChild(cardsBtn);
    }

    const plannerBtn = document.createElement("button");
    plannerBtn.type = "button";
    plannerBtn.className = "add-to-planner-btn";
    plannerBtn.textContent = "+ Planner";
    plannerBtn.addEventListener("click", () => {
      tasks.push({
        id: Date.now() + Math.random(),
        name: `Study: ${ch.title}`,
        subject: activeSyllabusSubject,
        done: false,
        createdAt: Date.now(),
        completedAt: null,
        priority: ch.isJee ? "high" : "medium",
        dueDate: ""
      });
      saveTasks();
      renderTasks();
      plannerBtn.textContent = "✓ Added";
      plannerBtn.classList.add("added");
      setTimeout(() => {
        plannerBtn.textContent = "+ Planner";
        plannerBtn.classList.remove("added");
      }, 1500);
    });

    rowActions.appendChild(plannerBtn);
    row.append(label, rowActions);
    syllabusChapterList.appendChild(row);
  });
}

syllabusSearch?.addEventListener("input", renderSyllabusChapters);
syllabusFilterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    activeSyllabusFilter = btn.dataset.sylFilter;
    syllabusFilterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderSyllabusChapters();
  });
});
closeSyllabusModal?.addEventListener("click", () => {
  if (syllabusModal) syllabusModal.hidden = true;
});
syllabusModal?.addEventListener("click", (e) => {
  if (e.target === syllabusModal) syllabusModal.hidden = true;
});

renderSubjectsUI();

/* =================================
   4. CUSTOMIZABLE FOCUS ROOM + AMBIENT AUDIO
================================= */

let duration = 25 * 60;
let timeLeft = duration;
let timer = null;
let currentLabel = "FOCUS SESSION";

const timerDisplay = document.getElementById("timerDisplay");
const timerLabel = document.getElementById("timerLabel");
const sessionCountBadge = document.getElementById("sessionCountBadge");
const focusGoalInput = document.getElementById("focusGoalInput");
const customMinutesInput = document.getElementById("customMinutesInput");
const applyCustomTimerBtn = document.getElementById("applyCustomTimerBtn");

if (sessionCountBadge) sessionCountBadge.textContent = `🔥 ${sessionsToday} Sessions Today`;
if (focusGoalInput) {
  focusGoalInput.value = localStorage.getItem("sf_focus_goal") || "";
  focusGoalInput.addEventListener("input", () => {
    localStorage.setItem("sf_focus_goal", focusGoalInput.value);
  });
}

function updateTimer() {
  if (!timerDisplay) return;
  const m = Math.floor(timeLeft / 60);
  const s = timeLeft % 60;
  timerDisplay.textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function stopTimer() {
  clearInterval(timer);
  timer = null;
}

document.getElementById("startTimer")?.addEventListener("click", () => {
  if (timer !== null) return;
  timer = setInterval(() => {
    if (timeLeft > 0) {
      timeLeft--;
      updateTimer();
    } else {
      stopTimer();
      if (timerLabel) timerLabel.textContent = "SESSION COMPLETE!";
      if (!currentLabel.includes("BREAK")) {
        ensureCurrentWeek();
        sessionsToday++;
        totalFocusSessions++;
        weeklyFocusSessions = Math.min(totalFocusSessions, weeklyFocusSessions + 1);
        localStorage.setItem("sf_sessions_today", String(sessionsToday));
        localStorage.setItem("sf_total_focus_sessions", String(totalFocusSessions));
        localStorage.setItem("sf_week_key", currentWeekKey);
        localStorage.setItem("sf_weekly_focus_sessions", String(weeklyFocusSessions));
        if (sessionCountBadge) sessionCountBadge.textContent = `🔥 ${sessionsToday} Sessions Today`;
        scheduleCloudSave();
        emitStatsUpdated();
        window.sfXP?.syncXPFeedback?.(window.sfApp?.getStats?.() || {}, false);
      }
      window.sfToast?.("Focus session complete! Great work!", "success", "+25 XP earned");
    }
  }, 1000);
});

document.getElementById("pauseTimer")?.addEventListener("click", stopTimer);
document.getElementById("resetTimer")?.addEventListener("click", () => {
  stopTimer();
  timeLeft = duration;
  if (timerLabel) timerLabel.textContent = currentLabel;
  updateTimer();
});

document.querySelectorAll(".timer-modes .mode").forEach((button) => {
  button.addEventListener("click", () => {
    stopTimer();
    document.querySelectorAll(".timer-modes .mode").forEach((m) => m.classList.remove("active"));
    button.classList.add("active");
    duration = Number(button.dataset.minutes) * 60;
    timeLeft = duration;
    currentLabel = button.dataset.label;
    if (timerLabel) timerLabel.textContent = currentLabel;
    updateTimer();
  });
});

applyCustomTimerBtn?.addEventListener("click", () => {
  const mins = Math.min(180, Math.max(1, Number(customMinutesInput?.value) || 25));
  stopTimer();
  document.querySelectorAll(".timer-modes .mode").forEach((m) => m.classList.remove("active"));
  duration = mins * 60;
  timeLeft = duration;
  currentLabel = `CUSTOM (${mins} MIN)`;
  if (timerLabel) timerLabel.textContent = currentLabel;
  updateTimer();
});

updateTimer();

let audioCtx = null;
let noiseNode = null;
let extraNodes = [];
let soundInterval = null;
let gainNode = null;
const soundPills = document.querySelectorAll(".sound-pill");
const soundVolume = document.getElementById("soundVolume");

function stopAmbientSound() {
  clearInterval(soundInterval);
  soundInterval = null;
  if (noiseNode) {
    try { noiseNode.stop(); } catch {}
    try { noiseNode.disconnect(); } catch {}
    noiseNode = null;
  }
  extraNodes.forEach((n) => {
    try { n.stop?.(); } catch {}
    try { n.disconnect?.(); } catch {}
  });
  extraNodes = [];
}

function playAmbientSound(type) {
  stopAmbientSound();
  if (type === "none") return;

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!audioCtx) audioCtx = new AudioContextClass();
  if (audioCtx.state === "suspended") audioCtx.resume();

  gainNode = audioCtx.createGain();
  gainNode.gain.value = Number(soundVolume?.value || 0.35);
  gainNode.connect(audioCtx.destination);

  if (type === "custom") {
    noiseNode = audioCtx.createOscillator();
    noiseNode.frequency.value = Number(document.getElementById("freqInput")?.value) || 432;
    noiseNode.connect(gainNode);
    noiseNode.start();
    return;
  }

  // Stereo binaural beats (headphones recommended!)
  const binauralMap = { binaural40: [200, 240], alpha10: [200, 210], beta16: [200, 216], theta6: [180, 186] };
  if (binauralMap[type]) {
    const [fL, fR] = binauralMap[type];
    const oscL = audioCtx.createOscillator();
    const oscR = audioCtx.createOscillator();
    const panL = audioCtx.createStereoPanner ? audioCtx.createStereoPanner() : null;
    const panR = audioCtx.createStereoPanner ? audioCtx.createStereoPanner() : null;
    const toneGain = audioCtx.createGain();
    toneGain.gain.value = 0.25;
    oscL.type = "sine"; oscR.type = "sine";
    oscL.frequency.value = fL; oscR.frequency.value = fR;
    toneGain.connect(gainNode);
    if (panL && panR) {
      panL.pan.value = -1; panR.pan.value = 1;
      oscL.connect(panL); panL.connect(toneGain);
      oscR.connect(panR); panR.connect(toneGain);
      extraNodes.push(oscL, oscR, panL, panR, toneGain);
    } else {
      oscL.connect(toneGain); oscR.connect(toneGain);
      extraNodes.push(oscL, oscR, toneGain);
    }
    oscL.start(); oscR.start();
    return;
  }

  // Soft warm ambient chord drone for deep reading
  if (type === "pad") {
    const freqs = [130.81, 164.81, 196.0, 246.94]; // Cmaj7
    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 420;
    const padGain = audioCtx.createGain();
    padGain.gain.value = 0.08;
    filter.connect(padGain);
    padGain.connect(gainNode);
    freqs.forEach((f, i) => {
      const o = audioCtx.createOscillator();
      o.type = i % 2 === 0 ? "triangle" : "sine";
      o.frequency.value = f;
      o.connect(filter);
      o.start();
      extraNodes.push(o);
    });
    extraNodes.push(filter, padGain);
    return;
  }

  // Gentle singing-bowl interval chimes
  if (type === "chimes") {
    const ringBowl = () => {
      if (!audioCtx || !gainNode) return;
      const now = audioCtx.currentTime;
      [396, 528, 792].forEach((f, i) => {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.type = "sine";
        o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.14 / (i + 1), now + 0.15);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 6.5);
        o.connect(g);
        g.connect(gainNode);
        o.start(now);
        o.stop(now + 6.6);
      });
    };
    ringBowl();
    soundInterval = setInterval(ringBowl, 14000);
    return;
  }

  const bufferSize = audioCtx.sampleRate * 3;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);

  let lastOut = 0;
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    if (type === "brown") {
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 3.2;
    } else if (type === "rain") {
      data[i] = (lastOut + 0.08 * white) / 1.08;
      lastOut = data[i];
      data[i] *= 1.8;
    } else if (type === "pink" || type === "wind") {
      lastOut = 0.97 * lastOut + 0.03 * white;
      data[i] = type === "pink" ? lastOut * 2.5 + white * 0.08
        : lastOut * 5 * (0.55 + 0.45 * Math.sin((2 * Math.PI * i) / bufferSize));
    } else if (type === "ocean") {
      lastOut = (lastOut + 0.02 * white) / 1.02;
      data[i] = lastOut * 5.2 * Math.sin((Math.PI * i) / bufferSize) ** 2;
    } else if (type === "fireplace") {
      lastOut = (lastOut + 0.03 * white) / 1.03;
      const crackle = Math.random() < 0.0018 ? (Math.random() * 2 - 1) * 0.95 : 0;
      data[i] = lastOut * 2.4 + crackle;
    } else if (type === "cafe") {
      lastOut = 0.94 * lastOut + 0.06 * white;
      const murmur = 0.65 + 0.35 * Math.sin((2 * Math.PI * 0.7 * i) / audioCtx.sampleRate) * Math.sin((2 * Math.PI * 1.9 * i) / audioCtx.sampleRate);
      data[i] = lastOut * 1.8 * murmur;
    } else if (type === "library") {
      lastOut = 0.985 * lastOut + 0.015 * white;
      data[i] = lastOut * 1.15;
    } else if (type === "fan") {
      lastOut = (lastOut + 0.05 * white) / 1.05;
      data[i] = lastOut * 1.5 + 0.08 * Math.sin((2 * Math.PI * 110 * i) / audioCtx.sampleRate);
    } else {
      data[i] = white * 0.45;
    }
  }

  noiseNode = audioCtx.createBufferSource();
  noiseNode.buffer = buffer;
  noiseNode.loop = true;

  noiseNode.connect(gainNode);
  noiseNode.start();
}

soundPills.forEach((pill) => {
  pill.addEventListener("click", () => {
    soundPills.forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    playAmbientSound(pill.dataset.sound);
  });
});

soundVolume?.addEventListener("input", () => {
  if (gainNode) gainNode.gain.value = Number(soundVolume.value);
});

/* =================================
   5. MULTI-THEME SWITCHER (14 THEMES) + CURSOR SELECTOR
================================= */

const THEMES = [
  "dark", "light", "cyberpunk", "lofi", "galaxy", "sakura", "forest", "sunset",
  "ocean", "aurora", "midnight", "coffee", "lavender", "solar"
];
const THEME_META_COLORS = {
  dark: "#0b0d17", light: "#71866A", cyberpunk: "#070510", lofi: "#0c141d",
  galaxy: "#04050d", sakura: "#180d16", forest: "#07140e", sunset: "#1a0e0b",
  ocean: "#041624", aurora: "#06141a", midnight: "#000000", coffee: "#18110d",
  lavender: "#130f22", solar: "#1a1306"
};
const THEME_LABELS = {
  dark: "✦ Cosmic", light: "🌿 Sage", cyberpunk: "⚡ Cyber", lofi: "🌧 Lo-Fi",
  galaxy: "🌌 Galaxy", sakura: "🌸 Sakura", forest: "🌲 Forest", sunset: "🌅 Sunset",
  ocean: "🌊 Ocean", aurora: "🪐 Aurora", midnight: "🖤 OLED", coffee: "☕ Coffee",
  lavender: "💜 Lavender", solar: "☀ Solar"
};

const themePills = document.querySelectorAll(".theme-pill");
const mobileThemeBtn = document.getElementById("mobileThemeBtn");
const themeColorMeta = document.getElementById("themeColorMeta");

let theme = localStorage.getItem("sf_theme") || "dark";
if (!THEMES.includes(theme)) theme = "dark";

function applyTheme() {
  document.body.classList.toggle("light", theme === "light");
  document.body.dataset.theme = theme;
  themePills.forEach((pill) => pill.classList.toggle("active", pill.dataset.theme === theme));
  if (mobileThemeBtn) mobileThemeBtn.textContent = THEME_LABELS[theme] || "✦ Theme";
  if (themeColorMeta) themeColorMeta.setAttribute("content", THEME_META_COLORS[theme] || "#0b0d17");
}

applyTheme();

themePills.forEach((pill) => {
  pill.addEventListener("click", () => {
    theme = pill.dataset.theme;
    localStorage.setItem("sf_theme", theme);
    applyTheme();
  });
});

mobileThemeBtn?.addEventListener("click", () => {
  theme = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
  localStorage.setItem("sf_theme", theme);
  applyTheme();
});

const cursorStyleSelect = document.getElementById("cursorStyleSelect");
let cursorStyle = localStorage.getItem("sf_cursor") || "liquid";

function applyCursorStyle() {
  document.body.dataset.cursor = cursorStyle;
  if (cursorStyleSelect) cursorStyleSelect.value = cursorStyle;
}

applyCursorStyle();

cursorStyleSelect?.addEventListener("change", () => {
  cursorStyle = cursorStyleSelect.value;
  localStorage.setItem("sf_cursor", cursorStyle);
  applyCursorStyle();
});

/* =================================
   6. AUTO-SAVING NOTES & NAV
================================= */

if (notesInput) {
  notesInput.value = localStorage.getItem("sf_notes") || "";
  notesInput.addEventListener("input", () => {
    localStorage.setItem("sf_notes", notesInput.value);
    if (savedLabel) savedLabel.textContent = "● Saving...";
    scheduleCloudSave();
  });
}

const PAGES = [
  "dashboard",
  "planner",
  "subjects",
  "revise",
  "mocks",
  "focus",
  "analytics",
  "calendar",
  "guide",
  "friends",
  "leaderboard",
  "notifications",
  "reviews",
  "profile",
  "notes"
];

let currentActivePage = "dashboard";
const navStack = [];

function syncBackButton() {
  const b = document.getElementById("topbarBackBtn");
  if (!b) return;
  b.hidden = currentActivePage === "dashboard" && navStack.length === 0;
}

function goBackInApp() {
  if (document.body.classList.contains("sf-drawer-open")) {
    document.body.classList.remove("sf-drawer-open");
    const bd = document.getElementById("mobileNavBackdrop");
    if (bd) bd.hidden = true;
    return true;
  }
  const vc = document.getElementById("sfCallOverlay");
  if (vc && !vc.hidden) { window.sfVideoCall?.leave?.(); return true; }
  const aiBox = document.getElementById("aiBox");
  if (aiBox && !aiBox.hidden) { aiBox.hidden = true; return true; }
  const openModal = [...document.querySelectorAll(".sf-modal")].find((m) => !m.hidden);
  if (openModal) { openModal.hidden = true; return true; }
  const ntBox = document.getElementById("ntBox");
  if (ntBox && !ntBox.hidden) { ntBox.hidden = true; return true; }
  const frChat = document.getElementById("frChat");
  if (currentActivePage === "friends" && frChat && !frChat.hidden) {
    document.getElementById("frCloseChat")?.click();
    return true;
  }
  if (navStack.length > 0) {
    const prev = navStack.pop();
    setActivePage(prev, { pushHistory: false, recordStack: false });
    return true;
  }
  if (currentActivePage !== "dashboard") {
    setActivePage("dashboard", { pushHistory: false, recordStack: false });
    return true;
  }
  return false;
}

function setActivePage(pageName, opts = true) {
  const updateHash = typeof opts === "boolean" ? opts : (opts?.pushHistory !== false);
  const recordStack = typeof opts === "boolean" ? opts : (opts?.recordStack !== false);
  const target = PAGES.includes(pageName) ? pageName : "dashboard";

  if (recordStack && target !== currentActivePage) {
    navStack.push(currentActivePage);
    if (navStack.length > 30) navStack.shift();
  }
  currentActivePage = target;

  document.querySelectorAll(".sf-page").forEach((el) => {
    el.hidden = el.dataset.page !== target;
  });
  document.querySelectorAll("nav a[data-page-link]").forEach((item) => {
    item.classList.toggle("active", item.dataset.pageLink === target);
  });
  document.querySelectorAll("#mobileBottomNav [data-go-page]").forEach((item) => {
    item.classList.toggle("active", item.dataset.goPage === target);
  });
  document.body.classList.remove("sf-drawer-open");
  const bd = document.getElementById("mobileNavBackdrop");
  if (bd) bd.hidden = true;

  if (updateHash && location.hash !== `#${target}`) {
    history.pushState({ sfPage: target }, "", `#${target}`);
  }
  syncBackButton();
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (target === "calendar") renderCalendar();
  if (target === "analytics") updateStats();
  window.dispatchEvent(new CustomEvent("sf:page-change", { detail: { page: target } }));
}

document.getElementById("topbarBackBtn")?.addEventListener("click", () => {
  goBackInApp();
});

// Prevent mobile / browser Back button from closing the whole app!
window.addEventListener("popstate", (e) => {
  const nextPage = e.state?.sfPage || location.hash.replace(/^#/, "");
  if (document.body.classList.contains("sf-drawer-open") ||
      (document.getElementById("sfCallOverlay") && !document.getElementById("sfCallOverlay").hidden) ||
      (document.getElementById("aiBox") && !document.getElementById("aiBox").hidden) ||
      [...document.querySelectorAll(".sf-modal")].some((m) => !m.hidden)) {
    goBackInApp();
    history.pushState({ sfPage: currentActivePage }, "", `#${currentActivePage}`);
    return;
  }
  if (PAGES.includes(nextPage) && nextPage !== currentActivePage) {
    setActivePage(nextPage, { pushHistory: false, recordStack: false });
  } else if (currentActivePage !== "dashboard") {
    setActivePage("dashboard", { pushHistory: false, recordStack: false });
    history.pushState({ sfPage: "dashboard" }, "", "#dashboard");
  }
});

document.querySelectorAll("nav a[data-page-link]").forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    setActivePage(link.dataset.pageLink);
  });
});

document.querySelectorAll("[data-go-page]").forEach((btn) => {
  btn.addEventListener("click", () => setActivePage(btn.dataset.goPage));
});

userEmail?.addEventListener("click", () => setActivePage("profile"));
document.getElementById("topbarNotifBtn")?.addEventListener("click", () => setActivePage("notifications"));

window.addEventListener("hashchange", () => {
  const h = location.hash.replace(/^#/, "");
  if (PAGES.includes(h)) setActivePage(h, false);
});

const initialHash = location.hash.replace(/^#/, "");
setActivePage(PAGES.includes(initialHash) ? initialHash : "dashboard", false);

window.sfApp = {
  getWeekKey,
  getStats: () => {
    const wk = ensureCurrentWeek();
    const completedTasks = getEffectiveCompletedCount();
    const activeDone = tasks.filter((t) => t.done).length;
    const totalTasks = Math.max(tasks.length, completedTasks);
    const streak = computeStudyStreak();
    const weeklyCompletedTasks = Math.min(completedTasks, getWeeklyCompletedTasks());
    const safeWeeklyFocus = Math.min(totalFocusSessions, Math.max(0, weeklyFocusSessions));
    return {
      totalTasks,
      activeTasks: tasks.length,
      activeDone,
      completedTasks,
      todayCompletedTasks: computeTodayTasksDone(),
      focusSessions: totalFocusSessions,
      streak,
      score: completedTasks * 10 + totalFocusSessions * 25 + streak * 15,
      weekKey: wk,
      weeklyCompletedTasks,
      weeklyFocusSessions: safeWeeklyFocus,
      weeklyScore: weeklyCompletedTasks * 10 + safeWeeklyFocus * 25,
      classLevel: String(academicProfile.classLevel || ""),
      stream: String(academicProfile.stream || ""),
      board: String(academicProfile.board || ""),
      includeJee: Boolean(academicProfile.includeJee),
      includeNeet: Boolean(academicProfile.includeNeet),
      goal: String(academicProfile.userGoal || selectedGoal || "")
    };
  },
  saveFlashcardProgress: (nextMastery, nextSrs, nextMeta) => {
    if (nextMastery && typeof nextMastery === "object") {
      flashcardProgress = { ...nextMastery };
      localStorage.setItem("sf_flashcard_mastery", JSON.stringify(flashcardProgress));
    }
    if (nextSrs && typeof nextSrs === "object") {
      flashcardSrs = { ...nextSrs };
      localStorage.setItem("sf_flashcard_srs", JSON.stringify(flashcardSrs));
    }
    if (nextMeta && typeof nextMeta === "object") {
      flashcardRevMeta = { ...nextMeta };
      localStorage.setItem("sf_revision_meta", JSON.stringify(flashcardRevMeta));
    }
    scheduleCloudSave();
  },
  getUser: () => currentUser,
  getDailyCompletions: () => ({ ...dailyCompletions }),
  getCompletedDays: () => [...completedDays],
  getTasksSnapshot: () => tasks.map((t) => ({ ...t })),
  getRetentionData: () => ({ ...retentionData }),
  saveRetentionData: (next) => {
    retentionData = { ...retentionData, ...(next || {}) };
    localStorage.setItem("sf_retention", JSON.stringify(retentionData));
    scheduleCloudSave();
    updateStats();
  },
  getMultiNotes: () => (Array.isArray(multiNotes) ? multiNotes : null),
  saveMultiNotes: (next) => {
    multiNotes = Array.isArray(next) ? next : [];
    localStorage.setItem("sf_multi_notes", JSON.stringify(multiNotes));
    scheduleCloudSave();
  },
  getMockTests: () => (Array.isArray(mockTests) ? mockTests : []),
  saveMockTests: (next) => {
    mockTests = Array.isArray(next) ? next : [];
    localStorage.setItem("sf_mock_tests", JSON.stringify(mockTests));
    scheduleCloudSave();
  },
  getMistakes: () => (Array.isArray(mistakes) ? mistakes : []),
  saveMistakes: (next) => {
    mistakes = Array.isArray(next) ? next : [];
    localStorage.setItem("sf_mistakes", JSON.stringify(mistakes));
    scheduleCloudSave();
  },
  getCustomDecks: () => (Array.isArray(customDecks) ? customDecks : []),
  saveCustomDecks: (next) => {
    customDecks = Array.isArray(next) ? next : [];
    localStorage.setItem("sf_custom_decks", JSON.stringify(customDecks));
    scheduleCloudSave();
  },
  getChapterConfidence: () => ({ ...chapterConfidence }),
  setChapterConfidence: (key, state) => {
    chapterConfidence[key] = state;
    if (state === "mastered") syllabusProgress[key] = true;
    else delete syllabusProgress[key];
    localStorage.setItem("sf_chapter_confidence", JSON.stringify(chapterConfidence));
    saveAcademicState();
    renderSubjectsUI();
  },
  getAllVisibleChapters: () => {
    const out = [];
    (academicProfile.visibleSubjects || []).forEach((subject) => {
      getChaptersForSubject(subject).forEach((ch) => {
        out.push({
          ...ch,
          subject,
          classLevel: academicProfile.classLevel,
          done: Boolean(syllabusProgress[ch.key])
        });
      });
    });
    return out;
  },
  setTopbarName: (label) => {
    if (userEmail && label) userEmail.textContent = label;
  },
  navigate: (page) => setActivePage(page),
  addTasksBatch: (list) => {
    if (!Array.isArray(list) || !list.length) return 0;
    let added = 0;
    list.forEach((item) => {
      if (!item?.name) return;
      tasks.push({
        id: Date.now() + Math.random(),
        name: String(item.name).slice(0, 120),
        subject: String(item.subject || "General").slice(0, 40),
        done: false,
        createdAt: Date.now(),
        completedAt: null,
        priority: ["low", "medium", "high"].includes(item.priority) ? item.priority : "medium",
        dueDate: /^\d{4}-\d{2}-\d{2}$/.test(String(item.dueDate || "")) ? item.dueDate : ""
      });
      added++;
    });
    if (added) { saveTasks(); renderTasks(); scheduleCloudSave(true); }
    return added;
  },
  openProfileSetup: () => openProfileSetupModal?.(),
  getTheme: () => theme,
  setTheme: (next) => applyTheme?.(next)
};

// Mobile/Tablet/Android drawer menu & native hardware Back button handling
(() => {
  const menuBtn = document.getElementById("mobileMenuBtn");
  const topbarMenuBtn = document.getElementById("topbarMenuBtn");
  const closeBtn = document.getElementById("sidebarCloseBtn");
  const aiLink = document.getElementById("aiNavLink");
  const backdrop = document.getElementById("mobileNavBackdrop");

  const setDrawer = (open) => {
    document.body.classList.toggle("sf-drawer-open", open);
    if (backdrop) backdrop.hidden = !open;
    menuBtn?.setAttribute("aria-expanded", String(open));
    topbarMenuBtn?.setAttribute("aria-expanded", String(open));
    if (open) {
      const sb = document.getElementById("appSidebar");
      if (sb) sb.scrollTop = 0;
    }
  };
  const toggleDrawer = () => setDrawer(!document.body.classList.contains("sf-drawer-open"));
  const closeDrawer = () => setDrawer(false);

  menuBtn?.addEventListener("click", (e) => { e.stopPropagation(); toggleDrawer(); });
  topbarMenuBtn?.addEventListener("click", (e) => { e.stopPropagation(); toggleDrawer(); });
  closeBtn?.addEventListener("click", closeDrawer);
  backdrop?.addEventListener("click", closeDrawer);
  aiLink?.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.body.classList.contains("sf-drawer-open")) closeDrawer();
  });

  // Seed base history entry so pressing mobile Back never exits immediately!
  history.replaceState({ sfPage: currentActivePage }, "", `#${currentActivePage}`);

  // Capacitor Android hardware Back button support
  const capApp = window.Capacitor?.Plugins?.App;
  if (capApp?.addListener) {
    capApp.addListener("backButton", () => {
      if (!goBackInApp()) capApp.exitApp?.();
    });
  }
})();

// Dismiss animated preloader smoothly once UI initializes (with hard fallback)
(() => {
  const hidePreloader = () => {
    const pre = document.getElementById("sfPreloader");
    if (!pre || pre.classList.contains("is-hidden")) return;
    pre.classList.add("is-hidden");
    setTimeout(() => pre.remove(), 550);
  };
  if (document.readyState === "complete") setTimeout(hidePreloader, 350);
  else window.addEventListener("load", () => setTimeout(hidePreloader, 350), { once: true });
  setTimeout(hidePreloader, 2200);
})();

/* =================================
   7. CLEAR OLD SERVICE WORKER CACHE + APP INSTALL
================================= */

const installCorner = document.getElementById("installCorner");
const installAppBtn = document.getElementById("installAppBtn");
const dismissInstallBtn = document.getElementById("dismissInstallBtn");
const installModal = document.getElementById("installModal");
const closeInstallModal = document.getElementById("closeInstallModal");

let deferredInstallPrompt = null;

// Register service worker so background alerts & offline cache stay up to date
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").then((reg) => {
      reg.update().catch(() => {});
    }).catch(() => {});
  });
}

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
});

installAppBtn?.addEventListener("click", async () => {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
  } else if (installModal) {
    installModal.hidden = false;
  }
});

dismissInstallBtn?.addEventListener("click", () => {
  if (installCorner) installCorner.hidden = true;
});

closeInstallModal?.addEventListener("click", () => {
  if (installModal) installModal.hidden = true;
});

installModal?.addEventListener("click", (e) => {
  if (e.target === installModal) installModal.hidden = true;
});

/* =================================
   8. UPGRADED ANIMATED CANVAS (8 THEMES) & SELECTABLE CURSOR ENGINE
================================= */

(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pointer = { x: -9999, y: -9999, active: false };
  let isTabVisible = !document.hidden;
  document.addEventListener("visibilitychange", () => (isTabVisible = !document.hidden));

  const canvas = document.getElementById("bgCanvas");
  const canvasSparks = [];

  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d", { alpha: true });
    let width = 0, height = 0;
    let nodes = [], raindrops = [], stars = [], meteors = [];
    let petals = [], fireflies = [], embers = [];
    let resizeTimer = null;

    function initScene() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;

      const nodeCount = Math.min(44, Math.max(22, Math.floor((width * height) / 36000)));
      nodes = Array.from({ length: nodeCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.55,
        vy: (Math.random() - 0.5) * 0.55,
        r: Math.random() * 1.8 + 1.1,
        pulse: Math.random() * Math.PI * 2,
        alt: Math.random() > 0.5
      }));

      const rainCount = Math.min(85, Math.max(45, Math.floor(width / 17)));
      raindrops = Array.from({ length: rainCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        len: 12 + Math.random() * 20,
        speed: 6.5 + Math.random() * 6,
        alpha: 0.14 + Math.random() * 0.28
      }));

      const starCount = Math.min(115, Math.max(60, Math.floor((width * height) / 14000)));
      stars = Array.from({ length: starCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.6 + 0.45,
        twinkle: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.02 + Math.random() * 0.035,
        drift: 0.08 + Math.random() * 0.22,
        tint: Math.random() > 0.7 ? "192, 132, 252" : Math.random() > 0.5 ? "125, 211, 252" : "255, 255, 255"
      }));
      meteors = [];

      const petalCount = Math.min(42, Math.max(20, Math.floor(width / 35)));
      petals = Array.from({ length: petalCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        size: 4 + Math.random() * 5,
        vy: 0.7 + Math.random() * 1.1,
        vx: -0.5 - Math.random() * 0.8,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.04,
        sway: Math.random() * Math.PI * 2,
        alpha: 0.4 + Math.random() * 0.45
      }));

      const fireflyCount = Math.min(48, Math.max(24, Math.floor((width * height) / 28000)));
      fireflies = Array.from({ length: fireflyCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: 1.5 + Math.random() * 2.2,
        pulse: Math.random() * Math.PI * 2,
        pulseSpeed: 0.025 + Math.random() * 0.03,
        lime: Math.random() > 0.5
      }));

      const emberCount = Math.min(55, Math.max(25, Math.floor(width / 26)));
      embers = Array.from({ length: emberCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.2 + Math.random() * 2.3,
        vy: -(0.6 + Math.random() * 1.3),
        sway: Math.random() * Math.PI * 2,
        alpha: 0.35 + Math.random() * 0.55,
        gold: Math.random() > 0.45
      }));
    }

    initScene();
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(initScene, 150);
    });

    const MAX_LINK_SQ = 125 * 125;
    const MAX_MOUSE_SQ = 155 * 155;

    let lastCanvasTime = performance.now();
    function animateCanvas(now) {
      const dtMs = Math.min(40, now - lastCanvasTime);
      lastCanvasTime = now;

      if (isTabVisible) {
        const dtScale = dtMs / 16.67;
        ctx.clearRect(0, 0, width, height);
        const activeTheme = document.body.dataset.theme || "dark";

        if (activeTheme === "lofi") {
          ctx.lineCap = "round";
          ctx.lineWidth = 1.2;
          const wind = pointer.active ? -1.4 + ((pointer.x / width) - 0.5) * 2.2 : -1.4;
          for (const drop of raindrops) {
            drop.x += wind * dtScale;
            drop.y += drop.speed * dtScale;
            if (drop.y > height + 25) { drop.y = -20; drop.x = Math.random() * width; }
            if (drop.x < -20) drop.x = width + 20;
            else if (drop.x > width + 20) drop.x = -20;
            ctx.beginPath();
            ctx.moveTo(drop.x, drop.y);
            ctx.lineTo(drop.x + wind * 2, drop.y + drop.len);
            ctx.strokeStyle = `rgba(125, 211, 252, ${drop.alpha})`;
            ctx.stroke();
          }
        } else if (activeTheme === "galaxy") {
          for (const s of stars) {
            s.twinkle += s.twinkleSpeed * dtScale;
            s.x -= s.drift * dtScale;
            if (s.x < -5) { s.x = width + 5; s.y = Math.random() * height; }
            const alpha = 0.25 + (Math.sin(s.twinkle) * 0.5 + 0.5) * 0.68;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${s.tint}, ${alpha})`;
            ctx.fill();
          }
          if (Math.random() < 0.012 && meteors.length < 2) {
            meteors.push({
              x: Math.random() * width * 0.85 + width * 0.15,
              y: Math.random() * height * 0.4,
              vx: -(9 + Math.random() * 5),
              vy: 4.5 + Math.random() * 3.5,
              life: 1
            });
          }
          for (let i = meteors.length - 1; i >= 0; i--) {
            const m = meteors[i];
            const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 5.5, m.y - m.vy * 5.5);
            grad.addColorStop(0, `rgba(255, 255, 255, ${m.life})`);
            grad.addColorStop(0.5, `rgba(192, 132, 252, ${m.life * 0.65})`);
            grad.addColorStop(1, "rgba(192, 132, 252, 0)");
            ctx.beginPath();
            ctx.moveTo(m.x, m.y);
            ctx.lineTo(m.x - m.vx * 5.5, m.y - m.vy * 5.5);
            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.8;
            ctx.stroke();
            m.x += m.vx * dtScale;
            m.y += m.vy * dtScale;
            m.life -= 0.024 * dtScale;
            if (m.life <= 0) meteors.splice(i, 1);
          }
        } else if (activeTheme === "sakura") {
          for (const p of petals) {
            p.sway += 0.03 * dtScale;
            p.angle += p.spin * dtScale;
            p.x += (p.vx + Math.sin(p.sway) * 0.5) * dtScale;
            p.y += p.vy * dtScale;

            if (p.y > height + 15) { p.y = -15; p.x = Math.random() * width; }
            if (p.x < -15) p.x = width + 15;

            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.angle);
            ctx.beginPath();
            ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 165, 200, ${p.alpha})`;
            ctx.fill();
            ctx.restore();
          }
        } else if (activeTheme === "forest") {
          for (const f of fireflies) {
            f.pulse += f.pulseSpeed * dtScale;
            f.x += f.vx * dtScale;
            f.y += f.vy * dtScale;

            if (f.x < -10) f.x = width + 10; else if (f.x > width + 10) f.x = -10;
            if (f.y < -10) f.y = height + 10; else if (f.y > height + 10) f.y = -10;

            const glow = 0.2 + (Math.sin(f.pulse) * 0.5 + 0.5) * 0.75;
            const rgb = f.lime ? "163, 230, 53" : "52, 211, 153";
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r * 2.8, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${rgb}, ${glow * 0.18})`;
            ctx.fill();

            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${rgb}, ${glow})`;
            ctx.fill();
          }
        } else if (activeTheme === "sunset") {
          for (const e of embers) {
            e.sway += 0.035 * dtScale;
            e.x += Math.sin(e.sway) * 0.55 * dtScale;
            e.y += e.vy * dtScale;

            if (e.y < -15) { e.y = height + 15; e.x = Math.random() * width; }
            const rgb = e.gold ? "250, 204, 21" : "251, 146, 60";
            ctx.beginPath();
            ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${rgb}, ${e.alpha})`;
            ctx.fill();
          }
        } else {
          const isLight = activeTheme === "light";
          const isCyber = activeTheme === "cyberpunk";
          const speedMul = (isCyber ? 1.4 : 1) * dtScale;
          ctx.lineWidth = 0.85;
          for (let i = 0; i < nodes.length; i++) {
            const p = nodes[i];
            p.x += p.vx * speedMul;
            p.y += p.vy * speedMul;
            p.pulse += 0.03 * dtScale;
            if (p.x < -10) p.x = width + 10; else if (p.x > width + 10) p.x = -10;
            if (p.y < -10) p.y = height + 10; else if (p.y > height + 10) p.y = -10;

            if (pointer.active) {
              const dx = pointer.x - p.x, dy = pointer.y - p.y, distSq = dx * dx + dy * dy;
              if (distSq < MAX_MOUSE_SQ) {
                const alpha = (1 - Math.sqrt(distSq) / 155) * (isLight ? 0.3 : 0.42);
                const mouseLine = isLight ? "83, 105, 77" : isCyber ? "255, 42, 133" : "56, 249, 215";
                ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(pointer.x, pointer.y);
                ctx.strokeStyle = `rgba(${mouseLine}, ${alpha})`; ctx.stroke();
              }
            }
            for (let j = i + 1; j < nodes.length; j++) {
              const p2 = nodes[j], dx = p.x - p2.x, dy = p.y - p2.y, distSq = dx * dx + dy * dy;
              if (distSq < MAX_LINK_SQ) {
                const alpha = (1 - Math.sqrt(distSq) / 125) * (isLight ? 0.15 : 0.2);
                const lineRGB = isLight ? "113, 134, 106" : isCyber ? "0, 245, 212" : "161, 138, 255";
                ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p2.x, p2.y);
                ctx.strokeStyle = `rgba(${lineRGB}, ${alpha})`; ctx.stroke();
              }
            }
            const dotRGB = isLight ? "83, 105, 77" : isCyber ? (p.alt ? "0, 245, 212" : "255, 42, 133") : "180, 160, 255";
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${dotRGB}, ${(isLight ? 0.45 : 0.58) + Math.sin(p.pulse) * 0.22})`; ctx.fill();
          }
        }

        for (let i = canvasSparks.length - 1; i >= 0; i--) {
          const sp = canvasSparks[i];
          sp.x += sp.vx * dtScale;
          sp.y += sp.vy * dtScale;
          sp.vx *= 0.94;
          sp.vy *= 0.94;
          sp.life -= 0.035 * dtScale;
          if (sp.life <= 0) { canvasSparks.splice(i, 1); continue; }
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.r * sp.life, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${sp.rgb}, ${sp.life})`;
          ctx.fill();
        }
      }
      requestAnimationFrame(animateCanvas);
    }
    requestAnimationFrame(animateCanvas);
  }

  const cursorDot = document.getElementById("cursorDot");
  const cursorRing = document.getElementById("cursorRing");
  const cursorGlow = document.getElementById("cursorGlow");

  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches && cursorDot && cursorRing && cursorGlow) {
    let targetX = window.innerWidth / 2, targetY = window.innerHeight / 2;
    let dotX = targetX, dotY = targetY, ringX = targetX, ringY = targetY, glowX = targetX, glowY = targetY;
    let ringScale = 1, dotScale = 1, crosshairAngle = 0;
    let isHover = false, isDown = false, started = false;

    const interactiveSelector =
      "a, button, select, label, input[type='checkbox'], input[type='date'], .stat, .subject-card, .task-item, .chapter-row, .goal-card";

    function getThemeSparkRGB() {
      const t = document.body.dataset.theme || "dark";
      if (t === "light") return "113, 134, 106";
      if (t === "cyberpunk") return "0, 245, 212";
      if (t === "lofi") return "125, 211, 252";
      if (t === "sakura") return "255, 133, 179";
      if (t === "forest") return "52, 211, 153";
      if (t === "sunset") return "251, 146, 60";
      return "180, 160, 255";
    }

    window.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      targetX = pointer.x = e.clientX;
      targetY = pointer.y = e.clientY;
      pointer.active = true;

      if (!started) {
        dotX = ringX = glowX = targetX;
        dotY = ringY = glowY = targetY;
        started = true;
      }

      const mode = document.body.dataset.cursor || "liquid";
      if (mode === "default") {
        document.body.classList.remove("custom-cursor-ready");
        return;
      }

      document.body.classList.add("custom-cursor-ready");

      if (mode === "trail" && !prefersReducedMotion && Math.random() < 0.55) {
        canvasSparks.push({
          x: e.clientX,
          y: e.clientY,
          vx: (Math.random() - 0.5) * 1.4,
          vy: (Math.random() - 0.5) * 1.4,
          r: 2 + Math.random() * 1.6,
          life: 0.9,
          rgb: getThemeSparkRGB()
        });
      }
    }, { passive: true });

    document.addEventListener("pointerover", (e) => {
      isHover = Boolean(e.target.closest(interactiveSelector));
      document.body.classList.toggle("cursor-hover", isHover);
    }, { passive: true });

    window.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse") return;
      isDown = true;
      if (document.body.dataset.cursor === "default" || prefersReducedMotion) return;

      const ripple = document.createElement("span");
      ripple.className = "cursor-ripple";
      ripple.style.left = `${e.clientX}px`;
      ripple.style.top = `${e.clientY}px`;
      document.body.appendChild(ripple);
      setTimeout(() => ripple.remove(), 540);

      const rgb = getThemeSparkRGB();
      for (let i = 0; i < 8; i++) {
        const angle = (Math.PI * 2 * i) / 8 + (Math.random() - 0.5) * 0.3;
        const speed = 1.6 + Math.random() * 2.4;
        canvasSparks.push({
          x: e.clientX, y: e.clientY,
          vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
          r: 1.8 + Math.random() * 1.4, life: 1, rgb
        });
      }
    }, { passive: true });

    window.addEventListener("pointerup", () => (isDown = false), { passive: true });
    document.addEventListener("mouseleave", () => {
      pointer.active = isHover = isDown = false;
      document.body.classList.remove("custom-cursor-ready", "cursor-hover");
    });

    let lastCursorTime = performance.now();
    function animateCursor(now) {
      const dt = Math.min(0.05, (now - lastCursorTime) / 1000);
      lastCursorTime = now;

      const mode = document.body.dataset.cursor || "liquid";
      if (started && isTabVisible && mode !== "default") {
        const dotEase = 1 - Math.exp(-38 * dt);
        const ringEase = 1 - Math.exp(-(mode === "crosshair" ? 26 : 15) * dt);
        const glowEase = 1 - Math.exp(-7 * dt);
        const scaleEase = 1 - Math.exp(-18 * dt);

        dotX += (targetX - dotX) * dotEase;
        dotY += (targetY - dotY) * dotEase;
        ringX += (targetX - ringX) * ringEase;
        ringY += (targetY - ringY) * ringEase;
        glowX += (targetX - glowX) * glowEase;
        glowY += (targetY - glowY) * glowEase;

        ringScale += ((isDown ? 0.72 : isHover ? 1.52 : 1) - ringScale) * scaleEase;
        dotScale += ((isDown ? 0.8 : isHover ? 1.35 : 1) - dotScale) * scaleEase;

        if (mode === "crosshair") {
          crosshairAngle = (crosshairAngle + (isHover ? 110 : 35) * dt) % 360;
          cursorRing.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) rotate(${crosshairAngle.toFixed(1)}deg) scale(${ringScale.toFixed(3)})`;
        } else {
          cursorRing.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) scale(${ringScale.toFixed(3)})`;
        }

        cursorDot.style.transform = `translate3d(${dotX}px, ${dotY}px, 0) scale(${dotScale.toFixed(3)})`;
        cursorGlow.style.transform = `translate3d(${glowX}px, ${glowY}px, 0)`;
      }
      requestAnimationFrame(animateCursor);
    }
    requestAnimationFrame(animateCursor);
  }
})();


/* STUDY CALENDAR FUNCTIONALITY */

function getCalendarDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getCombinedCalendarTasksForDate(dateKey) {
  const active = tasks.filter((t) => t.dueDate === dateKey);
  const activeIds = new Set(active.map((t) => String(t.id)));
  const archived = calendarArchive
    .filter((a) => !activeIds.has(String(a.id)) && (a.dueDate === dateKey || (!a.dueDate && a.completedAt && getCalendarDateKey(new Date(a.completedAt)) === dateKey)))
    .map((a) => ({ ...a, done: true, archived: true }));
  return [...active, ...archived];
}

function renderCalendar() {
  const monthElement = document.getElementById("calendarMonth");
  const daysElement = document.getElementById("calendarDays");

  if (!monthElement || !daysElement) return;

  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();

  monthElement.textContent = calendarDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric"
  });

  const firstDay = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  const todayKey = getCalendarDateKey(new Date());
  const selectedKey = getCalendarDateKey(selectedCalendarDate);

  let html = "";

  for (let i = 0; i < firstDay; i++) {
    html += `<div class="calendar-day empty"></div>`;
  }

  for (let day = 1; day <= totalDays; day++) {
    const date = new Date(year, month, day);
    const dateKey = getCalendarDateKey(date);

    const dayTasks = getCombinedCalendarTasksForDate(dateKey);
    const completed = dayTasks.filter(task => task.done).length;

    const classes = [
      "calendar-day",
      dateKey === todayKey ? "today" : "",
      dateKey === selectedKey ? "selected" : ""
    ].filter(Boolean).join(" ");

    html += `
      <div class="${classes}" data-date="${dateKey}">
        ${day}
        ${dayTasks.length > 0
          ? `<small>${completed}/${dayTasks.length} tasks</small>`
          : ""}
      </div>
    `;
  }

  daysElement.innerHTML = html;

  daysElement.querySelectorAll("[data-date]").forEach(dayElement => {
    dayElement.addEventListener("click", () => {
      selectedCalendarDate = new Date(dayElement.dataset.date + "T00:00:00");
      renderCalendar();
      renderCalendarTasks();
    });
  });

  renderCalendarTasks();
}

function renderCalendarTasks() {
  const title = document.getElementById("selectedDateTitle");
  const container = document.getElementById("calendarTasks");

  if (!title || !container) return;

  const selectedKey = getCalendarDateKey(selectedCalendarDate);

  title.textContent = selectedCalendarDate.toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  const dayTasks = getCombinedCalendarTasksForDate(selectedKey);

  if (dayTasks.length === 0) {
    container.innerHTML = "<p>No tasks scheduled for this date.</p>";
    return;
  }

  // XSS-safe DOM rendering for user-created task titles & subjects
  container.replaceChildren(
    ...dayTasks.map((task) => {
      const card = document.createElement("div");
      card.className = `calendar-task ${task.done ? "completed" : "pending"}`;
      const strong = document.createElement("strong");
      strong.textContent = String(task.name || "");
      const sub = document.createElement("p");
      sub.textContent = String(task.subject || "General");
      const status = document.createElement("small");
      status.textContent = task.done ? "✓ Completed" : "○ Pending";
      card.append(strong, sub, status);
      return card;
    })
  );
}

document.getElementById("prevMonth")?.addEventListener("click", () => {
  calendarDate.setMonth(calendarDate.getMonth() - 1);
  renderCalendar();
});

document.getElementById("nextMonth")?.addEventListener("click", () => {
  calendarDate.setMonth(calendarDate.getMonth() + 1);
  renderCalendar();
});
