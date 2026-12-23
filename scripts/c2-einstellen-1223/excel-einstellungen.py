#!/usr/bin/env python3
"""C2-EINSTELLEN (23.12.2026) : l'Excel du Chef, une ligne par réglage (Einstellung, heute, Bedeutung, wer darf ändern, wirkt auf, Nachweis).
  python3 excel-einstellungen.py --daten <dossier des mesures> [--heute heute.json] --aus JOSAN-Einstellungen.xlsx
  Mesures (JSON) : zw.json (Zwilling-Katalog), zz.json (Aufgaben), rg.json (Regeln), sp.json (Speicher), sv.json (Server), lohn.json (Namen).
  heute.json : la sortie de heute-lesen.sql (lecture seule). Sans elle, « heute » = le standard de l'app, et la feuille le dit."""
import argparse, json, os, re, datetime
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.formatting.rule import FormulaRule
from openpyxl.utils import get_column_letter as L

ap = argparse.ArgumentParser(); ap.add_argument('--daten', required=True); ap.add_argument('--heute'); ap.add_argument('--aus', required=True); A = ap.parse_args()
lade = lambda n: json.load(open(os.path.join(A.daten, n + '.json'), encoding='utf8'))
H = json.load(open(A.heute, encoding='utf8')) if A.heute else None
PROFIL = dict(master='Administrator', chefin='Geschäftsführung', teamleiter='Teamleiter', einsatzleiter='Einsatzleitung', statistiker='Statistiker', kraftstoff='Kraftstoff', fuhrpark='Fuhrpark', verwaltung='Verwaltung', lohn='Lohnbuchhaltung', material='Materialwirtschaft', lnb='LN-Management', projektmanager='Projektmanager', unterkunft='Unterkunft', fahrgemeinschaft='Fahrgemeinschaft', qm='Qualitätsmanagement', mitarbeiter='Mitarbeiter', sakra='Sakra', cockpit='alle im Büro')
STUFE = {0: 'aus', 1: 'nur melden', 2: 'vorschlagen', 3: 'nach einem Ja', 4: 'macht es, Widerspruch möglich', 5: 'macht es und passt die Frist an'}
ORT = {'g2': 'Planung', 'g3': 'Besetzung', 'g4': 'Durchführung', 'g5': 'Leistungsnachweis', 'g6': 'Lohn', 'g7': 'Rechnung und Bilanz', 'regler': 'Zwilling und Netz', 'bed.person_regel': 'Nachweise der Personen', 'bed.einweisung': 'Einweisung', 'bed.fahrzeug': 'Fahrzeug', 'bed.fahrt': 'Fahrt', 'bed.unterkunft': 'Unterkunft', 'bed.material': 'Material', 'bed.kraftstoff': 'Kraftstoff', 'bed.system': 'System'}
ARTNAME = dict(soll='Zwilling: Ziele der Stunden', profilziel='Zwilling: Ziele der Profile', frist='Zwilling: Fristen', vertretung='Zwilling: Vertretung', traeger='Zwilling: Wer macht was', selbst='Zwilling: Selbstständigkeit', ablauf='Zwilling: Abläufe', schwelle='Zwilling: Fristen selbst anpassen', netz='Netz: Grenzen')
GFA, GF = 'Geschäftsführung und Administrator', 'Geschäftsführung'
WER = dict(soll=GFA, profilziel=GFA, frist=GFA, vertretung=GFA, traeger=GFA, selbst=GF, ablauf=GF, schwelle=GF, netz='Leitung des Netzes (Geschäftsführung, Administrator)')
AUF = dict(soll='Ziel und Abstand je Profil in der Stundenkette', profilziel='„Erreicht“ oder „Abweichung“ in „Meine Ziele“', vertretung='Wer die Aufgaben sieht, wenn das Profil fehlt', traeger='Wer Aufgaben und Meldungen des Profils bekommt', selbst='Selbstständigkeit aller Aufgaben im Bereich', schwelle='Frist, die der Zwilling selbst setzt')
WORT = {'oder': 'eine Schwelle reicht', 'und': 'beide Schwellen', 'pauschal_tage': 'nach Tagen verteilt', 'pauschal_umsatz': 'nach Umsatz verteilt', 'pauschal_stunden': 'nach Stunden verteilt', 'direkt': 'direkt auf die Baustelle', 'keine': 'keine', 'nur_abgelaufen': 'nur abgelaufene Nachweise sperren', 'auch_fehlend': 'auch fehlende Nachweise sperren', 'tabelle': 'nach Tabelle', 'durchgehend': 'auf der ganzen Strecke', 'punktuell': 'wie auf den unterschriebenen Blättern', 'fern': 'fern', 'true': 'ja', 'false': 'nein', 'glocke': 'Glocke', 'still': 'still', 'digest': 'Sammelmeldung', 'aus': 'aus', 'an': 'an', 'woche': 'je Woche', 'monat': 'je Monat', 'beide': 'Woche und Monat', 'fix': 'fester Betrag', 'prozent': 'in Prozent', 'ignorieren': 'zählt nicht', 'arbeitsstelle': 'nur an der Arbeitsstelle', 'stufe': 'nach Stufe', 'formel': 'nach Formel', 'annaeherung': 'nach Annäherungsstrecke', 'fahrer': 'nur der Fahrer', 'verbrauch': 'nach Verbrauch', 'km_satz': 'je Kilometer', 'teamleiter': 'Teamleiter', 'einsatzleiter': 'Einsatzleitung', 'geschaeftsfuehrung': 'Geschäftsführung'}
def zahl(x):
    s = ('%g' % round(float(x), 4)) if abs(float(x)) < 1e6 else str(x)
    return s.replace('.', ',')
