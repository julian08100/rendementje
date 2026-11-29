// Account deletion page for rendementje.nl (Play policy / App Store 5.1.1(v)).
// Firebase JS SDK pinned to an exact version; App Check (reCAPTCHA Enterprise) runs before any
// Auth/Firestore call so the page keeps working once App Check enforcement is switched on.
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js";
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-app-check.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, reauthenticateWithPopup, getAdditionalUserInfo, signOut, deleteUser } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js";
import { getFirestore, doc, deleteDoc } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js";

const app = initializeApp({ apiKey: "AIzaSyBGkHhWdjLzUhU3ONho6Xf1k0nKB6SA5uk", authDomain: "rendementje.firebaseapp.com", projectId: "rendementje", appId: "1:765982582714:web:79c909ceadcc480e215f83" });
initializeAppCheck(app, {
  provider: new ReCaptchaEnterpriseProvider("6LcONDguAAAAAACQ-8p9W_X2jujMlJlUkh2F-P2v"),
  isTokenAutoRefreshEnabled: true,
});
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();
const $ = (id) => document.getElementById(id);
const status = (msg, cls) => { $("status").textContent = msg; $("status").className = cls || ""; };
const showLogin = () => { $("step-confirm").classList.add("hidden"); $("step-login").classList.remove("hidden"); };

$("login").addEventListener("click", async () => {
  status("");
  try {
    const result = await signInWithPopup(auth, provider);
    // signInWithPopup also creates an account for a Google user that never used the app.
    // Remove such a fresh, empty account immediately instead of leaving it behind.
    if (getAdditionalUserInfo(result)?.isNewUser) {
      try { await deleteUser(result.user); } catch { await signOut(auth); }
      showLogin();
      status("Er bestaat geen Rendementje-account voor dit Google-account, er is dus niets te verwijderen. (No Rendementje account exists for this Google account.)", "err");
      return;
    }
    const user = result.user;
    $("who").textContent = user.email || user.displayName || user.uid;
    $("step-login").classList.add("hidden");
    $("step-confirm").classList.remove("hidden");
  } catch (e) {
    if (e.code !== "auth/popup-closed-by-user" && e.code !== "auth/cancelled-popup-request") {
      status("Inloggen mislukt (" + (e.code || e.message || e) + ").", "err");
    }
  }
});

$("cancel").addEventListener("click", async () => {
  await signOut(auth);
  showLogin();
  status("");
});

$("delete").addEventListener("click", async () => {
  if (!confirm("Weet je het zeker? Dit kan niet ongedaan worden gemaakt.")) return;
  const user = auth.currentUser;
  if (!user) { showLogin(); return; }
  $("delete").disabled = true; $("cancel").disabled = true;
  status("Bezig met verwijderen…");
  let dataDeleted = false;
  try {
    await deleteDoc(doc(db, "users", user.uid));
    dataDeleted = true;
    try {
      await deleteUser(user);
    } catch (e) {
      if (e.code !== "auth/requires-recent-login") throw e;
      await reauthenticateWithPopup(user, provider);
      await deleteUser(user);
    }
    $("step-confirm").classList.add("hidden");
    status("Je account en gegevens zijn verwijderd.", "ok");
  } catch (e) {
    // Deleting the progress document is idempotent, so the whole action can simply be retried.
    $("delete").disabled = false; $("cancel").disabled = false;
    const code = e.code || e.message || e;
    status(dataDeleted
      ? "Je voortgang is verwijderd, maar je inlogaccount nog niet (" + code + "). Klik nogmaals op verwijderen om het opnieuw te proberen, of mail j.de.haas@digitalcc.nl."
      : "Verwijderen mislukt (" + code + "). Probeer het opnieuw of mail j.de.haas@digitalcc.nl.", "err");
  }
});
