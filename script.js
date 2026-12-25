import { initializeApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  deleteUser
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
   FULL SYLLABUS DATABASE (CLASS 9–12, CBSE & ICSE/ISC + JEE)
================================= */

const SUBJECT_META = {
  Physics: { icon: "⚡", subtitle: "Concepts, derivations & numericals", cssClass: "physics" },
  Chemistry: { icon: "⚗️", subtitle: "Reactions, equations & concepts", cssClass: "chemistry" },
  Mathematics: { icon: "∑", subtitle: "Practice, theorems & problem solving", cssClass: "maths" }
};

const SYLLABUS_DB = {
  "9": {
    CBSE: {
      Physics: [
        "Motion",
        "Force and Laws of Motion",
        "Gravitation",
        "Work and Energy",
        "Sound"
      ],
      Chemistry: [
        "Matter in Our Surroundings",
        "Is Matter Around Us Pure?",
        "Atoms and Molecules",
        "Structure of the Atom"
      ],
      Mathematics: [
        "Number Systems",
        "Polynomials",
        "Coordinate Geometry",
        "Linear Equations in Two Variables",
        "Introduction to Euclid's Geometry",
        "Lines and Angles",
        "Triangles",
        "Quadrilaterals",
        "Circles",
        "Heron's Formula",
        "Surface Areas and Volumes",
        "Statistics"
      ]
    },
    ICSE: {
      Physics: [
        "Measurements and Experimentation",
        "Motion in One Dimension",
        "Laws of Motion",
        "Pressure in Fluids and Atmospheric Pressure",
        "Upthrust in Fluids, Archimedes' Principle & Floatation",
        "Heat and Energy",
        "Reflection of Light",
        "Propagation of Sound Waves",
        "Current Electricity",
        "Magnetism"
      ],
      Chemistry: [
        "The Language of Chemistry",
        "Chemical Changes and Reactions",
        "Water",
        "Atomic Structure and Chemical Bonding",
        "The Periodic Table",
        "Study of the First Element – Hydrogen",
        "Study of Gas Laws",
        "Atmospheric Pollution"
      ],
      Mathematics: [
        "Rational and Irrational Numbers",
        "Compound Interest",
        "Expansions",
        "Factorisation",
        "Simultaneous Linear Equations",
        "Indices (Exponents)",
        "Logarithms",
        "Triangles",
        "Mid-point Theorem",
        "Pythagoras Theorem",
        "Rectilinear Figures",
        "Circle",
        "Statistics",
        "Mensuration",
        "Trigonometry",
        "Coordinate Geometry"
      ]
    }
  },
  "10": {
    CBSE: {
      Physics: [
        "Light – Reflection and Refraction",
        "The Human Eye and the Colourful World",
        "Electricity",
        "Magnetic Effects of Electric Current"
      ],
      Chemistry: [
        "Chemical Reactions and Equations",
        "Acids, Bases and Salts",
        "Metals and Non-metals",
        "Carbon and its Compounds"
      ],
      Mathematics: [
        "Real Numbers",
        "Polynomials",
        "Pair of Linear Equations in Two Variables",
        "Quadratic Equations",
        "Arithmetic Progressions",
        "Triangles",
        "Coordinate Geometry",
        "Introduction to Trigonometry",
        "Some Applications of Trigonometry",
        "Circles",
        "Areas Related to Circles",
        "Surface Areas and Volumes",
        "Statistics",
        "Probability"
      ]
    },
    ICSE: {
      Physics: [
        "Force",
        "Work, Energy and Power",
        "Machines",
        "Refraction of Light at Plane Surfaces",
        "Refraction through a Lens",
        "Spectrum",
        "Sound",
        "Current Electricity",
        "Household Circuits",
        "Electro-magnetism",
        "Calorimetry",
        "Radioactivity"
      ],
      Chemistry: [
        "Periodic Table, Periodic Properties & Variations",
        "Chemical Bonding",
        "Acids, Bases and Salts",
        "Analytical Chemistry",
        "Mole Concept and Stoichiometry",
        "Electrolysis",
        "Metallurgy",
        "Study of Compounds: Hydrogen Chloride",
        "Study of Compounds: Ammonia",
        "Study of Compounds: Nitric Acid",
        "Study of Compounds: Sulphuric Acid",
        "Organic Chemistry"
      ],
      Mathematics: [
        "Goods and Services Tax (GST)",
        "Banking",
        "Shares and Dividends",
        "Linear Inequations",
        "Quadratic Equations",
        "Ratio and Proportion",
        "Remainder and Factor Theorems",
        "Matrices",
        "Arithmetic & Geometric Progression",
        "Reflection",
        "Section and Mid-point Formula",
        "Equation of a Line",
        "Similarity",
        "Loci",
        "Circles",
        "Tangents and Intersecting Chords",
        "Constructions",
        "Mensuration (Cylinder, Cone & Sphere)",
        "Trigonometrical Identities",
        "Heights and Distances",
        "Graphical Representation",
        "Measures of Central Tendency",
        "Probability"
      ]
    }
  },
  "11": {
    CBSE: {
      Physics: [
        "Units and Measurements",
        "Motion in a Straight Line",
        "Motion in a Plane",
        "Laws of Motion",
        "Work, Energy and Power",
        "System of Particles and Rotational Motion",
        "Gravitation",
        "Mechanical Properties of Solids",
        "Mechanical Properties of Fluids",
        "Thermal Properties of Matter",
        "Thermodynamics",
        "Kinetic Theory",
        "Oscillations",
        "Waves"
      ],
      Chemistry: [
        "Some Basic Concepts of Chemistry",
        "Structure of Atom",
        "Classification of Elements and Periodicity",
        "Chemical Bonding and Molecular Structure",
        "Chemical Thermodynamics",
        "Equilibrium",
        "Redox Reactions",
        "Organic Chemistry – Basic Principles & Techniques",
        "Hydrocarbons"
      ],
      Mathematics: [
        "Sets",
        "Relations and Functions",
        "Trigonometric Functions",
        "Complex Numbers and Quadratic Equations",
        "Linear Inequalities",
        "Permutations and Combinations",
        "Binomial Theorem",
        "Sequences and Series",
        "Straight Lines",
        "Conic Sections",
        "Introduction to Three Dimensional Geometry",
        "Limits and Derivatives",
        "Statistics",
        "Probability"
      ]
    },
    ICSE: {
      Physics: [
        "Physical World and Measurement",
        "Kinematics",
        "Laws of Motion",
        "Work, Energy and Power",
        "Motion of System of Particles and Rigid Body",
        "Gravitation",
        "Properties of Bulk Matter",
        "Heat and Thermodynamics",
        "Behaviour of Perfect Gases & Kinetic Theory",
        "Oscillations and Waves"
      ],
      Chemistry: [
        "Some Basic Concepts of Chemistry",
        "Structure of Atom",
        "Classification of Elements & Periodicity",
        "Chemical Bonding and Molecular Structure",
        "Chemical Thermodynamics",
        "Equilibrium",
        "Redox Reactions",
        "Organic Chemistry – Basic Principles & Techniques",
        "Hydrocarbons"
      ],
      Mathematics: [
        "Sets",
        "Relations and Functions",
        "Trigonometry",
        "Complex Numbers",
        "Quadratic Equations",
        "Linear Inequalities",
        "Permutations and Combinations",
        "Binomial Theorem",
        "Sequence and Series",
        "Straight Lines",
        "Circles",
        "Conic Sections",
        "Introduction to 3D Geometry",
        "Limits and Derivatives",
        "Statistics",
        "Probability"
      ]
    },
    JEE: {
      Physics: [
        "Errors, Vernier Callipers & Experimental Physics",
        "Relative Motion & River-Boat / Rain-Man Problems",
        "Circular Motion Dynamics",
        "Center of Mass, Impulse & Collisions",
        "Moment of Inertia & Rolling Motion (Advanced)",
        "Fluid Dynamics, Bernoulli & Viscosity",
        "Calorimetry & Heat Transfer (Conduction & Radiation)",
        "Doppler Effect, Beats & Standing Waves"
      ],
      Chemistry: [
        "Stoichiometry & Equivalent Concept (Advanced)",
        "Gaseous State (Real Gases & Van der Waals)",
        "Ionic Equilibrium (Buffers, Hydrolysis & Solubility)",
        "General Organic Chemistry (Isomerism & Resonance)",
        "Reaction Mechanisms & Aromaticity",
        "s-Block & p-Block (Group 13–14) Essentials"
      ],
      Mathematics: [
        "Quadratic Equations (Location of Roots)",
        "Sequences & Series (AGP & Telescoping Sums)",
        "Trigonometric Equations & Properties of Triangles",
        "Pair of Straight Lines",
        "Circles (Radical Axis & Family of Circles)",
        "Parabola, Ellipse & Hyperbola (Tangents & Normals)",
        "Complex Numbers (Geometry & Rotation Theorem)"
      ]
    }
  },
  "12": {
    CBSE: {
      Physics: [
        "Electric Charges and Fields",
        "Electrostatic Potential and Capacitance",
        "Current Electricity",
        "Moving Charges and Magnetism",
        "Magnetism and Matter",
        "Electromagnetic Induction",
        "Alternating Current",
        "Electromagnetic Waves",
        "Ray Optics and Optical Instruments",
        "Wave Optics",
        "Dual Nature of Radiation and Matter",
        "Atoms",
        "Nuclei",
        "Semiconductor Electronics"
      ],
      Chemistry: [
        "Solutions",
        "Electrochemistry",
        "Chemical Kinetics",
        "The d- and f-Block Elements",
        "Coordination Compounds",
        "Haloalkanes and Haloarenes",
        "Alcohols, Phenols and Ethers",
        "Aldehydes, Ketones and Carboxylic Acids",
        "Amines",
        "Biomolecules"
      ],
      Mathematics: [
        "Relations and Functions",
        "Inverse Trigonometric Functions",
        "Matrices",
        "Determinants",
        "Continuity and Differentiability",
        "Applications of Derivatives",
        "Integrals",
        "Applications of the Integrals",
        "Differential Equations",
        "Vector Algebra",
        "Three Dimensional Geometry",
        "Linear Programming",
        "Probability"
      ]
    },
    ICSE: {
      Physics: [
        "Electrostatics",
        "Current Electricity",
        "Magnetic Effects of Current and Magnetism",
        "Electromagnetic Induction and Alternating Currents",
        "Electromagnetic Waves",
        "Optics (Ray & Wave Optics)",
        "Dual Nature of Radiation and Matter",
        "Atoms and Nuclei",
        "Electronic Devices"
      ],
      Chemistry: [
        "Solutions",
        "Electrochemistry",
        "Chemical Kinetics",
        "d- and f-Block Elements",
        "Coordination Compounds",
        "Haloalkanes and Haloarenes",
        "Alcohols, Phenols and Ethers",
        "Aldehydes, Ketones and Carboxylic Acids",
        "Organic Compounds Containing Nitrogen",
        "Biomolecules"
      ],
      Mathematics: [
        "Relations and Functions",
        "Inverse Trigonometric Functions",
        "Matrices",
        "Determinants",
        "Continuity and Differentiability",
        "Applications of Derivatives",
        "Integrals",
        "Applications of Integrals",
        "Differential Equations",
        "Vectors",
        "Three Dimensional Geometry",
        "Linear Programming",
        "Probability"
      ]
    },
    JEE: {
      Physics: [
        "Gauss's Law & Dielectrics in Capacitors (Advanced)",
        "RC & LR Transient Circuits",
        "Biot-Savart & Ampere's Law Applications",
        "Motional EMF, Self/Mutual Inductance & Eddy Currents",
        "YDSE Variations & Thin Film Interference",
        "Photoelectric Effect, X-Rays & Nuclear Reactions",
        "Logic Gates & Semiconductor Diode Circuits"
      ],
      Chemistry: [
        "Solid State & Surface Chemistry (JEE Advanced)",
        "Chemical Kinetics (Radioactivity & Parallel Reactions)",
        "Coordination Chemistry (Isomerism & CFT)",
        "Named Organic Reactions (Aldol, Cannizzaro, Grignard)",
        "Qualitative Inorganic Salt Analysis",
        "Polymers & Practical Organic Chemistry"
      ],
      Mathematics: [
        "Functional Equations & Inverse Functions",
        "Definite Integration (Leibniz & King's Rule)",
        "Area Under Curves & Orthogonal Trajectories",
        "3D Geometry (Skew Lines & Planes)",
        "Vector Triple Products",
        "Probability (Bayes' Theorem & Distributions)"
      ]
    }
  }
};

/* =================================
   SAFE LOCAL STORAGE
================================= */

function loadData(key, fallback) {
  try {
    const data = localStorage.getItem(key);
    return data === null ? fallback : JSON.parse(data);
  } catch (error) {
    return fallback;
  }
}

/* =================================
   STATE: PROFILE & SYLLABUS PROGRESS
================================= */

const DEFAULT_PROFILE = {
  classLevel: "11",
  board: "CBSE",
  includeJee: false,
  visibleSubjects: ["Physics", "Chemistry", "Mathematics"],
  setupDone: false
};

let academicProfile = { ...DEFAULT_PROFILE, ...loadData("sf_profile", {}) };
let syllabusProgress = loadData("sf_syllabus_progress", {});

/* =================================
   FIRESTORE CLOUD SYNC
================================= */

let currentUser = null;
let dataLoaded = false;
let cloudSaveTimer = null;

function scheduleCloudSave() {
  if (!currentUser || !dataLoaded) return;

  clearTimeout(cloudSaveTimer);

  cloudSaveTimer = setTimeout(async () => {
    try {
      const userRef = doc(db, "users", currentUser.uid);

      await setDoc(userRef, {
        tasks: tasks,
        notes: notesInput.value,
        academicProfile: academicProfile,
        syllabusProgress: syllabusProgress,
        updatedAt: serverTimestamp()
      }, { merge: true });

      savedLabel.textContent = "☁ Cloud Saved";
    } catch (error) {
      console.error("Cloud save error:", error);
      savedLabel.textContent = "Cloud save failed";
    }
  }, 700);
}

/* =================================
   STUDYFLOW AUTHENTICATION
================================= */

const authScreen = document.getElementById("authScreen");
const appScreen = document.querySelector(".app");
const authForm = document.getElementById("authForm");
const authEmail = document.getElementById("authEmail");
const authPassword = document.getElementById("authPassword");
const authUsername = document.getElementById("authUsername");
const authSubmit = document.getElementById("authSubmit");
const authToggle = document.getElementById("authToggle");
const authSubtitle = document.getElementById("authSubtitle");
const authMessage = document.getElementById("authMessage");
const logoutBtn = document.getElementById("logoutBtn");
const userEmail = document.getElementById("userEmail");

let isSignup = false;
authUsername.hidden = true;
authUsername.required = false;
authUsername.disabled = true;

authToggle.addEventListener("click", () => {
  isSignup = !isSignup;

  authSubmit.textContent = isSignup ? "Create Account" : "Sign In";
  authSubtitle.textContent = isSignup
    ? "Create your StudyFlow account."
    : "Welcome back! Sign in to continue.";
  authToggle.textContent = isSignup
    ? "Already have an account? Sign in"
    : "New here? Create an account";
  authPassword.autocomplete = isSignup ? "new-password" : "current-password";

  authUsername.hidden = !isSignup;
  authUsername.required = isSignup;
  authUsername.disabled = !isSignup;
  if (!isSignup) authUsername.value = "";
  authMessage.textContent = "";
});

authForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = authEmail.value.trim();
  const password = authPassword.value;
  const username = authUsername.value.trim();
  const usernameKey = username.toLowerCase();

  authMessage.textContent = "";

  try {
    authSubmit.disabled = true;

    if (isSignup) {
      if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
        throw new Error("Username must be 3-20 characters. Use letters, numbers or _.");
      }

      const credential = await createUserWithEmailAndPassword(auth, email, password);
      const user = credential.user;

      try {
        await runTransaction(db, async (transaction) => {
          const usernameRef = doc(db, "usernames", usernameKey);
          const userRef = doc(db, "users", user.uid);
          const usernameSnapshot = await transaction.get(usernameRef);

          if (usernameSnapshot.exists()) {
            throw new Error("USERNAME_TAKEN");
          }

          transaction.set(usernameRef, {
            uid: user.uid,
            username: usernameKey
          });

          transaction.set(userRef, {
            username: username,
            email: email,
            tasks: [],
            notes: "",
            academicProfile: DEFAULT_PROFILE,
            syllabusProgress: {},
            createdAt: serverTimestamp()
          });
        });

        authMessage.textContent = "Account created successfully!";
      } catch (error) {
        await deleteUser(user).catch(() => {});
        throw error;
      }
    } else {
      await signInWithEmailAndPassword(auth, email, password);
      authMessage.textContent = "Login successful!";
    }
  } catch (error) {
    console.error("Authentication error:", error);
    authMessage.textContent =
      error.message === "USERNAME_TAKEN"
        ? "This username is already taken!"
        : error.message;
  } finally {
    authSubmit.disabled = false;
  }
});

