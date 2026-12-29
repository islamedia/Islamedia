"""Les animations de l'onglet Vidéos, une par vidéo : dessins SVG de 200 x 200, couleurs de la charte uniquement.
Un prophète n'est jamais dessiné. Pour une nouvelle vidéo : ajoute MO['clé'] et, si besoin, ses mouvements dans CSS."""
import math
V,N,I,O,OC,B,M='#123B2F','#17241E','#F4F0E6','#C5A15B','#F1DDA4','#DDE6DE','#2B5A4A'
ET="M0 -46 L13.5 -32.5 L32.5 -32.5 L32.5 -13.5 L46 0 L32.5 13.5 L32.5 32.5 L13.5 32.5 L0 46 L-13.5 32.5 L-32.5 32.5 L-32.5 13.5 L-46 0 L-32.5 -13.5 L-32.5 -32.5 L-13.5 -32.5 Z"
AR="font-family:'Scheherazade New','Amiri Quran',serif"
TI="font-family:Manrope,system-ui,sans-serif;font-weight:800"
r=lambda x:f'{x:.1f}'.rstrip('0').rstrip('.')
def pol(cx,cy,R,a): a=math.radians(a-90); return cx+R*math.cos(a),cy+R*math.sin(a)
def ar(t,x,y,s,f,extra=''): return f'<text x="{x}" y="{y}" text-anchor="middle" font-size="{s}" fill="{f}" lang="ar" direction="rtl" style="{AR}"{extra}>{t}</text>'
def et(x,y,k,f,cls='',st=''): return f'<g transform="translate({x} {y}) scale({k})"><path d="{ET}" fill="{f}"{f" class={chr(34)}{cls}{chr(34)}" if cls else ""}{f" style={chr(34)}{st}{chr(34)}" if st else ""}></path></g>'
def ln(x1,y1,x2,y2,c,w,extra=''): return f'<line x1="{r(x1)}" y1="{r(y1)}" x2="{r(x2)}" y2="{r(y2)}" stroke="{c}" stroke-width="{w}" stroke-linecap="round"{extra}></line>'
def ci(x,y,R,f,extra=''): return f'<circle cx="{r(x)}" cy="{r(y)}" r="{r(R)}" fill="{f}"{extra}></circle>'
def an(x,y,R,c,w,extra=''): return f'<circle cx="{r(x)}" cy="{r(y)}" r="{r(R)}" fill="none" stroke="{c}" stroke-width="{w}"{extra}></circle>'
def pa(d,extra): return f'<path d="{d}" {extra}></path>'
def dl(s): return f' style="animation-delay:{s:.2f}s"'
MO={}

# --- SIGNES DE LA CREATION (fond vert) ---
t=''
for k in range(60):
    a=k*6; x1,y1=pol(100,100,80,a); x2,y2=pol(100,100,72 if k%5 else 66,a)
    if a!=36: t+=ln(x1,y1,x2,y2,B,2 if k%5 else 3,' opacity=".45"')
x1,y1=pol(100,100,84,36);x2,y2=pol(100,100,60,36)
MO['chance']=t+ln(x1,y1,x2,y2,O,6)+f'<g class="m-aig v">{ln(100,100,*pol(100,100,54,0),I,5)}</g>'+ci(100,100,11,O)+ci(100,100,4,N)
v1='M-240 0q10 -8 20 0t'+'20 0 '*34
sel=''.join(ci(x,y,z,I,f' class="m-sel"{dl(d)}') for x,y,z,d in[(34,146,3,0),(58,168,2.4,.6),(84,150,3.2,1.1),(108,172,2.6,.3),(132,148,2.8,1.5),(156,166,3.2,.8),(176,146,2.4,1.9),(20,176,2.6,1.3),(98,190,2.4,2.1),(148,188,2.6,.5)])
MO['eau']=f'<rect x="-240" y="122" width="700" height="300" fill="{N}"></rect><rect x="-240" y="72" width="700" height="51" fill="{M}"></rect>'+sel+f'<g transform="translate(0 66)"><g class="m-vague">{pa(v1+"V30H-240Z",f"fill={chr(34)}{M}{chr(34)}")}{pa(v1,f"fill={chr(34)}none{chr(34)} stroke={chr(34)}{B}{chr(34)} stroke-width={chr(34)}4{chr(34)} stroke-linecap={chr(34)}round{chr(34)}")}</g></g><g transform="translate(0 94)"><g class="m-vague">{pa(v1,f"fill={chr(34)}none{chr(34)} stroke={chr(34)}{B}{chr(34)} stroke-width={chr(34)}3{chr(34)} opacity={chr(34)}.45{chr(34)}")}</g></g>'+ln(-240,122,460,122,O,5,' class="m-puls2"')+pa('M100 16C107 30 115 38 115 48a15 15 0 0 1-30 0C85 38 93 30 100 16Z',f'fill="{OC}" class="m-puls"')
MO['montagnes']=pa('M46 118 82 168 98 150 122 186 156 118Z',f'fill="{M}"')+pa('M46 118 82 168 98 150 122 186 156 118',f'fill="none" stroke="{O}" stroke-width="3.5" stroke-linejoin="round" pathLength="1" class="m-trace"')+pa('M18 118 66 48 92 84 118 36 182 118Z',f'fill="{B}"')+pa('M118 36 137 60 126 68 117 58 104 66 107 56ZM66 48 80 67 68 74 54 66Z',f'fill="{O}"')+ln(12,118,188,118,I,3.5)
t=''
for k in range(7):
    rx,ry=10+k*9.5,14+k*11.5; a0,a1=[(200,20),(150,60),(215,-30),(165,25),(205,-5),(178,15),(196,-12)][k]
    p=lambda a:(100+rx*math.cos(math.radians(a)),104-ry*math.sin(math.radians(a)))
    x0,y0=p(a0);x3,y3=p(a1); big=1 if (a0-a1)>180 else 0
    t+=pa(f'M{r(x0)} {r(y0)}A{r(rx)} {r(ry)} 0 {big} 1 {r(x3)} {r(y3)}',f'fill="none" stroke="{O if k%2==0 else OC}" stroke-width="5" stroke-linecap="round" pathLength="1" class="m-trace"{dl(k*.14)}')
