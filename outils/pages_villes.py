"""Fabrique les pages d'horaires par ville (français et turc), à partir de horaires/index.html et tr/namaz-vakitleri/index.html.
À relancer après toute modification de ces deux pages, ou quand les dates du Ramadan sont confirmées :
    python3 outils/pages_villes.py
Il met aussi à jour la liste des villes sur les deux pages générales et sitemap.xml."""
import datetime as D, html, json, math, re, subprocess, unicodedata
from pathlib import Path
R = Path(__file__).resolve().parent.parent
# ---- à mettre à jour chaque année / après l'annonce officielle
DEBUT, AID, HEGIRE, CONFIRME = D.date(2027, 2, 8), D.date(2027, 3, 9), 1448, False
VILLES = """Paris Marseille Lyon Toulouse Nice Nantes Montpellier Strasbourg Bordeaux Lille Rennes Toulon Reims Saint-Étienne Le_Havre
Villeurbanne Dijon Angers Grenoble Saint-Denis Nîmes Aix-en-Provence Clermont-Ferrand Le_Mans Brest Tours Amiens Annecy Limoges Metz""".split()
# ----
S, AN, NB = "https://islamedia.fr", DEBUT.year, "\u00a0"
liste = json.loads((R / "horaires/villes.json").read_text(encoding="utf-8"))
js = (R / "horaires.js").read_text(encoding="utf-8")
bloc = js[js.index("var DEPARTEMENTS"):]; DEPS = dict(re.findall(r'"(\w\w)": "([^"]+)"', bloc[:bloc.index("};")]))
b = js[js.index("var NOMS_TR"):]; NOMS_TR = dict(re.findall(r'"([^"]+)": "([^"]+)"', b[:b.index("};")]))
V = []
for n in [x.replace("_", " ") for x in VILLES]:
    c = [x for x in liste if x[0] == n and x[1] in DEPS]; assert len(c) == 1, (n, c)
    s = "".join(k for k in unicodedata.normalize("NFD", n.lower()) if not unicodedata.combining(k)).replace(" ", "-")
    V.append(dict(nom=n, dep=c[0][1], lat=c[0][2], lon=c[0][3], slug=s))
assert len({v["slug"] for v in V}) == len(V)
RAM = [DEBUT + D.timedelta(i) for i in range((AID - DEBUT).days)]; assert len(RAM) in (29, 30)
MOIS1 = [D.date(AN, m, 1) for m in range(1, 13)]
calc = json.loads(subprocess.run(["node", str(R / "outils/pages_villes.js")], input=json.dumps(dict(villes=V, dates=[str(d) for d in RAM + MOIS1])), capture_output=True, text=True, check=True).stdout)
for v, h in zip(V, calc): v["ram"], v["an"] = h[:len(RAM)], h[len(RAM):]
hm = lambda t: f"{t % 1440 // 60:02d}:{t % 60:02d}"
MF = "janvier février mars avril mai juin juillet août septembre octobre novembre décembre".split()
MFC = "janv. févr. mars avr. mai juin juil. août sept. oct. nov. déc.".split()
MT = "Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık".split()
JF, JT = "lundi mardi mercredi jeudi vendredi samedi dimanche".split(), "Pazartesi Salı Çarşamba Perşembe Cuma Cumartesi Pazar".split()
def un(j): return "1er" if j == 1 else str(j)
def dfr(d, an=False): return f"{JF[d.weekday()]} {un(d.day)} {MF[d.month-1]}" + (f" {d.year}" if an else "")
def dtr(d): return f"{d.day} {MT[d.month-1]} {JT[d.weekday()]}"
def a_(n): return "au " + n[3:] if n.startswith("Le ") else "à " + n
def de_(n):
    if n.startswith("Le "): return "du " + n[3:]
    return ("d’" if n[0] in "AÀÉEIOUY" else "de ") + n
def dur(m, tr): return f"{m//60} sa {m%60:02d} dk" if tr else f"{m//60} h {m%60:02d}"
def dist(a, b):
    p = math.radians; x = (p(b["lon"]) - p(a["lon"])) * math.cos(p((a["lat"] + b["lat"]) / 2)); return math.hypot(x, p(b["lat"]) - p(a["lat"]))
