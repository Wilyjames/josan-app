#!/usr/bin/env python3
# F-ZEIT · baut echt/bau/zusatz-zeit.json → im Entwurf ZUSATZ.zeit   (Motoren 6, 7 und 8: Verlauf, Messreihen, Fahrten, Antworten je Woche)
# Aufruf :  python3 -I kern/zeit/zeit-bauen.py
# Liest nur : echt/roh/*.json, echt/app/stamm.json, echt/bau/haeuser.json, echt/bau/zusatz-ged.json (nur zur Gegenprobe), echt/bau/zusatz-kom.json (nur Stand und Tag).
# Schreibt genau eine Datei : echt/bau/zusatz-zeit.json. Alle Pfade hängen am Ort dieses Skripts.
# In die Datei kommen NUR Zähler, Daten, Stunden, Kilometer und Beträge. Personen und Baustellen nur als Index (MA, BS).
# Nie gelesen : Lohn, Geburtsdatum, Telefon, E-Mail, Adressen (startAdresse, zielAdresse), Gründe (grund, motiv, ablehnungsgrund,
#               besonderheitGrund, ruecknahmeGrund, entferntGrund), Notizen, Nachrichtentexte.
# Beträge stehen immer in einer Liste mit der Einheit „€“ : So greift die allgemeine Regel von anonym.py (G.einheit) ohne Änderung dort.
# Wissen von damals : Für jede Woche W steht in „nach“, wie viele ihrer Zeilen am oder nach dem Montag W+7k (k = 1, 2, …) noch angelegt
#               oder geändert wurden. Nur wenn das für alle Wochen der Grundlage 0 ist, stand die Grundlage am Vorhersagetag schon so in der App.
#               Die Kopie bewahrt keinen älteren Stand auf, und gelöschte Zeilen sieht sie nicht.
# Am Ende prüft das Skript selbst : kein Name einer Person oder Baustelle in der Datei ; die Wochenzähler treffen das Gedächtnis (g8) genau.
import json, os, re, sys, statistics, collections, datetime as dt

HIER = os.path.dirname(os.path.abspath(__file__))
ECHT = os.path.normpath(os.path.join(HIER, '..', '..', 'echt'))
ZIEL = os.path.join(ECHT, 'bau', 'zusatz-zeit.json')
STAND, HEUTE, MONTAG_HEUTE = '2026-12-22T14:03', dt.date(2026, 12, 22), dt.date(2026, 12, 21)   # Kopie : 22.12.2026, 14:03 Uhr (Berlin)
C = collections.Counter
try:                                                                # der Stand kommt aus derselben Quelle wie der Rest des Entwurfs (zusatz-kom.json), nicht aus dieser Datei
    _k = json.load(open(os.path.join(ECHT, 'bau', 'zusatz-kom.json'), encoding='utf-8'))
    STAND, HEUTE, MONTAG_HEUTE = _k['stand'], dt.date.fromisoformat(_k['heute']), dt.date.fromisoformat(_k['montagHeute'])
except Exception:
    pass


def roh(n):
    p = os.path.join(ECHT, 'roh', n + '.json')
    return json.load(open(p, encoding='utf-8')) if os.path.exists(p) else []


try:
    from zoneinfo import ZoneInfo
    BERLIN = ZoneInfo('Europe/Berlin')
except Exception:
    BERLIN = dt.timezone(dt.timedelta(hours=1))


def T(s):
    if not s:
        return None
    s = re.sub(r'\.(\d+)', lambda m: '.' + (m.group(1) + '000000')[:6], str(s).replace('Z', '+00:00'))
    try:
        d = dt.datetime.fromisoformat(s)
    except ValueError:
        return None
    if d.tzinfo is None:
        d = d.replace(tzinfo=dt.timezone.utc)
    return d.astimezone(BERLIN)


def tagB(s):
    d = T(s)
    return d.date() if d else None


def montag(d):
    return d - dt.timedelta(days=d.weekday())


