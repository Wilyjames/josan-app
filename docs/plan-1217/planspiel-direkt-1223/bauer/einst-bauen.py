#!/usr/bin/env python3
# Baut echt/bau/zusatz-einst.json: ALLE Einstellungen der App mit Wert, Herkunft und Standard.
# Quellen (alle aus der Kopie der echten Zeilen, nur gelesen):
#   echt/app/regler-alle.json     1.095 Einstellungen des Zwillings (Katalog der App: plan1222/regler)
#   echt/app/regler-katalog.json  je Katalogzeile: wer bekommt es, wie viel allein (2 x 1.535)
#   echt/app/katalog-zeilen.json  die 1.535 Zeilen (Name, Auslöser, Bereich, Art)
#   echt/app/pult.json            705 Abläufe mit Obergrenze, wirksamer Stufe, Schritten und Gründen ; Netz, Uhr, Aufträge
#   echt/roh/app_config.json      die Schalter der Produktion
#   Register der Stellgrößen der App (docs/planspiel-1215/stadt/schicht-stell.js)
import json, re, os, collections, datetime
HIER = os.path.dirname(os.path.abspath(__file__)); W = os.path.dirname(HIER); S = os.path.dirname(W)
J = lambda p: json.load(open(os.path.join(W, p), encoding='utf-8'))
C = collections.Counter
R = J('echt/app/regler-alle.json'); KR = J('echt/app/regler-katalog.json'); KZ = J('echt/app/katalog-zeilen.json'); P = J('echt/app/pult.json')
CFG = J('echt/roh/app_config.json')
src = open(os.path.join(S, 'wt-echt/docs/planspiel-1215/stadt/schicht-stell.js'), encoding='utf-8').read()
STELL = json.loads(src[src.index('['):src.rindex(']') + 1])

def de(iso):
    if not iso: return 0
    s = str(iso)[:10].split('-'); return '.'.join(reversed(s))
def deZeit(iso):   # ISO (UTC) -> "TT.MM.JJJJ, HH:MM" in Berlin (Winter: +1)
    if not iso: return ''
    t = datetime.datetime.fromisoformat(str(iso).replace('Z', '+00:00')) + datetime.timedelta(hours=1)
    return t.strftime('%d.%m.%Y, %H:%M')

class Tab:   # Texttabelle: gleiche Sätze nur einmal
    def __init__(s): s.l = []; s.m = {}
    def __call__(s, t):
        if t is None or t == '': return -1
        if t not in s.m: s.m[t] = len(s.l); s.l.append(t)
        return s.m[t]
SZ = Tab(); OPT = Tab(); EIN = Tab()

HK = {"leitung": "Von der Leitung festgelegt", "vertrag": "Aus dem Vertrag", "fristen": "Aus bekannten Fristen", "gesamt": "Aus dem Gesamtziel abgeleitet", "historie": "Bester gehaltener Wert", "start": "Startwert", "standard": "Standard der App", "bereich": "Wie im ganzen Bereich", "ueberall": "Wie überall", "regel": "Nach dem Hauptprofil", "zwilling": "Vom Zwilling angepasst"}
HKL = list(HK.keys())
GR = [["ziele", "Ziele"], ["leute", "Wer macht es, wer springt ein"], ["regeln", "Regeln und Fristen"], ["kontrolle", "Wie selbstständig der Zwilling arbeitet"]]
GRI = {g[0]: i for i, g in enumerate(GR)}
ART = {"soll": "Ziel", "profilziel": "Ziel eines Profils", "frist": "Frist", "vertretung": "Vertretung", "traeger": "Wer das Profil trägt", "verteilung": "Wer es bekommt", "selbst": "Selbstständigkeit", "autonomie": "Selbstständigkeit einer Aufgabe", "ablauf": "Selbstständigkeit eines Ablaufs", "schwelle": "Was der Zwilling selbst anpassen darf", "netz": "Grenzen des Netzes"}
STUFEN = ["Aus", "Er informiert dich", "Er schlägt vor", "Er fragt dich und macht es nach deinem Ja", "Er macht es, du kannst widersprechen", "Er macht es und passt auch seine Schwellen an"]