def tableau(tr, tetes, lignes, large=True):
    return (f'<div class="h-tableau-zone"><table class="h-tableau{" h-tableau--large" if large else ""}"><thead><tr>' + "".join(f'<th scope="col">{t}</th>' for t in tetes) + "</tr></thead><tbody>\n"
            + "\n".join("<tr>" + l + "</tr>" for l in lignes) + "\n</tbody></table></div>")
def cases(h, fort=()): return "".join(f'<td{" class=\"h-fort\"" if i in fort else ""}>{hm(t)}</td>' for i, t in enumerate(h))
def liens(vs, prefixe): return '<ul class="h-villes">' + "".join(f'<li><a href="{prefixe}{v["slug"]}/">{v["nom"]}</a></li>' for v in vs) + "</ul>"
COL = {False: "Fajr Lever Dhuhr Asr Maghrib Isha".split(), True: "İmsak Güneş Öğle İkindi Akşam Yatsı".split()}
def sections(v, tr):
    n = v["nom"]; r = v["ram"]; j1, jn = r[0], r[-1]; d1, dn = j1[4] - j1[0], jn[4] - jn[0]; e = v["ram"][-1][4] - V[0]["ram"][-1][4]
    proches = sorted((x for x in V if x is not v), key=lambda x: dist(v, x))[:6]
    if tr:
        autre = "" if n == "Paris" else (" Aynı gün akşam vakti Paris’le aynı dakikadadır." if e == 0 else f" Aynı gün akşam vakti Paris’ten {abs(e)} dakika {'sonra' if e > 0 else 'önce'} girer.")
        ram = (f'<h2>{n} {AN} Ramazan imsakiyesi</h2>\n<p>{n} için Ramazan’ın ilk günü ({dtr(DEBUT)}) imsak {hm(j1[0])}, iftar {hm(j1[4])}: oruç {dur(d1, 1)} sürer. Son gün ({dtr(RAM[-1])}) imsak {hm(jn[0])}, iftar {hm(jn[4])}: {dur(dn, 1)}.{autre}</p>\n'
               f'<p>Vakitler Diyanet (DİTİB) yöntemine göre hesaplanmıştır. Ramazan Bayramı: {AID.day} {MT[AID.month-1]} {AN} {JT[AID.weekday()]}.' + ("" if CONFIRME else " Tarihler resmî duyuruyla kesinleşir.") + ' Tek sayfalık baskı için sayfanın üstündeki “İmsakiyeyi yazdır” düğmesini kullanın.</p>')
        an = f"<h2>{n}: {AN} yılında namaz vakitleri</h2>\n<p>Her ayın ilk günü, Diyanet (DİTİB) yöntemi, yerel saatle. Başka bir gün için yukarıdaki aylık takvimi kullanın.</p>"
        pr, met = f"<h2>Yakındaki şehirler</h2>", ('<h2>Hesaplama yöntemi</h2>\n<p>Vakitler güneşin şehrin üzerindeki konumundan hesaplanır. Yöntemin ayrıntıları, resmî takvimlerle karşılaştırma ve kaynaklar <a href="../">namaz vakitleri sayfasında</a>dır. Cemaatle namaz için caminizin takvimine uyun.</p>')
        t0, ta, tous = ["Gün"] + COL[tr], ["Tarih"] + COL[tr], "Tüm şehirler"
    else:
        autre = "" if n == "Paris" else (" Ce jour-là, le maghrib tombe à la même minute qu’à Paris." if e == 0 else f" Ce jour-là, le maghrib tombe {abs(e)} minute{'s' if abs(e) > 1 else ''} plus {'tard' if e > 0 else 'tôt'} qu’à Paris.")
        ram = (f'<h2>Calendrier du Ramadan {AN} {a_(n)}</h2>\n<p>{a_(n)[0].upper() + a_(n)[1:]}, le premier jour du Ramadan ({dfr(DEBUT)}), le jeûne commence à {hm(j1[0])} et se rompt à {hm(j1[4])}, soit {dur(d1, 0)}. Le dernier jour ({dfr(RAM[-1])}), il va de {hm(jn[0])} à {hm(jn[4])}, soit {dur(dn, 0)}.{autre}</p>\n'
               f'<p>Horaires calculés selon la méthode de la Diyanet (DITIB). Aïd al-Fitr{NB}: {dfr(AID, True)}.' + ("" if CONFIRME else " Dates à confirmer à l’annonce officielle.") + f' Pour l’imprimer sur une page, touchez «{NB}Imprimer le calendrier{NB}» en haut de la page.</p>')
        an = f"<h2>Horaires de prière {a_(n)} au fil de l’année {AN}</h2>\n<p>Le premier jour de chaque mois, méthode de la Diyanet (DITIB), à l’heure locale. Pour un autre jour, utilisez le calendrier mensuel plus haut.</p>"
        pr, met = f"<h2>Villes proches {de_(n)}</h2>", ('<h2>Méthode de calcul</h2>\n<p>Les horaires dépendent de la position du soleil au-dessus de la ville. Le détail de la méthode, la comparaison avec les calendriers officiels et les sources sont sur la <a href="../">page des horaires de prière</a>. Pour la prière en commun, suivez les horaires de votre mosquée.</p>')
        t0, ta, tous = ["Jour"] + COL[tr], ["Date"] + COL[tr], "Toutes les villes"
    M = (lambda d: f"{d.day} {MT[d.month-1][:3]}") if tr else (lambda d: f"{un(d.day)} {MFC[d.month-1]}")
    l1 = [f'<th scope="row">{i} <span class="h-date">{M(d)}</span></th>' + cases(h, (0, 4)) for i, (d, h) in enumerate(zip(RAM, r), 1)]
    l2 = [f'<th scope="row">{M(d)}</th>' + cases(h) for d, h in zip(MOIS1, v["an"])]
    b = '<section class="conteneur h-ville-bloc">\n{}\n</section>\n'
    return (b.format(ram + "\n" + tableau(tr, t0, l1)) + b.format(an + "\n" + tableau(tr, ta, l2)) +
            b.format(pr + "\n" + liens(proches, "../") + f'\n<p style="margin-top:16px"><a href="../#villes">{tous}</a></p>') + b.format(met))