def norm(s):
    return re.sub(r'\s+', ' ', str(s or '').strip().lower())


def nachMatrix(tageJeWoche):
    """{Montag: [letzter Tag, an dem die Zeile angelegt oder geändert wurde]} → {Montag: [Zeilen am/nach W+7, am/nach W+14, …]} bis zum Montag der Kopie"""
    aus = {}
    for w in sorted(tageJeWoche):
        if w > MONTAG_HEUTE:
            continue
        l, k, zeile = tageJeWoche[w], 1, []
        while w + dt.timedelta(days=7 * k) <= MONTAG_HEUTE:
            t = w + dt.timedelta(days=7 * k)
            zeile.append(sum(1 for d in l if d is None or d >= t))          # ohne Datum = nicht belegbar = zählt als später
            k += 1
        aus[w.isoformat()] = zeile
    return aus


def r1(v):
    return None if v is None else round(v * 10) / 10


def daten(x):
    d = x.get('daten')
    return json.loads(d) if isinstance(d, str) else (d or {})


# ---------- Personen und Baustellen : nur der Index (wie echt/bau/zusatz-ged.py und kern/welt-bauen.py) ----------
stamm = json.load(open(os.path.join(ECHT, 'app', 'stamm.json'), encoding='utf-8'))
haeuser = json.load(open(os.path.join(ECHT, 'bau', 'haeuser.json'), encoding='utf-8'))
SM, MA, BS = stamm['mitarbeiter'], haeuser['ma'], haeuser['bs']
kurz = {m['id']: i for i, m in enumerate(SM)}
nameI = {}
for i, m in enumerate(MA):
    nameI.setdefault(norm(m['n']), i)
for i, m in enumerate(SM):
    nameI.setdefault(norm(m['name']), i)
uuidI = {m['id']: kurz[m['source_key']] for m in roh('mitarbeiter') if m.get('source_key') in kurz}
bsI = {}
for i, b in enumerate(BS):
    bsI.setdefault(norm(b['n']), i)


def wer(uuid=None, schluessel=None, kurzId=None):
    if uuid and uuid in uuidI:
        return uuidI[uuid]
    if kurzId and kurzId in kurz:
        return kurz[kurzId]
    k = norm(schluessel)
    return nameI.get(k, -1) if k else -1


# ---------- 1. Wochenplan : geplante Stunden je Woche (eigene Rechnung, gegen die App geprüft) ----------
# Stunden = Personen mit Namen × Dauer der Schicht ; Pause 30 Min. über 6 Std., 45 Min. über 9 Std. (die App rechnet ihre eigene Pause,
# deshalb steht in „pruef“ der Unterschied zu den 4 Wochen, die die App selbst festgehalten hat).
def hm(s):
    m = re.match(r'\s*(?:ab\s*)?(\d{1,2})\s*[:.hH]\s*(\d{2})', str(s or ''), re.I)
    return int(m.group(1)) * 60 + int(m.group(2)) if m else None


def dauer(text):
    t = re.split(r'\s*-\s*', str(text or ''))
    if len(t) != 2:
        return None
    a, b = hm(t[0]), hm(t[1])
    if a is None or b is None:
        return None
    d = b - a
    return d + 1440 if d <= 0 else d


def netto(d):
    return d - (45 if d > 540 else 30 if d > 360 else 0)


zeilen = collections.defaultdict(list)
for z in roh('schicht_zeilen'):
    zeilen[z['schicht_id']].append(z)