def text(v, e=''):
    if v is None or v == '' or v == []: return 'leer'
    if isinstance(v, bool): return 'ja' if v else 'nein'
    if isinstance(v, (int, float)):
        if e == 'Anteil': return zahl(v * 100) + ' %'
        if e == 'Stufe': return f'Stufe {v}: {STUFE[int(v)]}'
        if e == 'offene Fälle' and v == 1: return '1 offener Fall'
        return (zahl(v) + ' ' + e).strip()
    if isinstance(v, list): return ', '.join(text(x) for x in v) + (' ' + e if e else '')
    if isinstance(v, dict): return ' bis '.join(zahl(v[k]) for k in ('min', 'max') if k in v) or '; '.join(f'{k}: {text(x)}' for k, x in v.items())
    if re.fullmatch(r'-?\d+(\.\d+)?', v): return (v.replace('.', ',') + ' ' + e).strip()
    return WORT.get(v, v) + (' ' + e if e and re.search(r'\d$', v) else '')
SATZ = {
 'uk.kandidatAbKm': 'Ab dieser Entfernung (eine Richtung) prüft die App ein Bett statt täglicher Fahrt.', 'uk.kandidatAbMinuten': 'Ab dieser Fahrzeit (eine Richtung) prüft die App ein Bett.', 'uk.kandidatVerknuepfung': 'Reicht die Entfernung oder die Fahrzeit, oder braucht es beides?', 'uk.mindestTageInFolge': 'So viele Tage hintereinander muss jemand dort arbeiten.', 'uk.empfehlungAbErsparnisProzent': 'Ab dieser Ersparnis empfiehlt die App das Bett.', 'uk.zimmerTeilenErlaubt': 'Dürfen sich mehrere Personen ein Zimmer teilen?', 'uk.maxProNachtEuro': 'Teurere Unterkünfte schlägt die App nicht vor.', 'uk.entscheidungsVorlaufTage': 'So viele Tage vor dem Einsatz soll die Entscheidung stehen.', 'uk.fahrtRegel': 'Wie die Kosten der Fahrt gerechnet werden.', 'uk.kmSatzEuro': 'Kosten je Kilometer im Vergleich Bett oder Fahrt.', 'uk.verbrauchL100': 'Eigener Verbrauch für diesen Vergleich. Leer: Wert der Stammdaten.', 'uk.preisEurL': 'Eigener Preis für diesen Vergleich. Leer: Wert der Stammdaten.', 'uk.weitereFahrtkostenEuro': 'Wird zu jeder Fahrt dazugerechnet.', 'uk.sucheBasisUrl': 'Seite, die beim Suchen einer Unterkunft aufgeht.', 'uk.tankAufmerksamkeitAbEuro': 'Ab diesem Tankgeld in der Woche weist die App hin.', 'uk.tankAufmerksamkeitAbTagen': 'Ab so vielen Tagen mit Tankgeld weist die App hin.', 'uk.tankHochAbEuro': 'Ab diesem Betrag gilt das Tankgeld als hoch.', 'uk.ruheHinweisAbTagenInFolge': 'Ab so vielen Fahrtagen hintereinander weist die App auf Ruhe hin.', 'uk.ruheMitfahrerFaktor': 'Mitfahrer dürfen um diesen Faktor länger fahren, bevor der Hinweis kommt.', 'uk.nieKandidat': 'Diese Personen prüft die App nie von allein.',
 'ukregel.bedarfAbStufe': 'Ab welcher Entfernungsstufe ein Bett nötig ist.', 'ukregel.warnAuslastung': 'Ist ein Haus schwächer belegt, warnt die App.', 'ukregel.vertragWarnTage': 'So früh warnt die App vor dem Ende eines Mietvertrags.',
 'fg.zeitToleranzMin': 'Wer in dieser Spanne beginnt, kann zusammen fahren.', 'fg.umwegMaxKm': 'So viel Umweg ist erlaubt, um jemanden abzuholen.', 'fg.startDistanzMaxKm': 'So weit dürfen die Wohnorte auseinander liegen.', 'fg.dienstZuerst': 'Ein Dienstwagen fährt vor einem Privatauto.', 'fg.verbrauchL100': 'Rechnet die gesparten Liter aus.', 'fg.kraftstoffPreis': 'Rechnet die gesparten Euro aus.', 'fg.privatAutosErlaubt': 'Dürfen Privatautos vorgeschlagen werden?', 'fg.minMitfahrer': 'Darunter schlägt die App keine Gruppe vor.',
 'kr.wegToleranz': 'Aufschlag auf die kürzeste Strecke beim Tankgeld.', 'kr.schwelleProzent': 'Ab dieser Abweichung prüft die App den Verbrauch.',
 'wirtschaft.margeGruen': 'Ab dieser Marge zeigt die Statistik die Baustelle grün.', 'wirtschaft.margeOrange': 'Darunter ist die Baustelle rot, darüber orange.', 'wirtschaft.qualitaetMin': 'Darunter sagt die App: Daten unvollständig.', 'wirtschaft.verwaltungMethode': 'Wie die Kosten der Verwaltung auf die Baustellen verteilt werden.', 'wirtschaft.verwaltungWert': 'Der Prozentsatz oder Betrag dazu.',
 'note.startwert': 'Mit diesem Wert beginnt jede Note.', 'note.puenktlich.bonus': 'Punkte für pünktlichen Beginn.', 'note.puenktlich.toleranzMinuten': 'Bis zu dieser Verspätung gilt jemand als pünktlich.', 'note.puenktlich.leichtMinuten': 'Bis hier ist es leicht zu spät, danach stark.', 'note.puenktlich.leichtDelta': 'Abzug bei leichter Verspätung.', 'note.puenktlich.starkDelta': 'Abzug bei starker Verspätung.', 'note.stufe.gut': 'Ab hier heißt die Note „gut“.', 'note.stufe.mittel': 'Ab hier heißt die Note „mittel“.',
 'projekt.alarm': 'Bleibt weniger vom Budget, kommt der Alarm.', 'projekt.warn': 'Bleibt weniger vom Budget, kommt die Warnung.', 'projekt.mwst': 'Steuersatz in den Rechnungen des Projekts.', 'projekt.ziel': 'So viel Budget soll nach einem Nachtrag wieder frei sein.', 'projekt.toleranzEur': 'Bis hier gilt die Rechnung als passend.', 'projekt.nachfassenTage': 'So lange wartet die App auf die Antwort zum Nachtrag.',
 'standard.nacht': 'Gilt, wenn keine Unterkunft mit Preis erfasst ist.', 'standard.kilometer': 'Gilt in Vergleichen, wenn kein eigener Satz gesetzt ist.', 'standard.fahrzeug': 'Kosten eines Ersatzfahrzeugs in Vergleichen.', 'standard.material': 'Gilt für einen Artikel ohne Preis.', 'standard.mindest': 'Darunter meldet das Lager: nachbestellen.',
 'sd.vorschauHorizontTage': 'So weit sucht die App nach Nachweisen, die vor einer Schicht ablaufen.', 'sd.dokumentRegel': 'Sperrt nur ein abgelaufener oder auch ein fehlender Nachweis?', 'sd.zielStunden': 'Gilt nur für Personen ohne hinterlegte Vertragsstunden.', 'sd.istToleranz': 'Größere Abweichungen prüft die Einsatzleitung.', 'sd.verbrauch': 'Damit rechnet die App das Tankgeld für Autos.', 'sd.verbrauchBus': 'Damit rechnet die App das Tankgeld für Busse.',
 'verwaltung.warnungTage': 'So viele Tage vor dem Ablauf warnt die App. Jeder Dokument-Typ hat eigene Werte.', 'verwaltung.voraussetzung': 'Ohne dieses Dokument darf niemand diese Funktion übernehmen.', 'fin.margeZiel': 'Aufschlag auf die Selbstkosten für den Ziel-Preis je Stunde.',
 'vertrag.toleranz': 'So viel darf jemand über den Vertrag hinaus geplant werden.', 'vertrag.sperre': 'An: darüber braucht es eine Freigabe. Aus: die App warnt nur.', 'vertrag.basis': 'Zählt die Woche, der Monat oder beides?',
 'signal.schwelle': 'So alt muss ein Signal sein, bevor der Zwilling damit beginnt. Je Signal einstellbar.', 'kanal.alle': 'Glocke, Sammelmeldung oder still.', 'kanal.ruhe': 'In dieser Zeit kommt keine Meldung.', 'kanal.wochenende': 'Meldungen warten bis Montag.', 'kanal.digest_stunde': 'Zu dieser Uhrzeit kommt die Sammelmeldung.', 'kanal.je_signal': 'Ein Signal kann einen eigenen Weg haben.', 'netz.frist_mindest': 'Kein Schritt bekommt eine kürzere Frist.', 'V3.zeile.geld': 'Höher geht der Zwilling bei Aufgaben mit Geld nicht.', 'V3.netz.schutz': 'Höher geht der Zwilling bei geschützten Schritten nicht.', 'V3.katalog.schutz': 'Höher lässt sich ein geschützter Schritt nicht einstellen.', 'v2_lesejournal': 'Danach werden alte Einträge gelöscht.', 'autopilot.meldung_gf': 'Bekommt die Geschäftsführung eine Meldung, wenn der Autopilot handelt?', 'tagesbericht.standardzeit': 'Gilt für Personen ohne eigene Bürozeit.', 'ln.eskalation_rolle': 'Dieses Profil bekommt die Meldung.', 'ln.eskalation_ablehnungen': 'Ab hier geht die Meldung raus.'}
