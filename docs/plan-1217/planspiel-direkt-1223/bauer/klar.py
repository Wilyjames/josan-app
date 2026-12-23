# Lesbare Anzeige von Texten aus dem Katalog der App: keine technischen Namen, keine „->“, Umlaute statt ue/ae/oe.
# Die Texte der App bleiben in der App, wie sie sind ; hier wird nur die Anzeige im Entwurf bereinigt.
import re
TAB = {'event_log': 'Protokoll der Ereignisse', 'notifications': 'Meldungen'}
SN = r'[a-z][a-z0-9]*(?:_[a-z0-9]+)+'
CAMEL = r'(?:[a-z]+(?:[A-Z][a-z0-9]+)+|PlansperreJeFunktion|FgVorschlaege|FgVorschläge|GeoLauf|AbwesenheitWaechter|AbwesenheitWächter|PhaseC|PlanEdit|Notification[A-Za-z]*|[A-Za-z0-9_/]+\.jsx?)'
SS = [('schliess', 'schließ'), ('Schliess', 'Schließ'), ('gross', 'groß'), ('Gross', 'Groß'), ('ausser', 'außer'), ('Ausser', 'Außer'), ('heiss', 'heiß'), ('‹ORT-4069›', 'weiß'),
      ('maessig', 'mäßig'), ('mässig', 'mäßig'), ('gemaess', 'gemäß'), ('gemäss', 'gemäß'), ('Strasse', 'Straße'), ('strasse', 'straße')]
def umlaut(t):
    def w(m):
        x = m.group(0)
        if re.match(r'^[Zz]ue', x): return x
        x = re.sub(r'(?<![aeqAEQ])ue(?!ll)', 'ü', x); x = re.sub(r'^Ue(?!ll)', 'Ü', x)
        x = x.replace('ae', 'ä'); x = re.sub(r'^Ae', 'Ä', x); x = x.replace('oe', 'ö'); x = re.sub(r'^Oe', 'Ö', x)
        return x
    return re.sub(r'[A-Za-zÄÖÜäöüß]+', w, t)
def klar(t):
    if not isinstance(t, str) or not t: return t
    for a, b in TAB.items(): t = t.replace(a, b)
    t = t.replace('->', '→')
    t = re.sub(r'Meldung typ „[^“]*“', 'Die App erzeugt diese Meldung', t)
    t = re.sub(r'\s*\((?:[^()]*\b' + SN + r'\b[^()]*|C2-Schalter)\)', '', t)
    t = re.sub(r'\s*\([^()]*\b' + CAMEL + r'\b[^()]*\)', '', t)
    t = re.sub(r'\s*;?\s*\bSchalter\s+[a-z0-9]+:[a-z0-9_]+', '', t)
    t = re.sub(r'\b(Fall|Glocke|Regel|Ereignis|Signal|Typ|typ|Status|Schalter|Kette|Ablauf|Anforderung|Meldung)\s+' + SN + r'(?:\s*/\s*' + SN + r')*\b', r'\1', t)
    t = re.sub(r'\s*→\s*(?:Ereignis|Fall)\b(?=\s*(?::|$))', '', t)
    t = re.sub(r'\b' + SN + r'\b', lambda m: m.group(0).replace('_', ' '), t)
    t = umlaut(t)
    for a, b in SS: t = t.replace(a, b)
    t = re.sub(r'\s+([,;:.])', r'\1', t); t = re.sub(r'\s{2,}', ' ', t).strip()
    t = t.strip(' ;,')
    if t in ('Regel', 'Glocke', 'Signal', 'Ereignis', 'Kette', 'Ablauf', 'Anforderung', 'Meldung', 'Schalter'): t += ' der App'
    if not t: t = 'Schalter der App'
    return t