PW = collections.defaultdict(C)
planTage = collections.defaultdict(list)                            # Woche → je Schicht der letzte Tag, an dem sie oder eine ihrer Zeilen angefasst wurde
for s in roh('schichten'):
    if not s.get('belegt'):
        continue
    try:
        tag = dt.date.fromisoformat(s['datum'])
    except (ValueError, TypeError):
        continue
    w = montag(tag)
    ende = w + dt.timedelta(days=7)
    n = sum(1 for z in zeilen.get(s['id'], []) if norm(z.get('abgerechnet_name') or z.get('gemeldet_name')) not in ('', 'kein bestellung'))
    c = PW[w]
    c['schichten'] += 1
    c['einsaetze'] += n
    an, ge = tagB(s.get('created_at')), tagB(s.get('updated_at'))
    beruehrt = [t for t in [an, ge] + [tagB(z.get(k)) for z in zeilen.get(s['id'], []) for k in ('created_at', 'updated_at')] if t]
    planTage[w].append(max(beruehrt) if beruehrt else None)
    c['spaetAngelegt'] += bool(an and an >= ende)
    c['vorBeginn'] += bool(an and an < w)
    c['spaetGeaendert'] += bool(ge and ge >= ende)
    d = dauer(s.get('uhrzeit_text'))
    if d is None:
        c['ohneZeit'] += n
        continue
    c['alle'] += netto(d) * n
    if s.get('status') == 'geplant':
        c['geplant'] += netto(d) * n
plan = [[w.isoformat(), r1(PW[w]['alle'] / 60), r1(PW[w]['geplant'] / 60), PW[w]['einsaetze'], PW[w]['ohneZeit'], PW[w]['schichten'], PW[w]['spaetAngelegt'], PW[w]['vorBeginn'], PW[w]['spaetGeaendert']]
        for w in sorted(PW) if w <= MONTAG_HEUTE]
kette = collections.defaultdict(dict)
for k in roh('zwilling_kette_woche'):
    kette[k['montag']][k['glied']] = k['stunden']
pruef = [[q[0], q[1], kette[q[0]].get(1), q[2], kette[q[0]].get(2)] for q in plan if q[0] in kette and kette[q[0]].get(1) is not None]

# ---------- 2. Gemeldete Ist-Zeiten je Woche (nur Uhrzeiten und Zustand ; der Grund wird nicht gelesen) ----------
def montagAusTag(t):                                                # „13.07-19.07.26“ → Montag der Woche
    m = re.match(r'^(\d{2})\.(\d{2})-(\d{2})\.(\d{2})\.(\d{2})$', str(t or ''))
    if not m:
        return None
    try:
        return dt.date(2000 + int(m[5]), int(m[4]), int(m[3])) - dt.timedelta(days=6)
    except ValueError:
        return None


IW = collections.defaultdict(C)
istVon, istBis = [], []
istTage = collections.defaultdict(list)                             # Woche → je Meldung der letzte Tag, an dem sie angelegt oder geändert wurde
for r in roh('ist_zeiten'):
    w = montagAusTag(r.get('woche_tag'))
    if not w:
        continue
    beruehrt = [t for t in (tagB(r.get('created_at')), tagB(r.get('updated_at'))) if t]
    istTage[w].append(max(beruehrt) if beruehrt else None)
    c = IW[w]
    c['n'] += 1
    c['plan'] += int(r.get('plan_minuten') or 0)
    a, b = hm(r.get('von')), hm(r.get('bis'))
    if a is not None and b is not None:
        d = b - a
        d = d + 1440 if d <= 0 else d
        c['ist'] += d
        if r.get('status') == 'ok':
            c['ok'] += 1
            c['istOk'] += d
    g = tagB(r.get('gemeldet_am'))
    if g:
        istVon.append(g)
ist = [[w.isoformat(), r1(IW[w]['ist'] / 60), IW[w]['n'], IW[w]['ok'], r1(IW[w]['plan'] / 60), PW[w]['einsaetze'] if w in PW else None] for w in sorted(IW) if w <= MONTAG_HEUTE]

