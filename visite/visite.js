/* VISITE 3D — époques, vol libre, points de vue. Les textes sont dans textes.js, le rendu dans moteur3d.js. */
'use strict';
/* gunzip en JavaScript (RFC 1951/1952), pour Safari 15 à 16.3 */
function decompresse(u) {
  let p = 10; const f = u[3]; if (f & 4) p += 2 + u[p] + 256 * u[p + 1]; if (f & 8) while (u[p++]); if (f & 16) while (u[p++]); if (f & 2) p += 2;
  const n = u.length, o = new Uint8Array((u[n - 4] | u[n - 3] << 8 | u[n - 2] << 16 | u[n - 1] << 24) >>> 0); let k = 0, b = 0, c = 0;
  const bits = q => { while (c < q) { b |= u[p++] << c; c += 8; } const v = b & (1 << q) - 1; b >>>= q; c -= q; return v; };
  const arbre = l => { const nb = new Uint16Array(16), pr = new Uint16Array(16), s = new Uint16Array(l.length); for (const x of l) nb[x]++; nb[0] = 0; for (let i = 1; i < 16; i++) pr[i] = pr[i - 1] + nb[i - 1]; l.forEach((x, i) => { if (x) s[pr[x]++] = i; }); return [nb, s]; };
  const lis = ([nb, s]) => { let code = 0, first = 0, i = 0; for (let q = 1; q < 16; q++) { code |= bits(1); const m = nb[q]; if (code - m < first) return s[i + code - first]; i += m; first = first + m << 1; code <<= 1; } throw new Error('gzip'); };
  const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0], DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], OR = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
  for (let fin = 0; !fin;) { fin = bits(1); const t = bits(2); if (t === 0) { b = c = 0; const l = u[p] | u[p + 1] << 8; p += 4; o.set(u.subarray(p, p + l), k); p += l; k += l; continue; }
    let A, D; if (t === 1) { const l = []; for (let i = 0; i < 288; i++) l.push(i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8); A = arbre(l); D = arbre(Array(30).fill(5)); } else { const nl = bits(5) + 257, nd = bits(5) + 1, nc = bits(4) + 4, q = Array(19).fill(0); for (let i = 0; i < nc; i++) q[OR[i]] = bits(3); const C = arbre(q), l = []; while (l.length < nl + nd) { const s = lis(C); if (s < 16) l.push(s); else { const v = s === 16 ? l[l.length - 1] : 0; let r = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7); while (r--) l.push(v); } } A = arbre(l.slice(0, nl)); D = arbre(l.slice(nl)); }
    for (;;) { const s = lis(A); if (s < 256) o[k++] = s; else if (s === 256) break; else { let l = LB[s - 257] + bits(LX[s - 257]); const d = lis(D), e = DB[d] + bits(d < 4 ? 0 : (d >> 1) - 1); while (l--) { o[k] = o[k - e]; k++; } } } }
  return o;
}
{
const $ = s => document.querySelector(s), NB = '\u202f';
/* Repère : x vers l'est, z vers le sud (la qibla), y vers le haut ; l'origine est le centre de la mosquée de 622. Unités : mètres. */
const L10N = TEXTES_VISITE[document.documentElement.lang] || TEXTES_VISITE.fr, nombre = new Intl.NumberFormat(document.documentElement.lang === 'tr' ? 'tr-TR' : 'fr-FR');
/* Époques : surface (m²), hauteur du toit, zone d'ombre, points de vue [position, regard] dans l'ordre des noms de textes.js */
const EPOQUES = [
  { id: '622', m2: 1050, toit: 3, box: [-75, 75, 14, -75, 75], pts: [[[30, 34, 50], [-1, 0, -2]], [[6.5, 1.75, -9.5], [-5, 1.7, 13]], [[-11.5, 1.7, 9.2], [8, 1.7, 15]], [[-96, 17, 92], [4, 2, -4]]] },
  { id: '628', m2: 2475, toit: 3, box: [-90, 80, 14, -85, 75], pts: [[[34, 42, 58], [-9, 0, -7]], [[9, 1.75, -22], [-14, 1.8, 12]], [[-27, 1.7, 9.5], [8, 1.8, 15]]] },
  { id: '650', m2: 4071, toit: 5.5, box: [-95, 80, 16, -95, 80], pts: [[[48, 44, 72], [-16, 0, -10]], [[2, 2, -20], [-28, 3.6, 22]], [[-44, 2.1, 14.6], [20, 2.6, 18]]] },
  { id: '707', m2: 6440, toit: 8, box: [-130, 100, 32, -140, 95], pts: [[[72, 56, 98], [-14, 2, -22]], [[-14, 2.2, -50], [-17, 7, 10]], [[-40, 2.4, 12.6], [20, 3.6, 14]], [[58, 26, 60], [24, 17, 24]]] },
  { id: '1279', m2: 0, toit: 8, box: [-130, 100, 62, -140, 95], pts: [[[-6, 27, 58], [19, 14, 9]], [[70, 58, 96], [-8, 4, -20]], [[-14, 2.2, -50], [12, 10, 8]]] },
  { id: '1861', m2: 10303, toit: 8.8, box: [-130, 105, 62, -170, 100], pts: [[[86, 62, 112], [-10, 3, -36]], [[-4, 25, 56], [19, 15.5, 9]], [[-12, 2.2, -78], [-10, 7, 0]], [[-50, 2.3, 12.5], [14, 3.4, 12.5]]] },
  { id: '2026', m2: 98326, toit: 9, box: [-345, 350, 108, -385, 185], pts: [[[64, 150, 262], [-8, 0, -84]], [[-8, 24, 62], [18, 15, 8]], [[-15, 3.2, 5.2], [14, 2.1, 9.6]], [[12.4, 3.2, 12.4], [-8, 2.4, 8.8]], [[40, 3.2, 62], [86, 9, 38]], [[-100, 3.2, -172], [40, 5, -172]], [[150, 62, 150], [-20, 34, -80]]] }
].map(e => { const t = L10N.epoques[e.id]; return { ...e, an: e.id, titre: t.titre, texte: t.texte, src: t.src, aire: e.m2 ? `≈\u202f${nombre.format(e.m2)} m²` : '', vues: e.pts.map(([p, l], i) => [t.vues[i], p, l]) }; });
/* On n'entre pas dans la chambre du Prophète ﷺ ni sous son dôme : la caméra glisse autour. */
const CHAMBRES = [15, 20.8, 3.6, -5.8, 12], ENCEINTE = [15.3, 27, 6.6, 1, 15.5], GRILLE = [14.6, 27.5, 8.8, 3, 16], ZONES = { 622: [CHAMBRES], 628: [CHAMBRES], 707: [ENCEINTE], 1279: [ENCEINTE], 1861: [GRILLE], 2026: [GRILLE] }, DOME = { 1279: 1, 1861: 1, 2026: 1 };
const RECT = [[-15, .3, 17.5], [15, .3, 17.5], [15, .3, -17.5], [-15, .3, -17.5], [-15, .3, 17.5]];
const ATTENDU = 1855106; /* octets du premier chargement, pour la barre */
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches, tactile = matchMedia('(pointer: coarse)').matches;
const cv = $('#gl'); let mo; const DATA = new URL('data/', document.currentScript.src).href;
/* ---------- chargement ---------- */
let recu = 0; const attendu = ATTENDU;
/* Les modèles (.geo) sont compressés (gzip) ; decompresse() sert aux navigateurs qui n'ont pas DecompressionStream. */
const lire = async (nom, compte) => { const b = await telecharge(nom, compte), u = new Uint8Array(b); if (u[0] !== 31 || u[1] !== 139) return b; if ('DecompressionStream' in window) return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); return decompresse(u).buffer; };
async function telecharge(nom, compte) { const r = await fetch(DATA + nom); if (!r.ok) throw new Error(nom + ' ' + r.status); if (!compte || !r.body) return r.arrayBuffer(); const R = r.body.getReader(), P = []; let n = 0; for (;;) { const { done, value } = await R.read(); if (done) break; P.push(value); n += value.length; recu += value.length; avance(); } const o = new Uint8Array(n); let k = 0; for (const p of P) { o.set(p, k); k += p.length; } return o.buffer; }
const image = async (nom, compte) => { const b = new Blob([await lire(nom, compte)], { type: 'image/webp' }), u = URL.createObjectURL(b), i = new Image(); i.src = u; await i.decode(); URL.revokeObjectURL(u); return i; };
const avance = () => { const p = Math.min(1, recu / attendu); $('#barre i').style.transform = `scaleX(${p})`; };
const prets = {}; const charge = id => prets[id] || (prets[id] = (async () => { const e = EPOQUES.find(q => q.id === id), b = await lire(id + '.geo', id === EPOQUES[0].id && !mo.eres[id]), E = mo.ere(id, b, e.box); if (!mo.skies[E.sky]) mo.ciel(E.sky, await image(`ciel_${E.sky}.webp`)); return E; })().catch(x => { delete prets[id]; throw x; }));
/* ---------- caméra ---------- */
const cam = { p: [60, 60, 110], yaw: -.45, pitch: -.4, roll: 0, fov: 1, v: [0, 0, 0], r: null, u: null, f: null };
const vise = (p, l) => { const d = [l[0] - p[0], l[1] - p[1], l[2] - p[2]]; return [Math.atan2(d[0], -d[2]), Math.atan2(d[1], Math.hypot(d[0], d[2]))]; };
const axes = () => { const { yaw: a, pitch: b, roll: c } = cam, f = [Math.sin(a) * Math.cos(b), Math.sin(b), -Math.cos(a) * Math.cos(b)], r0 = [Math.cos(a), 0, Math.sin(a)], u0 = V3.cross(r0, f); cam.f = f; cam.r = r0.map((x, i) => x * Math.cos(c) + u0[i] * Math.sin(c)); cam.u = u0.map((x, i) => x * Math.cos(c) - r0[i] * Math.sin(c)); };
let vol = null;                                        // trajet vers un point de vue
const lisse = u => u * u * u * (u * (u * 6 - 15) + 10), ecart = (a, b) => { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; };
function vaVers(p, l, duree) { const [y, t] = vise(p, l), d = Math.hypot(p[0] - cam.p[0], p[1] - cam.p[1], p[2] - cam.p[2]); if (calme) { cam.p = p.slice(); cam.yaw = y; cam.pitch = t; cam.v = [0, 0, 0]; reveille(); return; } vol = { t: 0, T: duree || Math.min(4.2, 1.3 + d / 70), a: cam.p.slice(), b: p.slice(), y0: cam.yaw, dy: ecart(cam.yaw, y), p0: cam.pitch, p1: t, arc: Math.min(60, d * .16) * (Math.min(p[1], cam.p[1]) < 12 ? 1 : .35) }; cam.v = [0, 0, 0]; reveille(); }
const cle = {}, joy = { x: 0, y: 0 }, haut = { v: 0 }; let regard = [0, 0], fin = 0;
/* ---------- époques ---------- */
let cour = 0, A = null, B = null, front = null, veut = 0;
function carte(k) { const e = EPOQUES[k]; $('#an').textContent = e.an; $('#titre').textContent = e.titre; $('#aire').textContent = e.aire; $('#aire').hidden = !e.aire; $('#texte').textContent = e.texte; $('#src').textContent = e.src; $('#curseur').value = k; $('#curseur').setAttribute('aria-valuetext', `${e.an}, ${e.titre}`); $('#pas').style.setProperty('--k', k / (EPOQUES.length - 1)); document.querySelectorAll('#ans button').forEach((b, i) => b.setAttribute('aria-current', i === k)); $('#vues').replaceChildren(...e.vues.map(([n, p, l]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.onclick = () => vaVers(p, l); return b; })); $('#vues').scrollLeft = 0; }
async function aller(k, vue) {
  k = Math.max(0, Math.min(EPOQUES.length - 1, k)); veut = k; if (k === cour && A && !vue) { carte(k); return; } carte(k); const e = EPOQUES[k]; document.body.classList.toggle('attente', !mo.eres[e.id]);
  let E; try { E = await charge(e.id); } catch (x) { document.body.classList.remove('attente'); $('#alerte').hidden = false; return; } document.body.classList.remove('attente'); $('#alerte').hidden = true; if (veut !== k) return;
  if (front) { A = B; B = null; front = null; }
  try { history.replaceState(null, '', '#' + e.id); } catch (x) {} cour = k; if (!A || calme) { A = E; mo.active(E, 0); reveille(); } else if (A !== E) { mo.active(E, A.slot === 0 ? 1 : 0); B = E; front = { t: 0, c: [0, 0] }; reveille(); }
  if (vue !== undefined) vaVers(e.vues[vue][1], e.vues[vue][2]); else if (cam.p[1] < 9 && Math.hypot(cam.p[0], cam.p[2]) < 130 && !calme) vaVers(e.vues[0][1], e.vues[0][2], 2.6);   // les murs changent : on reprend de la hauteur
  const s = [k + 1, k - 1, k + 2].filter(i => EPOQUES[i]); for (const i of s) await charge(EPOQUES[i].id).catch(() => {});
}
/* ---------- boucle : on ne dessine que si quelque chose bouge ---------- */
let actif = false, net = false, t0 = 0, repos = 0, ech = 1, lent = 0; const lignes = [{ pts: RECT, col: [.96, .78, .42, .95], w: 3.2, dessus: true }]; let emprise = false;
function taille() { const d = Math.min(devicePixelRatio || 1, 2) * ech, w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } }
function reveille() { repos = 0; if (!actif && mo && A) { actif = true; t0 = performance.now(); requestAnimationFrame(tour); } }
function contourne(dt) {
  const id = EPOQUES[cour].id, p = cam.p, m = 26 * dt; let dx = 0, dz = 0;
  for (const [x0, x1, y1, z0, z1] of ZONES[id] || []) if (p[1] < y1 && p[0] > x0 && p[0] < x1 && p[2] > z0 && p[2] < z1) { const D = [[x0 - p[0], 0], [x1 - p[0], 0], [0, z0 - p[2]], [0, z1 - p[2]]].sort((a, b) => Math.hypot(...a) - Math.hypot(...b))[0]; [dx, dz] = D; }
  if (DOME[id] && p[1] > 8.6 && p[1] < 27.4) { const x = p[0] - 20.5, z = p[2] - 9, d = Math.hypot(x, z) || .01, R = 9.4 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, p[1] - 17) / 10.4, 2))); if (d < R) { dx = x / d * (R - d); dz = z / d * (R - d); } }
  const l = Math.hypot(dx, dz); if (l < 1e-4) return false; const k = Math.min(1, m / l); p[0] += dx * k; p[2] += dz * k; return true;
}
function avanceCam(dt) {
  if (vol) { vol.t += dt; const u = lisse(Math.min(1, vol.t / vol.T)); for (let i = 0; i < 3; i++) cam.p[i] = vol.a[i] + (vol.b[i] - vol.a[i]) * u; cam.p[1] += vol.arc * Math.sin(Math.PI * u); cam.yaw = vol.y0 + vol.dy * u; cam.pitch = vol.p0 + (vol.p1 - vol.p0) * u; cam.roll *= Math.exp(-dt * 6); if (vol.t >= vol.T) vol = null; return true; }
  const k = cle, mx = joy.x + (k.d ? 1 : 0) - (k.q ? 1 : 0), mz = -joy.y + (k.z ? 1 : 0) - (k.s ? 1 : 0), my = haut.v + (k.e ? 1 : 0) - (k.a ? 1 : 0), vit = Math.max(4.5, Math.min(95, 5 + Math.max(0, cam.p[1] - 2) * .62)) * (k.maj ? 2.2 : 1), a = cam.yaw;
  const w = [(Math.sin(a) * mz + Math.cos(a) * mx) * vit, my * vit * .62, (-Math.cos(a) * mz + Math.sin(a) * mx) * vit], g = 1 - Math.exp(-dt * 4.2); for (let i = 0; i < 3; i++) { cam.v[i] += (w[i] - cam.v[i]) * g; cam.p[i] += cam.v[i] * dt; }
  const r = 1 - Math.exp(-dt * 16), dx = regard[0] * r, dy = regard[1] * r; regard[0] -= dx; regard[1] -= dy; cam.yaw += dx; cam.pitch = Math.max(-1.45, Math.min(1.2, cam.pitch + dy)); if (fin) { const q = fin * (1 - Math.exp(-dt * 9)); fin -= q; for (let i = 0; i < 3; i++) cam.p[i] += cam.f[i] * q; }
  cam.roll += ((-mx * .055 - dx * .9) - cam.roll) * (1 - Math.exp(-dt * 5)); cam.p[1] = Math.max(1.6, Math.min(430, cam.p[1])); const d = Math.hypot(cam.p[0], cam.p[2] + 60); if (d > 760) { cam.p[0] *= 760 / d; cam.p[2] = (cam.p[2] + 60) * 760 / d - 60; }
  const pousse = contourne(dt); return pousse || Math.hypot(...cam.v) > .02 || Math.abs(regard[0]) + Math.abs(regard[1]) > 2e-4 || Math.abs(fin) > .01 || Math.abs(cam.roll) > 5e-4 || mx || mz || my;
}
function tour(t) {
  const dt = Math.min(.1, (t - t0) / 1000); t0 = t; let vie = avanceCam(dt); axes(); let R = 0;
  if (front) { front.t += dt; const u = Math.min(1, front.t / 2.7); R = 3 + 1300 * Math.pow(u, 3.1); vie = true; if (u >= 1) { A = B; B = null; front = null; } }
  taille(); cam.fov = cv.width < cv.height ? 1.05 : .82; { const c = mo.clarte(B && front.t > 1 ? B : A, cam.p, EPOQUES[cour].toit), d = c - (cam.k || 1); cam.k = (cam.k || 1) + d * (1 - Math.exp(-dt * 2.6)); if (Math.abs(d) > .01) vie = true; } mo.dessine(cam, A, B, R, [0, 0], emprise ? lignes : []); etiquette();
  // si l'image est lente à calculer, on réduit un peu la définition plutôt que la fluidité
  if (net) net = false; else if (dt > .034) { lent += dt; if (lent > .7 && ech > .5) { ech = Math.max(.5, ech * .82); lent = 0; } } else lent = Math.max(0, lent - dt * .5);
  if (!vie && ++repos > 3) { actif = false; if (ech < 1) { const e = ech; ech = 1; taille(); mo.dessine(cam, A, B, R, [0, 0], emprise ? lignes : []); ech = Math.min(1, e * 1.12); net = true; } return; } if (vie) repos = 0; requestAnimationFrame(tour);
}
function etiquette() { const e = $('#emp'); if (!emprise) { e.hidden = true; return; } const q = mo.projeter([0, 1, -17.5]); if (!q || q[0] < .02 || q[0] > .98 || q[1] < .05 || q[1] > .8) { e.hidden = true; return; } e.hidden = false; e.style.transform = `translate(${q[0] * cv.clientWidth}px,${q[1] * cv.clientHeight}px) translate(-50%,-130%)`; }
/* ---------- commandes ---------- */
{ const P = new Map(); let ecartement = 0, milieu = null; const S = () => 2.6 / Math.min(cv.clientWidth, cv.clientHeight);
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); vol = null; if (P.size === 2) { const [a, b] = [...P.values()]; ecartement = Math.hypot(a[0] - b[0], a[1] - b[1]); milieu = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; } document.body.classList.add('vu'); reveille(); });
  cv.addEventListener('pointermove', e => { const q = P.get(e.pointerId); if (!q) return; const dx = e.clientX - q[0], dy = e.clientY - q[1]; q[0] = e.clientX; q[1] = e.clientY; if (P.size === 1) { regard[0] -= dx * S(); regard[1] += dy * S(); } else if (P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], k = Math.max(4, cam.p[1]) * .0042; fin += (d - ecartement) * k * 2; ecartement = d; const c = -(m[0] - milieu[0]) * k, h = (m[1] - milieu[1]) * k; cam.p[0] += Math.cos(cam.yaw) * c; cam.p[2] += Math.sin(cam.yaw) * c; cam.p[1] += h; milieu = m; } reveille(); });
  const fini = e => { P.delete(e.pointerId); }; cv.addEventListener('pointerup', fini); cv.addEventListener('pointercancel', fini);
  cv.addEventListener('wheel', e => { e.preventDefault(); vol = null; fin -= Math.sign(e.deltaY) * Math.min(120, Math.abs(e.deltaY)) * Math.max(3, cam.p[1]) * .0032; reveille(); }, { passive: false }); }
{ const j = $('#joy'), b = j.firstElementChild; let id = null; const place = e => { const r = j.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / (R * .62), y = (e.clientY - r.top - R) / (R * .62); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } joy.x = Math.abs(x) < .08 ? 0 : x; joy.y = Math.abs(y) < .08 ? 0 : y; b.style.transform = `translate(${x * R * .5}px,${y * R * .5}px)`; reveille(); };
  j.addEventListener('pointerdown', e => { id = e.pointerId; j.setPointerCapture(id); vol = null; document.body.classList.add('vu'); place(e); }); j.addEventListener('pointermove', e => { if (e.pointerId === id) place(e); }); const f = e => { if (e.pointerId !== id) return; id = null; joy.x = joy.y = 0; b.style.transform = ''; }; j.addEventListener('pointerup', f); j.addEventListener('pointercancel', f); j.addEventListener('lostpointercapture', f); }
