/* Livraison des livrets PDF après un paiement Stripe.
   /acheter      ouvre la page de paiement Stripe (?p=livret : « clé de recherche » du prix dans Stripe ; &l=tr pour le turc)
   /merci        page affichée juste après le paiement (vérifie le paiement auprès de Stripe)
   /webhook      Stripe prévient d'un paiement : envoi de l'e-mail avec le lien
   /telecharger  sert le PDF si le lien est authentique et encore valable
   Secrets (à saisir dans Cloudflare, jamais ici) : STRIPE_CLE, STRIPE_WEBHOOK, CLE_LIENS, RESEND_CLE.
   Le fichier à livrer est indiqué dans Stripe, sur le produit : métadonnée « fichier » = livret.pdf (ou a.pdf,b.pdf). */
const TXT = {
  fr: {
    titre: "Merci pour votre achat", intro: "Votre paiement est confirmé. Voici votre commande :", bouton: "Télécharger",
    delai: (d) => `Le lien fonctionne jusqu’au ${d}. Enregistrez le fichier sur votre appareil.`,
    mail: "Nous vous envoyons aussi ce lien par e-mail. Pensez à regarder dans les indésirables.",
    aide: "Un problème ? Écrivez-nous :", retour: "Retour au site", sujet: "Votre commande Islamedia",
    bonjour: "Assalamou aleykoum,", renonciation: "Vous avez demandé à recevoir le fichier PDF immédiatement et reconnu perdre votre droit de rétractation dès le début du téléchargement.",
    usage: "Fichier PDF à imprimer chez vous ou chez un imprimeur, pour votre usage personnel et familial. Merci de ne pas partager ni revendre le fichier.", total: "Total payé", cgv: "Conditions générales de vente",
    case: (u) => `J’accepte les [conditions générales de vente](${u}). Je demande à recevoir le fichier PDF immédiatement et je reconnais perdre mon droit de rétractation dès le début du téléchargement. Aucun livret papier n’est envoyé.`,
    indispo: "Livret indisponible", indispoTxt: "Ce livret n’est pas en vente pour le moment. Aucun paiement n’a été effectué.",
    attente: "Paiement en cours", attenteTxt: "Votre banque n’a pas encore confirmé le paiement. Vous recevrez le lien par e-mail dès qu’il sera validé.",
    expire: "Lien expiré", expireTxt: "Ce lien n’est plus valable. Écrivez-nous avec l’e-mail utilisé lors de l’achat : nous vous en enverrons un nouveau.",
    erreur: "Page indisponible", erreurTxt: "Nous n’arrivons pas à retrouver cette commande pour le moment. Si vous avez payé, vous n’avez rien perdu : réessayez dans quelques minutes ou écrivez-nous.",
  },
  tr: {
    titre: "Satın aldığınız için teşekkürler", intro: "Ödemeniz onaylandı. Siparişiniz:", bouton: "İndir",
    delai: (d) => `Bağlantı ${d} tarihine kadar geçerlidir. Dosyayı cihazınıza kaydedin.`,
    mail: "Bu bağlantıyı e-posta ile de gönderiyoruz. Gereksiz e-posta klasörüne de bakın.",
    aide: "Bir sorun mu var? Bize yazın:", retour: "Siteye dön", sujet: "Islamedia siparişiniz",
    bonjour: "Selamün aleyküm,", renonciation: "PDF dosyasını hemen almak istediğinizi ve indirme başladığında cayma hakkınızı kaybedeceğinizi kabul ettiniz.",
    usage: "Evde veya bir matbaada yazdırabileceğiniz PDF dosyasıdır; kişisel ve ailevi kullanım içindir. Lütfen dosyayı paylaşmayın ve satmayın.", total: "Ödenen tutar", cgv: "Satış koşulları (Fransızca)",
    case: (u) => `[Satış koşullarını](${u}) kabul ediyorum. PDF dosyasını hemen almak istiyorum ve indirme başladığında cayma hakkımı kaybedeceğimi kabul ediyorum. Basılı kitapçık gönderilmez.`,
    indispo: "Kitapçık satışta değil", indispoTxt: "Bu kitapçık şu anda satışta değil. Hiçbir ödeme alınmadı.",
    attente: "Ödeme bekleniyor", attenteTxt: "Bankanız ödemeyi henüz onaylamadı. Onaylandığında bağlantıyı e-posta ile alacaksınız.",
    expire: "Bağlantının süresi doldu", expireTxt: "Bu bağlantı artık geçerli değil. Satın alırken kullandığınız e-posta adresiyle bize yazın, yenisini gönderelim.",
    erreur: "Sayfa kullanılamıyor", erreurTxt: "Bu siparişi şu anda bulamıyoruz. Ödeme yaptıysanız kaybınız yok: birkaç dakika sonra tekrar deneyin veya bize yazın.",
  },
};
const enc = new TextEncoder();
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
const FICHIER = /^[a-z0-9][a-z0-9._-]*\.(pdf|zip|epub)$/i;

