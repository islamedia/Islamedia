# Vente et livraison automatique des livrets PDF

Bouton « Acheter » du site → page de paiement Stripe → page de téléchargement et e-mail avec un lien valable 7 jours.
Ce dossier ne contient aucun mot de passe. **Ne mets jamais un PDF ni une clé secrète dans ce dépôt : il est public.**

## Mise en place (une seule fois, d'abord en mode test de Stripe)

1. **Cloudflare, stockage** : R2 → créer l'espace `islamedia-ebooks`, laissé privé, puis y déposer le PDF (`livret.pdf` : minuscules, sans espace ni accent).
2. **Cloudflare, programme** : Workers & Pages → Create application → GitHub → dépôt `Islamedia`, dossier racine `serveur-ventes`, nom `islamedia-ventes`. Noter l'adresse obtenue en `.workers.dev`.
3. **Stripe, compte** : dans les informations publiques, mettre `https://islamedia.fr/cgv.html` comme conditions d'utilisation (la page doit être en ligne).
4. **Stripe, produit** : créer le produit et son prix en euros. Métadonnée du produit : `fichier` = `livret.pdf`. Clé de recherche du prix (lookup key) : `livret`.
5. **Stripe, webhook** : ajouter `https://ADRESSE.workers.dev/webhook` avec les évènements `checkout.session.completed` et `checkout.session.async_payment_succeeded`.
6. **Resend** : ajouter le domaine `islamedia.fr`, recopier les lignes DNS demandées chez IONOS, créer une clé d'envoi.
7. **Cloudflare, secrets** du programme (type « Secret ») :
   - `STRIPE_CLE` : clé Stripe restreinte (Checkout Sessions en écriture ; Prices et Products en lecture)
   - `STRIPE_WEBHOOK` : secret du webhook (`whsec_…`)
   - `CLE_LIENS` : une longue suite au hasard (40 caractères ou plus)
   - `RESEND_CLE` : clé Resend. Sans elle, la page de téléchargement marche, mais aucun e-mail ne part.
8. Essai avec la carte de test 4242 4242 4242 4242, puis refaire les étapes 3, 4, 5 et 7 avec les vraies clés.

Bouton du site : `https://ADRESSE.workers.dev/acheter?p=livret` (`&l=tr` pour le turc).

## Ajouter un livret
Déposer le PDF dans R2, créer le produit dans Stripe (étape 4), puis le bouton sur le site. Pack : `fichier` = `livret.pdf,planner.pdf`.

## Un client n'a pas reçu son lien
Stripe → Webhooks → l'évènement → « Renvoyer ». Si la commande a plus de 7 jours, lui envoyer le PDF à la main.

Essais automatiques : `node test/test.mjs`
