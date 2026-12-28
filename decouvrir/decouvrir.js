/* DÉCOUVRIR : vues, leçons à faire glisser, progression et avis gardés sur l'appareil du visiteur */
(function () {
  "use strict";
  var CLE = "islamedia-decouvrir", $ = function (id) { return document.getElementById(id); };
  var tous = function (s, z) { return Array.prototype.slice.call((z || document).querySelectorAll(s)); };
  var M = null;
  try { M = JSON.parse(localStorage.getItem(CLE) || "null"); } catch (e) {}
  if (!M || typeof M !== "object") M = {};
  if (!M.l) M = { l: M.ecran !== undefined || M.fini ? { 1: M } : {} };   /* ancien format : une seule leçon */
  function garde() { try { localStorage.setItem(CLE, JSON.stringify(M)); } catch (e) {} }
  function suivi(k) { return M.l[k] || (M.l[k] = {}); }

  /* Textes : français, ou turc sur la page tr/islami-kesfet/ */
  var T = document.documentElement.lang === "tr" ? {
    compte: function (n, t) { return n + " / " + t + " ders"; }, revoir: "Derslere yeniden bak", suivre: "Devam et", debut: "Başla",
    finie: "Tamamlandı", cours: function (e, n) { return "Devam ediyor, ekran " + e + " / " + n; }, debut2: "Başla, 2 dk", duree: "2 dk",
    parti: "Haydi başlayalım", encore: "Devam et", suivante: "Sonraki ders", liste: "Dersleri gör", nom: function (n, t) { return n + ". ders: " + t; },
    merci: "Teşekkürler, buna sevindik!", note: "Teşekkürler, not edildi.", autre: " Başka bir konu ister misin? "
  } : {
    compte: function (n, t) { return n + (n > 1 ? " leçons" : " leçon") + " sur " + t; }, revoir: "Revoir les leçons", suivre: "Continuer", debut: "Commencer",
    finie: "Terminée", cours: function (e, n) { return "En cours, écran " + e + " sur " + n; }, debut2: "Commencer, 2 min", duree: "2 min",
    parti: "C’est parti", encore: "Continuer", suivante: "Leçon suivante", liste: "Voir les leçons", nom: function (n, t) { return "Leçon " + n + " : " + t; },
    merci: "Merci, ça fait plaisir !", note: "Merci, c’est noté.", autre: " Envie d’un autre sujet ? "
  };

  var pistes = tous(".l-piste"), TOTAL = pistes.length, segs = tous("#seg i"), N = segs.length, QUESTION = N - 2;
  var titres = pistes.map(function (p) { return p.dataset.titre; });
  var k = 0, piste = null, ecrans = [], ici = 0, repondu = false;      /* k : leçon ouverte, 0 si aucune */
  var doux = !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  function fini(n) { return !!(M.l[n] && M.l[n].fini); }
  function prochaine(sauf) { for (var n = 1; n <= TOTAL; n++) if (!fini(n) && n !== sauf) return n; return 0; }

  function bilan() {
    var faites = 0, n;
    for (n = 1; n <= TOTAL; n++) if (fini(n)) faites++;
    var p = prochaine(), entame = faites > 0 || !!(p && M.l[p] && M.l[p].ecran);
    tous("[data-jauge]").forEach(function (j) { j.style.width = faites / TOTAL * 100 + "%"; });
    tous("[data-compte]").forEach(function (c) { c.textContent = T.compte(faites, TOTAL); });
    tous("[data-cta]").forEach(function (c) { c.textContent = !p ? T.revoir : entame ? T.suivre : T.debut; });
    tous(".d-une__chemin .d-et").forEach(function (e, i) { e.classList.toggle("fait", fini(i + 1)); e.classList.toggle("ici", i + 1 === p); });
    tous("[data-etape]").forEach(function (a) {
      var i = +a.dataset.etape, s = M.l[i] || {};
      a.classList.toggle("fait", !!s.fini); a.classList.toggle("ici", i === p);
      a.querySelector(".etat").textContent = s.fini ? T.finie : s.ecran ? T.cours(s.ecran + 1, N) : i === p ? T.debut2 : T.duree;
    });
    tous(".bravo").forEach(function (b) { b.hidden = !!p; });
  }
  function peint() {
    var s = suivi(k);
    segs.forEach(function (x, i) { x.classList.toggle("vu", i <= ici); });
    ecrans.forEach(function (e, i) { e.classList.toggle("ici", i === ici); e.inert = i !== ici; });
    $("seg").setAttribute("aria-valuenow", ici + 1);
    $("retour").disabled = ici === 0;
    $("suite").disabled = ici === QUESTION && !repondu;
    $("suite").textContent = ici === 0 ? T.parti : ici < N - 1 ? T.encore : k < TOTAL ? T.suivante : T.liste;
    if (ici === N - 1) { s.fini = true; s.ecran = 0; } else if (!s.fini) s.ecran = ici;
    garde();
  }
  function va(i, saut) {
    i = Math.max(0, Math.min(N - 1, i));
    if (i > QUESTION && !repondu) i = QUESTION;
    ici = i; peint();
    piste.scrollTo({ left: i * piste.clientWidth, behavior: saut || !doux ? "instant" : "smooth" });
  }

  pistes.forEach(function (p, n) {
    var pause, num = n + 1, reps = tous(".l-rep", p), verdict = p.querySelector(".l-verdict"), textes = tous("template", p);
    p.addEventListener("scroll", function () {
      clearTimeout(pause);
      pause = setTimeout(function () {
        if (k !== num || !p.clientWidth) return;
        var i = Math.round(p.scrollLeft / p.clientWidth);
        if (i > QUESTION && !repondu) return va(QUESTION);
        if (i !== ici) { ici = i; peint(); }
      }, 90);
    }, { passive: true });
    p.remise = function () {
      repondu = false; verdict.textContent = "";
      reps.forEach(function (r) { r.className = "l-rep"; r.disabled = false; });
    };
    reps.forEach(function (r) {
      r.addEventListener("click", function () {
        verdict.textContent = "";
        if (!r.hasAttribute("data-ok")) { r.classList.add("fausse"); r.disabled = true; verdict.appendChild(textes[1].content.cloneNode(true)); return; }
        repondu = true; r.classList.add("juste");
        reps.forEach(function (x) { x.disabled = true; if (x !== r) x.classList.add("fausse"); });
        verdict.appendChild(textes[0].content.cloneNode(true)); peint();
      });
    });
    verdict.addEventListener("click", function (e) { var b = e.target.closest("[data-relire]"); if (b) va(+b.dataset.relire); });

    var avis = tous("[data-avis]", p), raisons = tous(".puces button", p), merci = p.querySelector(".merci");
    p.avis = function () {
      var s = suivi(num), autre = prochaine(num + 1 <= TOTAL ? num + 1 : 0);
      avis.forEach(function (b) { b.setAttribute("aria-pressed", String(s.avis === b.dataset.avis)); });
      p.querySelector(".pourquoi").hidden = s.avis !== "non";
      raisons.forEach(function (b, i) { b.setAttribute("aria-pressed", String(s.raison === i || s.raison === b.textContent)); });
      merci.textContent = s.avis === "oui" ? T.merci : "";
      if (s.avis === "non" && s.raison !== undefined) {
        merci.textContent = T.note + (autre ? T.autre : "");
        if (autre) { var a = document.createElement("a"); a.href = "#lecon-" + autre; a.textContent = titres[autre - 1]; merci.appendChild(a); }
        if (k === num && ici === N - 1) merci.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    };
    avis.forEach(function (b) { b.addEventListener("click", function () { var s = suivi(num); s.avis = b.dataset.avis; if (s.avis === "oui") delete s.raison; garde(); p.avis(); }); });
    raisons.forEach(function (b, i) { b.addEventListener("click", function () { suivi(num).raison = i; garde(); p.avis(); }); });
  });

  window.addEventListener("resize", function () { if (k) va(ici, true); });
  $("retour").addEventListener("click", function () { va(ici - 1); });
  $("suite").addEventListener("click", function () { if (ici < N - 1) va(ici + 1); else location.hash = k < TOTAL ? "lecon-" + (k + 1) : "bases"; });
  document.addEventListener("keydown", function (e) {
    if (!k) return;
    if (e.key === "ArrowRight") { e.preventDefault(); va(ici + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); va(ici - 1); }
    if (e.key === "Escape") location.hash = "bases";
  });

  function route() {
    var h = location.hash.slice(1), n = +(/^lecon-(\d+)$/.exec(h) || [])[1] || 0;
    if (n > TOTAL) n = 0;
    var v = n ? "lecon" : h === "bases" ? "bases" : "accueil";
    ["accueil", "bases", "lecon"].forEach(function (x) { $("vue-" + x).hidden = x !== v; });
    pistes.forEach(function (p, i) { p.hidden = i + 1 !== n; });
    document.documentElement.classList.toggle("en-lecon", !!n);
    k = n;
    if (n) {
      piste = pistes[n - 1]; ecrans = tous(".l-ecran", piste);
      $("vue-lecon").setAttribute("aria-label", T.nom(n, titres[n - 1]));
      piste.remise(); va(fini(n) ? 0 : suivi(n).ecran || 0, true); piste.avis(); piste.focus({ preventScroll: true });
    } else { bilan(); window.scrollTo(0, 0); }
  }
  window.addEventListener("hashchange", route);
  route();
})();
