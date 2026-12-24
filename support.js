// ============================================================
//  KENZO CODE — LOADER TERMINAL + HỖ TRỢ TELEGRAM @DTN_207 (V5)
// ============================================================
(function () {
  if (window.__KC_V5__) return;
  window.__KC_V5__ = true;

  var TG_URL = "https://t.me/DTN_207";
  var DEV = "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/";

  var SVG_CHAT = '<svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 9C6 6.8 7.8 5 10 5H22C24.2 5 26 6.8 26 9V18C26 20.2 24.2 22 22 22H15L9 27V22H10C7.8 22 6 20.2 6 18V9Z" fill="#0f172a" stroke="#ffffff" stroke-width="2.2" stroke-linejoin="round"/><circle cx="12" cy="13.5" r="1.7" fill="#38bdf8"/><circle cx="16" cy="13.5" r="1.7" fill="#a78bfa"/><circle cx="20" cy="13.5" r="1.7" fill="#f472b6"/><path d="M11.5 17.5C13 18.8 19 18.8 20.5 17.5" stroke="#94a3b8" stroke-width="1.6" stroke-linecap="round"/></svg>';
  var SVG_CLOSE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 6L18 18M18 6L6 18" stroke="#94a3b8" stroke-width="2.4" stroke-linecap="round"/></svg>';
  var SVG_TG = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="11" fill="#ffffff" fill-opacity=".22"/><path d="M18.6 5.6L4.8 10.9C3.9 11.2 3.9 12.4 4.8 12.7L8.3 13.8L9.6 17.9C9.8 18.5 10.6 18.7 11.1 18.2L13 16.3L16.5 18.8C17.1 19.2 17.9 18.8 18 18.1L19.8 6.8C19.9 6 19.2 5.4 18.6 5.6Z" fill="#ffffff"/></svg>';

  // ─────────────────────────────────────────
  // 1. CSS (LOADER + NÚT HỖ TRỢ)
  // ─────────────────────────────────────────
  function injectCSS() {
    if (document.getElementById("kc-v5-css")) return;
    var st = document.createElement("style");
    st.id = "kc-v5-css";
    st.textContent = `
      /* ===== LOADER ===== */
      #kc-loader {
        position: fixed; inset: 0; z-index: 999999;
        background: #050912;
        display: flex; align-items: center; justify-content: center;
        padding: 16px; overflow: hidden;
        font-family: 'Consolas', 'Courier New', monospace;
        transition: opacity .45s ease, visibility .45s ease;
      }
      #kc-loader.kc-hide { opacity: 0; visibility: hidden; pointer-events: none; }
      #kc-loader::before {
        content: ""; position: absolute; inset: 0;
        background-image:
          linear-gradient(rgba(56,189,248,.06) 1px, transparent 1px),
          linear-gradient(90deg, rgba(56,189,248,.06) 1px, transparent 1px);
        background-size: 34px 34px;
        animation: kcGridMove 12s linear infinite;
      }
      @keyframes kcGridMove { to { background-position: 34px 34px; } }
      #kc-loader::after {
        content: ""; position: absolute; width: 420px; height: 420px;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(56,189,248,.22), rgba(168,85,247,.14) 45%, transparent 70%);
        filter: blur(20px);
        animation: kcGlowPulse 2.4s ease-in-out infinite alternate;
      }
      @keyframes kcGlowPulse {
        from { transform: scale(.9); opacity: .65; }
        to   { transform: scale(1.12); opacity: 1; }
      }
      .kc-floating-code {
        position: absolute; color: rgba(125,211,252,.18);
        font-size: 14px; font-weight: 700; pointer-events: none;
        animation: kcFloatUp linear infinite;
      }
      @keyframes kcFloatUp {
        0%   { transform: translateY(20px); opacity: 0; }
        20%  { opacity: .7; }
        80%  { opacity: .5; }
        100% { transform: translateY(-120px); opacity: 0; }
      }
      .kc-term {
        position: relative;
        width: min(430px, calc(100vw - 28px));
        background: rgba(15,23,42,.94);
        border: 1px solid rgba(56,189,248,.45);
        border-radius: 16px;
        box-shadow: 0 20px 60px rgba(0,0,0,.75), 0 0 45px rgba(56,189,248,.2);
        overflow: hidden;
        animation: kcTermIn .4s cubic-bezier(.22,1,.36,1) both;
      }
      @keyframes kcTermIn {
        from { opacity: 0; transform: translateY(18px) scale(.96); }
        to   { opacity: 1; transform: translateY(0) scale(1); }
      }
      .kc-term-bar {
        display: flex; align-items: center; gap: 7px;
        padding: 10px 13px;
        background: rgba(30,41,59,.95);
        border-bottom: 1px solid rgba(148,163,184,.16);
      }
      .kc-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
      .kc-dot.r { background: #ff5f57; }
      .kc-dot.y { background: #febc2e; }
      .kc-dot.g { background: #28c840; }
      .kc-term-title {
        margin-left: 6px; font-size: 11.5px; color: #94a3b8;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      }
      .kc-term-body {
        padding: 15px 15px 12px;
        font-size: 12.5px; line-height: 1.75;
        color: #cbd5e1; min-height: 148px;
      }
      .kc-line { white-space: pre-wrap; word-break: break-word; opacity: 0; animation: kcLineIn .25s ease forwards; }
      @keyframes kcLineIn { from { opacity: 0; transform: translateX(-6px); } to { opacity: 1; transform: translateX(0); } }
      .kc-ln { display: inline-block; width: 20px; color: #475569; user-select: none; }
      .kc-kw  { color: #f472b6; }
      .kc-fn  { color: #38bdf8; }
      .kc-str { color: #86efac; }
      .kc-cm  { color: #64748b; }
      .kc-var { color: #e2e8f0; }
      .kc-cursor {
        display: inline-block; width: 7px; height: 14px;
        background: #38bdf8; vertical-align: -2px; margin-left: 2px;
        animation: kcBlink .8s steps(1) infinite;
        box-shadow: 0 0 8px #38bdf8;
      }
      @keyframes kcBlink { 50% { opacity: 0; } }
      .kc-progress-wrap { padding: 0 15px 14px; }
      .kc-progress-top {
        display: flex; justify-content: space-between;
        font-size: 11px; color: #94a3b8; margin-bottom: 6px;
        font-family: 'Segoe UI', system-ui, sans-serif;
      }
      .kc-progress-top b { color: #38bdf8; }
      .kc-progress-track {
        height: 7px; border-radius: 99px;
        background: #0b1222; border: 1px solid #1e293b;
        overflow: hidden;
      }
      .kc-progress-fill {
        height: 100%; width: 0%; border-radius: 99px;
        background: linear-gradient(90deg, #38bdf8, #818cf8, #f472b6);
        background-size: 200% 100%;
        animation: kcBarShine 1.4s linear infinite;
        transition: width .16s ease;
        box-shadow: 0 0 12px rgba(56,189,248,.6);
      }
      @keyframes kcBarShine { to { background-position: -200% 0; } }
      .kc-skip {
        margin-top: 8px; font-size: 11px; color: #64748b;
        text-align: center; font-family: 'Segoe UI', system-ui, sans-serif;
      }

      /* ===== NÚT HỖ TRỢ NỔI ===== */
      #kc-support-btn {
        position: fixed !important;
        bottom: 20px !important;
        right: 16px !important;
        width: 58px !important;
        height: 58px !important;
        border-radius: 50% !important;
        border: none !important;
        background: linear-gradient(135deg, #0ea5e9, #6366f1, #a855f7) !important;
        cursor: pointer !important;
        box-shadow: 0 8px 26px rgba(56,189,248,.5) !important;
        z-index: 99990 !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        padding: 0 !important;
        margin: 0 !important;
        transition: transform .2s ease;
        animation: kcPulse 2.2s infinite;
      }
      #kc-support-btn:active { transform: scale(.93) !important; }
      @keyframes kcPulse {
        0%   { box-shadow: 0 0 0 0 rgba(56,189,248,.65), 0 8px 26px rgba(56,189,248,.45); }
        70%  { box-shadow: 0 0 0 16px rgba(56,189,248,0), 0 8px 26px rgba(56,189,248,.45); }
        100% { box-shadow: 0 0 0 0 rgba(56,189,248,0), 0 8px 26px rgba(56,189,248,.45); }
      }

      /* ===== HỘP HỖ TRỢ ===== */
      #kc-support-modal {
        position: fixed !important;
        bottom: 90px !important;
        right: 16px !important;
        width: min(340px, calc(100vw - 32px)) !important;
        max-height: calc(100vh - 120px) !important;
        overflow-y: auto !important;
        background: #1e293b !important;
        border: 1px solid #334155 !important;
        border-radius: 18px !important;
        padding: 16px !important;
        color: #e2e8f0 !important;
        z-index: 99991 !important;
        box-shadow: 0 14px 38px rgba(0,0,0,.65) !important;
        display: none;
        font-family: 'Segoe UI', system-ui, sans-serif !important;
      }
      #kc-support-modal.open { display: block !important; }
      .kc-m-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
      .kc-m-head h3 { margin: 0; font-size: 1rem; color: #38bdf8; display: flex; align-items: center; gap: 8px; }
      .kc-m-close {
        background: rgba(148,163,184,.15); border: none;
        width: 32px; height: 32px; border-radius: 50%;
        cursor: pointer; display: flex; align-items: center; justify-content: center;
      }
      .kc-m-greet { font-size: .9rem; color: #cbd5e1; margin: 0 0 12px; }
      .kc-m-tg {
        display: flex; align-items: center; justify-content: center; gap: 10px;
        padding: 13px; border-radius: 12px;
        background: linear-gradient(135deg, #0088cc, #00a2e8);
        color: #fff; text-decoration: none; font-weight: 700; font-size: 1rem;
        box-shadow: 0 6px 20px rgba(0,136,204,.4);
      }
      .kc-m-handle { text-align: center; font-size: .82rem; color: #7dd3fc; font-weight: 600; margin: 8px 0 12px; }
      .kc-m-title { font-size: .78rem; text-transform: uppercase; letter-spacing: .6px; color: #94a3b8; margin: 10px 0 6px; font-weight: 700; }
      .kc-m-item {
        background: #0f172a; border-radius: 10px; margin-bottom: 6px;
        border: 1px solid #334155; padding: 10px 12px;
        font-size: .85rem; color: #cbd5e1; line-height: 1.5;
      }
      .kc-m-item strong { color: #f472b6; }
    `;
    document.head.appendChild(st);
  }

  // ─────────────────────────────────────────
  // 2. LOADER
  // ─────────────────────────────────────────
  function showLoader() {
    if (document.getElementById("kc-loader")) return;

    var loader = document.createElement("div");
    loader.id = "kc-loader";
    loader.innerHTML = `
      <div class="kc-term">
        <div class="kc-term-bar">
          <span class="kc-dot r"></span><span class="kc-dot y"></span><span class="kc-dot g"></span>
          <span class="kc-term-title">kenzo.js — KENZO CODE Terminal</span>
        </div>
        <div class="kc-term-body">
          <div class="kc-line" style="animation-delay:.08s"><span class="kc-ln">1</span><span class="kc-cm">// Khởi động KENZO CODE...</span></div>
          <div class="kc-line" style="animation-delay:.26s"><span class="kc-ln">2</span><span class="kc-kw">const</span> <span class="kc-var">site</span> = <span class="kc-str">"KENZO CODE"</span>;</div>
          <div class="kc-line" style="animation-delay:.44s"><span class="kc-ln">3</span><span class="kc-kw">await</span> <span class="kc-fn">loadModules</span>([<span class="kc-str">"Python"</span>, <span class="kc-str">"HTML"</span>, <span class="kc-str">"CSS"</span>, <span class="kc-str">"JS"</span>, <span class="kc-str">"Java"</span>]);</div>
          <div class="kc-line" style="animation-delay:.62s"><span class="kc-ln">4</span><span class="kc-fn">console</span>.<span class="kc-fn">log</span>(<span class="kc-str">"✨ Sẵn sàng khám phá!"</span>);<span class="kc-cursor"></span></div>
        </div>
        <div class="kc-progress-wrap">
          <div class="kc-progress-top"><span id="kc-load-status">Đang khởi tạo...</span><b id="kc-load-pct">0%</b></div>
          <div class="kc-progress-track"><div class="kc-progress-fill" id="kc-progress-fill"></div></div>
          <div class="kc-skip">Chạm để bỏ qua</div>
        </div>
      </div>
    `;
    document.body.appendChild(loader);

    // Ký tự code trôi nền
    var symbols = ["{ }", "</>", "=>", ";", "( )", "[ ]", "const", "def", "class", "#", "&&", "||", "=="];
    for (var i = 0; i < 12; i++) {
      var s = document.createElement("span");
      s.className = "kc-floating-code";
      s.textContent = symbols[i % symbols.length];
      s.style.left = (5 + Math.random() * 88) + "%";
      s.style.top = (15 + Math.random() * 75) + "%";
      s.style.fontSize = (11 + Math.random() * 9) + "px";
      s.style.animationDuration = (4 + Math.random() * 4) + "s";
      s.style.animationDelay = (Math.random() * 2.5) + "s";
      loader.appendChild(s);
    }

    var fill = document.getElementById("kc-progress-fill");
    var pctEl = document.getElementById("kc-load-pct");
    var statusEl = document.getElementById("kc-load-status");
    var pct = 0;

    var statuses = [
      [0, "Đang khởi tạo môi trường..."],
      [25, "Đang nạp Python, HTML, CSS..."],
      [50, "Đang kết nối JavaScript & Java..."],
      [75, "Đang tối ưu giao diện..."],
      [92, "Sắp xong rồi..."]
    ];

    var timer = setInterval(function () {
      pct += Math.random() * 10 + 5;
      if (pct >= 100) {
        pct = 100;
        clearInterval(timer);
        setTimeout(hideLoader, 180);
      }
      if (fill) fill.style.width = pct + "%";
      if (pctEl) pctEl.textContent = Math.floor(pct) + "%";
      if (statusEl) {
        var msg = statuses[0][1];
        for (var k = 0; k < statuses.length; k++) {
          if (pct >= statuses[k][0]) msg = statuses[k][1];
        }
        statusEl.textContent = msg;
      }
    }, 120);

    var hidden = false;
    function hideLoader() {
      if (hidden) return;
      hidden = true;
      clearInterval(timer);
      loader.classList.add("kc-hide");
      setTimeout(function () {
        if (loader.parentNode) loader.parentNode.removeChild(loader);
      }, 480);
    }

    loader.addEventListener("click", hideLoader);
    setTimeout(hideLoader, 2600);
  }

  // ─────────────────────────────────────────
  // 3. NÚT HỖ TRỢ + MODAL
  // ─────────────────────────────────────────
  function createSupportUI() {
    if (document.getElementById("kc-support-btn")) return;

    var modal = document.createElement("div");
    modal.id = "kc-support-modal";
    modal.innerHTML = `
      <div class="kc-m-head">
        <h3>${SVG_CHAT} Hỗ trợ KENZO CODE</h3>
        <button class="kc-m-close" aria-label="Đóng">${SVG_CLOSE}</button>
      </div>
      <p class="kc-m-greet">Bạn gặp sự cố gì? Nhắn Telegram <strong>@DTN_207</strong>, mình hỗ trợ ngay!</p>
      <a class="kc-m-tg" href="${TG_URL}" target="_blank" rel="noopener">${SVG_TG} Nhắn Telegram</a>
      <div class="kc-m-handle">@DTN_207</div>
      <div class="kc-m-title">Xử lý nhanh</div>
      <div class="kc-m-item"><strong>Không hiện màu?</strong> Kiểm tra <code>style.css</code> cùng thư mục và có nội dung.</div>
      <div class="kc-m-item"><strong>Bấm thẻ không chuyển trang?</strong> Kiểm tra tên file HTML viết đúng chữ thường.</div>
      <div class="kc-m-item"><strong>Phân tích URL chậm?</strong> Proxy mất 3–5 giây, thử lại hoặc nhập <code>github.com</code>.</div>
    `;
    document.body.appendChild(modal);

    var btn = document.createElement("button");
    btn.id = "kc-support-btn";
    btn.type = "button";
    btn.title = "Hỗ trợ Telegram @DTN_207";
    btn.innerHTML = SVG_CHAT;
    document.body.appendChild(btn);

    function closeModal() {
      modal.classList.remove("open");
      btn.innerHTML = SVG_CHAT;
    }

    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var isOpen = modal.classList.toggle("open");
      btn.innerHTML = isOpen ? SVG_CLOSE : SVG_CHAT;
    });

    modal.querySelector(".kc-m-close").addEventListener("click", function (e) {
      e.stopPropagation();
      closeModal();
    });

    modal.addEventListener("click", function (e) { e.stopPropagation(); });

    document.addEventListener("click", function (e) {
      if (!modal.classList.contains("open")) return;
      if (modal.contains(e.target) || btn.contains(e.target)) return;
      closeModal();
    });
  }

  // ─────────────────────────────────────────
  // 4. MENU XEM LỖI + ICON
  // ─────────────────────────────────────────
  function addCheckerLink() {
    var nav = document.querySelector(".navbar nav");
    if (!nav || nav.querySelector('a[href="checker.html"]')) return;
    var a = document.createElement("a");
    a.href = "checker.html";
    a.textContent = "Xem lỗi";
    var hl = nav.querySelector(".btn-highlight");
    if (hl) nav.insertBefore(a, hl);
    else nav.appendChild(a);
  }

  function upgradeIcons() {
    var ICONS = {
      kenzo: '<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" style="width:28px;height:28px"><rect x="3" y="3" width="42" height="42" rx="13" fill="#38bdf8" fill-opacity=".18" stroke="#38bdf8" stroke-width="2.5"/><path d="M18 16L10 24L18 32" stroke="#38bdf8" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 16L38 24L30 32" stroke="#f472b6" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M26 14L22 34" stroke="#e2e8f0" stroke-width="3" stroke-linecap="round"/></svg>',
      analyzer: '<svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" style="width:15px;height:15px"><circle cx="14" cy="14" r="9" stroke="#7dd3fc" stroke-width="2.4"/><path d="M21 21L28 28" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/></svg>',
      checker: '<svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" style="width:15px;height:15px"><path d="M8 5H19L24 10V25C24 26.1 23.1 27 22 27H8C6.9 27 6 26.1 6 25V7C6 5.9 6.9 5 8 5Z" stroke="#e2e8f0" stroke-width="2.2"/><path d="M19 5V10H24" stroke="#38bdf8" stroke-width="2.2"/><circle cx="21" cy="21" r="5" fill="#0f172a" stroke="#f472b6" stroke-width="2"/><path d="M19 21L20.6 22.6L23.4 19.6" stroke="#34d399" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      upload: '<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" style="width:52px;height:52px"><path d="M24 32V16M24 16L17 23M24 16L31 23" stroke="#38bdf8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 30C7.8 30 6 28.2 6 26C6 23.8 7.8 22 10 22C10.4 15.4 15.8 10 22.5 10C28.2 10 33 13.8 34.4 19C37.9 19.3 40.6 22.2 40.6 25.8C40.6 29.5 37.6 32 34 32H30" stroke="#e2e8f0" stroke-width="2.8" stroke-linecap="round"/><path d="M18 38H30" stroke="#f472b6" stroke-width="2.6" stroke-linecap="round"/></svg>'
    };

    var logo = document.querySelector(".navbar .logo");
    if (logo && !logo.dataset.kcUp) {
      logo.innerHTML = ICONS.kenzo + '<span style="color:#38bdf8">KENZO</span> <span style="background:linear-gradient(90deg,#f472b6,#a855f7);-webkit-background-clip:text;background-clip:text;color:transparent">CODE</span>';
      logo.style.display = "inline-flex";
      logo.style.alignItems = "center";
      logo.style.gap = "6px";
      logo.dataset.kcUp = "1";
    }

    var nav = document.querySelector(".navbar nav");
    if (nav) {
      var al = nav.querySelector('a[href="analyzer.html"]');
      if (al && !al.dataset.kcUp) {
        al.innerHTML = ICONS.analyzer + " Phân tích URL";
        al.style.display = "inline-flex";
        al.style.alignItems = "center";
        al.style.gap = "5px";
        al.dataset.kcUp = "1";
      }
      var cl = nav.querySelector('a[href="checker.html"]');
      if (cl && !cl.dataset.kcUp) {
        cl.innerHTML = ICONS.checker + " Xem lỗi";
        cl.style.display = "inline-flex";
        cl.style.alignItems = "center";
        cl.style.gap = "5px";
        cl.dataset.kcUp = "1";
      }
    }

    var upIcon = document.querySelector(".upload-zone .up-icon");
    if (upIcon && !upIcon.dataset.kcUp) {
      upIcon.innerHTML = ICONS.upload;
      upIcon.dataset.kcUp = "1";
    }
  }

  // ─────────────────────────────────────────
  // 5. KHỞI CHẠY
  // ─────────────────────────────────────────
  function init() {
    injectCSS();
    showLoader();
    createSupportUI();
    addCheckerLink();
    upgradeIcons();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();