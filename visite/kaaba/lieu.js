/* VISITE 3D — La Mecque : les époques et les points de vue. Les phrases sont dans textes.js.
   Repère : x vers l'est (le mur de la porte), z vers le sud, y vers le haut ; l'origine est le centre de la Kaaba. Unités : mètres. */
const LIEU = (() => {
  /* On ne traverse pas la Kaaba : la caméra glisse autour. ZN : le mur nord d'Abraham, plus loin que l'actuel. */
  const PLEINE = [-6.1, 6.1, 14.6, -7, 7], LONGUE = [-6.1, 6.1, 15, -11.1, 7], BASSE = [-6.1, 6.1, 10.4, -7, 7];
  return {
    data: new URL('data/', document.currentScript.src).href, attendu: 1961843, pres: 120, limite: { x: 0, z: 0, r: 620, y: 420 },
    /* Époques : hauteur sous les toits, zone d'ombre, points de vue [position, regard] dans l'ordre des noms de textes.js, fichiers partagés */
    epoques: [
      { id: 'abraham', toit: 2, box: [-60, 60, 12, -60, 60], pts: [[[27, 19, 27], [0, 1, -2]], [[17, 1.9, 9], [2, 2.3, -1]], [[-2.6, 1.8, 3.9], [2.4, 2.6, -9]], [[-60, 11, 46], [6, 4, -6]]] },
      { id: '605', toit: 3.5, box: [-85, 85, 18, -85, 85], pts: [[[36, 26, 34], [0, 2.5, -3]], [[17, 1.9, 7.4], [4, 3.8, 1.8]], [[-11, 9, -31], [0.6, 2.6, -8]], [[-58, 15, 50], [4, 4, -4]]] },
      { id: '630', toit: 3.5, box: [-85, 85, 18, -85, 85], pts: [[[39, 24, 30], [0, 1.5, 0]], [[21, 2.1, 19], [0, 3.6, -1]], [[17.5, 1.9, 5], [4, 3.4, 2.2]]] },
      { id: '684', toit: 0, box: [-90, 90, 20, -80, 80], pts: [[[44, 30, 36], [0, 4, -4]], [[17, 1.9, 7], [4, 3.6, 2.4]], [[-41.7, 2.2, 32.7], [0, 6, -4]]] },
      { id: '783', avec: ['voile'], toit: 7.2, box: [-125, 125, 34, -110, 110], pts: [[[74, 50, 70], [0, 1, 0]], [[34, 2, 24], [0, 6.4, 0]], [[-73.5, 2.4, 53.4], [0, 6, 0]], [[25, 5.5, 21], [0, 6.6, 0]]] },
      { id: '1631', avec: ['voile'], toit: 7.2, box: [-130, 130, 40, -115, 115], pts: [[[82, 54, 72], [0, 1, -2]], [[21, 3.4, 9], [2, 6.4, 0.6]], [[8.3, 1.9, 9.7], [5.05, 1.5, 5.95]], [[-76.8, 2.4, 46], [0, 6.2, 0]]] },
      { id: '2026', avec: ['voile'], toit: 13, box: [-300, 250, 96, -350, 240], pts: [[[92, 66, 96], [-4, 0, -4]], [[25, 2, 24], [0, 6.6, 0]], [[14.5, 3.4, 4.4], [3, 4.6, 2.8]], [[7.9, 1.9, 9.3], [5.05, 1.5, 5.95]], [[3.3, 4.1, 4.3], [-1.7, 5.7, -4.2]], [[56, 9, 44], [-70, 44, -66]]] }
    ],
    zones: { 605: [BASSE], 630: [BASSE], 684: [LONGUE], 783: [PLEINE], 1631: [PLEINE], 2026: [PLEINE] },
    /* le tracé doré : le plan d'Abraham, long de 16 mètres */
    trace: [[5.4, .35, 6.3], [5.4, .35, -10.4], [-5.4, .35, -10.4], [-5.4, .35, 6.3], [5.4, .35, 6.3]], etiquette: [0, 1, -10.4],
    /* l'intérieur d'aujourd'hui : on s'y déplace, sans traverser les murs ni les piliers */
    dedans: { id: '2026', b: [-3.6, 3.6, 3.7, 9.6, -4.5, 4.5], piliers: [[0, -2.35, .75], [0, 0, .75], [0, 2.35, .75]] },
    ici: p => Math.abs(p[0]) < 6.4 && Math.abs(p[2]) < 7.4 && p[1] < 14.4
  };
})();
