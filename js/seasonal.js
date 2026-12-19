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
    decor: { symbols: ["❄", "✦", "❅"], color: "#8FD3F0", count: 22 }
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
})();
