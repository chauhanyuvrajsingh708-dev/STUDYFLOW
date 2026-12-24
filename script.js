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

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "×";
    deleteBtn.setAttribute("aria-label", "Delete task");

    deleteBtn.addEventListener("click", () => {
      tasks = tasks.filter(t => t.id !== task.id);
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

/* 5. DARK AND LIGHT MODE */

const themeBtn = document.getElementById("themeBtn");
let theme = localStorage.getItem("sf_theme") || "dark";

function applyTheme() {
  document.body.classList.toggle("light", theme === "light");
  themeBtn.innerHTML = theme === "light"
    ? "☾ Switch theme"
    : "☼ Switch theme";
}

applyTheme();

themeBtn.addEventListener("click", () => {
  theme = theme === "dark" ? "light" : "dark";
  localStorage.setItem("sf_theme", theme);
  applyTheme();
});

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

/* 9. PWA APP INSTALL CORNER */

const installCorner = document.getElementById("installCorner");
const installAppBtn = document.getElementById("installAppBtn");
const dismissInstallBtn = document.getElementById("dismissInstallBtn");
const installModal = document.getElementById("installModal");
const closeInstallModal = document.getElementById("closeInstallModal");

let deferredInstallPrompt = null;

// Register service worker (works on HTTPS / GitHub Pages / localhost)
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((err) => {
      console.warn("Service worker registration failed:", err);
    });
  });
}

// Hide the corner widget if already running as an installed app or dismissed
const isStandalone =
  window.matchMedia("(display-mode: standalone)").matches ||
  window.navigator.standalone === true;

if (installCorner && (isStandalone || sessionStorage.getItem("sf_install_dismissed"))) {
  installCorner.hidden = true;
}

// Capture native browser install prompt (Chrome / Edge / Android)
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  if (installCorner && !sessionStorage.getItem("sf_install_dismissed")) {
    installCorner.hidden = false;
  }
});

if (installAppBtn) {
  installAppBtn.addEventListener("click", async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      const { outcome } = await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      if (outcome === "accepted" && installCorner) {
        installCorner.hidden = true;
      }
    } else if (installModal) {
      // Fallback for iOS Safari or browsers without native prompt
      installModal.hidden = false;
    }
  });
}

if (dismissInstallBtn && installCorner) {
  dismissInstallBtn.addEventListener("click", () => {
    installCorner.hidden = true;
    sessionStorage.setItem("sf_install_dismissed", "1");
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

window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  if (installCorner) installCorner.hidden = true;
  if (installModal) installModal.hidden = true;
});