# ---- Gebäude der Stadt ----
PROF_HAUS = {"einsatzleiter": "einsatzleitung", "projektmanager": "projektmanager", "lnb": "berichte", "statistiker": "statistiker", "fuhrpark": "fuhrpark", "fahrgemeinschaft": "fahrgemeinschaft", "kraftstoff": "kraftstoff", "unterkunft": "unterkunft", "material": "material", "verwaltung": "verwaltung", "qm": "qm", "master": "administrator", "chefin": "chefin", "teamleiter": "teamleiter", "lohn": "lohn", "mitarbeiter": "mitarbeiter", "sakra": "sakra"}
BED_HAUS = {"fahrzeug": "fuhrpark", "fahrt": "fahrgemeinschaft", "kraftstoff": "kraftstoff", "unterkunft": "unterkunft", "material": "material", "person_regel": "verwaltung", "einweisung": "qm", "system": "administrator"}
G_HAUS = {"g1": "projektmanager", "g2": "wochenplan", "g3": "einsatzleitung", "g4": "baustelle", "g5": "berichte", "g6": "lohn", "g7": "finanzen"}
DOM_HAUS = {"verw": "verwaltung", "plan": "wochenplan", "terrain": "baustelle", "res": "fuhrpark", "komm": "kommunikation", "netz": "signale", "geld": "finanzen", "ln": "berichte", "projekte": "projekte", "notation": "qm", "lohn": "lohn"}
MOD_HAUS = {"fuhrpark": "fuhrpark", "unterkunft": "unterkunft", "material": "material", "kraftstoff": "kraftstoff", "fahrgemeinschaft": "fahrgemeinschaft", "verwaltung": "verwaltung", "stammdaten": "verwaltung", "dateien": "verwaltung", "datencenter": "administrator", "audit": "qm", "notation": "qm", "qualitaet": "qm", "ln": "berichte", "tagesbericht": "berichte", "dispoteam": "teamleiter", "chat": "kommunikation", "notifications": "signale", "notify": "signale", "push": "signale", "mitteilungen": "kommunikation", "todo": "kommunikation", "komm": "kommunikation", "koordination": "einsatzleitung", "einsatzsteuerung": "einsatzleitung", "befehle": "einsatzleitung", "durchfuehrung": "einsatzleitung", "bestaetigung": "wochenplan", "plan": "wochenplan", "app": "wochenplan", "abwesenheit": "antraege", "antraege": "antraege", "anforderungen": "antraege", "zeitbefund": "baustelle", "zeitMeldung": "baustelle", "terrain": "baustelle", "phasec": "baustelle", "ma": "mitarbeiter", "maB3": "mitarbeiter", "maHeute": "mitarbeiter", "maTeamB1": "mitarbeiter", "maTeamB2": "mitarbeiter", "maDesign2": "mitarbeiter", "ma-profil": "mitarbeiter", "ma-einreichen": "mitarbeiter", "mitarbeiter": "mitarbeiter", "statistik": "statistiker", "smart": "statistiker", "bilanz": "finanzen", "geld": "finanzen", "projekte": "projekte", "projektierung": "projektmanager", "anschlaege": "projekte", "bautagebuch": "projekte", "dokumentation": "projekte", "zwilling": "zwilling", "zwillingRegler": "zwilling", "regler": "zwilling", "ketten": "zwilling", "assistent": "zwilling", "zustand": "zwilling", "netz": "signale", "verhalten": "zwilling", "band": "zwilling", "erfahrung": "zwilling", "messung": "zwilling", "zwillingMa": "zwilling", "leitstand": "einsatzleitung", "lohn": "lohn", "lohnsaetze": "lohn", "lohnmonat": "lohn", "rechte": "administrator", "system": "administrator", "zugaenge": "administrator", "diagnose": "administrator", "papierkorb": "administrator", "verlauf": "administrator", "rueckgaengig": "administrator", "demo": "administrator", "arbeitsunfall": "verwaltung", "pflichten": "verwaltung", "aufbewahrung": "verwaltung", "dokumente": "verwaltung", "hygiene": "verwaltung", "kv": "verwaltung", "psa": "verwaltung", "autopilotPlanung": "wochenplan", "dispo": "einsatzleitung", "q1": "einsatzleitung", "q2": "einsatzleitung", "vorausblick": "einsatzleitung", "vorschau": "lohn"}
KATMOD_HAUS = dict(MOD_HAUS); KATMOD_HAUS.update({"lib/entscheidungen.js": "chefin", "lib/zwilling (Katalog)": "zwilling", "lib/ketten": "zwilling", "legacy/App.jsx (PlanEdit · Wochenplan)": "wochenplan"})
BER_HAUS = {"kommunikation": "kommunikation", "ablaeufe": "zwilling", "planung": "wochenplan", "konformitaet": "verwaltung", "leistung": "berichte", "ressourcen": "fuhrpark", "terrain": "baustelle", "geld": "finanzen", "zentral": "chefin", "projekte": "projekte"}
BER_NAME = {"planung": "Planung", "terrain": "Mitarbeiter & Baustelle", "leistung": "Leistungsnachweise", "projekte": "Projekte", "geld": "Geld", "ressourcen": "Ressourcen", "konformitaet": "Verwaltung & Nachweise", "kommunikation": "Kommunikation", "ablaeufe": "Abläufe & Netz", "zentral": "Zentrale"}
DOM_NAME = {g['id']: g['name'] for g in P['domaenen']}