onAuthStateChanged(auth, async (user) => {
  dataLoaded = false;
  clearTimeout(cloudSaveTimer);
  currentUser = user;

  if (!user) {
    authScreen.hidden = false;
    appScreen.hidden = true;
    userEmail.textContent = "";
    return;
  }

  authScreen.hidden = true;
  appScreen.hidden = false;
  userEmail.textContent = user.email || "Signed in";

  try {
    const userRef = doc(db, "users", user.uid);
    const snapshot = await getDoc(userRef);

    if (auth.currentUser?.uid !== user.uid) return;

    if (snapshot.exists()) {
      const cloudData = snapshot.data();
      tasks = Array.isArray(cloudData.tasks) ? cloudData.tasks : [];
      notesInput.value = typeof cloudData.notes === "string" ? cloudData.notes : "";

      if (cloudData.academicProfile) {
        academicProfile = { ...DEFAULT_PROFILE, ...cloudData.academicProfile };
        localStorage.setItem("sf_profile", JSON.stringify(academicProfile));
      }
      if (cloudData.syllabusProgress && typeof cloudData.syllabusProgress === "object") {
        syllabusProgress = cloudData.syllabusProgress;
        localStorage.setItem("sf_syllabus_progress", JSON.stringify(syllabusProgress));
      }
    } else {
      tasks = [];
      notesInput.value = "";
    }

    dataLoaded = true;
    renderTasks();
    renderSubjectsUI();
    savedLabel.textContent = "☁ Cloud Synced";

    // Prompt new users to pick their Class, Board, JEE & Subjects
    if (!academicProfile.setupDone) {
      openProfileSetupModal();
    }
  } catch (error) {
    console.error("Cloud loading error:", error);
    alert("Could not load cloud data. Please check your internet connection.");
  }
});