t+=''.join(pa(d,f'fill="none" stroke="{O}" stroke-width="5" stroke-linecap="round" pathLength="1" class="m-trace"{dl(.5)}') for d in['M90 112C90 134 84 148 76 160','M112 112C112 140 104 160 94 174','M131 118C130 144 122 164 113 178','M69 118C68 132 64 142 58 150'])
MO['empreintes']=t+f'<rect x="26" y="99" width="148" height="3" rx="1.5" fill="{I}" class="m-scan"></rect>'
inf='M100 100C122 58 182 58 182 100S122 142 100 100 18 58 18 100 78 142 100 100Z'
piece=lambda x,y,d:f'<g class="m-piece"{dl(d)}><rect x="{x}" y="{y}" width="42" height="11" rx="5.5" fill="{O}" stroke="{V}" stroke-width="2.5"></rect></g>'
MO['course']=''.join(piece(24+c*54,151-k*12.5,(k*3+c)*.05) for c,n in enumerate((5,7,10)) for k in range(n))+f'<g class="m-stele">{pa("M78 166V118a22 22 0 0 1 44 0V166Z",f"fill={chr(34)}{V}{chr(34)}")}{pa("M88 160V119a12 12 0 0 1 24 0V160Z",f"fill={chr(34)}none{chr(34)} stroke={chr(34)}{O}{chr(34)} stroke-width={chr(34)}2.5{chr(34)}")}</g>'+ln(14,166,186,166,V,4.5)
MO['coeur']=pa('M100 164C44 124 30 92 38 68 46 44 80 38 100 68 120 38 154 44 162 68 170 92 156 124 100 164Z',f'fill="{O}" class="m-coeur"')+f'<polyline points="8,104 62,104 74,78 92,134 106,90 114,104 192,104" fill="none" stroke="{I}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" pathLength="1" class="m-trace"></polyline>'
MO['fer']=ln(134,62,64,142,OC,4,' pathLength="1" stroke-dasharray=".3 .7" class="m-chute"')+ln(150,74,86,146,O,3,' pathLength="1" stroke-dasharray=".2 .8" class="m-chute" style="animation-delay:.5s"')+f'<g transform="translate(146 54) scale(.72)"><path d="{ET}" fill="{O}" class="m-tour"></path></g>'+ci(146,54,12,I)+f'<rect x="26" y="110" width="66" height="66" rx="13" fill="{I}"></rect><text x="59" y="154" text-anchor="middle" font-size="33" fill="{V}" style="{TI}">Fe</text>'
t=''
for g in range(3):
    s=''
    for k in range(14):
        x,y=pol(100,100,[88,66,78,56,92][(k*3+g)%5],k*360/14+g*8); s+=ci(x,y,[3.4,2.2,4.4,2.6][(k+g)%4],[O,I,OC,B][(k+g)%4])
    t+=f'<g class="m-expan v"{dl(-g*1.6)}>{s}</g>'
MO['bigbang']=t+ci(100,100,20,OC,' opacity=".35" class="m-puls"')+ci(100,100,9,I)
t=''
for k in range(8):
    x,y=pol(100,84,92 if k%2 else 80,k*45+22.5); t+=ln(100,84,x,y,B,1.6,' opacity=".6"')
for j,R in enumerate([18,35,53,71]):
    pts=[pol(100,84,R,k*45+22.5) for k in range(8)]
    d=f'M{r(pts[0][0])} {r(pts[0][1])}'
    for k in range(1,9):
        x,y=pts[k%8]; mx,my=pol(100,84,R*.8,k*45); d+=f'Q{r(mx)} {r(my)} {r(x)} {r(y)}'
    t+=pa(d,f'fill="none" stroke="{O if j%2 else OC}" stroke-width="2.2" pathLength="1" class="m-trace"{dl(j*.25)}')