for (const [s, v] of [['#monte', 1], ['#descend', -1]]) { const b = $(s), on = e => { b.setPointerCapture(e.pointerId); vol = null; haut.v = v; reveille(); }, off = () => { haut.v = 0; }; b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off); b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { haut.v = v; reveille(); e.preventDefault(); } }); b.addEventListener('keyup', off); b.addEventListener('blur', off); b.addEventListener('contextmenu', e => e.preventDefault()); }
{ const M = { KeyW: 'z', KeyS: 's', KeyA: 'q', KeyD: 'd', ArrowUp: 'z', ArrowDown: 's', ArrowLeft: 'q', ArrowRight: 'd', KeyE: 'e', Space: 'e', KeyQ: 'a', KeyC: 'a', ShiftLeft: 'maj', ShiftRight: 'maj' }; addEventListener('keydown', e => { if (/INPUT|BUTTON/.test(e.target.tagName) && /Arrow|Space/.test(e.code)) return; const k = M[e.code]; if (!k || e.metaKey || e.ctrlKey) return; cle[k] = true; vol = null; reveille(); }); addEventListener('keyup', e => { const k = M[e.code]; if (k) cle[k] = false; }); addEventListener('blur', () => { for (const k in cle) cle[k] = false; }); }
$('#curseur').max = EPOQUES.length - 1; $('#curseur').addEventListener('input', e => aller(+e.target.value));
$('#ans').replaceChildren(...EPOQUES.map((e, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = i === EPOQUES.length - 1 ? L10N.auj : e.an; b.setAttribute('aria-label', `${e.an} : ${e.titre}`); b.onclick = () => aller(i); return b; }));
$('#prec').onclick = () => aller(veut - 1); $('#suiv').onclick = () => aller(veut + 1);
$('#plus').onclick = () => { const o = document.body.classList.toggle('lire'); $('#plus').setAttribute('aria-expanded', o); $('#plus').textContent = o ? L10N.fermer : L10N.savoir; };
$('#bemp').onclick = () => { emprise = !emprise; $('#bemp').setAttribute('aria-pressed', emprise); reveille(); };
$('#aide').onclick = () => { document.body.classList.toggle('vu'); };
addEventListener('pointerdown', e => { if (!(e.target.closest && e.target.closest('#aide'))) document.body.classList.add('vu'); }, true);
addEventListener('resize', reveille); document.addEventListener('visibilitychange', () => { if (!document.hidden) reveille(); });
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); $('#panne').hidden = false; });
/* ---------- départ ---------- */
(async () => {
  try { mo = new Moteur(cv, tactile); } catch (e) { document.body.classList.add('sans3d'); $('#charge').hidden = true; $('#panne').hidden = false; $('#panne p').textContent = L10N.sans3d; return; }
  try {
    const dep = Math.max(0, EPOQUES.findIndex(e => '#' + e.id === location.hash)); carte(dep);
    const [c, a, b] = await Promise.all([lire('commun.geo', true), image('tex_a.webp', true), image('tex_b.webp', true)]); mo.commun(c); mo.textures(a, 'ta'); mo.textures(b, 'tb'); const v = EPOQUES[dep].vues[0]; cam.p = [v[1][0] * 1.7, v[1][1] * 2.3, v[1][2] * 1.8]; [cam.yaw, cam.pitch] = vise(cam.p, v[2]); axes();
    await aller(dep); document.body.classList.add('pret'); vaVers(v[1], v[2], 4.4); window.__visite = { cam, mo, aller, vaVers, EPOQUES, tour, axes, etat: () => ({ A: A && A.id, B: B && B.id, cour, actif, ech }), dessine: () => { axes(); taille(); cam.k = mo.clarte(A, cam.p, EPOQUES[cour].toit); mo.dessine(cam, A, B, 0, [0, 0], emprise ? lignes : []); }, fige: () => { vol = null; front = null; if (B) { A = B; B = null; } } };
  } catch (e) { console.error(e); $('#charge').hidden = true; $('#panne').hidden = false; $('#panne p').textContent = L10N.reseau; }
})();
}
