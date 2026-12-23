#!/usr/bin/env python3
# Baut echt/bau/zusatz-betr.json: die BETRIEBSWERTE der App. Das sind die Werte, mit denen die App rechnet und erinnert
# und die NICHT im Katalog des Zwillings stehen (dort stehen Ziele, Fristen, Vertretung, Stufen: kern/einst-bauen.py).
# Quellen, nur gelesen (Kopie der echten Zeilen):
#   echt/roh/app_config.json   Betriebswerte der Datenbank
#   echt/roh/app_state.json    Regeln der Unterkunft · Stammdaten · Finanzen · Bewertung
#   echt/roh/<Rechte>.json     wer was sieht und schreibt (nur gezählt)
#   echt/bau/zusatz-kern.json  bekannte Entfernungen (für die Folge einer Schwelle)
# Standard der App: aus dem Code der App
#   unterkunft/entscheidung.js (ENTSCHEIDUNG_PARAMETER_STANDARD) · unterkunft/tankgeld.js (TANK_PRUEFUNG_STANDARD)
#   kraftstoff/wegToleranz.js (5 %) · lib/lohn.js (Stammdaten) · supabase/migrations/…seed_config.sql (Startwerte)
# Kein Name einer Person, kein einzelner Lohn. Was zum Lohn gehört, steht ohne Wert da.
import json, os
HIER = os.path.dirname(os.path.abspath(__file__)); W = os.path.dirname(HIER)
J = lambda p: json.load(open(os.path.join(W, p), encoding='utf-8'))

CFG = {r['key']: r for r in J('echt/roh/app_config.json')}
ST = {}
for r in J('echt/roh/app_state.json'):
    v = r['value']
    try: v = json.loads(v) if isinstance(v, str) else v
    except Exception: pass
    ST[r['key'].replace('state:', '')] = (v, r.get('updated_at'))
KERN = J('echt/bau/zusatz-kern.json')
EINST = J('echt/bau/zusatz-einst.json')

def tag(iso):
    return '.'.join(reversed(str(iso)[:10].split('-'))) if iso else ''
def z(v, n=None):   # deutsche Zahl
    if v is None: return ''
    if isinstance(v, bool): return 'ja' if v else 'nein'
    f = float(v)
    if n is None: n = 0 if f == int(f) else (1 if round(f, 1) == f else 2)
    s = f'{f:,.{n}f}'.replace(',', 'X').replace('.', ',').replace('X', '.')
    return s
def cfg(k): return (CFG.get(k) or {}).get('value')
def cfgSeit(k): return tag((CFG.get(k) or {}).get('geaendert_am'))

UK, UK_AM = ST['unterkunft_entscheidung_regeln']
SD = ST['app:stammdaten'][0]; FIN = ST['finanzen'][0]; NOT = ST['notation'][0]
UK_SEIT = tag(UK.get('bestaetigtAm') or UK_AM)

# ---- Standard der App (aus dem Code) ----
UK_STD = {"kandidatAbKm": 400, "kandidatAbMinuten": 180, "mindestTageInFolge": 2, "empfehlungAbErsparnisProzent": 15, "zimmerTeilenErlaubt": False,
          "maxProNachtEuro": None, "entscheidungsVorlaufTage": 3, "fahrtRegel": None, "kmSatzEuro": None, "verbrauchL100": None, "preisEurL": None,
          "weitereFahrtkostenEuro": 0, "sucheBasisUrl": "", "kandidatVerknuepfung": "oder",
          "auswahlGruende": {"entfernung": True, "kosten": True, "strecke": True, "ruhezeit": True, "schaetzung": True}, "nieKandidat": [],
          "tankAufmerksamkeitAbEuro": 150, "tankAufmerksamkeitAbTagen": 2, "tankHochAbEuro": 400, "ruheHinweisAbTagenInFolge": 5, "ruheMitfahrerFaktor": 2}