# ---- Abläufe des Pults ----
PA = {}; DOML = [g['id'] for g in P['domaenen']]; LAEUFT = Tab(); GRUND = Tab()
for g in P['domaenen']:
    for a in g['ablaeufe']:
        PA[a['id']] = (g['id'], a)

def hausVon(r):
    orte = r.get('orte') or []
    for o in orte:
        if o.startswith('prof.'): return PROF_HAUS.get(o[5:], '')
    for o in orte:
        if o.startswith('bed.'): return BED_HAUS.get(o[4:], '')
    for o in orte:
        if o in G_HAUS: return G_HAUS[o]
    for o in orte:
        if o.startswith('abl.'):
            x = PA.get(o[4:])
            if x:
                s = o[4:].split('.'); m = s[1] if len(s) > 2 else ''
                if s[0] in MOD_HAUS and len(s) <= 2: return MOD_HAUS[s[0]]
                if s[0] in ('projekte', 'material', 'kraftstoff', 'unterkunft', 'fahrgemeinschaft', 'fuhrpark'): return MOD_HAUS[s[0]]
                return MOD_HAUS.get(m) or DOM_HAUS.get(x[0], '')
    if 'soll' in orte: return 'chefin'
    if 'regler' in orte or any(o.startswith('kat.') for o in orte): return 'zwilling'
    return ''

def optIdx(g):
    o = g.get('optionen')
    if not o: return -1
    return OPT(json.dumps([[x.get('wert'), x.get('text')] + ([1] if x.get('gesperrt') else []) for x in o[:24]], ensure_ascii=False))

def wertKurz(r):
    w = r['heute'].get('wert')
    if r['form'] in ('personen', 'profile') and isinstance(w, list): return len(w)
    return w

def zustand(r):
    h = r['heute']; hk = (h.get('herkunft') or {}).get('key')
    if r.get('fest'): return 'zu'
    if h.get('wert') is None and r['art'] != 'schwelle': return 'fehlt'
    if not r['darf']['ja'] and 'nicht gemessen' in (r['darf'].get('warum') or ''): return 'messung'
    if hk == 'leitung': return 'hand'
    return 'auto'
ZUST = ['auto', 'hand', 'fehlt', 'zu', 'messung']

# ---- die 12 fehlenden Werte: Vorschlag für einen Standard ----
ERSTE = C((r['heute']['wert']) for r in R['regler'] if r['id'].startswith('frist.schritt.') and r['id'].endswith('#1') and r['heute'].get('wert') is not None)
N_ERSTE = sum(ERSTE.values()); N_EIN = ERSTE.get(1, 0)
def vorschlag(r):
    if r['id'] == 'soll.gesamt':
        e = r.get('empfohlen') or {}
        return [e.get('wert', 95), e.get('text', '95 %'), 'Das ist der Startwert der App. Daraus leitet der Zwilling das Ziel jeder Stufe ab.', 'Empfehlung der App']
    if r['id'].startswith('frist.schritt.'):
        return [1, '1 Werktag', f'Kürzeste Frist, die die App kennt. {N_EIN} von {N_ERSTE} ersten Schritten anderer Abläufe haben sie schon.', 'Vorschlag für den Standard']
    return None

