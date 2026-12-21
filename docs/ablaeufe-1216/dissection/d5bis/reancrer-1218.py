# B 18.12.2026 — D5bis : Nachlesen der seit der Lektüre geänderten Dateien. Für jede Datei: git diff von ihrer gelesenen
# Fassung (BASE) bis HEAD, Zeilenverweise "datei:zeile" in lot-*.befunde.json / lot-*.registre.json / korrekturen.json /
# verkettung.json werden nachgeführt, die Tranchen des Registers auf die neue Länge gestreckt, und jede Tranche, die einen
# geänderten Bereich enthält, bekommt den Befund des Nachlesens. Danach: node d5bis/zusammenfuehren.mjs.
# Usage (Wurzel des Repos) : python3 -I docs/ablaeufe-1216/dissection/d5bis/reancrer-1218.py
import json, re, subprocess, glob, os
H = "docs/ablaeufe-1216/dissection/d5bis"
N = "Nachgelesen 18.12 (Diff seit {b}): "
BASES = {
 "src/lib/autopilot/autopilot.js": ("dec072f24d", "VERNETZUNG V2 — autopilotStufe liest bei vernetzung:leser_1217 AN den einen Leser (domaeneStufe); autopilotKarteGekommen/autopilotNachReglung lesen die Stufen neu (nur Browser). Nur Lesen, kein Schreiben."),
 "src/lib/zwilling/ablaufNetz.js": ("209384d560", "ADAPT-JUMEAU-2 Lot 4 — netzBauen über die Tür des Katalogs (jumeauAn, jumeauNetzErgaenzen; AUS = Kern unverändert); netzPruefen kennt Profil-Träger (istProfilTraeger). Rein, kein Schreiben."),
 "src/lib/zwilling/katalog.js": ("4ae5a5d348", "VERNETZUNG V2 — niveauMax liest bei Schlüssel AN katalogNiveauMax (der eine Leser). Rein."),
 "src/lib/zwilling/reglerSimulation.js": ("48482a6821", "ADAPT-JUMEAU-2 Lot 5 — nrGrenze: die Relais-Grenze kommt aus verlauf.nr_max statt fest 8. Rein, kein Schreiben."),
 "src/modules/planspiel1215/gesten/index.js": ("0674587441", "REPRISE 16.12 — neue Geste autonomie (zwilling_autonomie_setzen über reglerPorten().autonomieSetzen, bestehende Tür, nur Geschäftsführung); zuordnen kennt autonomie.*, soll.bestaetigen/zurueck/alle (planspiel:soll_gesten_1217), autopilot.stufe.* (Geste selbst) und netz.signal.* (Geste netz) — nur wenn der Host die Zeilen hinzufügt (Schlüssel AN)."),
 "src/modules/planspiel1215/gesten/soll.js": ("aebd8d82f0", "PLANSPIEL A2 (planspiel:soll_gesten_1217) — abgeleitetJeBahnhof/alleListe (rein, Regel des Leitstands); alleProbe schreibt nichts; alleJa ruft je Bahnhof denselben Setter leitstandPorten().sollSetzen (RPC zwilling_leitstand_soll_setzen), Halt beim ersten Nein; nie Bahnhof 1 und 6. D5: Geste zwillingRegler.leitstand_soll_setzen."),
 "src/modules/planspiel1215/host/PlanspielTor.jsx": ("f1677c774b", "PUPITRE 1217 — altLaden (altWeg1217.gen.json, nur planspiel:pupitre_1217 AN) filtert alte Modelle v1; Steuerpult (pupitre/Pupitre.jsx) nur bei Schlüssel AN per import(); HOTFIX 16.12 Nacht-CSS und .seg2-Reiter; V2StadtTor. Kein Schreiben hier."),
 "src/modules/planspiel1215/host/appDaten.jsx": ("92a029a9c9", "Lesen: autopilot_stufen_lesen (nur planspiel:autopilot_netz_1217 AN, nur Leitung), projekteDerWoche, Neulesen der Dossiers alle 60 s (dieselbe Lektüre, nur sichtbar); einstellenZusatz/sollZusatz/autopilotZusatz fügen Zeilen an (nur bei Schlüssel AN). Kein Schreiben: das Ja geht durch die bestehenden Gesten."),
 "src/modules/planspiel1215/host/einstellen/Einstellen.jsx": ("aebd8d82f0", "PLANSPIEL A3 — eine Zeile netz.signal.<regel> wählt ihre Stufe hier (netzWahl), sonst Entwurf des Hosts. Das Ja bleibt die Geste netz (simulieren → übernehmen)."),
 "src/modules/planspiel1215/host/einstellen/steuerung.js": ("aebd8d82f0", "eingabeAus kennt soll.bestaetigen/zurueck/alle (A2), autopilot.stufe.*/netz.signal.* (A3, a3Eingabe) und autonomie.<id>; zuruecknehmenEingabe für alle/autonomie; jaOptionen liest autonomie. Schreiben nur über die bestehenden Gesten (f.g.ja)."),
 "src/modules/planspiel1215/host/gestenBruecke.js": ("c4d845953b", "Rein: autonomieEinstellung/autonomieWert/einstellenZusatz (Stufe einer Katalogzeile, Lohn grau, Stufe 5 und über der Grenze gesperrt); sollQuellen/sollGestenWert/sollZusatz (A2, Bahnhof 2-5 und 7); a3Eingabe/a3Wert/autopilotZusatz/netzZusatz (A3: Autopilot = Selbstständigkeit des Bereichs über Geste selbst, Netz-Stufe 0-3 über Geste netz, Grenze vom Server, Lohn nie). Das einzige Schreiben bleibt f.g.ja (Zeile der Brücke), jaLesen wählt die Lektüre."),
 "src/modules/planspiel1215/host/neuMalen.js": ("92a029a9c9", "HOTFIX/FIDÉLITÉ 16.12 — die Karte wird nach den Lektüren neu gezeichnet; Dossiers und beobachtete Fakten werden angezeigt. Nur Anzeige."),
 "src/modules/planspiel1215/host/quellen.js": ("8cba4a8774", "Neuer Leser autonomie: reglerPorten().autonomieLesen() nur für die Leitung; rechteAus.autonomieDarf aus darf_autonomie. Nur Lesen."),
 "src/modules/planspiel1215/host/quellenLeser.js": ("42da15917a", "KORREKTUR 16.12 — ketteAus über das Modell des Leitstands (leitstandRechnen, zeitraumHotfix; unter hotfix:eine_quelle_1216 wocheQuelle), Cache je Lektüre; projekteDerWoche (echte Projekte, höchstens 3); verantwortung.js und Träger-Lektüre entfernt; signalPlanFuer (katalogTor). Nur Lesen und Rechnen."),
 "src/modules/planspiel1215/host/schalter.js": ("0da70f4e0c", "PUPITRE 1217 — vier Schlüssel (pupitre, pupitre_regeln, pupitre_motor, pupitre_stopp), je ein reiner Leser der Karte. Kein Schreiben."),
 "src/modules/planspiel1215/lesen/ablaeufe.js": ("42da15917a", "Katalog aus dem Code: JEDES (« Jedes Profil, für sich »), geste/schirm/auch je Schritt; verantwortung-Zweig entfernt. Rein."),
 "src/modules/planspiel1215/lesen/fiche.js": ("027b848095", "KORREKTUR 16.12 — Ist des Bahnhofs wie im Leitstand (istQuelle, sonst ist/wirksam). Rein."),
 "src/modules/planspiel1215/lesen/geschichten.js": ("0da70f4e0c", "KORREKTUR 16.12 — kat (Nummer im Katalog) neben nr (Platz am Schirm); Drähte und Ereignisse werden über schrittKat gepaart. Rein."),
 "src/modules/planspiel1215/lesen/laeuft.js": ("ab4d0a1fda", "FIDÉLITÉ 16.12 — Uhrzeit des letzten erledigten Schritts aus der gelesenen Aufgabe (zeitVon), sonst null. Rein."),
 "src/modules/planspiel1215/lesen/regelkreis.js": ("aebd8d82f0", "KORREKTUR 16.12 — Σ, Engpass und Ist je Glied aus leitstandRechnen (Regel unter_soll/verlust, KW, offen, geschätzt); Selbstständigkeit mit dem Satz des Regler-Schirms. Rein."),
 "src/modules/zwillingMa/kette.js": ("c9c75eb8f1", "C8 K8b (hotfix:alt_weg_1217) — bruecheFinden nimmt bei AN den Ablauf des aktuellen Katalogs (maAblaufZu); ohne Ablauf: Bruch « ablauf-fehlt ». Rein."),
 "src/modules/zwillingRegler/components/VerteilungRegler.jsx": ("68ca6ae63c", "FIX-PROFILS Lot 3 (fix:traeger_profil_1217) — Kontenliste über traegerKonten, Lohn-Hinweis statt Wahl (traegerWahlGesperrt). Das Schreiben bleibt traegerSetzen (bestehende Geste)."),
 "src/modules/zwillingRegler/eineSeite/EineSeite.jsx": ("5fc44831bd", "FIX-PROFILS Lot 3 — Träger-Wahl gesperrt für Lohn, nur eigene Konten bei nur_eigene. Schreiben unverändert."),
 "src/modules/zwillingRegler/etape5/zwillingStand.js": ("39e2e824a1", "FIX-VITESSE 1216 (perf:zwilling_schnell_1216) — lokaler Stand: Löschen um eine Mikroaufgabe verzögert, zwillingMeldenWennNeu meldet nur bei Änderung. Nur Speicher im Browser-Modul, kein Schreiben."),
 "src/modules/zwillingRegler/etape7/ReglerSeite.jsx": ("68ca6ae63c", "V2-Schirme (V2Krise, V2Selbst, V2Vergleich, je Schlüssel); nach autonomieSetzen (bestehend) autopilotNachReglung (Neulesen); SchutzRegler/KettenRegler (VERNETZUNG V3/V4) nur bei Schlüssel AN; Marke zeileWirksamText. Kein neuer Schreibweg hier."),
 "src/modules/zwillingRegler/etape7/stand.js": ("f3e643a62a", "FIX-SERVEUR 16.12 B1 — lesen/autonomieLesen über freigabeTor (zwilling:freigabe_vorab_1216; AUS = der Aufruf von gestern); Refus FREIGABE. Nur Lesen."),
 "src/modules/zwillingRegler/laden.js": ("cc7daa157e", "FIX-SERVEUR 16.12 B1 — verteilungLesen/meineAblaeufeLesen hinter vorabGesperrt/freigabeTor, refusMerken. Nur Lesen."),
 "src/modules/zwillingRegler/leitstand/fristenWirken.js": ("b94fbf8651", "VERNETZUNG V6.netz.3 (vernetzung:frist_einheit_1217) — fristWirkt rechnet exakt um (Tage ↔ Std.), Werktage nie; fristEinheitenFuer/fristEinheitZumSpeichern: Einheit des Katalogs. Rein."),
 "src/modules/zwillingRegler/messung/laden.js": ("ff64813df0", "FIX-SERVEUR 16.12 B1 — messung lesen über freigabeTor/messungDarf; nichtFreigegeben weitergegeben. Nur Lesen."),
 "src/modules/zwillingRegler/premium/MaZwillingPremium.jsx": ("501ecc6bd1", "ADAPT-JUMEAU-2 Lot 6 — MaJumeauTeile im Schubfach (Schlüssel AN). Nur Anzeige."),
 "src/modules/zwillingRegler/premium/MeinZwillingD1.jsx": ("2ab9ddb486", "VERNETZUNG V5 (vernetzung:ausfuehrer_1217) — ZwillingAuftraege im Zusatzrahmen. Nur Anzeige; die Aufträge haben ihre eigenen Türen (V5)."),
 "src/modules/zwillingRegler/q2/bandPrognose.js": ("4a832222b9", "FIX-PROFILS G2 — vorausblickSicht auf die gemeldete Prognose. Rein."),
 "src/modules/zwillingRegler/q5t7/TempoKarte.jsx": ("5828aa18dd", "C8 17.12 (hotfix:chiffres_c_1217) — Engpass des Leitstands (engpassEinheitlich, Regel genannt). Nur Anzeige; sollSetzen unverändert."),
 "src/modules/zwillingRegler/raccord7/MaZwilling.jsx": ("64a8574af4", "ADAPT-JUMEAU-2 Lot 6 — MaJumeauTeile im Schubfach. Nur Anzeige."),
 "src/modules/zwillingRegler/reglerPremium/modell.js": ("e44a3b6e0c", "C8 17.12 C4 — verlaufWert nennt die gespeicherte Einheit (sollEinheitText). Rein."),
 "src/modules/zwillingRegler/vorSpeichern/WirkungVorab.jsx": ("51c790cd43", "FIX-VITESSE 1216 (perf:wochenplan_impakt_1216) — nur die eine Person « als ob » (personWirkungSchnell). Rein, nur Anzeige."),
 "src/modules/zwillingZustand/echtzeit.js": ("cc7daa157e", "FIX-SERVEUR 16.12 (zwilling:echo_still_1216) — Neulesen höchstens alle 2 s (signalDrossel). Kein Schreiben."),
 "src/modules/zwillingZustand/laden.js": ("cc7daa157e", "FIX-SERVEUR 16.12 B1 — zwilling_fakten_lesen nur mit Büro-Profil (vorabGesperrt). Nur Lesen."),
 "supabase/functions/_shared/einladungMs.js": ("689583b92b", "HOTFIX 18.12 (auth:einladung_tokenhash_1218) — einladungsLink: bei AN führt der Link in die App mit token_hash (der Scanner verbraucht nichts); AUS, ohne Token oder ohne erlaubte Rückkehr: der Link von gestern. Versand unverändert."),
}
def hunks(base, f):
    out = subprocess.run(["git", "diff", "-U0", base, "HEAD", "--", f], capture_output=True, text=True).stdout
    return [tuple(int(x) if x else 1 for x in m) for m in re.findall(r"^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@", out, re.M)]
