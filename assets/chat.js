/* =============================================================================
   ATLANTIS SPORTS CLUB — branded AI chat widget
   Talks to the Switchboard OS backend (same /api/chat + /api/track the generic
   widget used), but styled to match the site and with a proactive greeting so
   visitors notice it. Config lives in config.js → chat { }.
   ============================================================================ */
(function () {
  "use strict";
  var CFG = (window.ATLANTIS_CONFIG && window.ATLANTIS_CONFIG.chat) || {};
  var clientSlug = CFG.clientSlug || "atlantis-sports-club";
  var apiBase = CFG.apiBase || "https://switchboard-os.vercel.app";
  // Follows the site's language toggle: a visitor who switched to Portuguese
  // should be greeted in Portuguese, not have to ask in it first.
  var lang = (window.ASC_LANG === "pt") ? "pt" : "en";
  var greeting = lang === "pt"
    ? (CFG.greetingPt || "Olá! Como posso ajudar?")
    : (CFG.greeting || "Hi! How can I help you?");
  var title = CFG.title || "Atlantis Sports Club";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var BLUE = "#0284C7", BLUE_D = "#0369A1", INK = "#0B2233", SOFT = "#3E5B6E", LINE = "#E0F2FE";
  var GRAD = "linear-gradient(135deg," + BLUE + "," + BLUE_D + ")";
  var FONT = "'Barlow', system-ui, -apple-system, sans-serif";
  var CHAT_SVG = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-8.5 8.5 8.5 8.5 0 0 1-3.9-.9L3 21l1.9-5.6A8.5 8.5 0 0 1 12.5 3 8.38 8.38 0 0 1 21 11.5z"/></svg>';

  function css(el, s) { for (var k in s) el.style[k] = s[k]; }
  function isNarrow() { return window.matchMedia("(max-width: 760px)").matches; }
  function esc(s) { var d = document.createElement("div"); d.textContent = s; return d.innerHTML; }

  /* page-view tracking — fire-and-forget, never blocks the page
     sessionId lets the dashboard count visits instead of page loads. Kept in
     sessionStorage on purpose: one tab, no cookie, no cross-site value, and
     gone when the tab closes, so it can't follow anyone between visits.
     Browsers that block storage just send nothing. */
  function sessionId() {
    try {
      var key = "sb_sid", id = sessionStorage.getItem(key);
      if (!id) {
        id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID()
           : String(Date.now()) + Math.random().toString(36).slice(2);
        sessionStorage.setItem(key, id);
      }
      return id;
    } catch (e) { return null; }
  }

  try {
    fetch(apiBase + "/api/track", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.assign(
        { clientSlug: clientSlug, path: location.pathname, referrer: document.referrer || null,
          sessionId: sessionId() },
        // Same campaign tags script.js captured on the first page of the visit,
        // so traffic and leads can be compared on one axis and a real
        // conversion rate per campaign becomes possible.
        window.ATLANTIS_ATTRIBUTION || {}
      )),
      keepalive: true,
    }).catch(function () {});
  } catch (e) {}

  var messages = [];
  var open = false;

  /* ---- launcher + pulse ring ---- */
  var ring = document.createElement("span");
  css(ring, { position: "fixed", right: "22px", bottom: "22px", width: "60px", height: "60px", borderRadius: "50%", background: BLUE, opacity: ".5", zIndex: "2147482999", pointerEvents: "none" });
  if (!reduce && ring.animate) ring.animate([{ transform: "scale(1)", opacity: .45 }, { transform: "scale(1.8)", opacity: 0 }], { duration: 2200, iterations: Infinity, easing: "ease-out" });
  else ring.style.display = "none";

  var launcher = document.createElement("button");
  launcher.type = "button";
  launcher.setAttribute("aria-label", "Chat with Atlantis Sports Club");
  launcher.setAttribute("aria-expanded", "false");
  launcher.innerHTML = CHAT_SVG;
  css(launcher, { position: "fixed", right: "22px", bottom: "22px", width: "60px", height: "60px", borderRadius: "50%", border: "none", cursor: "pointer", background: GRAD, boxShadow: "0 12px 28px -8px rgba(2,132,199,.6)", zIndex: "2147483000", display: "grid", placeItems: "center", transition: "transform .2s ease" });
  launcher.onmouseenter = function () { launcher.style.transform = "scale(1.06)"; };
  launcher.onmouseleave = function () { launcher.style.transform = "scale(1)"; };

  /* ---- proactive greeting bubble ---- */
  var promo = document.createElement("div");
  promo.setAttribute("role", "status");
  css(promo, { position: "fixed", right: "22px", bottom: "94px", maxWidth: "252px", background: "#fff", color: INK, fontFamily: FONT, fontSize: "15px", fontWeight: "500", lineHeight: "1.4", padding: "14px 16px 14px 16px", borderRadius: "16px 16px 4px 16px", boxShadow: "0 18px 44px -12px rgba(8,47,73,.42)", zIndex: "2147483000", cursor: "pointer", opacity: "0", transform: "translateY(10px)", transition: "opacity .35s ease, transform .35s ease", display: "none" });
  var promoText = document.createElement("span");
  promoText.textContent = greeting;
  var promoX = document.createElement("button");
  promoX.type = "button"; promoX.setAttribute("aria-label", "Dismiss"); promoX.innerHTML = "&times;";
  css(promoX, { position: "absolute", top: "5px", right: "8px", border: "none", background: "transparent", color: SOFT, fontSize: "18px", lineHeight: "1", cursor: "pointer", padding: "2px 4px" });
  promo.appendChild(promoX); promo.appendChild(promoText);
  if (isNarrow()) css(promo, { maxWidth: "212px", fontSize: "14px", padding: "12px 14px", bottom: "88px" });

  /* ---- panel ---- */
  var panel = document.createElement("div");
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Chat with Atlantis Sports Club");
  css(panel, { position: "fixed", right: "22px", bottom: "94px", width: "372px", maxWidth: "calc(100vw - 32px)", height: "524px", maxHeight: "calc(100vh - 130px)", background: "#fff", borderRadius: "18px", boxShadow: "0 26px 60px -16px rgba(8,47,73,.5)", display: "none", flexDirection: "column", overflow: "hidden", fontFamily: FONT, zIndex: "2147483001", border: "1px solid " + LINE });

  var head = document.createElement("div");
  css(head, { background: GRAD, color: "#fff", padding: "16px 18px", display: "flex", alignItems: "center", gap: "12px" });
  head.innerHTML =
    '<span style="width:38px;height:38px;border-radius:50%;background:rgba(255,255,255,.18);display:grid;place-items:center;flex:none">' +
      '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-8.5 8.5 8.5 8.5 0 0 1-3.9-.9L3 21l1.9-5.6A8.5 8.5 0 0 1 12.5 3 8.38 8.38 0 0 1 21 11.5z"/></svg>' +
    '</span>' +
    '<span style="flex:1;min-width:0">' +
      '<span style="display:block;font-weight:700;font-size:15px;letter-spacing:.01em">' + esc(title) + '</span>' +
      '<span style="display:block;font-size:12px;opacity:.85">We reply instantly</span>' +
    '</span>' +
    '<button class="asc-close" type="button" aria-label="Close chat" style="border:none;background:transparent;color:#fff;font-size:22px;line-height:1;cursor:pointer;padding:2px 6px">&times;</button>';

  var bodyEl = document.createElement("div");
  css(bodyEl, { flex: "1", overflowY: "auto", padding: "16px", display: "flex", flexDirection: "column", gap: "10px", background: "#F0F9FF" });

  var row = document.createElement("div");
  css(row, { display: "flex", gap: "8px", padding: "12px", borderTop: "1px solid " + LINE, background: "#fff", alignItems: "center" });
  var input = document.createElement("input");
  input.type = "text"; input.placeholder = "Type your message…"; input.setAttribute("aria-label", "Message");
  css(input, { flex: "1", border: "1.5px solid " + LINE, borderRadius: "999px", padding: "10px 14px", fontSize: "14px", fontFamily: FONT, outline: "none", color: INK });
  input.onfocus = function () { input.style.borderColor = BLUE; };
  input.onblur = function () { input.style.borderColor = LINE; };
  var send = document.createElement("button");
  send.type = "button"; send.setAttribute("aria-label", "Send message");
  send.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>';
  css(send, { border: "none", background: GRAD, color: "#fff", borderRadius: "50%", width: "42px", height: "42px", flex: "none", cursor: "pointer", display: "grid", placeItems: "center" });

  row.appendChild(input); row.appendChild(send);
  panel.appendChild(head); panel.appendChild(bodyEl); panel.appendChild(row);

  function addMsg(role, text) {
    var b = document.createElement("div");
    b.textContent = text;
    css(b, { maxWidth: "84%", padding: "10px 13px", fontSize: "14px", lineHeight: "1.45", whiteSpace: "pre-wrap", borderRadius: "14px", fontFamily: FONT });
    if (role === "user") css(b, { alignSelf: "flex-end", background: GRAD, color: "#fff", borderBottomRightRadius: "4px" });
    else css(b, { alignSelf: "flex-start", background: "#fff", color: INK, border: "1px solid " + LINE, borderBottomLeftRadius: "4px" });
    bodyEl.appendChild(b); bodyEl.scrollTop = bodyEl.scrollHeight;
    return b;
  }

  /* Options the receptionist offers as buttons — membership tiers, parties, lane
     hire, whatever is set up in Switchboard. Each href is a signed tracking link
     that logs the click and forwards to the real Mindbody page, so the club can
     see which option a visitor actually chose. The lead id rides along when we
     know who they are; otherwise the click still counts, just anonymously. */
  function addOptions(options) {
    var wrap = document.createElement("div");
    css(wrap, { display: "flex", flexDirection: "column", gap: "6px", maxWidth: "84%", alignSelf: "flex-start", margin: "2px 0 4px" });

    var lead = null;
    try { lead = localStorage.getItem("sb_lead_" + clientSlug); } catch (e) {}

    function optionLink(o, small) {
      var a = document.createElement("a");
      a.href = o.url + (lead ? "?lead=" + encodeURIComponent(lead) : "");
      a.target = "_blank"; a.rel = "noopener";
      css(a, { display: "block", padding: small ? "8px 11px" : "10px 13px", borderRadius: "12px", border: "1.5px solid " + (small ? LINE : BLUE), background: "#fff", color: INK, fontFamily: FONT, fontSize: small ? "13px" : "14px", textDecoration: "none", lineHeight: "1.35" });
      a.onmouseenter = function () { a.style.background = "#F0F9FF"; };
      a.onmouseleave = function () { a.style.background = "#fff"; };

      var name = document.createElement("span");
      css(name, { fontWeight: "700" });
      name.textContent = o.label;
      a.appendChild(name);

      if (o.priceNote) {
        var price = document.createElement("span");
        css(price, { color: BLUE_D, fontWeight: "700", marginLeft: "6px" });
        price.textContent = o.priceNote;
        a.appendChild(price);
      }
      if (o.description) {
        var desc = document.createElement("span");
        css(desc, { display: "block", fontSize: "12px", color: SOFT, marginTop: "2px" });
        desc.textContent = o.description;
        a.appendChild(desc);
      }
      return a;
    }

    options.forEach(function (o) {
      wrap.appendChild(optionLink(o, false));

      /* Student and couples rates. A <details> rather than a custom toggle: it
         opens on click and on Enter, screen readers announce it as expandable,
         and it works even if this script errors after render. Collapsed so the
         three memberships stay readable, but the summary is a full-width line
         of text — nobody has to guess it's there. */
      if (o.variants && o.variants.length) {
        var det = document.createElement("details");
        css(det, { margin: "-2px 0 2px", fontFamily: FONT });

        var sum = document.createElement("summary");
        sum.textContent = "Student or joining as a couple? See rates";
        css(sum, { cursor: "pointer", fontSize: "12.5px", color: BLUE_D, fontWeight: "600", padding: "5px 4px", listStyle: "revert" });

        var inner = document.createElement("div");
        css(inner, { display: "flex", flexDirection: "column", gap: "5px", padding: "4px 0 2px 10px", borderLeft: "2px solid " + LINE, marginLeft: "3px" });
        o.variants.forEach(function (v) { inner.appendChild(optionLink(v, true)); });

        det.appendChild(sum); det.appendChild(inner);
        wrap.appendChild(det);
      }
    });

    bodyEl.appendChild(wrap); bodyEl.scrollTop = bodyEl.scrollHeight;
  }

  addMsg("assistant", greeting + "\n" + (lang === "pt"
      ? "Pergunte sobre valores, horários, aulas ou a pré-venda para sócios fundadores."
      : "Ask me about pricing, hours, classes, or the founding presale."));

  /* ---- open / close ---- */
  function openPanel() { open = true; panel.style.display = "flex"; hidePromo(true); launcher.setAttribute("aria-expanded", "true"); setTimeout(function () { input.focus(); }, 60); }
  function closePanel() { open = false; panel.style.display = "none"; launcher.setAttribute("aria-expanded", "false"); }
  launcher.addEventListener("click", function () { open ? closePanel() : openPanel(); });
  head.querySelector(".asc-close").addEventListener("click", closePanel);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && open) closePanel(); });

  /* ---- send ---- */
  /* Tap-to-answer chips and the inline contact form the receptionist can
     attach to a reply. Only the latest set is live: sending anything clears it. */
  var QR_ACC = "#0369A1", QR_HOVER = "#F0F9FF", QR_CARD = "#fff";
  var liveReplies = null;
  function clearReplies() { if (liveReplies) { liveReplies.remove(); liveReplies = null; } }
  function chip(label) {
    var c = document.createElement("button");
    c.type = "button"; c.textContent = label;
    css(c, { border: "1.5px solid " + QR_ACC, background: QR_CARD, color: QR_ACC, borderRadius: "999px", padding: "8px 14px", fontFamily: FONT, fontSize: "14px", fontWeight: "600", cursor: "pointer", lineHeight: "1.2" });
    return c;
  }
  function setOn(c, on) { c.setAttribute("aria-pressed", on ? "true" : "false"); css(c, on ? { background: QR_ACC, color: "#fff" } : { background: QR_CARD, color: QR_ACC }); }
  function addQuickReplies(q) {
    clearReplies();
    var wrap = document.createElement("div");
    css(wrap, { display: "flex", flexWrap: "wrap", gap: "8px", alignSelf: "flex-start", maxWidth: "100%", margin: "2px 0 4px" });
    if (q.contactForm) {
      css(wrap, { flexDirection: "column", flexWrap: "nowrap", width: "84%", background: QR_CARD, border: "1px solid " + LINE, borderRadius: "14px", padding: "12px", gap: "8px" });
      var els = {};
      [["name", "Your name", "text", "name"], ["phone", "Phone", "tel", "tel"], ["email", "Email", "email", "email"]].forEach(function (f) {
        var i = document.createElement("input");
        i.type = f[2]; i.placeholder = f[1]; i.setAttribute("aria-label", f[1]); i.autocomplete = f[3];
        css(i, { border: "1.5px solid " + LINE, borderRadius: "10px", padding: "9px 11px", fontSize: "16px", fontFamily: FONT, color: INK, background: QR_CARD, outline: "none", width: "100%", boxSizing: "border-box" });
        i.onfocus = function () { i.style.borderColor = QR_ACC; }; i.onblur = function () { i.style.borderColor = LINE; };
        els[f[0]] = i; wrap.appendChild(i);
      });
      var err = document.createElement("div");
      css(err, { fontSize: "12px", color: "#B42318", display: "none" });
      var go = chip("Send"); setOn(go, true);
      css(go, { alignSelf: "stretch", borderRadius: "10px", padding: "10px" });
      go.addEventListener("click", function () {
        var n = els.name.value.trim(), p = els.phone.value.trim(), e = els.email.value.trim();
        if (!n || (!p && !e)) { err.textContent = "Please add your name and a phone or email."; err.style.display = "block"; return; }
        sendText("Name: " + n + (p ? "\nPhone: " + p : "") + (e ? "\nEmail: " + e : ""));
      });
      wrap.appendChild(err); wrap.appendChild(go);
      setTimeout(function () { els.name.focus(); }, 60);
    } else if (q.multiSelect) {
      var picked = [];
      var done = chip("Done"); setOn(done, true);
      css(done, { opacity: ".45", pointerEvents: "none" });
      q.options.forEach(function (o) {
        var c = chip(o); setOn(c, false);
        c.addEventListener("click", function () {
          var at = picked.indexOf(o);
          if (at >= 0) picked.splice(at, 1); else picked.push(o);
          setOn(c, at < 0);
          css(done, picked.length ? { opacity: "1", pointerEvents: "auto" } : { opacity: ".45", pointerEvents: "none" });
        });
        wrap.appendChild(c);
      });
      done.addEventListener("click", function () { if (picked.length) sendText(picked.join(", ")); });
      wrap.appendChild(done);
    } else {
      q.options.forEach(function (o) {
        var c = chip(o);
        c.onmouseenter = function () { c.style.background = QR_HOVER; }; c.onmouseleave = function () { c.style.background = QR_CARD; };
        c.addEventListener("click", function () { sendText(o); });
        wrap.appendChild(c);
      });
    }
    liveReplies = wrap;
    bodyEl.appendChild(wrap); bodyEl.scrollTop = bodyEl.scrollHeight;
  }

  function doSend() {
    var t = input.value.trim(); if (!t) return;
    input.value = "";
    sendText(t);
  }
  function sendText(t) {
    clearReplies();
    messages.push({ role: "user", content: t }); addMsg("user", t);
    var typing = addMsg("assistant", "…");
    fetch(apiBase + "/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ clientSlug: clientSlug, messages: messages, language: lang }) })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        // The receptionist saved this visitor as a lead. Hold on to the id so a
        // later click through to Mindbody is attributed to them — same key
        // script.js uses for the site's forms.
        try { if (d.leadId) localStorage.setItem("sb_lead_" + clientSlug, d.leadId); } catch (e) {}
        var reply = d.reply || d.error || "Sorry, something went wrong."; typing.textContent = reply; messages.push({ role: "assistant", content: reply });
        if (d.options && d.options.length) addOptions(d.options);
        if (d.quickReplies) addQuickReplies(d.quickReplies);
        bodyEl.scrollTop = bodyEl.scrollHeight; })
      .catch(function () { typing.textContent = (lang === "pt" ? "Desculpe, não consegui conectar agora — tente novamente em instantes." : "Sorry, I couldn't reach us just now — please try again in a moment."); });
  }
  send.addEventListener("click", doSend);
  input.addEventListener("keydown", function (e) { if (e.key === "Enter") doSend(); });

  /* ---- proactive greeting ---- */
  function showPromo() {
    try { if (sessionStorage.getItem("asc_chat_seen")) return; } catch (e) {}
    if (open) return;
    promo.style.display = "block";
    requestAnimationFrame(function () { promo.style.opacity = "1"; promo.style.transform = "translateY(0)"; });
    // On a phone the bubble lands on top of the hero's primary CTA, so it retires
    // on its own rather than camping over the button until it's dismissed by hand.
    if (isNarrow()) setTimeout(function () { if (!open) hidePromo(false); }, 6000);
  }
  function hidePromo(remember) {
    promo.style.opacity = "0"; promo.style.transform = "translateY(10px)";
    setTimeout(function () { promo.style.display = "none"; }, 350);
    if (remember) { try { sessionStorage.setItem("asc_chat_seen", "1"); } catch (e) {} }
  }
  promoX.addEventListener("click", function (e) { e.stopPropagation(); hidePromo(true); });
  promo.addEventListener("click", openPanel);

  /* ---- mount ----
     Gated on the backend's widget status, the same way the generic widget.js
     gates itself. /api/chat answers 403 once billing lapses, so drawing the
     launcher regardless would hand a visitor a receptionist that takes their
     question and never answers — worse than no chat at all.

     Fails open on purpose: if the status call errors or the response is
     unreadable, the widget mounts. A network blip should never be what costs
     the club its receptionist. */
  function mount() {
    document.body.appendChild(ring);
    document.body.appendChild(launcher);
    document.body.appendChild(promo);
    document.body.appendChild(panel);

    /* ---- phones: stay out of the hero ----
       A full-width hero CTA runs the whole width of a small screen, so a launcher
       pinned bottom-right lands on top of it. Hold the launcher back until the
       visitor has scrolled past the first screen, then bring it in for good. */
    if (isNarrow()) {
      var revealed = false;
      css(launcher, { opacity: "0", pointerEvents: "none", transition: "opacity .3s ease, transform .2s ease" });
      ring.style.display = "none";
      var revealLauncher = function () {
        if (revealed || window.scrollY < window.innerHeight * 0.75) return;
        revealed = true;
        css(launcher, { opacity: "1", pointerEvents: "auto" });
        if (!reduce) ring.style.display = "";
        window.removeEventListener("scroll", revealLauncher);
        setTimeout(showPromo, 600);
      };
      window.addEventListener("scroll", revealLauncher, { passive: true });
      revealLauncher();
    } else {
      setTimeout(showPromo, 1400);
    }
  }

  try {
    fetch(apiBase + "/api/widget-status?client=" + encodeURIComponent(clientSlug))
      .then(function (r) { return r.json(); })
      .then(function (d) { if (!d || d.enabled !== false) mount(); })
      .catch(mount);
  } catch (e) { mount(); }
})();