async function hmac(cle, texte) {
  const k = await crypto.subtle.importKey("raw", enc.encode(cle), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", k, enc.encode(texte)));
}
function egal(a, b) { // comparaison à durée constante
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
async function signatureValide(corps, entete, secret, maintenant) {
  const p = (entete || "").split(",").map((x) => x.trim().split("="));
  const t = p.find((x) => x[0] === "t")?.[1];
  if (!t || !secret || Math.abs(maintenant - Number(t)) > 300) return false;
  const attendu = await hmac(secret, `${t}.${corps}`);
  return p.some((x) => x[0] === "v1" && egal(x[1] || "", attendu));
}
async function acheter(env, url) {
  const l = url.searchParams.get("l") === "tr" ? "tr" : "fr", cle = url.searchParams.get("p") || "";
  if (!/^[a-z0-9_-]{2,60}$/.test(cle)) return message(env, l, "indispo", 404);
  const auth = { Authorization: `Bearer ${env.STRIPE_CLE}` };
  const q = new URLSearchParams([["lookup_keys[]", cle], ["active", "true"], ["expand[]", "data.product"]]);
  const r = await fetch(`https://api.stripe.com/v1/prices?${q}`, { headers: auth });
  if (!r.ok) throw new Error(`Stripe ${r.status}`);
  const prix = (await r.json()).data?.[0];
  if (!prix || prix.product?.active === false) return message(env, l, "indispo", 404);
  // On ne fait jamais payer si le fichier n'est pas prêt à être livré.
  const a = articles({ line_items: { data: [{ price: prix }] } });
  const prets = a.length && (await Promise.all(a.map((x) => env.EBOOKS.head(x.fichier)))).every(Boolean);
  if (!prets) { console.error("Vente bloquée, fichier manquant pour :", cle); return message(env, l, "indispo", 503); }
  const c = new URLSearchParams([["mode", "payment"], ["line_items[0][price]", prix.id], ["line_items[0][quantity]", "1"], ["locale", l],
    ["success_url", `${url.origin}/merci?session_id={CHECKOUT_SESSION_ID}`], ["cancel_url", env.SITE + (l === "tr" ? "/tr/" : "/")],
    ["consent_collection[terms_of_service]", "required"], ["custom_text[terms_of_service_acceptance][message]", TXT[l].case(`${env.SITE}/cgv.html`)],
    ["metadata[renonciation]", "oui"], ["metadata[produit]", cle]]);
  const s = await fetch("https://api.stripe.com/v1/checkout/sessions", { method: "POST", headers: { ...auth, "Content-Type": "application/x-www-form-urlencoded" }, body: c });
  if (!s.ok) throw new Error(`Création du paiement ${s.status}`);
  return new Response(null, { status: 303, headers: { Location: (await s.json()).url, "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
async function lireSession(env, id) {
  const u = new URL(`https://api.stripe.com/v1/checkout/sessions/${id}`);
  u.searchParams.append("expand[]", "line_items.data.price.product");
  const r = await fetch(u, { headers: { Authorization: `Bearer ${env.STRIPE_CLE}` } });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`Stripe ${r.status}`);
  return r.json();
}
function articles(s) {
  const res = [];
  for (const l of s.line_items?.data || []) {
    const p = l.price?.product || {}, noms = String(p.metadata?.fichier || "").split(",").map((x) => x.trim()).filter((x) => FICHIER.test(x));
    noms.forEach((f, i) => res.push({ nom: (p.name || l.description || f) + (noms.length > 1 ? ` (${i + 1}/${noms.length})` : ""), fichier: f }));
  }
  return res;
}
const langue = (s) => (String(s?.locale || "").startsWith("tr") ? "tr" : "fr");
const limite = (env, s) => s.created + Number(env.JOURS || 7) * 86400;
const dateTxt = (t, l) => new Intl.DateTimeFormat(l === "tr" ? "tr-TR" : "fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" }).format(new Date(t * 1000));
const prixTxt = (s, l) => new Intl.NumberFormat(l === "tr" ? "tr-TR" : "fr-FR", { style: "currency", currency: (s.currency || "eur").toUpperCase() }).format((s.amount_total || 0) / 100);
async function lien(env, origine, fichier, fin, l) {
  const q = new URLSearchParams({ f: fichier, e: String(fin), l, s: await hmac(env.CLE_LIENS, `${fichier}|${fin}`) });
  return `${origine}/telecharger?${q}`;
}

const STYLE = `body{margin:0;background:#F4F0E6;color:#123B2F;font:17px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:560px;margin:0 auto;padding:48px 20px}.logo{display:inline-block;padding:.45em 1.1em .5em;border-radius:99px;background:#123B2F;color:#F4F0E6;box-shadow:inset 0 0 0 1.5px #C5A15B;font-weight:800;text-decoration:none}
.logo b{color:#C5A15B}h1{margin:32px 0 8px;font-size:1.7rem;line-height:1.2}.a{margin:16px 0;padding:18px;border-radius:18px;background:#FBF9F3;box-shadow:inset 0 0 0 1px rgba(18,59,47,.13)}
.a p{margin:0 0 12px;font-weight:600}.b{display:inline-block;padding:12px 22px;border-radius:99px;background:#C5A15B;color:#17241E;font-weight:700;text-decoration:none}.d{color:#4A5B52;font-size:.95rem}a{color:#7D5F27}`;
function page(env, l, titre, corps, statut = 200) {
  const t = TXT[l];
  return new Response(`<!DOCTYPE html><html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(titre)} | Islamedia.fr</title><style>${STYLE}</style></head><body><main>
<a class="logo" href="${esc(env.SITE)}">Islamedia<b>.fr</b></a><h1>${esc(titre)}</h1>${corps}
<p class="d">${esc(t.aide)} <a href="mailto:${esc(env.REPONSE)}">${esc(env.REPONSE)}</a></p><p><a href="${esc(env.SITE)}${l === "tr" ? "/tr/" : "/"}">${esc(t.retour)}</a></p></main></body></html>`,
    { status: statut, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer", "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'" } });
}
const message = (env, l, cle, statut) => page(env, l, TXT[l][cle], `<p>${esc(TXT[l][cle + "Txt"])}</p>`, statut);

async function merci(env, url, maintenant) {
  const id = url.searchParams.get("session_id") || "";
  if (!/^cs_[A-Za-z0-9_]{10,200}$/.test(id)) return message(env, "fr", "erreur", 400);
  const s = await lireSession(env, id);
  if (!s) return message(env, "fr", "erreur", 404);
  const l = langue(s), t = TXT[l];
  if (s.payment_status !== "paid" && s.payment_status !== "no_payment_required") return message(env, l, "attente", 200);
  const fin = limite(env, s), a = articles(s);
  if (maintenant > fin) return message(env, l, "expire", 410);
  if (!a.length) { console.error("Produit sans métadonnée « fichier »", id); return message(env, l, "erreur", 500); }
  let h = `<p>${esc(t.intro)}</p>`;
  for (const x of a) h += `<div class="a"><p>${esc(x.nom)}</p><a class="b" href="${esc(await lien(env, url.origin, x.fichier, fin, l))}">${esc(t.bouton)}</a></div>`;
  return page(env, l, t.titre, h + `<p class="d">${esc(t.delai(dateTxt(fin, l)))}</p>` + (env.RESEND_CLE ? `<p class="d">${esc(t.mail)}</p>` : ""));
}

async function envoyer(env, origine, s) {
  const a = articles(s), dest = s.customer_details?.email;
  if (!a.length) throw new Error("Produit sans métadonnée « fichier »");
  if (!dest) throw new Error("Commande sans e-mail");
  if (!env.RESEND_CLE) return;
  const l = langue(s), t = TXT[l], fin = limite(env, s), renonce = s.consent?.terms_of_service === "accepted" && s.metadata?.renonciation === "oui";
  const bas = [t.delai(dateTxt(fin, l)), `${t.total} : ${prixTxt(s, l)}`, renonce ? t.renonciation : "", t.usage].filter(Boolean);
  let h = `<p>${esc(t.bonjour)}</p><p>${esc(t.intro)}</p>`, brut = `${t.bonjour}\n\n${t.intro}\n`;
  for (const x of a) {
    const u = await lien(env, origine, x.fichier, fin, l);
    h += `<p><strong>${esc(x.nom)}</strong><br><a href="${esc(u)}" style="display:inline-block;margin-top:8px;padding:12px 22px;border-radius:99px;background:#C5A15B;color:#17241E;font-weight:700;text-decoration:none">${esc(t.bouton)}</a></p>`;
    brut += `\n${x.nom}\n${u}\n`;
  }
  h += bas.map((x) => `<p>${esc(x)}</p>`).join("") + `<p><a href="${esc(env.SITE)}/cgv.html">${esc(t.cgv)}</a><br>${esc(t.aide)} ${esc(env.REPONSE)}<br>Samet GUNDUZ EI, SIRET 134 475 250 00012</p>`;
  brut += `\n${bas.join("\n")}\n\n${t.cgv} : ${env.SITE}/cgv.html\n${t.aide} ${env.REPONSE}\nSamet GUNDUZ EI, SIRET 134 475 250 00012\n`;
  const r = await fetch("https://api.resend.com/emails", { method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_CLE}`, "Content-Type": "application/json", "Idempotency-Key": `commande-${s.id}` },
    body: JSON.stringify({ from: env.EXPEDITEUR, to: [dest], reply_to: env.REPONSE, subject: t.sujet, html: `<div style="font:16px/1.6 sans-serif;color:#123B2F">${h}</div>`, text: brut }) });
  if (!r.ok) throw new Error(`E-mail ${r.status}`);
}
async function webhook(env, req, url, maintenant) {
  const corps = await req.text();
  if (!(await signatureValide(corps, req.headers.get("Stripe-Signature"), env.STRIPE_WEBHOOK, maintenant))) return new Response("Signature invalide", { status: 400 });
  const ev = JSON.parse(corps);
  if (ev.type === "checkout.session.completed" || ev.type === "checkout.session.async_payment_succeeded") {
    const s = await lireSession(env, ev.data.object.id); // on relit chez Stripe plutôt que de croire le message
    if (s && s.payment_status === "paid") await envoyer(env, url.origin, s); // en cas d'erreur : réponse 500, Stripe réessaie
  }
  return new Response("ok");
}
async function telecharger(env, url, maintenant, tete) {
  const q = url.searchParams, f = q.get("f") || "", e = q.get("e") || "", l = q.get("l") === "tr" ? "tr" : "fr";
  if (!FICHIER.test(f) || !/^\d{9,11}$/.test(e) || !egal(q.get("s") || "", await hmac(env.CLE_LIENS, `${f}|${e}`))) return message(env, l, "erreur", 403);
  if (maintenant > Number(e)) return message(env, l, "expire", 410);
  const o = tete ? await env.EBOOKS.head(f) : await env.EBOOKS.get(f);
  if (!o) { console.error("Fichier absent de l'espace privé :", f); return message(env, l, "erreur", 500); }
  const type = { pdf: "application/pdf", zip: "application/zip", epub: "application/epub+zip" }[f.split(".").pop().toLowerCase()];
  return new Response(tete ? null : o.body, { headers: { "Content-Type": type, "Content-Length": String(o.size), "Content-Disposition": `attachment; filename="${f}"`,
    "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex", "X-Content-Type-Options": "nosniff" } });
}
export default {
  async fetch(req, env) {
    const url = new URL(req.url), maintenant = Math.floor(Date.now() / 1000), lire = req.method === "GET" || req.method === "HEAD";
    try {
      if (!env.STRIPE_CLE || !env.CLE_LIENS) throw new Error("Secrets manquants : STRIPE_CLE ou CLE_LIENS");
      if (url.pathname === "/webhook" && req.method === "POST") return await webhook(env, req, url, maintenant);
      if (url.pathname === "/acheter" && req.method === "GET") return await acheter(env, url);
      if (url.pathname === "/robots.txt") return new Response("User-agent: *\nDisallow: /\n");
      if (url.pathname === "/merci" && lire) return await merci(env, url, maintenant);
      if (url.pathname === "/telecharger" && lire) return await telecharger(env, url, maintenant, req.method === "HEAD");
      return Response.redirect(env.SITE, 302);
    } catch (err) {
      console.error(err.message);
      return url.pathname === "/webhook" ? new Response("Erreur", { status: 500 }) : message(env, url.searchParams.get("l") === "tr" ? "tr" : "fr", "erreur", 502);
    }
  },
};