CFG_STD = {"deadline_bestaetigung_h": 24, "ln_eskalation_ablehnungen": 2, "ln_eskalation_rolle": "teamleiter", "kraftstoff_verbrauch_auto_l100": 8,
           "kraftstoff_verbrauch_bus_l100": 12, "kraftstoff_preis_eur_l": 2, "tankbeleg_erinnerung_tage": 14, "erinnerung_stufen_intervall_h": 12,
           "pausenregeln": [{"ab_h": 5, "pause_min": 30}, {"ab_h": 9, "pause_min": 45}, {"ab_h": 10, "pause_min": 60}],
           "arbzg": {"ruhezeit_h": 11, "max_stunden_tag": 10, "ziel_stunden_woche": 40}, "urlaub_uebertrag_verfall": "03-31",
           "zuverlaessigkeit_start": 100, "bewertung_delta_stellungnahme": -5}
SD_STD = {"istToleranz": 15, "urlaubTage": 25, "zielStunden": 40, "fuelBudget": 0, "dokumentRegel": "nur_abgelaufen"}
WEG_TOLERANZ_STD = 5; MARGE_STD = 20
LOHN_KEYS = ['zuschlaege', 'ausfall_bezahlt_mit_zuschlaegen']          # app_config, gehört zum Lohn
TECHNIK_KEYS = ['read_from', 'kv_spiegel', 'edge_backfill_streng', 'schreib_quittung', 'kollision_spur', 'pose:c2_draehte_ja_1221', 'dispo:import_namen']

ZUST = ["Wie der Standard der App", "Eigener Wert des Betriebs", "Ohne Wert", "Auffällig: bitte prüfen", "Zwei Stellen, zwei Werte", "Im Lohnbereich", "Annahme der Probe"]
GR = []; GI = {}; ROWS = []
def gruppe(gid, titel, haus, satz=''):
    GI[gid] = len(GR); GR.append([gid, titel, haus, satz])
def E(eid, gid, name, wert, std, zust, folge='', seit='', kern=None):
    ROWS.append([eid, GI[gid], name, wert, std, zust, folge, seit, kern])
def gleich(a, b): return 0 if a == b else 1

# ---- bekannte Entfernungen (einfache Fahrt) ----
KM = [x[2] for x in KERN['km']]; KMMAX = max(KM) if KM else None
def abKm(g): return sum(1 for k in KM if k >= g)

# ================= Unterkunft =================
gruppe('uk1', 'Unterkunft: Wer wird Kandidat', 'unterkunft', 'Ab wann die App für eine Person ein Bett prüft, statt sie jeden Tag fahren zu lassen.')
km, kmS = UK.get('kandidatAbKm'), UK_STD['kandidatAbKm']
auff = lambda v, s: v is not None and s and v >= 3 * s
E('uk.kandidatAbKm', 'uk1', 'Kandidat ab (km, einfache Fahrt)', z(km) + ' km', z(kmS) + ' km', 3 if auff(km, kmS) else gleich(km, kmS),
  (f'Die weiteste bekannte Fahrt in dieser Kopie ist {z(KMMAX, 1)} km ({len(KM)} bekannte Entfernungen). Ab {z(km)} km wird über die Entfernung '
   + ('niemand' if abKm(km) == 0 else f'{abKm(km)} Mal jemand') + f' Kandidat. Mit dem Standard ({z(kmS)} km) wäre es {abKm(kmS)} Fahrt.' if auff(km, kmS) and KM else ''),
  UK_SEIT, {"k": "bettKm", "app": km, "std": kmS, "e": "km"})
