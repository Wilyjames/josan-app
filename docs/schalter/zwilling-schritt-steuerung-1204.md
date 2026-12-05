# Schalter `zwilling:schritt_steuerung_1204` — Steuerung eines Schritts (Lot t8)

04.12.2026, M10-A9 (Lot t8 des Grand chantier, Branche `m10/a-t8-1204`). Konzept §A « La Steuerung », Zeilen
« Ablauf et étape » (ordre, condition de fin, action automatique) und « Einstufung » (classer un Ablauf neuf ou modifié) ;
§8 : jede Einstellung versioniert, vorher vom Zwilling simuliert, mit einem Klick umkehrbar.
Migration `20261204201000_netz_schritt_steuerung.sql`, Inverse `supabase/rollback/20261204201000_netz_schritt_steuerung_inverse.sql`
(nie automatisch). Standard **AUS** (Schlüssel fehlt). Schlüssel **Server und Client** (`read_from`), dazu `tagesbericht:netz`.

## AUS
- Server: `netz_schritt_steuerung_pruefen / _anwenden / _zurueck / _lesen` antworten **55000** vor jeder anderen Lesung; nichts wird
  geschrieben. Keine bestehende Funktion ist umdefiniert, keine bestehende Tabelle geändert.
- Client: keine Karte, keine Lesung; « Steuerung des Netzes » ist das Bild von gestern, Byte für Byte
  (`schritt-steuerung-1204-aus.test.jsx`: md5 der Basis ecb654f141, jede Form von AUS: fehlt, « aus », « AN », « true », « », ohne Karte).

## AN (nur Leitung; Server: `tagesbericht_ablauf_konto() = 'leitung'`, sonst 42501)
In « Steuerung des Netzes », **nach** « Einstufung » / « Automatisch ohne Schutz », eine zugeklappte Karte **« Schritt steuern »**.
Sie liest erst beim Aufklappen (`netz_schritt_steuerung_lesen`). Ablauf wählen, dann « Was ändern? »:

| Änderung | Was | Weg zum Server |
|---|---|---|
| Reihenfolge | zwei Schritte tauschen ihren Platz | **neu**: `netz_schritt_steuerung_*` (Version in `netz_schritt_steuerung_versionen`) |
| Endbedingung | **geschlossene Liste** (Entscheidung 04.12): die 21 Endbedingungen des Katalogs (`katalog.js`, je an ihrem Schritt), `wenn: da` — oder keine; kein freier Text | Simulation: `netz_steuerung_simulation_melden`; Übernehmen: **neu** `netz_schritt_steuerung_ende` (prüft den Katalog `netz_schritt_steuerung_ende_katalog()`, schreibt über `netz_steuerung_anwenden`: Versionen der Steuerung) |
| Automatik | Stufe je Geste des Schritts (starten, schließen, weitergeben, erinnern), Zeile `schritt` / `<ablauf>#<nr>` / Aktion | **bestehend**: wie Endbedingung |
| Einstufung | Klasse eines Ablaufs oder Schritts (frei, plan, person, signatur, kunde, geld, unumkehrbar, paie) | **neu**: schreibt durch die Tür von gestern `netz_schutz_einstufen` |

Jede Änderung: Grund (3–300) → **« Simulieren »** → **« Übernehmen »** (einziger schreibender Geste) / **« Verwerfen »** (nichts
gesendet) → **« Zurücksetzen »** (neue Version).
- **Simulieren** = (a) für Reihenfolge / Einstufung `netz_schritt_steuerung_pruefen`: derselbe Kern wie Übernehmen, in einem
  **zurückgerollten** Block gespielt — der Server sagt Schutz und Stufen vorher → nachher (`netz_motor_schutz_element`,
  `netz_motor_stufe`) oder die Ablehnung in Worten, **schreibt nichts**; (b) der Zwilling spielt die letzten 4 echten Wochen
  **dieses Ablaufs** zweimal nach (`rejoue`, beide Seiten dieselbe Rechnung, « vorher » mit `verlaufBasis`), mit den Klassen des
  Servers (jetzt / dann) und dem geänderten Modell bzw. der geänderten Einstellung. Gezeigt: geänderte Gesten, Glocken, überfällig
  am Ende, Stufen vorher → nachher. Endbedingung / Automatik: die Simulation wird der Steuerung gemeldet (Fingerabdruck des Verlaufs).
- **Übernehmen** ohne aktuelle Simulation: 55000 (`p_ergebnis` mit von / stichtag / art des Entwurfs). Stand geändert: PT409.

## Garden (Server, 22023, nichts geschrieben)
- **Reihenfolge — Liste blanche**: jeder Schritt von nr bis wert muss nach `netz_reglage_schutz` (100040) **frei** sein (Ablauf und
  Schritt ausdrücklich « frei », kein Wort von Lohn / Geld / Kunde, kein Zweifel). Ebenso abgelehnt, solange ein Platz eine eigene
  Stufe, eine Endbedingung, eine Verknüpfung (`schritt:<ablauf>#<n>`) trägt oder ein Vorgang / Dossier dort noch läuft. Die
  getauschten Schritte bekommen einen neuen Fingerabdruck: sie gelten als « geändert » und laufen höchstens auf Stufe 1, bis sie neu
  eingestuft sind. Keine Stufe steigt (Garde `hebt_an`).
