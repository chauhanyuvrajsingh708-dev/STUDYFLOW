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

// FIRESTORE CLOUD SYNC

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
        updatedAt: serverTimestamp()
      }, { merge: true });

      savedLabel.textContent = "☁ Cloud Saved";
      console.log("StudyFlow cloud sync successful!");

    } catch (error) {
      console.error("Cloud save error:", error);
      savedLabel.textContent = "Cloud save failed";
    }
  }, 700);
}

console.log("🔥 StudyFlow Firebase Connected!");

// STUDYFLOW AUTHENTICATION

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

authToggle.addEventListener("click", () => {
  isSignup = !isSignup;

  authSubmit.textContent = isSignup ? "Create Account" : "Sign In";

  authSubtitle.textContent = isSignup
    ? "Create your StudyFlow account."
    : "Welcome back! Sign in to continue.";

  authToggle.textContent = isSignup
    ? "Already have an account? Sign in"
    : "New here? Create an account";

  authPassword.autocomplete = isSignup
    ? "new-password"
    : "current-password";
  authUsername.hidden = !isSignup;
  authUsername.required = isSignup;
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

      const credential = await createUserWithEmailAndPassword(
        auth, email, password
      );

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

    // Ignore an old request if account changed.
    if (auth.currentUser?.uid !== user.uid) return;

    if (snapshot.exists()) {
      const cloudData = snapshot.data();

      tasks = Array.isArray(cloudData.tasks)
        ? cloudData.tasks
        : [];

      notesInput.value =
        typeof cloudData.notes === "string"
          ? cloudData.notes
          : "";

    } else {
      tasks = [];
      notesInput.value = "";
    }

    dataLoaded = true;

    renderTasks();

    savedLabel.textContent = "☁ Cloud Synced";

    console.log("StudyFlow data loaded from Firebase!");

  } catch (error) {
    console.error("Cloud loading error:", error);
    alert("Could not load cloud data. Please check your internet connection.");
  }
});

logoutBtn.addEventListener("click", async () => {
  await signOut(auth);
});

"use strict";

/* =================================
   STUDYFLOW - JAVASCRIPT
================================= */

/* 1. DATE */

const dateElement = document.getElementById("todayDate");

if (dateElement) {
  dateElement.textContent = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

/* 2. SAFE LOCAL STORAGE */

function loadData(key, fallback) {
  try {
    const data = localStorage.getItem(key);
    return data === null ? fallback : JSON.parse(data);
  } catch (error) {
    return fallback;
  }
}

/* 3. TASK PLANNER */

const taskInput = document.getElementById("taskInput");
const subjectSelect = document.getElementById("subjectSelect");
const taskList = document.getElementById("taskList");
const addTaskBtn = document.getElementById("addTaskBtn");
const filterButtons = document.querySelectorAll(".filter-btn");

let currentFilter = "all";
const prioritySelect = document.getElementById("prioritySelect");
const dueDateInput = document.getElementById("dueDateInput");
// EDIT TASK MODAL ELEMENTS

const editModal = document.getElementById("editModal");
const editTaskName = document.getElementById("editTaskName");
const editSubject = document.getElementById("editSubject");
const editPriority = document.getElementById("editPriority");
const editDueDate = document.getElementById("editDueDate");

const saveEditBtn = document.getElementById("saveEditBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");

let editingTaskId = null;
let tasks = loadData("sf_tasks", []);

if (!Array.isArray(tasks)) {
  tasks = [];
}

function saveTasks() {
  localStorage.setItem("sf_tasks", JSON.stringify(tasks));
  scheduleCloudSave();
}

function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter(task => task.done).length;

  const percent = total === 0
    ? 0
    : Math.round((completed / total) * 100);

  document.getElementById("totalTasks").textContent = total;
  document.getElementById("completedTasks").textContent = completed;
  document.getElementById("progressPercent").textContent = percent + "%";
  document.getElementById("progressBar").style.width = percent + "%";
}