mi, miS = UK.get('kandidatAbMinuten'), UK_STD['kandidatAbMinuten']
E('uk.kandidatAbMinuten', 'uk1', 'Kandidat ab (Minuten, einfache Fahrt)', z(mi) + ' Min.' + (f' ({z(mi / 60)} Std.)' if mi and mi >= 600 else ''), z(miS) + ' Min.',
  3 if auff(mi, miS) else gleich(mi, miS),
  (f'{z(mi)} Minuten sind {z(mi / 60)} Stunden für eine einfache Fahrt. Diese Schwelle greift nie. Der Standard der App ist {z(miS)} Minuten.' if auff(mi, miS) else ''),
  UK_SEIT, {"k": "bettMin", "app": mi, "std": miS, "e": "Min."})
VK = {"oder": "eine Schwelle reicht (km oder Minuten)", "und": "beide Schwellen (km und Minuten)"}
E('uk.kandidatVerknuepfung', 'uk1', 'Schwellen verknüpfen', VK.get(UK.get('kandidatVerknuepfung'), 'nicht gelesen'), VK[UK_STD['kandidatVerknuepfung']],
  gleich(UK.get('kandidatVerknuepfung'), UK_STD['kandidatVerknuepfung']), '', UK_SEIT)
E('uk.mindestTageInFolge', 'uk1', 'Mindestens Tage in Folge', z(UK.get('mindestTageInFolge')) + ' Tage', z(UK_STD['mindestTageInFolge']) + ' Tage',
  gleich(UK.get('mindestTageInFolge'), UK_STD['mindestTageInFolge']), '', UK_SEIT)

GT = {"entfernung": "Entfernung oder Fahrzeit über der Schwelle", "kosten": "Fahrtkosten aus den eigenen Tankanfragen", "strecke": "Gemessene Strecke (Hand, Matrix oder Tankanfrage)",
      "ruhezeit": "Ruhezeit unter 11 Std. zwischen zwei Schichten, wenn er nicht in der Nähe wohnt", "schaetzung": "Entfernung nach Postleitzahl geschätzt, wenn er nicht in der Nähe wohnt"}
AG = UK.get('auswahlGruende') or {}
an = [k for k in GT if AG.get(k, True)]
nurEntf = an == ['entfernung'] and auff(km, kmS) and auff(mi, miS)
gruppe('uk2', 'Unterkunft: Aus welchem Grund die automatische Prüfung auswählt', 'unterkunft',
       ('Nur der Grund „Entfernung oder Fahrzeit“ ist an, und seine Schwellen sind unerreichbar: Die automatische Prüfung wählt so niemanden aus. Von Hand lässt sich weiter jede Person eintragen.'
        if nurEntf else f'{len(an)} von {len(GT)} Gründen sind an.'))
for k, t in GT.items():
    v = AG.get(k, True)
    E('uk.grund.' + k, 'uk2', t, 'an' if v else 'aus', 'an', 0 if v else 1, '' if v else 'Ausgeschaltet: Aus diesem Grund wählt die automatische Prüfung niemanden aus.', UK_SEIT)
nie = UK.get('nieKandidat') or []
E('uk.nieKandidat', 'uk2', 'Nie automatisch auswählen', 'niemand ausgeschlossen' if not nie else f'{len(nie)} Personen ausgeschlossen', 'niemand ausgeschlossen', 0 if not nie else 1, '', UK_SEIT)

gruppe('uk3', 'Unterkunft: Hinweise aus Tankgeld und Ruhe', 'unterkunft', 'Wann die App darauf hinweist, dass tägliches Fahren zu teuer oder zu anstrengend wird.')
TT = [("tankAufmerksamkeitAbEuro", "Tankgeld-Hinweis ab (€ je Woche)", ' €'), ("tankAufmerksamkeitAbTagen", "Tankgeld-Hinweis ab (Tage)", ' Tage'), ("tankHochAbEuro", "Tankgeld dringend ab (€ je Woche)", ' €'),
      ("ruheHinweisAbTagenInFolge", "Ruhe-Hinweis ab (Tage täglich pendeln in Folge)", ' Tage'), ("ruheMitfahrerFaktor", "Ruhe-Hinweis für Mitfahrer: Faktor auf die Tage", '')]
