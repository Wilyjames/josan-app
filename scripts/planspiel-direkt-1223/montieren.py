# Baut die Seite aus seite/ mit den ANONYMEN Musterdaten (Bus reprise/plan-1217), damit eine Probe sie wirklich öffnen kann.
#   python3 montieren.py <planspiel-direkt-1223-Ordner des Busses> <Ziel> [stadt.json]
# Ersatz, weil nicht im Depot: Stadtbild, Logo, Lage der Gebäude (Spirale). Z_profil fehlt im Muster: je Profil sein erster Fall.
import sys, os, re, json, glob, math, shutil, subprocess, base64
BUS, ZIEL = sys.argv[1].rstrip('/'), sys.argv[2].rstrip('/'); HIER = os.path.dirname(os.path.abspath(__file__))
shutil.rmtree(ZIEL, ignore_errors=True); shutil.copytree(BUS + '/seite', ZIEL); os.makedirs(ZIEL + '/echt/bau', exist_ok=True); roh = ZIEL + '/muster'
subprocess.run(['node', BUS + '/muster/auspacken.mjs', roh], check=True, stdout=subprocess.DEVNULL)
lies = lambda f: json.load(open(f, encoding='utf-8'))
def schreib(f, x): json.dump(x, open(f, 'w', encoding='utf-8'), ensure_ascii=False)
d2, d3 = lies(roh + '/d2.json'), lies(roh + '/d3.json')
shutil.copy(roh + '/d1.json', ZIEL + '/echt/bau/haeuser.json'); schreib(ZIEL + '/echt/bau/rest.json', d2)
d3.setdefault('profil', {'liste': [[c, next((q['id'] for q in d2['f'] if q.get('wer') == c), d2['f'][0]['id'])] for c in 'gf pm el tl ln lo st vw qm fp fg uk ma kr ad mi sa zw rs ko'.split()]})
b = d3.get('bew')
if b and 'zeit' not in b:  # altes Muster: die Felder der neuen Form ERFUNDEN ergänzen (sonst zeigt die Seite die Bezugsminute gar nicht)
    m = lambda s: int(s[:2]) * 60 + int(s[3:]); von, bis, M = m(b['schicht']['von']), m(b['schicht']['bis']), b['summe']['minuten']; D = bis - von
    b['zeit'] = dict(von=von, bis=bis, dauer=D, minuten=M, plaetze=2, antwort=4, antwortA='05:48', antwortB='05:52', fussKmh=5, gerettet=[M - i for i in range(D)] + [0], geprueft=[])
    b['kandidaten'] = [dict(ma=o['ma'][0], haelt=[], schein=None, fahrt=dict(art='nicht_gelesen', minuten=None, text='Fahrzeit nicht gelesen'), bett=None, zustand='zu_bestaetigen') for o in b['optionen']]
    n = {'person_regel': 'rot', 'einweisung': None, 'fahrzeug': None, 'fahrt': None, 'unterkunft': None, 'material': None, 'kraftstoff': None}
    b['schichtBed'] = dict(vor=None, nach=dict(zustand='offen', offen=M, minuten=M, bed=n, gruende=b['schicht']['grund']), mit=None)
    b.update(wocheBed=[], kollegen=[], hof=dict(gesamt=3, status={}, sperre=0, belegtInDerSchicht=0, bereit=[], frei=[], schichtenMitFahrzeug=0, schichten=121, dieseSchicht=False, fahrgemeinschaften='nicht gelesen'))
    b['halte'] = [[12.7, 'einsatzleitung', 0], [28.5, 'unterkunft', 0], [33, 'material', 0], [36.5, 'fuhrpark', 0], [46, f"bs.{b['schicht']['bs']}", 0], [58.5, 'berichte', 0]]
    print('bew: neue Felder erfunden ergänzt (Muster hat noch die alte Form)')
for k, v in d3.items(): schreib(f'{ZIEL}/echt/bau/zusatz-{k}.json', v)
# Ab der Seite von 02:50 liegen Bilder, Schrift, module.json und maq/stadt.json im Depot: dann wird nichts ersetzt.
if not os.path.exists(ZIEL + '/maq/stadt.json'):
    if len(sys.argv) > 3: stadt = os.path.abspath(sys.argv[3])
    else:
        t = ''.join(open(f, encoding='utf-8').read() for f in glob.glob(ZIEL + '/*.js') + glob.glob(ZIEL + '/teile/*.js') + [roh + '/d1.json', roh + '/d2.json'])
        ids = set(re.findall(r'''["'](g[1-7]|(?:zw|bed|prof|org|rk|ort)\.\w+)["']''', t)) | {f'g{i}' for i in range(1, 8)} | {'bed.' + k for k in 'person_regel einweisung fahrzeug fahrt unterkunft material kraftstoff system'.split()} | {'zw.tuerme', 'netz', 'kat', 'prof.administrator', 'prof.kommunikation', 'bs.A', 'bs.B', 'bs.C'}
        st = {}
        for i, k in enumerate(sorted(ids)):
            w, r = i * 2.399963, 140 + 102 * math.sqrt(i); art = 'bahnhof' if re.fullmatch(r'g\d', k) else 'bruecke' if k.startswith('bed.') else 'haus'
            st[k] = {'x': round(1300 + r * math.cos(w) * 1.3), 'y': round(850 + r * math.sin(w) * .8), 'aa': 40, 'hh': 60, 'f': '#80d6fc', 'art': art, 'name': k.split('.')[-1].capitalize(), 'links': []}
        stadt = ZIEL + '/stadt.json'; schreib(stadt, st)
    open(ZIEL + '/stadt.webp', 'wb').write(base64.b64decode('UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA=='))
    open(ZIEL + '/logo-gold.png', 'wb').write(base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='))
    shutil.copy(HIER + '/../../public/fonts/inter-latin.woff2', ZIEL); schreib(ZIEL + '/module.json', [])
    q = open(ZIEL + '/bauen.py', encoding='utf-8').read(); assert q.count("'/WERKSTATT/maq/stadt.json'") == 1
    open(ZIEL + '/bauen.py', 'w', encoding='utf-8').write(q.replace("'/WERKSTATT/maq/stadt.json'", repr(stadt)))
print(subprocess.run([sys.executable, 'bauen.py', 'seite.html'], cwd=ZIEL, check=True, capture_output=True, text=True).stdout.strip())
