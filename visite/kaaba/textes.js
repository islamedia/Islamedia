/* ==========================================================================
   VISITE 3D DE LA KAABA — les textes (français, puis turc)
   Tu peux modifier les phrases entre guillemets. Ne change pas les repères
   (abraham, 605…) placés au début des lignes : ils relient le texte à la 3D.
   ========================================================================== */
const TEXTES_VISITE = {
  fr: {
    auj: "Auj.", savoir: "En savoir plus", fermer: "Fermer",
    sans3d: "Ce navigateur ne permet pas l’affichage 3D. Essayez avec une version récente de Safari ou de Chrome.",
    reseau: "La visite n’a pas pu se charger. Vérifiez votre connexion, puis rechargez la page.",
    epoques: {
      abraham: { an: "≈ 4 000 ans", court: "Abraham", titre: "Abraham et Ismaël", mesure: "≈ 4,5 m de haut", src: "Coran 2:127 et 14:37 ; al-Bukhârî, n° 3364 ; dimensions rapportées par al-Azraqî",
        texte: "Dans une vallée où rien ne pousse, Abraham et son fils Ismaël, paix sur eux, élèvent les assises de la Maison. Les anciens historiens décrivent des murs de pierre sans toit, avec deux ouvertures au ras du sol. La date exacte n’est pas connue.",
        vues: ["Vue du ciel", "Devant les murs", "À l’intérieur", "La vallée"] },
      605: { an: "≈ 605", court: "605", titre: "Rebâtie par les Quraysh", mesure: "≈ 9 m de haut", src: "al-Bukhârî, n° 1584 ; Muslim, n° 1333 ; pour l’étoffe : sîra d’Ibn Ishâq",
        texte: "Les Quraysh la reconstruisent uniquement avec de l’argent honnête. Il en manque : ils la raccourcissent d’environ 3 mètres, posent un toit et surélèvent la porte. Le mur en arc entoure la partie restée dehors : le Hijr. Les clans se disputent l’honneur de poser la Pierre noire : Muhammad ﷺ la place sur une étoffe que tous soulèvent ensemble.",
        vues: ["Vue du ciel", "La porte surélevée", "Le Hijr et son mur en arc", "La Mecque"] },
      630: { titre: "Les 360 idoles", mesure: "≈ 9 m de haut", src: "al-Bukhârî, n° 2478 et 4287 ; Muslim, n° 1781",
        texte: "360 idoles entourent alors la Kaaba. Cette année-là, le Prophète ﷺ entre à La Mecque et les fait tomber : le lieu est rendu à l’adoration d’Allah seul. Les idoles sont montrées ici comme de simples pierres dressées.",
        vues: ["Vue du ciel", "Au milieu des pierres", "La porte"] },
      684: { titre: "Rebâtie par Ibn az-Zubayr", mesure: "≈ 13,5 m de haut", src: "Muslim, n° 1333 ; Saudipedia ; hauteur rapportée par al-Azraqî",
        texte: "En 683, la ville est assiégée et la Kaaba brûle. ʿAbd Allâh ibn az-Zubayr la relève sur le plan d’Abraham : plus longue, plus haute, avec deux portes au ras du sol. En 693, al-Hajjâj revient au plan des Quraysh, mais il garde la hauteur.",
        vues: ["Vue du ciel", "La porte au ras du sol", "Sous les portiques"] },
      783: { titre: "Sous les Abbassides", mesure: "≈ 13 m de haut", src: "Archnet ; IQNA et Al Jazeera pour la kiswa",
        texte: "Le calife al-Mahdî agrandit la mosquée : une vaste cour bordée de portiques entoure la Kaaba. Au fil des siècles, son voile, la kiswa, a été blanc, rouge ou vert. Il devient noir vers 1200, sous le calife an-Nâsir.",
        vues: ["Vue du ciel", "Dans la cour", "Sous les portiques", "Le voile blanc"] },
      1631: { titre: "Rebâtie pierre par pierre", mesure: "≈ 13 m de haut", src: "Agence de presse saoudienne (SPA) ; Archnet",
        texte: "En 1630, une crue monte jusqu’à la moitié des murs, et plusieurs s’effondrent. La Kaaba est rebâtie sous le sultan ottoman Murad IV : c’est l’édifice que l’on voit encore aujourd’hui. Autour, les portiques portent des dizaines de petites coupoles, ajoutées entre 1571 et 1577.",
        vues: ["Vue du ciel", "La porte et le voile", "La Pierre noire", "Sous les coupoles"] },
      2026: { titre: "Aujourd’hui", mesure: "≈ 13 m de haut", src: "Saudipedia ; Al Jazeera ; parole de ʿUmar : al-Bukhârî, n° 1597",
        texte: "Une cour de marbre blanc, des galeries à étages, des minarets de 89 mètres. Le voile de soie noire, brodé de fils d’or, est changé chaque année. À l’intérieur, une salle simple que soutiennent trois piliers de bois. Les musulmans se tournent vers la Kaaba, mais ils n’adorent qu’Allah.",
        vues: ["Vue du ciel", "Autour de la Kaaba", "La porte d’or", "La Pierre noire", "À l’intérieur", "Les minarets"] }
    }
  },
  tr: {
    auj: "Bugün", savoir: "Daha fazla bilgi", fermer: "Kapat",
    sans3d: "Bu tarayıcı 3D görüntülemeyi desteklemiyor. Safari ya da Chrome’un güncel bir sürümüyle deneyin.",
    reseau: "Tur yüklenemedi. Bağlantınızı kontrol edip sayfayı yenileyin.",
    epoques: {
      abraham: { an: "≈ 4000 yıl", court: "İlk", titre: "Hz. İbrahim ve Hz. İsmail", mesure: "Yükseklik ≈ 4,5 m", src: "Kur’an 2:127 ve 14:37; Buhârî, no. 3364; ölçüler: el-Ezrakî",
        texte: "Hiçbir şeyin yetişmediği bir vadide Hz. İbrahim ile oğlu Hz. İsmail Beytullah’ın temellerini yükseltir. Eski tarihçiler çatısı olmayan, zemin seviyesinde iki açıklığı bulunan taş duvarlardan söz eder. Kesin tarih bilinmemektedir.",
        vues: ["Kuşbakışı", "Duvarların önünde", "İçeride", "Vadi"] },
      605: { an: "≈ 605", court: "605", titre: "Kureyş yeniden inşa etti", mesure: "Yükseklik ≈ 9 m", src: "Buhârî, no. 1584; Müslim, no. 1333; örtü olayı: İbn İshak, Sîret",
        texte: "Kureyş, Kâbe’yi yalnızca helal kazançla yeniden inşa eder. Para yetmeyince yaklaşık 3 metre kısaltır, üzerine bir çatı yapar ve kapıyı yükseltirler. Yay biçimindeki duvar (Hatîm), dışarıda kalan bölümü, yani Hicr’i çevreler. Hacerülesved’i yerine koyma şerefi için kabileler tartışınca Hz. Muhammed ﷺ taşı bir örtünün üzerine koyar ve örtüyü hep birlikte kaldırırlar.",
        vues: ["Kuşbakışı", "Yükseltilen kapı", "Hicr ve yay biçimli duvarı", "Mekke"] },
      630: { titre: "360 put", mesure: "Yükseklik ≈ 9 m", src: "Buhârî, no. 2478 ve 4287; Müslim, no. 1781",
        texte: "O sırada Kâbe’nin çevresinde 360 put vardır. O yıl Hz. Peygamber ﷺ Mekke’ye girer ve putları devirir: burası yeniden yalnızca Allah’a ibadet edilen yer olur. Putlar burada sade dikili taşlar olarak gösterilmiştir.",
        vues: ["Kuşbakışı", "Taşların arasında", "Kapı"] },
      684: { titre: "İbnü’z-Zübeyr yeniden inşa etti", mesure: "Yükseklik ≈ 13,5 m", src: "Müslim, no. 1333; Saudipedia; yükseklik: el-Ezrakî",
        texte: "683’te şehir kuşatılır ve Kâbe yanar. Abdullah b. Zübeyr onu Hz. İbrahim’in planı üzerine yeniden inşa eder: daha uzun, daha yüksek ve zemin seviyesinde iki kapılı. 693’te Haccâc, Kureyş’in planına döner ama yüksekliği korur.",
        vues: ["Kuşbakışı", "Zemin seviyesindeki kapı", "Revakların altında"] },
      783: { titre: "Abbâsîler döneminde", mesure: "Yükseklik ≈ 13 m", src: "Archnet; kisve: IQNA ve Al Jazeera",
        texte: "Halife Mehdî mescidi genişletir: revaklarla çevrili geniş bir avlu Kâbe’yi kuşatır. Kâbe’nin örtüsü olan kisve yüzyıllar boyunca beyaz, kırmızı ya da yeşil olmuş, 1200’e doğru Halife Nâsır döneminde siyaha dönmüştür.",
        vues: ["Kuşbakışı", "Avluda", "Revakların altında", "Beyaz örtü"] },
      1631: { titre: "Taş taş yeniden inşa edildi", mesure: "Yükseklik ≈ 13 m", src: "Suudi Basın Ajansı (SPA); Archnet",
        texte: "1630’da sel suları duvarların yarısına kadar yükselir ve bazı duvarlar yıkılır. Kâbe, Osmanlı padişahı IV. Murad döneminde yeniden inşa edilir: bugün gördüğümüz yapı budur. Çevredeki revakların üzerinde 1571-1577 yıllarında eklenen küçük kubbeler vardır.",
        vues: ["Kuşbakışı", "Kapı ve örtü", "Hacerülesved", "Kubbelerin altında"] },
      2026: { titre: "Bugün", mesure: "Yükseklik ≈ 13 m", src: "Saudipedia; Al Jazeera; Hz. Ömer’in sözü: Buhârî, no. 1597",
        texte: "Beyaz mermer bir avlu, katlı revaklar, 89 metrelik minareler. Altın ipliklerle işlenmiş siyah ipek örtü her yıl yenilenir. İçeride, üç ahşap sütunun taşıdığı sade bir salon vardır. Müslümanlar Kâbe’ye yönelir ama yalnızca Allah’a ibadet eder.",
        vues: ["Kuşbakışı", "Kâbe’nin çevresinde", "Altın kapı", "Hacerülesved", "İçeride", "Minareler"] }
    }
  }
};