for k, t, e in TT:
    v, s = UK.get(k), UK_STD[k]; a = auff(v, s)
    E('uk.' + k, 'uk3', t, z(v) + e, z(s) + e, 3 if a else gleich(v, s),
      (f'{z(v / s)}-mal so hoch wie der Standard der App ({z(s)}{e}). Der Hinweis kommt so fast nie.' if a else ''), UK_SEIT)

gruppe('uk4', 'Unterkunft: Entscheidung', 'unterkunft')
E('uk.empfehlungAbErsparnisProzent', 'uk4', 'Empfehlung ab Ersparnis (%)', z(UK.get('empfehlungAbErsparnisProzent')) + ' %', z(UK_STD['empfehlungAbErsparnisProzent']) + ' %',
  gleich(UK.get('empfehlungAbErsparnisProzent'), UK_STD['empfehlungAbErsparnisProzent']), '', UK_SEIT)
mp = UK.get('maxProNachtEuro')
E('uk.maxProNachtEuro', 'uk4', 'Höchstpreis pro Nacht', 'kein Höchstpreis' if mp is None else z(mp, 2) + ' €', 'kein Höchstpreis', 0 if mp is None else 1,
  'Die App erfindet keinen Höchstpreis. Leer heißt: Es gibt keine Obergrenze.' if mp is None else '', UK_SEIT)
E('uk.entscheidungsVorlaufTage', 'uk4', 'Vorlauf für die Entscheidung (Tage)', z(UK.get('entscheidungsVorlaufTage')) + ' Tage', z(UK_STD['entscheidungsVorlaufTage']) + ' Tage',
  gleich(UK.get('entscheidungsVorlaufTage'), UK_STD['entscheidungsVorlaufTage']), '', UK_SEIT)
E('uk.zimmerTeilenErlaubt', 'uk4', 'Zimmer teilen erlaubt', z(bool(UK.get('zimmerTeilenErlaubt'))), 'nein', gleich(bool(UK.get('zimmerTeilenErlaubt')), False), '', UK_SEIT)

gruppe('uk5', 'Unterkunft: Fahrtkosten', 'unterkunft', 'Womit die App die tägliche Fahrt gegen ein Bett rechnet.')
FR = {None: "keine eigene Regel: Tankgeld mit den Werten aus Kraftstoff", "": "keine eigene Regel: Tankgeld mit den Werten aus Kraftstoff", "tankgeld": "Tankgeld (Verbrauch × Preis)", "km_satz": "Kilometersatz"}
E('uk.fahrtRegel', 'uk5', 'Regel der Fahrtkosten', FR.get(UK.get('fahrtRegel'), 'nicht gelesen'), FR[None], 0 if not UK.get('fahrtRegel') else 1, '', UK_SEIT)
for k, t, e in [("kmSatzEuro", "Kilometersatz (€ je km)", ' €'), ("verbrauchL100", "Verbrauch (l je 100 km)", ' l'), ("preisEurL", "Kraftstoffpreis (€ je l)", ' €')]:
    v = UK.get(k)
    E('uk.' + k, 'uk5', t, ('leer: wird nur für die Regel „Kilometersatz“ gebraucht' if k == 'kmSatzEuro' else 'leer: Es gilt der Wert aus Kraftstoff') if v is None else z(v, 2) + e,
      'leer', 0 if v is None else 1, '', UK_SEIT)
E('uk.weitereFahrtkostenEuro', 'uk5', 'Weitere Fahrtkosten (€)', z(UK.get('weitereFahrtkostenEuro') or 0, 2) + ' €', '0,00 €', gleich(UK.get('weitereFahrtkostenEuro') or 0, 0), '', UK_SEIT)
E('uk.sucheBasisUrl', 'uk5', 'Adresse der Suche nach Unterkünften', 'leer' if not UK.get('sucheBasisUrl') else 'eingetragen', 'leer', 0 if not UK.get('sucheBasisUrl') else 1,
  'Leer heißt: Die App sucht und bucht nicht selbst.' if not UK.get('sucheBasisUrl') else '', UK_SEIT)

