# Maskiert echte Begriffe (Personen, Baustellen, Kennzeichen, Kunden, Beträge) für die Ausgabe im Protokoll.
import json, re, os
_T = json.load(open('/tmp/claude-0/s/431028195639/scratchpad/final/anonym/tabelle.json', encoding='utf-8'))
_paare = []
for art in ('person', 'bau', 'bauwort', 'projekt', 'kennz', 'nummer', 'kunde', 'mail', 'tel'):
    v = _T.get(art)
    if isinstance(v, dict):
        for k in v:
            if isinstance(k, str) and len(k) >= 3: _paare.append((k, art))
            # Namensteile
            if art == 'person':
                for t in re.split(r'[ ,]+', k):
                    if len(t) >= 4: _paare.append((t, art))
_paare.sort(key=lambda x: -len(x[0]))
_rx = re.compile('|'.join(re.escape(k) for k, _ in _paare)) if _paare else None
_art = dict(_paare)
def maske(s):
    s = _rx.sub(lambda m: '‹' + _art[m.group(0)][:2] + '›', s) if _rx else s
    return re.sub(r'\d[\d.]*,\d\d\s?€', '‹€›', s)
