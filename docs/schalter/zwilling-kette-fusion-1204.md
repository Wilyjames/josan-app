# Schalter `zwilling:kette_fusion_1204` — Ablauf und Kette: eine Zeile (Los T12, Q-F ausgeführt)

04.12.2026, M10-A11 (Los T12, Branche `m10/a-t12-1204`, Basis Prod `m3/hotfix-pjband-1204` @ecb654f141 + T13 `m10/zw-katalog-qe-1204` @79caa9e894).
Schlüssel **nur Client** (`read_from`), Standard **AUS** (Schlüssel fehlt). Nur « an » schaltet ein (`schalterAn`).
**Keine Migration**, nichts in der Datenbank, keine Zeile in `ETAT-CIBLE.json` (kein Server liest den Schlüssel). Die reservierte
Spanne 20261204201200–201290 bleibt frei.

## Die Lücke
Entscheidung der Inhaberin vom 30.11 (Konzept §13.1, Q-F): « chaque modèle “Ergänzung zur Kette” est fusionné avec sa chaîne du
code — le modèle décrit, la chaîne exécute » (Tabelle « Fusion des doublons », Konzept §5: 29 Modelle).
Der Katalog (`src/lib/zwilling/katalog.js`) kannte die Zuordnung Modell ↔ Kette, legte aber beide Schrittlisten **nebeneinander**
(`schritte` des Modells, `kettenSchritte` der Kette): wer beide las, zählte dieselbe Arbeit zweimal; nichts sagte, welcher Start und
welche Glocke gilt; und nichts verglich einen laufenden Ablauf mit seiner laufenden Kette.

## Was AN liefert — nichts wird geschrieben
`src/lib/zwilling/katalogFusion.js` (rein: kein React, kein I/O, keine Uhr) leitet aus dem **gelesenen** Katalog (28.11; unter
`zwilling:katalog_1204` der vom 04.12) und den beschlossenen Verbindungen (`drahtVorschlaege.js`) für jedes der 29 Modelle **eine
Zeile mit zwei Seiten** ab — keine Tabelle von Hand kopiert:

| Feld | Inhalt |
|---|---|
| `beschreibt` | die Seite **Modell**: je Schritt Funktion, Frist, Schutz (§7 → höchstens Stufe 1). Führt die Kette den Schritt aus: `ausgefuehrtVon` { kette, schritt, bedingung } und `klingelt: "kette"` |
| `fuehrtAus` | die Seite **Ausführung**: Ketten-Codes, die **eigenen** Schritte der Kette (die kein Modell-Schritt beschreibt), geteilte Ketten (einmal beschrieben), oder — ohne Ketten-Code — die Datei des Ablaufs der App und die **Fakten**, mit denen er sich meldet (Verbindungen « meldet » / « beendet ») |
| `start` | alle Starts der Zeile, sortiert: Start **ihrer** Kette (`kette`), direkte Fakten (`fakten`), Kadenzen (`kalender`), Folgen eines anderen Ablaufs (`folgen`) |
| `doppelStart` | Kette **und** direkter Fakt starten dieselbe Zeile (wird gesagt); `doppelStartServer`: beide vom Server gesehen — muss leer sein |
| `doppelGlocke` | Schritte, die Modell **und** Kette tragen: es läutet nur die Kette |
| `einmal` / `zweimal` | Schritte der Zeile einmal gezählt / nach der alten Lesart |

- **8 Zeilen mit Kette**: `abwesenheit_ersatz` (abwesenheit), `audit_probe`, `baustellenende`, `neue_baustelle` (neuer_auftrag),
  `neueinstellung` (aufnahme) — die fünf « Ergänzung zur Kette » des Exports — und `nachweis_ablauf`, `fuehrerschein_kontrolle`,
  `fahrzeug` (Erneuerung; `ersatz_schichten` geteilt). 11 Schritte sind verschmolzen (ein Schritt, eine Glocke).
- **19 Zeilen ohne Ketten-Code**: die Ausführung ist der Ablauf des Moduls (`fluss`), gesagt durch seine Fakten.
- **2 Zeilen Lohn = Blackbox** (`monatsabschluss_lohn`, `urlaub_antrag`: jeder Schritt « paie »): Seite Ausführung leer — kein
  Ketten-Schritt, kein Fakt, keine Paarung; nur Name und Starts. Kein Schritt der Funktion Lohn wird von einer Kette ausgeführt.
- **Ein Start** (`fusionPruefen`): in der Prod sieht der Server **keinen** Ketten-Start → kein Doppelstart; mit Los T2
  (`netz:kette_start_d2_1204`: nur `aufnahme`, `erneuerung_nachweis`) weiterhin keiner; würden alle Ketten-Starts geöffnet, meldet
  die Prüfung 7 Fehler `doppelstart_server` (abwesenheit_ersatz S04+S03/S06, baustellenende S30+S31, fahrzeug S51+S52/S53/S96,
  neue_baustelle S21+S20). Die Regel « ein Fakt = ein Auslöser » ist damit eine Bank, kein Kommentar.
