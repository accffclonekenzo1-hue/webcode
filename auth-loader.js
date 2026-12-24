// ============================================================
//  KENZO CODE — AUTH LOADER (Firebase)
// ============================================================
(function () {
  if (window.__KC_AUTH_LOADED__) return;
  window.__KC_AUTH_LOADED__ = true;

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = src;
      s.onload = resolve;
      s.onerror = function () { reject(new Error("Không tải được: " + src)); };
      document.head.appendChild(s);
    });
  }

  function updateNavbar(user) {
    var nav = document.querySelector(".navbar nav");
    if (!nav) return;
    var existing = nav.querySelector(".kc-auth-chip");
    if (existing) existing.remove();

    var a = document.createElement("a");
    a.className = "kc-auth-chip";
    a.href = "account.html";
    a.style.cssText = "display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;background:rgba(56,189,248,.15);color:#7dd3fc;text-decoration:none;font-size:.88rem;font-weight:600;white-space:nowrap;border:1px solid rgba(56,189,248,.35);";
    if (user) {
      var initial = (user.email || "?").charAt(0).toUpperCase();
      a.innerHTML = '<span style="width:20px;height:20px;border-radius:50%;background:linear-gradient(135deg,#38bdf8,#a855f7);display:inline-flex;align-items:center;justify-content:center;color:#fff;font-size:.75rem;font-weight:700;">' + initial + '</span> ' + (user.email || "").split("@")[0];
    } else {
      a.textContent = "👤 Đăng nhập";
    }
    var highlight = nav.querySelector(".btn-highlight");
    if (highlight) nav.insertBefore(a, highlight);
    else nav.appendChild(a);
  }

  async function boot() {
    var cfg = window.FIREBASE_CONFIG || {};
    if (!cfg.apiKey || String(cfg.apiKey).indexOf("DÁN_") === 0) {
      console.error("Chưa điền firebase-config.js!");
      updateNavbar(null);
      window.dispatchEvent(new CustomEvent("kc-auth-error", { detail: { message: "Chưa điền firebase-config.js" } }));
      return;
    }

    try {
      await loadScript("https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js");
      await loadScript("https://www.gstatic.com/firebasejs/9.23.0/firebase-auth-compat.js");
      await loadScript("https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore-compat.js");

      firebase.initializeApp(cfg);
      var auth = firebase.auth();
      var db = firebase.firestore();

      window.kcAuth = {
        auth: auth,
        db: db,
        signUp: function (e, p) { return auth.createUserWithEmailAndPassword(e, p); },
        signIn: function (e, p) { return auth.signInWithEmailAndPassword(e, p); },
        signOut: function () { return auth.signOut(); },
        currentUser: function () { return auth.currentUser; },
        onChange: function (cb) { return auth.onAuthStateChanged(cb); }
      };

      auth.onAuthStateChanged(function (user) {
        updateNavbar(user);
        window.dispatchEvent(new CustomEvent("kc-auth-changed", { detail: { user: user } }));
      });

      window.dispatchEvent(new CustomEvent("kc-auth-ready"));
    } catch (err) {
      console.error("Lỗi auth:", err);
      updateNavbar(null);
      window.dispatchEvent(new CustomEvent("kc-auth-error", { detail: { message: err.message } }));
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();