# ================= Kraftstoff =================
gruppe('kr', 'Kraftstoff', 'kraftstoff', 'Damit rechnet die App das Tankgeld einer Fahrt: Kilometer × Umweg × Verbrauch × Preis.')
vA, vB, pC = cfg('kraftstoff_verbrauch_auto_l100'), cfg('kraftstoff_verbrauch_bus_l100'), cfg('kraftstoff_preis_eur_l')
vS, pS = SD.get('verbrauch'), SD.get('preis')
E('kr.verbrauchAuto', 'kr', 'Verbrauch Auto (l je 100 km)', z(vS if vS is not None else vA) + ' l', z(CFG_STD['kraftstoff_verbrauch_auto_l100']) + ' l',
  4 if (vS is not None and vA is not None and vS != vA) else gleich(vS if vS is not None else vA, CFG_STD['kraftstoff_verbrauch_auto_l100']),
  (f'In den Stammdaten steht {z(vS)} l, in der Datenbank {z(vA)} l.' if vS is not None and vA is not None and vS != vA else ''), '',
  {"k": "verbrauch", "app": vS if vS is not None else vA, "std": CFG_STD['kraftstoff_verbrauch_auto_l100'], "e": "l"})
E('kr.verbrauchBus', 'kr', 'Verbrauch Bus (l je 100 km)', z(vB) + ' l', z(CFG_STD['kraftstoff_verbrauch_bus_l100']) + ' l', gleich(vB, CFG_STD['kraftstoff_verbrauch_bus_l100']), '', cfgSeit('kraftstoff_verbrauch_bus_l100'))
E('kr.preis', 'kr', 'Kraftstoffpreis (€ je l)', z(pS, 2) + ' €', z(CFG_STD['kraftstoff_preis_eur_l'], 2) + ' € (Startwert)',
  4 if (pS is not None and pC is not None and float(pS) != float(pC)) else 1 if pS != CFG_STD['kraftstoff_preis_eur_l'] else 0,
  (f'In den Stammdaten steht {z(pS, 2)} €: Damit rechnet die Kraftstoff-Anfrage. In der Datenbank steht daneben noch der Startwert {z(pC, 2)} €. Ein Preis an einer Stelle wäre klarer.'
   if pS is not None and pC is not None and float(pS) != float(pC) else ''), '', {"k": "preis", "app": pS, "std": pS, "e": "€"})
E('kr.wegToleranz', 'kr', 'Umweg auf die Strecke (%)', z(WEG_TOLERANZ_STD) + ' %', z(WEG_TOLERANZ_STD) + ' %', 0, 'Kein eigener Wert gespeichert: Es gilt der Standard der App.', '',
  {"k": "toleranz", "app": WEG_TOLERANZ_STD, "std": WEG_TOLERANZ_STD, "e": "%"})
fb = SD.get('fuelBudget') or 0
E('kr.fuelBudget', 'kr', 'Budget für Kraftstoff', 'kein Budget gesetzt' if not fb else 'gesetzt', 'kein Budget gesetzt', 0 if not fb else 1, '', '')
E('kr.tankbelegErinnerung', 'kr', 'Erinnerung an den Tankbeleg nach', z(cfg('tankbeleg_erinnerung_tage')) + ' Tagen', z(CFG_STD['tankbeleg_erinnerung_tage']) + ' Tagen',
  gleich(cfg('tankbeleg_erinnerung_tage'), CFG_STD['tankbeleg_erinnerung_tage']), '', cfgSeit('tankbeleg_erinnerung_tage'))

