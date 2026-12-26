# Die direkte Fassung, aus der App-Fassung geschnitten. NACH bauen-app.py:
#   python3 direkt-bauen.py <ordner-oeffentlich>
# Schreibt DAZU: direkt.html (Bühne, diese Adresse öffnet die App), buehne-*.js, stadt.html, direkt-*.js. index.html und ps-*.js bleiben Byte für Byte gleich.
# Unterschiede des Programms zur Fassung mit Kopie, und nur diese:
#   (1) die Daten kommen aus der Bühne (BUEHNE), nicht aus sessionStorage,
#   (2) Uhr, Tag und Woche kommen aus der Lesung (ZUSATZ.kern), nicht aus dem Programm,
#   (3) Sätze, die „Kopie“ und „nicht verbunden“ sagen, sagen den Stand der Lesung.
import sys, os, re, hashlib
from name import setzen   # der Name auf dem Bildschirm steht an EINEM Ort: name.py
if len(sys.argv) != 2: sys.exit('Aufruf: python3 direkt-bauen.py <ordner-oeffentlich>')
HIER, ZIEL, PFAD = os.path.dirname(os.path.abspath(__file__)) + '/', sys.argv[1].rstrip('/') + '/', '/planspiel-fassung/'
lies = lambda f: open(f, encoding='utf-8').read()
k8 = lambda t: hashlib.sha256(t.encode()).hexdigest()[:8]
seite = lies(ZIEL + 'index.html')
ps = re.findall(r'<script src="' + PFAD + r'(ps-[0-9a-f]{8}\.js)"></script>', seite)
if len(ps) != 1: sys.exit('ABBRUCH: Programm in index.html nicht gefunden')
prog = lies(ZIEL + ps[0])
def tausch(alt, neu, was):
    global prog
    if prog.count(alt) != 1: sys.exit(f'ABBRUCH: Stelle „{was}“ {prog.count(alt)}-mal gefunden, erwartet 1')
    prog = prog.replace(alt, neu)
