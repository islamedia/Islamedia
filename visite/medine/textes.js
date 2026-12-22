/* ==========================================================================
   VISITE 3D — les textes (français, puis turc)
   Tu peux modifier les phrases entre guillemets. Ne change pas les années
   (622, 628…) placées au début des lignes : elles relient le texte à la 3D.
   ========================================================================== */
const TEXTES_VISITE = {
  fr: {
    auj: "Auj.", savoir: "En savoir plus", fermer: "Fermer",
    sans3d: "Ce navigateur ne permet pas l’affichage 3D. Essayez avec une version récente de Safari ou de Chrome.",
    reseau: "La visite n’a pas pu se charger. Vérifiez votre connexion, puis rechargez la page.",
    epoques: {
      622: { titre: "Bâtie par le Prophète ﷺ", src: "Sahîh al-Bukhârî, n° 3906 et 446 ; Qubâ : Saudipedia",
        texte: "À son arrivée à Médine, le Prophète ﷺ achète un terrain où séchaient des dattes. Des murs de terre, des troncs de palmier pour colonnes, des palmes pour toit : une cour d’environ 30 mètres sur 35. Juste avant, il avait fondé la mosquée de Qubâ, la première de l’islam.",
        vues: ["Vue du ciel", "Dans la cour", "Sous les palmes", "La palmeraie"] },
      628: { titre: "Agrandie par le Prophète ﷺ", src: "Surfaces : Saudipedia, Madain Project",
        texte: "En quelques années, elle est devenue trop petite. Le Prophète ﷺ l’agrandit, avec les mêmes matériaux : la terre, les troncs, les palmes.",
        vues: ["Vue du ciel", "Dans la cour", "Sous les palmes"] },
      650: { titre: "ʿUthmân ibn ʿAffân", src: "Sahîh al-Bukhârî, n° 446",
        texte: "Le troisième calife remplace les murs de terre par de la pierre, et les palmes du toit par du bois de teck.",
        vues: ["Vue du ciel", "Dans la cour", "Entre les colonnes"] },
      707: { titre: "Al-Walîd, calife omeyyade", src: "Surfaces : Saudipedia, Madain Project",
        texte: "Des murs couverts de mosaïques, et les quatre premiers minarets de la mosquée, un à chaque angle.",
        vues: ["Vue du ciel", "Dans la cour", "Entre les colonnes", "Un minaret"] },
      1279: { titre: "Le premier dôme", src: "Madain Project ; IslamQA, n° 110061",
        texte: "Un premier dôme, en bois, est élevé au-dessus de la chambre du Prophète ﷺ. Reconstruit plus tard, il ne sera peint en vert qu’en 1837.",
        vues: ["Le dôme de bois", "Vue du ciel", "Dans la cour"] },
      1861: { titre: "Reconstruction ottomane", src: "Surfaces : Saudipedia, Madain Project",
        texte: "Les Ottomans rebâtissent presque tout en pierre rouge, sous 170 coupoles. Le dôme est vert depuis 1837.",
        vues: ["Vue du ciel", "Le dôme vert", "Dans la cour", "Sous les coupoles"] },
      2026: { titre: "Aujourd’hui", src: "Rawda : al-Bukhârî, n° 1196 ; Muslim, n° 1391",
        texte: "Dix minarets, 27 dômes qui coulissent, 250 parasols géants sur l’esplanade : plus de 90 fois la surface de 622. Au cœur de la salle ancienne, la Rawda, entre l’emplacement de sa maison et le minbar.",
        vues: ["Vue du ciel", "Le dôme vert", "La Rawda", "Le minbar", "Sous les parasols", "La grande salle", "Les minarets"] }
    }
  },
  tr: {
    auj: "Bugün", savoir: "Daha fazla bilgi", fermer: "Kapat",
    sans3d: "Bu tarayıcı 3D görüntülemeyi desteklemiyor. Safari ya da Chrome’un güncel bir sürümüyle deneyin.",
    reseau: "Tur yüklenemedi. Bağlantınızı kontrol edip sayfayı yenileyin.",
    epoques: {
      622: { titre: "Hz. Peygamber ﷺ inşa etti", src: "Sahîh-i Buhârî, no. 3906 ve 446; Kuba: Saudipedia",
        texte: "Hz. Peygamber ﷺ Medine’ye varınca hurma kurutulan bir arsa satın alır. Kerpiç duvarlar, sütun olarak hurma kütükleri, çatı olarak hurma dalları: yaklaşık 30’a 35 metrelik bir avlu. Bundan hemen önce, İslam’ın ilk mescidi olan Kuba Mescidi’ni kurmuştu.",
        vues: ["Kuşbakışı", "Avluda", "Hurma dallarının altında", "Hurmalık"] },
      628: { titre: "Hz. Peygamber ﷺ genişletti", src: "Yüzölçümleri: Saudipedia, Madain Project",
        texte: "Mescit birkaç yıl içinde dar gelmeye başlar. Hz. Peygamber ﷺ onu aynı malzemelerle genişletir: kerpiç, hurma kütükleri, hurma dalları.",
        vues: ["Kuşbakışı", "Avluda", "Hurma dallarının altında"] },
      650: { titre: "Hz. Osman", src: "Sahîh-i Buhârî, no. 446",
        texte: "Üçüncü halife, kerpiç duvarların yerine taş duvarlar, çatıdaki hurma dallarının yerine de tik ağacı kullandırır.",
        vues: ["Kuşbakışı", "Avluda", "Sütunların arasında"] },
      707: { titre: "Emevî halifesi Velîd", src: "Yüzölçümleri: Saudipedia, Madain Project",
        texte: "Duvarlar mozaiklerle kaplanır ve her köşeye bir tane olmak üzere mescidin ilk dört minaresi yapılır.",
        vues: ["Kuşbakışı", "Avluda", "Sütunların arasında", "Bir minare"] },
      1279: { titre: "İlk kubbe", src: "Madain Project; IslamQA, no. 110061",
        texte: "Hz. Peygamber’in ﷺ odasının üzerine ahşap bir ilk kubbe yapılır. Sonradan yeniden inşa edilen kubbe ancak 1837’de yeşile boyanacaktır.",
        vues: ["Ahşap kubbe", "Kuşbakışı", "Avluda"] },
      1861: { titre: "Osmanlı döneminde yeniden inşa", src: "Yüzölçümleri: Saudipedia, Madain Project",
        texte: "Osmanlılar mescidin neredeyse tamamını kırmızı taştan, 170 kubbeyle yeniden inşa eder. Büyük kubbe 1837’den beri yeşildir.",
        vues: ["Kuşbakışı", "Yeşil Kubbe", "Avluda", "Kubbelerin altında"] },
      2026: { titre: "Bugün", src: "Ravza: Buhârî, no. 1196; Müslim, no. 1391",
        texte: "On minare, açılıp kapanan 27 kubbe, meydanda 250 dev şemsiye: 622’deki alanın 90 katından fazla. Eski bölümün kalbinde, evinin bulunduğu yer ile minber arasında Ravza yer alır.",
        vues: ["Kuşbakışı", "Yeşil Kubbe", "Ravza", "Minber", "Şemsiyelerin altında", "Büyük salon", "Minareler"] }
    }
  }
};
