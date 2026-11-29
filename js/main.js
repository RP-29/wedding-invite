(function () {
  "use strict";
  var C = window.WEDDING || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var L = C.locale || "en-IN", TZ = C.timeZone || "Asia/Kolkata";
  var get = function (p) { return p.split(".").reduce(function (o, k) { return o == null ? o : o[k]; }, C); };
  var clean = function (v) { return typeof v === "string" ? v.trim() : ""; };

  /* ---------- dates: date-only = midnight IST; "T" = show time ---------- */
  function parseDate(v) {
    var t = clean(v); if (!t) return null;
    var hasTime = t.indexOf("T") > -1;
    var d = new Date(hasTime ? t : t + "T00:00:00+05:30");
    return isNaN(d) ? null : { d: d, hasTime: hasTime };
  }
  function fmt(d, o) { var r = {}; new Intl.DateTimeFormat(L, Object.assign({ timeZone: TZ }, o)).formatToParts(d).forEach(function (p) { r[p.type] = p.value; }); return r; }
  function timeStr(d) { return new Intl.DateTimeFormat(L, { timeZone: TZ, hour: "numeric", minute: "2-digit", hour12: true }).format(d).toUpperCase(); }

  /* ---------- generic text binding ([data-bind="a.b"]) ---------- */
  $$("[data-bind]").forEach(function (el) { var v = clean(get(el.dataset.bind)); el.textContent = v; if (!v) el.hidden = true; });
  var bn = clean(C.bride && C.bride.name), gn = clean(C.groom && C.groom.name);
  var pr = $(".parents"); if (pr && $$("p", pr).every(function (p) { return p.hidden; })) pr.hidden = true;
  $$("[data-monogram]").forEach(function (el) { el.textContent = (bn[0] || "") + "" + (gn[0] || ""); });
  $$("[data-split]").forEach(function (el) {
    el.textContent = "";
    Array.from(clean(get(el.dataset.split))).forEach(function (c) { var s = document.createElement("span"); s.className = "ch"; s.setAttribute("aria-hidden", "true"); s.textContent = c; el.appendChild(s); });
  });
  document.title = bn + " & " + gn + " — Wedding Invitation";

  /* ---------- mandala generator (injected into #mandala-g) ---------- */
  (function () {
    var NS = "http://www.w3.org/2000/svg", g = $("#mandala-g"), h = "";
    [96, 90, 54, 30, 14].forEach(function (r) { h += '<circle r="' + r + '"/>'; });
    function petals(n, r0, r1, w) {
      for (var i = 0; i < n; i++) h += '<path transform="rotate(' + (i * 360 / n) + ')" d="M0,-' + r0 + ' C' + w + ',-' + (r0 + (r1 - r0) * .35) + ' ' + w + ',-' + (r0 + (r1 - r0) * .75) + ' 0,-' + r1 + ' C-' + w + ',-' + (r0 + (r1 - r0) * .75) + ' -' + w + ',-' + (r0 + (r1 - r0) * .35) + ' 0,-' + r0 + 'Z"/>';
    }
    petals(24, 54, 88, 9); petals(16, 30, 54, 7); petals(8, 14, 30, 5);
    function dots(n, r, s) { for (var i = 0; i < n; i++) { var a = i * 2 * Math.PI / n; h += '<circle cx="' + (r * Math.sin(a)).toFixed(2) + '" cy="' + (-r * Math.cos(a)).toFixed(2) + '" r="' + s + '" fill="currentColor"/>'; } }
    dots(48, 93, .9); dots(24, 42, 1.1); dots(12, 22, 1.2);
    var n = 36, R = 99, d = ""; // scalloped outer ring
    for (var i = 0; i <= n; i++) { var a = i * 2 * Math.PI / n; d += (i ? "A" + (Math.PI * R / n).toFixed(2) + "," + (Math.PI * R / n).toFixed(2) + " 0 0 1 " : "M") + (R * Math.sin(a)).toFixed(2) + "," + (-R * Math.cos(a)).toFixed(2); }
    h += '<path d="' + d + '"/>';
    g.innerHTML = h;
  })();

  /* ---------- expired state ---------- */
  var exp = parseDate(C.expiresOn);
  if (exp && exp.d < new Date()) {
    $("#invite").remove(); document.body.classList.remove("is-locked");
    $("#exp-names").textContent = bn + " & " + gn; $("#expired").hidden = false; return;
  }

  /* ---------- 3. details ---------- */
  var W = C.wedding || {}, wd = parseDate(W.date);
  if (wd) {
    $("#d-month").textContent = fmt(wd.d, { month: "long" }).month;
    $("#d-wk").textContent = fmt(wd.d, { weekday: "short" }).weekday;
    $("#d-day").textContent = fmt(wd.d, { day: "numeric" }).day;
    $("#d-year").textContent = fmt(wd.d, { year: "numeric" }).year;
    if (wd.hasTime) { var t = $("#d-time"); t.textContent = timeStr(wd.d) + " onwards"; t.hidden = false; }
  }
  var mapUrl = clean(W.mapUrl) || "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(W.address || W.venue || "");
  $$("[data-map]").forEach(function (a) { a.href = mapUrl; });

  var gate = $("#gate");
  function setGate(o) { gate.classList.toggle("is-open", o); $$("[data-gate]").forEach(function (b) { b.setAttribute("aria-expanded", String(o)); }); }
  $$("[data-gate]").forEach(function (b) { b.addEventListener("click", function () { setGate(!gate.classList.contains("is-open")); }); });

  /* ---------- 4. countdown ---------- */
  if (wd) {
    var pad = function (n) { return String(n).padStart(2, "0"); }, iv;
    var tick = function () {
      var s = Math.floor((wd.d - Date.now()) / 1000);
      if (s <= 0) { $("#cd").hidden = true; $("#cd-done").hidden = false; clearInterval(iv); return; }
      $("#cd-d").textContent = pad(Math.floor(s / 86400)); $("#cd-h").textContent = pad(Math.floor(s % 86400 / 3600));
      $("#cd-m").textContent = pad(Math.floor(s % 3600 / 60)); $("#cd-s").textContent = pad(s % 60);
    };
    tick(); iv = setInterval(tick, 1000);
  }

  /* ---------- 5. events ---------- */
  var evs = Array.isArray(C.events) ? C.events : [];
  if (!evs.length) { $("#events").remove(); }
  else {
    var tpl = $("#ev-tpl"), list = $("#timeline");
    evs.forEach(function (e) {
      var n = tpl.content.firstElementChild.cloneNode(true), ed = parseDate(e.date);
      var set = function (s, v) { var el = $(s, n); el.textContent = v || ""; if (!v) el.hidden = true; };
      $("[data-ic]", n).setAttribute("data-lucide", e.icon || "calendar-heart");
      set(".ev-name", e.name); set(".ev-venue", e.venue); set(".ev-addr", e.address); set(".ev-note", e.note);
      if (ed) {
        var p = fmt(ed.d, { weekday: "long", day: "numeric", month: "long" });
        set(".ev-when", p.weekday + ", " + p.day + " " + p.month + (ed.hasTime ? " · " + timeStr(ed.d) : ""));
      } else set(".ev-when", "");
      var a = $(".ev-dir", n); if (clean(e.mapUrl)) a.href = e.mapUrl; else a.hidden = true;
      list.appendChild(n);
    });
  }
  if (window.lucide) lucide.createIcons();

  /* ---------- 6. closing ---------- */
  var R = C.rsvp || {}, here = location.href.split("#")[0];
  $("#rsvp").href = clean(R.formUrl) || "https://wa.me/" + clean(R.whatsapp) + "?text=" + encodeURIComponent(R.message || "");
  var shareText = ((C.share && C.share.message) || "") + " " + here;
  $("#wa-share").href = "https://wa.me/?text=" + encodeURIComponent(shareText.trim());
  var phones = (C.phones || []).map(clean).filter(Boolean);
  if (!phones.length) $("#phones").hidden = true;
  phones.forEach(function (p) {
    var dg = p.replace(/\D/g, ""), ten = dg.slice(-10), a = document.createElement("a");
    a.href = "tel:" + (dg.length === 10 ? "+91" + dg : "+" + dg); a.textContent = ten.length === 10 ? ten.slice(0, 5) + " " + ten.slice(5) : p;
    $("#phone-list").appendChild(a);
  });
  var sb = $("#share"), label = sb.textContent;
  sb.addEventListener("click", async function () {
    try { if (navigator.share) { await navigator.share({ title: document.title, text: (C.share && C.share.message) || "", url: here }); return; } throw 0; }
    catch (err) {
      if (err && err.name === "AbortError") return;
      try { await navigator.clipboard.writeText(here); sb.textContent = "Link copied"; setTimeout(function () { sb.textContent = label; }, 2000); }
      catch (e2) { window.prompt("Copy this link:", here); }
    }
  });

  /* ---------- music (only after the seal tap) ---------- */
  var audio = $("#bgm"), mbtn = $("#music");
  audio.src = (C.music && C.music.src) || "assets/music.mp3"; audio.volume = (C.music && C.music.volume) || .5;
  function sync() { var on = !audio.paused; mbtn.setAttribute("aria-pressed", String(on)); mbtn.setAttribute("aria-label", on ? "Mute music" : "Play music"); $(".ic-on", mbtn).toggleAttribute("hidden", !on); $(".ic-off", mbtn).toggleAttribute("hidden", on); }
  function play() { try { var p = audio.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
  audio.addEventListener("play", sync); audio.addEventListener("pause", sync);
  mbtn.addEventListener("click", function () { if (audio.paused) play(); else audio.pause(); });
  sync();

  /* ---------- falling petals (canvas) ---------- */
  function startPetals() {
    if (reduce) return;
    var cv = $("#petals"), cx = cv.getContext("2d"), w, h, dpr = Math.min(window.devicePixelRatio || 1, 2), raf;
    var cols = ["rgba(232,163,23,.85)", "rgba(240,200,110,.85)", "rgba(217,105,122,.8)", "rgba(250,232,190,.85)", "rgba(194,154,82,.85)"];
    function size() { w = innerWidth; h = innerHeight; cv.width = w * dpr; cv.height = h * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function mk(top) { return { x: Math.random() * w, y: top ? -20 : Math.random() * h, s: 6 + Math.random() * 6, v: .5 + Math.random() * 1, r: Math.random() * 6, vr: (Math.random() - .5) * .04, sw: Math.random() * 6, c: cols[Math.floor(Math.random() * cols.length)] }; }
    size(); addEventListener("resize", size);
    var ps = Array.from({ length: innerWidth < 600 ? 14 : 30 }, function () { return mk(false); });
    function frame() {
      cx.clearRect(0, 0, w, h);
      ps.forEach(function (p, i) {
        p.y += p.v; p.sw += .02; p.x += Math.sin(p.sw) * .6; p.r += p.vr;
        if (p.y > h + 20) ps[i] = mk(true);
        cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c;
        cx.scale(Math.cos(p.sw * 1.3), 1); cx.beginPath(); cx.moveTo(0, -p.s); cx.quadraticCurveTo(p.s * .9, -p.s * .2, 0, p.s); cx.quadraticCurveTo(-p.s * .9, -p.s * .2, 0, -p.s); cx.fill(); cx.restore();
      });
      raf = requestAnimationFrame(frame);
    }
    document.addEventListener("visibilitychange", function () { if (document.hidden) cancelAnimationFrame(raf); else raf = requestAnimationFrame(frame); });
    frame();
  }

  /* ---------- GSAP: welcome intro, reveals, parallax ---------- */
  var hasG = window.gsap && window.ScrollTrigger && !reduce;
  var introSel = ".w-bless,.w-div,.w-intro,.ch,.amp,.w-line,.w-parents,.w-cue";
  if (hasG) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.set(introSel, { opacity: 0, y: 24 });
    gsap.set("[data-reveal]", { opacity: 0, y: 30 });
    ScrollTrigger.batch("[data-reveal]", { start: "top 90%", once: true, onEnter: function (b) { gsap.to(b, { opacity: 1, y: 0, stagger: .12, duration: .9, ease: "power2.out" }); } });
    $$("[data-parallax]").forEach(function (el) {
      gsap.to(el, { yPercent: +el.dataset.parallax, rotate: +el.dataset.rot || 0, ease: "none", scrollTrigger: { trigger: el.closest("section"), start: "top bottom", end: "bottom top", scrub: true } });
    });
  }
  function intro() {
    if (!hasG) return;
    gsap.timeline({ defaults: { ease: "power3.out" } })
      .to(".w-bless", { opacity: 1, y: 0, duration: .8 })
      .to(".w-div,.w-intro", { opacity: 1, y: 0, stagger: .2, duration: .8 }, "-=.4")
      .to(".ch", { opacity: 1, y: 0, stagger: .07, duration: .9 }, "-=.3")
      .to(".amp", { opacity: 1, y: 0, duration: .8 }, "-=.8")
      .to(".w-line,.w-parents,.w-cue", { opacity: 1, y: 0, stagger: .15, duration: .8 }, "-=.3");
  }

  startPetals(); // petals fall from the very first screen

  /* ---------- 1. opening: seal tap ---------- */
  var opened = false;
  $("#seal").addEventListener("click", function () {
    if (opened) return; opened = true;
    $("#envelope").classList.add("is-open");
    play();                                   // inside the user gesture
    setTimeout(function () {
      var op = $("#opening"); op.classList.add("is-gone");
      document.body.classList.remove("is-locked"); mbtn.hidden = false;
      intro(); if (window.ScrollTrigger) ScrollTrigger.refresh();
      setTimeout(function () { op.hidden = true; }, 1000);
    }, reduce ? 300 : 2800);
  });
})();