def satz(z):
    i = z['id']
    if i in SATZ: return SATZ[i]
    if i.startswith('uk.grund.'): return 'Aus: dieser Grund löst keine Prüfung aus.'
    if i.startswith('kosten.'): return 'So kommen diese Kosten auf die Baustellen: direkt, nach Tagen verteilt oder gar nicht.'
    if i.startswith('note.delta.'): return 'So viele Punkte kostet dieser Vorfall.'
    if i.startswith('note.aktiv.'): return 'Aus: dieser Punkt ändert die Note nicht.'
    if i.startswith('doku.'): return 'Ab diesem Wert steht der Fall im Buch der Abteilung als auffällig.'
    if i.startswith('ablaufziel.'): return 'Dieser Anteil der Schritte soll in der Frist fertig sein.'
    if i.startswith('plan.bedarf.'): return 'Rechnet die Materialliste zum Sicherungsplan.'
    if i.startswith('plan.'): return 'Regel für die Berechnung des Sicherungsplans. Grenzen und Quelle stehen am Bildschirm.'
    if i.endswith('.tage'): return 'An diesen Tagen vor dem Ablauf warnt die App.'
    if i.endswith('.prio'): return 'Wie dringend die Glocke die Warnung zeigt.'
    return z.get('satz') or ''