logoutBtn.addEventListener("click", async () => {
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
   2. TASK PLANNER
================================= */

const taskInput = document.getElementById("taskInput");
const subjectSelect = document.getElementById("subjectSelect");
const taskList = document.getElementById("taskList");
const addTaskBtn = document.getElementById("addTaskBtn");
const filterButtons = document.querySelectorAll(".filter-btn");
const prioritySelect = document.getElementById("prioritySelect");
const dueDateInput = document.getElementById("dueDateInput");

const analyticsTotal = document.getElementById("analyticsTotal");
const analyticsCompleted = document.getElementById("analyticsCompleted");
const analyticsPending = document.getElementById("analyticsPending");
const analyticsRate = document.getElementById("analyticsRate");

let currentFilter = "all";
let tasks = loadData("sf_tasks", []);
if (!Array.isArray(tasks)) tasks = [];

function saveTasks() {
  localStorage.setItem("sf_tasks", JSON.stringify(tasks));
  scheduleCloudSave();
}

function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.done).length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  document.getElementById("totalTasks").textContent = total;
  document.getElementById("completedTasks").textContent = completed;
  document.getElementById("progressPercent").textContent = percent + "%";
  document.getElementById("progressBar").style.width = percent + "%";

  if (analyticsTotal) analyticsTotal.textContent = total;
  if (analyticsCompleted) analyticsCompleted.textContent = completed;
  if (analyticsPending) analyticsPending.textContent = total - completed;
  if (analyticsRate) analyticsRate.textContent = percent + "%";
}