function renderTasks() {
  taskList.innerHTML = "";

  const filteredTasks = tasks.filter(task => {
    if (currentFilter === "pending") return !task.done;
    if (currentFilter === "completed") return task.done;
    return true;
  });

  if (filteredTasks.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty";

    if (currentFilter === "pending") {
      empty.textContent = "No pending tasks!";
    } else if (currentFilter === "completed") {
      empty.textContent = "No completed tasks yet!";
    } else {
      empty.textContent = "No tasks yet. Add your first task!";
    }

    taskList.appendChild(empty);
  }

  filteredTasks.forEach(task => {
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
    priority.textContent =
      priorityValue.charAt(0).toUpperCase() + priorityValue.slice(1);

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
// EDIT BUTTON

const editBtn = document.createElement("button");

editBtn.className = "edit-btn";
editBtn.textContent = "Edit";

editBtn.addEventListener("click", () => {
  editingTaskId = task.id;

  editTaskName.value = task.name;
  editSubject.value = task.subject;
  editPriority.value = task.priority || "medium";
  editDueDate.value = task.dueDate || "";

  editModal.hidden = false;
  editTaskName.focus();
});
    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "×";
    deleteBtn.setAttribute("aria-label", "Delete task");

    deleteBtn.addEventListener("click", () => {
      tasks = tasks.filter(t => t.id !== task.id);
      saveTasks();
      renderTasks();
    });
item.append(left, editBtn, deleteBtn);
    taskList.appendChild(item);
  });

  updateStats();
}
// SAVE EDITED TASK

saveEditBtn.addEventListener("click", () => {
  const newName = editTaskName.value.trim();

  if (!newName) {
    alert("Task name cannot be empty!");
    return;
  }

  const task = tasks.find(t => t.id === editingTaskId);

  if (!task) {
    alert("Task not found!");
    editModal.hidden = true;
    return;
  }

  task.name = newName;
  task.subject = editSubject.value;
  task.priority = editPriority.value;
  task.dueDate = editDueDate.value;

  saveTasks();
  renderTasks();

  editModal.hidden = true;
  editingTaskId = null;
});

// CANCEL EDIT

cancelEditBtn.addEventListener("click", () => {
  editModal.hidden = true;
  editingTaskId = null;
});

// CLOSE MODAL ON OUTSIDE CLICK

editModal.addEventListener("click", (event) => {
  if (event.target === editModal) {
    editModal.hidden = true;
    editingTaskId = null;
  }
});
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

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;

    filterButtons.forEach(btn => {
      btn.classList.remove("active");
    });

    button.classList.add("active");
    renderTasks();
  });
});

addTaskBtn.addEventListener("click", addTask);

taskInput.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    addTask();
  }
});

renderTasks();

/* 4. POMODORO TIMER */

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
    String(minutes).padStart(2, "0") +
    ":" +
    String(seconds).padStart(2, "0");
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

document.getElementById("pauseTimer").addEventListener("click", () => {
  stopTimer();
});

document.getElementById("resetTimer").addEventListener("click", () => {
  stopTimer();
  timeLeft = duration;
  timerLabel.textContent = currentLabel;
  updateTimer();
});

document.querySelectorAll(".mode").forEach(button => {
  button.addEventListener("click", () => {
    stopTimer();

    document.querySelectorAll(".mode").forEach(mode => {
      mode.classList.remove("active");
    });

    button.classList.add("active");

    duration = Number(button.dataset.minutes) * 60;
    timeLeft = duration;
    currentLabel = button.dataset.label;
    timerLabel.textContent = currentLabel;

    updateTimer();
  });
});

updateTimer();

/* 5. MULTI-THEME SWITCHER (COSMIC, SAGE, CYBERPUNK, LO-FI, GALAXY) */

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

if (mobileThemeBtn) {
  mobileThemeBtn.addEventListener("click", () => {
    const idx = THEMES.indexOf(theme);
    theme = THEMES[(idx + 1) % THEMES.length];
    localStorage.setItem("sf_theme", theme);
    applyTheme();
  });
}
/* 6. AUTO-SAVING NOTES */

const notesInput = document.getElementById("notesInput");
const savedLabel = document.getElementById("savedLabel");