rows = []; fehlt = []
for r in R['regler']:
    h = r['heute']; g = r['grenzen'] or {}; hk = (h.get('herkunft') or {}).get('key') or ''
    z = zustand(r); extra = 0
    if r['art'] == 'ablauf':
        x = PA.get(r['id'][7:])
        if x:
            d, a = x
            extra = [a['deckel'], a['wirksam'] if a['wirksam'] is not None else -1, 1 if a['amMaximum'] else 0, LAEUFT(a.get('laeuft')), DOML.index(d), len(a['schritte']), 1 if a.get('ereignis') else 0, ['domaene', 'standard', 'ablauf'].index(a.get('quelle')) if a.get('quelle') in ('domaene', 'standard', 'ablauf') else -1]
    e = r.get('empfohlen'); v = vorschlag(r) if z == 'fehlt' else None
    row = [r['id'], r['art'], GRI[r['gruppe']], r['name'], SZ(r['satz']), r['form'], wertKurz(r), h.get('text') or '', HKL.index(hk) if hk in HKL else -1, de(h.get('seit')),
           EIN(g.get('einheitText') or ''), g.get('min'), g.get('max'), g.get('schritt'), optIdx(g), 1 if r['darf']['ja'] else 0, SZ(r['darf'].get('warum') or ''), ZUST.index(z), hausVon(r),
           [e['wert'], e['text'], e['warum']] if e else 0, extra, SZ((r.get('zurueck') or {}).get('text') or '')]
    rows.append(row)
    if v: fehlt.append([r['id'], r['name'], v[0], v[1], v[2], v[3]])

# ---- Katalog: 1.535 Sachen (wer bekommt es, wie viel allein) ----
KV = {}; KA = {}
for r in KR['regler']:
    (KV if r['art'] == 'verteilung' else KA)[r['id'].split('.', 1)[1]] = r
PROFN = Tab(); AUSL = Tab(); KART = ['entscheidung', 'aktion', 'meldung']; BERL = list(BER_NAME.keys())
kat = []
for zr in KZ['zeilen']:
    v = KV.get(zr['id']); a = KA.get(zr['id'])
    if not v or not a: continue
    vt = [PROFN(t.strip()) for t in str(v['heute'].get('text') or '').split(',') if t.strip()]
    hkA = (a['heute'].get('herkunft') or {}).get('key'); hkV = (v['heute'].get('herkunft') or {}).get('key')
    m = zr.get('m') or ''
    kat.append([zr['id'], zr['e'], BERL.index(zr['d']) if zr['d'] in BERL else -1, KART.index(zr['art']) if zr['art'] in KART else -1, a['heute'].get('wert'), (a['grenzen'] or {}).get('max'),
                HKL.index(hkA) if hkA in HKL else -1, vt, HKL.index(hkV) if hkV in HKL else -1, 1 if a['darf']['ja'] else 0, AUSL(zr.get('a') or ''), KATMOD_HAUS.get(m) or BER_HAUS.get(zr['d'], '')])

# ---- Pult: Schritte je Ablauf mit Grund ----
schritte = {}
for d, a in PA.values():
    schritte[a['id']] = [[s.get('text') or '', s['deckel'], GRUND(s.get('grund')), 1 if s['ausfuehrer'] else 0, 1 if s['rueckweg'] else 0] for s in a['schritte']]
