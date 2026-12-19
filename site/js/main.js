(function () {
  "use strict";

  var cfg = window.SITE_CONFIG || {};
  var contacts = cfg.contacts || {};

  function get(obj, path) {
    return path.split(".").reduce(function (o, k) { return o == null ? undefined : o[k]; }, obj);
  }

  // ---- Аналитика (PRD §18): только обезличенные события, без медицинских данных ----
  function track(event, params) {
    if (!cfg.analytics || !cfg.analytics.enabled) return;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(Object.assign({ event: event }, params || {}));
  }

  // ---- Текст из конфигурации ----
  document.querySelectorAll("[data-config]").forEach(function (el) {
    var value = get(cfg, el.getAttribute("data-config"));
    if (value) el.textContent = value;
  });

  if (cfg.draft) document.getElementById("draft-banner").hidden = false;

  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  // ---- Фото ----
  var portrait = document.querySelector("#hero-portrait img");
  if (portrait && cfg.photo) {
    if (cfg.photo.src && portrait.getAttribute("src") !== cfg.photo.src) portrait.src = cfg.photo.src;
    if (cfg.photo.alt) portrait.alt = cfg.photo.alt;
  }

  // Граница под шапкой при прокрутке
  var header = document.querySelector(".site-header");
  var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ---- Условия оплаты ----
  var terms = document.getElementById("payment-terms");
  if (terms) {
    terms.textContent = (cfg.pricing && cfg.pricing.paymentTerms) ||
      "Условия оплаты, отмены и переноса сообщаются при записи, до оплаты консультации.";
  }

  // ---- Реквизиты ----
  var legal = document.getElementById("footer-legal");
  if (legal) {
    var parts = [cfg.legal && cfg.legal.licenseInfo, cfg.legal && cfg.legal.requisites].filter(Boolean);
    if (parts.length) legal.textContent = parts.join(" · ");
    else legal.remove();
  }

  // ---- WhatsApp (PRD §13) ----
  var digits = String(contacts.whatsapp || "").replace(/\D/g, "");
  var waUrl = digits
    ? "https://wa.me/" + digits + "?text=" + encodeURIComponent(contacts.whatsappMessage || "")
    : null;

  document.querySelectorAll("[data-cta]").forEach(function (a) {
    if (waUrl) {
      a.href = waUrl;
      a.target = "_blank";
      a.rel = "noopener";
    }
    a.addEventListener("click", function () {
      var place = a.getAttribute("data-cta");
      track("cta_click", { cta_location: place });
      if (waUrl) track("whatsapp_click", { cta_location: place });
      closeMenu();
    });
  });

  if (!waUrl) {
    var waBtn = document.getElementById("contacts-whatsapp");
    if (waBtn) waBtn.parentElement.hidden = true;
    document.getElementById("contact-pending").hidden = false;
  }

  // Дополнительные контакты — только заполненные
  var list = document.getElementById("contact-list");
  function addItem(label, text, href) {
    var li = document.createElement("li");
    li.appendChild(document.createTextNode(label + ": "));
    if (href) {
      var a = document.createElement("a");
      a.href = href; a.textContent = text; a.target = "_blank"; a.rel = "noopener";
      li.appendChild(a);
    } else {
      li.appendChild(document.createTextNode(text));
    }
    list.appendChild(li);
  }
  if (contacts.instagram) addItem("Instagram", contacts.instagram.replace(/^https?:\/\/(www\.)?/, ""), contacts.instagram);
  if (contacts.address) addItem("Адрес", contacts.address);
  if (contacts.hours) addItem("Часы работы", contacts.hours);

  // ---- FAQ ----
  document.querySelectorAll(".faq details").forEach(function (d, i) {
    d.addEventListener("toggle", function () {
      if (d.open) track("faq_open", { faq_index: i + 1 });
    });
  });

  // ---- Мобильное меню ----
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("site-nav");

  function closeMenu() {
    if (!nav.classList.contains("is-open")) return;
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  }

  toggle.addEventListener("click", function () {
    var open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  nav.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", closeMenu); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("is-open")) { closeMenu(); toggle.focus(); }
  });

  // ---- Плавающая кнопка: скрывать на первом экране и у блока контактов ----
  var sticky = document.querySelector(".mobile-cta");
  var heroActions = document.querySelector(".hero-actions");
  var contactsSection = document.getElementById("contacts");
  if (sticky && "IntersectionObserver" in window) {
    var visible = { hero: true, contacts: false };
    var update = function () { sticky.classList.toggle("is-hidden", visible.hero || visible.contacts); };
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.target === heroActions) visible.hero = e.isIntersecting;
        if (e.target === contactsSection) visible.contacts = e.isIntersecting;
      });
      update();
    }).observe(heroActions);
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { visible.contacts = e.isIntersecting; });
      update();
    }).observe(contactsSection);
    update();
  }

  track("page_view");
})();