notesInput.value = localStorage.getItem("sf_notes") || "";

notesInput.addEventListener("input", () => {
  localStorage.setItem("sf_notes", notesInput.value);
  savedLabel.textContent = "● Saving...";
  scheduleCloudSave();
});

/* 7. NAVIGATION ACTIVE STATE */

document.querySelectorAll("nav a").forEach(link => {
  link.addEventListener("click", () => {
    document.querySelectorAll("nav a").forEach(item => {
      item.classList.remove("active");
    });

    link.classList.add("active");
  });
});

/* 8. STARTUP MESSAGE */

console.log("StudyFlow loaded successfully!");
console.log("All main features initialized.");

/* 9. PWA APP INSTALL CORNER (ALWAYS VISIBLE) */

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
/* 10. AESTHETIC GLOWING CURSOR ENGINE */

const cursorDot = document.getElementById("cursorDot");
const cursorRing = document.getElementById("cursorRing");
const cursorGlow = document.getElementById("cursorGlow");

const supportsFinePointer =
  window.matchMedia("(hover: hover) and (pointer: fine)").matches;

if (supportsFinePointer && cursorDot && cursorRing && cursorGlow) {
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;
  let glowX = mouseX;
  let glowY = mouseY;
  let started = false;

  const interactiveSelector =
    "a, button, select, input[type='checkbox'], input[type='date'], .stat, .subject-card, .task-item";

  window.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    if (!started) {
      ringX = mouseX;
      ringY = mouseY;
      glowX = mouseX;
      glowY = mouseY;
      started = true;
    }

    document.body.classList.add("custom-cursor-ready");
    cursorDot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
  });

  document.addEventListener("mouseover", (e) => {
    const isInteractive = Boolean(e.target.closest(interactiveSelector));
    document.body.classList.toggle("cursor-hover", isInteractive);
  });

  window.addEventListener("mousedown", () => {
    document.body.classList.add("cursor-down");
  });

  window.addEventListener("mouseup", () => {
    document.body.classList.remove("cursor-down");
  });

  document.addEventListener("mouseleave", () => {
    document.body.classList.remove("custom-cursor-ready", "cursor-hover", "cursor-down");
  });

  function animateCursor() {
    ringX += (mouseX - ringX) * 0.18;
    ringY += (mouseY - ringY) * 0.18;

    glowX += (mouseX - glowX) * 0.08;
    glowY += (mouseY - glowY) * 0.08;

    cursorRing.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
    cursorGlow.style.transform = `translate3d(${glowX}px, ${glowY}px, 0)`;

    requestAnimationFrame(animateCursor);
  }

  requestAnimationFrame(animateCursor);
}
/* 10. SUPER ANIMATED PARTICLES + GLOWING CURSOR + CARD SPOTLIGHT */

