// ============================================================
//  KENZO CODE — AUTH LOADER V7 (ẩn admin bằng 4 ngón)
// ============================================================
(function () {
  if (window.__KC_AUTH_V7__) return;
  window.__KC_AUTH_V7__ = true;

  var ADMIN_EMAIL = "dtn26@kenzo.admin";
  var ADMIN_CODE  = atob("MjYxMTIxMw=="); // 2611213
  var UNLOCK_KEY  = "kc_admin_unlocked";
  var gestureLock = false;
  var adminLoginBusy = false;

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

  async function ensureAdminLogin() {
    if (!window.kcAuth || !window.kcAuth.auth) throw new Error("Hệ thống xác thực chưa sẵn sàng.");
    if (adminLoginBusy) return;
    adminLoginBusy = true;
    try {
      var auth = window.kcAuth.auth;
      var user = auth.currentUser;
      if (user && user.email === ADMIN_EMAIL) return;

      try {
        await auth.signInWithEmailAndPassword(ADMIN_EMAIL, ADMIN_CODE);
      } catch (e1) {
        if (e1.code === "auth/user-not-found" ||
            e1.code === "auth/invalid-credential" ||
            e1.code === "auth/wrong-password") {
          try {
            await auth.createUserWithEmailAndPassword(ADMIN_EMAIL, ADMIN_CODE);
          } catch (e2) {
            if (e2.code === "auth/email-already-in-use") {
              throw new Error("Tài khoản admin đã tồn tại nhưng mật khẩu không khớp. Kiểm tra Firebase Console.");
            }
            throw e2;
          }
        } else {
          throw e1;
        }
      }
    } finally {
      adminLoginBusy = false;
    }
  }

  function openAdminModal() {
    if (document.getElementById("kc-admin-gate")) return;

    var overlay = document.createElement("div");
    overlay.id = "kc-admin-gate";
    overlay.style.cssText = "position:fixed;inset:0;z-index:2147483647;background:rgba(0,0,0,.78);display:flex;align-items:center;justify-content:center;padding:16px;";
    overlay.innerHTML =
      '<div style="background:#1e293b;border:1px solid #334155;border-radius:16px;padding:20px;width:min(340px,100%);color:#e2e8f0;font-family:Segoe UI,system-ui,sans-serif;">' +
        '<h3 style="margin:0 0 12px;color:#38bdf8;font-size:1.05rem;">Nhập mã quản trị</h3>' +
        '<input id="kc-admin-code" type="password" inputmode="numeric" placeholder="Mã 6 số" style="width:100%;padding:12px;border-radius:10px;border:1px solid #334155;background:#0b1222;color:#e2e8f0;font-size:1rem;box-sizing:border-box;margin-bottom:12px;">' +
        '<div id="kc-admin-msg" style="font-size:.86rem;color:#fca5a5;margin-bottom:10px;display:none;"></div>' +
        '<div style="display:flex;gap:8px;">' +
          '<button id="kc-admin-ok" type="button" style="flex:1;padding:11px;border-radius:10px;border:none;background:linear-gradient(135deg,#38bdf8,#6366f1);color:#06101f;font-weight:700;cursor:pointer;">Vào</button>' +
          '<button id="kc-admin-cancel" type="button" style="padding:11px 14px;border-radius:10px;border:1px solid #334155;background:transparent;color:#cbd5e1;cursor:pointer;">Hủy</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(overlay);

    var input = document.getElementById("kc-admin-code");
    var msg = document.getElementById("kc-admin-msg");
    var okBtn = document.getElementById("kc-admin-ok");
    var cancelBtn = document.getElementById("kc-admin-cancel");

    function showMsg(t) { msg.textContent = t; msg.style.display = "block"; }
    function close() { if (overlay.parentNode) overlay.parentNode.removeChild(overlay); }

    cancelBtn.addEventListener("click", close);
    overlay.addEventListener("click", function (e) { if (e.target === overlay) close(); });
    input.focus();

    async function submit() {
      if (input.value.trim() !== ADMIN_CODE) {
        showMsg("Mã không đúng.");
        return;
      }
      okBtn.disabled = true;
      okBtn.textContent = "Đang kiểm tra...";
      try {
        await ensureAdminLogin();
        localStorage.setItem(UNLOCK_KEY, "1");
        close();
        window.location.href = "admin.html";
      } catch (err) {
        okBtn.disabled = false;
        okBtn.textContent = "Vào";
        var m = err.code || err.message || "Lỗi không xác định";
        if (m === "auth/operation-not-allowed") showMsg("Chưa bật Email/Password trong Firebase.");
        else if (m === "auth/network-request-failed") showMsg("Lỗi mạng. Kiểm tra Internet.");
        else showMsg("Lỗi: " + m);
      }
    }

    okBtn.addEventListener("click", submit);
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") submit(); });
  }

  async function handleAdminGesture() {
    if (!window.kcAuth || !window.kcAuth.auth) return;
    var unlocked = localStorage.getItem(UNLOCK_KEY) === "1";

    if (unlocked) {
      try {
        await ensureAdminLogin();
        window.location.href = "admin.html";
      } catch (err) {
        alert("Lỗi đăng nhập admin: " + (err.message || err.code || "không rõ"));
      }
    } else {
      openAdminModal();
    }
  }

  function setupAdminGesture() {
    document.addEventListener("touchstart", function (e) {
      if (e.touches.length !== 4) return;
      if (gestureLock) return;
      gestureLock = true;
      setTimeout(function () { gestureLock = false; }, 1200);
      try { e.preventDefault(); } catch (err) {}
      handleAdminGesture();
    }, { passive: false });

    document.addEventListener("keydown", function (e) {
      if (e.ctrlKey && e.shiftKey && (e.key === "A" || e.key === "a")) {
        e.preventDefault();
        handleAdminGesture();
      }
    });
  }

  async function boot() {
    var cfg = window.FIREBASE_CONFIG || {};
    if (!cfg.apiKey || String(cfg.apiKey).indexOf("DÁN_") === 0) {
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
        signUp: function (e, p) {
          var em = (e || "").trim();
          if (em === ADMIN_EMAIL) return Promise.reject(new Error("Email này không được phép đăng ký."));
          return auth.createUserWithEmailAndPassword(em, p);
        },
        signIn: function (e, p) { return auth.signInWithEmailAndPassword((e || "").trim(), p); },
        signOut: function () { return auth.signOut(); },
        currentUser: function () { return auth.currentUser; },
        onChange: function (cb) { return auth.onAuthStateChanged(cb); }
      };

      auth.onAuthStateChanged(function (user) {
        updateNavbar(user);
        window.dispatchEvent(new CustomEvent("kc-auth-changed", { detail: { user: user } }));
      });

      setupAdminGesture();
      window.dispatchEvent(new CustomEvent("kc-auth-ready"));
    } catch (err) {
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