# ---- warum ein Schritt nicht von allein läuft: vier Familien, nach dem Wortlaut des Grundes der App ----
FAM = [
    ("selbst", "Läuft schon von allein", "Diese Schritte erledigt die App schon selbst. Der Zwilling stellt nichts zusätzlich an.",
     r"^Läuft schon selbst|^Wirkt schon|^Wie im Ablauf|folgt schon|Folgt schon|räumt schon|läuft immer|Läuft im Eintrags-Wächter"),
    ("technik", "Die App hat dafür noch keinen Schreibweg", "Der Schritt lebt im offenen Fenster eines Menschen, oder die App speichert die nötige Angabe nicht. Das ist keine Einstellung: Das kann die Entwicklung öffnen.",
     r"offenen Fenster|Planfenster|des Fensters|Fensters \("),
    ("schutz", "Bewusst geschützt", "So entschieden: Ohne Rückweg nur nach einem Ja. Projekte und Lohn bleiben in Menschenhand. Was den Zwilling steuert, stellt nur ein Mensch ein.",
     r"Ohne Rückweg|Kein Rückgängig|Unwiderruflich|nie allein|nur nach Ja|höchstens nach einem Ja|Wunsch des Chefs|Steuert, was der Zwilling|Steuert den Zwilling|Der Assistent ist die Tür|Zurückziehen|Wieder öffnen|Ein Foto ist ein Nachweis|nicht freigegeben|lehnt sich nicht selbst ab|Rückgängig ist eine menschliche Wahl|Demodaten|Kein Vorführtermin|wird nie vermutet|ohne Rückweg"),
    ("mensch", "Das kann nur ein Mensch", "Eine Handlung der Person selbst, ein Fakt vor Ort, eine Unterschrift, eine Erklärung, Gesundheitsdaten oder eine Entscheidung über eine Person.",
     r"nur ein Mensch|ein Mensch auf|von einem Menschen|Handlung des Mitarbeiters|Handlung der Abteilung|Fakt vor Ort|Unterschrift|DSGVO|persönliche|nur wer|gibt ein Mensch|trägt nur ein Mensch|Aussage des Mitarbeiters|Akt des Mitarbeiters|Worte des Mitarbeiters|an einen Menschen|zu einem Menschen|der Person selbst|Gerät des Menschen|weder kennen|Mikrofon"),
    ("technik", "", "",
     r"offene[nr]? (Ansicht|Dokument|Cockpit)|[Kk]ein Schreibweg|kein Schreiber|Die Porte (braucht|nimmt)|nur die (Ansicht|Speicher-Ansicht|Datencenter-Ansicht|Zuordnungs-Ansicht|Konten-Prüfung|geöffnete|Funktionsliste)|nur in der Speicher-Ansicht|liest nur|rechnet nur|baut nur|nur aus der Ansicht|Keine? (Eingangsliste|Quelle|Merkmal|Einspruch|Auditdatum|sichere Regel)|Noch kein Auslöser|nicht festgehalten|nicht gelesen|nicht aus den Stammdaten gelesen|erst mit dem Umfang gespeichert|in der App nicht erfasst|entsteht (erst|in der Ansicht|beim)|Gabarit|ganze Tabelle|Termin-Dialog|Kanal nicht|Mahnstufe|Kartendienst|Ansicht \(FgVorschlaege\)|Hook der offenen|Vorlage des Dokuments"),
    ("mensch", "", "", r"."),
]
FAMK = ["selbst", "schutz", "technik", "mensch"]; FAMT = {f[0]: (f[1], f[2]) for f in FAM if f[1]}
import re as _re
def famVon(t):
    for f in FAM:
        if _re.search(f[3], t): return FAMK.index(f[0])
    return FAMK.index("mensch")
alle = [a for _, a in PA.values()]
pult = {
    "summe": P.get('summe'), "n": len(alle),
    "deckel": dict(C(a['deckel'] for a in alle)), "wirksam": dict(C(a['wirksam'] for a in alle)), "laeuft": [[t, sum(1 for a in alle if a.get('laeuft') == t)] for t in LAEUFT.l],
    "dom": [[g['id'], g['name'], len(g['ablaeufe']), dict(C(a.get('laeuft') for a in g['ablaeufe']))] for g in P['domaenen']],
    "schritteN": sum(len(a['schritte']) for a in alle), "schritteDeckel": dict(C(s['deckel'] for a in alle for s in a['schritte'])),
    "wirkung": (P.get('schluessel') or {}).get('wirkung'), "schritte": schritte,
}
GF = [famVon(t) for t in GRUND.l]
famN = [0] * len(FAMK); famTop = [C() for _ in FAMK]; ohneGrund = C()
for l in schritte.values():
    for q in l:
        if q[1] >= 4: continue
        if q[2] >= 0: famN[GF[q[2]]] += 1; famTop[GF[q[2]]][q[2]] += 1
        else: ohneGrund[q[1]] += 1
