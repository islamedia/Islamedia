/* ==========================================================================
   QUIZ « Teste ton savoir » — le jeu (rien à modifier ici)
   Les questions sont dans quiz/questions.js (français) et
   tr/bilgi-testi/sorular.js (turc).
   ========================================================================== */
(function () {
  "use strict";
  var TR = document.documentElement.lang === "tr", Q = window.QUESTIONS || [], racine = document.getElementById("quiz-scene");
  if (!racine || !Q.length) return;
  var NB = 10, DUREE = 20, CLE = "islamedia-quiz", reduit = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var T = TR ? {
    niveau: "Seviyeni seç", mix: "Karışık", mixd: "Kolaydan zora", n1: "Kolay", n2: "Orta", n3: "Zor", d1: "Başlangıç için", d2: "Biraz daha ileri", d3: "Meraklılar için",
    chrono: "Soru başına 20 saniye", go: "Başla", vues: function (v, n) { return v ? n + " sorudan " + v + " tanesini gördün" : n + " soru seni bekliyor"; },
    vf: ["Doğru", "Yanlış"], q: function (i) { return "Soru " + i + " / " + NB; }, etoiles: function (n) { return "Zorluk: 3 üzerinden " + n; },
    oui: "Doğru cevap!", non: "Olmadı, bir dahaki sefere!", temps: "Süre doldu!", bonne: function (r) { return "Doğru cevap: " + r + "."; }, ta: "Cevabın", suiv: "Sonraki soru", fin: "Sonucumu gör",
    themes: { piliers: "İslam’ın şartları", coran: "Kur’an", prophetes: "Peygamberler", histoire: "Tarih", mots: "Kavramlar", foi: "İnanç" },
    titres: ["Her şey bir soruyla başlar", "Güzel bir başlangıç", "İyi gidiyorsun!", "Harika!", "Kusursuz!"], rejouer: "Yeni sorularla oyna", partager: "Sonucumu paylaş", changer: "Seviyeyi değiştir", copie: "Sonucun kopyalandı",
    msg: function (s) { return "Islamedia bilgi testinde " + NB + " üzerinden " + s + " yaptım. Sen kaç yaparsın?"; }, revoir: "Tekrar bakılacaklar", rest: "saniye kaldı", score: function (s) { return NB + " üzerinden " + s; }, reste: "Kalan süre"
  } : {
    niveau: "Choisis ton niveau", mix: "Mélange", mixd: "De plus en plus dur", n1: "Facile", n2: "Moyen", n3: "Difficile", d1: "Pour découvrir", d2: "Pour aller plus loin", d3: "Pour les curieux",
    chrono: "20 secondes par question", go: "Commencer", vues: function (v, n) { return v ? "Tu as déjà vu " + v + " question" + (v > 1 ? "s" : "") + " sur " + n : n + " questions t’attendent"; },
    vf: ["Vrai", "Faux"], q: function (i) { return "Question " + i + " sur " + NB; }, etoiles: function (n) { return "Difficulté : " + n + " sur 3"; },
    oui: "Bonne réponse !", non: "Pas cette fois.", temps: "Temps écoulé !", bonne: function (r) { return "La bonne réponse : " + r + "."; }, ta: "Ta réponse", suiv: "Question suivante", fin: "Voir mon score",
    themes: { piliers: "Les piliers", coran: "Le Coran", prophetes: "Les prophètes", histoire: "L’histoire", mots: "Les mots", foi: "La foi" },
    titres: ["Tout commence par une question", "Un bon début", "Tu connais déjà beaucoup !", "Bravo, très beau score !", "Sans faute !"], rejouer: "Rejouer, autres questions", partager: "Partager mon score", changer: "Changer de niveau", copie: "Ton score est copié",
    msg: function (s) { return "J’ai fait " + s + " sur " + NB + " au quiz « Teste ton savoir » d’Islamedia. Et toi ?"; }, revoir: "À revoir", rest: "secondes restantes", score: function (s) { return s + " sur " + NB; }, reste: "Temps restant"
  };
  var titre = document.getElementById("quiz-titre").innerHTML;
  var ETOILE = "M0 -46 L13.5 -32.5 L32.5 -32.5 L32.5 -13.5 L46 0 L32.5 13.5 L32.5 32.5 L13.5 32.5 L0 46 L-13.5 32.5 L-32.5 32.5 L-32.5 13.5 L-46 0 L-32.5 -13.5 L-32.5 -32.5 L-13.5 -32.5 Z";
  var COCHE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.6 4.6L19.5 7"/></svg>';
  function svgE(c) { return '<svg class="q-etoile ' + (c || "") + '" viewBox="-50 -50 100 100" aria-hidden="true"><path d="' + ETOILE + '"/></svg>'; }
  function etoiles(n) { return '<span class="q-etoiles" role="img" aria-label="' + T.etoiles(n) + '">' + [1, 2, 3].map(function (i) { return svgE(i > n ? "vide" : ""); }).join("") + "</span>"; }
  function net(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;").replace(/ﷺ/g, "<bdi>ﷺ</bdi>"); }
  function melange(t) { t = t.slice(); for (var i = t.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = t[i]; t[i] = t[j]; t[j] = x; } return t; }

  /* Mémoire : questions déjà vues, niveau et chrono, gardés dans le navigateur seulement */
  var M = { vues: [], total: [], niveau: "mix", chrono: true };
  try { var lu = JSON.parse(localStorage.getItem(CLE) || "null"); if (lu) for (var c in M) if (c in lu && typeof lu[c] === typeof M[c]) M[c] = lu[c]; } catch (e) {}
  if (!Array.isArray(M.vues)) M.vues = []; if (!Array.isArray(M.total)) M.total = [];
  function garde() { try { localStorage.setItem(CLE, JSON.stringify(M)); } catch (e) {} }
  function vue(q) { if (M.vues.indexOf(q.id) < 0) M.vues.push(q.id); if (M.total.indexOf(q.id) < 0) M.total.push(q.id); garde(); }

  /* Tirage : d'abord les questions jamais vues, thèmes variés ; quand un niveau est épuisé, il repart de zéro */
  function pioche(niv, n) {
    var tous = Q.filter(function (q) { return q.n === niv; }), neuves = tous.filter(function (q) { return M.vues.indexOf(q.id) < 0; }), pris = [], parTheme = {};
    function sert(liste) {
      liste = melange(liste);
      while (pris.length < n && liste.length) {
        liste.sort(function (a, b) { return (parTheme[a.t] || 0) - (parTheme[b.t] || 0); });
        var q = liste.shift(); parTheme[q.t] = (parTheme[q.t] || 0) + 1; pris.push(q);
      }
    }
    sert(neuves);
    if (pris.length < n) { var ids = pris.map(function (q) { return q.id; }), num = tous.map(function (q) { return q.id; }); M.vues = M.vues.filter(function (i) { return num.indexOf(i) < 0; }); sert(tous.filter(function (q) { return ids.indexOf(q.id) < 0; })); }
    return melange(pris);
  }
  function tirage() { return M.niveau === "mix" ? pioche(1, 3).concat(pioche(2, 4), pioche(3, 3)) : pioche(+M.niveau, NB); }

  var partie = [], pos = 0, notes = [], tic = 0, fini = true;
  function affiche(html, cls) { cancelAnimationFrame(tic); racine.innerHTML = '<div class="q-entre ' + cls + '">' + html + "</div>"; Array.prototype.forEach.call(racine.firstChild.children, function (e, i) { e.style.setProperty("--i", i); }); }
  function haut() { window.scrollTo({ top: 0, behavior: "auto" }); }

  function accueil(focus) {
    fini = true;
    var niv = [["1", T.n1, T.d1, 1], ["2", T.n2, T.d2, 2], ["3", T.n3, T.d3, 3], ["mix", T.mix, T.mixd, 0]];
    affiche(titre +
      '<fieldset class="q-niveaux"><legend class="sr-only">' + T.niveau + "</legend>" + niv.map(function (x) {
        return '<label class="q-niveau"><input type="radio" name="niveau" value="' + x[0] + '"' + (M.niveau === x[0] ? " checked" : "") + '><span class="q-etoiles" aria-hidden="true">' + (x[3] ? Array(x[3] + 1).join(svgE()) : [".7em", ".9em", "1.12em"].map(function (z) { return svgE().replace("<svg", "<svg style=\"font-size:" + z + "\""); }).join("")) + "</span><b>" + x[1] + "</b><small>" + x[2] + "</small></label>"; }).join("") + "</fieldset>" +
      '<label class="q-chrono-choix"><input type="checkbox" role="switch"' + (M.chrono ? " checked" : "") + "><span>" + T.chrono + "</span></label>" +
      '<p class="q-lancer"><button class="btn btn--or" type="button">' + T.go + '</button></p><p class="q-vues">' + T.vues(M.total.length, Q.length) + "</p>", "q-accueil");
    racine.querySelectorAll('[name="niveau"]').forEach(function (r) { r.onchange = function () { M.niveau = r.value; garde(); }; });
    racine.querySelector('[role="switch"]').onchange = function () { M.chrono = this.checked; garde(); };
    racine.querySelector(".btn").onclick = lance;
    if (focus) { haut(); racine.querySelector(".btn").focus({ preventScroll: true }); }
  }
  function lance() { partie = tirage(); pos = 0; notes = []; question(); }

  function question() {
    var q = partie[pos], vf = typeof q.r === "boolean", L = 2 * Math.PI * 29;
    var rep = vf ? [{ s: T.vf[0], ok: q.r }, { s: T.vf[1], ok: !q.r }] : melange(q.r.map(function (s, i) { return { s: s, ok: i === 0 }; }));
    /* les nombres se lisent mieux dans l'ordre */
    if (!vf && q.r.every(function (s) { return /^[\d\s]+( \D+)?$/.test(s); })) rep.sort(function (a, b) { return parseInt(a.s.replace(/\s(?=\d)/g, ""), 10) - parseInt(b.s.replace(/\s(?=\d)/g, ""), 10); });
    vue(q); fini = false;
    affiche('<ol class="q-suivi" aria-hidden="true">' + partie.map(function (_, i) { return '<li class="' + (i < pos ? (notes[i].ok ? "juste" : "rate") : i === pos ? "ici" : "") + '">' + svgE() + "</li>"; }).join("") + "</ol>" +
      '<div class="q-tete"><div class="q-tete__infos">' + etoiles(q.n) + '<span class="q-theme">' + T.themes[q.t] + "</span></div>" +
      (M.chrono ? '<div class="q-cercle" role="timer" aria-label="' + T.reste + '"><svg viewBox="0 0 64 64" aria-hidden="true"><circle class="fond" cx="32" cy="32" r="29"/><circle class="reste" cx="32" cy="32" r="29" stroke-dasharray="' + L + '"/></svg><b>' + DUREE + "</b></div>" : "") + "</div>" +
      '<h2 class="q-enonce" tabindex="-1"><span class="sr-only">' + T.q(pos + 1) + ". </span>" + net(q.q) + '</h2><div class="q-choix">' +
      rep.map(function (r, i) { return '<button class="q-rep" type="button" style="--i:' + (i + 3) + '"><i aria-hidden="true">' + "ABCD"[i] + "</i><span>" + net(r.s) + "</span></button>"; }).join("") + '</div><div aria-live="polite" class="q-zone"></div>', "q-question");
    haut(); racine.querySelector("h2").focus({ preventScroll: true });
    var B = Array.prototype.slice.call(racine.querySelectorAll(".q-rep"));
    B.forEach(function (b, i) { b.onclick = function () { reponse(i); }; });
    if (M.chrono) {
      var arc = racine.querySelector(".reste"), nb = racine.querySelector(".q-cercle b"), passe = 0, avant = performance.now(), dit = DUREE;
      var pas = function (t) {
        if (fini) return; var d = t - avant; avant = t; if (d > 0 && d < 1000) passe += d;   /* page en arrière-plan : le chrono attend */
        var r = Math.max(0, DUREE - passe / 1000), s = Math.ceil(r); if (s !== dit) { dit = s; nb.textContent = s; if (reduit) arc.style.strokeDashoffset = L * (1 - s / DUREE); }
        if (!reduit) arc.style.strokeDashoffset = L * (1 - r / DUREE);
        if (r <= 0) return reponse(-1); tic = requestAnimationFrame(pas);
      };
      tic = requestAnimationFrame(pas);
    }
    function reponse(k) {
      if (fini) return; fini = true; cancelAnimationFrame(tic);
      var ok = k >= 0 && rep[k].ok, bonne = rep.filter(function (r) { return r.ok; })[0].s; notes.push({ q: q, ok: ok, bonne: bonne });
      B.forEach(function (b, i) { b.disabled = true; b.classList.add(rep[i].ok ? "juste" : "fausse"); if (rep[i].ok) b.querySelector("i").innerHTML = COCHE; if (i === k) { b.classList.add("choisie"); if (!rep[i].ok) b.insertAdjacentHTML("beforeend", "<small>" + T.ta + "</small>"); } });
      var ici = racine.querySelector(".q-suivi .ici"); if (ici) ici.className = ok ? "juste" : "rate"; var cer = racine.querySelector(".q-cercle"); if (cer) cer.classList.add("fini");
      racine.querySelector(".q-zone").innerHTML = '<div class="q-suite"><div class="q-suite__texte"><p class="q-verdict">' + (ok ? T.oui : k < 0 ? T.temps : T.non) + '</p><p class="sr-only">' + net(ok ? "" : T.bonne(bonne)) + "</p><p>" + net(q.e) + "</p>" + ref(q) + '</div><button class="btn btn--or" type="button">' + (pos + 1 < partie.length ? T.suiv : T.fin) + "</button></div>";
      var s = racine.querySelector(".q-suite .btn"); s.onclick = function () { pos++; if (pos < partie.length) question(); else resultat(); };
      s.focus({ preventScroll: true });
      var bas = s.getBoundingClientRect().bottom + 18 - window.innerHeight; if (bas > 0) window.scrollBy({ top: bas, behavior: reduit ? "auto" : "smooth" });
    }
  }
  function ref(q) { return '<p class="q-ref"><a href="' + q.l + '" target="_blank" rel="noopener">' + net(q.s) + "</a></p>"; }

  function resultat() {
    var s = notes.filter(function (n) { return n.ok; }).length, rate = notes.filter(function (n) { return !n.ok; }), arcs = "";
    for (var i = 0; i < NB; i++) { var a = (i / NB) * 2 * Math.PI - Math.PI / 2 + .13, b = ((i + 1) / NB) * 2 * Math.PI - Math.PI / 2 - .13, p = function (x) { return (50 + 45 * Math.cos(x)).toFixed(2) + " " + (50 + 45 * Math.sin(x)).toFixed(2); }; arcs += '<path class="' + (i < s ? "or" : "") + '" style="--i:' + i + '" d="M' + p(a) + " A45 45 0 0 1 " + p(b) + '"/>'; }
    affiche('<div class="q-score" role="img" aria-label="' + T.score(s) + '"><svg viewBox="0 0 100 100" aria-hidden="true">' + arcs + "</svg><b>" + s + "<small> / " + NB + "</small></b></div>" +
      '<h2 tabindex="-1">' + T.titres[s === NB ? 4 : s >= 8 ? 3 : s >= 5 ? 2 : s >= 2 ? 1 : 0] + "</h2>" +
      '<div class="q-boutons"><button class="btn btn--or" type="button" data-r>' + T.rejouer + '</button><button class="btn btn--clair" type="button" data-p>' + T.partager + '</button></div><button class="q-lien" type="button">' + T.changer + "</button>" +
      document.getElementById("quiz-verset").innerHTML +
      (rate.length ? '<section class="q-revoir"><h3>' + T.revoir + "</h3><ul>" + rate.map(function (n) { return "<li><p>" + net(n.q.q) + "</p><p><b>" + net(n.bonne) + "</b></p>" + ref(n.q) + "</li>"; }).join("") + "</ul></section>" : "") +
      '<p class="q-vues">' + T.vues(M.total.length, Q.length) + "</p>", "q-fin");
    haut(); racine.querySelector("h2").focus({ preventScroll: true });
    racine.querySelector("[data-r]").onclick = lance; racine.querySelector(".q-lien").onclick = function () { accueil(true); };
    racine.querySelector("[data-p]").onclick = function () {
      var u = document.querySelector('link[rel="canonical"]').href, m = T.msg(s), bt = this;
      if (navigator.share) { navigator.share({ text: m, url: u }).catch(function () {}); return; }
      if (navigator.clipboard) navigator.clipboard.writeText(m + " " + u).then(function () { bt.textContent = T.copie; setTimeout(function () { bt.textContent = T.partager; }, 2200); }, function () {});
    };
  }
  /* Clavier : A, B, C, D ou 1, 2, 3, 4 */
  document.addEventListener("keydown", function (e) {
    if (fini || e.metaKey || e.ctrlKey || e.altKey) return; var k = "abcd".indexOf(e.key.toLowerCase()); if (k < 0) k = "1234".indexOf(e.key); if (k < 0) return;
    var b = racine.querySelectorAll(".q-rep")[k]; if (b) b.click();
  });
  accueil(false);
})();