# (1) Daten aus der Bühne
tausch("const CODE='", "const BUEHNE=(()=>{try{return window.parent!==window&&window.parent.PSBUEHNE||null}catch(e){return null}})();if(!BUEHNE){location.replace('" + PFAD + "direkt.html');return}addEventListener('unhandledrejection',e=>BUEHNE.kaputt(window,e.reason));addEventListener('error',e=>BUEHNE.kaputt(window,e.message));const CODE='", 'Anfang')
i, j = prog.index('let PAKET=null;try{'), prog.index('let DATEN,REST,ZUSATZ;try{')
prog = prog[:i] + prog[j:]
tausch('holen(PAKET[i])', "(t=>t.trim()[0]==='{'?JSON.parse(wortS(t)):holen(t.trim()))(BUEHNE.block(window,i))", 'Daten lesen')
tausch('try{[DATEN,REST,ZUSATZ]=await Promise', "const KERNN=()=>{try{const w=new Worker(document.getElementById('kq').src);w.onerror=e=>{if(e&&e.preventDefault)e.preventDefault();w.tot=1};w.puffer=[];w.onmessage=e=>{w.puffer.push(e.data)};return w}catch(e){return null}},KERNW=KERNN(),KERNW2=(navigator.hardwareConcurrency||2)>2?KERNN():null;/* der Rechner startet, während die Seite noch auf ihre Daten wartet */try{await BUEHNE.daten(window);[DATEN,REST,ZUSATZ]=await Promise", 'auf die Daten warten')   # der erste Rahmen ist vor den Daten da
# Beim ersten Aufbau steht noch keine Stadt davor, die jemand bedient: Er gibt den Faden seltener frei und ist früher fertig (25.12.)
tausch('performance.now()-ATEM<8?', 'performance.now()-ATEM<(BUEHNE.erste(window)?120:8)?', 'Atempause')
# (2) Uhr, Tag, Woche aus der Lesung
m = re.search(r"const UM='\d\d:\d\d'(?:,DATUM='[\d.]*',KWH=\d+)?;", prog)   # die Seite trägt Uhr, Tag und Woche selbst aus der Lesung ein
if not m: sys.exit('ABBRUCH: Die Uhr (UM) ist nicht gefunden')
tausch(m.group(0), "if(!ZUSATZ.kern){const j=Math.floor(Date.parse(BUEHNE.meta(window).gelesen)/6e4);ZUSATZ.kern={ohne:1,jetzt:j,heute:KERN.berlinTeile(j).tag}}/* Welt des Rechenkerns nicht gelesen: Die Uhr ist die der Lesung */if(!ZUSATZ.kern.ohne){const los={kern:ZUSATZ.kern,ma:DATEN.ma.map(m=>m.n),bs:DATEN.bs.map(b=>b.n)},vor=!Object.keys(ZUSATZ.vorab||{}).some(k=>k!=='#'),z=KERNW2&&!KERNW2.tot;[[KERNW,z?'rest':'alles'],[KERNW2,'halt']].forEach(([w,t])=>{if(w&&!w.tot&&(t!=='halt'||(KERNW&&!KERNW.tot))){w.postMessage({los,s:0,vorab:vor&&t});w.frueh=1}})}/* die Woche geht sofort an die Rechner, nicht erst, wenn das Programm steht */const UM=KERN.berlinTeile(ZUSATZ.kern.jetzt).uhr,TAGH=ZUSATZ.kern.heute,TAGD=TAGH.slice(8,10)+'.'+TAGH.slice(5,7)+'.'+TAGH.slice(0,4),DATUM=TAGD,KWH=(d=>{d.setUTCDate(d.getUTCDate()+4-(d.getUTCDay()||7));return Math.ceil(((d-Date.UTC(d.getUTCFullYear(),0,1))/864e5+1)/7)})(new Date(TAGH+'T00:00:00Z'));", 'Uhr')
WEICH = [  # (Muster, Ersatz) ; die Seite trägt Uhr, Tag, Woche und Summen selbst ein, hier bleibt nur, was im Text „Kopie vom“ heißt
 (r"Kopie (?:der App )?vom ' \+ DATUM \+", "Stand ' + DATUM +"),
 (r"Date\.UTC\(2026, 11, 22,", "Date.UTC(+TAGH.slice(0, 4), +TAGH.slice(5, 7) - 1, +TAGH.slice(8, 10),"),
 (r"j === '2026'", "j === TAGH.slice(0, 4)"), (r"t => t\.replace\(/\\\.2026/, '\.'\)", "t => t.replace('.' + TAGH.slice(0, 4), '.')"),
]
# (3) Worte: von lang nach kurz ; gilt nur in Texten der Seite
WORTE = [
 (r"zu alt für den Entwurf\. Bitte öffne die Datei in einem", "zu alt für das Planspiel. Bitte öffne ihn in einem"), (r"und die Kopie belegt: Diese Wochen", "und die App belegt: Diese Wochen"),
 (r"Der Entwurf speichert nichts", "Das Planspiel speichert hier nichts"), (r"Schätzung des Entwurfs", "Schätzung des Planspiels"), (r"Wochenplan der Kopie:", "Wochenplan der App:"),
 (r"(?:Der Entwurf|Diese Seite) ist nicht verbunden: Kopie vom (\$\{KOPIE\(\)\})\. In der App steht hier „Live“ nur, wenn die letzte Synchronisierung geprüft ist\.", r"Gelesen aus der App: \1. Neueres erscheint von selbst, sobald du die Wiedergabe beendest."),
 (r"(?:Der Entwurf|Diese Seite) ist nicht verbunden\.", "Es passiert nichts Neues."),
 (r"(?:Dieser Entwurf|Diese Seite) ist <b>nicht verbunden</b>\. (?:Er|Sie) zeigt eine Kopie der App vom <b>(\$\{KOPIE\(\)\})</b>\.", r"Das Planspiel zeigt die Daten der App, gelesen am <b>\1</b>."),
 (r"Die Uhr des Entwurfs steht: Er ist nicht verbunden und zeigt die Kopie von", "Das Planspiel zeigt die Einstellungen von"),
 (r"„Nicht verbunden“, Datum der Kopie", "Verbindung, Stand der Lesung"),
 (r"Das Menü gehört zur App\. Dieser Entwurf zeigt nur das Planspiel\.", "Zum Menü kommst du über „JOSAN“ oben links."),
 (r"In diesem Entwurf wird nichts gespeichert\.", "Das Planspiel ändert in der App nichts."),
 (r"Im Entwurf wird nichts gespeichert\.", "Das Planspiel ändert in der App nichts."), (r"Im Entwurf wird nichts in die App geschrieben\.", "In die App wird nichts geschrieben."),
 (r"Dieser Entwurf zeigt, wie das Planspiel werden soll\.", "Hier wartet, was du entscheiden musst."),
 (r"Es gilt wieder der Entwurf: die Werte der App", "Es gelten wieder die Werte der App"),
 (r"füllt der Entwurf mit dem Standard", "füllt das Planspiel mit dem Standard"), (r"Der Entwurf setzt deshalb", "Das Planspiel setzt deshalb"),
 (r"in diesem Entwurf gerechnet", "hier gerechnet"), (r"\bIm Entwurf übernommen", "In der Probe übernommen"), (r"\bIm Entwurf geändert", "In der Probe geändert"), (r"<dt>Im Entwurf</dt>", "<dt>Im Planspiel</dt>"),
 (r"auf derselben Kopie", "mit demselben Stand"), (r"Echte Einträge der Kopie laufen", "Echte Einträge laufen"), (r"echten Einträge der Kopie", "echten Einträge der App"), (r"Letzter Eintrag der Kopie", "Letzter Eintrag"),
 (r"So stand es in der Kopie von", "So stand es in der App um"), (r"So stand es in der Kopie\b", "So stand es in der App"),
 (r"zum Stand der Kopie:", "jetzt:"), (r"mit dem Stand der Kopie vom", "mit dem Stand vom"),
 (r"mit der Kopie des Wochenplans von", "mit dem Wochenplan vom"), (r"mit der Kopie der Bücher von", "mit den Büchern von"), (r"auf der Kopie von", "mit dem Stand von"), (r"Stand: Kopie des Wochenplans von", "Stand: Wochenplan vom"),
 (r"In der Kopie von heute", "In der App"), (r"in der Kopie von heute", "in der App"), (r"'Kopie der App vom ' ?\+", "'Stand der App vom ' +"), (r"'Kopie von '", "'Lesung vom '"),
 (r"in dieser Kopie", "in dieser Lesung"), (r"\b([Ii])n der Kopie\b", r"\1n der App"), (r"aus der Kopie\b", "aus der App"), (r"Entscheidungen der Kopie", "Entscheidungen der App"), (r"Die Kopie führt", "Die App führt"),
 (r"Die Kopie bleibt erhalten", "Der letzte Stand bleibt erhalten"), (r"Die Kopie bleibt, wie sie ist", "Der Stand bleibt, wie er ist"),
 (r"\bKopie\b", "Lesung"),   # was übrig ist: gleiches Geschlecht, gleicher Fall („dieselbe Kopie“, „eine neuere Kopie“)
]
KOMM = re.compile(r'/\*.*?\*/|(?<!:)//[^\n\'"`]*$', re.S | re.M)
fehlt = [a for a, _ in WEICH if not re.search(a, prog)]
for a, n in WEICH: prog = re.sub(a, lambda m, n=n: n, prog)
for a, n in WORTE: prog = re.sub(setzen(a), setzen(n), prog)
prog = setzen(prog)
rest = KOMM.sub('', prog)
offen = [rest[max(0, m.start() - 40):m.end() + 30].replace('\n', ' ') for m in re.finditer(r"icht verbunden|\bKopie\b|\bEntwurfs?\b|\b2026\b|\bKW 5[0-9]\b|\b121\b", rest)]
kern = lies(HIER + 'direkt-kern.js'); buehne = setzen(kern + lies(HIER + 'buehne-direkt.js'))
nProg, nBuehne = f'direkt-{k8(prog)}.js', f'buehne-{k8(buehne)}.js'
for alt in os.listdir(ZIEL):
    if re.fullmatch(r'(direkt|buehne)-[0-9a-f]{8}\.js|direkt\.html|stadt\.html|direkt-[0-9a-f]{8}\.css', alt): os.remove(ZIEL + alt)