Z = []
NEU = lambda z, e='': f"Probe: auf „{text(z.get('neu') if not isinstance(z.get('neu'), list) or z['id'].startswith('verteilung') else z['neu'][0], e)}“ gestellt. Ergebnis geändert, danach zurück wie vorher."
def dazu(bereich, name, heute, herkunft, bed, wer, auf, stand, nachweis, kennung): Z.append([bereich, name, heute, herkunft, bed, wer, auf, stand, nachweis, kennung])
OK, FEST, WARTET, RUHT = 'wirkt', 'fest', 'wartet auf Einschalten', 'zurzeit ohne Wirkung'
# Was eine Reparatur braucht, deren Schalter noch aus ist; und was nur ohne Autopilot wirkt. Nach dem Einschalten hier streichen.
def stand(i): return WARTET if i.startswith('soll.profil.') or i in ('plan.fristMinBisDreiVersicherteS', 'plan.vMaxAbsperrpostenKmh') else RUHT if i == 'V3.zeile.geld' else OK
# Hier ist belegt, dass Server oder Rechnung genau diesen Wert lesen; der ganze Ablauf dahinter lief nicht mit.
NURLESER = re.compile(r'^netz\.max_|^frist\.(relance|vorwarnung)\.(aufgabe_eskalation|bestaetigung|netz:)|laeuft_ab#|^kanal\.digest_stunde|^sd\.verbrauch|^vertrag\.sperre|^ln\.eskalation_ablehnungen|^fin\.margeZiel')
LESER = 'Probe: Wert geändert und zurück. Geprüft ist, dass die App genau diesen Wert liest.'

# ---- die Werte der echten Datenbank, wenn die Ausfuhr da ist ----
def h(*pfad):
    x = H
    for p in pfad:
        if not isinstance(x, dict) or x.get(p) is None: return None
        x = x[p]
    return x
SK = {'uk': 'state:unterkunft_entscheidung_regeln', 'ukregel': 'state:unterkunft_regeln', 'fg': 'state:fahrgemeinschaft_regeln', 'wirtschaft': 'state:statistik_wirtschaftregeln', 'sd': 'app:stammdaten'}
def echt(i):
    """(Wert, gefunden) aus heute.json für eine Einstellung außerhalb des Zwilling-Katalogs."""
    a, _, r = i.partition('.'); v = None
    if a in SK: v = h('state', SK[a], *((['auswahlGruende', r[6:]]) if r.startswith('grund.') else [r]))
    elif a == 'kr': v = h('state', 'state:fuelreq', 'verbrauchRegeln', 'wegToleranzProzent' if r == 'wegToleranz' else r)
    elif a == 'kosten': v = h('state', 'state:statistik', 'einstellungen', 'kostenmodell', r)
    elif i.startswith('plan.bedarf.'): v = h('state', 'state:projektierung_regelwerk', 'werte', 'bedarf', *r[7:].split('.'))
    elif a == 'plan': v = h('state', 'state:projektierung_regelwerk', 'werte', r)
    elif a == 'doku': v = h('state', 'state:dokumentation_regeln', 'schwellen', r)
    elif i == 'fin.margeZiel': v = h('state', 'state:finanzen', 'margeZiel')
    elif a == 'vertrag': v = h('vertrag', r)
    elif a == 'ablaufziel': v = h('ablaufziel', r)
    elif a == 'V3': v = h('schutz', i)
    elif i == 'netz.frist_mindest': v = h('cfg', 'netz_frist_mindest', 'tage')
    elif i == 'v2_lesejournal': v = h('cfg', 'v2_lesejournal', 'monate')
    elif i == 'autopilot.meldung_gf': v = h('cfg', 'autopilot_terrain_1214:meldung_gf', 'an')
    elif a == 'ln': v = h('cfg', 'ln_' + r)
    elif a == 'signal' and r != 'schwelle': s = h('signal', r.rsplit('.', 1)[0]); v = s and s[0 if r.endswith('tage') else 1]
    elif a == 'kanal' and r in ('alle', 'wochenende', 'digest_stunde'): v = h('kanal', {'alle': 'kanal'}.get(r, r))
    return v
# Die 36, die heute-lesen.sql bis zum 23.12. nicht las. Eine ältere Ausfuhr hat diese Teile nicht: dann steht weiter „nicht ausgelesen“ da.
NOTE = {'delta': 'deltas', 'puenktlich': 'puenktlichkeit', 'stufe': 'stufen', 'aktiv': 'aktiv'}
def verteilt(l, std, e, wort, rest=''):
    """[[Wert oder null, Anzahl]] → (Text, abweichend). Ein Wert für alle steht allein da, sonst jeder mit seiner Anzahl."""
    je = {}
    for w, n in l or []: t = text(std if w is None else w, e); je[t] = je.get(t, 0) + n
    if not je: return text(std, e), False
    t = '; '.join(f'{t} ({n} {wort[0] if n == 1 else wort[1]})' for t, n in sorted(je.items(), key=lambda x: -x[1])) if len(je) > 1 or rest else next(iter(je))
    return t + rest, set(je) != {text(std, e)}