sp=ln(100,-90,100,128,I,1.8)+''.join(pa(f'M{100+s*7} {136+j*5}q{s*13} {-13+j*7} {s*23} {j*6-2}',f'fill="none" stroke="{I}" stroke-width="2.6" stroke-linecap="round"') for s in(-1,1) for j in range(4))+f'<ellipse cx="100" cy="148" rx="11" ry="14" fill="{I}"></ellipse>'+ci(100,132,7,I)+pa('M100 142l5 6-5 6-5-6Z',f'fill="{O}"')
MO['araignee']=t+f'<g class="m-fil">{sp}</g>'
MO['chameau']=ci(148,58,20,O,' class="m-puls"')+pa('M-240 160C-160 140 -60 196 0 166C40 146 78 152 112 160S172 164 200 150C260 122 360 160 460 150V460H-240Z',f'fill="{M}"')+''.join(ln(x,118,x2,162,B,7) for x,x2 in[(78,75),(90,93),(130,126),(142,146)])+pa('M66 112C64 98 76 92 88 90 96 88 98 62 110 62S124 86 134 90C150 94 154 104 152 118 150 128 140 128 130 126H86C74 128 68 124 66 112Z',f'fill="{I}"')+f'<g class="m-tete" style="transform-box:view-box;transform-origin:72px 108px">{pa("M76 118C54 120 48 100 50 72",f"fill=none stroke={chr(34)}{I}{chr(34)} stroke-width={chr(34)}13{chr(34)} stroke-linecap={chr(34)}round{chr(34)}".replace("fill=none",f"fill={chr(34)}none{chr(34)}"))}{pa("M56 62C54 54 44 56 36 60 28 64 24 68 26 73 28 78 38 78 46 77 54 77 58 72 56 62Z",f"fill={chr(34)}{I}{chr(34)}")}{ci(43,65,2,V)}</g>'+pa('M152 104q10 6 6 22',f'fill="none" stroke="{I}" stroke-width="3.5" stroke-linecap="round"')
t=''; H=[(0,0),(1,0),(.5,1),(-.5,1),(-1,0),(-.5,-1),(.5,-1)]
for k,(a,b) in enumerate(H):
    cx,cy=96+a*50,106+b*43.5
    d='M'+'L'.join(f'{r(cx+25*math.sin(math.radians(60*i)))} {r(cy-25*math.cos(math.radians(60*i)))}' for i in range(6))+'Z'
    t+=pa(d,f'fill="{O}" stroke="{O}" stroke-width="3" stroke-linejoin="round" class="m-miel"{dl(k*.4)}')
bee=f'<ellipse cx="0" cy="-13" rx="8" ry="13" fill="{I}" opacity=".9" class="m-aile"></ellipse><ellipse cx="0" cy="0" rx="17" ry="11" fill="{OC}"></ellipse>'+ln(-4,-9,-4,9,N,5)+ln(5,-9,5,9,N,5)+ci(-14,-1,6,N)
MO['abeille']=t+f'<g transform="translate(150 48)"><g class="m-vol">{bee}</g></g>'

# --- PROPHETES ET HISTOIRE (fond or) ---
MO['echelle']=f'<rect x="20" y="20" width="160" height="160" fill="{V}" class="m-carre v"></rect><rect x="20" y="20" width="160" height="160" fill="none" stroke="{V}" stroke-width="2.5" stroke-dasharray="5 7"></rect><rect x="91.750" y="91.750" width="16.500" height="16.500" fill="{I}"></rect>'
B0='style="transform-origin:50% 100%'
def mina(x,h,d):
    y=160-h
    return f'<g class="m-mina" {B0}"><rect x="{x-5}" y="{y+22}" width="10" height="{h-22}" fill="{V}"></rect><rect x="{x-8}" y="{y+40}" width="16" height="4" fill="{V}"></rect><rect x="{x-8}" y="{y+20}" width="16" height="4" fill="{V}"></rect><rect x="{x-3.5}" y="{y+10}" width="7" height="11" fill="{V}"></rect><path d="M{x-4} {y+11}L{x} {y}L{x+4} {y+11}Z" fill="{V}"></path><path d="M{x+2} {y-8}a4 4 0 1 0 0 6 3.200 3.200 0 0 1 0-6Z" fill="{I}"></path></g>'
