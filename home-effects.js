// ============================================================
//  KENZO CODE — HIỆU ỨNG CODE NỀN CHO TRANG CHỦ (V2)
// ============================================================
(function () {
  if (window.__KC_HOME_FX_V2__) return;
  window.__KC_HOME_FX_V2__ = true;

  function injectCSS() {
    if (document.getElementById("kc-home-fx-v2-css")) return;
    var st = document.createElement("style");
    st.id = "kc-home-fx-v2-css";
    st.textContent = [
      "#kc-matrix{position:fixed;inset:0;width:100%;height:100%;z-index:0;opacity:.28;pointer-events:none;}",
      "#kc-float-container{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden;}",
      ".navbar,.container,footer{position:relative;z-index:2;}",
      ".kc-float-sym{position:absolute;font-family:'Consolas','Courier New',monospace;font-weight:700;color:rgba(56,189,248,.35);text-shadow:0 0 10px rgba(56,189,248,.35);animation:kcFloatSym linear infinite;will-change:transform,opacity;}",
      "@keyframes kcFloatSym{0%{transform:translateY(0) rotate(0deg);opacity:0}10%{opacity:1}90%{opacity:1}100%{transform:translateY(-115vh) rotate(360deg);opacity:0}}",
      ".hero h1.kc-type-anim{clip-path:inset(0 100% 0 0);animation:kcTypeReveal 1.6s steps(42) .25s forwards;}",
      "@keyframes kcTypeReveal{to{clip-path:inset(0 0 0 0)}}",
      ".kc-type-cur{display:inline-block;font-style:normal;color:#38bdf8!important;-webkit-text-fill-color:#38bdf8!important;margin-left:2px;animation:kcCursorBlink .8s steps(1) infinite;}",
      "@keyframes kcCursorBlink{50%{opacity:0}}",
      ".kc-hero-terminal{max-width:520px;margin:26px auto 0;background:rgba(15,23,42,.9);border:1px solid rgba(56,189,248,.4);border-radius:14px;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,.55),0 0 30px rgba(56,189,248,.2);text-align:left;animation:kcTermIn .5s ease both;}",
      "@keyframes kcTermIn{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}",
      ".kc-term-bar{display:flex;align-items:center;gap:7px;padding:10px 13px;background:rgba(30,41,59,.95);border-bottom:1px solid rgba(148,163,184,.16);}",
      ".kc-term-dot{width:10px;height:10px;border-radius:50%;}",
      ".kc-term-dot.r{background:#ff5f57;} .kc-term-dot.y{background:#febc2e;} .kc-term-dot.g{background:#28c840;}",
      ".kc-term-name{margin-left:6px;font-size:11.5px;color:#94a3b8;font-family:'Segoe UI',system-ui,sans-serif;}",
      ".kc-term-body{padding:15px 17px;font-family:'Consolas','Courier New',monospace;font-size:12.5px;line-height:1.9;color:#cbd5e1;min-height:128px;}",
      ".kc-term-line{opacity:0;animation:kcTermLineIn .35s ease forwards;}",
      "@keyframes kcTermLineIn{from{opacity:0;transform:translateX(-8px)}to{opacity:1;transform:translateX(0)}}",
      ".kc-term-body .kc-kw{color:#f472b6;} .kc-term-body .kc-fn{color:#38bdf8;} .kc-term-body .kc-str{color:#86efac;} .kc-term-body .kc-cm{color:#64748b;font-style:italic;} .kc-term-body .kc-var{color:#e2e8f0;}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function initMatrix() {
    if (document.getElementById("kc-matrix")) return;
    var canvas = document.createElement("canvas");
    canvas.id = "kc-matrix";
    document.body.appendChild(canvas);
    var ctx = canvas.getContext("2d");
    var chars = "01{}[]()<>/;=+-*constletfunctionclassdefifelsereturnawait";
    var w = 0, h = 0, cols = 0, drops = [], fontSize = 14, paused = false;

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

    setInterval(function () {
      if (paused) return;
      ctx.fillStyle = "rgba(7,11,20,0.14)";
      ctx.fillRect(0, 0, w, h);
      ctx.font = "bold " + fontSize + "px monospace";
      for (var i = 0; i < drops.length; i++) {
        var ch = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillStyle = Math.random() > 0.92 ? "#f472b6" : "#38bdf8";
        ctx.fillText(ch, i * fontSize, drops[i]);
        if (drops[i] > h && Math.random() > 0.97) drops[i] = 0;
        drops[i] += fontSize;
      }
    }, 60);
  }

  function initTyping() {
    var h1 = document.querySelector(".hero h1");
    if (!h1 || h1.dataset.kcTyped) return;
    h1.dataset.kcTyped = "1";
    h1.classList.add("kc-type-anim");
    var cursor = document.createElement("i");
    cursor.className = "kc-type-cur";
    cursor.textContent = "|";
    h1.appendChild(cursor);
    setTimeout(function () { if (cursor.parentNode) cursor.parentNode.removeChild(cursor); }, 3600);
  }

  function initTerminalBox() {
    var hero = document.querySelector(".hero");
    if (!hero || hero.querySelector(".kc-hero-terminal")) return;
    var term = document.createElement("div");
    term.className = "kc-hero-terminal";
    term.innerHTML =
      '<div class="kc-term-bar">' +
        '<span class="kc-term-dot r"></span><span class="kc-term-dot y"></span><span class="kc-term-dot g"></span>' +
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
      }, 450 + idx * 600);
    });
  }

  function initFloatingSymbols() {
    if (document.getElementById("kc-float-container")) return;
    var cont = document.createElement("div");
    cont.id = "kc-float-container";
    document.body.appendChild(cont);
    var syms = ["{ }", "</>", "=>", "const", "def", "function", ";", "if ( )", "return", "&&", "||", "===", "#", "[ ]", "( )", "!=", "class", "await", "import", "null", "true", "false"];
    for (var i = 0; i < 18; i++) {
      var s = document.createElement("span");
      s.className = "kc-float-sym";
      s.textContent = syms[i % syms.length];
      s.style.left = (Math.random() * 90) + "%";
      s.style.bottom = "-40px";
      s.style.fontSize = (12 + Math.random() * 10) + "px";
      s.style.animationDuration = (9 + Math.random() * 9) + "s";
      s.style.animationDelay = (-Math.random() * 10) + "s";
      cont.appendChild(s);
    }
  }

  function initCardGlow() {
    document.querySelectorAll(".card").forEach(function (card) {
      function move(e) {
        var rect = card.getBoundingClientRect();
        var clientX = e.touches ? e.touches[0].clientX : e.clientX;
        var clientY = e.touches ? e.touches[0].clientY : e.clientY;
        var x = ((clientX - rect.left) / rect.width) * 100;
        var y = ((clientY - rect.top) / rect.height) * 100;
        card.style.setProperty("--x", x + "%");
        card.style.setProperty("--y", y + "%");
      }
      card.addEventListener("mousemove", move);
      card.addEventListener("touchmove", move, { passive: true });
    });
  }

  function startEffects() {
    if (!document.querySelector(".hero")) return;
    try { initMatrix(); } catch (e) {}
    try { initTyping(); } catch (e) {}
    try { initTerminalBox(); } catch (e) {}
    try { initFloatingSymbols(); } catch (e) {}
    try { initCardGlow(); } catch (e) {}
  }

  function waitForLoaderThenStart() {
    var loader = document.getElementById("kc-loader");
    if (loader && !loader.classList.contains("kc-hide") && loader.parentNode) {
      setTimeout(waitForLoaderThenStart, 150);
      return;
    }
    setTimeout(startEffects, 150);
  }

  function start() {
    injectCSS();
    setTimeout(waitForLoaderThenStart, 350);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();