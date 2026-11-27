/* Trilha Jurídica · Conheça, Confira, Recorra — lógica do jogo */
(function () {
  "use strict";
  var D = window.TJ_DATA;
  var N = 36;
  var SVGNS = "http://www.w3.org/2000/svg";
  var AVATARS = ["🦊", "🐼", "🐸", "🐯", "🦁", "🐨", "🐵", "🐙", "🐧", "🦄", "🐢", "🐝"];
  var PCOL = ["#F25C54", "#3F8CFF", "#22B07D", "#9A63F5"];
  var ESP = { inicio: ["🏁", "INÍCIO"], ajuda: ["🆘", "AJUDA"], confira: ["🔎", "CONFIRA"], golpes: ["🚨", "GOLPES"] };
  var TYPE = {
    quiz:   { fill: "#FFC23D", ink: "#1B2230", label: "?",  icon: "❓", name: "Verdade ou Mito", desc: "Responda e ganhe 2 pontos." },
    avance: { fill: "#22B07D", ink: "#fff", label: "+3", icon: "⏩", name: "Avance 3", desc: "Atalho: ande 3 casas." },
    volte:  { fill: "#EF5B4F", ink: "#fff", label: "−2", icon: "⏪", name: "Volte 2", desc: "Ops: volte 2 casas." },
    denovo: { fill: "#3F8CFF", ink: "#fff", label: "🎲", icon: "🎲", name: "Jogue de novo", desc: "Role o dado outra vez." },
    bonus:  { fill: "#9A63F5", ink: "#fff", label: "★",  icon: "⭐", name: "Bônus", desc: "Ganhe 2 pontos." }
  };
  var MOOD = { penal: "night", digital: "tech" };
  var RISE = { crianca: 1, tributario: 1 };

  var $ = function (id) { return document.getElementById(id); };
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function el(tag, attrs, parent, text) {
    var n = document.createElementNS(SVGNS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    if (parent) parent.appendChild(n);
    return n;
  }
  function mix(hex, to, t) {
    var a = parseInt(hex.slice(1), 16), b = parseInt(to.slice(1), 16);
    var r = Math.round(((a >> 16) & 255) * (1 - t) + ((b >> 16) & 255) * t);
    var g = Math.round(((a >> 8) & 255) * (1 - t) + ((b >> 8) & 255) * t);
    var bl = Math.round((a & 255) * (1 - t) + (b & 255) * t);
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  /* ---------- Estado ---------- */
  var attended = store.get("tj3_attended", 0);
  var progress = store.get("tj3_progress", {});
  var nPlayers = store.get("tj3_players", 1);
  var setupP = store.get("tj3_setup", [
    { name: "Jogador 1", av: 0 }, { name: "Jogador 2", av: 1 }, { name: "Jogador 3", av: 2 }, { name: "Jogador 4", av: 3 }
  ]);
  var soundOn = store.get("tj3_sound", true);
  var st = { key: null, area: null, players: [], turn: 0, busy: false, quizIdx: 0, factIdx: 0 };
  $("attendCount").textContent = attended;

  /* ---------- Som (Web Audio, sem arquivos) ---------- */
  var actx = null;
  function tone(f, dur, type, vol, when) {
    if (!soundOn) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var t = actx.currentTime + (when || 0), o = actx.createOscillator(), g = actx.createGain();
      o.type = type || "sine"; o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(vol || 0.08, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + dur + 0.02);
    } catch (e) {}
  }
  var sfx = {
    roll: function () { for (var i = 0; i < 7; i++) tone(rnd(180, 420), 0.05, "square", 0.03, i * 0.07); },
    step: function () { tone(660, 0.07, "triangle", 0.07); },
    ok: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.18, "triangle", 0.08, i * 0.09); }); },
    no: function () { tone(240, 0.22, "sawtooth", 0.04); tone(180, 0.3, "sawtooth", 0.04, 0.18); },
    bonus: function () { [784, 988, 1319].forEach(function (f, i) { tone(f, 0.16, "sine", 0.08, i * 0.08); }); },
    pop: function () { tone(880, 0.08, "sine", 0.07); tone(1320, 0.08, "sine", 0.05, 0.06); },
    card: function () { tone(440, 0.1, "triangle", 0.06); tone(660, 0.12, "triangle", 0.06, 0.08); }
  };
  function renderSound() { $("soundBtn").setAttribute("aria-pressed", String(soundOn)); $("soundBtn").textContent = soundOn ? "🔊" : "🔇"; }
  $("soundBtn").addEventListener("click", function () { soundOn = !soundOn; store.set("tj3_sound", soundOn); renderSound(); sfx.pop(); });
  renderSound();


  /* ---------- Narração com duas vozes (Web Speech API, sem arquivos) ---------- */
  var synth = window.speechSynthesis, canSpeak = !!(synth && window.SpeechSynthesisUtterance);
  var voiceOn = store.get("tj3_voice", true);
  var vprefs = store.get("tj3_vprefs", { v1: "", v2: "", rate: 1 });
  var ptVoices = [], speakTok = 0;
  var V_COLOR = { 1: "#E24E8B", 2: "#1D86E0" };
  function voiceByName(n) { for (var i = 0; i < ptVoices.length; i++) if (ptVoices[i].name === n) return ptVoices[i]; return null; }
  function loadVoices() {
    if (!canSpeak) return;
    var all = synth.getVoices();
    ptVoices = all.filter(function (v) { return /^pt/i.test(v.lang); }).sort(function (a, b) {
      return (/pt[-_]BR/i.test(b.lang) ? 1 : 0) - (/pt[-_]BR/i.test(a.lang) ? 1 : 0);
    });
    var fem = /maria|francisca|luciana|thalita|leila|vit[oó]ria|camila|brenda|elza|giovanna|yara|manuela|raquel|fernanda|google portugu/i;
    var mas = /ant[oô]nio|daniel|felipe|donato|f[aá]bio|julio|j[uú]lio|humberto|nicolau|valerio|val[eé]rio|duarte|ricardo|helio/i;
    if (!voiceByName(vprefs.v1)) { var f = ptVoices.filter(function (v) { return fem.test(v.name); })[0] || ptVoices[0]; vprefs.v1 = f ? f.name : ""; }
    if (!voiceByName(vprefs.v2)) {
      var m = ptVoices.filter(function (v) { return mas.test(v.name) && v.name !== vprefs.v1; })[0] || ptVoices.filter(function (v) { return v.name !== vprefs.v1; })[0] || ptVoices[0];
      vprefs.v2 = m ? m.name : "";
    }
    ["voice1", "voice2"].forEach(function (id, k) {
      var sel = $(id), cur = k ? vprefs.v2 : vprefs.v1;
      sel.innerHTML = ptVoices.length ? ptVoices.map(function (v) { return '<option value="' + esc(v.name) + '"' + (v.name === cur ? " selected" : "") + ">" + esc(v.name.replace(/Microsoft |Google /, "") + " (" + v.lang + ")") + "</option>"; }).join("") : '<option value="">Voz padrão do aparelho</option>';
    });
    $("voiceRate").value = String(vprefs.rate || 1);
    var note = "";
    if (!ptVoices.length) note = "Não há voz em português neste aparelho; será usada a voz padrão.";
    else if (vprefs.v1 === vprefs.v2) note = "Só há uma voz em português aqui: a segunda usa um tom mais grave.";
    $("voiceNote").textContent = note;
  }
  function spoken(t) {
    return String(t || "").replace(/<[^>]+>/g, " ")
      .replace(/\barts\.\s*/g, "artigos ").replace(/\bart\.\s*/g, "artigo ").replace(/§§\s*/g, "parágrafos ").replace(/§\s*/g, "parágrafo ")
      .replace(/\bnº\s*/g, "número ").replace(/(\d)\/(\d{4})\b/g, "$1 de $2").replace(/\b1\/3\b/g, "um terço").replace(/\b1\/4\b/g, "um quarto")
      .replace(/\bCF\b/g, "Constituição Federal").replace(/\bCDC\b/g, "Código de Defesa do Consumidor").replace(/\bCTB\b/g, "Código de Trânsito Brasileiro")
      .replace(/\bCPC\b/g, "Código de Processo Civil").replace(/\bCPP\b/g, "Código de Processo Penal").replace(/\bCTN\b/g, "Código Tributário Nacional")
      .replace(/\bADCT\b/g, "Ato das Disposições Constitucionais Transitórias").replace(/\bLGPD\b/g, "L G P D").replace(/\bCNH\b/g, "C N H")
      .replace(/\bCRAS\b/g, "Cras").replace(/\bANPD\b/g, "A N P D").replace(/\bMEI\b/g, "M E I").replace(/\bEC\b/g, "Emenda Constitucional")
      .replace(/\bLC\b/g, "Lei Complementar").replace(/\bR\$\s*/g, "").replace(/[“”"]/g, "").replace(/·/g, ",").replace(/\s+/g, " ").trim();
  }
  function sentences(t) { return spoken(t).split(/(?<=[.!?;:])\s+/).filter(function (s) { return s.length > 1; }); }
  function clearSpk() { Array.prototype.forEach.call(document.querySelectorAll(".speaking"), function (n) { n.classList.remove("speaking"); }); }
  function stopSpeech() { speakTok++; if (canSpeak) synth.cancel(); clearSpk(); }
  function narrate(parts) {
    if (!canSpeak) return;
    stopSpeech();
    var tok = speakTok, queue = [];
    parts.forEach(function (p) { sentences(p.text).forEach(function (s, i) { queue.push({ v: p.v, s: s, el: p.el, first: i === 0 }); }); });
    var same = vprefs.v1 === vprefs.v2;
    (function next(k) {
      if (tok !== speakTok || k >= queue.length) { if (tok === speakTok) clearSpk(); return; }
      var q = queue[k], u = new SpeechSynthesisUtterance(q.s), vo = voiceByName(q.v === 1 ? vprefs.v1 : vprefs.v2);
      if (vo) u.voice = vo; u.lang = vo ? vo.lang : "pt-BR";
      u.rate = +vprefs.rate || 1;
      u.pitch = same ? (q.v === 1 ? 1.15 : 0.8) : 1;
      if (q.first) { clearSpk(); if (q.el) { q.el.style.setProperty("--spk", V_COLOR[q.v]); q.el.classList.add("speaking"); } }
      u.onend = u.onerror = function () { setTimeout(function () { next(k + 1); }, 120); };
      synth.speak(u);
    })(0);
  }
  function autoNarrate(parts) { if (voiceOn) setTimeout(function () { narrate(parts); }, 250); }
  function listenBtn() { return canSpeak ? '<button type="button" class="btn listen-btn" id="listenBtn" title="Ouvir esta carta">🔊 Ouvir</button>' : ""; }
  function bindListen(parts) { var b = $("listenBtn"); if (b) b.onclick = function () { narrate(parts()); }; }
  function renderVoice() {
    var b = $("voiceBtn");
    b.classList.toggle("on", voiceOn && canSpeak);
    $("voiceTxt").textContent = voiceOn && canSpeak ? "Narração ligada" : "Narração";
    b.setAttribute("aria-label", "Narração com duas vozes: " + (voiceOn ? "ligada" : "desligada"));
    $("voiceToggle").checked = voiceOn && canSpeak;
  }
  if (!canSpeak) { voiceOn = false; }
  $("voiceBtn").addEventListener("click", function (e) {
    e.stopPropagation(); var p = $("voicePanel"); p.hidden = !p.hidden; this.setAttribute("aria-expanded", String(!p.hidden));
    if (!canSpeak) $("voiceNote").textContent = "Este navegador não oferece narração. Use Chrome, Edge ou Safari atualizados.";
  });
  $("voicePanel").addEventListener("click", function (e) { e.stopPropagation(); });
  document.addEventListener("click", function () { if (!$("voicePanel").hidden) { $("voicePanel").hidden = true; $("voiceBtn").setAttribute("aria-expanded", "false"); } });
  $("voiceToggle").addEventListener("change", function () {
    voiceOn = this.checked && canSpeak; store.set("tj3_voice", voiceOn); renderVoice();
    if (voiceOn) narrate([{ v: 1, text: "Narração ligada." }, { v: 2, text: "Eu explico os seus direitos em cada casa." }]); else stopSpeech();
  });
  $("voice1").addEventListener("change", function () { vprefs.v1 = this.value; store.set("tj3_vprefs", vprefs); loadVoices(); });
  $("voice2").addEventListener("change", function () { vprefs.v2 = this.value; store.set("tj3_vprefs", vprefs); loadVoices(); });
  $("voiceRate").addEventListener("change", function () { vprefs.rate = +this.value; store.set("tj3_vprefs", vprefs); });
  $("voiceTest").addEventListener("click", function () { narrate([{ v: 1, text: "Olá! Eu sou a voz que lê a afirmação de cada casa." }, { v: 2, text: "E eu sou a voz que explica os seus direitos e a lei." }]); });
  if (canSpeak) { loadVoices(); if ("onvoiceschanged" in synth) synth.onvoiceschanged = loadVoices; }
  renderVoice();

  /* ---------- Confete ---------- */
  function confetti(colors) {
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var c = $("confetti"), ctx = c.getContext("2d"), W = c.width = innerWidth, H = c.height = innerHeight;
    var parts = [], cols = colors || ["#F25C54", "#FFC23D", "#22B07D", "#3F8CFF", "#9A63F5"];
    for (var i = 0; i < 140; i++) parts.push({ x: W / 2 + rnd(-80, 80), y: H * 0.45, vx: rnd(-9, 9), vy: rnd(-15, -5), s: rnd(6, 11), r: rnd(0, 6), vr: rnd(-0.3, 0.3), c: cols[i % cols.length] });
    var t0 = performance.now();
    (function frame(t) {
      ctx.clearRect(0, 0, W, H);
      parts.forEach(function (p) { p.vy += 0.42; p.x += p.vx; p.y += p.vy; p.r += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); });
      if (t - t0 < 2400) requestAnimationFrame(frame); else ctx.clearRect(0, 0, W, H);
    })(t0);
  }

  /* ---------- Toast ---------- */
  var toastT = null;
  function toast(emoji, title, text, ms) {
    var t = $("toast");
    t.innerHTML = '<span class="te">' + emoji + '</span><div><b>' + esc(title) + '</b>' + esc(text) + '</div>';
    t.hidden = false; t.style.animation = "none"; void t.offsetWidth; t.style.animation = "";
    clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, ms || 5200);
  }

  /* ---------- Tema da área ---------- */
  function setTheme(color) {
    var r = document.documentElement.style;
    if (!color) { ["--area", "--area-dark", "--area-soft"].forEach(function (v) { r.removeProperty(v); }); return; }
    r.setProperty("--area", color);
    r.setProperty("--area-dark", mix(color, "#000000", 0.28));
    r.setProperty("--area-soft", mix(color, "#ffffff", 0.86));
  }

  /* ---------- Tela inicial ---------- */
  function fitTitle() {
    var h = $("heroTitle"), s = h.firstElementChild;
    if (!h.offsetParent) return;
    h.style.fontSize = "100px";
    var w = h.clientWidth, sw = s.scrollWidth;
    var size = Math.max(18, Math.min(92, 100 * w / sw * 0.97));
    h.style.fontSize = size + "px";
  }
  function heroDeco() {
    var bg = $("heroBg"); bg.innerHTML = "";
    var spots = [[14, 70], [34, 64], [54, 70], [74, 64], [92, 70], [24, 88], [44, 86], [64, 90], [84, 86], [4, 90]];
    D.order.forEach(function (k, i) {
      var a = D.areas[k], s = spots[i];
      var c = document.createElement("i");
      c.style.cssText = "left:calc(" + s[0] + "% - 34px);top:calc(" + s[1] + "% - 30px);width:72px;height:72px;background:" + a.color + ";animation-delay:-" + i + "s";
      bg.appendChild(c);
      
      var e = document.createElement("span");
      e.textContent = a.emoji; e.style.cssText = "left:" + s[0] + "%;top:" + s[1] + "%;animation-delay:-" + (i * 0.7) + "s";
      bg.appendChild(e);
    });
  }

  function renderSetup() {
    Array.prototype.forEach.call($("playerSeg").querySelectorAll("button"), function (b) {
      b.setAttribute("aria-checked", String(+b.dataset.n === nPlayers));
    });
    var box = $("playerNames"); box.innerHTML = "";
    for (var i = 0; i < nPlayers; i++) (function (i) {
      var p = setupP[i], d = document.createElement("div");
      d.className = "pcard"; d.style.setProperty("--pc", PCOL[i]);
      d.innerHTML = '<button type="button" class="av" aria-label="Trocar avatar do jogador ' + (i + 1) + '">' + AVATARS[p.av] + '</button><input type="text" maxlength="16" aria-label="Nome do jogador ' + (i + 1) + '" value="' + esc(p.name) + '">';
      d.querySelector(".av").addEventListener("click", function () {
        p.av = (p.av + 1) % AVATARS.length; this.textContent = AVATARS[p.av]; store.set("tj3_setup", setupP); sfx.pop();
      });
      d.querySelector("input").addEventListener("input", function () { p.name = this.value.trim() || ("Jogador " + (i + 1)); store.set("tj3_setup", setupP); });
      box.appendChild(d);
    })(i);
  }
  $("playerSeg").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    nPlayers = +b.dataset.n; store.set("tj3_players", nPlayers); renderSetup(); sfx.pop();
  });

  function seenCount(key) { return (progress[key] || []).filter(function (p) { return D.areas[key].cells[p].t === "sit"; }).length; }

  function renderHome() {
    var g = $("areaGrid"); g.innerHTML = "";
    D.order.forEach(function (k) {
      var a = D.areas[k], n = seenCount(k);
      var b = document.createElement("button");
      b.type = "button"; b.className = "area-card"; b.style.setProperty("--c", a.color);
      b.setAttribute("aria-label", a.label + ". " + a.tagline + " " + n + " de 24 direitos descobertos.");
      b.innerHTML = '<span class="ac-emoji" aria-hidden="true">' + a.emoji + '</span>' +
        '<span class="ac-code">' + a.code + '</span><span class="ac-name">' + esc(a.label) + '</span>' +
        '<p class="ac-tag">' + esc(a.tagline) + '</p>' +
        '<span class="ac-prog"><span class="b"><span style="width:' + (n / 24 * 100) + '%"></span></span>' + n + '/24</span>';
      b.addEventListener("click", function () { sfx.card(); openArea(k); });
      g.appendChild(b);
    });
  }
  function legendHTML(full) {
    var items = [
      ['<span class="sw" style="background:#fff;border:2px solid var(--brand);color:var(--brand)">7</span>', "Situação", "Uma afirmação real e seus direitos."],
      ['<span class="sw" style="background:var(--ink)">🏁</span>', "Casa especial", "Início, ajuda, como conferir e golpes."]
    ];
    ["quiz", "avance", "volte", "denovo", "bonus"].forEach(function (t) {
      var T = TYPE[t];
      items.push(['<span class="sw" style="background:' + T.fill + ';color:' + T.ink + '">' + T.label + '</span>', T.name, T.desc]);
    });
    if (full) return items.map(function (x) { return '<div class="tlg">' + x[0] + '<span><b>' + x[1] + '</b>' + x[2] + '</span></div>'; }).join("");
    return items.map(function (x) { return '<span>' + x[0].replace(/^<span class="sw"/, "<i").replace(/<\/span>$/, "</i>") + esc(x[1]) + '</span>'; }).join("");
  }

  /* ---------- Cenário do tabuleiro ---------- */
  function buildScene(svg, a) {
    var L = a.layout, mood = MOOD[st.key] || "day", c = a.color;
    var defs = el("defs", {}, svg);
    var gr = el("linearGradient", { id: "sky", x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    var top, bot;
    if (mood === "night") { top = "#151A3D"; bot = mix(c, "#000000", 0.15); }
    else if (mood === "tech") { top = "#0A1A33"; bot = mix(c, "#0A1A33", 0.45); }
    else { top = mix(c, "#ffffff", 0.80); bot = mix(c, "#ffffff", 0.95); }
    el("stop", { offset: "0", "stop-color": top }, gr); el("stop", { offset: "1", "stop-color": bot }, gr);
    el("rect", { x: 0, y: 0, width: 1200, height: 1000, fill: "url(#sky)" }, svg);
    var scene = el("g", { "aria-hidden": "true" }, svg);
    if (mood === "day") {
      var sun = el("g", { transform: "translate(1080 120)" }, scene);
      var rays = el("g", { class: "sun-rays" }, sun);
      for (var i = 0; i < 12; i++) el("rect", { x: -6, y: -98, width: 12, height: 34, rx: 6, fill: "#FFD25A", opacity: 0.55, transform: "rotate(" + (i * 30) + ")" }, rays);
      el("circle", { r: 54, fill: "#FFD25A", opacity: 0.85 }, sun);
      el("ellipse", { cx: 260, cy: 1060, rx: 520, ry: 220, fill: mix(c, "#ffffff", 0.62), opacity: 0.55 }, scene);
      el("ellipse", { cx: 980, cy: 1080, rx: 560, ry: 230, fill: mix(c, "#ffffff", 0.5), opacity: 0.45 }, scene);
      [[160, 70, -10], [420, 48, -38], [260, 110, -64]].forEach(function (cl, i) {
        var g = el("g", { class: "cloud", style: "animation-duration:" + cl[1] + "s;animation-delay:" + cl[2] + "s" }, scene);
        var y = cl[0];
        el("ellipse", { cx: 0, cy: y, rx: 70, ry: 28, fill: "#fff", opacity: 0.9 }, g);
        el("ellipse", { cx: 45, cy: y - 18, rx: 48, ry: 30, fill: "#fff", opacity: 0.9 }, g);
        el("ellipse", { cx: -40, cy: y - 10, rx: 36, ry: 22, fill: "#fff", opacity: 0.9 }, g);
      });
    } else if (mood === "night") {
      for (var s = 0; s < 46; s++) el("circle", { cx: rnd(10, 1190), cy: rnd(10, 700), r: rnd(1.5, 3.4), fill: "#fff", class: "twinkle", style: "animation-delay:-" + rnd(0, 3).toFixed(2) + "s" }, scene);
      el("circle", { cx: 960, cy: 210, r: 56, fill: "#FFF4C8" }, scene);
      el("circle", { cx: 984, cy: 192, r: 50, fill: top }, scene);
      var x = 0;
      while (x < 1200) { var w = rnd(60, 130), h = rnd(90, 260); el("rect", { x: x, y: 1000 - h, width: w - 6, height: h, fill: "#0F1430", opacity: 0.7 }, scene);
        for (var wy = 1000 - h + 18; wy < 990; wy += 30) for (var wx = x + 10; wx < x + w - 20; wx += 22) if (Math.random() < 0.35) el("rect", { x: wx, y: wy, width: 9, height: 12, fill: "#FFD25A", opacity: 0.55, class: "twinkle", style: "animation-duration:" + rnd(3, 7).toFixed(1) + "s" }, scene);
        x += w; }
    } else {
      for (var gx = 0; gx <= 1200; gx += 60) el("line", { x1: gx, y1: 0, x2: gx, y2: 1000, stroke: "#5FB4FF", "stroke-opacity": 0.08 }, scene);
      for (var gy = 0; gy <= 1000; gy += 60) el("line", { x1: 0, y1: gy, x2: 1200, y2: gy, stroke: "#5FB4FF", "stroke-opacity": 0.08 }, scene);
      for (var p = 0; p < 9; p++) {
        var hz = Math.random() < 0.5, v = Math.round(rnd(1, 16)) * 60;
        el("line", hz ? { x1: 0, y1: v, x2: 1200, y2: v } : { x1: v, y1: 0, x2: v, y2: 1000 }, scene).setAttribute("class", "pulse-line");
        var ln = scene.lastChild; ln.setAttribute("stroke", "#5FE1FF"); ln.setAttribute("stroke-width", 4); ln.setAttribute("stroke-linecap", "round"); ln.style.animationDelay = "-" + rnd(0, 3).toFixed(2) + "s"; ln.style.animationDuration = rnd(2.5, 5).toFixed(1) + "s";
      }
    }
    // personagem que atravessa o cenário
    for (var m = 0; m < (RISE[st.key] ? 4 : 2); m++) {
      var mg = el("g", { class: RISE[st.key] ? "mover-up" : "mover", style: "animation-duration:" + rnd(18, 30).toFixed(1) + "s;animation-delay:-" + rnd(0, 20).toFixed(1) + "s" }, scene);
      var mx = RISE[st.key] ? rnd(80, 1120) : 0, my = RISE[st.key] ? 0 : (m ? rnd(150, 420) : rnd(560, 960));
      var mattr = { x: mx, y: my, "font-size": RISE[st.key] ? 54 : 58, class: "emo" };
      // emojis de veículos e aves "olham" para a esquerda; espelha para andarem de frente
      if (!RISE[st.key]) { mattr.transform = "scale(-1 1)"; mattr["text-anchor"] = "end"; }
      el("text", mattr, mg, a.mover).setAttribute("style", "font-family:system-ui,'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif");
    }
    // desenhos clicáveis com curiosidades
    var dec = el("g", {}, svg);
    L.spots.forEach(function (sp, i) {
      var g = el("g", { class: "deco", tabindex: 0, role: "button", "aria-label": "Curiosidade" }, dec);
      var bob = el("g", { class: "bob", style: "animation-delay:-" + (i * 0.6).toFixed(1) + "s" }, g);
      el("circle", { cx: sp[0], cy: sp[1], r: 44, fill: mood === "day" ? "#fff" : c, class: "halo" }, bob);
      el("text", { x: sp[0], y: sp[1] + 2, "font-size": 50 }, bob, a.decor[i % a.decor.length]);
      function fire() {
        g.classList.remove("pop"); void g.getBoundingClientRect(); g.classList.add("pop");
        sfx.pop(); var f = a.facts[st.factIdx++ % a.facts.length]; toast(a.decor[i % a.decor.length], "Você sabia?", f);
      }
      g.addEventListener("click", fire);
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fire(); } });
    });
  }

  /* ---------- Tabuleiro ---------- */
  function openArea(k) {
    st.key = k; st.area = D.areas[k]; st.turn = 0; st.busy = false; st.quizIdx = Math.floor(Math.random() * 6); st.factIdx = 0;
    st.players = [];
    for (var i = 0; i < nPlayers; i++) st.players.push({ name: setupP[i].name, av: AVATARS[setupP[i].av], pos: 0, pts: 0, color: PCOL[i] });
    setTheme(st.area.color);
    $("gameEmoji").textContent = st.area.emoji;
    $("gameEyebrow").textContent = st.area.code + " · Tabuleiro " + st.area.layout.name;
    $("gameTitle").textContent = st.area.label;
    $("homeScreen").hidden = true; $("gameScreen").hidden = false;
    $("gameLegend").innerHTML = legendHTML(false);
    buildBoard(); updatePanel(); $("rollMsg").innerHTML = "&nbsp;"; $("rollBtn").disabled = false;
    window.scrollTo(0, 0);
  }
  function visited() { return progress[st.key] || []; }

  function buildBoard() {
    var svg = $("board"); svg.innerHTML = "";
    var a = st.area, L = a.layout, t = L.tile, mood = MOOD[st.key] || "day";
    svg.setAttribute("aria-label", "Tabuleiro " + L.name + " da área " + a.label + ", com 36 casas");
    buildScene(svg, a);
    el("path", { d: L.path, class: "track-base", stroke: "rgba(0,0,0,.12)", "stroke-width": t * 1.42, transform: "translate(0 6)" }, svg);
    el("path", { d: L.path, class: "track-base", stroke: mood === "day" ? "#ffffff" : "rgba(255,255,255,.16)", "stroke-width": t * 1.32 }, svg);
    el("path", { d: L.path, class: "track-dash", stroke: mood === "day" ? mix(a.color, "#ffffff", 0.45) : "rgba(255,255,255,.45)" }, svg);
    var tiles = el("g", {}, svg);
    L.pts.forEach(function (p, i) {
      var cell = a.cells[i], x = p[0] - t / 2, y = p[1] - t / 2, rx = t * 0.2;
      var g = el("g", { class: "tile", "data-i": i }, tiles);
      el("title", {}, g, "Casa " + i + ": " + tileName(cell));
      el("rect", { x: x, y: y + 6, width: t, height: t, rx: rx, fill: "rgba(0,0,0,.18)" }, g);
      if (cell.t === "sit") {
        el("rect", { class: "bg", x: x, y: y, width: t, height: t, rx: rx, fill: "#fff", stroke: a.color }, g);
        el("text", { x: p[0], y: p[1], "font-size": t * 0.36, fill: mix(a.color, "#000000", 0.25), class: "num" }, g, i);
        el("circle", { class: "chk", cx: x + t - 6, cy: y + 6, r: t * 0.15, fill: "#22B07D", stroke: "#fff", "stroke-width": 3, visibility: "hidden" }, g);
        el("text", { class: "chk", x: x + t - 6, y: y + 7, "font-size": t * 0.17, fill: "#fff", visibility: "hidden" }, g, "✓");
      } else if (cell.t === "esp") {
        el("rect", { class: "bg", x: x, y: y, width: t, height: t, rx: rx, fill: mix(a.color, "#000000", 0.18), stroke: mix(a.color, "#000000", 0.4) }, g);
        el("text", { x: p[0], y: p[1] - t * 0.12, "font-size": t * 0.36, class: "emo" }, g, ESP[cell.kind][0]);
        el("text", { x: p[0], y: p[1] + t * 0.29, "font-size": t * 0.13, fill: "#fff" }, g, ESP[cell.kind][1]);
      } else {
        var T = TYPE[cell.t];
        el("rect", { class: "bg", x: x, y: y, width: t, height: t, rx: rx, fill: T.fill, stroke: mix(T.fill, "#000000", 0.2) }, g);
        el("text", { x: p[0], y: p[1] + (cell.t === "denovo" ? 0 : 2), "font-size": t * (cell.t === "denovo" ? 0.42 : 0.46), fill: T.ink, class: cell.t === "denovo" ? "emo" : "" }, g, T.label);
        if (cell.t === "quiz") g.classList.add("pulse");
      }
    });
    if (!L.closed) {
      var last = L.pts[N - 1];
      var ty = last[1] + t / 2 + 34 > 985 ? last[1] - t / 2 - 18 : last[1] + t / 2 + 34;
      el("text", { x: Math.min(1060, Math.max(140, last[0])), y: ty, "text-anchor": "middle", "font-size": 22, "font-weight": 600, fill: mood === "day" ? "#465063" : "#fff", style: "font-family:Poppins,sans-serif" }, svg, "fim ↺ volta ao início");
    }
    var pg = el("g", { id: "pawns" }, svg);
    st.players.forEach(function (pl, i) {
      var g = el("g", { class: "pawn", id: "pawn" + i }, pg);
      var h = el("g", { class: "hop" }, g);
      var r = Math.max(22, t * 0.27);
      el("ellipse", { cx: 0, cy: r * 0.95, rx: r * 0.8, ry: r * 0.25, fill: "rgba(0,0,0,.25)" }, h);
      el("circle", { class: "ring", cx: 0, cy: 0, r: r, fill: pl.color }, h);
      el("text", { x: 0, y: 2, "font-size": r * 1.15, "text-anchor": "middle", "dominant-baseline": "central", style: "font-family:system-ui,'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif" }, h, pl.av);
    });
    paint();
  }
  function tileName(c) {
    if (c.t === "sit" || c.t === "esp") return c.title;
    return TYPE[c.t].name;
  }

  function pawnXY(i) {
    var L = st.area.layout, t = L.tile, p = L.pts[st.players[i].pos];
    var same = st.players.filter(function (q) { return q.pos === st.players[i].pos; });
    if (same.length === 1) return [p[0] + t * 0.32, p[1] - t * 0.42];
    var off = [[-1, -1], [1, -1], [-1, 1], [1, 1]][same.indexOf(st.players[i])];
    return [p[0] + off[0] * t * 0.36, p[1] + off[1] * t * 0.36 - t * 0.1];
  }
  function paint() {
    var v = visited(), cur = st.players[st.turn];
    Array.prototype.forEach.call($("board").querySelectorAll(".tile"), function (g) {
      var i = +g.getAttribute("data-i"), c = st.area.cells[i];
      if (c.t === "sit") {
        var seen = v.indexOf(i) > -1;
        g.querySelector("rect.bg").setAttribute("fill", seen ? mix(st.area.color, "#ffffff", 0.8) : "#fff");
        Array.prototype.forEach.call(g.querySelectorAll(".chk"), function (n) { n.setAttribute("visibility", seen ? "visible" : "hidden"); });
      }
      g.classList.toggle("here", !!cur && cur.pos === i);
    });
    st.players.forEach(function (pl, i) {
      var xy = pawnXY(i), n = $("pawn" + i);
      n.style.transform = "translate(" + xy[0] + "px," + xy[1] + "px)";
      if (i === st.turn) n.parentNode.appendChild(n);
    });
  }
  function jump(i) { var n = $("pawn" + i); n.classList.remove("jump"); void n.getBoundingClientRect(); n.classList.add("jump"); }

  function updatePanel() {
    var cur = st.players[st.turn];
    $("turnBox").innerHTML = '<span class="av" style="background:' + cur.color + '">' + cur.av + '</span><div><span class="label">Vez de</span><span class="who">' + esc(cur.name) + '</span></div>';
    var n = seenCount(st.key);
    $("progNum").textContent = n + " / 24";
    $("progBar").style.width = (n / 24 * 100) + "%";
    var ranked = st.players.slice().sort(function (x, y) { return y.pts - x.pts; });
    var lead = ranked[0].pts > 0 && (ranked.length === 1 || ranked[0].pts > ranked[1].pts) ? ranked[0] : null;
    var ul = $("playersList"); ul.innerHTML = "";
    st.players.forEach(function (pl, i) {
      var li = document.createElement("li");
      if (i === st.turn) li.className = "active";
      li.innerHTML = '<span class="av" style="background:' + pl.color + '">' + pl.av + '</span><span>' + esc(pl.name) + (pl === lead && st.players.length > 1 ? " 👑" : "") + '<small>Casa ' + pl.pos + '</small></span><span class="pts">' + pl.pts + '<em>pts</em></span>';
      ul.appendChild(li);
    });
  }

  /* ---------- Movimento ---------- */
  function roll() {
    if (st.busy) return; st.busy = true; $("rollBtn").disabled = true;
    var dice = $("dice"); dice.classList.add("rolling"); sfx.roll();
    var spins = 0, iv = setInterval(function () {
      dice.dataset.face = 1 + Math.floor(Math.random() * 6);
      if (++spins > 8) {
        clearInterval(iv);
        var n = 1 + Math.floor(Math.random() * 6);
        dice.dataset.face = n; dice.classList.remove("rolling");
        var pl = st.players[st.turn];
        $("rollMsg").textContent = pl.av + " " + pl.name + " tirou " + n + "!";
        move(n, 1, function (lapped) { land(st.players[st.turn].pos, lapped, true); });
      }
    }, 70);
  }
  function move(n, dir, done) {
    var pl = st.players[st.turn], steps = 0, lapped = false;
    var mv = setInterval(function () {
      if (dir > 0) { pl.pos = (pl.pos + 1) % N; if (pl.pos === 0) lapped = true; }
      else { if (pl.pos === 0) { steps = n; } else pl.pos--; }
      jump(st.turn); paint(); sfx.step();
      if (++steps >= n) { clearInterval(mv); setTimeout(function () { done(lapped); }, 300); }
    }, 230);
  }
  function addPts(n) { st.players[st.turn].pts += n; updatePanel(); }

  function land(pos, lapped, chain) {
    var c = st.area.cells[pos];
    if (lapped) { addPts(3); toast("🏁", "Volta completa!", st.players[st.turn].name + " ganhou 3 pontos por completar a volta.", 3500); }
    var after = function (extra) { if (lapped) showLap(extra); else nextTurn(extra); };
    if (c.t === "sit" || c.t === "esp") return showCard(pos, after);
    if (!chain) { toast(TYPE[c.t].icon, TYPE[c.t].name, "Casa de ação alcançada por atalho: vale só uma vez por jogada.", 3000); return after(false); }
    if (c.t === "quiz") return showQuiz(after);
    showAction(c.t, after);
  }

  /* ---------- Cartas ---------- */
  function openCard(html, topColor) {
    var card = $("card");
    card.style.setProperty("--ctop", topColor || "var(--area)");
    card.innerHTML = html;
    $("cardOverlay").hidden = false; card.scrollTop = 0; card.focus();
  }
  function closeCard() { stopSpeech(); $("cardOverlay").hidden = true; }
  function cardTop(emoji, eyebrow, title) {
    return '<div class="card-top"><span class="ce" aria-hidden="true">' + emoji + '</span><div><p class="eyebrow">' + esc(eyebrow) + '</p><h3 id="cardTitle">' + esc(title) + '</h3></div></div>';
  }
  function planaltoLink(url, rotulo) {
    var m = /^Art\. ([\d.]+)º?(?:[,\s]|$)/.exec(rotulo);
    return m ? url + "#art" + m[1].replace(/\./g, "") : url;
  }
  function lawBlock(r) {
    var law = D.laws[r.lei];
    var h = '<div class="law"><div class="law-ref"><b>' + esc(law.sigla) + ' · ' + esc(r.rotulo) + '</b><span>' + esc(law.nome) + '</span></div><blockquote>';
    r.texto.forEach(function (p) { h += '<p>' + esc(p) + '</p>'; });
    h += '</blockquote><div class="links">';
    if (law.planalto) h += '<a href="' + esc(planaltoLink(law.planalto, r.rotulo)) + '" target="_blank" rel="noopener">Texto oficial · Planalto</a>';
    else if (law.oficial) h += '<a href="' + esc(law.oficial) + '" target="_blank" rel="noopener">Texto oficial · normas.leg.br</a>';
    if (law.repo) h += '<a href="' + esc(law.repo) + '" target="_blank" rel="noopener">Repositório de leis</a>';
    return h + '</div></div>';
  }
  function showCard(i, after) {
    var c = st.area.cells[i], pl = st.players[st.turn], h;
    if (c.t === "esp") {
      h = cardTop(ESP[c.kind][0], st.area.label + " · Casa especial", c.title) + '<div class="card-body"><p>' + esc(c.text) + '</p>';
      if (c.list) h += '<ul class="bullets">' + c.list.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>";
      if (c.legal) h += '<p class="basis">' + esc(c.legal) + '</p>';
    } else {
      h = cardTop(st.area.emoji, st.area.label + " · Casa " + i, c.title) + '<div class="card-body">';
      h += '<p class="affirm"><small>A afirmação</small>“' + esc(c.sit) + '”</p>';
      h += '<div class="sec"><span class="label">Seus direitos</span><ol class="rights">' + c.steps.map(function (x) { return "<li><span>" + esc(x) + "</span></li>"; }).join("") + "</ol></div>";
      h += '<div class="where"><span class="label">A quem recorrer</span>' + esc(c.where) + '</div>';
      if (c.refs && c.refs.length) h += '<div class="sec"><span class="label">O que diz a lei</span>' + c.refs.map(lawBlock).join("") + '</div>';
      if (c.nota) h += '<p class="note"><b>Atualização:</b> ' + esc(c.nota) + '</p>';
      h += '<p class="basis"><b>Base legal:</b> ' + esc(c.legal) + '</p>';
    }
    h += '<div class="card-foot"><span class="gain">+1 ponto para ' + esc(pl.av + " " + pl.name) + '</span>' + listenBtn() + '<button type="button" class="btn primary" id="closeCard">Entendi</button></div></div>';
    openCard(h); sfx.card();
    var cardParts = function () {
      var cd = $("card");
      if (c.t === "esp") return [{ v: 1, text: c.title + ".", el: cd.querySelector(".card-top") }, { v: 2, text: c.text + " " + (c.list || []).join(". ") + ". " + (c.legal || ""), el: cd.querySelector(".card-body") }];
      return [
        { v: 1, text: "Casa " + i + ". " + c.title + ". " + c.sit, el: cd.querySelector(".affirm") },
        { v: 2, text: "Seus direitos. " + c.steps.join(" "), el: cd.querySelector(".rights") },
        { v: 2, text: "A quem recorrer: " + c.where, el: cd.querySelector(".where") },
        { v: 2, text: (c.nota ? "Atualização: " + c.nota + " " : "") + "Base legal: " + c.legal, el: cd.querySelector(".basis") }
      ];
    };
    bindListen(cardParts); autoNarrate(cardParts());
    if (c.t === "sit") { var v = visited(); if (v.indexOf(i) < 0) { v.push(i); progress[st.key] = v; store.set("tj3_progress", progress); } }
    $("closeCard").onclick = function () { closeCard(); addPts(1); paint(); updatePanel(); if (seenCount(st.key) === 24 && !st.allDone) { st.allDone = true; confetti([st.area.color, "#FFC23D", "#22B07D"]); toast("🏆", "Área completa!", "Vocês descobriram os 24 direitos de " + st.area.label + ".", 5000); } after(false); };
    paint(); updatePanel();
  }

  function showQuiz(after) {
    var a = st.area, q = a.quiz[st.quizIdx++ % a.quiz.length], pl = st.players[st.turn];
    var h = cardTop("❓", "Verdade ou Mito? · vale 2 pontos", "Quiz de " + a.label) +
      '<div class="card-body"><p class="quiz-q">“' + esc(q.q) + '”</p>' +
      '<div class="quiz-btns"><button type="button" class="qb v" data-a="1"><span>👍</span>Verdade</button><button type="button" class="qb m" data-a="0"><span>🙅</span>Mito</button></div>' +
      '<div id="quizRes"></div><div class="card-foot" id="quizFoot" hidden><button type="button" class="btn primary" id="closeCard">Continuar</button></div></div>';
    openCard(h, "#E0A21A");
    autoNarrate([{ v: 1, text: "Verdade ou mito? " + q.q, el: $("card").querySelector(".quiz-q") }]);
    Array.prototype.forEach.call($("card").querySelectorAll(".qb"), function (b) {
      b.addEventListener("click", function () {
        var ans = b.dataset.a === "1", ok = ans === q.a;
        Array.prototype.forEach.call($("card").querySelectorAll(".qb"), function (x) { x.disabled = true; });
        b.classList.add("chosen");
        $("quizRes").innerHTML = '<div class="quiz-res ' + (ok ? "ok" : "no") + '"><b>' + (ok ? "Acertou! +2 pontos" : "Não foi dessa vez") + '</b>É ' + (q.a ? "VERDADE" : "MITO") + '. ' + esc(q.exp) + '</div>';
        $("quizFoot").hidden = false;
        if (ok) { addPts(2); sfx.ok(); confetti(); } else sfx.no();
        autoNarrate([{ v: 2, text: (ok ? "Acertou! Mais dois pontos. " : "Não foi dessa vez. ") + "É " + (q.a ? "verdade" : "mito") + ". " + q.exp, el: $("quizRes") }]);
        $("closeCard").focus();
        $("closeCard").onclick = function () { closeCard(); after(false); };
      });
    });
  }

  function showAction(type, after) {
    var T = TYPE[type], a = st.area, pl = st.players[st.turn];
    var txt = { avance: a.acts[0], volte: a.acts[1], denovo: a.acts[2], bonus: a.acts[3] }[type];
    var big = { avance: "+3 casas", volte: "−2 casas", denovo: "🎲 de novo", bonus: "+2 pontos" }[type];
    var h = cardTop(T.icon, "Casa de ação", T.name) + '<div class="card-body"><p class="act-big" style="color:' + mix(T.fill, "#000000", 0.15) + '">' + big + '</p><p style="text-align:center;margin:0;font-size:1.05rem">' + esc(txt) + '</p><div class="card-foot"><button type="button" class="btn primary" id="closeCard">' + (type === "avance" ? "Avançar" : type === "volte" ? "Voltar" : type === "denovo" ? "Rolar de novo" : "Pegar o bônus") + '</button></div></div>';
    openCard(h, T.fill);
    if (type === "volte") sfx.no(); else sfx.bonus();
    autoNarrate([{ v: 1, text: T.name + "!", el: $("card").querySelector(".act-big") }, { v: 2, text: txt }]);
    $("closeCard").onclick = function () {
      closeCard();
      if (type === "avance") move(3, 1, function (lapped) { land(pl.pos, lapped, false); });
      else if (type === "volte") move(2, -1, function () { land(pl.pos, false, false); });
      else if (type === "denovo") after(true);
      else { addPts(2); confetti([T.fill, "#FFC23D"]); after(false); }
    };
  }

  function podiumHTML() {
    var r = st.players.slice().sort(function (x, y) { return y.pts - x.pts; });
    var medals = ["🥇", "🥈", "🥉", "4º"];
    return '<ol class="podium">' + r.map(function (p, i) { return '<li><span class="pos">' + medals[i] + '</span><span class="av" style="background:' + p.color + '">' + p.av + '</span><span>' + esc(p.name) + '</span><span class="pts">' + p.pts + '</span></li>'; }).join("") + '</ol>';
  }
  function showLap(extra) {
    var pl = st.players[st.turn];
    var h = cardTop("🏁", "Volta completa", pl.name + " completou a volta!") + '<div class="card-body"><p>' + seenCount(st.key) + ' de 24 direitos de <b>' + esc(st.area.label) + '</b> já foram descobertos. Veja o placar:</p>' + podiumHTML() +
      '<div class="card-foot"><button type="button" class="btn ghost" id="lapBack">Trocar de área</button><button type="button" class="btn primary" id="closeCard">Continuar jogando</button></div></div>';
    openCard(h); confetti([st.area.color, "#FFC23D", "#22B07D", "#3F8CFF"]); sfx.ok();
    autoNarrate([{ v: 1, text: pl.name + " completou a volta!" }, { v: 2, text: "Ganhou três pontos. Veja o placar." }]);
    $("closeCard").onclick = function () { closeCard(); nextTurn(extra); };
    $("lapBack").onclick = function () { closeCard(); st.busy = false; goHome(); };
  }

  function nextTurn(extra) {
    if (!extra) st.turn = (st.turn + 1) % st.players.length;
    else toast("🎲", "Jogue de novo", st.players[st.turn].name + " rola o dado outra vez.", 2500);
    st.busy = false; $("rollBtn").disabled = false;
    paint(); updatePanel(); $("rollBtn").focus();
  }

  function goHome() {
    stopSpeech();
    $("gameScreen").hidden = true; $("homeScreen").hidden = false; setTheme(null);
    renderSetup(); renderHome(); window.scrollTo(0, 0); fitTitle();
  }

  $("rollBtn").addEventListener("click", roll);
  $("backBtn").addEventListener("click", function () { sfx.pop(); goHome(); });
  $("resetBtn").addEventListener("click", function () {
    attended++; store.set("tj3_attended", attended); $("attendCount").textContent = attended;
    progress = {}; store.set("tj3_progress", progress);
    toast("🙌", "Obrigado por jogar!", "Tabuleiro pronto para o próximo visitante.", 3000);
    goHome();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !$("cardOverlay").hidden) { var b = $("closeCard"); if (b && (!$("quizFoot") || !$("quizFoot").hidden)) b.click(); }
    if ((e.key === " " || e.key === "Enter") && !$("gameScreen").hidden && $("cardOverlay").hidden && (document.activeElement === document.body || document.activeElement === $("rollBtn"))) { e.preventDefault(); roll(); }
  });
  window.addEventListener("resize", fitTitle);

  $("tileLegend").innerHTML = legendHTML(true);
  heroDeco(); renderSetup(); renderHome(); fitTitle();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitTitle);

  /* Atalhos: ?area=penal abre o tabuleiro; &casa=5 abre a carta da casa 5 */
  try {
    var q = new URLSearchParams(location.search), qa = q.get("area");
    if (qa && D.areas[qa]) {
      openArea(qa);
      var qc = parseInt(q.get("casa"), 10), qq = parseInt(q.get("q"), 10);
      if (!isNaN(qq)) st.quizIdx = qq;
      if (qc >= 0 && qc < N) {
        st.players[0].pos = qc; paint(); st.busy = true; $("rollBtn").disabled = true;
        var cc = st.area.cells[qc], fin = function () { st.busy = false; $("rollBtn").disabled = false; updatePanel(); };
        if (cc.t === "sit" || cc.t === "esp") showCard(qc, fin); else if (cc.t === "quiz") showQuiz(fin); else showAction(cc.t, fin);
      }
    }
  } catch (e) {}
})();
