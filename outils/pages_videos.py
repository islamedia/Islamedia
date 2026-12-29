"""Fabrique l'onglet Vidéos (videos/index.html et une page par vidéo), à partir de outils/videos/.
    python3 outils/pages_videos.py            les pages et le plan du site
    python3 outils/pages_videos.py --images   aussi les images de partage (il faut Playwright et Chrome)
Le menu et le pied de page viennent de decouvrir/index.html. Pour ajouter une vidéo : une ligne dans liste.py,
un texte dans textes.py, une animation dans animations.py, puis relance ce programme."""
import html, json, re, sys
from pathlib import Path
sys.dont_write_bytecode = True
R = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(R / "outils/videos"))
from animations import CSS, ET, svg
from liste import VIDEOS
from textes import CATS, PAGES
S, CSS_V, JS_V = "https://islamedia.fr", 1, 1
VI = {v[0]: v for v in VIDEOS}; NOM = {c[0]: c[1] for c in CATS}
MOIS = "janv. févr. mars avr. mai juin juil. août sept. oct. nov. déc.".split()
def date(i): a, m, j = map(int, i.split("-")); return f"{'1er' if j == 1 else j} {MOIS[m-1]} {a}"
def duree(s): return f"{s//60} min {s%60:02d}" if s >= 60 else f"{s} s"
def ico(d): return f'<svg class="vd-i" viewBox="0 0 24 24" aria-hidden="true"><path d="{d}"/></svg>'
FL, EX, RE = ico("M5 12h14M13 6l6 6-6 6"), ico("M7 17 17 7M9 7h8v8"), ico("M15 5l-7 7 7 7")
ETO = f'<svg class="vd-eto" viewBox="-50 -50 100 100" aria-hidden="true"><path d="{ET}"/></svg>'
ECH = f'<div class="vd-ech"><div>{svg("echelle", "Deux carrés à l’échelle : 1 050 m² et 98 326 m²")}</div><p><span><i class="k-petit"></i>1 050 m² en 622</span><span><i class="k-grand"></i>98 326 m² aujourd’hui</span><small>Dessin à l’échelle</small></p></div>'
def insec(h):
    """Espaces insécables : ponctuation, guillemets, nombres et unités."""
    N = "\u00a0"
    def f(t):
        t = re.sub(r" (?=[?!:;»])", N, t); t = re.sub(r"\b([Aa][lntrsz])-(?=[A-ZÂÎÛʿa-z])", "\\1\u2011", t); t = t.replace("« ", "«" + N)
        t = re.sub(r"(?<=\d) (?=\d{3})", N, t); return re.sub(r"(?<=\d) (?=m²|min|déc|nov|oct|s\b)", N, t)
    return "".join(x if x.startswith("<") else f(x) for x in re.split(r"(<[^>]*>)", h))
def notes(t): return re.sub(r"([^ ]+ »|[^ ]+) \{(\d)\}([.,]?)", lambda m: f'<span class="vd-nw">{m[1]}<a class="vd-nt" href="#src-{m[2]}" aria-label="Source {m[2]}">{m[2]}</a>{m[3]}</span>', t)
def texte_nu(t): return re.sub(r" \{\d\}", "", t)
def resume(t, n=158):
    """La description pour Google : des phrases entières tant qu'elles tiennent."""
    out = ""
    t = texte_nu(t)
    for p in re.split(r"(?<=[.?!]) (?=[A-ZÀÂÉÈÊÎÔ«])", t):
        if len(out) + len(p) + 1 > n: break
        out = (out + " " + p).strip()
    return out if len(out) >= 85 and out.count("«") == out.count("»") else t[:n - 1].rsplit(" ", 1)[0].rstrip(" ,:;«") + "…"

# ---- le squelette : en-tête, menu et pied repris de la page Découvrir
D = (R / "decouvrir/index.html").read_text(encoding="utf-8")
SCRIPT = D[D.index("<script>\n  (function () {"):D.index("</script>") + 9]
ENTETE = D[D.index('<a class="saut"'):D.index("</header>") + 9]
PIED = D[D.index('<footer class="pied">'):D.index("</footer>") + 9]
ANALYSE = D[D.index("<!-- Cloudflare Web Analytics"):D.index("</body>")]
STYLE_V = re.search(r"style\.css\?v=(\w+)", D)[1]; SCRIPT_V = re.search(r"/script\.js\?v=(\w+)", D)[1]
def cadre(b, prof):
    b = b.replace('<a href="./" aria-current="page">Découvrir</a>', '<a href="../decouvrir/">Découvrir</a>')
    ici = "./" if prof == 1 else "../"
    b, n = re.subn(r'<a href="\.\./videos/">Vidéos</a>', f'<a href="{ici}"{" aria-current=%spage%s" % (chr(34), chr(34)) if prof == 1 else " aria-current=%strue%s" % (chr(34), chr(34))}>Vidéos</a>', b); assert n == 1, n
    b = b.replace("../tr/islami-kesfet/", "../tr/")
    b = b.replace("Hadiths : Sahîh al-Bukhârî et Sahîh Muslim.", "Hadiths : recueil et numéro indiqués sur chaque page.")
    b = re.sub(r"^      (<a href=.*Le Coran)", r"        \1", b, flags=re.M) if "<footer" in b else b
    if prof == 2:
        b = re.sub(r'href="\.\./(?=[^"])', 'href="../../', b).replace('href="../"', 'href="../../"') if ici != "../" else re.sub(r'(<a href="\.\./" aria-current="true">)|href="\.\./', lambda m: m[1] or 'href="../../', b)
    return b