def neu36(i, std, e):
    """(Text, gesetzt) oder None = in dieser Ausfuhr nicht gelesen."""
    a, _, r = i.partition('.')
    if a == 'note':
        if 'state' not in H or 'signal_schwelle' not in H: return None
        v = h('state', 'state:notation', 'regeln', *([NOTE[r.split('.')[0]], r.split('.')[1]] if '.' in r else [r]))
        return (text(std, e), False) if v is None else (text(v, e), text(v, e) != text(std, e))
    if a == 'projekt': return verteilt(h('projekt', r), std, e, ('Projekt', 'Projekte')) if 'projekt' in H else None
    if a == 'verwaltung' and 'dokumenttyp' in H:
        l = h('dokumenttyp', 'voraussetzungFuerFunktionen' if r == 'voraussetzung' else r)
        if r == 'voraussetzung':
            n = sum(x[1] for x in l or [] if x[0]); return (f"{n} {'Dokument-Typ ist' if n == 1 else 'Dokument-Typen sind'} Voraussetzung" if n else 'kein Dokument-Typ ist Voraussetzung', n > 0)
        return verteilt(l, std, e, ('Dokument-Typ', 'Dokument-Typen'))
    if a == 'standard':
        if h('standard') is None: return None
        v = h('standard', r); return (text(std, e), False) if v is None else (text(v, e), True)
    if a == 'tagesbericht' and 'tagesbericht' in H:
        v = h('tagesbericht', r); return (f"{v['von']} bis {v['bis']} Uhr", (v['von'], v['bis']) != ('09:00', '17:30')) if v else ('leer', False)   # 09:00 bis 17:30 : der Startwert der Migration
    if i == 'signal.schwelle' and 'signal_schwelle' in H: return verteilt(H['signal_schwelle'], std, e, ('Signal', 'Signale'), '; sonst sofort') if H['signal_schwelle'] else (text(std, e), False)
    if i == 'kanal.je_signal' and 'signal_kanal' in H: return verteilt(H['signal_kanal'], std, e, ('Signal', 'Signale'), '; sonst wie alle') if H['signal_kanal'] else (text(std, e), False)
    if i == 'kanal.ruhe' and 'signal_kanal' in H:
        k = h('kanal') or {}; return (f"{k['ruhe_von']} bis {k['ruhe_bis']} Uhr", True) if k.get('ruhe') == 'fenster' else (text(std, ''), False)
    return None
DIE36 = re.compile(r'^(note|projekt|standard|verwaltung|tagesbericht)\.|^signal\.schwelle|^kanal\.(je_signal|ruhe)')

# ---- ① der Zwilling ----
for z in lade('zw'):
    a, t, her = z['art'], z['heute'].get('text') or '', (z['heute'].get('herkunft') or {}).get('text', '')
    if a == 'traeger': t = 'alle Konten mit diesem Hauptprofil'
    if a in ('soll', 'profilziel', 'frist'): her = 'Standard der App'
    if her == 'Von der Leitung festgelegt': her = 'Standard der App'   # in der Testbasis hat niemand gewählt: Startwert der Migration
    i = z['id']
    if H:
        v = None
        if a == 'soll': k = i[5:].replace('.', ':', 1); w = h('soll', k); v = w and ((zahl(w[0] * 100) + ' %') if w[1] == 'anteil' else f"höchstens {zahl(w[0])} {'Stunden' if w[1] == 'stunden' else 'Fälle'}")
        elif a == 'profilziel': w = h('profilziel', i[12:]); v = None if w is None else f'{w} offene Fälle'
        elif a == 'frist': w = h('frist', i[6:]); v = w and f"{zahl(w[0])} {dict(werktage='Werktage', tage='Tage', stunden='Stunden')[w[1]]}"
        elif a == 'vertretung': w = h('vertretung', i[11:]); v = w and ('niemand' if w == 'keine' else PROFIL.get(w, w))
        elif a == 'traeger': w = h('traeger', i[8:]); v = w and (f'{w} Konten' if w != 1 else '1 Konto')
        elif a == 'selbst': w = h('selbst', 'global' if i == 'selbst.global' else i[15:]); v = w and STUFE[w]
        elif a == 'netz': w = h('netz', i[5:]); v = None if w is None else f"{w} {z['einheit']}"
        elif a == 'ablauf': w = h('ablauf', i[7:]); v = w and STUFE.get(w[0]); her = 'gesetzt' if w and w[1] else 'wie im Bereich'
        elif a == 'schwelle': w = h('schwelle', i[9:]); v = w and f'{zahl(w[0])} bis {zahl(w[1])} {w[2].capitalize()}'
        if v is not None:
            t = v
            if a != 'ablauf': her = 'gesetzt'
    auf = AUF.get(a) or ', '.join(dict.fromkeys(ORT.get(x, '') for x in z.get('wirktAuf') or [] if ORT.get(x))) or z.get('was') or ''
    if a == 'ablauf': auf = 'Was der Zwilling in diesem Ablauf allein macht'
    if a == 'frist' and z.get('was'): auf = z['was']
    if a == 'netz': auf = z.get('was') or 'Zwilling und Netz'
    if z['beweis'] == 'fest':
        s = str((z.get('fest') or {}).get('satz') or 'fest'); lohn = 'ohn' in s
        dazu(ARTNAME[a], z['name'], t, 'fest', z['satz'], 'nur im Lohnbereich' if lohn else 'niemand', 'Lohn' if lohn else auf, FEST, 'Fest eingestellt: ' + s, i)
    else:
        assert z['beweis'] == 'gemessen', (i, z['beweis'], z.get('grund'))
        neu = STUFE.get(z['neu'], z['neu']) if z['form'] == 'stufe' else PROFIL.get(z['neu'], z['neu']) if a == 'vertretung' else 'eine andere Person' if a == 'traeger' else z['neu']
        dazu(ARTNAME[a], z['name'], t, her, z['satz'], WER[a], auf, stand(i), LESER if NURLESER.search(i) else NEU({**z, 'neu': neu}, z.get('einheit') or ''), i)