# ================= Arbeitszeit, Pausen, Urlaub =================
gruppe('zeit', 'Arbeitszeit, Pausen und Urlaub', 'verwaltung', 'Die Regeln, nach denen die App Schichten prüft.')
def pausen(l, a='ab_h', b='pause_min'): return ' · '.join(f'ab {z(x[a])} Std.: {z(x[b])} Min.' for x in (l or []))
pr = cfg('pausenregeln'); prS = SD.get('pausenregel') or []
prGleich = [(x.get('ab_h'), x.get('pause_min')) for x in (pr or [])] == [(x.get('h'), x.get('min')) for x in prS] if prS else True
E('zeit.pausen', 'zeit', 'Pausenregel', pausen(pr), pausen(CFG_STD['pausenregeln']), 4 if not prGleich else gleich(pr, CFG_STD['pausenregeln']),
  '' if prGleich else 'In den Stammdaten steht eine andere Pausenregel als in der Datenbank.', cfgSeit('pausenregeln'))
az = cfg('arbzg') or {}
for k, t, e in [("ruhezeit_h", "Ruhezeit zwischen zwei Schichten", ' Std.'), ("max_stunden_tag", "Höchste Arbeitszeit am Tag", ' Std.'), ("ziel_stunden_woche", "Ziel: Stunden in der Woche", ' Std.')]:
    E('zeit.' + k, 'zeit', t, z(az.get(k)) + e, z(CFG_STD['arbzg'][k]) + e, gleich(az.get(k), CFG_STD['arbzg'][k]), '', cfgSeit('arbzg'))
it = SD.get('istToleranz')
E('zeit.istToleranz', 'zeit', 'Abweichung vom Plan, ab der die Einsatzleitung prüft', z(it if it is not None else SD_STD['istToleranz']) + ' Min.', z(SD_STD['istToleranz']) + ' Min.',
  gleich(it if it is not None else SD_STD['istToleranz'], SD_STD['istToleranz']), '', '')
ut = SD.get('urlaubTage')
E('zeit.urlaubTage', 'zeit', 'Urlaubstage im Jahr', z(ut if ut is not None else SD_STD['urlaubTage']) + ' Tage', z(SD_STD['urlaubTage']) + ' Tage', gleich(ut if ut is not None else SD_STD['urlaubTage'], SD_STD['urlaubTage']), '', '')
uv = cfg('urlaub_uebertrag_verfall') or ''
vf = lambda s: '.'.join(reversed(s.split('-'))) + '.' if s else ''
E('zeit.urlaubVerfall', 'zeit', 'Übertragener Urlaub verfällt am', vf(uv), vf(CFG_STD['urlaub_uebertrag_verfall']), gleich(uv, CFG_STD['urlaub_uebertrag_verfall']), '', cfgSeit('urlaub_uebertrag_verfall'))
DR = {"nur_abgelaufen": "Nur ein abgelaufener Nachweis sperrt. Ein fehlender sperrt niemanden."}
dr = SD.get('dokumentRegel') or SD_STD['dokumentRegel']
E('zeit.dokumentRegel', 'zeit', 'Welche Nachweise die Planung sperren', DR.get(dr, 'eigene Regel'), DR['nur_abgelaufen'], gleich(dr, SD_STD['dokumentRegel']), '', '')

# ================= Bestätigung, Erinnerung, Weitergabe =================
gruppe('best', 'Bestätigung, Erinnerung und Weitergabe', 'kommunikation', 'Wie lange die App auf eine Antwort wartet und wann sie weitergibt.')
E('best.deadline', 'best', 'Frist für die Bestätigung einer Schicht', z(cfg('deadline_bestaetigung_h')) + ' Std.', z(CFG_STD['deadline_bestaetigung_h']) + ' Std.',
  gleich(cfg('deadline_bestaetigung_h'), CFG_STD['deadline_bestaetigung_h']), '', cfgSeit('deadline_bestaetigung_h'))
