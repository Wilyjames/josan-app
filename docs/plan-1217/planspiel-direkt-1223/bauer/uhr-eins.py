#!/usr/bin/env python3
# Eine Uhr im ganzen Entwurf: die Uhrzeit der Kopie. Die Motoren wurden auf der Kopie von 14:03 Uhr gerechnet ;
# die Minute, in der die Rechnung lief (Wanduhr), ist keine Angabe für den Leser und wird durch den Stand der Kopie ersetzt.
# Idempotent. Ändert nur: m.<motor>.um · den Zeitraum „die nächste Stunde“ (von, bis).
# Was von der Minute abhängt, ist eigens zur Uhr der Kopie nachgerechnet: die 16 Ereignisse (kern/szen-neu.mjs) und die nächste Stunde (kern/kommt-neu.mjs).
import json, os, datetime, shutil
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.join(W, 'echt/bau/rest.json'); K = json.load(open(os.path.join(W, 'echt/bau/zusatz-kern.json'), encoding='utf-8'))
jetzt = datetime.datetime(1970, 1, 1) + datetime.timedelta(minutes=K['jetzt'])           # UTC
UM = (jetzt + datetime.timedelta(hours=1)).strftime('%H:%M')                             # Berlin, Winter
iso = lambda d: d.strftime('%Y-%m-%dT%H:%M:00.000Z')
R = json.load(open(P, encoding='utf-8')); n = 0; alt = set()
for k, m in R['m'].items():
    if isinstance(m, dict) and m.get('um') and m['um'] != UM: alt.add(m['um']); m['um'] = UM; n += 1
for h in R['m']['kommt']['k']['h']:
    if h.get('k') == '1h' and h.get('von') != iso(jetzt):
        alt.add(h['von'][11:16] + 'Z'); h['von'] = iso(jetzt); h['bis'] = iso(jetzt + datetime.timedelta(hours=1)); n += 1
import re
if isinstance(R.get('um'), str):
    neu = re.sub(r'Gerechnet um \d\d:\d\d Uhr mit einer Kopie des geladenen Wochenplans', 'Gerechnet mit der Kopie des Wochenplans von ' + UM + ' Uhr', R['um'])
    if neu != R['um']: R['um'] = neu; n += 1
if n:
    if not os.path.exists(P.replace('rest.json', 'rest.vor-uhr.json')): shutil.copy(P, P.replace('rest.json', 'rest.vor-uhr.json'))
    open(P, 'w', encoding='utf-8').write(json.dumps(R, ensure_ascii=False, separators=(',', ':')))
print('uhr-eins: Stand der Kopie', UM, '·', n, 'Angaben umgestellt', sorted(alt))
