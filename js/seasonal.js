/**
 * Сезонные оформления к значимым датам.
 * Каждое событие включается заранее (поле from) и выключается после праздника (to).
 * Даты в формате "ММ-ДД". Если период переходит через Новый год, from > to — это поддерживается.
 * Для предпросмотра любой темы: добавьте к адресу ?season=newyear (или march8, nauryz, mentalhealth).
 * Тексты без скидок, акций и обещаний — только поздравление.
 */
window.SEASONS = [
  {
    id: "newyear",
    from: "12-10", to: "01-08",
    icon: "❄",
    title: function (d) { return d.getMonth() === 11 ? "С наступающим Новым годом!" : "С Новым годом!"; },
    text: "Желаю спокойствия, сил и бережного отношения к себе.",
    banner: "linear-gradient(100deg, #1A1D5E 0%, #0B7A6E 60%, #14C2A9 100%)",
    decor: { symbols: ["❄", "✦", "❅"], color: "#8FD3F0", count: 22 },
    trees: true
  },
  {
    id: "march8",
    from: "03-01", to: "03-08",
    icon: "✿",
    title: "С 8 Марта!",
    text: "Пусть весна принесёт гармонию и заботу о себе.",
    banner: "linear-gradient(100deg, #C2185B 0%, #FF7A59 100%)",
    decor: { symbols: ["✿", "❀", "✦"], color: "#FF9EB5", count: 16 }
  },
  {
    id: "nauryz",
    from: "03-14", to: "03-23",
    icon: "☀",
    title: "Наурыз құтты болсын!",
    text: "С праздником весеннего обновления и равноденствия.",
    banner: "linear-gradient(100deg, #0B7A6E 0%, #8A5A00 100%)",
    decor: { symbols: ["✦", "☀", "❀"], color: "#FFC857", count: 16 }
  },
  {
    id: "mentalhealth",
    from: "10-03", to: "10-10",
    icon: "♡",
    title: "10 октября — Всемирный день психического здоровья.",
    text: "Забота о психике — такая же важная часть здоровья, как и всё остальное.",
    banner: "linear-gradient(100deg, #2B2F8F 0%, #14C2A9 100%)",
    decor: null
  }
];

(function () {
  "use strict";
  var cfg = (window.SITE_CONFIG && window.SITE_CONFIG.seasonal) || {};
  if (cfg.enabled === false) return;

  function md(date) {
    var m = date.getMonth() + 1, d = date.getDate();
    return (m < 10 ? "0" : "") + m + "-" + (d < 10 ? "0" : "") + d;
  }
  function inRange(today, from, to) {
    return from <= to ? (today >= from && today <= to) : (today >= from || today <= to);
  }

  var now = new Date();
  var forced = new URLSearchParams(location.search).get("season");
  var season = window.SEASONS.filter(function (s) {
    return forced ? s.id === forced : inRange(md(now), s.from, s.to);
  })[0];
  if (!season) return;

  document.documentElement.setAttribute("data-season", season.id);

  var banner = document.getElementById("season-banner");
  if (banner) {
    document.getElementById("season-icon").textContent = season.icon || "";
    document.getElementById("season-title").textContent = typeof season.title === "function" ? season.title(now) : season.title;
    document.getElementById("season-text").textContent = season.text || "";
    banner.style.setProperty("--season-bg", season.banner);
    banner.hidden = false;
  }

  var layer = document.getElementById("season-decor");
  if (layer && season.decor) {
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) layer.classList.add("is-static");
    layer.style.setProperty("--decor-color", season.decor.color);
    for (var i = 0; i < season.decor.count; i++) {
      var s = document.createElement("span");
      s.textContent = season.decor.symbols[i % season.decor.symbols.length];
      s.style.left = (Math.random() * 100).toFixed(1) + "%";
      s.style.setProperty("--s", (12 + Math.random() * 18).toFixed(0) + "px");
      s.style.setProperty("--d", (10 + Math.random() * 14).toFixed(1) + "s");
      s.style.setProperty("--delay", (-Math.random() * 20).toFixed(1) + "s");
      s.style.setProperty("--y", (Math.random() * 90).toFixed(1) + "%");
      layer.appendChild(s);
    }
  }

  // ---- Ёлочки: ряд нарисованных елей внизу первого экрана и пара ёлок в плашке ----
  if (season.trees) {
    var lights = ["#FF7A59", "#FFC857", "#8FD3F0", "#FF9EB5", "#FFFFFF"];
    var greens = [["#0B7A6E", "#0E9483", "#14B39C"], ["#0A6B61", "#0B7A6E", "#12A38F"], ["#126E5A", "#178A70", "#1FA684"]];
    var tree = function (k, withLights) {
      var g = greens[k % greens.length];
      var dots = "";
      if (withLights) {
        var pts = [[24, 30], [36, 34], [20, 46], [33, 50], [42, 47], [16, 62], [28, 64], [40, 63], [47, 60]];
        pts.forEach(function (p, j) {
          dots += '<circle class="tree-light" cx="' + p[0] + '" cy="' + p[1] + '" r="2.3" fill="' + lights[(j + k) % lights.length] + '" style="animation-delay:' + (-(j * 0.37 + k * 0.5)).toFixed(2) + 's"/>';
        });
      }
      return '<svg viewBox="0 0 60 84" aria-hidden="true">' +
        '<rect x="26" y="70" width="8" height="12" rx="1.5" fill="#7A4A2A"/>' +
        '<polygon points="30,30 6,72 54,72" fill="' + g[0] + '"/>' +
        '<polygon points="30,18 11,54 49,54" fill="' + g[1] + '"/>' +
        '<polygon points="30,8 16,36 44,36" fill="' + g[2] + '"/>' +
        '<path d="M14 66 Q30 58 48 66" stroke="#FFC857" stroke-width="1.6" fill="none" opacity=".8"/>' +
        '<path d="M18 48 Q30 42 44 48" stroke="#FFC857" stroke-width="1.4" fill="none" opacity=".8"/>' +
        dots +
        '<polygon class="tree-star" points="30,0 32.4,5.2 38,5.6 33.7,9.2 35.1,14.6 30,11.6 24.9,14.6 26.3,9.2 22,5.6 27.6,5.2" fill="#FFC857"/>' +
        '</svg>';
    };

    var hero = document.querySelector(".hero");
    if (hero) {
      var row = document.createElement("div");
      row.className = "season-trees";
      row.setAttribute("aria-hidden", "true");
      var sizes = [0.55, 0.8, 1, 0.65, 0.9, 0.5, 0.75, 1, 0.6, 0.85, 0.7, 0.95, 0.55, 0.8];
      row.innerHTML = sizes.map(function (sz, k) {
        return '<span class="season-tree" style="--h:' + sz + '">' + tree(k, sz >= 0.75) + '</span>';
      }).join("");
      hero.appendChild(row);
    }

    var icon = document.getElementById("season-icon");
    if (icon) {
      icon.innerHTML = tree(0, true);
      icon.classList.add("season-icon-tree");
      var inner = banner && banner.querySelector(".season-inner");
      if (inner) {
        var right = document.createElement("span");
        right.className = "season-icon season-icon-tree";
        right.setAttribute("aria-hidden", "true");
        right.innerHTML = tree(1, true);
        inner.appendChild(right);
      }
    }
  }
})();