arc=''.join(f'<path d="M{x} 160V146a6.500 6.500 0 0 1 13 0V160Z" fill="{OC}"></path>' for x in(34,54,74,113,133,153))
dome=f'<g class="m-dome" {B0}"><path d="M100 84C104 92 124 98 124 118H76C76 98 96 92 100 84Z" fill="{M}" stroke="{V}" stroke-width="3" stroke-linejoin="round"></path><rect x="99" y="72" width="2.500" height="13" fill="{V}"></rect></g>'
MO['mosquee']=ci(100,42,14,I)+mina(32,118,.9)+mina(58,102,.7)+mina(142,102,.75)+mina(168,118,1)+dome+f'<g class="m-bati" {B0}"><rect x="22" y="118" width="156" height="42" fill="{V}"></rect><rect x="22" y="126" width="156" height="3" fill="{O}"></rect>{arc}</g>'+f'<rect x="87" y="138" width="26" height="22" fill="{I}"></rect><path d="M84 139q8-8 16-3 8-5 16 3Z" fill="{M}"></path><rect x="97" y="147" width="7" height="13" fill="{V}"></rect>'+f'<rect x="12" y="160" width="176" height="4" rx="2" fill="{V}"></rect>'
MO['influent']=''.join(an(100,100,94,V,3,f' class="m-onde"{dl(-k*1.1)}') for k in range(3))+et(100,100,1.28,V)+ar('مُحَمَّد',100,114,37,I)
gl=''
y=62
for k,s in enumerate(['<circle cx="64" cy="62" r="6" fill="none" stroke="#F1DDA4" stroke-width="3"></circle>',pa('M80 66l5-9 5 9 5-9 5 9',f'fill="none" stroke="{OC}" stroke-width="3" stroke-linejoin="round"'),pa('M108 68V56h12v12Z',f'fill="none" stroke="{OC}" stroke-width="3"'),pa('M130 68c0-16 12-16 12 0Z',f'fill="{OC}"')]): gl+=s
b1=f'<g class="m-ligne">{gl}{pa("M60 84h12M80 78v10M90 84a5 5 0 1 0 10 0 5 5 0 1 0-10 0M110 88l6-12 6 12M132 78h12v10",f"fill={chr(34)}none{chr(34)} stroke={chr(34)}{OC}{chr(34)} stroke-width={chr(34)}3{chr(34)} stroke-linejoin={chr(34)}round{chr(34)}")}</g>'
b2=f'<g class="m-ligne"{dl(.7)}>{pa("M56 106q6-9 12 0t12 0 12 0 12 0 12 0 12 0 12 0M56 119q6-8 12 0t12 0 12 0 12 0 12 0 12 0",f"fill={chr(34)}none{chr(34)} stroke={chr(34)}{I}{chr(34)} stroke-width={chr(34)}3{chr(34)}")}</g>'
b3=f'<g class="m-ligne"{dl(1.4)}><text x="100" y="143" text-anchor="middle" font-size="16" letter-spacing="2" fill="{O}" style="{TI}">ΠΤΟΛΕΜ</text><text x="98" y="161" text-anchor="middle" font-size="16" letter-spacing="2" fill="{O}" style="{TI}">ΑΙΟΣ</text></g>'
MO['rosette']=pa('M44 48 70 30 142 36 160 58 156 176 40 176Z',f'fill="{N}"')+b1+b2+b3
col=f'<rect x="76" y="40" width="48" height="10" rx="2" fill="{V}"></rect><rect x="82" y="50" width="36" height="7" fill="{V}"></rect><rect x="85" y="57" width="30" height="96" fill="{I}"></rect>'+''.join(f'<rect x="{x}" y="57" width="3.500" height="96" fill="{V}" opacity=".5"></rect>' for x in(91,98.2,105.5))+f'<rect x="78" y="153" width="44" height="11" rx="2" fill="{V}"></rect>'
MO['rum']=ln(18,166,182,166,V,4)+f'<g transform="translate(42 20.5) scale(.88)"><g class="m-colonne" style="transform-box:view-box;transform-origin:78px 164px">{col}</g></g>'
t=''
for i in range(9):
    for j in range(9):
        d=math.hypot(i-4,j-4)
        if d>4.6: continue
        t+=ci(20+i*20,20+j*20,5,V,f' class="m-allume"{dl(d*.32)}')
MO['expansion']=t+et(100,100,.34,I)
bi=lambda x,y,k,d:f'<g transform="translate({x} {y}) scale({k})"><path d="M-20 -6Q-9 -15 0 0 9 -15 20 -6 9 -7 0 7 -9 -7 -20 -6Z" fill="{V}" class="m-oiseau"{dl(d)}></path></g>'
MO['fil']=f'<g class="m-nuee">{bi(52,46,1.1,0)}{bi(100,30,.85,-.3)}{bi(146,50,1.15,-.5)}{bi(82,76,.8,-.2)}{bi(124,84,.9,-.6)}</g>'+''.join(ci(x,y,4,I,f' class="m-pierre"{dl(d)}') for x,y,d in[(52,92,0),(100,84,.5),(146,96,.25),(82,112,.8),(124,118,1.1)])+pa('M-240 168C-160 150 -60 200 0 172C46 150 92 156 128 166S180 166 200 158C260 134 360 170 460 158V460H-240Z',f'fill="{V}"')
MO['mecque']=''.join(f'<ellipse cx="100" cy="128" rx="{a}" ry="{b}" fill="none" stroke="{V}" stroke-width="5" stroke-linecap="round" stroke-dasharray=".1 11" class="m-tawaf"{dl(-k*.7)}></ellipse>' for k,(a,b) in enumerate([(56,24),(72,33),(88,42)]))+pa('M62 62 100 78V146L62 128Z',f'fill="{N}"')+pa('M138 62 100 78V146L138 128Z',f'fill="#26382F"')+pa('M62 62 100 47 138 62 100 78Z',f'fill="#3A4E44"')+pa('M62 76 100 92V101L62 85ZM138 76 100 92V101L138 85Z',f'fill="{OC}"')
MO['jesus']=pa('M44 178V92C44 54 72 40 100 20 128 40 156 54 156 92V178Z',f'fill="{V}"')+pa('M56 178V94C56 64 78 52 100 36 122 52 144 64 144 94V178Z',f'fill="none" stroke="{O}" stroke-width="2.5" pathLength="1" class="m-trace"')+''.join(ci(x,y,R,OC,f' class="m-clig"{dl(d)}') for x,y,R,d in[(100,58,3,0),(76,84,2,.5),(124,82,2.4,1),(72,156,2.2,1.4),(128,158,2,.8)])+ar('عِيسَىٰ',100,126,36,I)