stadt = seite.replace(PFAD + ps[0], PFAD + nProg)
# Telefon: je Bild auch eine Fassung in Schirmgröße (stadt-klein.webp, umland-klein.webp, 1300 Punkte) ; die große kommt nach (bild-fein.js). sizes 1px heißt: immer die kleine, unabhängig von der Dichte des Schirms
for n in ('stadt', 'umland'):
    b = open(HIER + n + '-klein.webp', 'rb').read(); nKl = f'{n}klein-{hashlib.sha256(b).hexdigest()[:8]}.webp'; q = re.findall(r'src="(' + PFAD + n + r'-[0-9a-f]{8}\.webp)"', stadt)
    if len(q) != 1: sys.exit('ABBRUCH: Bild ' + n + ' nicht gefunden')
    stadt = stadt.replace(f'src="{q[0]}"', f'src="{q[0]}" srcset="{PFAD}{nKl} 1300w, {q[0]} 2600w" sizes="(max-width:620px) 1px, 2600px"')
    for alt in os.listdir(ZIEL):
        if re.fullmatch(n + r'klein-[0-9a-f]{8}\.webp', alt): os.remove(ZIEL + alt)
    open(ZIEL + nKl, 'wb').write(b)
css = 'html,body{margin:0;height:100%;background:#07121d;color:#b4c8d8;font:15px/1.5 Inter,system-ui,sans-serif}iframe{position:fixed;inset:0;width:100%;height:100%;border:0;z-index:1}iframe.kommt{visibility:hidden;z-index:0;pointer-events:none}iframe.geht{z-index:2;pointer-events:none;opacity:0;transition:opacity .22s ease-out}#buehneText{position:fixed;inset:0;display:grid;place-items:center;padding:2rem;text-align:center}#buehneText{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;font-size:14px;color:#a9bccb}#buehneText::before{content:"JOSAN";color:#ffcf80;font-size:20px;font-weight:600;letter-spacing:.2em;text-indent:.2em}#buehneText.baut::after{content:"";width:180px;height:2px;border-radius:2px;background:linear-gradient(90deg,transparent,#61ebc5,transparent) 0 0/90px 2px no-repeat #ffffff14;animation:baut 1.4s ease-in-out infinite}@keyframes baut{from{background-position:-90px 0}to{background-position:270px 0}}@media(prefers-reduced-motion:reduce){#buehneText.baut::after{animation:none;background-position:45px 0}}#buehneText[hidden]{display:none}@media(prefers-reduced-motion:reduce){iframe.geht{transition:none}}'
nCss = f'direkt-{k8(css)}.css'
huelle = ('<!DOCTYPE html>\n<html lang="de"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="robots" content="noindex, nofollow"><title>JOSAN Planspiel</title>'
  f'<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="{PFAD}{nCss}"></head><body><div id="buehneText" class="baut" role="status">Die Stadt wird aufgebaut …</div><script src="{PFAD}{nBuehne}"></script></body></html>\n')
huelle = setzen(huelle)
for f, t in ((nProg, prog), (nBuehne, buehne), (nCss, css), ('stadt.html', stadt), ('direkt.html', huelle)): open(ZIEL + f, 'w', encoding='utf-8').write(t)
print('direkt:', ', '.join(f'{f} {os.path.getsize(ZIEL + f) // 1024} KB' for f in (nProg, nBuehne, nCss, 'stadt.html', 'direkt.html')))
if fehlt: print('Hinweis, nicht mehr gefunden (Quelle geändert?):', *fehlt, sep='\n  ')
if offen: print(f'Noch {len(offen)} feste Worte im Programm:', *offen, sep='\n  ')