def page(prof, titre, desc, url, image, ld, corps, classe):
    u = "../" * prof; e = html.escape
    return f'''<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(titre + (" · Islamedia.fr" if len(titre) < 49 else ""), False)}</title>
<meta name="description" content="{e(desc)}">
<meta name="theme-color" content="#17241E">
<link rel="canonical" href="{S}/{url}">
<meta property="og:type" content="{"website" if prof == 1 else "article"}">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="Islamedia.fr">
<meta property="og:url" content="{S}/{url}">
<meta property="og:title" content="{e(titre)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:image" content="{S}/{image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{u}favicon.ico" sizes="48x48">
<link rel="icon" href="{u}images/icone-192.png" type="image/png" sizes="192x192">
<link rel="icon" href="{u}images/favicon.svg?v=2" type="image/svg+xml">
<link rel="apple-touch-icon" href="{u}images/apple-touch-icon.png?v=2">
<link rel="preload" href="{u}polices/scheherazade-new.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{u}style.css?v={STYLE_V}">
<link rel="stylesheet" href="{u}videos/videos.css?v={CSS_V}">
{SCRIPT}
{"".join('<script type="application/ld+json">' + json.dumps(x, ensure_ascii=False, separators=(",", ":")) + "</script>" for x in ld)}
</head>
<body class="page-videos {classe}">
{cadre(ENTETE, prof)}
<main id="contenu">
{insec(corps.replace('"@/', '"' + u))}
</main>

{cadre(PIED, prof)}
<script src="{u}videos/videos.js?v={JS_V}" defer></script>
<script src="{u}script.js?v={SCRIPT_V}" defer></script>
{ANALYSE}</body>
</html>
'''
def ariane(*l): return {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": i, "name": n, "item": f"{S}/{u}"} for i, (n, u) in enumerate(l, 1)]}
def panneau(k): return f'<span class="vd-pan p-{VI[k][2]}">{svg(k)}</span>'
def carte(k, base, h="h3"):
    v = VI[k]; return f'<a class="vd-carte" href="{base}{v[1]}/">{panneau(k)}<{h}>{v[3]}</{h}><small>{date(v[5])} · {duree(v[6])}</small></a>'

# ---- la liste
def liste():
    u = VIDEOS[0]; b = lambda c, n, q: f'<button type="button" class="vd-puce" data-cat="{c}" aria-pressed="{"true" if c == "tout" else "false"}">{n} <span>{q}</span></button>'
    h = f'''<section class="vd-hero"><span class="vd-motif" aria-hidden="true"></span><div class="conteneur vd-hero__in">
  <div><p class="surtitre">Vidéos</p><h1>Nos vidéos, <em>sources à l’appui</em></h1><p class="vd-intro">Chaque vidéo publiée sur nos réseaux, résumée en une page : l’essentiel, une animation et toutes les sources.</p></div>
  <a class="vd-une" href="{u[1]}/">{panneau(u[0])}<span class="vd-une__t"><small>{NOM[u[2]]}</small><b>{u[3]}</b><small>{date(u[5])} · {duree(u[6])}</small><span class="btn btn--or">Lire le résumé {FL}</span></span></a>
</div></section>
<div class="conteneur vd-corps">
<div class="vd-puces" role="group" aria-label="Catégories">{b("tout", "Tout", len(VIDEOS))}{"".join(b(c, n, sum(v[2] == c for v in VIDEOS)) for c, n, _ in CATS)}</div>
'''
    for c, n, d in CATS:
        h += f'<section class="vd-cat" id="{c}"><div class="vd-cat__e"><h2>{n}</h2><button type="button" class="vd-voir" data-cat="{c}">Tout voir</button><p>{d}</p></div>\n<div class="vd-rail">{"".join(carte(v[0], "") for v in VIDEOS if v[2] == c)}</div></section>\n'
    t, desc = "Nos vidéos sur l’islam, résumées avec leurs sources", "Jésus, le Paradis, La Mecque, l’abeille, le fer : chaque vidéo d’Islamedia résumée en une page, avec les versets, les hadiths et les études cités."
    ld = [ariane(("Accueil", ""), ("Vidéos", "videos/")), {"@context": "https://schema.org", "@type": "CollectionPage", "name": t, "url": f"{S}/videos/", "inLanguage": "fr", "mainEntity": {"@type": "ItemList", "numberOfItems": len(VIDEOS), "itemListElement": [{"@type": "ListItem", "position": i, "name": v[3], "url": f"{S}/videos/{v[1]}/"} for i, v in enumerate(VIDEOS, 1)]}}]
    return page(1, t, desc, "videos/", "images/apercu-videos.jpg", ld, h + "</div>", "page-videos--liste")

# ---- une vidéo
def fiche(v):
    k, slug, cat, titre, google, jour, sec, tt, ig, ligne = v; P = PAGES[k]; n = len(P["sources"])
    cites = {int(x) for x in re.findall(r"\{(\d)\}", str(P))} | {P["texte"][3]}
    assert cites == set(range(1, n + 1)), (k, cites, n); assert all(x in VI and x != k for x in P["suite"]), k
    voir = (f'<a class="vd-btn" href="https://www.instagram.com/reel/{ig}/" target="_blank" rel="noopener">Instagram {EX}</a>' if ig else "") + f'<a class="vd-btn" href="https://www.tiktok.com/@islamedia.fr/video/{tt}" target="_blank" rel="noopener">TikTok {EX}</a>'
    note = f'<p class="vd-leg">{P["note"]}</p>' if P["note"] else ""
    h = f'''<article class="vd-fi f-{cat}"><div class="vd-fi__g">
<div class="vd-fi__a"><div class="vd-an"><a class="vd-ret" href="../">{RE} Toutes les vidéos</a><div class="vd-mo">{svg(k, "Animation : " + titre)}</div>{note}</div></div>
<div class="vd-fi__c"><p class="vd-fi__m"><a href="../#{cat}">{NOM[cat]}</a><span>{date(jour)} · {duree(sec)}</span></p><h1>{titre}</h1>
<p class="vd-bref">{notes(P["bref"])}</p>
<div class="vd-regarde"><span>Voir la vidéo</span>{voir}</div>
'''
    if "questions" in P:
        h += '<section class="vd-blo"><h2>En trois questions</h2><div class="vd-qs">' + "".join(f'<div class="vd-q"><h3>{q}</h3><dl><div><dt>Christianisme</dt><dd>{a}</dd></div><div class="vd-isl"><dt>Islam</dt><dd>{notes(b)}</dd></div></dl></div>' for q, a, b in P["questions"]) + "</div></section>\n"
    else:
        h += '<section class="vd-blo"><h2>À retenir</h2><ul class="vd-pts">' + "".join(f'<li>{ETO}<div><h3>{x[0]}</h3><p>{notes(x[1])}</p>{ECH if len(x) > 2 else ""}</div></li>' for x in P["points"]) + "</ul></section>\n"
    a, f, r, nn = P["texte"]
    h += f'<blockquote class="vd-ver"><p class="vd-ar{" vd-ar--long" if len(a) > 50 else ""}" lang="ar" dir="rtl">{a}</p><p class="vd-fr">{f}</p><cite>{r}<a class="vd-nt" href="#src-{nn}" aria-label="Source {nn}">{nn}</a></cite></blockquote>\n'
    if P["action"]: h += f'<a class="btn btn--or" href="{P["action"][1]}">{P["action"][0]} {FL}</a>\n'
    h += '</div></div>\n<section class="vd-srcs" id="sources"><div class="conteneur"><h2>Sources</h2><ol>'
    for i, (ty, ref, no, u) in enumerate(P["sources"], 1):
        c = f'<span class="vd-s-n">{i}</span><span class="vd-s-t"><small>{ty}</small><b>{ref}</b><span>{no}</span></span>'; dehors = u and u.startswith("http")
        h += f'<li id="src-{i}">' + (f'<a href="{u}"{" target=%s_blank%s rel=%snoopener%s" % ((chr(34),) * 4) if dehors else ""}>{c}{EX if dehors else FL}</a>' if u else f"<div>{c}</div>") + "</li>"
    h += f'</ol></div></section>\n<section class="conteneur vd-suite"><h2>À voir ensuite</h2><div class="vd-rail vd-rail--trois">{"".join(carte(x, "../") for x in P["suite"])}</div></section></article>'
    desc = resume(P["bref"] + " " + (P["points"][0][1] if "points" in P else "")); img = f"images/videos/{slug}.jpg"; url = f"videos/{slug}/"
    ld = [ariane(("Accueil", ""), ("Vidéos", "videos/"), (titre, url)), {"@context": "https://schema.org", "@type": "Article", "headline": google, "description": desc, "inLanguage": "fr", "datePublished": ligne, "image": f"{S}/{img}", "mainEntityOfPage": f"{S}/{url}", "articleSection": NOM[cat], "author": {"@type": "Organization", "name": "Islamedia.fr", "url": f"{S}/"}, "publisher": {"@type": "Organization", "name": "Islamedia.fr", "url": f"{S}/", "logo": {"@type": "ImageObject", "url": f"{S}/images/icone-192.png"}}, "citation": [texte_nu(f"{x[1]}") for x in P["sources"]]}]
    return page(2, google, desc, url, img, ld, h, "page-videos--fiche")

def images():
    from playwright.sync_api import sync_playwright
    pol = (R / "polices").as_uri(); FOND = dict(signes="#123B2F", histoire="#C5A15B", comprendre="#DDE6DE", coran="#FBF9F3")
    ff = "".join(f'@font-face{{font-family:{a};font-weight:{w};src:url({pol}/{f})}}' for a, w, f in [("Manrope", 800, "manrope-800.woff2"), ("Inter", 600, "inter-600.woff2"), ('"Scheherazade New"', 400, "scheherazade-new.woff2")])
    st = f'''<style>{ff}*{{box-sizing:border-box;margin:0}}body{{width:1200px;height:630px;display:flex;background:#F4F0E6;color:#123B2F;font:600 28px/1.4 Inter}}
.g{{flex:none;width:540px;display:grid;place-items:center;overflow:hidden}}.g svg.mo{{width:440px;height:440px;overflow:visible}}.t{{flex:1;padding:56px 60px;display:flex;flex-direction:column;justify-content:center}}
small{{color:#7D5F27;font-size:27px}}h1{{margin:14px 0 40px;font:800 VARpx/1.12 Manrope;letter-spacing:-.02em;text-wrap:balance}}.l{{align-self:start;padding:11px 26px 13px;border-radius:99px;background:#123B2F;color:#F4F0E6;box-shadow:inset 0 0 0 2.5px #C5A15B;font:800 28px/1 Manrope}}.l i{{font-style:normal;color:#C5A15B}}{CSS}</style>'''
    (R / "images/videos").mkdir(exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox", "--allow-file-access-from-files"]); g = b.new_page(viewport=dict(width=1200, height=630)); tmp = R / "videos/.apercu.html"
        for k, sur, t, dest in [("mosquee", "Vidéos", "Nos vidéos, sources à l’appui", "images/apercu-videos.jpg")] + [(v[0], NOM[v[2]], v[3], f"images/videos/{v[1]}.jpg") for v in VIDEOS]:
            tmp.write_text(f'<!doctype html><meta charset=utf-8>{st.replace("VAR", str(62 if len(t) < 34 else 54 if len(t) < 48 else 48))}<div class="g" style="background:{FOND[VI[k][2]]}">{svg(k)}</div><div class="t"><small>{sur}</small><h1>{insec(t)}</h1><span class="l">Islamedia<i>.fr</i></span></div>', encoding="utf-8")
            g.goto(tmp.as_uri()); g.evaluate("document.fonts.ready"); g.evaluate("document.getAnimations().forEach(a=>{a.pause();a.currentTime=%d})" % (4300 if k in ("mosquee", "course", "noel", "paradis") else 5200 if k in ("fil", "nombres", "livres") else 3300)); g.wait_for_timeout(120)
            g.screenshot(path=str(R / dest), type="jpeg", quality=84)
        tmp.unlink(); b.close()

if __name__ == "__main__":
    css = (R / "videos/videos.css").read_text(encoding="utf-8"); m = "/* ANIMATIONS (fabriquées par outils/pages_videos.py : ne rien modifier en dessous) */"
    (R / "videos/videos.css").write_text(css.split(m)[0].rstrip() + "\n\n" + m + "\n" + CSS.strip() + "\n", encoding="utf-8")
    (R / "videos/index.html").write_text(liste(), encoding="utf-8")
    for v in VIDEOS: (R / "videos" / v[1]).mkdir(exist_ok=True); (R / "videos" / v[1] / "index.html").write_text(fiche(v), encoding="utf-8")
    p = R / "sitemap.xml"; l = [x for x in p.read_text(encoding="utf-8").split("\n") if f"<loc>{S}/videos/" not in x]
    i = max(j for j, x in enumerate(l) if "/tr/islami-kesfet/sorular/</loc>" in x) + 1
    l[i:i] = [f"  <url><loc>{S}/videos/</loc><lastmod>{max(v[9] for v in VIDEOS)}</lastmod></url>"] + [f"  <url><loc>{S}/videos/{v[1]}/</loc><lastmod>{v[9]}</lastmod></url>" for v in VIDEOS]
    p.write_text("\n".join(l), encoding="utf-8")
    if "--images" in sys.argv: images()
    print(len(VIDEOS), "pages vidéo")