(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pointer = { x: null, y: null };

  // A. INTERACTIVE PARTICLE CONSTELLATION CANVAS
  const canvas = document.getElementById("bgCanvas");
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let particles = [];

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = Math.min(75, Math.max(32, Math.floor((width * height) / 22000)));
      particles = Array.from({ length: targetCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.55,
        vy: (Math.random() - 0.5) * 0.55,
        r: Math.random() * 2 + 1.1,
        pulse: Math.random() * Math.PI * 2
      }));
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    function drawParticles() {
      ctx.clearRect(0, 0, width, height);
      const isLight = document.body.classList.contains("light");
      const dotRGB = isLight ? "83, 105, 77" : "180, 160, 255";
      const lineRGB = isLight ? "113, 134, 106" : "161, 138, 255";
      const mouseLineRGB = isLight ? "83, 105, 77" : "56, 249, 215";

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.pulse += 0.03;

        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;

        // Gentle mouse attraction / swirl
        if (pointer.x !== null && pointer.y !== null) {
          const dx = pointer.x - p.x;
          const dy = pointer.y - p.y;
          const dist = Math.hypot(dx, dy);

          if (dist < 155) {
            const alpha = (1 - dist / 155) * (isLight ? 0.32 : 0.42);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = `rgba(${mouseLineRGB}, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.stroke();

            // Soft magnetic drift
            if (dist > 35) {
              p.x += dx * 0.0025;
              p.y += dy * 0.0025;
            }
          }
        }

        // Connect nearby particles
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (dist < 120) {
            const alpha = (1 - dist / 120) * (isLight ? 0.16 : 0.2);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(${lineRGB}, ${alpha})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }

        const glowAlpha = (isLight ? 0.45 : 0.55) + Math.sin(p.pulse) * 0.25;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${dotRGB}, ${glowAlpha})`;
        ctx.fill();
      }

      requestAnimationFrame(drawParticles);
    }

    requestAnimationFrame(drawParticles);
  }

  // B. CARD SPOTLIGHT HOVER TRACKING
  document.querySelectorAll(".stat, .subject-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  });

  // C. GLOWING CURSOR + CLICK SPARKLES
  const cursorDot = document.getElementById("cursorDot");
  const cursorRing = document.getElementById("cursorRing");
  const cursorGlow = document.getElementById("cursorGlow");

  const supportsFinePointer =
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (supportsFinePointer && cursorDot && cursorRing && cursorGlow) {
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let glowX = mouseX;
    let glowY = mouseY;
    let started = false;

    const interactiveSelector =
      "a, button, select, input[type='checkbox'], input[type='date'], .stat, .subject-card, .task-item";

    window.addEventListener("mousemove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      pointer.x = mouseX;
      pointer.y = mouseY;

      if (!started) {
        ringX = mouseX;
        ringY = mouseY;
        glowX = mouseX;
        glowY = mouseY;
        started = true;
      }

      document.body.classList.add("custom-cursor-ready");
      cursorDot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
    });

    document.addEventListener("mouseover", (e) => {
      const isInteractive = Boolean(e.target.closest(interactiveSelector));
      document.body.classList.toggle("cursor-hover", isInteractive);
    });

    window.addEventListener("mousedown", (e) => {
      document.body.classList.add("cursor-down");
      if (prefersReducedMotion) return;

      // Spawn 8 glowing sparks on click
      for (let i = 0; i < 8; i++) {
        const spark = document.createElement("span");
        spark.className = "click-spark";
        const angle = (Math.PI * 2 * i) / 8 + (Math.random() - 0.5) * 0.4;
        const dist = 24 + Math.random() * 26;
        spark.style.left = `${e.clientX}px`;
        spark.style.top = `${e.clientY}px`;
        spark.style.setProperty("--tx", `${Math.cos(angle) * dist}px`);
        spark.style.setProperty("--ty", `${Math.sin(angle) * dist}px`);
        document.body.appendChild(spark);
        setTimeout(() => spark.remove(), 650);
      }
    });

    window.addEventListener("mouseup", () => {
      document.body.classList.remove("cursor-down");
    });

    document.addEventListener("mouseleave", () => {
      pointer.x = null;
      pointer.y = null;
      document.body.classList.remove("custom-cursor-ready", "cursor-hover", "cursor-down");
    });

    function animateCursor() {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;

      glowX += (mouseX - glowX) * 0.08;
      glowY += (mouseY - glowY) * 0.08;

      cursorRing.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      cursorGlow.style.transform = `translate3d(${glowX}px, ${glowY}px, 0)`;

      requestAnimationFrame(animateCursor);
    }

    requestAnimationFrame(animateCursor);
  }
})();
/* 9. PWA APP INSTALL CORNER */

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

/* 10. MULTI-THEME CANVAS ENGINE + GLOWING CURSOR */