# --- COMPRENDRE L'ISLAM (fond brume) ---
palm=pa('M96 178C98 146 94 118 102 88',f'fill="none" stroke="{V}" stroke-width="11" stroke-linecap="round"')+''.join(pa(d,f'fill="none" stroke="{V}" stroke-width="9" stroke-linecap="round"') for d in['M102 84C84 58 58 62 46 86','M102 84C92 44 66 38 48 46','M102 84C104 46 122 28 146 34','M102 84C122 54 150 58 160 82','M102 84C126 72 146 88 146 110','M102 84C80 74 62 90 62 112'])
MO['noel']=f'<g class="m-ab">{pa("M100 30 128 70H114L140 106H122L152 146H48L78 106H60L86 70H72Z",f"fill={chr(34)}{M}{chr(34)}")}<rect x="92" y="146" width="16" height="28" fill="{V}"></rect></g><g class="m-ba">{palm}'+''.join(ci(x,y,5.5,O,f' class="m-datte"{dl(d)}') for x,y,d in[(92,100,0),(112,102,.5),(102,108,.9)])+f'</g>'+ln(34,180,166,180,V,4)
MO['porc']=ci(100,100,62,I)+an(100,100,62,O,4,' pathLength="1" class="m-trace"')+an(100,100,44,B,3)+ar('حَلَال',100,118,48,V)+pa('M20 52V84M28 52V84M12 52V74C12 86 28 86 28 74M20 84V152',f'fill="none" stroke="{V}" stroke-width="5" stroke-linecap="round"')+pa('M180 152V52C168 62 168 92 172 104H180',f'fill="{V}" stroke="{V}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"')
MO['paradis']=pa('M40 160V88C40 52 74 38 100 20 126 38 160 52 160 88V160Z',f'fill="{V}"')+pa('M56 160V92C56 66 82 54 100 42 118 54 144 66 144 92V160Z',f'fill="{OC}"')+pa('M56 160V132C70 112 86 128 98 124 112 118 128 112 144 130V160Z',f'fill="{M}"')+ci(100,86,13,I,' class="m-puls"')+pa('M56 160V92C56 66 82 54 100 42V160Z',f'fill="{O}" class="m-porte" style="transform-origin:0 50%"')+pa('M144 160V92C144 66 118 54 100 42V160Z',f'fill="{O}" class="m-porte" style="transform-origin:100% 50%"')+f'<svg x="0" y="160" width="200" height="40" viewBox="0 0 200 40"><g class="m-vague"><path d="M-40 12q10-9 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0" fill="none" stroke="{V}" stroke-width="4"></path><path d="M-40 27q10-9 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0" fill="none" stroke="{O}" stroke-width="4"></path></g></svg>'
MO['mots']=f'<g class="m-bulle">{pa("M26 34H122A12 12 0 0 1 134 46V74A12 12 0 0 1 122 86H60L42 102V86H26A12 12 0 0 1 14 74V46A12 12 0 0 1 26 34Z",f"fill={chr(34)}{V}{chr(34)}")}<text x="74" y="68" text-anchor="middle" font-size="25" fill="{I}" style="{TI}">wallah</text></g><g class="m-bulle"{dl(.6)}>{pa("M98 104H174A12 12 0 0 1 186 116V142A12 12 0 0 1 174 154H168V170L150 154H98A12 12 0 0 1 86 142V116A12 12 0 0 1 98 104Z",f"fill={chr(34)}{O}{chr(34)}")}'+''.join(ci(x,129,5.5,N,f' class="m-clig"{dl(k*.25)}') for k,x in enumerate((116,136,156)))+'</g>'
MO['epreuves']=ci(140,58,24,O,' class="m-soleil"')+pa('M50 88A22 22 0 0 1 52 44 30 30 0 0 1 110 38 26 26 0 0 1 126 88Z',f'fill="{V}"')+''.join(ln(x,102,x-6,118,M,4,f' class="m-pluie"{dl(d)}') for x,d in[(58,0),(78,.4),(98,.2),(118,.6)])+f'<g class="m-pousse" style="transform-origin:50% 100%">{pa("M100 176C100 158 100 148 100 134M100 152C86 150 78 142 76 130 90 130 98 138 100 152ZM100 146C112 144 122 136 124 122 110 122 101 132 100 146Z",f"fill={chr(34)}{M}{chr(34)} stroke={chr(34)}{M}{chr(34)} stroke-width={chr(34)}4{chr(34)} stroke-linecap={chr(34)}round{chr(34)} stroke-linejoin={chr(34)}round{chr(34)}")}</g>'+ln(40,178,160,178,V,4)
bk=lambda x,h,f,c,t,d,s:f'<g class="m-livre"{dl(d)}><rect x="{x}" y="{172-h}" width="40" height="{h}" rx="4" fill="{f}"></rect><rect x="{x}" y="{172-h+10}" width="40" height="3" fill="{c}" opacity=".7"></rect><rect x="{x}" y="159" width="40" height="3" fill="{c}" opacity=".7"></rect><text transform="translate({x+26} {172-h/2}) rotate(-90)" text-anchor="middle" font-size="{s}" letter-spacing="1.500" fill="{c}" style="{TI}">{t}</text></g>'
MO['livres']=bk(32,112,M,I,'TORAH',0,17)+bk(80,122,O,N,'ÉVANGILE',.4,16)+bk(128,134,V,OC,'CORAN',.8,18)+ln(22,175,178,175,V,4)
MO['akbar']=''.join(an(100,100,96,[V,O,M][k],4,f' class="m-onde"{dl(-k*1.1)}') for k in range(3))+ci(100,100,58,V)+ar('أَكْبَر',100,117,46,I)