E('best.intervall', 'best', 'Abstand zwischen zwei Erinnerungen', z(cfg('erinnerung_stufen_intervall_h')) + ' Std.', z(CFG_STD['erinnerung_stufen_intervall_h']) + ' Std.',
  gleich(cfg('erinnerung_stufen_intervall_h'), CFG_STD['erinnerung_stufen_intervall_h']), '', cfgSeit('erinnerung_stufen_intervall_h'))
E('best.lnAblehnungen', 'best', 'Leistungsnachweis: Weitergabe nach so vielen Ablehnungen', z(cfg('ln_eskalation_ablehnungen')), z(CFG_STD['ln_eskalation_ablehnungen']),
  gleich(cfg('ln_eskalation_ablehnungen'), CFG_STD['ln_eskalation_ablehnungen']), '', cfgSeit('ln_eskalation_ablehnungen'))
ROLLE = {"teamleiter": "Teamleiter", "einsatzleiter": "Einsatzleitung", "geschaeftsfuehrung": "Geschäftsführung", "administrator": "Administrator"}
E('best.lnRolle', 'best', 'Leistungsnachweis: Weitergabe an', ROLLE.get(cfg('ln_eskalation_rolle'), 'nicht gelesen'), ROLLE[CFG_STD['ln_eskalation_rolle']],
  gleich(cfg('ln_eskalation_rolle'), CFG_STD['ln_eskalation_rolle']), '', cfgSeit('ln_eskalation_rolle'))

# ================= Geld =================
gruppe('geld', 'Geld', 'finanzen', 'Beträge sieht nur die Geschäftsführung. Lohn bleibt außen.')
mz = FIN.get('margeZiel'); mzC = cfg('marge_ziel')
E('geld.margeZiel', 'geld', 'Ziel für die Marge (%)', z(mz) + ' %', z(MARGE_STD) + ' %', 4 if (mz is not None and mzC is not None and mz != mzC) else gleich(mz, MARGE_STD), '', cfgSeit('marge_ziel'))
km_ = FIN.get('kostenmodell') or []
E('geld.kostenmodell', 'geld', 'Kostenmodell (Kosten je Monat, Person oder Stunde)', f'{len(km_)} Zeilen' if km_ else 'leer', 'leer', 2 if not km_ else 1,
  'Das Kostenmodell ist leer: Nebenkosten je Person, Monat oder Stunde rechnet die App deshalb nicht mit.' if not km_ else '', '')
mp_ = FIN.get('matpreise') or {}
E('geld.matpreise', 'geld', 'Preise für Material', f'{len(mp_)} Preise' if mp_ else 'leer', 'leer', 2 if not mp_ else 1,
  'Ohne Preis zählt Material in keiner Kostenrechnung mit.' if not mp_ else '', '')

# ================= Bewertung =================
gruppe('bew', 'Bewertung', 'qm')
E('bew.start', 'bew', 'Startwert der Zuverlässigkeit', z(cfg('zuverlaessigkeit_start')), z(CFG_STD['zuverlaessigkeit_start']), gleich(cfg('zuverlaessigkeit_start'), CFG_STD['zuverlaessigkeit_start']), '', cfgSeit('zuverlaessigkeit_start'))
E('bew.delta', 'bew', 'Abzug nach einer Stellungnahme', z(cfg('bewertung_delta_stellungnahme')), z(CFG_STD['bewertung_delta_stellungnahme']),
  gleich(cfg('bewertung_delta_stellungnahme'), CFG_STD['bewertung_delta_stellungnahme']), '', cfgSeit('bewertung_delta_stellungnahme'))
E('bew.regeln', 'bew', 'Eigene Regeln der Bewertung', 'keine: Es gelten die Regeln der App' if not NOT.get('regeln') else 'eigene Regeln', 'keine: Es gelten die Regeln der App', 0 if not NOT.get('regeln') else 1, '', '')