# ---------- 3. Antworten auf Schichten : je Person (Index) und Woche die Zähler der Regel ----------
# dieselbe Zählung wie echt/bau/zusatz-ged.py : zu, ab, un ; „gemessen“ = Antwort nach einem Versand ; „spät“ = mehr als 24 Std. danach
SPAET_MIN = 24 * 60
gesendet = {}
for r in roh('wochenplan_versand'):
    k = (r.get('woche_tag'), norm(r.get('name_schluessel')))
    t = T(r.get('gesendet_am'))
    if t and (k not in gesendet or t > gesendet[k]):
        gesendet[k] = t
ST = {'bestaetigt': 'zu', 'abgelehnt': 'ab', 'pendeln': 'un'}
AW = collections.defaultdict(lambda: collections.defaultdict(lambda: [0, 0, 0, 0, 0]))   # Person → Montag → [n, ab, un, gemessen, spät]
AS = collections.defaultdict(lambda: collections.defaultdict(lambda: [0, 0, 0, 0, 0]))   # nur späte Antworten : Person → (Montag, bekannt ab Montag) → dieselben Zähler
ohneIndex, ohneWoche, antwTage, antwSpaet, antwOhneTag = 0, 0, [], 0, 0
for r in roh('schicht_bestaetigungen'):
    s = ST.get(r.get('status'))
    if not s:
        continue
    i = wer(r.get('mitarbeiter_id'), r.get('namens_schluessel'))
    w = montagAusTag(r.get('woche_tag'))
    e = T(r.get('entschieden_am'))
    if e:
        antwTage.append(e.date())
    if i < 0:
        ohneIndex += 1
        continue
    if not w:
        ohneWoche += 1
        continue
    q = AW[i][w]
    g = gesendet.get((r.get('woche_tag'), norm(r.get('namens_schluessel'))))
    gem = bool(g and e and e >= g)
    sp = bool(gem and (e - g).total_seconds() / 60 > SPAET_MIN)
    plus = [1, int(s == 'ab'), int(s == 'un'), int(gem), int(sp)]
    for k in range(5):
        q[k] += plus[k]
    # Wissen von damals : Die Antwort für die Woche w ist ab dem Montag nach ihrer Entscheidung bekannt. Spät = erst ab einem Montag nach w+7.
    ab = montag(e.date()) + dt.timedelta(days=7) if e else None
    if ab is None:
        antwOhneTag += 1
    if ab is None or ab > w + dt.timedelta(days=7):
        antwSpaet += 1
        qs = AS[i][(w, ab)]
        for k in range(5):
            qs[k] += plus[k]
aWochen = sorted({w for p in AW.values() for w in p})
wi = {w: k for k, w in enumerate(aWochen)}
antwP = {str(i): [[wi[w]] + AW[i][w] for w in sorted(AW[i])] for i in sorted(AW)}
antwS = {str(i): [[wi[w], ab.isoformat() if ab else None] + AS[i][(w, ab)] for (w, ab) in sorted(AS[i], key=lambda q: (q[0], q[1] or dt.date.max))] for i in sorted(AS)}

# ---------- 4. Tankanfragen : Schätzung der App und freigegebener Betrag je Fahrt ----------
# Gelesen werden nur : Tag der Anfrage, Person (Index), Baustelle (Index), Kilometer, hin und zurück, Vorschlag, Freigabe, Zustand.
fahrten, tStatus, tAlle = [], C(), 0
tankTage = collections.defaultdict(list)                            # Woche der Anfrage → je Anfrage mit Betrag der Tag der letzten Änderung
for x in roh('kraftstoff_kv_eintraege'):
    if x.get('quelle') != 'state:fuelreq':
        continue
    d = daten(x)
    tAlle += 1
    v, f = d.get('betragVorschlag'), d.get('betragFreigegeben')
    tStatus[str(d.get('status') or 'ohne')] += 1
    if v is None and f is None:
        continue
    tag = tagB(d.get('createdAt'))
    if not tag:
        continue
    tankTage[montag(tag)].append(tagB(x.get('updated_at')))
    b0 = (d.get('baustellen') or [None])[0]
    bn = b0.get('baustelle') if isinstance(b0, dict) else b0
    zahl = lambda q: float(q) if isinstance(q, (int, float)) and not isinstance(q, bool) else None
    hin = d.get('hinRueck')
    fahrten.append([tag.isoformat(), kurz.get(d.get('maId'), -1), bsI.get(norm(bn), -1) if bn else -1, zahl(d.get('kmEinfach')), 1 if hin is True else 0 if hin is False else -1,
                    zahl(d.get('kmBerechnet')), ['€', zahl(v), zahl(f)], str(d.get('status') or 'ohne'), 1 if d.get('umwege') else 0])