def remplacer(s, motif, val, n=1):
    s, k = re.subn(motif, lambda m: val, s, flags=re.S); assert k == n, (motif, k); return s
GEN = {False: ("horaires", "tr/namaz-vakitleri"), True: ("tr/namaz-vakitleri", "horaires")}
MARQ = r"\s*<!-- VILLES:DEBUT -->.*?<!-- VILLES:FIN -->"
adresses = []
for tr in (False, True):
    moi, lautre = GEN[tr]; f = R / moi / "index.html"; base = re.sub(MARQ, "", f.read_text(encoding="utf-8"), flags=re.S)
    # 1. liste des villes sur la page générale
    vs = sorted(V, key=lambda v: v["slug"])
    titre, txt = ("Şehirlere göre namaz vakitleri", f"Her şehrin sayfasında bugünün vakitleri, aylık takvim ve {AN} Ramazan imsakiyesi vardır. Şehriniz listede yoksa yukarıdaki aramayı kullanın.") if tr else \
                 ("Horaires de prière par ville", f"Chaque page donne les horaires du jour, le calendrier du mois et le calendrier du Ramadan {AN}. Votre ville n’est pas dans la liste\u00a0? Utilisez la recherche plus haut.")
    bl = f'\n  <!-- VILLES:DEBUT --><section class="conteneur h-ville-bloc" id="villes">\n<h2>{titre}</h2>\n<p>{txt}</p>\n{liens(vs, "")}\n</section><!-- VILLES:FIN -->'
    anc = '\n\n  <section class="conteneur h-explications"'; assert base.count(anc) == 1
    f.write_text(base.replace(anc, bl + anc), encoding="utf-8")
    # 2. pages par ville
    def chemin(m):
        p = m.group(2); return m.group(1) + ("../" if p == "./" else "../" + p) + '"'
    for v in V:
        n, sl = v["nom"], v["slug"]; s = re.sub(r'((?:href|src)=")(\.\.?/[^"]*)"', chemin, base)
        u, ufr, utr = f"{S}/{moi}/{sl}/", f"{S}/horaires/{sl}/", f"{S}/tr/namaz-vakitleri/{sl}/"; adresses.append((u, ufr, utr))
        retour = "../../../" if tr else "../../"
        s = remplacer(s, rf'href="{re.escape(retour + lautre)}/"', f'href="{retour}{lautre}/{sl}/"', 2)
        for a, c in (("horaires", ufr), ("tr/namaz-vakitleri", utr)): s = s.replace(f'"{S}/{a}/"', f'"{c}"', 4)
        j1 = v["ram"][0]; alt = NOMS_TR.get(n)
        if tr:
            nt = f"{n} ({alt})" if alt else n
            t, h1 = f"{nt} namaz vakitleri ve {AN} Ramazan imsakiyesi", f"{nt} namaz vakitleri"
            d = f"{nt} için bugünün namaz vakitleri, aylık takvim ve {AN} Ramazan imsakiyesi: ilk gün imsak {hm(j1[0])}, iftar {hm(j1[4])}. Diyanet (DİTİB) yöntemi, yazdırılabilir."
            intro, fil = f"{n}, {DEPS[v['dep']]} ({v['dep']}): bugünün vakitleri, aylık takvim ve {AN} Ramazan imsakiyesi. Diyanet (DİTİB) yöntemi ya da seçtiğiniz yöntem.", ("Ana sayfa", "Namaz vakitleri")
        else:
            t, h1 = f"Horaires de prière {a_(n)} et Ramadan {AN}", f"Horaires de prière {a_(n)}"
            d = f"Horaires de prière {a_(n)} aujourd’hui et ce mois-ci, et calendrier du Ramadan {AN} à imprimer : premier jour, fajr à {hm(j1[0])}, maghrib à {hm(j1[4])}. Méthode Diyanet (DITIB)."
            intro, fil = f"{n}, {DEPS[v['dep']]} ({v['dep']}){NB}: horaires du jour, calendrier du mois et calendrier du Ramadan {AN}. Méthode de la Diyanet (DITIB), ou celle de votre choix.", ("Accueil", "Horaires de prière")
        q = lambda x: html.escape(x, quote=True)
        s = remplacer(s, r"<title>.*?</title>", f"<title>{q(t)}</title>")
        for k, x in (('property="og:title"', t), ('name="description"', d), ('property="og:description"', d)): s = remplacer(s, rf'<meta {k} content="[^"]*">', f'<meta {k} content="{q(x)}">')
        acc = S + ("/tr/" if tr else "/")
        ld = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": i, "name": a, "item": b} for i, (a, b) in enumerate([(fil[0], acc), (fil[1], f"{S}/{moi}/"), (n, u)], 1)]}
        s = remplacer(s, r'<script type="application/ld\+json">.*?</script>', '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False, separators=(",", ":")) + "</script>")
        s = remplacer(s, r'aria-current="page"', 'aria-current="true"')
        dv = q(json.dumps(dict(nom=n, dep=v["dep"], region="", lat=v["lat"], lon=v["lon"], tz="Europe/Paris"), ensure_ascii=False))
        rac = "../../" if tr else "../"
        s = remplacer(s, rf'data-racine="{re.escape(rac)}"', f'data-racine="../{rac}" data-ville="{dv}" data-generale="../"')
        s = remplacer(s, r"(?<=data-h-titre>)[^<]*", q(h1)); s = remplacer(s, r'(?<=<p class="horaires-tete__intro">).*?(?=</p>)', q(intro))
        s = remplacer(s, r"(?<=data-h-ville>)Paris", q(n), 2); s = remplacer(s, r"(?<=data-h-region>)[^<]*", f"{DEPS[v['dep']]} ({v['dep']})")
        s = remplacer(s, r'  <section class="conteneur h-explications".*?</section>\n', sections(v, tr))
        o = R / moi / sl; o.mkdir(exist_ok=True); (o / "index.html").write_text(s, encoding="utf-8")
# 3. plan du site
p = R / "sitemap.xml"; s = re.sub(r"  <url><loc>[^<]*/(?:horaires|namaz-vakitleri)/[^/<]+/</loc>.*?</url>\n", "", p.read_text(encoding="utf-8"))
jour = D.date.today().isoformat()
aj = "".join(f'  <url><loc>{u}</loc><lastmod>{jour}</lastmod>' + "".join(f'<xhtml:link rel="alternate" hreflang="{l}" href="{x}"/>' for l, x in (("fr", a), ("tr", b), ("x-default", a))) + "</url>\n" for u, a, b in adresses)
p.write_text(s.replace("</urlset>", aj + "</urlset>"), encoding="utf-8")
print(len(adresses), "pages")