(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pointer = { x: null, y: null };

  const canvas = document.getElementById("bgCanvas");
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let nodes = [];
    let raindrops = [];
    let stars = [];
    let meteors = [];

    function initScene() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const nodeCount = Math.min(72, Math.max(30, Math.floor((width * height) / 22000)));
      nodes = Array.from({ length: nodeCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.65,
        vy: (Math.random() - 0.5) * 0.65,
        r: Math.random() * 2 + 1.1,
        pulse: Math.random() * Math.PI * 2,
        altColor: Math.random() > 0.5
      }));

      const rainCount = Math.min(130, Math.max(60, Math.floor(width / 11)));
      raindrops = Array.from({ length: rainCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        len: 12 + Math.random() * 22,
        speed: 6 + Math.random() * 7,
        alpha: 0.14 + Math.random() * 0.32
      }));

      const starCount = Math.min(180, Math.max(90, Math.floor((width * height) / 9500)));
      stars = Array.from({ length: starCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.8 + 0.4,
        twinkle: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.015 + Math.random() * 0.04,
        drift: 0.08 + Math.random() * 0.25,
        tint: Math.random() > 0.7 ? "192, 132, 252" : Math.random() > 0.5 ? "125, 211, 252" : "255, 255, 255"
      }));

      meteors = [];
    }

    initScene();
    window.addEventListener("resize", initScene);

    function drawConstellation(activeTheme) {
      const isLight = activeTheme === "light";
      const isCyber = activeTheme === "cyberpunk";

      for (let i = 0; i < nodes.length; i++) {
        const p = nodes[i];
        p.x += p.vx * (isCyber ? 1.55 : 1);
        p.y += p.vy * (isCyber ? 1.55 : 1);
        p.pulse += 0.035;

        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;

        if (pointer.x !== null && pointer.y !== null) {
          const dx = pointer.x - p.x;
          const dy = pointer.y - p.y;
          const dist = Math.hypot(dx, dy);

          if (dist < 160) {
            const alpha = (1 - dist / 160) * (isLight ? 0.32 : 0.46);
            const mouseLine = isLight ? "83, 105, 77" : isCyber ? "255, 42, 133" : "56, 249, 215";
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = `rgba(${mouseLine}, ${alpha})`;
            ctx.lineWidth = isCyber ? 1.2 : 1;
            ctx.stroke();

            if (dist > 35) {
              p.x += dx * 0.0025;
              p.y += dy * 0.0025;
            }
          }
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const p2 = nodes[j];
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (dist < 120) {
            const alpha = (1 - dist / 120) * (isLight ? 0.16 : 0.22);
            const lineRGB = isLight ? "113, 134, 106" : isCyber ? "0, 245, 212" : "161, 138, 255";
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(${lineRGB}, ${alpha})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }

        const dotRGB = isLight
          ? "83, 105, 77"
          : isCyber
            ? (p.altColor ? "0, 245, 212" : "255, 42, 133")
            : "180, 160, 255";
        const glowAlpha = (isLight ? 0.45 : 0.6) + Math.sin(p.pulse) * 0.25;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${dotRGB}, ${glowAlpha})`;
        ctx.fill();
      }
    }

    function drawRain() {
      ctx.lineCap = "round";
      for (const drop of raindrops) {
        let wind = -1.6;
        if (pointer.x !== null) {
          wind += ((pointer.x / width) - 0.5) * 2.4;
        }
        drop.x += wind;
        drop.y += drop.speed;

        if (drop.y > height + 30) {
          drop.y = -25;
          drop.x = Math.random() * width;
        }
        if (drop.x < -20) drop.x = width + 20;
        if (drop.x > width + 20) drop.x = -20;

        ctx.beginPath();
        ctx.moveTo(drop.x, drop.y);
        ctx.lineTo(drop.x + wind * 2.2, drop.y + drop.len);
        ctx.strokeStyle = `rgba(125, 211, 252, ${drop.alpha})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      for (let i = 0; i < Math.min(22, nodes.length); i++) {
        const p = nodes[i];
        p.y -= 0.25;
        p.pulse += 0.02;
        if (p.y < -15) p.y = height + 15;
        const alpha = 0.14 + Math.sin(p.pulse) * 0.08;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 2.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(245, 198, 120, ${alpha})`;
        ctx.fill();
      }
    }

    function drawGalaxy() {
      for (const s of stars) {
        s.twinkle += s.twinkleSpeed;
        s.x -= s.drift;
        if (s.x < -5) {
          s.x = width + 5;
          s.y = Math.random() * height;
        }

        const alpha = 0.25 + (Math.sin(s.twinkle) * 0.5 + 0.5) * 0.7;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${s.tint}, ${alpha})`;
        ctx.fill();
      }

      if (Math.random() < 0.015 && meteors.length < 3) {
        meteors.push({
          x: Math.random() * width * 0.9 + width * 0.1,
          y: Math.random() * height * 0.45,
          vx: -(8 + Math.random() * 6),
          vy: 4 + Math.random() * 4,
          life: 1
        });
      }

      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        const tailX = m.x - m.vx * 6;
        const tailY = m.y - m.vy * 6;
        const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
        grad.addColorStop(0, `rgba(255, 255, 255, ${m.life})`);
        grad.addColorStop(0.4, `rgba(192, 132, 252, ${m.life * 0.7})`);
        grad.addColorStop(1, "rgba(192, 132, 252, 0)");

        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tailX, tailY);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.stroke();

        m.x += m.vx;
        m.y += m.vy;
        m.life -= 0.025;
        if (m.life <= 0) meteors.splice(i, 1);
      }
    }

    function animateCanvas() {
      ctx.clearRect(0, 0, width, height);
      const activeTheme = document.body.dataset.theme || "dark";

      if (activeTheme === "lofi") {
        drawRain();
      } else if (activeTheme === "galaxy") {
        drawGalaxy();
      } else {
        drawConstellation(activeTheme);
      }

      requestAnimationFrame(animateCanvas);
    }

    requestAnimationFrame(animateCanvas);
  }

  document.querySelectorAll(".stat, .subject-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  });

  const cursorDot = document.getElementById("cursorDot");
  const cursorRing = document.getElementById("cursorRing");
  const cursorGlow = document.getElementById("cursorGlow");

  const supportsFinePointer =
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (supportsFinePointer && cursorDot && cursorRing && cursorGlow) {
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let glowX = mouseX;
    let glowY = mouseY;
    let started = false;

    const interactiveSelector =
      "a, button, select, input[type='checkbox'], input[type='date'], .stat, .subject-card, .task-item";

    window.addEventListener("mousemove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      pointer.x = mouseX;
      pointer.y = mouseY;

      if (!started) {
        ringX = mouseX;
        ringY = mouseY;
        glowX = mouseX;
        glowY = mouseY;
        started = true;
      }

      document.body.classList.add("custom-cursor-ready");
      cursorDot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
    });

    document.addEventListener("mouseover", (e) => {
      const isInteractive = Boolean(e.target.closest(interactiveSelector));
      document.body.classList.toggle("cursor-hover", isInteractive);
    });

    window.addEventListener("mousedown", (e) => {
      document.body.classList.add("cursor-down");
      if (prefersReducedMotion) return;

      for (let i = 0; i < 8; i++) {
        const spark = document.createElement("span");
        spark.className = "click-spark";
        const angle = (Math.PI * 2 * i) / 8 + (Math.random() - 0.5) * 0.4;
        const dist = 24 + Math.random() * 26;
        spark.style.left = `${e.clientX}px`;
        spark.style.top = `${e.clientY}px`;
        spark.style.setProperty("--tx", `${Math.cos(angle) * dist}px`);
        spark.style.setProperty("--ty", `${Math.sin(angle) * dist}px`);
        document.body.appendChild(spark);
        setTimeout(() => spark.remove(), 650);
      }
    });

    window.addEventListener("mouseup", () => {
      document.body.classList.remove("cursor-down");
    });

    document.addEventListener("mouseleave", () => {
      pointer.x = null;
      pointer.y = null;
      document.body.classList.remove("custom-cursor-ready", "cursor-hover", "cursor-down");
    });

    function animateCursor() {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;

      glowX += (mouseX - glowX) * 0.08;
      glowY += (mouseY - glowY) * 0.08;

      cursorRing.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      cursorGlow.style.transform = `translate3d(${glowX}px, ${glowY}px, 0)`;

      requestAnimationFrame(animateCursor);
    }

    requestAnimationFrame(animateCursor);
  }
})();