# ---- ② Regeln, Speicher, Server ----
MAT = {'warngeber_optisch': 'optischer Warngeber', 'warngeber_halterung': 'Halterung', 'stromversorgung': 'Stromversorgung'}
for z in lade('rg') + lade('sp') + lade('sv'):
    assert z['beweis'] == 'gemessen', (z['id'], z['beweis'])
    i, e, name = z['id'], z.get('einheit') or '', z['name']
    for k, w in MAT.items(): name = name.replace(k, w)
    if i == 'uk.kandidatAbKm': name = 'Bett prüfen ab Entfernung (eine Richtung)'
    if i == 'uk.kandidatAbMinuten': name = 'Bett prüfen ab Fahrzeit (eine Richtung)'
    std = z.get('std'); t, her = text(std, e), 'Standard der App' if std not in (None, '', []) else 'kein Standard'
    if H and DIE36.search(i):
        v = neu36(i, std, e)
        if v is None: her = 'Standard der App (heutiger Wert nicht ausgelesen)'
        else: t, her = v[0], 'gesetzt' if v[1] else 'Standard der App'
    elif H:
        v = echt(i)
        if v is not None:
            t = f'{v} Personen' if i == 'uk.nieKandidat' else text(v, e)
            her = 'gesetzt' if t != text(std, e) else 'Standard der App'
    wer = z['wer'].replace('Leitung und ', 'Geschäftsführung, Administrator und ') if z['wer'].startswith('Leitung und') else GFA if z['wer'] == 'Leitung' else z['wer']
    if z.get('lohn'): wer = 'nur im Lohnbereich'
    n = 'Probe: 0 und 100.000 verglichen. Ergebnis geändert, danach zurück wie vorher.' if i.startswith('doku.') else NEU(z, e)
    if NURLESER.search(i): n = LESER
    dazu(z['sp'], name, t, her, satz(z), wer, z['auf'] or 'Vergleiche und Schätzungen, wenn ein eigener Wert fehlt', stand(i), n, i)
# ---- ③ die 1 535 Aufgaben: wer sie bekommt, wie viel allein ----
for z in sorted(lade('zz'), key=lambda x: (x['art'] != 'verteilung', x['katalog']['eintrag'].lower())):
    k, a = z['katalog'], z['art']; lohn = z['beweis'] == 'abgelehnt' or k['modul'] == 'lohn' or k['domaene'] == 'lohn'
    if a == 'verteilung':
        p, her = z['heute'].split(','), 'Standard der App'
        if H and h('verteilung', k['id']): p, r = h('verteilung', k['id']); her = 'gesetzt' if r in ('inhaberin', 'administrator') else 'Standard der App'
        nm = lambda l: ', '.join(PROFIL.get(x, x) for x in l) or 'niemand'
        dazu('Aufgaben: wer bekommt sie', f"Wer bekommt „{k['eintrag']}“?", nm(p), her, 'Diese Profile sehen die Aufgabe und können sie erledigen.', 'nur im Lohnbereich' if lohn else GF if k.get('herkunft') == 'inhaberin' else GFA, 'Aufgaben und Meldungen dieser Profile', OK, f"Probe: auf „{nm(z['neu'].split(','))}“ gestellt. Empfänger geändert, danach zurück wie vorher.", 'verteilung.' + k['id'])
    else:
        w, her = int(z['heute']), 'Standard der App'
        if H and h('autonomie', k['id']): w, r = h('autonomie', k['id']); her = 'gesetzt' if r else 'wie im Bereich'
        n = f"„{k['eintrag']}“: wie viel allein?"; b = 'Wie weit geht der Zwilling bei dieser einen Aufgabe ohne Menschen?'
        if z['beweis'] == 'abgelehnt': dazu('Aufgaben: wie viel allein', n, STUFE[w], 'fest', b, 'niemand', 'Lohn', FEST, 'Fest eingestellt: Lohn macht immer ein Mensch.', 'autonomie.' + k['id'])
        else:
            assert z['beweis'] == 'gemessen'
            dazu('Aufgaben: wie viel allein', n, STUFE[w], her, b, GF, 'Was der Zwilling bei dieser Aufgabe allein darf', OK, f"Probe: auf „{STUFE[int(z['neu'])]}“ gestellt. Erlaubte Schritte geändert, danach zurück wie vorher.", 'autonomie.' + k['id'])
# ---- ④ Lohn: nur die Namen ----
for z in lade('lohn'): dazu('Lohn', 'Lohnberechnung: Fassung beim Bauen der App' if z['name'].startswith('VITE_') else z['name'], 'steht im Lohnbereich', 'nicht ausgelesen', z.get('satz') or 'Einstellung des Lohns.', 'nur im Lohnbereich', 'Lohn', 'nicht geprüft', 'Lohn ist hier nicht geprüft: nur aufgezählt.', 'lohn.' + z['id'])
assert len({z[9] for z in Z}) == len(Z), 'doppelte Kennung'

# ================= das Buch =================
DUNKEL, GOLD, HELL, GRUEN, GRAU = '1F2A37', 'C8A24B', 'F6F3EA', 'E4F1E7', 'EDEFF2'
F = lambda **k: Font(name='Arial', size=k.pop('size', 10), **k); FUELL = lambda c: PatternFill('solid', fgColor=c); linie = Side(style='thin', color='D9DCE1')
wb = Workbook(); u = wb.active; u.title = 'Übersicht'; e = wb.create_sheet('Alle Einstellungen'); g = wb.create_sheet('Repariert'); x = wb.create_sheet('Erklärung')
KOPF = ['Nr.', 'Bereich', 'Einstellung', 'Heute' if H else 'Heute (Standard der App)', 'Woher der Wert kommt', 'Bedeutung', 'Wer darf ändern', 'Wirkt auf', 'Stand', 'Nachweis', 'Kennung']
BREIT = [7, 30, 52, 28, 22, 52, 32, 38, 13, 58, 30]
n0, n1 = 5, 4 + len(Z)
e['A1'] = 'Alle Einstellungen von JOSAN'; e['A1'].font = F(size=16, bold=True, color=DUNKEL)
e['A2'] = f'=COUNTA(C{n0}:C{n1})&" Einstellungen. Filter in der Kopfzeile: nach Bereich, nach Wert oder nach Person, die ändern darf."'; e['A2'].font = F(color='5B6472')
for c, (t, b) in enumerate(zip(KOPF, BREIT), 1):
    z = e.cell(4, c, t); z.font = F(bold=True, color='FFFFFF'); z.fill = FUELL(DUNKEL); z.alignment = Alignment(vertical='center', wrap_text=True); e.column_dimensions[L(c)].width = b
