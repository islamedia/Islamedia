/* Onglet Vidéos : les catégories, et les animations en pause quand elles sont hors de l'écran */
(function () {
  "use strict";
  var tous = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var cats = tous(".vd-cat"), puces = tous(".vd-puce"), noms = cats.map(function (c) { return c.id; });
  function choisir(cat) {
    if (noms.indexOf(cat) < 0) cat = "tout";
    puces.forEach(function (p) { p.setAttribute("aria-pressed", p.dataset.cat === cat ? "true" : "false"); });
    cats.forEach(function (c) { c.hidden = cat !== "tout" && c.id !== cat; c.classList.toggle("vd-cat--seule", c.id === cat); });
  }
  if (cats.length) {
    choisir(location.hash.slice(1));
    tous("[data-cat]").forEach(function (b) {
      b.addEventListener("click", function () {
        choisir(b.dataset.cat);
        history.replaceState(null, "", b.dataset.cat === "tout" ? location.pathname : "#" + b.dataset.cat);
        if (b.classList.contains("vd-voir")) document.querySelector(".vd-puces").scrollIntoView({ block: "start" });
      });
    });
    window.addEventListener("hashchange", function () { choisir(location.hash.slice(1)); });
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle("off", !e.isIntersecting); }); }, { rootMargin: "80px" });
    tous(".mo").forEach(function (m) { io.observe(m); });
  }
})();