function renderTasks() {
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
      task.completedAt = task.done ? Date.now() : null;
      saveTasks();
      renderTasks();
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
    const priorityValue = ["low", "medium", "high"].includes(task.priority)
      ? task.priority
      : "medium";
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

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "×";
    deleteBtn.setAttribute("aria-label", "Delete task");

    deleteBtn.addEventListener("click", () => {
      tasks = tasks.filter((t) => t.id !== task.id);
      saveTasks();
      renderTasks();
    });

    item.append(left, deleteBtn);
    taskList.appendChild(item);
  });

  updateStats();
}

function addTask() {
  const name = taskInput.value.trim();
  if (name === "") {
    alert("Please enter a task first!");
    return;
  }

  tasks.push({
    id: Date.now() + Math.random(),
    name: name,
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

addTaskBtn.addEventListener("click", addTask);
taskInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") addTask();
});

renderTasks();

/* =================================
   3. INTERACTIVE PROFILE, SUBJECTS & FULL SYLLABUS
================================= */

const subjectGrid = document.getElementById("subjectGrid");
const badgeClass = document.getElementById("badgeClass");
const badgeBoard = document.getElementById("badgeBoard");
const badgeJee = document.getElementById("badgeJee");
const subjectToggleChips = document.querySelectorAll(".subject-toggle-chip");

// Profile Setup Modal elements
const profileSetupModal = document.getElementById("profileSetupModal");
const openProfileSetupBtn = document.getElementById("openProfileSetupBtn");
const closeProfileModal = document.getElementById("closeProfileModal");
const classChoiceBtns = document.querySelectorAll("[data-class]");
const boardChoiceBtns = document.querySelectorAll("[data-board]");
const icseBoardBtn = document.getElementById("icseBoardBtn");
const jeeOptionBox = document.getElementById("jeeOptionBox");
const jeeToggleInput = document.getElementById("jeeToggleInput");
const modalSubjectBtns = document.querySelectorAll("[data-modal-subject]");
const saveProfileSetupBtn = document.getElementById("saveProfileSetupBtn");

// Syllabus Modal elements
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
  if (board === "ICSE" && (classLevel === "11" || classLevel === "12")) {
    return "ICSE / ISC";
  }
  return board;
}

