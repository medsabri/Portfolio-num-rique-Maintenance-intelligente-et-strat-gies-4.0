/* ==========================================================
   Graphiques du portfolio (Chart.js, fichier local, aucun CDN)
   Les valeurs reprennent celles des tableaux de chaque section.
   Les courbes « simulées » ou « schématiques » sont signalées
   comme telles dans la légende de la figure.
   ========================================================== */
(function () {
  'use strict';
  if (typeof Chart === 'undefined') return;

  var C = { navy: '#0B2545', teal: '#0FA3B1', tealB: '#2CC4D2', orange: '#F28C28', gold: '#F2B63C', grey: '#8A97A6', red: '#D1495B' };
  var fr = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 3 });

  Chart.defaults.locale = 'fr-FR';
  Chart.defaults.font.family = '"Lato", system-ui, sans-serif';
  Chart.defaults.font.size = 13;
  Chart.defaults.color = '#1F2937';
  Chart.defaults.maintainAspectRatio = false;
  Chart.defaults.animation.duration = 900;
  Chart.defaults.plugins.legend.labels.usePointStyle = true;
  Chart.defaults.plugins.tooltip.callbacks.label = function (ctx) {
    var v = ctx.parsed.y !== undefined && ctx.chart.options.indexAxis !== 'y' ? ctx.parsed.y : ctx.parsed.x;
    return ' ' + ctx.dataset.label + ' : ' + fr.format(v);
  };

  function axisTitle(text) { return { display: true, text: text, color: '#5B6675' }; }
  function grid() { return { color: 'rgba(11,37,69,.08)' }; }

  /* Plugin : barres d’erreur (moyenne ± écart-type) */
  var errorBars = {
    id: 'errorBars',
    afterDatasetsDraw: function (chart) {
      var ds = chart.data.datasets[0];
      if (!ds.err) return;
      var meta = chart.getDatasetMeta(0), ctx = chart.ctx, y = chart.scales.y;
      ctx.save();
      ctx.strokeStyle = C.navy; ctx.lineWidth = 2;
      meta.data.forEach(function (bar, i) {
        var lo = y.getPixelForValue(ds.data[i] - ds.err[i]);
        var hi = y.getPixelForValue(ds.data[i] + ds.err[i]);
        ctx.beginPath();
        ctx.moveTo(bar.x, lo); ctx.lineTo(bar.x, hi);
        ctx.moveTo(bar.x - 7, lo); ctx.lineTo(bar.x + 7, lo);
        ctx.moveTo(bar.x - 7, hi); ctx.lineTo(bar.x + 7, hi);
        ctx.stroke();
      });
      ctx.restore();
    }
  };

  /* Générateur pseudo-aléatoire reproductible */
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647 - 0.5; }; }

  /* Spectre d’amplitude par transformée de Fourier discrète */
  function spectrum(sig, fs, fmax) {
    var N = sig.length, out = [], kmax = Math.floor(fmax * N / fs);
    for (var k = 1; k <= kmax; k++) {
      var re = 0, im = 0;
      for (var n = 0; n < N; n++) {
        var a = 2 * Math.PI * k * n / N;
        re += sig[n] * Math.cos(a); im -= sig[n] * Math.sin(a);
      }
      out.push({ x: k * fs / N, y: 2 * Math.sqrt(re * re + im * im) / N });
    }
    return out;
  }

  var charts = {};

  /* ---------------- Section 1 ---------------- */
  charts['c1-baignoire'] = function () {
    var t = [], jeun = [], util = [], usure = [], tot = [];
    for (var i = 0; i <= 100; i += 2) {
      var a = 2.4 * Math.exp(-i / 7), b = 0.35, c = 0.35 * Math.pow(i / 72, 6);
      t.push(i); jeun.push(a); util.push(b); usure.push(c); tot.push(a + b + c);
    }
    return { type: 'line', data: { labels: t, datasets: [
      { label: 'Défauts de jeunesse', data: jeun, borderColor: C.orange, borderDash: [6, 4], pointRadius: 0, borderWidth: 2 },
      { label: 'Pannes aléatoires', data: util, borderColor: C.teal, borderDash: [6, 4], pointRadius: 0, borderWidth: 2 },
      { label: 'Usure', data: usure, borderColor: C.grey, borderDash: [6, 4], pointRadius: 0, borderWidth: 2 },
      { label: 'Taux de défaillance total', data: tot, borderColor: C.navy, pointRadius: 0, borderWidth: 3.5, tension: .3 }
    ] }, options: { scales: {
      x: { title: axisTitle('Temps de service (échelle relative)'), grid: grid(), ticks: { maxTicksLimit: 6 } },
      y: { title: axisTitle('Taux de défaillance λ(t) (unité relative)'), min: 0, max: 3, grid: grid() } },
      plugins: { tooltip: { enabled: false } } } };
  };

  charts['c1-amdec'] = function () {
    return { type: 'bar', data: { labels: ['Bobinage du moteur', 'Roulement du moteur', 'Garniture mécanique'], datasets: [
      { label: 'Fréquence F', data: [2, 4, 3], backgroundColor: C.tealB },
      { label: 'Gravité G', data: [4, 3, 2], backgroundColor: C.gold },
      { label: 'Détectabilité D', data: [4, 2, 2], backgroundColor: C.grey },
      { label: 'Criticité C = F × G × D', data: [32, 24, 12], backgroundColor: C.navy }
    ] }, options: { indexAxis: 'y', scales: {
      x: { title: axisTitle('Note (échelle de l’AMDEC) ou criticité'), grid: grid(), beginAtZero: true },
      y: { grid: { display: false } } } } };
  };

  /* ---------------- Section 2 ---------------- */
  charts['c2-temps'] = function () {
    return { type: 'bar', data: { labels: ['TT temps total', 'TO temps d’ouverture', 'TR temps requis', 'TF temps de fonctionnement', 'TN temps net', 'TU temps utile'], datasets: [
      { label: 'Minutes', data: [1440, 540, 480, 420, 415, 410], backgroundColor: [C.navy, '#1d4a7a', C.teal, C.tealB, C.gold, C.orange] }
    ] }, options: { indexAxis: 'y', plugins: { legend: { display: false } }, scales: {
      x: { title: axisTitle('Durée (minutes)'), grid: grid(), beginAtZero: true },
      y: { grid: { display: false } } } } };
  };

  charts['c2-indicateurs'] = function () {
    return { type: 'bar', data: { labels: ['TRS', 'TRG', 'TRE', 'Disponibilité (requis)', 'Performance', 'Qualité'], datasets: [
      { label: 'Valeur (%)', data: [85.42, 75.93, 28.47, 87.5, 98.81, 98.8], backgroundColor: [C.navy, C.teal, C.grey, C.tealB, C.gold, C.orange] }
    ] }, options: { plugins: { legend: { display: false } }, scales: {
      y: { title: axisTitle('Pourcentage (%)'), min: 0, max: 100, grid: grid() },
      x: { grid: { display: false } } } } };
  };

  /* ---------------- Section 3 ---------------- */
  charts['c3-pareto'] = function () {
    return { type: 'bar', data: { labels: ['Roulement', 'Capteur', 'Bande', 'Réglage', 'Pièces', 'Autres'], datasets: [
      { type: 'bar', label: 'Minutes d’arrêt', data: [48, 30, 18, 12, 8, 4], backgroundColor: C.teal, yAxisID: 'y' },
      { type: 'line', label: 'Part cumulée (%)', data: [40, 65, 80, 90, 97, 100], borderColor: C.orange, backgroundColor: C.orange, borderWidth: 3, pointRadius: 5, yAxisID: 'y2' },
      { type: 'line', label: 'Seuil indicatif de 80 %', data: [80, 80, 80, 80, 80, 80], borderColor: C.red, borderDash: [6, 5], borderWidth: 1.5, pointRadius: 0, yAxisID: 'y2' }
    ] }, options: { scales: {
      y: { title: axisTitle('Minutes d’arrêt'), beginAtZero: true, grid: grid() },
      y2: { position: 'right', min: 0, max: 100, title: axisTitle('Part cumulée (%)'), grid: { drawOnChartArea: false } },
      x: { grid: { display: false } } } } };
  };

  charts['c3-trs'] = function () {
    return { type: 'bar', data: { labels: ['Disponibilité', 'Performance', 'Qualité', 'TRS'], datasets: [
      { label: 'Avant', data: [75, 90, 95, 64.13], backgroundColor: C.grey },
      { label: 'Après (scénario)', data: [89.58, 96.28, 97.15, 83.79], backgroundColor: C.teal }
    ] }, options: { scales: {
      y: { title: axisTitle('Pourcentage (%)'), min: 0, max: 100, grid: grid() }, x: { grid: { display: false } } } } };
  };

  charts['c3-cp'] = function () {
    return { type: 'bar', data: { labels: ['Cp', 'Cpk'], datasets: [
      { label: 'Avant', data: [0.95, 0.57], backgroundColor: C.grey },
      { label: 'Après', data: [1.67, 1.5], backgroundColor: C.navy }
    ] }, options: { scales: {
      y: { title: axisTitle('Indice de capabilité'), beginAtZero: true, grid: grid() }, x: { grid: { display: false } } } } };
  };

  /* ---------------- Section 4 ---------------- */
  charts['c4-spectre'] = function () {
    var fs = 2048, N = 1024, r1 = rng(11), r2 = rng(23), sain = [], defaut = [];
    for (var n = 0; n < N; n++) {
      var t = n / fs;
      var base = 1.0 * Math.sin(2 * Math.PI * 30 * t) + 0.35 * Math.sin(2 * Math.PI * 60 * t);
      sain.push(base + 0.12 * r1());
      /* défaut simulé : raies à 107 Hz et 214 Hz, modulées à 30 Hz, plancher de bruit plus élevé */
      var m = 1 + 0.8 * Math.cos(2 * Math.PI * 30 * t);
      defaut.push(base + 0.55 * m * Math.sin(2 * Math.PI * 107 * t) + 0.3 * m * Math.sin(2 * Math.PI * 214 * t) + 0.3 * r2());
    }
    return { type: 'line', data: { datasets: [
      { label: 'Machine saine (simulée)', data: spectrum(sain, fs, 300), borderColor: C.teal, borderWidth: 2, pointRadius: 0, parsing: false },
      { label: 'Défaut de roulement (simulé)', data: spectrum(defaut, fs, 300), borderColor: C.orange, borderWidth: 2, pointRadius: 0, parsing: false }
    ] }, options: { scales: {
      x: { type: 'linear', title: axisTitle('Fréquence (Hz)'), min: 0, max: 300, grid: grid() },
      y: { title: axisTitle('Amplitude (unité arbitraire)'), beginAtZero: true, grid: grid() } },
      interaction: { mode: 'nearest', intersect: false, axis: 'x' },
      plugins: { tooltip: { callbacks: { title: function (it) { return fr.format(Math.round(it[0].parsed.x)) + ' Hz'; }, label: function (c) { return ' ' + c.dataset.label + ' : ' + fr.format(+c.parsed.y.toFixed(3)); } } } } } };
  };

  /* ---------------- Section 5 ---------------- */
  charts['c5-modeles'] = function () {
    return { type: 'bar', data: { labels: ['Ridge', 'SVR (RBF)', 'Random Forest', 'Gradient Boosting', 'MLP (64-64)'], datasets: [
      { label: 'MAE (cycles)', data: [9.99, 9.88, 9.27, 9.31, 9.85], backgroundColor: C.teal },
      { label: 'RMSE (cycles)', data: [13.49, 14.52, 13.05, 12.76, 14.10], backgroundColor: C.navy }
    ] }, options: { scales: {
      y: { title: axisTitle('Erreur (cycles)'), beginAtZero: true, grid: grid() }, x: { grid: { display: false } } } } };
  };

  charts['c5-cv'] = function () {
    return { type: 'bar', plugins: [errorBars], data: { labels: ['Ridge', 'SVR (RBF)', 'Random Forest', 'Gradient Boosting', 'MLP (64-64)'], datasets: [
      { label: 'RMSE en validation croisée (5 plis)', data: [13.71, 13.80, 13.43, 13.03, 14.13], err: [0.89, 1.31, 0.87, 0.99, 1.06],
        backgroundColor: [C.grey, C.grey, C.grey, C.teal, C.grey] }
    ] }, options: { plugins: { legend: { display: false } }, scales: {
      y: { title: axisTitle('RMSE (cycles), moyenne ± écart-type'), min: 10, max: 16, grid: grid() }, x: { grid: { display: false } } } } };
  };

  /* ---------------- Section 6 ---------------- */
  charts['c6-reference'] = function () {
    var pts = [], P;
    for (P = 60000; P <= 120000; P += 10000) pts.push({ x: P, y: 20000 + P });
    return { type: 'scatter', data: { datasets: [
      { type: 'line', label: 'Consommation de référence E = 20 000 + 1,0 × P', data: pts, borderColor: C.navy, borderWidth: 3, pointRadius: 0 },
      { label: 'Attendue pour 100 000 pièces', data: [{ x: 100000, y: 120000 }], backgroundColor: C.grey, pointRadius: 8 },
      { label: 'Mesurée après action (108 000 kWh)', data: [{ x: 100000, y: 108000 }], backgroundColor: C.teal, pointRadius: 9, pointStyle: 'triangle' },
      { label: 'Attendue pour 80 000 pièces', data: [{ x: 80000, y: 100000 }], backgroundColor: C.orange, pointRadius: 8 }
    ] }, options: { scales: {
      x: { type: 'linear', title: axisTitle('Production P (pièces)'), min: 60000, max: 120000, grid: grid(), ticks: { callback: function (v) { return fr.format(v); } } },
      y: { title: axisTitle('Consommation (kWh)'), min: 70000, max: 140000, grid: grid(), ticks: { callback: function (v) { return fr.format(v); } } } },
      plugins: { tooltip: { callbacks: { label: function (c) { return ' ' + c.dataset.label + ' : ' + fr.format(c.parsed.y) + ' kWh'; } } } } } };
  };

  charts['c6-air'] = function () {
    return { type: 'bar', data: { labels: ['Avant réparation des fuites', 'Après réparation'], datasets: [
      { label: 'Énergie du compresseur (kWh/an)', data: [150000, 127500], backgroundColor: [C.grey, C.teal] }
    ] }, options: { plugins: { legend: { display: false },
      tooltip: { callbacks: { label: function (c) { return ' ' + fr.format(c.parsed.y) + ' kWh/an'; } } } }, scales: {
      y: { title: axisTitle('Énergie (kWh par an)'), beginAtZero: true, grid: grid(), ticks: { callback: function (v) { return fr.format(v); } } },
      x: { grid: { display: false } } } } };
  };

  /* ---------------- Section 7 ---------------- */
  charts['c7-detecteurs'] = function () {
    return { type: 'bar', data: { labels: ['Isolation Forest', 'One-Class SVM (retenu)', 'Autoencodeur'], datasets: [
      { label: 'Précision (%)', data: [74.7, 75.8, 82.0], backgroundColor: C.gold },
      { label: 'Rappel (%)', data: [99.4, 97.9, 78.3], backgroundColor: C.teal },
      { label: 'F1 (×100)', data: [85.3, 85.4, 80.1], backgroundColor: C.navy }
    ] }, options: { scales: {
      y: { title: axisTitle('Score (%)'), min: 50, max: 100, grid: grid() }, x: { grid: { display: false } } } } };
  };

  charts['c7-rul'] = function () {
    return { type: 'bar', data: { labels: ['XGBoost (retenu)', 'LSTM', 'Prédicteur constant'], datasets: [
      { label: 'RMSE (cycles)', data: [13.08, 15.34, 42.0], backgroundColor: [C.teal, C.navy, C.grey] }
    ] }, options: { plugins: { legend: { display: false } }, scales: {
      y: { title: axisTitle('RMSE (cycles) : plus bas = meilleur'), beginAtZero: true, grid: grid() }, x: { grid: { display: false } } } } };
  };

  charts['c7-capacite'] = function () {
    return { type: 'bar', data: { labels: ['B0005', 'B0006', 'B0007', 'B0018'], datasets: [
      { label: 'Capacité initiale (Ah)', data: [1.8565, 2.0353, 1.8911, 1.8550], backgroundColor: C.teal },
      { label: 'Capacité finale (Ah)', data: [1.3251, 1.1857, 1.4325, 1.3411], backgroundColor: C.orange }
    ] }, options: { scales: {
      y: { title: axisTitle('Capacité (Ah)'), beginAtZero: true, grid: grid() }, x: { grid: { display: false } } } } };
  };

  charts['c7-pareto-bat'] = function () {
    return { type: 'bar', data: { labels: ['Résistance interne élevée', 'Perte de capacité', 'Échauffement anormal', 'Tension instable', 'Atteinte EOL', 'Courant inhabituel'], datasets: [
      { type: 'bar', label: 'Criticité C = G × O × D', data: [210, 168, 144, 120, 112, 96], backgroundColor: C.navy, yAxisID: 'y' },
      { type: 'line', label: 'Cumul (%)', data: [24.71, 44.47, 61.41, 75.53, 88.71, 100], borderColor: C.orange, backgroundColor: C.orange, borderWidth: 3, pointRadius: 5, yAxisID: 'y2' }
    ] }, options: { scales: {
      y: { title: axisTitle('Criticité'), beginAtZero: true, grid: grid() },
      y2: { position: 'right', min: 0, max: 100, title: axisTitle('Cumul (%)'), grid: { drawOnChartArea: false } },
      x: { grid: { display: false }, ticks: { maxRotation: 30, minRotation: 0 } } } } };
  };

  charts['c7-surestimation'] = function () {
    return { type: 'bar', data: { labels: ['Linéaire', 'Random Forest', 'Boosting'], datasets: [
      { label: 'Taux de surestimation en fin de vie (%)', data: [15.15, 100, 63.64], backgroundColor: [C.teal, C.red, C.orange] }
    ] }, options: { plugins: { legend: { display: false } }, scales: {
      y: { title: axisTitle('Surestimations de la RUL (%)'), min: 0, max: 100, grid: grid() }, x: { grid: { display: false } } } } };
  };

  charts['c7-couches'] = function () {
    return { type: 'bar', data: { labels: ['Conv1D n° 1', 'Conv1D n° 2', 'Conv1D n° 3', 'Conv1D n° 4', 'Dense (100)', 'Dense (sortie)'], datasets: [
      { label: 'Paramètres entraînables', data: [3616, 16448, 32832, 16416, 3300, 101], backgroundColor: [C.teal, C.teal, C.teal, C.teal, C.navy, C.gold] }
    ] }, options: { plugins: { legend: { display: false },
      tooltip: { callbacks: { label: function (c) { return ' ' + fr.format(c.parsed.y) + ' paramètres'; } } } }, scales: {
      y: { title: axisTitle('Nombre de paramètres (total : 72 713)'), beginAtZero: true, grid: grid(), ticks: { callback: function (v) { return fr.format(v); } } },
      x: { grid: { display: false } } } } };
  };

  charts['c7-acoustique'] = function () {
    return { type: 'bar', data: { labels: ['Vanne', 'Ventilateur', 'Pompe'], datasets: [
      { label: 'Autoencodeur dense', data: [0.632, 0.501, 0.671], backgroundColor: C.grey },
      { label: 'Plongement ArcFace (score poolé)', data: [0.947, 0.730, 0.738], backgroundColor: C.teal }
    ] }, options: { scales: {
      y: { title: axisTitle('Score de détection (plus haut = meilleur)'), min: 0, max: 1, grid: grid() }, x: { grid: { display: false } } } } };
  };

  /* ---------------- Section 8 ---------------- */
  charts['c8-couverture'] = function () {
    return { type: 'bar', data: { labels: ['Couverture visée de l’intervalle', 'Couverture observée'], datasets: [
      { label: 'Cas où la RUL réelle est dans l’intervalle (%)', data: [90, 82], backgroundColor: [C.grey, C.orange] }
    ] }, options: { plugins: { legend: { display: false } }, scales: {
      y: { title: axisTitle('Pourcentage (%)'), min: 0, max: 100, grid: grid() }, x: { grid: { display: false } } } } };
  };

  /* ---------------- Initialisation ---------------- */
  function init() {
    Array.prototype.forEach.call(document.querySelectorAll('canvas[data-chart]'), function (cv) {
      var id = cv.getAttribute('data-chart');
      if (!charts[id] || cv.__done) return;
      cv.__done = true;
      var started = false;
      function start() {
        if (started) return; started = true;
        var cfg = charts[id]();
        cfg.options = cfg.options || {};
        cfg.options.responsive = true;
        new Chart(cv.getContext('2d'), cfg);
      }
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (es) {
          if (es[0].isIntersecting) { start(); io.disconnect(); }
        }, { rootMargin: '150px' });
        io.observe(cv);
      } else { start(); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
