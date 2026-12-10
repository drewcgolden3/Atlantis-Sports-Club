/* Holiday gift page: the two presents, the snow, and which side is showing.
   Form submission and the certificate itself live in script.js. */
(function () {
  "use strict";
  var body = document.body;
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var pt = window.ASC_LANG === "pt";
  function $(s, r) { return (r || document).querySelector(s); }
  function $all(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  // The chat bubble stays, but its pop-up greeting would cover the presents.
  try { sessionStorage.setItem("asc_chat_seen", "1"); } catch (e) {}

  /* ---- drawings ---- */
  var BOW =
    '<path fill="#C9983A" d="M112 84 70 128l20-4 8 18 24-52zM128 84l42 44-20-4-8 18-24-52z"/>' +
    '<path fill="#F4D27A" d="M120 84C104 40 58 22 44 42c-14 22 30 48 76 46zM120 84c16-44 62-62 76-42 14 22-30 48-76 46z"/>' +
    '<path fill="#B8842B" d="M112 80C100 56 70 44 62 52c-7 10 20 26 50 28zM128 80c12-24 42-36 50-28 7 10-20 26-50 28z"/>' +
    '<rect x="106" y="68" width="28" height="28" rx="9" fill="#FFE29A"/>';
  var uid = 0;
  function box(color) {
    var id = "gxp" + (++uid), red = color === "red";
    var c = red ? ["#C42A36", "#A51C28", "#D9434E"] : ["#1C7A4E", "#14613D", "#2E9263"];
    var pat = red
      ? '<circle cx="11" cy="11" r="4" fill="#FFE9D6"/><circle cx="31" cy="31" r="4" fill="#FFE9D6"/>'
      : '<path d="M0 42 42 0M-6 6 6-6M36 48 48 36" stroke="#E9F5EC" stroke-width="6"/>';
    return '<svg viewBox="0 0 240 254" aria-hidden="true"><defs>' +
      '<pattern id="' + id + '" width="42" height="42" patternUnits="userSpaceOnUse">' + pat + "</pattern>" +
      '<radialGradient id="' + id + 'g"><stop offset="0" stop-color="#FFF3C4"/><stop offset=".4" stop-color="#FFDD80" stop-opacity=".75"/><stop offset="1" stop-color="#FFDD80" stop-opacity="0"/></radialGradient></defs>' +
      '<circle class="glow" cx="120" cy="104" r="112" fill="url(#' + id + 'g)"/>' +
      '<rect x="30" y="112" width="180" height="138" rx="7" fill="' + c[0] + '"/>' +
      '<rect x="30" y="112" width="180" height="138" rx="7" fill="url(#' + id + ')" opacity=".5"/>' +
      '<rect x="106" y="112" width="28" height="138" fill="#F4D27A"/><rect x="126" y="112" width="8" height="138" fill="#DDB455"/>' +
      '<rect x="30" y="112" width="180" height="30" fill="#000" opacity=".16"/>' +
      '<g class="lid"><rect x="18" y="90" width="204" height="40" rx="7" fill="' + c[2] + '"/>' +
      '<rect x="18" y="120" width="204" height="10" rx="5" fill="' + c[1] + '"/>' +
      '<rect x="104" y="90" width="32" height="40" fill="#FFE29A"/>' + BOW + "</g></svg>";
  }
  $all("[data-box]").forEach(function (el) { el.innerHTML = box(el.getAttribute("data-box")); });
  $all("[data-bow]").forEach(function (el) { el.innerHTML = '<svg viewBox="36 26 168 120">' + BOW + "</svg>"; });

  var lights = $("[data-lights]");
  if (lights) {
    var cols = ["#E5484D", "#F4D27A", "#3FB37A", "#7DD3FC"];
    var swag = '<svg viewBox="0 0 260 64"><path d="M0 4Q130 64 260 4" fill="none" stroke="#0B3D2C" stroke-width="3"/>';
    for (var i = 0; i < 8; i++) {
      var u = (i + .5) / 8, x = 260 * u, y = 4 * (1 - u) * (1 - u) + 128 * u * (1 - u) + 4 * u * u;
      swag += '<ellipse class="b" cx="' + x + '" cy="' + (y + 10) + '" rx="5.500" ry="8" fill="' + cols[i % 4] + '"/>' +
              '<rect x="' + (x - 3) + '" y="' + (y - 1) + '" width="6" height="5" fill="#0B3D2C"/>';
    }
    lights.innerHTML = new Array(12).join(swag + "</svg>");
  }

  /* ---- snow ---- */
  var cv = $("[data-snow]"), ctx = cv && cv.getContext("2d");
  if (ctx) {
    var W, H, flakes = [];
    var size = function () {
      var d = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      var n = Math.min(150, Math.round(W * H / 8500));
      flakes = [];
      for (var k = 0; k < n; k++) flakes.push({ x: Math.random() * W, y: Math.random() * H, r: .8 + Math.random() * 2.6, p: Math.random() * 6.3 });
      draw(0);
    };
    var draw = function (dt) {
      ctx.clearRect(0, 0, W, H); ctx.fillStyle = "#fff";
      flakes.forEach(function (f) {
        f.y += (14 + f.r * 15) * dt; f.p += dt; f.x += Math.sin(f.p) * 10 * dt;
        if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; }
        ctx.globalAlpha = .35 + f.r / 6;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.29); ctx.fill();
      });
    };
    size(); window.addEventListener("resize", size, { passive: true });
    if (!calm) {
      var last = 0;
      (function tick(now) { draw(last ? Math.min((now - last) / 1000, .05) : 0); last = now; requestAnimationFrame(tick); })(0);
    }
  }

  function confetti(x, y) {
    if (calm || !document.body.animate) return;
    var cols = ["#E5484D", "#F4D27A", "#3FB37A", "#FFFFFF", "#7DD3FC"];
    for (var i = 0; i < 70; i++) (function () {
      var el = document.createElement("i");
      el.className = "gx-confetti"; el.style.background = cols[i % 5];
      body.appendChild(el);
      var a = -Math.PI / 2 + (Math.random() - .5) * 2.4, v = 140 + Math.random() * 360;
      var dx = Math.cos(a) * v, dy = Math.sin(a) * v, spin = Math.random() * 900 - 450;
      var at = function (px, py, r) { return "translate(" + px + "px," + py + "px) rotate(" + r + "deg)"; };
      el.animate([
        { transform: at(x, y, 0), opacity: 1 },
        { transform: at(x + dx, y + dy, spin), opacity: 1, offset: .4, easing: "ease-in" },
        { transform: at(x + dx * 1.3, y + dy + 460, spin * 2), opacity: 0 },
      ], { duration: 1500 + Math.random() * 900, easing: "cubic-bezier(.1,.8,.4,1)" })
        .onfinish = function () { el.remove(); };
    })();
  }

  /* ---- which side is showing ---- */
  var issued = false, claimed = false;
  function show(view, focus) {
    body.setAttribute("data-view", view);
    $all(".gx-pick .gx-box").forEach(function (b) { b.classList.remove("is-open"); });
    window.scrollTo({ top: 0, behavior: "instant" });
    var h = focus && $('[data-for="' + view + '"] h1');
    if (h) h.focus({ preventScroll: true });
  }
  function route(focus) {
    var h = location.hash.slice(1), m = /^(redeem|claim)(?:=(.+))?$/.exec(h);
    if (m) {
      if (m[2]) { try { $("#c-code").value = decodeURIComponent(m[2]); } catch (e) {} }
      show(claimed ? "claimed" : "redeem", focus);
    } else if (h === "give" || h === "create") show(issued ? "cert" : "give", focus);
    else show("door", focus);
  }
  window.addEventListener("hashchange", function () { route(true); });
  route(false);

  $("[data-back]").addEventListener("click", function (e) {
    e.preventDefault();
    history.pushState(null, "", location.pathname + location.search);
    route(true);
  });
  window.addEventListener("popstate", function () { route(true); });

  var opening = false;
  $all("[data-pick]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      if (calm || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      if (opening) return;
      opening = true;
      var b = $(".gx-box", a), r = b.getBoundingClientRect();
      b.classList.add("is-open");
      confetti(r.left + r.width / 2, r.top + r.height * .45);
      setTimeout(function () { opening = false; location.hash = a.getAttribute("href"); }, 800);
    });
  });

  /* ---- gift tag follows the form ---- */
  [["#g-friend", "[data-tag-to]"], ["#g-member", "[data-tag-from]"]].forEach(function (p) {
    var f = $(p[0]), t = $(p[1]);
    if (f && t) f.addEventListener("input", function () { t.textContent = f.value; });
  });

  /* ---- forms ---- */
  // script.js only insists on a name and an email. Here the code and the
  // giver's name matter just as much, so they are checked before it runs.
  document.addEventListener("submit", function (e) {
    var form = e.target;
    if (!form.matches("[data-gift-issue],[data-gift-claim]")) return;
    var msg = $("[data-leadform-msg]", form), bad = null, why = "";
    var empty = $all("[required]", form).filter(function (f) { return !f.value.trim(); })[0];
    var code = form.matches("[data-gift-claim]") && $("#c-code");
    if (empty) { bad = empty; why = pt ? "Preencha os campos marcados com *." : "Please fill in the boxes marked *."; }
    else if (code) {
      var m = /^ATL[-\s]?([A-Z0-9]{6})$/.exec(code.value.trim().toUpperCase());
      if (m) code.value = "ATL-" + m[1];
      else { bad = code; why = pt ? "Confira o código. Ele é assim: ATL-XXXXXX." : "Mind checking that code? It looks like ATL-XXXXXX."; }
    }
    if (!bad) return;
    e.preventDefault(); e.stopPropagation();
    msg.textContent = why; msg.classList.add("is-error");
    bad.focus();
  }, true);

  function celebrate() { confetti(window.innerWidth / 2, window.innerHeight * .5); }
  var give = $("[data-gift-issue]"), claim = $("[data-gift-claim]");
  if (give) give.addEventListener("gift:issued", function () { issued = true; show("cert", true); celebrate(); });
  if (claim) claim.addEventListener("leadform:done", function () { claimed = true; show("claimed", true); celebrate(); });
  $all("[data-another]").forEach(function (b) {
    b.addEventListener("click", function () { location.hash = "give"; location.reload(); });
  });
})();
