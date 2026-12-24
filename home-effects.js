// ============================================================
//  KENZO CODE — HIỆU ỨNG CODE CHO TRANG CHỦ (V1)
// ============================================================
(function () {
  if (window.__KC_HOME_FX__) return;
  window.__KC_HOME_FX__ = true;

  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // ---------- CSS ----------
  function injectCSS() {
    if (document.getElementById("kc-home-fx-css")) return;
    var st = document.createElement("style");
    st.id = "kc-home-fx-css";
    st.textContent = [
      // Matrix canvas
      "#kc-matrix { position: fixed; inset: 0; width: 100%; height: 100%; z-index: -1; opacity: 0.2; pointer-events: none; }",

      // Typing
      ".kc-type-wrap { display: inline-block; color: transparent !important; -webkit-text-fill-color: transparent !important; clip-path: inset(0 100% 0 0); animation: kcTypeReveal 2s steps(45) 0.4s forwards; }",
      "@keyframes kcTypeReveal { to { clip-path: inset(0 0 0 0); } }",
      ".kc-type-cur { display: inline-block; font-style: normal; color: #38bdf8 !important; -webkit-text-fill-color: #38bdf8 !important; margin-left: 2px; animation: kcCursorBlink 0.8s steps(1) infinite; }",
      "@keyframes kcCursorBlink { 50% { opacity: 0; } }",

      // Hero terminal
      ".kc-hero-terminal { max-width: 520px; margin: 28px auto 0; background: rgba(15,23,42,.88); border: 1px solid rgba(56,189,248,.35); border-radius: 14px; overflow: hidden; box-shadow: 0 20px 50px rgba(0,0,0,.55), 0 0 30px rgba(56,189,248,.18); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); text-align: left; animation: kcTermIn .55s ease both; }",
      "@keyframes kcTermIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }",
      ".kc-term-bar { display: flex; align-items: center; gap: 7px; padding: 10px 13px; background: rgba(30,41,59,.95); border-bottom: 1px solid rgba(148,163,184,.16); }",
      ".kc-term-dot { width: 10px; height: 10px; border-radius: 50%; }",
      ".kc-term-dot.r { background: #ff5f57; }",
      ".kc-term-dot.y { background: #febc2e; }",
      ".kc-term-dot.g { background: #28c840; }",
      ".kc-term-name { margin-left: 6px; font-size: 11.5px; color: #94a3b8; font-family: 'Segoe UI', system-ui, sans-serif; }",
      ".kc-term-body { padding: 15px 17px; font-family: 'Consolas', 'Courier New', monospace; font-size: 12.5px; line-height: 1.9; color: #cbd5e1; min-height: 130px; }",
      ".kc-term-line { opacity: 0; animation: kcTermLineIn .4s ease forwards; }",
      "@keyframes kcTermLineIn { from { opacity: 0; transform: translateX(-8px); } to { opacity: 1; transform: translateX(0); } }",
      ".kc-term-body .kc-kw { color: #f472b6; }",
      ".kc-term-body .kc-fn { color: #38bdf8; }",
      ".kc-term-body .kc-str { color: #86efac; }",
      ".kc-term-body .kc-cm { color: #64748b; font-style: italic; }",
      ".kc-term-body .kc-var { color: #e2e8f0; }",

      // Floating symbols
      "#kc-float-container { position: fixed; inset: 0; z-index: -1; pointer-events: none; overflow: hidden; }",
      ".kc-float-sym { position: absolute; font-family: 'Consolas', 'Courier New', monospace; font-weight: 700; color: rgba(56,189,248,.22); animation: kcFloatSym linear infinite; will-change: transform, opacity; }",
      "@keyframes kcFloatSym { 0% { transform: translateY(0) rotate(0deg); opacity: 0; } 10% { opacity: 1; } 90% { opacity: 1; } 100% { transform: translateY(-110vh) rotate(360deg); opacity: 0; } }"
    ].join("\n");
    document.head.appendChild(st);
  }

  // ---------- Matrix rain ----------
  function initMatrix() {
    if (document.getElementById("kc-matrix")) return;
    var canvas = document.createElement("canvas");
    canvas.id = "kc-matrix";
    document.body.appendChild(canvas);

    var ctx = canvas.getContext("2d");
    var chars = "01{}<>/;=constletfunctionclassdefifelse()[]";
    var w, h, cols, drops, fontSize = 14;
    var paused = false;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      cols = Math.floor(w / fontSize);
      drops = [];
      for (var i = 0; i < cols; i++) drops.push(Math.random() * h);
    }
    resize();
    window.addEventListener("resize", resize);

    document.addEventListener("visibilitychange", function () { paused = document.hidden; });

    function draw() {
      if (paused) return;
      ctx.fillStyle = "rgba(7,11,20,0.08)";
      ctx.fillRect(0, 0, w, h);
      ctx.font = "bold " + fontSize + "px monospace";

      for (var i = 0; i < drops.length; i++) {
        var ch = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillStyle = Math.random() > 0.92 ? "#f472b6" : "#38bdf8";
        ctx.fillText(ch, i * fontSize, drops[i]);
        if (drops[i] > h && Math.random() > 0.97) drops[i] = 0;
        drops[i] += fontSize;
      }
    }
    setInterval(draw, 60);
  }

  // ---------- Typing effect ----------
  function initTyping() {
    var h1 = document.querySelector(".hero h1");
    if (!h1 || h1.dataset.kcTyped) return;
    h1.dataset.kcTyped = "1";

    var wrapper = document.createElement("span");
    wrapper.className = "kc-type-wrap";
    while (h1.firstChild) wrapper.appendChild(h1.firstChild);

    var cursor = document.createElement("i");
    cursor.className = "kc-type-cur";
    cursor.textContent = "|";

    h1.innerHTML = "";
    h1.appendChild(wrapper);
    h1.appendChild(cursor);

    setTimeout(function () {
      if (cursor.parentNode) cursor.parentNode.removeChild(cursor);
    }, 4500);
  }

  // ---------- Hero terminal ----------
  function initTerminalBox() {
    var hero = document.querySelector(".hero");
    if (!hero || hero.querySelector(".kc-hero-terminal")) return;

    var term = document.createElement("div");
    term.className = "kc-hero-terminal";
    term.innerHTML =
      '<div class="kc-term-bar">' +
        '<span class="kc-term-dot r"></span>' +
        '<span class="kc-term-dot y"></span>' +
        '<span class="kc-term-dot g"></span>' +
        '<span class="kc-term-name">hello.js</span>' +
      '</div>' +
      '<div class="kc-term-body" id="kc-term-body"></div>';
    hero.appendChild(term);

    var lines = [
      '<span class="kc-kw">const</span> <span class="kc-var">hoc</span> = <span class="kc-fn">new</span> <span class="kc-fn">Dev</span>(<span class="kc-str">"bạn"</span>);',
      '<span class="kc-var">hoc</span>.<span class="kc-fn">hoc</span>([<span class="kc-str">"Python"</span>, <span class="kc-str">"HTML"</span>, <span class="kc-str">"CSS"</span>, <span class="kc-str">"JS"</span>, <span class="kc-str">"Java"</span>]);',
      '<span class="kc-var">hoc</span>.<span class="kc-fn">toa</span>(<span class="kc-str">"Website đẹp!"</span>);',
      '<span class="kc-cm">// => Bạn đã sẵn sàng! 🚀</span>'
    ];

    var body = term.querySelector("#kc-term-body");
    lines.forEach(function (html, idx) {
      setTimeout(function () {
        var div = document.createElement("div");
        div.className = "kc-term-line";
        div.innerHTML = html;
        body.appendChild(div);
      }, 500 + idx * 650);
    });
  }

  // ---------- Floating symbols ----------
  function initFloatingSymbols() {
    if (document.getElementById("kc-float-container")) return;
    var cont = document.createElement("div");
    cont.id = "kc-float-container";
    document.body.appendChild(cont);

    var syms = ["{ }", "</>", "=>", "const", "def", "function", ";", "if ( )", "return", "&&", "||", "===", "#", "[ ]", "( )", "!=", "++", "--", "class", "await", "import", "null", "true", "false"];
    for (var i = 0; i < 18; i++) {
      var s = document.createElement("span");
      s.className = "kc-float-sym";
      s.textContent = syms[i % syms.length];
      s.style.left = (Math.random() * 92) + "%";
      s.style.bottom = "-40px";
      s.style.fontSize = (12 + Math.random() * 10) + "px";
      s.style.animationDuration = (10 + Math.random() * 10) + "s";
      s.style.animationDelay = (-Math.random() * 12) + "s";
      cont.appendChild(s);
    }
  }

  // ---------- Card glow follow mouse ----------
  function initCardGlow() {
    var cards = document.querySelectorAll(".card");
    cards.forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        var rect = card.getBoundingClientRect();
        var x = ((e.clientX - rect.left) / rect.width) * 100;
        var y = ((e.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty("--x", x + "%");
        card.style.setProperty("--y", y + "%");
      });
    });
  }

  // ---------- Boot ----------
  function startEffects() {
    try { initMatrix(); } catch (e) {}
    try { initTyping(); } catch (e) {}
    try { initTerminalBox(); } catch (e) {}
    try { initFloatingSymbols(); } catch (e) {}
    try { initCardGlow(); } catch (e) {}
  }

  var attempts = 0;
  function boot() {
    attempts++;
    if (document.getElementById("kc-loader") && attempts < 60) {
      setTimeout(boot, 150);
      return;
    }
    startEffects();
  }

  function start() {
    injectCSS();
    setTimeout(boot, 200);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();