fahrten.sort(key=lambda q: q[0])
belege = [x for x in roh('kraftstoff_kv_eintraege') if x.get('quelle') == 'state:tankbelegzuordnung']
belegMitZahl = sum(1 for x in belege if any(isinstance(v, (int, float)) and not isinstance(v, bool) for k, v in daten(x).items() if k not in ('ts',)))

# ---------- 5. Unterkunft : gibt es zu einer Entscheidung einen Preis oder einen gebuchten Betrag ? ----------
UE = [daten(x) for x in roh('unterkunft_entscheidungen')]
da = lambda v: v not in (None, '', [], {})
ueTage = sorted(t for t in (tagB(d.get('entschiedenAm')) for d in UE) if t)
bett = dict(n=len(UE), zurueck=sum(1 for d in UE if d.get('zurueckgenommen')), mitPreis=sum(1 for d in UE if da(d.get('kostenEuro'))), mitBuchung=sum(1 for d in UE if da(d.get('gebucht'))),
            mitNaechten=sum(1 for d in UE if da(d.get('naechte'))), mitBudget=sum(1 for d in UE if da(d.get('budgetEuro'))), mitVorhersage=sum(1 for d in UE if da(d.get('prognose'))),
            von=ueTage[0].isoformat() if ueTage else None, bis=ueTage[-1].isoformat() if ueTage else None, kandidaten=len(roh('unterkunft_kandidaten')))

# ---------- 6. Was die App selbst festgehalten hat (nur Daten und Anzahl ; die Werte stehen in zusatz-kom.json) ----------
kw = roh('zwilling_kette_woche')
pw = roh('zwilling_prognose_woche')
n3 = roh('n3_prognose_ist')
kTage = sorted(t for t in (tagB(z.get('geschrieben_am')) for z in kw) if t)
pTage = sorted(t for t in (tagB(z.get('geschrieben_am')) for z in pw) if t)
nTage = sorted(str(z.get('genommen_am') or '')[:10] for z in n3 if z.get('genommen_am'))
app = dict(kette=dict(zeilen=len(kw), wochen=sorted({z['montag'] for z in kw}), von=kTage[0].isoformat() if kTage else None, bis=kTage[-1].isoformat() if kTage else None),
           fest=dict(zeilen=len(pw), wochen=sorted({z['montag'] for z in pw}), am=pTage[0].isoformat() if pTage else None),
           aufnahmen=dict(zeilen=len(n3), wochen=sorted({z['montag'] for z in n3}), von=nTage[0] if nTage else None, bis=nTage[-1] if nTage else None))

