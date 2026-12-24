# Die Daten für STAGING: die drei Blöcke der anonymen Fassung, unter der Kennung des Programms der App. Nie echte Daten nach Staging.
#   python3 daten-anonym.py <anonym.html> <daten-echt.json> <aus.json>
import sys, re, json
html, echt, aus = sys.argv[1:4]
h = open(html, encoding='utf-8').read(); code = json.load(open(echt, encoding='utf-8'))['code']
d = {}
for k in ('d1', 'd2', 'd3'):
    m = re.findall(r'<script type="text/plain" id="' + k + r'">([^<]*)</script>', h)
    if len(m) != 1: sys.exit(f'ABBRUCH: Block {k} {len(m)}-mal gefunden')
    d[k] = m[0].strip()
if 'anonymisiert' not in h[:4000] and '(anonymisiert)' not in h: sys.exit('ABBRUCH: Die Datei trägt das Kennzeichen „anonymisiert“ nicht')
e = json.load(open(echt, encoding='utf-8'))
if any(d[k] == e[k] for k in d): sys.exit('ABBRUCH: Ein Block ist gleich dem echten Block: Das ist nicht die anonyme Fassung')
json.dump({'code': code, **d}, open(aus, 'w', encoding='utf-8'), separators=(',', ':'))
print('Staging-Daten', code, {k: len(v) for k, v in d.items()})