def mapper(hs):
    def m(n):
        d = 0
        for (a, la, b, lb) in hs:
            if la == 0:
                if n > a: d += lb
                continue
            if n >= a + la: d += lb - la; continue
            if n >= a: return (n - a + b) if la == lb else b   # ligne remplacée : le début du bloc nouveau
        return n + d
    return m
H_, MAP, TOTAL = {}, {}, {}
for f, (b, _) in BASES.items():
    H_[f] = hunks(b, f); MAP[f] = mapper(H_[f]); TOTAL[f] = sum(1 for _ in open(f))
# Verweise, die eine BEREITS GESETZTE Migration zitiert (V3, 20261217120200, aus schutz-regler-bauen.mjs) bleiben auf der
# Zeile der gesetzten Fassung : sie nachzuführen hieße, eine angewendete Migration umzuschreiben (Entscheid COORD 18.12).
POSEE = open("supabase/migrations/20261217120200_vernetzung_schutz_regler.sql").read()
def ziel(f, n): return n if f"'{f}:{n}'" in POSEE else MAP[f](n)
RX = re.compile("(" + "|".join(re.escape(f) for f in sorted(BASES, key=len, reverse=True)) + r"):(\d+)")
def walk(x):
    if isinstance(x, str): return RX.sub(lambda mo: f"{mo.group(1)}:{ziel(mo.group(1), int(mo.group(2)))}", x)
    if isinstance(x, list): return [walk(v) for v in x]
    if isinstance(x, dict): return {k: walk(v) for k, v in x.items()}
    return x
