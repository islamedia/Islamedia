/* VISITE 3D — Médine : les époques et les points de vue. Les phrases sont dans textes.js.
   Repère : x vers l'est, z vers le sud (la qibla), y vers le haut ; l'origine est le centre de la mosquée de 622. Unités : mètres. */
const LIEU = (() => {
  /* On n'entre pas dans la chambre du Prophète ﷺ ni sous son dôme : la caméra glisse autour. */
  const CHAMBRES = [15, 20.8, 3.6, -5.8, 12], ENCEINTE = [15.3, 27, 6.6, 1, 15.5], GRILLE = [14.6, 27.5, 8.8, 3, 16], DOME = { x: 20.5, z: 9, r: 9.4, y0: 8.6, y1: 27.4, b: 17, h: 10.4 };
  return {
    data: new URL('data/', document.currentScript.src).href, attendu: 1855106,
    /* Époques : surface (m²), hauteur du toit, zone d'ombre, points de vue [position, regard] dans l'ordre des noms de textes.js */
    epoques: [
      { id: '622', m2: 1050, toit: 3, box: [-75, 75, 14, -75, 75], pts: [[[30, 34, 50], [-1, 0, -2]], [[6.5, 1.75, -9.5], [-5, 1.7, 13]], [[-11.5, 1.7, 9.2], [8, 1.7, 15]], [[-96, 17, 92], [4, 2, -4]]] },
      { id: '628', m2: 2475, toit: 3, box: [-90, 80, 14, -85, 75], pts: [[[34, 42, 58], [-9, 0, -7]], [[9, 1.75, -22], [-14, 1.8, 12]], [[-27, 1.7, 9.5], [8, 1.8, 15]]] },
      { id: '650', m2: 4071, toit: 5.5, box: [-95, 80, 16, -95, 80], pts: [[[48, 44, 72], [-16, 0, -10]], [[2, 2, -20], [-28, 3.6, 22]], [[-44, 2.1, 14.6], [20, 2.6, 18]]] },
      { id: '707', m2: 6440, toit: 8, box: [-130, 100, 32, -140, 95], pts: [[[72, 56, 98], [-14, 2, -22]], [[-14, 2.2, -50], [-17, 7, 10]], [[-40, 2.4, 12.6], [20, 3.6, 14]], [[58, 26, 60], [24, 17, 24]]] },
      { id: '1279', m2: 0, toit: 8, box: [-130, 100, 62, -140, 95], pts: [[[-6, 27, 58], [19, 14, 9]], [[70, 58, 96], [-8, 4, -20]], [[-14, 2.2, -50], [12, 10, 8]]] },
      { id: '1861', m2: 10303, toit: 8.8, box: [-130, 105, 62, -170, 100], pts: [[[86, 62, 112], [-10, 3, -36]], [[-4, 25, 56], [19, 15.5, 9]], [[-12, 2.2, -78], [-10, 7, 0]], [[-50, 2.3, 12.5], [14, 3.4, 12.5]]] },
      { id: '2026', m2: 98326, toit: 9, box: [-345, 350, 108, -385, 185], pts: [[[64, 150, 262], [-8, 0, -84]], [[-8, 24, 62], [18, 15, 8]], [[-15, 3.2, 5.2], [14, 2.1, 9.6]], [[12.4, 3.2, 12.4], [-8, 2.4, 8.8]], [[40, 3.2, 62], [86, 9, 38]], [[-100, 3.2, -172], [40, 5, -172]], [[150, 62, 150], [-20, 34, -80]]] }
    ],
    zones: { 622: [CHAMBRES], 628: [CHAMBRES], 707: [ENCEINTE], 1279: [ENCEINTE], 1861: [GRILLE], 2026: [GRILLE] }, domes: { 1279: DOME, 1861: DOME, 2026: DOME },
    /* le tracé doré : les murs de 622 */
    trace: [[-15, .3, 17.5], [15, .3, 17.5], [15, .3, -17.5], [-15, .3, -17.5], [-15, .3, 17.5]], etiquette: [0, 1, -17.5],
    /* la grande salle moderne n'est dessinée que lorsqu'on y est */
    ici: p => p[1] < 15.5 && Math.abs(p[0] + 6) < 212 && p[2] < 30 && p[2] > -262
  };
})();
