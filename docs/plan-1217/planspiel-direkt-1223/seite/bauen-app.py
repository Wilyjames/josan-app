# Die Fassung für die App: aus GENAU der geprüften Ein-Datei-Fassung geschnitten.
#   python3 bauen-app.py <fassung.html> <ordner-oeffentlich> <daten.json>
# <ordner-oeffentlich> bekommt nur Programm (index.html, ps-*.js, kern-*.js, ps-*.css, stadt-*.webp, version.json): KEINE Daten.
# <daten.json> bekommt die drei gepackten Datenblöcke {code, d1, d2, d3}: echte Daten, gehört in die geschützte Tabelle, nie in ein Depot.
# Unterschiede zur Ein-Datei-Fassung, und nur diese: (1) die Daten kommen aus sessionStorage (von der App nach der Anmeldung gelegt),
# (2) der Rechenkern startet als Worker über seine Adresse, (3) Stil, Programm und Stadtbild sind eigene Dateien (kein Skript im HTML),
# (4) die Marke oben links führt zurück in die App.
import sys, os, re, json, hashlib, base64
from name import setzen   # der Name auf dem Bildschirm steht an EINEM Ort: name.py
if len(sys.argv) != 4: sys.exit('Aufruf: python3 bauen-app.py <fassung.html> <ordner-oeffentlich> <daten.json>')
QUELLE, ZIEL, DATEN = sys.argv[1], sys.argv[2].rstrip('/') + '/', sys.argv[3]
PFAD = '/planspiel-fassung/'
h = open(QUELLE, encoding='utf-8').read()
def eins(muster, text, was):
    m = re.findall(muster, text, re.S)
    if len(m) != 1: sys.exit(f'ABBRUCH: {was} {len(m)}-mal gefunden, erwartet 1')
    return m[0]
stil = eins(r'<style>(.*?)</style>', h, 'Stil')
d = {k: eins(r'<script type="text/plain" id="' + k + r'">(.*?)</script>', h, k).strip() for k in ('d1', 'd2', 'd3')}
kern = eins(r'<script id="kq">(.*?)</script>', h, 'Rechenkern')
prog = eins(r'<script>\n(.*?)\n</script></body></html>\s*$', h, 'Programm')
bild = eins(r'<img alt="Unsere Stadt" draggable="false" src="data:image/webp;base64,([A-Za-z0-9+/=]+)">', h, 'Stadtbild')
bildU = eins(r'<img id="umland" alt="" draggable="false" src="data:image/webp;base64,([A-Za-z0-9+/=]+)">', h, 'Umland')
version = eins(r'const VERSION="([^"]+)";', prog, 'Version')
def tausch(text, alt, neu, was):
    if text.count(alt) != 1: sys.exit(f'ABBRUCH: Stelle „{was}“ {text.count(alt)}-mal gefunden, erwartet 1')
    return text.replace(alt, neu)
# (1) Daten aus sessionStorage ; fehlen sie, holt die App sie (einmal), sonst steht eine klare Meldung da
prog = tausch(prog, "holen(document.getElementById(i).textContent.trim())", "holen(PAKET[i])", 'Daten lesen')
prog = tausch(prog, "let DATEN,REST,ZUSATZ;try{",
  "const CODE='@@CODE@@';let PAKET=null;try{PAKET=JSON.parse(sessionStorage.getItem('josan-planspiel-fassung')||'null')}catch(e){PAKET=null}"
  "try{sessionStorage.removeItem('josan-planspiel-fassung')}catch(e){}"
  "if(!PAKET||PAKET.code!==CODE||!PAKET.d1||!PAKET.d2||!PAKET.d3){"
  "if(/[?&]von=laden(&|$)/.test(location.search)){document.getElementById('laden').textContent='Die Daten dieser Fassung konnten nicht geladen werden. Bitte öffne das Planspiel noch einmal aus der App.';return}"
  "location.replace('/planspiel-fassung-laden?code='+CODE);return}"
  "try{history.replaceState(null,'','" + PFAD + "')}catch(e){}"
  "let DATEN,REST,ZUSATZ;try{", 'Anfang')
# (2) der Rechenkern als Worker über seine Adresse (die Regeln der App erlauben 'self')
prog = tausch(prog, "new Worker(URL.createObjectURL(new Blob([document.getElementById('kq').textContent], { type: 'text/javascript' })))",
  "new Worker(document.getElementById('kq').src)", 'Worker')