e.row_dimensions[4].height = 30
oben = Alignment(vertical='top', wrap_text=True); norm, fett, blass, rand = F(), F(bold=True), F(color='5B6472'), Border(bottom=linie)
for r, z in enumerate(Z, n0):
    for c, v in enumerate([r - 4] + z, 1):
        y = e.cell(r, c, v); y.font = fett if c in (3, 4) else blass if c in (1, 5, 10, 11) else norm; y.alignment = oben; y.border = rand
e.freeze_panes = 'D5'; e.auto_filter.ref = f'A4:{L(len(KOPF))}{n1}'; e.column_dimensions['K'].hidden = True
B = f'$A${n0}:$K${n1}'
e.conditional_formatting.add(f'I{n0}:I{n1}', FormulaRule(formula=[f'$I{n0}="wirkt"'], fill=FUELL(GRUEN)))
e.conditional_formatting.add(f'I{n0}:I{n1}', FormulaRule(formula=[f'$I{n0}<>"wirkt"'], fill=FUELL(GRAU)))
e.sheet_view.showGridLines = False; e.page_setup.orientation = 'landscape'; e.page_setup.fitToWidth = 1; e.page_setup.fitToHeight = 0; e.sheet_properties.pageSetUpPr.fitToPage = True; e.print_title_rows = '4:4'

S = "'Alle Einstellungen'!"; sp = lambda c: f"{S}${c}${n0}:${c}${n1}"
u.sheet_view.showGridLines = False
for c, b in zip('ABCDEFGH', (3, 44, 12, 12, 12, 12, 12, 12)): u.column_dimensions[c].width = b
u['B2'] = 'JOSAN: alle Einstellungen'; u['B2'].font = F(size=20, bold=True, color=DUNKEL)
u['B3'] = f"Stand {H['am'] if H else datetime.date.today().strftime('%d.%m.%y')}"; u['B3'].font = F(color='5B6472')
u['B5'] = f'=COUNTA({sp("C")})'; u['B5'].font = F(size=36, bold=True, color=GOLD); u['B5'].number_format = '#,##0'; u['B5'].alignment = Alignment(horizontal='left'); u.row_dimensions[5].height = 48
u['B6'] = 'Einstellungen insgesamt'; u['B6'].font = F(size=12, bold=True)
for r, (t, f) in enumerate([('davon wirken', f'=COUNTIF({sp("I")},"wirkt")'), ('davon repariert, warten auf das Einschalten', f'=COUNTIF({sp("I")},"{WARTET}")'), ('davon zurzeit ohne Wirkung (gewollt)', f'=COUNTIF({sp("I")},"{RUHT}")'), ('davon fest (niemand oder nur Lohn)', f'=COUNTIF({sp("I")},"fest")'), ('davon Lohn, nur aufgezählt', f'=COUNTIF({sp("I")},"nicht geprüft")'), ('Kontrolle: Summe', '=SUM(C7:C11)')], 7):
    u.cell(r, 2, t).font = norm; y = u.cell(r, 3, f); y.font = fett; y.number_format = '#,##0'
u['B14'] = 'So wurde geprüft'; u['B14'].font = F(bold=True, size=12)
u['B15'] = 'Jede Einstellung wurde in einer Testbasis auf einen anderen Wert gestellt, das Ergebnis gemessen und der alte Wert zurückgesetzt. Die Schalter des Zwillings waren dabei an. In der echten Datenbank wurde nichts geändert.'
u['B16'] = 'Die Spalte „Heute“ zeigt die Werte der echten Datenbank. Wo die Spalte „Woher der Wert kommt“ sagt „nicht ausgelesen“, steht der Standard der App.' if H else 'Achtung: Die Spalte „Heute“ zeigt noch den Standard der App, nicht die Werte der echten Datenbank. Diese kommen mit der nächsten Ausgabe.'
for a in ('B15', 'B16'): u.merge_cells(f'{a}:G{a[1:]}'); u[a].alignment = oben; u[a].font = F(bold=(a == 'B16' and not H), color='9A3412' if a == 'B16' and not H else '000000'); u.row_dimensions[int(a[1:])].height = 32
for c, t in enumerate(['Bereich', 'Anzahl', 'wirkt', 'wartet', 'fest', 'Lohn', 'gesetzt'], 2):
    y = u.cell(18, c, t); y.font = F(bold=True, color='FFFFFF'); y.fill = FUELL(DUNKEL); y.alignment = Alignment(horizontal='left' if c == 2 else 'right')
ber = list(dict.fromkeys(z[0] for z in Z)); r = 19
for b in ber:
    u.cell(r, 2, b).font = norm
    for c, f in zip(range(3, 9), [f'=COUNTIF({sp("B")},$B{r})'] + [f'=COUNTIFS({sp("B")},$B{r},{sp("I")},"{w}")' for w in (OK, WARTET, FEST, 'nicht geprüft')] + [f'=COUNTIFS({sp("B")},$B{r},{sp("E")},"gesetzt")']): y = u.cell(r, c, f); y.font = norm; y.number_format = '#,##0;-#,##0;"–"'
    for c in range(2, 9): u.cell(r, c).border = rand
    r += 1