pult["fam"] = [[k, FAMT[k][0], FAMT[k][1], famN[i], [[g, n] for g, n in famTop[i].most_common(7)]] for i, k in enumerate(FAMK)]
pult["technikPlan"] = sum(1 for l in schritte.values() for q in l if q[1] < 4 and q[2] >= 0 and GF[q[2]] == FAMK.index("technik") and _re.search(r"Plan", GRUND.l[q[2]]))
pult["ohneGrund"] = dict(ohneGrund); pult["frei"] = sum(1 for l in schritte.values() for q in l if q[1] >= 4)

# ---- Netz, Uhr, Aufträge ----
ne = (P['netz'].get('einstellungen') or {}); nw = ne.get('werte') or {}
netz = {"stufenStandard": nw.get('stufen_standard'), "stufeMax": nw.get('stufe_max'), "einspruchStd": nw.get('einspruch_stunden'), "maxAktionen": nw.get('max_aktionen_pro_lauf'), "maxGlocken": nw.get('max_glocken_pro_lauf'), "maxGlockenTag": nw.get('max_glocken_pro_empfaenger_tag'), "paliers": nw.get('paliers'), "testmodus": nw.get('testmodus'),
        "fassung": ne.get('version'), "geaendert": deZeit(ne.get('geaendert_am')), "grund": ne.get('grund'), "eigeneZeilen": P['netz'].get('stufenZeilen'),
        "uhr": {"anSeit": deZeit((P['netz'].get('uhr') or {}).get('an_seit')), "echtSeit": deZeit((P['netz'].get('uhr') or {}).get('echt_seit')), "letzterLauf": deZeit((P['netz'].get('uhr') or {}).get('letzter_lauf')), "modus": (P['netz'].get('uhr') or {}).get('letzter_modus'), "zaehler": (P['netz'].get('uhr') or {}).get('letzte_zaehler')}}
selbst = [[x['bereich'], x['stufe'], x['grund'], deZeit(x['am'])] for x in P['selbst']]
uhr = {"anSeit": deZeit((P.get('uhr') or {}).get('an_seit')), "letzterLauf": deZeit((P.get('uhr') or {}).get('letzter_lauf')), "zaehler": (P.get('uhr') or {}).get('letzte_zaehler')}
A = P['auftraege']
auf = {"n": sum(x['n'] for x in A['status']), "status": [[x['status'], x['n']] for x in A['status']], "von": deZeit(min(x['von'] for x in A['status'])), "bis": deZeit(max(x['bis'] for x in A['status'])),
       "stufe": [[x['stufe'], x['status'], x['n']] for x in A['stufe']], "geste": [[x['geste'], x['status'], x['n']] for x in A['geste']],
       "ablauf": [[x['ablauf'], x['n'], (PA.get(x['ablauf']) or PA.get('D1.' + x['ablauf'].split('.', 1)[1]) or (None, {}))[1].get('titel') or ''] for x in A['ablauf']],
       "jeAblauf": [[(PA.get(x['ablauf']) or PA.get('D1.' + x['ablauf'].split('.', 1)[1]) or (None, {}))[1].get('titel') or x['ablauf'], x['status'], x['stufe'], x['n'], ((PA.get(x['ablauf']) or PA.get('D1.' + x['ablauf'].split('.', 1)[1]) or (None, {}))[1].get('deckel'))] for x in A.get('ablaufStatus', [])],
       "entschieden": A['entschieden'], "ausgefuehrt": A['ausgefuehrt'], "einspruchBis": deZeit((A.get('einspruch') or {}).get('bis'))}

# ---- Schalter der Produktion ----
rf = [x for x in CFG if x.get('key') == 'read_from'][0]['value']
aus = sorted(k for k, v in rf.items() if v == 'aus')
key = {"n": len(rf), "an": sum(1 for v in rf.values() if v in ('an', 'ein')), "aus": len(aus), "andere": sum(1 for v in rf.values() if v not in ('an', 'ein', 'aus')), "ausListe": aus,
       "autopilot": sorted([k, rf[k]] for k in rf if k.startswith('autopilot:') or k in ('zwilling:autopilot_1214', 'netz:motor_1201', 'netz:stufen_1201', 'netz:stufe3_vorschlag_1204', 'vernetzung:ausfuehrer_1217', 'concept:v2_ein_ausfuehrer_1219'))}

