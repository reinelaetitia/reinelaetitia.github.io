(function () {
  "use strict";

  var root = document.documentElement;

  /* ---------- Thème clair / sombre ---------- */
  var themeBtn = document.getElementById("theme");
  function syncThemeLabel() {
    themeBtn.textContent = root.dataset.theme === "dark" ? "Clair" : "Sombre";
  }
  themeBtn.addEventListener("click", function () {
    var next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch (e) {}
    syncThemeLabel();
  });
  syncThemeLabel();

  /* ---------- Menu : rubrique active pendant le défilement ---------- */
  var links = document.querySelectorAll(".top nav a");
  var map = {};
  links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });

  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && map[en.target.id]) {
          links.forEach(function (a) { a.removeAttribute("aria-current"); });
          map[en.target.id].setAttribute("aria-current", "true");
          map[en.target.id].scrollIntoView({ block: "nearest", inline: "center" });
        }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    Object.keys(map).forEach(function (id) {
      var sec = document.getElementById(id);
      if (sec) spy.observe(sec);
    });
  }

  /* ---------- Filtre des projets ---------- */
  var chips = document.querySelectorAll(".chip");
  var projs = document.querySelectorAll(".proj");
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      var f = chip.dataset.filter;
      chips.forEach(function (c) { c.setAttribute("aria-pressed", c === chip ? "true" : "false"); });
      projs.forEach(function (p) { p.hidden = !(f === "all" || p.dataset.cat === f); });
    });
  });

  /* ---------- Copier l'adresse email ---------- */
  var copyBtn = document.getElementById("copy");
  var copied = document.getElementById("copied");
  var mail = document.getElementById("mail");
  copyBtn.addEventListener("click", function () {
    var text = mail.textContent.trim();
    function done() {
      copied.textContent = "Adresse copiée";
      setTimeout(function () { copied.textContent = ""; }, 2000);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { copied.textContent = "Copie impossible"; });
    } else {
      copied.textContent = "Copie impossible";
    }
  });

  /* ---------- Année du pied de page ---------- */
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  /* ---------- Réseau cristallin animé ---------- */
  var canvas = document.getElementById("lattice");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  var S = 34;
  var w = 0, h = 0, cols = 0, rows = 0;
  var mx = -999, my = -999;
  var visible = true;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function resize() {
    var dpr = window.devicePixelRatio || 1;
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(w / S) + 2;
    rows = Math.ceil(h / S) + 2;
  }

  function frame(t) {
    var cs = getComputedStyle(root);
    var bond = cs.getPropertyValue("--bond").trim();
    var atom = cs.getPropertyValue("--atom").trim();
    var time = reduce ? 0 : t / 1000;
    var pos = [];

    for (var j = 0; j < rows; j++) {
      for (var i = 0; i < cols; i++) {
        var x0 = i * S - S / 2, y0 = j * S - S / 2;
        var d = 5 * Math.sin(x0 * 0.02 + y0 * 0.012 - time * 1.4);
        var x = x0 + d, y = y0 + d * 0.6;
        var dx = x0 - mx, dy = y0 - my;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120 && dist > 0.1) {
          var k = Math.pow(1 - dist / 120, 2) * 16;
          x += (dx / dist) * k; y += (dy / dist) * k;
        }
        pos.push([x, y]);
      }
    }

    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = bond; ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (var jj = 0; jj < rows; jj++) {
      for (var ii = 0; ii < cols; ii++) {
        var p = pos[jj * cols + ii];
        if (ii < cols - 1) { var r = pos[jj * cols + ii + 1]; ctx.moveTo(p[0], p[1]); ctx.lineTo(r[0], r[1]); }
        if (jj < rows - 1) { var b = pos[(jj + 1) * cols + ii]; ctx.moveTo(p[0], p[1]); ctx.lineTo(b[0], b[1]); }
      }
    }
    ctx.stroke();

    ctx.fillStyle = atom;
    for (var n = 0; n < pos.length; n++) {
      ctx.beginPath(); ctx.arc(pos[n][0], pos[n][1], 3.2, 0, 6.2832); ctx.fill();
    }
  }

  function loop(t) {
    if (visible && !document.hidden) frame(t);
    if (!reduce) requestAnimationFrame(loop);
  }

  canvas.addEventListener("pointermove", function (e) {
    var r = canvas.getBoundingClientRect();
    mx = e.clientX - r.left; my = e.clientY - r.top;
    if (reduce) frame(0);
  });
  canvas.addEventListener("pointerleave", function () { mx = my = -999; if (reduce) frame(0); });
  window.addEventListener("resize", function () { resize(); if (reduce) frame(0); });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(canvas);
  }

  resize();
  if (reduce) frame(0); else requestAnimationFrame(loop);
})();