u.cell(r, 2, 'Summe').font = fett
for c in range(3, 9): y = u.cell(r, c, f'=SUM({L(c)}19:{L(c)}{r-1})'); y.font = fett; y.number_format = '#,##0;-#,##0;"–"'
for c in range(2, 9): u.cell(r, c).fill = FUELL(HELL)
if not H: u.column_dimensions['H'].hidden = True
for ws in (u, g, x): ws.page_setup.orientation = 'portrait' if ws is u else 'landscape'; ws.page_setup.fitToWidth = 1; ws.page_setup.fitToHeight = 1 if ws is u else 0; ws.sheet_properties.pageSetUpPr.fitToPage = True

def liste(ws, titel, unter, kopf, breit, zeilen):
    ws.sheet_view.showGridLines = False; ws['A1'] = titel; ws['A1'].font = F(size=16, bold=True, color=DUNKEL); ws['A2'] = unter; ws['A2'].font = F(color='5B6472')
    for c, (t, b) in enumerate(zip(kopf, breit), 1): y = ws.cell(4, c, t); y.font = F(bold=True, color='FFFFFF'); y.fill = FUELL(DUNKEL); ws.column_dimensions[L(c)].width = b
    for r, z in enumerate(zeilen, 5):
        for c, v in enumerate(z, 1): y = ws.cell(r, c, v); y.font = fett if c == 1 else norm; y.alignment = oben; y.border = rand
    ws.freeze_panes = 'A5'
AUS = 'Fertig, wartet auf das Einschalten'
liste(g, 'Was beim Prüfen gefunden wurde', 'Diese Einstellungen hatten keine oder keine volle Wirkung. Die Reparatur ist fertig und wartet auf das Einschalten.', ['Einstellung', 'Vorher', 'Jetzt', 'Stand'], [46, 52, 60, 46], [
  ['Ziele der Profile (46 Ziele)', 'Der Wert wurde nur angezeigt. Schon ein Fall galt als Abweichung.', 'Bis zum eingestellten Wert gilt das Ziel als erreicht.', AUS],
  ['Ziel für Kraftstoff und für System', 'Das Feld änderte nichts: beide blockieren keine Stunden.', 'Kein Feld mehr, ein Satz erklärt es.', AUS],
  ['Kleinste Sicherheitsfrist bei bis zu drei Versicherten', 'Die Berechnung las den Wert nicht.', 'Die längere der beiden Fristen gilt.', AUS],
  ['Höchste Geschwindigkeit für Absperrposten', 'Der Plan der Absperrposten las den Wert nicht.', 'Beide Berechnungen lesen ihn.', AUS],
  ['Warngeber je Richtung, mindestens', 'Der Wert änderte nichts.', 'Kein Feld mehr, ein Satz erklärt es.', AUS],
  ['„Rückgängig“ bei der Selbstständigkeit', 'Der Ablauf folgte danach nicht mehr seinem Bereich.', 'Er folgt wieder dem Bereich, wie vorher.', AUS],
  ['Obergrenze der Selbstständigkeit: Aufgaben mit Geld', 'Wirkt nur, solange der Autopilot aus ist.', 'So gewollt seit dem 14.12.26. Nur zur Kenntnis.', 'keine Änderung']])
liste(x, 'Erklärung', 'Kurz und in einfachen Worten.', ['Wort', 'Bedeutung'], [34, 110], [
  ['wirkt', 'Geprüft: Wird der Wert geändert, ändert sich das Ergebnis. Danach stand alles wieder wie vorher.'], ['wartet auf Einschalten', 'Die Einstellung wirkte nicht oder nur zum Teil. Die Reparatur ist geprüft, ihr Schalter ist noch aus.'], ['zurzeit ohne Wirkung', 'Wirkt nur, solange der Autopilot aus ist.'], ['fest', 'Der Wert ist zu sehen, lässt sich aber hier nicht ändern.'], ['nicht geprüft', 'Einstellungen des Lohns. Sie sind nur aufgezählt.'],
  ['gesetzt', 'Eine Person hat den Wert gewählt.'], ['Standard der App', 'Niemand hat etwas gewählt. Die App arbeitet mit ihrem Ausgangswert.'], ['wie im Bereich', 'Der Wert folgt dem ganzen Bereich.'], *[[STUFE[i], w] for i, w in {1: 'Der Zwilling meldet den Fall. Ein Mensch macht alles.', 2: 'Der Zwilling schlägt vor. Ein Mensch macht es.', 3: 'Der Zwilling macht es, sobald jemand Ja sagt.', 4: 'Der Zwilling macht es. Man kann widersprechen.'}.items()],
  ['Nicht in dieser Liste', 'Die Rechte (wer sieht und schreibt was) und die Schalter der Technik. Sie sind keine Werte des Betriebs und stehen auf eigenen Seiten.'],
  ['Je Dokument-Typ, je Projekt', 'Manche Einstellungen gibt es mehrfach, zum Beispiel die Warnung vor Ablauf für jeden Dokument-Typ. Sie stehen hier einmal.'],
  ['Spalte „Kennung“', 'Sie ist ausgeblendet. Die App erkennt damit jede Zeile wieder. Bitte nicht ändern.']])
wb.save(A.aus); print(len(Z), 'Einstellungen', {k: sum(z[7] == k for z in Z) for k in (OK, WARTET, RUHT, FEST, 'nicht geprüft')}, A.aus)