- **Einstufung**: Lohn bleibt Lohn, Geld / Kunde bleiben geschützt — die gespeicherte Klasse (auch mit veraltetem Fingerabdruck),
  die des Ablaufs und die Wörter des Schritts geben einen Rang, den die neue Klasse nicht unterschreitet. Ein Element, das der Motor
  als Lohn / Geld / Kunde sieht, steigt auf diesem Weg nie über Stufe 1. « frei » verlangt die Bestätigung (Tür von gestern).
  Signale: nur im Block « Einstufung » von gestern.
- **Zurücksetzen**: nur wenn der Stand noch genau « nachher » der Version ist (sonst PT409). Reihenfolge: dieselben Garden der
  Plätze. Einstufung: (Klasse, Fingerabdruck) von vorher; ohne Zeile vorher bleibt die Klasse stehen, ihr Fingerabdruck wird
  **tot** (das Element ist wieder « nicht eingestuft », ≤ 1) — **0 DELETE**. Ein Zurücksetzen hebt nie eine Stufe und senkt nie
  den Schutz von Lohn / Geld / Kunde (22023).

- **Endbedingung**: nur die Bedingung des Katalogs für **diesen** Schritt (oder keine) → sonst 22023 (« nicht im Katalog »). Der direkte
  Weg `netz_steuerung_anwenden` (Steuerung von gestern) bleibt unverändert (Form `typ:…`) — keine bestehende Funktion umdefiniert.

## Lohn / Geld
Keine Lohn-, Urlaubs-, Abwesenheits-, Zeitbefund- oder Stundenzettel-Tabelle wird gelesen; kein Lohn-Rechnen geändert;
Lohn ≤ 1, Geld ≤ 1 (der Motor bleibt der Richter); « tout ce qui va au Lohn reste au Lohn ».

## Grenzen (gesagt)
- Eine **neue Endbedingung** wird nicht nachgespielt (keine Geschichte dieser Fakten; wie `reglerSimulation.js` sagt) — die Karte sagt es.
- Nachgespielt wird nur **dieser Ablauf**: Obergrenzen, die alle Abläufe teilen, werden nicht gerechnet — die Karte sagt es.
- Der Zwilling rechnet im Worker von Los R (`zwillingRechnen`, `src/modules/zwillingRechner/`), nicht im Hauptfaden; « Verwerfen » bricht ab.
- « Simulation verlangt » ist ein Schutz gegen Versehen (der Server prüft Form und Stand, nicht die Zahlen) — wie F2 von Los R.

## Einschalten (M3)
Nach Pose von 20261204201000 (staging → prod) und Prüfung:
```sql
update public.app_config set value = value || '{"zwilling:schritt_steuerung_1204": "an"}'::jsonb where key = 'read_from';
```
Voraussetzungen: `tagesbericht:netz`, `zwilling:steuerung_1201`, `netz:steuerung_1201` + `netz:motor_1201` (Endbedingung /
Automatik), `netz:schutz_erweitert_1202` (Einstufung), `netz:zwilling_verlauf_1201`. Kontrolle: Karte nur für die Leitung;
Simulieren = 0 Schreiben (`netz_schritt_steuerung_versionen`, `tagesbericht_ablaeufe`, `netz_schutz_klassen` unverändert);
ein Übernehmen (Reihenfolge eines frei eingestuften Test-Ablaufs) und sein Zurücksetzen = 2 Versionen, Modell wie vorher.

## Zurück
Schlüssel AUS (sofort; Bild von gestern). Inverse (nur M3, von Hand): verweigert 55000 unter dem Schlüssel und solange Versionen
existieren (erst « Zurücksetzen »); entfernt die 16 Funktionen; die Tabelle bleibt. 0 DELETE.

## Bänke (UTC und Europe/Berlin)
- `src/modules/tagesbericht/__tests__/netz-schritt-steuerung-1204-pglite.test.js` — AUS 55000, Rechte, Reihenfolge (pruefen
  schreibt nichts, 55000 ohne Simulation, PT409, Liste blanche, eigene Stufe, Endbedingung, Übernehmen + Zurücksetzen),
  Einstufung (Lohn, frei ohne Bestätigung, Tür von gestern, Zurücksetzen mit totem Fingerabdruck, Schutz sinkt nicht), Inverse,
  0 DELETE, definer + search_path '', Zeit < 1 s am Volumen.
- `src/modules/tagesbericht/__tests__/schritt-steuerung-1204.test.jsx` — Entwurf, Rejeu, Karte (0 Lesung zugeklappt,
  Simulieren schreibt nicht, Übernehmen 1 Aufruf, Verwerfen 0, Ablehnung in Worten).
- `src/modules/tagesbericht/__tests__/schritt-steuerung-1204-browser.test.js` — Chromium 390 / 1280 × hell / dunkel (zu, offen,
  simuliert: kein Überlauf, Ziele ≥ 44 px, nur `pruefen` gerufen), AUS: keine Karte; CPU × 4: keine Aufgabe ≥ 100 ms beim « Simulieren » ;
  Sichtprüfung (04.12) unter den Prod-Schaltern (ui:entete_alle_1123, ui:entete_modell_1123, ln:struktur_1203, ui:zentrale_kopf):
  höchstens 2 Schriftstärken in der Karte, Kontrollkästchen auf der Zeile seiner Beschriftung, kein Überlauf in 390.
  Stile nur in der Komponente (`.sst-schritt`, mit der Karte gerendert, also nur unter dem Schalter); gemeinsames CSS unberührt.
- `src/modules/tagesbericht/__tests__/schritt-steuerung-1204-aus.test.jsx` — AUS Byte für Byte (md5 der Basis ecb654f141), AN: die
  Karte nach den Blöcken von gestern, ohne sie das Bild von gestern.