function getChaptersForSubject(subject) {
  const { classLevel, board, includeJee } = academicProfile;
  const classData = SYLLABUS_DB[classLevel] || SYLLABUS_DB["11"];
  const boardChapters = (classData[board] && classData[board][subject]) || [];

  const chapters = boardChapters.map((title, index) => ({
    key: `${classLevel}_${board}_${subject}_B_${index}`,
    title,
    isJee: false
  }));

  if ((classLevel === "11" || classLevel === "12") && includeJee && classData.JEE?.[subject]) {
    classData.JEE[subject].forEach((title, index) => {
      chapters.push({
        key: `${classLevel}_JEE_${subject}_J_${index}`,
        title,
        isJee: true
      });
    });
  }

  return chapters;
}

function syncPlannerSubjectDropdown() {
  if (!subjectSelect) return;
  const currentVal = subjectSelect.value;
  subjectSelect.innerHTML = "";

  const subjectsToShow = academicProfile.visibleSubjects.length > 0
    ? academicProfile.visibleSubjects
    : ["Physics", "Chemistry", "Mathematics"];

  [...subjectsToShow, "Revision", "Other"].forEach((sub) => {
    const opt = document.createElement("option");
    opt.value = sub;
    opt.textContent = sub;
    subjectSelect.appendChild(opt);
  });

  if ([...subjectSelect.options].some((o) => o.value === currentVal)) {
    subjectSelect.value = currentVal;
  }
}