# ================= Lohn (ohne Wert gezeigt) =================
gruppe('lohn', 'Lohn', 'lohn', 'Diese Werte stellst du im Lohnbereich ein. Der Zwilling liest sie nicht.')
E('lohn.zuschlaege', 'lohn', 'Zuschläge', 'im Lohnbereich', '', 5)
E('lohn.ausfall', 'lohn', 'Bezahlter Ausfall mit Zuschlägen', 'im Lohnbereich', '', 5)
E('lohn.nachweisSaetze', 'lohn', 'Sätze im Lohnnachweis', 'im Lohnbereich', '', 5)

# ================= Annahmen der Probe =================
gruppe('probe', 'Was die App nicht kennt: Annahmen der Probe', 'chefin', 'Diese Werte gibt es in der App nicht. Die Probe rechnet mit einer offenen Annahme oder sagt „fehlt“.')
E('probe.kmh', 'probe', 'Geschwindigkeit für die Fahrzeit', '60 km/h', '', 6, 'Die App kennt Kilometer, aber keine Fahrzeit. In der Simulation „Geld“ kannst du den Wert ändern.', '', {"k": "kmh", "app": None, "std": 60, "e": "km/h"})
E('probe.bett', 'probe', 'Preis für eine Nacht in der Unterkunft', 'fehlt', '', 2, 'In der App steht keine Unterkunft mit Preis. Kosten mit Übernachtung bleiben „unvollständig“, bis du einen Preis annimmst.', '', {"k": "bett", "app": None, "std": None, "e": "€"})
E('probe.wechsel', 'probe', 'Kosten für einen Fahrzeugwechsel', 'fehlt', '', 2, 'Die App kennt dafür keinen Betrag. Ein Wechsel wird gezählt und als „ohne Betrag“ gezeigt.', '')

# ---- Technik und Rechte: nur gezählt ----
technik = [k for k in TECHNIK_KEYS if k in CFG]
unbekannt = sorted(k for k in CFG if k not in CFG_STD and k not in LOHN_KEYS and k not in TECHNIK_KEYS and k != 'marge_ziel')
RT = [("Ansichten je Recht", ['ansicht_rechte']), ("Leserechte", ['app_state_lesematrix', 'app_state_lese_rest']), ("Schreibrechte", ['app_state_schreibmatrix', 'app_state_schreibmatrix_ergaenzung']),
      ("Teilrechte", ['app_state_teilrecht']), ("Bereiche je Profil: Standard", ['app_state_bereich_standard']), ("Bereiche je Profil: eigene Abweichungen", ['app_state_bereich_override']),
      ("Feldgruppen", ['app_state_feldgruppe', 'app_state_feldprojektion'])]
rechte = []
for t, fs in RT:
    n = 0
    for f in fs:
        p = os.path.join(W, 'echt/roh', f + '.json')
        if os.path.exists(p): n += len(json.load(open(p, encoding='utf-8')))
    rechte.append([t, n])

import collections
zz = collections.Counter(r[5] for r in ROWS)
aus = {"stand": EINST.get('stand'), "zust": ZUST, "gr": GR, "w": ROWS, "technik": len(technik), "unbekannt": len(unbekannt), "rechte": rechte, "rechteN": sum(r[1] for r in rechte),
       "n": len(ROWS), "je": [zz.get(i, 0) for i in range(len(ZUST))], "km": {"n": len(KM), "max": KMMAX, "abStd": abKm(kmS), "abApp": abKm(km) if km else 0}}
s = json.dumps(aus, ensure_ascii=False, separators=(',', ':'))
open(os.path.join(W, 'echt/bau/zusatz-betr.json'), 'w', encoding='utf-8').write(s)
print('zusatz-betr.json', round(len(s) / 1024, 1), 'KB |', len(ROWS), 'Betriebswerte in', len(GR), 'Gruppen |', ' · '.join(f'{ZUST[i]}: {zz.get(i, 0)}' for i in range(len(ZUST))),
      '| Technik:', len(technik), '| nicht eingeordnet:', len(unbekannt), '| Rechte:', aus['rechteN'])