# --- LE CORAN (fond clair) ---
def roul(x,fin,d):
    s=''.join(f'<text x="22" y="{52+(k)*56}" text-anchor="middle" font-size="44" fill="{I}" style="{TI}">{c}</text>' for k,c in enumerate([fin]+[(fin+q)%10 for q in(3,5,8,2,6)]))
    return f'<rect x="{x}" y="60" width="48" height="80" rx="11" fill="{V}"></rect><svg x="{x+2}" y="64" width="44" height="72" viewBox="0 0 44 72"><g class="m-roule"{dl(d)}>{s}</g></svg>'
MO['nombres']=roul(20,3,0)+roul(76,6,.25)+roul(132,5,.5)+ln(20,158,180,158,O,4)+ln(20,42,180,42,O,4)
t=an(100,100,72,O,2.5,' opacity=".55"')
for k,c in enumerate('كلفيفلك'):
    x,y=pol(100,100,72,154.3-k*51.43); t+=ci(x,y,20,V)+ci(x,y,20,O,f' class="m-paire"{dl(1.1+abs(3-k)*-.4)}')+ar(c,r(x),r(y+(7 if c!='ي' else 3)),27,I)
MO['palindrome']=t+f'<g class="m-orbe v">{ci(100,56,6.5,O)}</g>'+an(100,100,44,V,1.6,' stroke-dasharray="3 6"')+ci(100,100,15,OC,' class="m-puls"')+an(100,100,15,V,2.5)
t=f'<rect x="38" y="22" width="124" height="156" rx="10" fill="{I}" stroke="{V}" stroke-width="3"></rect><rect x="47" y="31" width="106" height="138" rx="5" fill="none" stroke="{O}" stroke-width="2"></rect>'
for k,w in enumerate([84,84,84,84]): t+=f'<rect x="{142-w}" y="{50+k*23}" width="{w}" height="8" rx="4" fill="{V}" class="m-ecrit" style="transform-origin:100% 50%;animation-delay:{k*.35}s"></rect>'
MO['dernier']=t+f'<rect x="100" y="142" width="42" height="10" rx="5" fill="{O}" class="m-puls2"></rect>'
MO['conserve']=an(100,100,84,O,3.5,' stroke-dasharray="4 13" stroke-linecap="round" class="m-tour v"')+an(100,100,71,V,2.5,' stroke-dasharray="60 14" class="m-retour v"')+f'<rect x="66" y="56" width="68" height="88" rx="7" fill="{V}"></rect><rect x="73" y="63" width="54" height="74" rx="4" fill="none" stroke="{O}" stroke-width="2"></rect><g transform="translate(100 100) scale(.42)"><path d="{ET}" fill="{O}" class="m-tour"></path></g>'
MO['revelation']=''.join(ln(100+a*.28,16,100+a,112,O,3.5,f' pathLength="1" class="m-trace"{dl(abs(a)*.006)}') for a in(-72,-48,-24,0,24,48,72))+''.join(ci(x,y,R,O,f' class="m-tombe"{dl(d)}') for x,y,R,d in[(70,96,3.5,0),(100,100,4,.7),(130,94,3,1.3),(86,90,2.6,1.9),(116,92,3,2.3)])+pa('M100 132C82 116 54 114 26 118V170C54 166 82 168 100 184 118 168 146 166 174 170V118C146 114 118 116 100 132Z',f'fill="{V}"')+pa('M100 134V182M40 132C58 130 76 133 88 141M40 146C58 144 76 147 88 155M160 132C142 130 124 133 112 141M160 146C142 144 124 147 112 155',f'fill="none" stroke="{OC}" stroke-width="3" stroke-linecap="round"')


