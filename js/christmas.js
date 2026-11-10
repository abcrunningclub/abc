/* Festive / Christmas theme — experiment. Toggle remembers the choice. */
(function () {
  var KEY = "abc-festive";
  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var enabled = true;
  try { enabled = localStorage.getItem(KEY) !== "off"; } catch (e) {}

  var header = document.querySelector(".site-header");
  var heroContainer = document.querySelector(".hero .container");
  var footerContainer = document.querySelector(".site-footer .container");

  var lights = null;
  var greeting = null;
  var footerNote = null;
  var canvas = null;
  var ctx = null;
  var flakes = [];
  var rafId = 0;

  /* Lights ------------------------------------------------------------------ */
  function buildLights() {
    if (!lights) {
      lights = document.createElement("div");
      lights.className = "xmas-lights";
      lights.setAttribute("aria-hidden", "true");
      header.appendChild(lights);
    }
    var count = Math.max(8, Math.round(header.clientWidth / 44));
    lights.innerHTML = "";
    for (var i = 0; i < count; i++) {
      var bulb = document.createElement("span");
      bulb.className = "xmas-bulb";
      bulb.style.setProperty("--stem", 5 + Math.round(7 * Math.abs(Math.sin(i * Math.PI / 4))) + "px");
      bulb.style.animationDelay = (-Math.random() * 2.4).toFixed(2) + "s";
      lights.appendChild(bulb);
    }
  }

  /* Snow -------------------------------------------------------------------- */
  function resizeCanvas() {
    var dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var target = Math.min(90, Math.round(window.innerWidth / 14));
    while (flakes.length < target) flakes.push(newFlake(true));
    flakes.length = target;
  }

  function newFlake(anywhere) {
    return {
      x: Math.random() * window.innerWidth,
      y: anywhere ? Math.random() * window.innerHeight : -8,
      r: 1 + Math.random() * 2.2,
      vy: 0.35 + Math.random() * 0.9,
      sway: Math.random() * Math.PI * 2,
      alpha: 0.35 + Math.random() * 0.55
    };
  }

  function tick() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.sway += 0.012;
      f.y += f.vy;
      f.x += Math.sin(f.sway) * 0.35;
      if (f.y > window.innerHeight + 8) flakes[i] = f = newFlake(false);
      ctx.beginPath();
      ctx.fillStyle = "rgba(255,255,255," + f.alpha + ")";
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    rafId = requestAnimationFrame(tick);
  }

  function startSnow() {
    if (reduceMotion || canvas) return;
    canvas = document.createElement("canvas");
    canvas.className = "xmas-snow";
    canvas.setAttribute("aria-hidden", "true");
    ctx = canvas.getContext("2d");
    document.body.appendChild(canvas);
    resizeCanvas();
    rafId = requestAnimationFrame(tick);
  }

  function stopSnow() {
    cancelAnimationFrame(rafId);
    if (canvas) canvas.remove();
    canvas = ctx = null;
    flakes = [];
  }

  /* Text bits --------------------------------------------------------------- */
  function addText() {
    if (heroContainer && !greeting) {
      greeting = document.createElement("span");
      greeting.className = "xmas-greeting";
      greeting.innerHTML = "Merry Christmas<span>&#10052;</span>Happy New Year";
      heroContainer.insertBefore(greeting, heroContainer.querySelector("h1"));
    }
    if (footerContainer && !footerNote) {
      footerNote = document.createElement("p");
      footerNote.className = "xmas-footer-note";
      footerNote.textContent = "Happy holidays from ABC 🎄";
      footerContainer.insertBefore(footerNote, footerContainer.querySelector("p"));
    }
  }

  function removeText() {
    if (greeting) greeting.remove();
    if (footerNote) footerNote.remove();
    greeting = footerNote = null;
  }

  /* Switch ------------------------------------------------------------------ */
  var toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "xmas-toggle";
  document.body.appendChild(toggle);

  function apply(on) {
    root.classList.toggle("xmas", on);
    toggle.textContent = on ? "❄ Festive: On" : "❄ Festive: Off";
    toggle.setAttribute("aria-pressed", on ? "true" : "false");
    if (on) {
      buildLights();
      addText();
      startSnow();
    } else {
      if (lights) { lights.remove(); lights = null; }
      removeText();
      stopSnow();
    }
  }

  toggle.addEventListener("click", function () {
    enabled = !enabled;
    try { localStorage.setItem(KEY, enabled ? "on" : "off"); } catch (e) {}
    apply(enabled);
  });

  var resizeTimer = 0;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      if (!enabled) return;
      buildLights();
      if (canvas) resizeCanvas();
    }, 150);
  });

  document.addEventListener("visibilitychange", function () {
    if (!canvas) return;
    if (document.hidden) cancelAnimationFrame(rafId);
    else rafId = requestAnimationFrame(tick);
  });

  apply(enabled);
})();
