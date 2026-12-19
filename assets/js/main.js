/* ==========================================================
   Scripts communs du portfolio : navigation, lecture, onglets,
   quiz, filtre de tableau et graphique de RUL
   ========================================================== */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---- Menu burger et liste déroulante des sections ---- */
  function initNav() {
    var burger = $('.burger');
    var nav = $('.nav');
    var dropBtn = $('.dropdown > button');
    var dropMenu = $('.dropdown-menu');

    function closeDrop() {
      if (!dropBtn) return;
      dropMenu.classList.remove('open');
      dropBtn.setAttribute('aria-expanded', 'false');
    }

    if (burger && nav) {
      burger.addEventListener('click', function () {
        var open = nav.classList.toggle('open');
        burger.setAttribute('aria-expanded', String(open));
      });
    }
    if (dropBtn && dropMenu) {
      dropBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = dropMenu.classList.toggle('open');
        dropBtn.setAttribute('aria-expanded', String(open));
      });
      document.addEventListener('click', function (e) {
        if (!dropMenu.contains(e.target)) closeDrop();
      });
    }
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      closeDrop();
      if (nav && nav.classList.contains('open')) {
        nav.classList.remove('open');
        if (burger) { burger.setAttribute('aria-expanded', 'false'); burger.focus(); }
      }
    });
  }

  /* ---- Barre de progression de lecture ---- */
  function initProgress() {
    var bar = $('.progress span');
    if (!bar) return;
    function update() {
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
    }
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---- Sommaire latéral généré à partir des titres h2 ---- */
  function initToc() {
    var toc = $('.toc ol');
    var heads = $$('.prose h2[id]');
    if (!toc || !heads.length) return;
    heads.forEach(function (h) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = '#' + h.id;
      a.textContent = h.textContent;
      li.appendChild(a);
      toc.appendChild(li);
    });
    if (!('IntersectionObserver' in window)) return;
    var links = $$('a', toc);
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (l) { l.classList.toggle('active', l.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-20% 0px -70% 0px' });
    heads.forEach(function (h) { io.observe(h); });
  }

  /* ---- Onglets accessibles (flèches gauche et droite) ---- */
  function initTabs() {
    $$('.tabs').forEach(function (box) {
      var tabs = $$('[role="tab"]', box);
      var panels = $$('[role="tabpanel"]', box);
      function select(i, focus) {
        tabs.forEach(function (t, k) {
          var on = k === i;
          t.setAttribute('aria-selected', String(on));
          t.tabIndex = on ? 0 : -1;
          panels[k].hidden = !on;
        });
        if (focus) tabs[i].focus();
      }
      tabs.forEach(function (t, i) {
        t.addEventListener('click', function () { select(i, false); });
        t.addEventListener('keydown', function (e) {
          if (e.key === 'ArrowRight') { e.preventDefault(); select((i + 1) % tabs.length, true); }
          if (e.key === 'ArrowLeft') { e.preventDefault(); select((i - 1 + tabs.length) % tabs.length, true); }
        });
      });
      select(0, false);
    });
  }

  /* ---- Quiz à correction immédiate ---- */
  function initQuiz() {
    $$('.quiz-q').forEach(function (q) {
      var good = q.getAttribute('data-answer');
      var fb = $('.quiz-fb', q);
      $$('input[type="radio"]', q).forEach(function (inp) {
        inp.addEventListener('change', function () {
          $$('label', q).forEach(function (l) { l.classList.remove('ok', 'ko'); });
          var label = inp.closest('label');
          var right = inp.value === good;
          label.classList.add(right ? 'ok' : 'ko');
          if (!right) {
            var goodInput = $('input[value="' + good + '"]', q);
            if (goodInput) goodInput.closest('label').classList.add('ok');
          }
          if (fb) fb.textContent = (right ? 'Correct. ' : 'Pas tout à fait. ') + (q.getAttribute('data-explain') || '');
        });
      });
    });
  }

  /* ---- Filtre de tableau (texte et catégorie) ---- */
  function initTableFilter() {
    $$('[data-filter-table]').forEach(function (box) {
      var table = $(box.getAttribute('data-filter-table'));
      if (!table) return;
      var input = $('input[type="search"]', box);
      var select = $('select', box);
      var rows = $$('tbody tr', table);
      function apply() {
        var term = input ? input.value.trim().toLowerCase() : '';
        var cat = select ? select.value : '';
        rows.forEach(function (r) {
          var okText = !term || r.textContent.toLowerCase().indexOf(term) !== -1;
          var okCat = !cat || r.getAttribute('data-cat') === cat;
          r.hidden = !(okText && okCat);
        });
      }
      if (input) input.addEventListener('input', apply);
      if (select) select.addEventListener('change', apply);
    });
  }

  /* ---- Graphique illustratif de la durée de vie résiduelle (SVG) ---- */
  function initRulChart() {
    var host = $('#rul-chart');
    if (!host) return;
    var W = 640, H = 300, m = { l: 52, r: 20, t: 20, b: 44 };
    var n = 60, cut = 38, threshold = 0.25;
    var pts = [], seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647 - 0.5; }
    for (var i = 0; i <= n; i++) {
      var t = i / n;
      pts.push(1 - 0.78 * Math.pow(t, 1.6) + rnd() * 0.035);
    }
    function sx(i) { return m.l + (i / n) * (W - m.l - m.r); }
    function sy(v) { return m.t + (1 - v) * (H - m.t - m.b); }
    var line = '';
    for (var k = 0; k <= cut; k++) line += (k ? 'L' : 'M') + sx(k).toFixed(1) + ' ' + sy(pts[k]).toFixed(1);
    var a = pts[cut], b = pts[cut - 8];
    var slope = (a - b) / 8;
    var iEnd = Math.min(n + 10, cut + Math.ceil((a - threshold) / -slope));
    var pred = 'M' + sx(cut).toFixed(1) + ' ' + sy(a).toFixed(1) + 'L' + sx(iEnd).toFixed(1) + ' ' + sy(a + slope * (iEnd - cut)).toFixed(1);
    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Indicateur de santé mesuré, prédiction et seuil de défaillance">' +
      '<line x1="' + m.l + '" y1="' + sy(threshold) + '" x2="' + (W - m.r) + '" y2="' + sy(threshold) + '" stroke="#F28C28" stroke-dasharray="6 5" stroke-width="2"/>' +
      '<text x="' + (W - m.r) + '" y="' + (sy(threshold) - 7) + '" text-anchor="end" font-size="12" fill="#B35F0E">Seuil de défaillance</text>' +
      '<path d="' + line + '" fill="none" stroke="#0B2545" stroke-width="2.4"/>' +
      '<path d="' + pred + '" fill="none" stroke="#0FA3B1" stroke-width="2.6" stroke-dasharray="7 5"/>' +
      '<line x1="' + sx(cut) + '" y1="' + m.t + '" x2="' + sx(cut) + '" y2="' + (H - m.b) + '" stroke="#5B6675" stroke-width="1" stroke-dasharray="2 4"/>' +
      '<text x="' + (sx(cut) - 6) + '" y="' + (m.t + 12) + '" text-anchor="end" font-size="12" fill="#5B6675">Instant de prédiction</text>' +
      '<line x1="' + m.l + '" y1="' + (H - m.b) + '" x2="' + (W - m.r) + '" y2="' + (H - m.b) + '" stroke="#5B6675"/>' +
      '<line x1="' + m.l + '" y1="' + m.t + '" x2="' + m.l + '" y2="' + (H - m.b) + '" stroke="#5B6675"/>' +
      '<text x="' + ((W + m.l) / 2) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="12" fill="#5B6675">Temps de fonctionnement (cycles)</text>' +
      '<text transform="translate(14 ' + (H / 2) + ') rotate(-90)" text-anchor="middle" font-size="12" fill="#5B6675">Indicateur de santé (normalisé)</text>' +
      '</svg>';
    host.innerHTML = svg;
  }

  /* ---- Carrousel « L'équipe du projet » (défilement automatique, flèches, clavier) ---- */
  function initStage() {
    var stage = $('.stage');
    if (!stage) return;
    var slides = $$('.slide', stage), dotBox = $('.dots', stage);
    slides.forEach(function () { dotBox.appendChild(document.createElement('i')); });
    var dots = $$('i', dotBox);
    var chipBox = $('.chips');
    var chips = slides.map(function (s, k) {
      var c = document.createElement('button');
      c.type = 'button'; c.textContent = s.dataset.first;
      c.addEventListener('click', function () { show(k); play(); });
      if (chipBox) chipBox.appendChild(c);
      return c;
    });
    var last = $('.cap-last', stage), meta = $('.cap-meta', stage), count = $('.cap-count', stage);
    var cur = 0, timer = null;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function show(i) {
      cur = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) {
        s.classList.toggle('is-active', k === cur);
        s.classList.toggle('is-prev', k === (cur - 1 + slides.length) % slides.length);
      });
      dots.forEach(function (d, k) { d.classList.toggle('on', k === cur); });
      var d = slides[cur].dataset;
      last.textContent = d.last;
      meta.textContent = d.first + ' · ' + d.role;
      count.textContent = ('0' + (cur + 1)).slice(-2) + ' / ' + ('0' + slides.length).slice(-2);
      chips.forEach(function (c, k) { c.setAttribute('aria-pressed', String(k === cur)); });
      var set = function (id, v) { var e = document.getElementById(id); if (e) e.textContent = v; };
      set('mp-title', d.title); set('mp-name', d.full); set('mp-section', d.section); set('mp-case', d.case); set('mp-mission', d.mission);
    }
    function play() { if (!reduce) { stop(); timer = setInterval(function () { show(cur + 1); }, 4000); } }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    $('.stage-prev', stage).addEventListener('click', function () { show(cur - 1); play(); });
    $('.stage-next', stage).addEventListener('click', function () { show(cur + 1); play(); });
    stage.addEventListener('mouseenter', stop);
    stage.addEventListener('mouseleave', play);
    stage.addEventListener('focusin', stop);
    stage.addEventListener('focusout', play);
    stage.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(cur - 1);
      if (e.key === 'ArrowRight') show(cur + 1);
    });
    show(0);
    play();
  }

  document.addEventListener('DOMContentLoaded', function () {
    initNav();
    initProgress();
    initToc();
    initTabs();
    initQuiz();
    initTableFilter();
    initRulChart();
    initStage();
  });
})();

/* Lecture YouTube : iframe si le site est servi en http(s), sinon ouverture sur YouTube */
document.addEventListener('click', function (e) {
  var b = e.target.closest ? e.target.closest('.yt-play') : null;
  if (!b) return;
  var box = b.parentNode, id = box.getAttribute('data-yt');
  if (!/^https?:$/.test(location.protocol)) { window.open('https://www.youtube.com/watch?v=' + id, '_blank', 'noopener'); return; }
  var f = document.createElement('iframe');
  f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0';
  f.title = box.getAttribute('data-title') || 'Vidéo YouTube';
  f.allow = 'accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen';
  f.setAttribute('allowfullscreen', ''); f.referrerPolicy = 'strict-origin-when-cross-origin';
  box.innerHTML = ''; box.appendChild(f);
});