geaendert = []
VERANTWORTUNG = "src/modules/planspiel1215/lesen/verantwortung.js"   # gelöscht am 16.12 (4541958b58) : aus Lot 04 genommen
def dump(j, raw):
    for ind in (1, 2):
        for nl in ("\n", ""):
            if json.dumps(json.loads(raw), ensure_ascii=False, indent=ind) + nl == raw: return json.dumps(j, ensure_ascii=False, indent=ind) + nl
    raise SystemExit("Format nicht reproduzierbar")
for p in sorted(glob.glob(f"{H}/lot-*.befunde.json")) + [f"{H}/korrekturen.json", f"{H}/verkettung.json"]:
    raw = open(p).read()
    neu = RX.sub(lambda mo: f"{mo.group(1)}:{ziel(mo.group(1), int(mo.group(2)))}", raw)   # Text ersetzen : das Format bleibt
    json.loads(neu)
    if neu != raw: open(p, "w").write(neu); geaendert.append(p)
for p in sorted(glob.glob(f"{H}/lot-*.registre.json")):
    raw = open(p).read(); alt = json.loads(raw)
    j = walk(alt); F = j["fichiers"]
    F.pop(VERANTWORTUNG, None)
    for f in [f for f in F if f in BASES]:
        e = F[f]; hs = H_[f]; m = MAP[f]; tr = e["tranches"]; neu = []
        for i, (a, b, c) in enumerate(tr):
            na = 1 if i == 0 else neu[-1][1] + 1
            nb = TOTAL[f] if i == len(tr) - 1 else max(na, m(b))
            trifft = any(h[2] <= nb and h[2] + max(h[3], 1) - 1 >= na for h in hs)
            if trifft and "Nachgelesen 18.12" not in c: c = c + " · " + N.format(b=BASES[f][0]) + BASES[f][1]
            neu.append([na, nb, c])
        e["lignes"] = TOTAL[f]; e["tranches"] = neu
    if j != alt: open(p, "w").write(dump(j, raw)); geaendert.append(p)
print("geändert:", geaendert)
