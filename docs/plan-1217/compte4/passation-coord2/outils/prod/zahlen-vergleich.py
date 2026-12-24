# zahlen-vergleich.py <ordner alt> <ordner neu> : die großen Zahlen nebeneinander. Ausgang 1, wenn eine springt, ohne dass Tag oder Woche gewechselt haben.
# Lehre vom 23.12.2026: Neue Daten zeigten 298 statt 79,5 gefährdete Stunden (Fehler in der Regel für Fahrzeuge). Seitdem wird vor dem Hinterlegen verglichen.
import json, sys, os
def zahlen(o):
    L = lambda n: json.load(open(os.path.join(o, n), encoding='utf-8')); V = L('zusatz-vorab.json'); H = L('haeuser.json'); K = L('zusatz-kern.json')
    w = next(v for k, v in V.items() if k.startswith('[{"art":"woche"}')); r = {'Tag': K['heute'], 'Uhr': K['jetzt']}
    z = [s for s in w.get('woche', []) if s['off']]; r['offene Schichten'] = len(z); r['offen Std.'] = round(w['lage']['v']['off'] / 60, 1); r['gefährdet Std.'] = round(sum(s['off'] for s in z if s['bis'] > K['jetzt']) / 60, 1)
    r['bester Plan Std.'] = round(w['opt'][0]['ger'] / 60, 1) if w['opt'] else 0; r['Schichten der Woche'] = sum(len(x) for x in H['bahn'][0]); r['bestätigt'] = len(H['bahn'][2][2]); r['Personen'] = len(H['ma']); r['Baustellen'] = len(H['bs']); r['Fahrzeuge'] = len(H['fz']); return r
n = zahlen(sys.argv[2]); a = zahlen(sys.argv[1]) if os.path.exists(sys.argv[1]) else None; schlecht = []
for k, v in n.items():
    if k in ('Tag', 'Uhr'): continue
    alt = a[k] if a else None; sp = a is not None and abs(v - alt) > max(8 if 'Std' in k else 3, .35 * max(alt, 1)); print(f'  {k:22} {"" if alt is None else alt:>8} → {v:>8}{"   SPRUNG" if sp else ""}')
    if sp and a['Tag'] == n['Tag']: schlecht.append(k)
print('Tag', (a or {}).get('Tag', '–'), '→', n['Tag']); sys.exit(1 if schlecht else 0)
