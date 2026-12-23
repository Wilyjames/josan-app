# Die Welt des Rechenkerns für den Entwurf: dieselbe Kopie, aber OHNE echte Kennungen und OHNE Namen.
# Personen heißen p000…, Fahrzeuge f00… (in derselben Reihenfolge wie die echten Kennungen, damit der Kern bei Gleichstand gleich wählt).
# Aus: echt/bau/zusatz-kern.json (wird mit gepackt) und kern/daten/gegenprobe-neu.json (die Ergebnisse der App, gleich umbenannt).
import json, re, statistics, collections, os
D = os.path.dirname(os.path.abspath(__file__)) + '/../'
J = lambda f: json.load(open(D + f, encoding='utf-8'))
roh, stamm, h, kenn, F = J('kern/daten/welt-roh.json'), J('echt/app/stamm.json'), J('echt/bau/haeuser.json'), J('echt/bau/kennung.json'), J('echt/app/faelle.json')['faelle']
W = roh['welt']; WK = '21.12-27.12.26'
pers = set(r['id'] for r in W['personal']['ressourcen']) | set(z['ressourceId'] for z in W['personal']['zuteilungen']) | set(roh.get('fremd') or []) | set((roh.get('schein') or {}).keys()) | set(roh['namen'].keys())
for b in (W.get('fahrzeug') or {}).get('belegt') or []:
    if b.get('personId'): pers.add(b['personId'])
pers = sorted(pers); fz = sorted(f['id'] for f in W['fahrzeug']['fahrzeuge'])
ART = {x['id']: 'a%02d' % i for i, x in enumerate(sorted(W['material']['artikel'], key=lambda x: x['id']))}   # Artikel: auch ohne echte Kennung
PN = {x: 'p%03d' % i for i, x in enumerate(pers)}; FN = {x: 'f%02d' % i for i, x in enumerate(fz)}
maId = {m['id']: i for i, m in enumerate(stamm['mitarbeiter'])}; maN = {m['n'].lower(): i for i, m in enumerate(h['ma'])}
def maI(pid):
    if pid in maId: return maId[pid]
    n = roh['namen'].get(pid) or (pid[5:] if pid.startswith('name:') else '')
    return maN.get(re.sub(r'\s+', ' ', n).strip().lower(), -1)
P = [maI(x) for x in pers]
def fzO(fid):
    for e in kenn.get('fahrzeug:' + fid, []):
        if e[0] == 'fuhrpark': return e[2]
    return -1
FO = [fzO(x) for x in fz]
def um(o):
    s = json.dumps(o, ensure_ascii=False)
    for a, b in list(PN.items()) + list(FN.items()): s = s.replace(json.dumps(a, ensure_ascii=False), '"' + b + '"')
    for a, b in ART.items():
        if re.match(r'^[0-9a-f-]{36}$', a): s = s.replace(a, b)
    zu = sorted(set(re.findall(r'fuhrpark-zuordnung:([0-9a-f-]{36})', json.dumps(roh, ensure_ascii=False))))   # Zuordnungen des Fuhrparks: z00…, gleiche Reihenfolge
    for i, x in enumerate(zu): s = s.replace('fuhrpark-zuordnung:' + x, 'fuhrpark-zuordnung:z%02d' % i)
    return json.loads(s)
welt = um({'welt': W, 'fremd': roh.get('fremd') or [], 'schein': roh.get('schein') or {}, 'mehrdeutig': roh.get('mehrdeutig') or [], 'nichtGelesen': roh.get('nichtGelesen') or []})
# Schicht → ihr Ding im Haus der Einsatzleitung (nur die laufende Woche hat Dinge)
eo = {}
for e in W['engagements']:
    m = re.match(re.escape(WK) + r'\|(\d+)\|(\d+)$', e['engagementId'])
    if m:
        for q in kenn.get('schicht:%s-%s' % (m.group(1), m.group(2)), []):
            if q[0] == 'einsatzleitung': eo[e['engagementId']] = q[2]
