// Essais sans argent ni compte : faux Stripe, faux e-mail, faux espace privé.   node test/test.mjs
import w from "../src/index.js"; import { createHmac } from "node:crypto";
const now = Math.floor(Date.now() / 1000), PDF = new TextEncoder().encode("%PDF-essai"), mails = [], crees = []; let stripeHS = false, mailHS = false, ko = 0;
const prod = (n, f) => ({ price: { product: { name: n, metadata: f ? { fichier: f } : {} } } });
const S = (o) => ({ id: "cs_test_1234567890", created: now - 60, currency: "eur", amount_total: 1000, payment_status: "paid", locale: "fr", consent: { terms_of_service: "accepted" }, metadata: { renonciation: "oui" }, customer_details: { email: "client@example.com" }, line_items: { data: [prod("Livret <Ramadan>", "livret.pdf")] }, ...o });
const base = { ok: S({}), impaye: S({ payment_status: "unpaid" }), vieux: S({ created: now - 8 * 86400 }), pack: S({ locale: "tr", line_items: { data: [prod("Pack", "livret.pdf, planner.pdf")] } }), sans: S({ line_items: { data: [prod("X")] } }), pirate: S({ line_items: { data: [prod("X", "../secret.pdf")] } }) };
for (const k in base) base[k].id = `cs_test_${k}0000000000`;
globalThis.fetch = async (u, o) => {
  u = new URL(u);
  if (u.host === "api.resend.com") { if (mailHS) return new Response("", { status: 500 }); mails.push({ ...JSON.parse(o.body), cle: o.headers["Idempotency-Key"] }); return new Response("{}"); }
  if (stripeHS) return new Response("", { status: 503 });
  if (u.pathname === "/v1/prices") { const k = u.searchParams.get("lookup_keys[]"), f = { livret: "livret.pdf", absent: "absent.pdf", vide: "" }[k]; return Response.json({ data: f === undefined ? [] : [{ id: "price_1", product: { active: true, name: k, metadata: { fichier: f } } }] }); }
  if (u.pathname === "/v1/checkout/sessions" && o.method === "POST") { crees.push(o.body); return Response.json({ url: "https://checkout.stripe.com/x" }); }
  const s = Object.values(base).find((x) => u.pathname.endsWith(x.id)); return s ? Response.json(s) : new Response("{}", { status: 404 });
};
const env = { STRIPE_CLE: "x", STRIPE_WEBHOOK: "whsec_t", CLE_LIENS: "secret", RESEND_CLE: "r", SITE: "https://islamedia.fr", EXPEDITEUR: "I <c@islamedia.fr>", REPONSE: "islamedia.fr@gmail.com", JOURS: "7",
  EBOOKS: { get: async (f) => ["livret.pdf", "planner.pdf"].includes(f) ? { body: PDF, size: PDF.length } : null, head: async (f) => (["livret.pdf", "planner.pdf"].includes(f) ? { size: PDF.length } : null) } };
const go = (p, o) => w.fetch(new Request("https://v.test" + p, o), env), v = (c, m) => { console.log((c ? "OK    " : "ÉCHEC ") + m); if (!c) ko++; };
const err = console.error; console.error = () => {};
const merci = async (k) => { const r = await go("/merci?session_id=" + base[k].id); return [r.status, await r.text()]; };
const liens = (h) => [...h.matchAll(/href="([^"]*telecharger[^"]*)"/g)].map((m) => m[1].replace(/&#38;/g, "&").replace("https://v.test", ""));
let [st, h] = await merci("ok"); const L = liens(h);
v(st === 200 && L.length === 1 && h.includes("&#60;Ramadan&#62;"), "payé : page avec le lien, nom protégé");
let r = await go(L[0]); v(r.status === 200 && (await r.text()) === "%PDF-essai" && r.headers.get("content-type") === "application/pdf", "le lien donne le PDF");
v((await go(L[0].replace("livret.pdf", "planner.pdf"))).status === 403, "autre fichier avec le même lien : refusé");
v((await go(L[0].replace(/e=\d+/, "e=" + (now + 9e6)))).status === 403, "date prolongée à la main : refusée");
v((await go("/telecharger?f=livret.pdf")).status === 403, "sans signature : refusé");
const e = String(now - 10), s = createHmac("sha256", "secret").update(`livret.pdf|${e}`).digest("hex");
v((await go(`/telecharger?f=livret.pdf&e=${e}&s=${s}`)).status === 410, "lien expiré : refusé");
[st, h] = await merci("impaye"); v(!liens(h).length && h.includes("en cours"), "non payé : aucun lien");
[st, h] = await merci("vieux"); v(st === 410 && !liens(h).length, "commande de plus de 7 jours : aucun lien");
[st, h] = await merci("pack"); v(liens(h).length === 2 && h.includes('lang="tr"'), "pack : deux fichiers, page en turc");
[st, h] = await merci("sans"); v(st === 500 && !liens(h).length, "produit mal réglé : message, pas de lien");
[st, h] = await merci("pirate"); v(!liens(h).length, "nom de fichier anormal : ignoré");
v((await go("/merci?session_id=cs_test_inconnu00000")).status === 404 && (await go("/merci?session_id=../x")).status === 400, "commande inconnue : refusée");
const wh = (k, o = {}) => { const c = JSON.stringify({ type: o.type || "checkout.session.completed", data: { object: { id: base[k].id } } }), t = o.t || now; return go("/webhook", { method: "POST", body: c, headers: { "Stripe-Signature": `t=${t},v1=${createHmac("sha256", o.sec || "whsec_t").update(`${t}.${c}`).digest("hex")}` } }); };
v((await wh("ok")).status === 200 && mails.length === 1 && mails[0].to[0] === "client@example.com" && mails[0].text.includes("rétractation") && mails[0].cle.includes(base.ok.id), "message Stripe : e-mail envoyé, une seule fois par commande");
v((await go(mails[0].text.match(/https:\/\/v\.test(\S+)/)[1])).status === 200, "le lien de l'e-mail fonctionne");
v((await wh("ok", { sec: "faux" })).status === 400 && (await wh("ok", { t: now - 999 })).status === 400 && mails.length === 1, "faux message Stripe ou message trop ancien : refusé");
await wh("impaye"); await wh("ok", { type: "autre" }); v(mails.length === 1, "non payé ou autre évènement : pas d'e-mail");
mailHS = true; v((await wh("ok")).status === 500, "panne d'e-mail : Stripe réessaiera"); mailHS = false;
stripeHS = true; v((await go("/merci?session_id=" + base.ok.id)).status === 502, "panne de Stripe : message rassurant"); stripeHS = false;
r = await go("/acheter?p=livret&l=tr"); const c = crees[0];
v(r.status === 303 && r.headers.get("location").startsWith("https://checkout.stripe.com/") && c.get("consent_collection[terms_of_service]") === "required" && c.get("custom_text[terms_of_service_acceptance][message]").includes("cayma") && c.get("success_url") === "https://v.test/merci?session_id={CHECKOUT_SESSION_ID}", "achat : page Stripe, case obligatoire, retour vers /merci");
for (const k of ["absent", "vide", "inconnu", "../x"]) { r = await go("/acheter?p=" + k); v(r.status >= 400 && crees.length === 1, `achat « ${k} » : bloqué avant paiement`); }
v((await go("/")).status === 302, "autre adresse : retour au site");
console.error = err; console.log(ko ? `${ko} échec(s)` : "Tout est bon"); process.exit(ko ? 1 : 0);