aus = dict(stand=STAND, heute=HEUTE.isoformat(), montagHeute=MONTAG_HEUTE.isoformat(),
           hinweis='Nur Zähler, Daten, Stunden, Kilometer und Beträge. Personen und Baustellen nur als Index. Kein Grund, kein Text, kein Lohn.',
           plan=dict(wochen=plan, pruef=pruef, pause=[360, 30, 540, 45],
                     felder=['montag', 'alleStd', 'geplantStd', 'einsaetze', 'ohneZeit', 'schichten', 'spaetAngelegt', 'vorBeginn', 'spaetGeaendert'],
                     nach=nachMatrix(planTage), zeilen={w.isoformat(): len(l) for w, l in sorted(planTage.items()) if w <= MONTAG_HEUTE}),
           ist=dict(wochen=ist, felder=['montag', 'istStd', 'meldungen', 'ok', 'planStd', 'einsaetzeImPlan'],
                    gemeldetVon=min(istVon).isoformat() if istVon else None, gemeldetBis=max(istVon).isoformat() if istVon else None,
                    nach=nachMatrix(istTage), zeilen={w.isoformat(): len(l) for w, l in sorted(istTage.items()) if w <= MONTAG_HEUTE}),
           antw=dict(wochen=[w.isoformat() for w in aWochen], p=antwP, ohneIndex=ohneIndex, ohneWoche=ohneWoche, felder=['woche', 'n', 'ab', 'un', 'gemessen', 'spaet'],
                     von=min(antwTage).isoformat() if antwTage else None, bis=max(antwTage).isoformat() if antwTage else None, versand=len(roh('wochenplan_versand')),
                     spaet=antwS, spaetN=antwSpaet, ohneTag=antwOhneTag, felderSpaet=['woche', 'bekanntAb', 'n', 'ab', 'un', 'gemessen', 'spaet']),
           tank=dict(alle=tAlle, zeilen=fahrten, status=dict(tStatus), felder=['tag', 'ma', 'bs', 'kmEinfach', 'hinRueck', 'kmBerechnet', ['€', 'vorschlag', 'freigegeben'], 'zustand', 'umweg'],
                     belege=len(belege), belegeMitZahl=belegMitZahl,
                     nach=nachMatrix(tankTage), zeilenJeWoche={w.isoformat(): len(l) for w, l in sorted(tankTage.items()) if w <= MONTAG_HEUTE}),
           bett=bett, app=app)

# ---------- Selbstprüfung ----------
txt = json.dumps(aus, ensure_ascii=False, separators=(',', ':'))
klein = txt.lower()
namen = {norm(m['n']) for m in MA} | {norm(m['name']) for m in SM} | {norm(b['n']) for b in BS}
treffer = [n for n in namen if len(n) >= 4 and n in klein]
if treffer:
    sys.exit('ABBRUCH: %d Namen stehen in der Datei' % len(treffer))
for wort in ('startadresse', 'zieladresse', 'motiv', 'ablehnungsgrund', 'telefon', 'geburt', '@'):
    if wort in klein:
        sys.exit('ABBRUCH: verbotenes Feld in der Datei: ' + wort)
# die Wochenzähler müssen die Gewohnheit des Gedächtnisses (g8 : letzte 8 Wochen mit Antwort vor dieser Woche) genau treffen
ged = json.load(open(os.path.join(ECHT, 'bau', 'zusatz-ged.json'), encoding='utf-8'))['p']
gleich = anders = 0
for i, l in antwP.items():
    vor = [q for q in l if aWochen[q[0]] < MONTAG_HEUTE][-8:]
    g = [len(vor)] + [sum(q[k] for q in vor) for k in (1, 2, 3, 4, 5)]
    if i in ged and ged[i]['g8'] == g:
        gleich += 1
    else:
        anders += 1
if anders:
    sys.exit('ABBRUCH: %d Personen treffen g8 des Gedächtnisses nicht' % anders)
open(ZIEL, 'w', encoding='utf-8').write(txt)
paare = sum(1 for q in fahrten if q[6][1] is not None and q[6][2] is not None)
print('zusatz-zeit.json', len(txt) // 1024, 'KB ·', 'Planwochen', len(plan), plan[0][0], 'bis', plan[-1][0], '· Ist-Wochen', len(ist), '· Antwort-Wochen', len(aWochen), 'Personen', len(antwP), 'g8 gleich', gleich,
      '· späte Antworten', antwSpaet, '· Fahrten mit Betrag', len(fahrten), 'Paare', paare, '· Unterkunft', bett['n'], 'mit Preis', bett['mitPreis'], '· Prüfung gegen die App:', len(pruef), 'Wochen')