bsN = {b['n'].lower(): i for i, b in enumerate(h['bs'])}
# Entfernungen: aus den Tankanfragen der App (einfache Strecke), je Person und Baustelle die mittlere
l = J('echt/roh/kraftstoff_kv_eintraege.json'); l = l if isinstance(l, list) else next(v for v in l.values() if isinstance(v, list)); paar = collections.defaultdict(list)
for x in l:
    d = x.get('daten'); d = json.loads(d) if isinstance(d, str) else d
    if x.get('quelle') != 'state:fuelreq' or not d or d.get('kmEinfach') is None or not d.get('baustellen'): continue
    b0 = d['baustellen'][0]; b = bsN.get(str(b0.get('baustelle') if isinstance(b0, dict) else b0).strip().lower()); p = PN.get(d.get('maId'))
    if b is not None and p and d['kmEinfach'] > 0: paar[(p, b)].append(float(d['kmEinfach']))
km = sorted([p, b, round(statistics.median(v), 1)] for (p, b), v in paar.items())
# Die Fälle, die der Kern rechnet: welche Schichten oder welches Ereignis
fid = {f['id']: f for f in F}; pid = lambda i: PN[fid[i]['personId']]
aus = lambda i, von, bis: [{'art': 'ausfall', 'personId': pid(i), 'von': von, 'bis': bis}]
lnIds = [WK + '|' + o.split(':')[-1].replace('-', '|') for o in ([fid['ln-fehlt-montag'].get('objekt')] + (fid['ln-fehlt-montag'].get('objekte') or [])) if o and o.startswith('ln:')]
faelle = {
  'niemand-‹ORT-45e3›': {'ids': ['%s|8|%d' % (WK, t) for t in range(1, 7)], 'kand': WK + '|8|2'},
  'posten-‹ORT-fbe4›': {'ids': [WK + '|17|1'], 'kand': WK + '|17|1'},
  'fahrzeug-‹ORT-74af›': {'ids': [WK + '|11|1']},
  'abgesagt-‹ORT-9fd3›': {'ev': aus('abgesagt-‹ORT-9fd3›', '2026-12-25', '2026-12-26'), 'kand': WK + '|6|4'},
  'zusage-fehlt': {'ev': aus('zusage-fehlt', '2026-12-23', '2026-12-27')},
  'pflicht-‹ORT-5b42›': {'ev': aus('pflicht-‹ORT-5b42›', '2026-12-23', '2026-12-27'), 'wenn': 'Gerechnet für den Fall, dass die Person ohne Prüfungsschein nicht arbeiten darf.'},
  'nachweis-abgelaufen': {'ev': aus('nachweis-abgelaufen', '2026-12-23', '2026-12-27'), 'wenn': 'Gerechnet für den Fall, dass die Person ohne gültigen Nachweis nicht arbeiten darf.'},
  'antrag-offen': {'ev': aus('antrag-offen', '2026-12-23', '2026-12-27')},
  'tuev-‹KZ-935b›': {'ev': [{'art': 'tuev_ab', 'fahrzeugId': FN['fbde3fc2-e302-4d83-9e32-e57290a294f0'], 'ab': '2026-12-22'}]},
  'material-‹ORT-fbe4›': {'ev': [{'art': 'material_fehlt', 'baustelle': '‹ORT-d421›', 'artikelId': 'std-gmsr', 'name': 'GSM-R', 'von': '2026-12-22', 'bis': '2026-12-22'}]},
  'ln-fehlt-montag': {'ev': [{'art': 'stunden_offen', 'glied': 5, 'schichtIds': sorted(set(lnIds))}]},
}
# Die Verträge der App (state:projekte) und was die App daraus gerechnet hat (Motor „Kosten“): Preise je Funktion, Stunden im Leistungsverzeichnis, Positionen.
def _wert(v): return json.loads(v) if isinstance(v, str) else v
_st = J('echt/roh/app_state.json'); _st = _st if isinstance(_st, list) else next(v for v in _st.values() if isinstance(v, list))
_proj = next((_wert(x.get('value')) for x in _st if x.get('key') == 'state:projekte'), []) or []
_mo = J('echt/app/motoren.json')['motoren']; _mo = _mo if isinstance(_mo, dict) else {(x.get('id') or x.get('key')): x for x in _mo}
_ger = {q['titel']: q for q in _mo['kosten']['ergebnis']['projekte']}
vertrag = []; huellen = {}
for pr in _proj:
    g = _ger.get(pr.get('titel')) or {}; v = g.get('vertrag') or {}; los = (pr.get('lose') or [{}])[0]
    soll = {k: float(x) for k, x in (pr.get('sollStunden') or {}).items() if x not in (None, '')}
    preis = {k: float(x) for k, x in (pr.get('preise') or {}).items() if x not in (None, '')}
    pos = [[q.get('nr'), q.get('einheit'), q.get('mengeLV'), q.get('preis'), re.sub(r'^\[[^\]]*\]\s*', '', str(q.get('kurztext') or '')), q.get('titelBez') or ''] for q in (los.get('positionen') or [])]
    e = {'t': pr.get('titel'), 'pnr': pr.get('pnr') or '', 'los': los.get('kurz') or '', 'lv': (los.get('lv') or {}).get('bezeichnung') or '', 'bs': list(pr.get('baustellen') or []), 'von': (pr.get('zeitraum') or {}).get('von'), 'bis': (pr.get('zeitraum') or {}).get('bis'),
         'preis': preis, 'soll': soll, 'sollG': v.get('stundenSoll'), 'ist': v.get('stundenIst'), 'summe': v.get('summe'), 'verbraucht': v.get('verbraucht'), 'quote': v.get('quote'), 'budget': (pr.get('budget') or {}).get('gesamt'),
         'kosten': g.get('kostenBekannt'), 'arten': [[a.get('name'), a.get('betrag')] for a in (g.get('kostenArten') or [])], 'nt': g.get('nachtraege'), 'voll': g.get('vollstaendig'), 'warum': g.get('warumUnvollstaendig') or '', 'pos': pos}
    vertrag.append(e)
    if e['sollG'] is not None and e['ist'] is not None:
        for b in e['bs']: huellen[b] = {'restMinuten': round((e['sollG'] - e['ist']) * 60), 'quelle': 'Vertrag ' + str(e['t'])}