- **Der Richter über den echten Stand** (`fusionLage`): laufende Abläufe (die Dossiers des Cockpits) + die Ketten des Speichers →
  **Paare** (gleiche Zeile, gleiches Objekt — die Regel von `netzLauf`: Anlass-Schlüssel gleich oder endet auf « _<Objekt> »; ein
  abgeschnittener Schlüssel zählt nicht) und je verschmolzenem Schritt: `kette_fertig` (Kette hat ausgeführt, Ablauf wartet noch),
  `beide_offen` (zwei Glocken für eine Arbeit), `modell_voraus`, `gleich`; dazu `doppelStart` (zwei Dossiers für dieselbe Kette) und
  `ohneKette`. Ausgabe: nur Ablauf-Ids, Schrittnummern, Codes, Zahlen — **nie** die Id einer Kette, **nie** der Anlass eines Dossiers.
  Nicht gelesen → `gelesen: false` (« nicht gelesen »), nie « in Ordnung ».

## Karte im Cockpit
« 🔗 Ablauf und Kette: eine Zeile » (`KetteFusionKarte.jsx`), in `NetzCockpit.jsx` mit **einer** Zeile montiert (Ende der
Leitungs-Zone), nur für die **Leitung** (`wasWaereDarf`) mit dem Recht der Steuerung (`ketteFusionHier`). Zugeklappt: Titel, ein
Satz, « Zeilen zeigen » — nichts gerechnet, nichts gelesen. Beim Klick: die Zeilen (im Speicher) und **eine** Lesung des
Ketten-Speichers (dieselbe Tür wie der Bildschirm Abläufe). Knöpfe: nur « Zeilen zeigen » und « Schließen ». **Kein Schreiben.**
Regel des Cockpits: am Bildschirm stehen nur lesbare Namen (Name des Ablaufs, « Neuer Auftrag » für die Kette) — keine technische
Kennung (Ketten-Code, Ablauf-Id, Verbindungs-Id, « kette: », « Stufe »), keine Ketten-Id, kein Anlass, kein Name einer Person.

## AUS
Schlüssel fehlt, « aus », « AN », jedes andere Wort, Karte unlesbar: die App von gestern, **Byte für Byte** — 38 md5-Paare gegen
die Basis b65216a37e (alle Ausgaben von `katalog.js`, Netz, Los L, Entlastung, Schutz im Client, die Render von L und QV-2 mit dem
Cockpit der Leitung; Katalog 28.11 **und** 04.12). `katalog.js` selbst: nur drei Kommentarzeilen. Unter AUS wird die Fusion nie gebaut.

## Kontrolle (nach dem Einschalten)
1. Konto Leitung → Tagesberichte · Team → Abläufe → Cockpit: unter « Einstellung testen » die Karte « Ablauf und Kette: eine Zeile ».
2. « Zeilen zeigen » → 8 Kacheln; « Ablauf der App ohne Ketten-Code: 19 »; Lohn nur mit Namen; « Was gerade läuft » zeigt Paare
   oder « Keine dieser Zeilen läuft gerade mit ihrer Kette. »; bei Lesefehler « nicht gelesen ».
3. Konto Einsatzleitung / Abteilung / Büro: keine Karte.

## Zurück
Schlüssel AUS (`value - 'zwilling:kette_fusion_1204'`, nie DELETE): beim nächsten Lesen der Karte die App von gestern. Nichts in
der Datenbank, keine Inverse nötig.

## Grenzen (offen — siehe Rapport `rapports/A/t12.md`)
- Der Zwilling **sagt** den Doppelstart und die Doppelglocke und was die Kette schon ausgeführt hat; er schließt **nichts**: der
  Ablauf-Schritt wird weiter von einem Menschen als erledigt gemeldet. Das automatische Schließen (Kette fertig → Schritt des
  Ablaufs zu, Motor erinnert nicht mehr) braucht zwei Stellen außerhalb dieses Loses: den Motor (`netz_motor_ereignisse` /
  `netz_motor_fakt_da`, Lose T1/T2) und die Kette der App (`src/lib/ketten/repository.js`).
- Paarung nur über den Objekt-Schlüssel: eine Kette `abwesenheit` (Id aus Schicht und Person) wird mit einem Ablauf, der aus einer
  Glocke gestartet wurde (anderer Objekt-Schlüssel), **nicht** gepaart — dann steht der Ablauf unter « läuft ohne Kette ».
- Ob eine Glocke (S03, S20 …) und der Start der Kette **derselbe** Fakt sind, entscheidet der Katalog nicht: er nennt beide.

## Bänke (UTC und Europe/Berlin)
`src/lib/zwilling/__tests__/zwilling-kette-fusion-1204-aus.test.js` (41: md5-Paare, Gegenprobe AN),
`zwilling-kette-fusion-1204.test.js` (10: Zeilen, einmal zählen, eine Glocke, ein Start, Prüfung, Lohn-Blackbox, Katalog 04.12,
Richter), `src/modules/tagesbericht/__tests__/zwilling-kette-fusion-1204.test.jsx` (6: Garde, Karte, « nicht gelesen », kein Schreiben),
`src/modules/tagesbericht/__tests__/zwilling-kette-fusion-1204-browser.test.js` (2, Chromium, unter dem Bank-Schloss: 390/1280 ×
hell/dunkel, zu und offen — kein Überlauf, Ziele ≥ 44 px, Kontrast AA, EINE Lesung beim Klick, keine Anfrage außer 127.0.0.1,
keine technischen Kennungen; Kettenspeicher unlesbar → « nicht gelesen »).