for wort in ("getElementById('kq').textContent", "getElementById('d1')", "getElementById('d2')", "getElementById('d3')"):
    if wort in prog or wort in kern: sys.exit('ABBRUCH: Das Programm greift noch auf ' + wort + ' zu')
k8 = lambda b: hashlib.sha256(b).hexdigest()[:8]
rumpf = eins(r'</head><body>(.*?)<script type="text/plain" id="d1">', h, 'Rumpf')
bildB = base64.b64decode(bild); nBild = 'stadt-' + k8(bildB) + '.webp'
rumpf = tausch(rumpf, 'src="data:image/webp;base64,' + bild + '"', 'src="' + PFAD + nBild + '"', 'Bild im Rumpf')
umlB = base64.b64decode(bildU); nUml = 'umland-' + k8(umlB) + '.webp'
rumpf = tausch(rumpf, 'src="data:image/webp;base64,' + bildU + '"', 'src="' + PFAD + nUml + '"', 'Umland im Rumpf')
# (4) nur in der App gibt es ein Zurück: Die Marke oben links führt in die App
rumpf = tausch(rumpf, '<div class="marke"><b>JOSAN</b>', '<div class="marke"><a id="zurApp" href="/" title="Zurück zur App" aria-label="Zurück zur App"><span aria-hidden="true">‹</span><b>JOSAN</b></a>', 'Marke')
stil += '\n#zurApp{display:inline-flex;align-items:center;gap:7px;color:inherit;text-decoration:none;border-radius:8px;padding:4px 6px;margin:-4px -6px}#zurApp span{font-size:22px;line-height:1;color:#ffe1a0;opacity:.8}#zurApp:hover span,#zurApp:focus-visible span{opacity:1}#zurApp:focus-visible{outline:2px solid #83baff;outline-offset:2px}\n'
for verboten in ('<script', ' onclick=', ' onload=', ' onerror=', 'javascript:'):
    if verboten in rumpf: sys.exit('ABBRUCH: im Rumpf steht ' + verboten)
prog = setzen(prog)
code = k8((stil + '\0' + kern + '\0' + prog + '\0' + rumpf).encode())
prog = prog.replace('@@CODE@@', code)
nStil, nKern, nProg = f'ps-{code}.css', f'kern-{k8(kern.encode())}.js', f'ps-{code}.js'
seite = ('<!DOCTYPE html>\n<html lang="de" data-jo="stadt"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
  '<meta name="robots" content="noindex, nofollow"><title>JOSAN Planspiel</title><link rel="icon" href="/favicon.svg" type="image/svg+xml">'
  f'<link rel="stylesheet" href="{PFAD}{nStil}"></head><body>{rumpf}'
  f'<script id="kq" src="{PFAD}{nKern}"></script>\n<script src="{PFAD}{nProg}"></script></body></html>\n')
seite = setzen(seite)
os.makedirs(ZIEL, exist_ok=True)
for alt in os.listdir(ZIEL):
    if re.fullmatch(r'(ps-[0-9a-f]{8}\.(js|css)|kern-[0-9a-f]{8}\.js|(?:stadt|umland)-[0-9a-f]{8}\.webp|index\.html|version\.json)', alt): os.remove(ZIEL + alt)
open(ZIEL + 'index.html', 'w', encoding='utf-8').write(seite)
open(ZIEL + nStil, 'w', encoding='utf-8').write(stil)
open(ZIEL + nKern, 'w', encoding='utf-8').write(kern)
open(ZIEL + nProg, 'w', encoding='utf-8').write(prog)
open(ZIEL + nBild, 'wb').write(bildB); open(ZIEL + nUml, 'wb').write(umlB)
open(ZIEL + 'version.json', 'w', encoding='utf-8').write(json.dumps({'version': version, 'code': code}, ensure_ascii=False) + '\n')
open(DATEN, 'w', encoding='utf-8').write(json.dumps({'code': code, **d}, separators=(',', ':')))
print('Fassung', version, '· Code', code)
print('öffentlich:', ', '.join(f'{f} {os.path.getsize(ZIEL + f) // 1024} KB' for f in sorted(os.listdir(ZIEL))))
print('Daten (geschützt):', os.path.getsize(DATEN) // 1024, 'KB')
