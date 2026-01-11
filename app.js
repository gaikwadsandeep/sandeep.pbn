
// app.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// Your Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyDCagNP8_No5S_Tr008pkwi2ZjeDJIc4PE",
  authDomain: "my-own-database-b8106.firebaseapp.com",
  projectId: "my-own-database-b8106",
  storageBucket: "my-own-database-b8106.firebasestorage.app",
  messagingSenderId: "613082777738",
  appId: "1:613082777738:web:22b62b91e774eb333e8573",
  measurementId: "G-8JC49PVK6T"
};

// Init
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// DOM
const authSection   = document.getElementById("auth-section");
const authedSection = document.getElementById("authed-section");
const signupForm    = document.getElementById("signup-form");
const loginForm     = document.getElementById("login-form");
const signupMsg     = document.getElementById("signup-msg");
const loginMsg      = document.getElementById("login-msg");
const forgotLink    = document.getElementById("forgot-link");
const logoutBtn     = document.getElementById("logout-btn");
const googleBtn     = document.getElementById("google-btn");

const userNameEl = document.getElementById("user-name");
const userEmailEl = document.getElementById("user-email");
const userUidEl = document.getElementById("user-uid");
const profileJsonEl = document.getElementById("profile-json");

const show = (el) => el.classList.remove("hidden");
const hide = (el) => el.classList.add("hidden");
const setMsg = (el, text) => (el.textContent = text ?? "");

onAuthStateChanged(auth, async (user) => {
  if (user) {
    hide(authSection);
    show(authedSection);

    userNameEl.textContent = user.displayName || "(no name)";
    userEmailEl.textContent = user.email || "";
    userUidEl.textContent = user.uid;

    try {
      const snap = await getDoc(doc(db, "users", user.uid));
      if (snap.exists()) {
        profileJsonEl.textContent = JSON.stringify(snap.data(), null, 2);
      } else {
        profileJsonEl.textContent = "No profile document yet.";
      }
    } catch (err) {
      profileJsonEl.textContent = "Error loading profile: " + err.message;
    }

  } else {
    show(authSection);
    hide(authedSection);
    setMsg(loginMsg, "");
    setMsg(signupMsg, "");
  }
});

// Sign up
signupForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  setMsg(signupMsg, "Creating account...");
  const name = document.getElementById("signup-name").value.trim();
  const email = document.getElementById("signup-email").value.trim();
  const password = document.getElementById("signup-password").value;

  try {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    if (name) await updateProfile(cred.user, { displayName: name });
    await setDoc(doc(db, "users", cred.user.uid), {
      uid: cred.user.uid,
      email,
      displayName: name || "",
      createdAt: new Date().toISOString(),
      plan: "free",
      role: "user"
    });
    setMsg(signupMsg, "Account created! You’re signed in.");
    signupForm.reset();
  } catch (err) {
    setMsg(signupMsg, "Error: " + readableError(err));
  }
});

// Login
loginForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  setMsg(loginMsg, "Signing in...");
  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value;
  try {
    await signInWithEmailAndPassword(auth, email, password);
    setMsg(loginMsg, "Success! Redirecting...");
    loginForm.reset();
  } catch (err) {
    setMsg(loginMsg, "Error: " + readableError(err));
  }
});

// Reset password
forgotLink?.addEventListener("click", async (e) => {
  e.preventDefault();
  const email = prompt("Enter your email for reset link:");
  if (!email) return;
  try {
    await sendPasswordResetEmail(auth, email);
    alert("Reset link sent. Check your inbox.");
  } catch (err) {
    alert("Error: " + readableError(err));
  }
});

// Google sign-in (optional)
googleBtn?.addEventListener("click", async () => {
  try {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    const u = result.user;
    const userRef = doc(db, "users", u.uid);
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: u.uid,
        email: u.email || "",
        displayName: u.displayName || "",
        createdAt: new Date().toISOString(),
        plan: "free",
        role: "user",
        provider: "google"
      });
    }
  } catch (err) {
    alert("Google sign-in failed: " + readableError(err));
  }
});

// Logout
logoutBtn?.addEventListener("click", async () => { await signOut(auth); });

function readableError(err) {
  const code = err?.code || "";
  switch (code) {
    case "auth/email-already-in-use": return "Email already in use.";
    case "auth/invalid-email": return "Invalid email address.";
    case "auth/weak-password": return "Weak password (min 6 chars).";
    case "auth/user-not-found": return "User not found.";
    case "auth/wrong-password": return "Wrong password.";
    case "auth/popup-closed-by-user": return "Popup closed.";
    default: return err?.message || String(err);
  }
}
