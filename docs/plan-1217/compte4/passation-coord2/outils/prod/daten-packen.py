# Neue Daten für DIESELBE Fassung der App: packt die drei Blöcke genau wie bauen.py und behält den Code des Programms.
#   python3 daten-packen.py <ordner mit haeuser.json, rest.json, zusatz-*.json> <version.json der App> <aus.json> [<seite.html> <probe.html>]
# Mit den letzten beiden: schreibt dazu die Ein-Datei-Fassung mit den neuen Daten (für die Proben).
import sys, os, re, json, zlib, base64, glob
bau, vers, aus = sys.argv[1].rstrip('/') + '/', sys.argv[2], sys.argv[3]
lies = lambda f: json.loads(open(f, encoding='utf-8').read())
def pack(o):
    j = json.dumps(o, ensure_ascii=False, separators=(',', ':')).encode(); c = zlib.compressobj(9, zlib.DEFLATED, -15); return base64.b64encode(c.compress(j) + c.flush()).decode()
zus = {os.path.basename(f)[7:-5]: lies(f) for f in sorted(glob.glob(bau + 'zusatz-*.json')) if not re.search(r'\.vor-', f)}
brauch = {'kern', 'bew', 'zeit', 'profil', 'einst', 'betr', 'ged', 'kom', 'vorab'}
if brauch - set(zus): sys.exit('ABBRUCH: es fehlen ' + ', '.join(sorted(brauch - set(zus))))
code = lies(vers)['code']; P = {'code': code, 'd1': pack(lies(bau + 'haeuser.json')), 'd2': pack(lies(bau + 'rest.json')), 'd3': pack(zus)}
open(aus, 'w', encoding='utf-8').write(json.dumps(P, separators=(',', ':')))
print('Code', code, '· Stand der Daten', zus['kern']['heute'], '·', {k: len(P[k]) for k in ('d1', 'd2', 'd3')})
if len(sys.argv) > 5:
    h = open(sys.argv[4], encoding='utf-8').read()
    for k in ('d1', 'd2', 'd3'):
        h, n = re.subn(r'(<script type="text/plain" id="' + k + r'">)[^<]*(</script>)', lambda m: m.group(1) + P[k] + m.group(2), h)
        if n != 1: sys.exit(f'ABBRUCH: Block {k} {n}-mal gefunden')
    open(sys.argv[5], 'w', encoding='utf-8').write(h); print('Probeseite', sys.argv[5])
