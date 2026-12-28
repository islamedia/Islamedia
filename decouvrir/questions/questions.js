/* QUESTIONS FRÉQUENTES (français et turc) : recherche, question au hasard, questions lues gardées sur l'appareil du visiteur */
(function () {
  "use strict";
  var CLE = "islamedia-decouvrir", TR = document.documentElement.lang === "tr", $ = function (id) { return document.getElementById(id); };
  var fiches = Array.prototype.slice.call(document.querySelectorAll(".fq")), groupes = Array.prototype.slice.call(document.querySelectorAll(".fq-groupe"));
  var doux = !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches), M = null;
  function lit() { try { M = JSON.parse(localStorage.getItem(CLE) || "null"); } catch (e) {} if (!M || typeof M !== "object") M = {}; if (!M.l) M.l = {}; if (!M.q) M.q = {}; }
  lit();

  function bilan() {
    var n = fiches.filter(function (f) { var l = !!M.q[f.id]; f.classList.toggle("lue", l); return l; }).length, t = fiches.length;
    $("fq-lues").textContent = TR ? t + " sorudan " + n + " tanesi okundu" : n + (n > 1 ? " questions lues sur " : " question lue sur ") + t;
    $("fq-jauge").style.width = n / t * 100 + "%";
  }
  fiches.forEach(function (f) {
    f.addEventListener("toggle", function () {
      if (!f.open || M.q[f.id]) return;
      lit(); M.q[f.id] = 1; try { localStorage.setItem(CLE, JSON.stringify(M)); } catch (e) {}
      bilan();
    });
  });
  function montre(f) {
    fiches.forEach(function (x) { if (x !== f) x.open = false; });
    f.open = true; f.scrollIntoView({ block: "start", behavior: doux ? "smooth" : "auto" });
  }

  /* Recherche : sans accents ni majuscules, tous les mots doivent être présents */
  function net(s) { return s.toLowerCase().replace(/ı/g, "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’'‘-]/g, " "); }
  var textes = fiches.map(function (f) { return net(f.textContent + " " + f.id); }), champ = $("fq-cherche");
  champ.addEventListener("input", function () {
    var mots = net(champ.value).split(/\s+/).filter(Boolean), vus = 0;
    fiches.forEach(function (f, i) { var ok = mots.every(function (m) { return textes[i].indexOf(m) > -1; }); f.hidden = !ok; if (ok) vus++; });
    groupes.forEach(function (g) { g.hidden = !g.querySelector(".fq:not([hidden])"); });
    $("fq-rien").hidden = vus > 0;
    document.querySelector(".fq-themes").hidden = mots.length > 0;
  });
  champ.addEventListener("keydown", function (e) { if (e.key === "Enter") { champ.blur(); var g = document.querySelector(".fq:not([hidden])"); if (g) g.scrollIntoView({ block: "start" }); } });

  /* Au hasard : d'abord parmi les questions pas encore lues */
  $("fq-hasard").addEventListener("click", function () {
    if (champ.value) { champ.value = ""; champ.dispatchEvent(new Event("input")); }
    var ouverte = document.querySelector(".fq[open]"), reste = fiches.filter(function (f) { return !M.q[f.id]; });
    var choix = (reste.length ? reste : fiches).filter(function (f) { return f !== ouverte; });
    montre(choix[Math.floor(Math.random() * choix.length)]);
  });

  /* Adresse directe : …/questions/#q-jesus ouvre la bonne question */
  function adresse() { var f = $(location.hash.slice(1)); if (f && f.classList.contains("fq")) montre(f); }
  window.addEventListener("hashchange", adresse);
  bilan(); adresse();
})();