aus_ = {'heute': '2026-12-22', 'jetzt': 29965743, 'wk': WK, **welt, 'p': P, 'f': FO, 'eo': eo, 'km': km, 'tarif': {'verbrauch': 8, 'preis': 1.95, 'toleranz': 5}, 'faelle': faelle, 'vertrag': vertrag, 'huellen': huellen}
json.dump(aus_, open(D + 'echt/bau/zusatz-kern.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
g = J('kern/daten/gegenprobe.json'); g2 = um(g); g2['p'] = PN[g['p']] if isinstance(g.get('p'), str) else g.get('p'); g2['fz'] = FN.get(g['fz'], g['fz'])
json.dump(g2, open(D + 'kern/daten/gegenprobe-neu.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
txt = json.dumps(aus_, ensure_ascii=False)
print('Personen', len(pers), 'davon in MA', sum(1 for x in P if x >= 0), '· Fahrzeuge', len(fz), 'mit Ding', sum(1 for x in FO if x >= 0), '· Schichten mit Ding', len(eo), '· Entfernungen', len(km), '· Fälle', len(faelle), '· LN-Schichten', len(lnIds), '·', len(txt) // 1024, 'KB')
print('echte Kennungen übrig:', len(re.findall(r'[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}', txt)), '· name: übrig:', txt.count('"name:'), '· Namen aus der Tabelle übrig:', sum(1 for n in set(roh['namen'].values()) if n and n in txt))