# ---- Register der Stellgrößen (1.168) ----
WERT = ('zahl', 'wahl', 'schalter', 'stufe')
teile = collections.OrderedDict()
for s in STELL:
    t = teile.setdefault(s['t'], {"n": 0, "wert": 0, "mitStandard": 0, "ohneStandard": 0, "geste": 0, "sperre": 0, "zu": 0})
    t['n'] += 1
    if s['art'] in WERT:
        t['wert'] += 1; t['mitStandard' if s['s'] is not None else 'ohneStandard'] += 1
    elif s['art'] == 'geste': t['geste'] += 1
    else: t['sperre'] += 1
    if s.get('zu'): t['zu'] += 1
stell = {"n": len(STELL), "teile": [[k] + [v[x] for x in ('n', 'wert', 'mitStandard', 'ohneStandard', 'geste', 'sperre', 'zu')] for k, v in teile.items()]}

aus_ = {
    "stand": "22.12.2026, 14:03", "gelesen": deZeit(R.get('am')), "hk": HK, "hkl": HKL, "gr": GR, "art": ART, "stufen": STUFEN, "zust": ZUST,
    "sz": SZ.l, "opt": [json.loads(x) for x in OPT.l], "ein": EIN.l, "r": rows, "fehlt": fehlt,
    "kat": kat, "prof": PROFN.l, "ausl": AUSL.l, "kart": KART, "ber": [[k, BER_NAME[k]] for k in BERL], "doml": [[d, DOM_NAME.get(d, d)] for d in DOML], "laeuft": LAEUFT.l, "grund": GRUND.l, "grundFam": GF,
    "pult": pult, "netz": netz, "selbst": selbst, "uhr": uhr, "auf": auf, "key": key, "stell": stell,
}
# ---- lesbare Anzeige: keine technischen Namen, keine „->“, Umlaute (kern/klar.py). Die Texte der App selbst bleiben, wie sie sind. ----
import sys; sys.path.insert(0, HIER)
from klar import klar
KLAR_N = 0
def kl(t):
    global KLAR_N
    n = klar(t)
    if n != t: KLAR_N += 1
    return n
for r in rows: r[3] = kl(r[3])
for k in kat: k[1] = kl(k[1])
for f in fehlt: f[1] = kl(f[1])
aus_["ausl"] = [kl(x) for x in aus_["ausl"]]; aus_["grund"] = [kl(x) for x in aus_["grund"]]; aus_["sz"] = [kl(x) for x in aus_["sz"]]
for l in pult.get("schritte", {}).values():
    for q in l:
        if q[0]: q[0] = kl(q[0])
for q in auf.get("jeAblauf", []): q[0] = kl(q[0])
s = json.dumps(aus_, ensure_ascii=False, separators=(',', ':'))
open(os.path.join(W, 'echt/bau/zusatz-einst.json'), 'w', encoding='utf-8').write(s)
print('lesbar gemacht:', KLAR_N, 'Texte')
zz = C(ZUST[r[17]] for r in rows)
print('zusatz-einst.json', round(len(s) / 1024), 'KB |', len(rows), 'Einstellungen +', len(kat) * 2, 'im Katalog =', len(rows) + 2 * len(kat))
print('Zustand:', dict(zz), '| fehlt:', len(fehlt), '| Häuser ohne Zuordnung:', sum(1 for r in rows if not r[18]), '| Katalog ohne Haus:', sum(1 for k in kat if not k[11]))
print('Haus:', dict(C(r[18] for r in rows).most_common(30)))
print('Texttabellen: sz', len(SZ.l), 'opt', len(OPT.l), 'grund', len(GRUND.l), 'ausl', len(AUSL.l), 'prof', len(PROFN.l), '| Schlüssel aus:', len(aus))
print('undefined/None-Texte:', len(re.findall(r'undefined|\[object|NaN', s)), '| Französisch (fr):', len(re.findall(r'"fr"', s)))
