/* Calcul de la zakat, en français et en turc.
   Rien n'est envoyé ni enregistré : tout se calcule dans la page.

   À METTRE À JOUR CHAQUE ANNÉE :
   - GMP : seuil publié par la Grande Mosquée de Paris au nouvel an musulman,
     et date à partir de laquelle il n'est plus valable ;
   - les cours de l'or et de l'argent proposés d'avance (attribut value des
     champs z-or-prix et z-argent-prix, avec leur date, dans les deux pages). */
(function () {
  "use strict";
  var GMP = { montant: 9900, finLe: "2027-06-06" };
  var POIDS = { or85: 85, or80: 80.18, argent: 595 };
  var TAUX = 0.025;
  var tr = document.documentElement.lang === "tr";
  var T = tr ? {
    vide: "Tutarları girin, sonuç burada görünür.",
    sous: "Net varlığınız nisabın altında: zekât vermeniz gerekmez. Gönlünüzden sadaka verebilirsiniz.",
    an: "Varlığınız nisaba ulaşıyor. Üzerinden bir kamerî yıl geçince zekât gerekir; o gün ödenecek tutar yaklaşık {m} olur.",
    du: "Net varlığınızın kırkta biri (%2,5).",
    prix: "Nisabı hesaplamak için altın veya gümüş fiyatını girin.",
    faux: "Bir tutar okunamadı. Yalnızca rakam yazın, örneğin 1500 ya da 1500,50."
  } : {
    vide: "Remplissez les montants, le résultat s’affiche ici.",
    sous: "Votre patrimoine net est sous le seuil : la zakat n’est pas obligatoire. Vous pouvez toujours donner une sadaqa.",
    an: "Vous atteignez le seuil. La zakat sera due quand une année lunaire sera passée. À ce jour, elle serait d’environ {m}.",
    du: "Soit 2,5 % (un quarantième) de votre patrimoine net.",
    prix: "Indiquez le cours de l’or ou de l’argent pour calculer le seuil.",
    faux: "Un montant n’a pas pu être lu. Écrivez seulement des chiffres, par exemple 1500 ou 1500,50."
  };
  var $ = function (id) { return document.getElementById(id); };
  var euros = function (n) { return new Intl.NumberFormat(tr ? "tr-TR" : "fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n) + " €"; };
  var faux = false;

  /* « 1 500,50 », « 1.500,50 », « 1500.5 » → 1500.5 */
  function lire(id) {
    var c = $(id), s = c.value.replace(/[\s\u00a0\u202f€']/g, "");
    if (s === "") { c.removeAttribute("aria-invalid"); return 0; }
    if (s.indexOf(",") > -1 && s.indexOf(".") > -1) s = s.lastIndexOf(",") > s.lastIndexOf(".") ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, "");
    else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
    else s = s.replace(",", ".");
    if (!/^\d*\.?\d*$/.test(s) || s === ".") { c.setAttribute("aria-invalid", "true"); faux = true; return 0; }
    c.removeAttribute("aria-invalid");
    return parseFloat(s) || 0;
  }

  function calculer() {
    faux = false;
    var prixOr = lire("z-or-prix"), prixArgent = lire("z-argent-prix"), choix = $("z-seuil").value;
    var or = lire("z-or") * prixOr * (parseFloat($("z-carat").value) / 24);
    var avoirs = lire("z-liquide") + lire("z-placements") + or + lire("z-argent") * prixArgent + lire("z-stock") + lire("z-creances");
    var net = Math.max(0, avoirs - lire("z-dettes"));
    var seuil = choix === "gmp" ? GMP.montant : POIDS[choix] * (choix === "argent" ? prixArgent : prixOr);
    var due = Math.round(net * TAUX * 100) / 100, montant = 0, phrase;
    if (faux) phrase = T.faux;
    else if (avoirs === 0) phrase = T.vide;
    else if (!(seuil > 0)) phrase = T.prix;
    else if (net < seuil) phrase = T.sous;
    else if (!$("z-annee").checked) phrase = T.an.replace("{m}", euros(due));
    else { montant = due; phrase = T.du; }
    $("z-montant").textContent = euros(montant);
    $("z-phrase").textContent = phrase;
    $("z-d-avoirs").textContent = euros(avoirs);
    $("z-d-net").textContent = euros(net);
    $("z-d-seuil").textContent = seuil > 0 ? euros(seuil) : "—";
    $("z-perime").hidden = !(choix === "gmp" && new Date() >= new Date(GMP.finLe + "T00:00:00"));
    $("z-fitr-total").textContent = euros(Math.round(lire("z-personnes")) * lire("z-fitr-prix"));
  }

  var page = $("contenu");
  page.addEventListener("input", calculer);
  page.addEventListener("change", calculer);
  $("z-effacer").addEventListener("click", function () {
    ["z-liquide", "z-placements", "z-or", "z-argent", "z-stock", "z-creances", "z-dettes"].forEach(function (id) { $(id).value = ""; });
    $("z-annee").checked = false;
    calculer();
    $("z-liquide").focus();
  });
  calculer();
})();