CSS='''
.mo{display:block;width:100%;height:100%;overflow:hidden}
.mo [class^="m-"]{transform-box:fill-box;transform-origin:50% 50%}
.mo [class^="m-"].v{transform-box:view-box}
@keyframes m-tour{to{transform:rotate(360deg)}}
@keyframes m-retour{to{transform:rotate(-360deg)}}
@keyframes m-puls{50%{transform:scale(1.14)}}
@keyframes m-puls2{50%{opacity:.3}}
@keyframes m-clig{50%{opacity:.2}}
@keyframes m-onde{from{transform:scale(.12);opacity:1}to{transform:scale(1);opacity:0}}
@keyframes m-trace{0%,6%{stroke-dashoffset:1}58%,100%{stroke-dashoffset:0}}
@keyframes m-goutte{0%{transform:translateY(-60px);opacity:0}14%{opacity:1}40%{transform:translateY(52px) scale(.8,1.1);opacity:1}44%,100%{transform:translateY(60px) scale(.2);opacity:0}}
@keyframes m-aig{0%{transform:rotate(-150deg)}26%{transform:rotate(104deg)}46%{transform:rotate(-20deg)}62%{transform:rotate(58deg)}76%,100%{transform:rotate(36deg)}}
@keyframes m-scan{0%,100%{transform:translateY(-72px)}50%{transform:translateY(74px)}}
@keyframes m-file{to{stroke-dashoffset:-1}}
@keyframes m-coeur{0%,40%,100%{transform:scale(1)}12%{transform:scale(1.1)}22%{transform:scale(.97)}30%{transform:scale(1.06)}}
@keyframes m-chute{from{stroke-dashoffset:.3}to{stroke-dashoffset:-1}}
@keyframes m-expan{from{transform:scale(.06);opacity:0}15%{opacity:1}75%{opacity:1}to{transform:scale(1.12);opacity:0}}
@keyframes m-fil{0%,100%{transform:translateY(-44px)}50%{transform:translateY(16px)}}
@keyframes m-tete{50%{transform:rotate(-7deg)}}
@keyframes m-miel{0%,100%{fill-opacity:.95}50%{fill-opacity:.12}}
@keyframes m-vol{0%,100%{transform:translate(0,0)}30%{transform:translate(-62px,20px)}60%{transform:translate(-22px,74px)}}
@keyframes m-aile{50%{transform:scaleX(.45)}}
@keyframes m-carre{0%,8%{transform:scale(.103)}58%,92%{transform:scale(1);opacity:1}100%{transform:scale(1);opacity:0}}
@keyframes m-bati{0%,12%{transform:scaleY(0)}28%,88%{transform:scaleY(1)}98%,100%{transform:scaleY(0)}}
@keyframes m-dome{0%,24%{transform:scaleY(0)}38%,84%{transform:scaleY(1)}92%,100%{transform:scaleY(0)}}
@keyframes m-mina{0%,34%{transform:scaleY(0)}56%,78%{transform:scaleY(1)}88%,100%{transform:scaleY(0)}}
@keyframes m-ligne{0%{opacity:.1}25%,85%{opacity:1}100%{opacity:.1}}
@keyframes m-colonne{0%,20%{transform:rotate(0)}38%,52%{transform:rotate(-74deg)}76%,100%{transform:rotate(0)}}
@keyframes m-allume{0%,100%{opacity:.18;transform:scale(.6)}30%,70%{opacity:1;transform:scale(1)}}
@keyframes m-oiseau{50%{transform:scaleY(.45)}}
@keyframes m-nuee{0%,100%{transform:translateX(-9px)}50%{transform:translateX(9px)}}
@keyframes m-pierre{0%{transform:translateY(-22px);opacity:0}15%{opacity:1}80%{opacity:1}100%{transform:translateY(66px);opacity:0}}
@keyframes m-tawaf{to{stroke-dashoffset:-22.2}}
@keyframes m-ab{0%,34%{opacity:1}46%,88%{opacity:0}100%{opacity:1}}
@keyframes m-ba{0%,34%{opacity:0}46%,88%{opacity:1}100%{opacity:0}}
@keyframes m-datte{0%,20%{transform:translateY(0)}60%,100%{transform:translateY(72px)}}
@keyframes m-porte{0%,12%{transform:scaleX(1)}48%,86%{transform:scaleX(.08)}100%{transform:scaleX(1)}}
@keyframes m-vague{to{transform:translateX(40px)}}
@keyframes m-bulle{0%{transform:scale(0)}14%{transform:scale(1.06)}20%,92%{transform:scale(1)}100%{transform:scale(0)}}
@keyframes m-soleil{0%,30%{transform:translate(-22px,16px)}70%,100%{transform:translate(12px,-14px)}}
@keyframes m-pluie{0%{transform:translate(3px,-10px);opacity:0}30%{opacity:1}100%{transform:translate(-6px,22px);opacity:0}}
@keyframes m-pousse{0%,12%{transform:scaleY(.12)}70%,100%{transform:scaleY(1)}}
@keyframes m-livre{0%{transform:translateY(-22px);opacity:0}16%,90%{transform:none;opacity:1}100%{opacity:0}}
@keyframes m-roule{0%{transform:translateY(-280px)}55%,100%{transform:translateY(0)}}
@keyframes m-paire{0%,20%{opacity:0}40%,80%{opacity:1}100%{opacity:0}}
@keyframes m-ecrit{0%{transform:scaleX(0)}22%,100%{transform:scaleX(1)}}
@keyframes m-tombe{0%{transform:translateY(-74px);opacity:0}25%{opacity:1}100%{transform:translateY(20px);opacity:0}}
@keyframes m-sel{50%{transform:translateY(-7px)}}
@keyframes m-piece{0%{transform:translateY(-34px);opacity:0}6%,50%{transform:none;opacity:1}57%,100%{transform:translateY(16px);opacity:0}}
@keyframes m-stele{0%,71%{transform:scaleY(0)}79%,95%{transform:scaleY(1)}100%{transform:scaleY(0)}}
.m-tour{animation:m-tour 26s linear infinite}.m-retour{animation:m-retour 34s linear infinite}
.m-puls{animation:m-puls 3.4s ease-in-out infinite}.m-puls2{animation:m-puls2 1.7s ease-in-out infinite}.m-clig{animation:m-clig 2.2s ease-in-out infinite}
.m-onde{animation:m-onde 3.3s ease-out infinite}.m-trace{stroke-dasharray:1 1;animation:m-trace 3.4s cubic-bezier(.5,0,.2,1) infinite alternate}
.m-goutte{animation:m-goutte 3.3s ease-in infinite}.m-aig{transform:rotate(36deg);animation:m-aig 6.5s cubic-bezier(.45,0,.3,1) infinite}
.m-scan{animation:m-scan 4.6s ease-in-out infinite}.m-file{animation:m-file 3.6s linear infinite}.m-coeur{animation:m-coeur 1.5s ease-in-out infinite}
.m-chute{animation:m-chute 1.9s ease-in infinite}.m-expan{animation:m-expan 4.8s cubic-bezier(.2,.6,.4,1) infinite}.m-fil{animation:m-fil 6s ease-in-out infinite}
.m-tete{animation:m-tete 4.2s ease-in-out infinite}.m-miel{animation:m-miel 4.2s ease-in-out infinite}.m-vol{animation:m-vol 7s ease-in-out infinite}.m-aile{animation:m-aile .16s linear infinite}
.m-carre{animation:m-carre 6s cubic-bezier(.6,0,.2,1) infinite}.m-bati{animation:m-bati 8s cubic-bezier(.3,.6,.2,1) infinite}.m-dome{animation:m-dome 8s cubic-bezier(.3,.6,.2,1) infinite}.m-mina{animation:m-mina 8s cubic-bezier(.3,.6,.2,1) infinite}.m-ligne{animation:m-ligne 5s ease-in-out infinite}.m-colonne{animation:m-colonne 6.5s cubic-bezier(.6,0,.3,1) infinite}
.m-allume{animation:m-allume 4.6s ease-in-out infinite}.m-oiseau{animation:m-oiseau .7s ease-in-out infinite}.m-nuee{animation:m-nuee 5s ease-in-out infinite}.m-pierre{animation:m-pierre 1.9s ease-in infinite}
.m-tawaf{animation:m-tawaf 1.8s linear infinite}.m-ab{opacity:0;animation:m-ab 7s ease-in-out infinite}.m-ba{animation:m-ba 7s ease-in-out infinite}.m-datte{animation:m-datte 3.5s cubic-bezier(.5,0,.9,.6) infinite}
.m-porte{transform:scaleX(.08);animation:m-porte 7s cubic-bezier(.6,0,.2,1) infinite}.m-vague{animation:m-vague 2.6s linear infinite}.m-bulle{animation:m-bulle 5.5s cubic-bezier(.3,.7,.3,1) infinite}
.m-soleil{animation:m-soleil 6s ease-in-out infinite alternate}.m-pluie{animation:m-pluie 1.3s linear infinite}.m-pousse{animation:m-pousse 6s cubic-bezier(.3,.6,.3,1) infinite alternate}
.m-livre{animation:m-livre 7s ease-out infinite}.m-roule{animation:m-roule 5.5s cubic-bezier(.2,.7,.2,1) infinite}.m-paire{animation:m-paire 4.4s ease-in-out infinite}
.m-ecrit{animation:m-ecrit 5s cubic-bezier(.4,0,.2,1) infinite}.m-tombe{animation:m-tombe 3s ease-in infinite}.m-sel{animation:m-sel 3.6s ease-in-out infinite}.m-piece{animation:m-piece 10s ease-out infinite backwards}.m-stele{transform-origin:50% 100%!important;transform:scaleY(0);animation:m-stele 10s cubic-bezier(.3,.6,.2,1) infinite}.m-orbe{animation:m-retour 9s linear infinite}
@media (prefers-reduced-motion:reduce){.mo *{animation:none!important}}
'''
def svg(k,label=None):
    a=f'role="img" aria-label="{label}"' if label else 'aria-hidden="true"'
    return f'<svg class="mo" viewBox="0 0 200 200" {a}>{MO[k]}</svg>'