function renderSubjectsUI() {
  const { classLevel, board, includeJee, visibleSubjects } = academicProfile;
  const showJee = (classLevel === "11" || classLevel === "12") && includeJee;

  if (badgeClass) badgeClass.textContent = `Class ${classLevel}`;
  if (badgeBoard) badgeBoard.textContent = getBoardDisplayLabel(classLevel, board);
  if (badgeJee) badgeJee.hidden = !showJee;

  subjectToggleChips.forEach((chip) => {
    const isVisible = visibleSubjects.includes(chip.dataset.subject);
    chip.classList.toggle("active", isVisible);
  });

  syncPlannerSubjectDropdown();

  if (!subjectGrid) return;
  subjectGrid.innerHTML = "";

  visibleSubjects.forEach((subject) => {
    const meta = SUBJECT_META[subject];
    if (!meta) return;

    const chapters = getChaptersForSubject(subject);
    const total = chapters.length;
    const completed = chapters.filter((ch) => syllabusProgress[ch.key]).length;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

    const card = document.createElement("div");
    card.className = `subject-card ${meta.cssClass}`;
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
        <div class="open-syllabus-hint">Open Full Syllabus →</div>
      </div>
    `;

    card.addEventListener("click", () => openSyllabusModal(subject));
    subjectGrid.appendChild(card);
  });
}

// Quick toggle chips right on homepage
subjectToggleChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    const sub = chip.dataset.subject;
    const exists = academicProfile.visibleSubjects.includes(sub);

    if (exists) {
      if (academicProfile.visibleSubjects.length === 1) {
        alert("Keep at least one subject visible on your homepage.");
        return;
      }
      academicProfile.visibleSubjects = academicProfile.visibleSubjects.filter((s) => s !== sub);
    } else {
      academicProfile.visibleSubjects.push(sub);
    }

    saveAcademicState();
    renderSubjectsUI();
  });
});

// Profile Setup Modal Logic
function syncProfileModalUI() {
  classChoiceBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.class === draftProfile.classLevel);
  });

  const isSenior = draftProfile.classLevel === "11" || draftProfile.classLevel === "12";
  if (icseBoardBtn) icseBoardBtn.textContent = isSenior ? "ICSE / ISC" : "ICSE";

  boardChoiceBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.board === draftProfile.board);
  });

  if (jeeOptionBox) {
    jeeOptionBox.hidden = !isSenior;
    if (!isSenior) draftProfile.includeJee = false;
  }
  if (jeeToggleInput) {
    jeeToggleInput.checked = Boolean(draftProfile.includeJee);
  }

  modalSubjectBtns.forEach((btn) => {
    btn.classList.toggle("active", draftProfile.visibleSubjects.includes(btn.dataset.modalSubject));
  });
}

function openProfileSetupModal() {
  draftProfile = {
    ...academicProfile,
    visibleSubjects: [...academicProfile.visibleSubjects]
  };
  syncProfileModalUI();
  profileSetupModal.hidden = false;
}

if (openProfileSetupBtn) {
  openProfileSetupBtn.addEventListener("click", openProfileSetupModal);
}

if (closeProfileModal) {
  closeProfileModal.addEventListener("click", () => {
    profileSetupModal.hidden = true;
  });
}

profileSetupModal?.addEventListener("click", (e) => {
  if (e.target === profileSetupModal) profileSetupModal.hidden = true;
});

classChoiceBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    draftProfile.classLevel = btn.dataset.class;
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

modalSubjectBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const sub = btn.dataset.modalSubject;
    if (draftProfile.visibleSubjects.includes(sub)) {
      if (draftProfile.visibleSubjects.length === 1) return;
      draftProfile.visibleSubjects = draftProfile.visibleSubjects.filter((s) => s !== sub);
    } else {
      draftProfile.visibleSubjects.push(sub);
    }
    syncProfileModalUI();
  });
});

saveProfileSetupBtn?.addEventListener("click", () => {
  academicProfile = {
    ...draftProfile,
    setupDone: true
  };
  saveAcademicState();
  renderSubjectsUI();
  profileSetupModal.hidden = true;
});

// Interactive Syllabus Modal Logic
function openSyllabusModal(subject) {
  activeSyllabusSubject = subject;
  activeSyllabusFilter = "all";
  if (syllabusSearch) syllabusSearch.value = "";

  const { classLevel, board, includeJee } = academicProfile;
  const showJee = (classLevel === "11" || classLevel === "12") && includeJee;
  const meta = SUBJECT_META[subject];

  syllabusModalTitle.textContent = `${meta.icon} ${subject} Syllabus`;
  syllabusModalMeta.textContent =
    `CLASS ${classLevel} • ${getBoardDisplayLabel(classLevel, board)}` +
    (showJee ? " • + JEE MAIN & ADV" : "");

  if (sylFilterJee) sylFilterJee.hidden = !showJee;

  syllabusFilterBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.sylFilter === "all");
  });

  renderSyllabusChapters();
  syllabusModal.hidden = false;
}

function renderSyllabusChapters() {
  if (!activeSyllabusSubject) return;

  const allChapters = getChaptersForSubject(activeSyllabusSubject);
  const completedCount = allChapters.filter((ch) => syllabusProgress[ch.key]).length;
  const totalCount = allChapters.length;
  const percent = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  syllabusProgressText.textContent = `${completedCount} of ${totalCount} chapters completed`;
  syllabusProgressPercent.textContent = `${percent}%`;
  syllabusModalBar.style.width = `${percent}%`;

  const query = (syllabusSearch?.value || "").trim().toLowerCase();

  const filtered = allChapters.filter((ch) => {
    const isDone = Boolean(syllabusProgress[ch.key]);
    if (activeSyllabusFilter === "pending" && isDone) return false;
    if (activeSyllabusFilter === "completed" && !isDone) return false;
    if (activeSyllabusFilter === "jee" && !ch.isJee) return false;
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
      } else {
        delete syllabusProgress[ch.key];
      }
      saveAcademicState();
      renderSyllabusChapters();
      renderSubjectsUI();
    });

    const nameSpan = document.createElement("span");
    nameSpan.className = "chapter-name";
    nameSpan.textContent = ch.title;

    if (ch.isJee) {
      const jeeBadge = document.createElement("span");
      jeeBadge.className = "chapter-jee-tag";
      jeeBadge.textContent = "JEE";
      nameSpan.appendChild(jeeBadge);
    }

    label.append(cb, nameSpan);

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

    row.append(label, plannerBtn);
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
  syllabusModal.hidden = true;
});

syllabusModal?.addEventListener("click", (e) => {
  if (e.target === syllabusModal) syllabusModal.hidden = true;
});

renderSubjectsUI();

/* =================================
   4. POMODORO TIMER
================================= */

let duration = 25 * 60;
let timeLeft = duration;
let timer = null;
let currentLabel = "FOCUS SESSION";

const timerDisplay = document.getElementById("timerDisplay");
const timerLabel = document.getElementById("timerLabel");

function updateTimer() {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  timerDisplay.textContent =
    String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
}

function stopTimer() {
  clearInterval(timer);
  timer = null;
}

document.getElementById("startTimer").addEventListener("click", () => {
  if (timer !== null) return;
  timer = setInterval(() => {
    if (timeLeft > 0) {
      timeLeft--;
      updateTimer();
    } else {
      stopTimer();
      timerLabel.textContent = "SESSION COMPLETE!";
      alert("Your session is complete! Great work.");
    }
  }, 1000);
});

document.getElementById("pauseTimer").addEventListener("click", stopTimer);

document.getElementById("resetTimer").addEventListener("click", () => {
  stopTimer();
  timeLeft = duration;
  timerLabel.textContent = currentLabel;
  updateTimer();
});

document.querySelectorAll(".mode").forEach((button) => {
  button.addEventListener("click", () => {
    stopTimer();
    document.querySelectorAll(".mode").forEach((mode) => mode.classList.remove("active"));
    button.classList.add("active");
    duration = Number(button.dataset.minutes) * 60;
    timeLeft = duration;
    currentLabel = button.dataset.label;
    timerLabel.textContent = currentLabel;
    updateTimer();
  });
});

updateTimer();

/* =================================
   5. MULTI-THEME SWITCHER
================================= */

const THEMES = ["dark", "light", "cyberpunk", "lofi", "galaxy"];
const THEME_META_COLORS = {
  dark: "#0b0d17",
  light: "#71866A",
  cyberpunk: "#070510",
  lofi: "#0c141d",
  galaxy: "#04050d"
};
const THEME_LABELS = {
  dark: "✦ Cosmic",
  light: "🌿 Sage",
  cyberpunk: "⚡ Cyber",
  lofi: "🌧 Lo-Fi",
  galaxy: "🌌 Galaxy"
};

const themePills = document.querySelectorAll(".theme-pill");
const mobileThemeBtn = document.getElementById("mobileThemeBtn");
const themeColorMeta = document.getElementById("themeColorMeta");

let theme = localStorage.getItem("sf_theme") || "dark";
if (!THEMES.includes(theme)) theme = "dark";

function applyTheme() {
  document.body.classList.toggle("light", theme === "light");
  document.body.dataset.theme = theme;

  themePills.forEach((pill) => {
    pill.classList.toggle("active", pill.dataset.theme === theme);
  });

  if (mobileThemeBtn) {
    mobileThemeBtn.textContent = THEME_LABELS[theme] || "✦ Theme";
  }

  if (themeColorMeta) {
    themeColorMeta.setAttribute("content", THEME_META_COLORS[theme] || "#0b0d17");
  }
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
  const idx = THEMES.indexOf(theme);
  theme = THEMES[(idx + 1) % THEMES.length];
  localStorage.setItem("sf_theme", theme);
  applyTheme();
});

/* =================================
   6. AUTO-SAVING NOTES
================================= */

const notesInput = document.getElementById("notesInput");
const savedLabel = document.getElementById("savedLabel");

notesInput.value = localStorage.getItem("sf_notes") || "";

notesInput.addEventListener("input", () => {
  localStorage.setItem("sf_notes", notesInput.value);
  savedLabel.textContent = "● Saving...";
  scheduleCloudSave();
});

/* =================================
   7. NAVIGATION ACTIVE STATE
================================= */

document.querySelectorAll("nav a").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelectorAll("nav a").forEach((item) => item.classList.remove("active"));
    link.classList.add("active");
  });
});

/* =================================
   8. PWA APP INSTALL CORNER (FIXED)
================================= */

const installCorner = document.getElementById("installCorner");
const installAppBtn = document.getElementById("installAppBtn");
const dismissInstallBtn = document.getElementById("dismissInstallBtn");
const installModal = document.getElementById("installModal");
const closeInstallModal = document.getElementById("closeInstallModal");

let deferredInstallPrompt = null;

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((err) => {
      console.warn("Service worker registration failed:", err);
    });
  });
}

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
});

if (installAppBtn) {
  installAppBtn.addEventListener("click", async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
    } else if (installModal) {
      installModal.hidden = false;
    }
  });
}

if (dismissInstallBtn && installCorner) {
  dismissInstallBtn.addEventListener("click", () => {
    installCorner.hidden = true;
  });
}

if (closeInstallModal && installModal) {
  closeInstallModal.addEventListener("click", () => {
    installModal.hidden = true;
  });

  installModal.addEventListener("click", (event) => {
    if (event.target === installModal) {
      installModal.hidden = true;
    }
  });
}

/* =================================
   9. ULTRA-SMOOTH CANVAS ENGINE + LIQUID CURSOR
================================= */

(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pointer = { x: -9999, y: -9999, active: false };
  let isTabVisible = !document.hidden;

  document.addEventListener("visibilitychange", () => {
    isTabVisible = !document.hidden;
  });

  const canvas = document.getElementById("bgCanvas");
  const canvasSparks = [];

  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d", { alpha: true });
    let width = 0;
    let height = 0;
    let nodes = [];
    let raindrops = [];
    let stars = [];
    let meteors = [];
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
    }

    initScene();
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(initScene, 150);
    });

    const MAX_LINK_SQ = 125 * 125;
    const MAX_MOUSE_SQ = 155 * 155;

    function drawConstellation(activeTheme, dtScale) {
      const isLight = activeTheme === "light";
      const isCyber = activeTheme === "cyberpunk";
      const speedMul = (isCyber ? 1.4 : 1) * dtScale;
      ctx.lineWidth = 0.85;

      for (let i = 0; i < nodes.length; i++) {
        const p = nodes[i];
        p.x += p.vx * speedMul;
        p.y += p.vy * speedMul;
        p.pulse += 0.03 * dtScale;

        if (p.x < -10) p.x = width + 10;
        else if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        else if (p.y > height + 10) p.y = -10;

        if (pointer.active) {
          const dx = pointer.x - p.x;
          const dy = pointer.y - p.y;
          const distSq = dx * dx + dy * dy;

          if (distSq < MAX_MOUSE_SQ) {
            const alpha = (1 - Math.sqrt(distSq) / 155) * (isLight ? 0.3 : 0.42);
            const mouseLine = isLight ? "83, 105, 77" : isCyber ? "255, 42, 133" : "56, 249, 215";
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = `rgba(${mouseLine}, ${alpha})`;
            ctx.stroke();
          }
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const p2 = nodes[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const distSq = dx * dx + dy * dy;

          if (distSq < MAX_LINK_SQ) {
            const alpha = (1 - Math.sqrt(distSq) / 125) * (isLight ? 0.15 : 0.2);
            const lineRGB = isLight ? "113, 134, 106" : isCyber ? "0, 245, 212" : "161, 138, 255";
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(${lineRGB}, ${alpha})`;
            ctx.stroke();
          }
        }

        const dotRGB = isLight
          ? "83, 105, 77"
          : isCyber
            ? (p.alt ? "0, 245, 212" : "255, 42, 133")
            : "180, 160, 255";
        const glowAlpha = (isLight ? 0.45 : 0.58) + Math.sin(p.pulse) * 0.22;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${dotRGB}, ${glowAlpha})`;
        ctx.fill();
      }
    }

    function drawRain(dtScale) {
      ctx.lineCap = "round";
      ctx.lineWidth = 1.2;
      const wind = pointer.active ? -1.4 + ((pointer.x / width) - 0.5) * 2.2 : -1.4;

      for (const drop of raindrops) {
        drop.x += wind * dtScale;
        drop.y += drop.speed * dtScale;

        if (drop.y > height + 25) {
          drop.y = -20;
          drop.x = Math.random() * width;
        }
        if (drop.x < -20) drop.x = width + 20;
        else if (drop.x > width + 20) drop.x = -20;

        ctx.beginPath();
        ctx.moveTo(drop.x, drop.y);
        ctx.lineTo(drop.x + wind * 2, drop.y + drop.len);
        ctx.strokeStyle = `rgba(125, 211, 252, ${drop.alpha})`;
        ctx.stroke();
      }
    }

    function drawGalaxy(dtScale) {
      for (const s of stars) {
        s.twinkle += s.twinkleSpeed * dtScale;
        s.x -= s.drift * dtScale;
        if (s.x < -5) {
          s.x = width + 5;
          s.y = Math.random() * height;
        }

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
        const tailX = m.x - m.vx * 5.5;
        const tailY = m.y - m.vy * 5.5;
        const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
        grad.addColorStop(0, `rgba(255, 255, 255, ${m.life})`);
        grad.addColorStop(0.5, `rgba(192, 132, 252, ${m.life * 0.65})`);
        grad.addColorStop(1, "rgba(192, 132, 252, 0)");

        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tailX, tailY);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.8;
        ctx.stroke();

        m.x += m.vx * dtScale;
        m.y += m.vy * dtScale;
        m.life -= 0.024 * dtScale;
        if (m.life <= 0) meteors.splice(i, 1);
      }
    }

    function drawClickSparks(dtScale) {
      for (let i = canvasSparks.length - 1; i >= 0; i--) {
        const sp = canvasSparks[i];
        sp.x += sp.vx * dtScale;
        sp.y += sp.vy * dtScale;
        sp.vx *= 0.94;
        sp.vy *= 0.94;
        sp.life -= 0.035 * dtScale;

        if (sp.life <= 0) {
          canvasSparks.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r * sp.life, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${sp.rgb}, ${sp.life})`;
        ctx.fill();
      }
    }

    let lastCanvasTime = performance.now();

    function animateCanvas(now) {
      const dtMs = Math.min(40, now - lastCanvasTime);
      lastCanvasTime = now;

      if (isTabVisible) {
        const dtScale = dtMs / 16.67;
        ctx.clearRect(0, 0, width, height);
        const activeTheme = document.body.dataset.theme || "dark";

        if (activeTheme === "lofi") {
          drawRain(dtScale);
        } else if (activeTheme === "galaxy") {
          drawGalaxy(dtScale);
        } else {
          drawConstellation(activeTheme, dtScale);
        }

        if (canvasSparks.length > 0) {
          drawClickSparks(dtScale);
        }
      }

      requestAnimationFrame(animateCanvas);
    }

    requestAnimationFrame(animateCanvas);
  }

  const cursorDot = document.getElementById("cursorDot");
  const cursorRing = document.getElementById("cursorRing");
  const cursorGlow = document.getElementById("cursorGlow");

  const supportsFinePointer =
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (supportsFinePointer && cursorDot && cursorRing && cursorGlow) {
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let dotX = targetX;
    let dotY = targetY;
    let ringX = targetX;
    let ringY = targetY;
    let glowX = targetX;
    let glowY = targetY;
    let ringScale = 1;
    let dotScale = 1;
    let isHover = false;
    let isDown = false;
    let started = false;

    const interactiveSelector =
      "a, button, select, label, input[type='checkbox'], input[type='date'], .stat, .subject-card, .task-item, .chapter-row";

    window.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      targetX = e.clientX;
      targetY = e.clientY;
      pointer.x = targetX;
      pointer.y = targetY;
      pointer.active = true;

      if (!started) {
        dotX = ringX = glowX = targetX;
        dotY = ringY = glowY = targetY;
        started = true;
      }

      document.body.classList.add("custom-cursor-ready");
    }, { passive: true });

    document.addEventListener("pointerover", (e) => {
      isHover = Boolean(e.target.closest(interactiveSelector));
      document.body.classList.toggle("cursor-hover", isHover);
    }, { passive: true });

    window.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse") return;
      isDown = true;

      if (!prefersReducedMotion) {
        const ripple = document.createElement("span");
        ripple.className = "cursor-ripple";
        ripple.style.left = `${e.clientX}px`;
        ripple.style.top = `${e.clientY}px`;
        document.body.appendChild(ripple);
        setTimeout(() => ripple.remove(), 540);

        const t = document.body.dataset.theme || "dark";
        const rgb = t === "light" ? "113, 134, 106"
          : t === "cyberpunk" ? "0, 245, 212"
          : t === "lofi" ? "125, 211, 252"
          : "180, 160, 255";

        for (let i = 0; i < 10; i++) {
          const angle = (Math.PI * 2 * i) / 10 + (Math.random() - 0.5) * 0.35;
          const speed = 1.8 + Math.random() * 2.8;
          canvasSparks.push({
            x: e.clientX,
            y: e.clientY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            r: 1.8 + Math.random() * 1.6,
            life: 1,
            rgb
          });
        }
      }
    }, { passive: true });

    window.addEventListener("pointerup", () => {
      isDown = false;
    }, { passive: true });

    document.addEventListener("mouseleave", () => {
      pointer.active = false;
      isHover = false;
      isDown = false;
      document.body.classList.remove("custom-cursor-ready", "cursor-hover");
    });

    let lastCursorTime = performance.now();

    function animateCursor(now) {
      const dt = Math.min(0.05, (now - lastCursorTime) / 1000);
      lastCursorTime = now;

      if (started && isTabVisible) {
        const dotEase = 1 - Math.exp(-38 * dt);
        const ringEase = 1 - Math.exp(-15 * dt);
        const glowEase = 1 - Math.exp(-7 * dt);
        const scaleEase = 1 - Math.exp(-18 * dt);

        dotX += (targetX - dotX) * dotEase;
        dotY += (targetY - dotY) * dotEase;

        const prevRingX = ringX;
        const prevRingY = ringY;
        ringX += (targetX - ringX) * ringEase;
        ringY += (targetY - ringY) * ringEase;

        glowX += (targetX - glowX) * glowEase;
        glowY += (targetY - glowY) * glowEase;

        const vx = ringX - prevRingX;
        const vy = ringY - prevRingY;
        const speed = Math.min(Math.hypot(vx, vy), 28);
        const stretch = isHover ? 0 : speed * 0.011;
        const angle = speed > 0.6 ? (Math.atan2(vy, vx) * 180) / Math.PI : 0;

        const targetRingScale = isDown ? 0.72 : isHover ? 1.52 : 1;
        const targetDotScale = isDown ? 0.8 : isHover ? 1.35 : 1;
        ringScale += (targetRingScale - ringScale) * scaleEase;
        dotScale += (targetDotScale - dotScale) * scaleEase;

        const sx = (ringScale * (1 + stretch)).toFixed(3);
        const sy = (ringScale * (1 - stretch * 0.65)).toFixed(3);

        cursorDot.style.transform = `translate3d(${dotX}px, ${dotY}px, 0) scale(${dotScale.toFixed(3)})`;
        cursorRing.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) rotate(${angle.toFixed(1)}deg) scale(${sx}, ${sy})`;
        cursorGlow.style.transform = `translate3d(${glowX}px, ${glowY}px, 0)`;
      }

      requestAnimationFrame(animateCursor);
    }

    requestAnimationFrame(animateCursor);
  }
})();
