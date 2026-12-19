# tagesbericht:signale

**Schlüssel:** `app_config.read_from["tagesbericht:signale"]` — nur der Wert `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS**. Wirkt nur zusammen mit `read_from["tagesbericht:modul"] = "an"` (`docs/schalter/tagesbericht-modul.md`): fehlt einer der beiden, ist alles AUS.
**Leser (nur Client):** `src/modules/tagesbericht/schalter.js` (`tagesberichtSignaleAn()` = Modul **und** `tagesbericht:signale`, unter try/catch → sonst falsch), gelesen von `components/TagesberichteTeam.jsx` (Stamm und Cockpit) → `components/Signale.jsx` (`SignaleReferenz`, `SignaleKachel`), Logik rein in `src/modules/tagesbericht/signale.js`.
**Server:** keiner liest den Schlüssel. Keine Migration, keine neue RPC, kein Recht, keine Ansicht, kein Menüeintrag. Lesen: `tagesbericht_stamm_lesen` (gibt `signale` schon zurück); Schreiben: die **bestehende** Op `signal` von `tagesbericht_stamm_schreiben` (`20261125210000_tagesbericht_vorrat.sql`, `tagesbericht_signal_anwenden`: Lohn-Wache, Funktion vorhanden, Aufgabe dieser Funktion, Upsert auf `typ`, nie DELETE).
**Eintrag in `ETAT-CIBLE.json`:** keiner (nur Client; Bank t12) — Vermerk in `docs/schalter/ETAT-CIBLE.md`, Zustand bei der Lieferung = null (AUS).

## Stand bei der Lieferung

- Im Repository: der Schlüssel steht in keiner Migration und in keinem Seed → **AUS**.
- **Einschaltwert `"an"`** — nach der Durchsicht. Die Op `signal` nimmt erst an, wenn `tagesbericht:vorrat` an ist; vorher zeigt die Maske den Hinweis „Der Wochenvorrat ist ausgeschaltet …“ und die Absage des Servers wörtlich („Signale kommen erst mit Stufe C“).

## Warum

Konzept TB.2 v7 §4 „C“, Los **C1-d** („référentiel « Signale » + tuile GF“), Achse T2 §3 (Maske der GF) und §4.3 (Tabelle Signal → Funktion → Aufgabe, von der GF zu bestätigen). Audit TB.2 (26.11) Nr. 3: ohne diese Maske gibt es in Produktion 0 Zeilen in `tagesbericht_signale`, der Wochenvorrat bleibt leer und C2 wirkt nicht.

## AUS (Schlüssel fehlt, `"aus"` oder ein anderer Wert)

- Stamm und Cockpit von „Tagesberichte · Team“ wie gestern — **dieselben Bytes** (die Props `vorratWelt` / `drole` werden nie gelesen) (gleicher Kind-Platz, gleiche Ausdrücke; Bänke `signale-ansicht.test.jsx` ①, `d-aus-empreintes`, `design*-aus*`). Nichts wird geschrieben.

## AN (beide Schlüssel `"an"`)

- **Stamm › „Signale“** (GF, nach dem Stamm-Editor, vor den Angaben Art. 13): eine Zeile je Regel — zuerst die bestätigte Tabelle von T2 §4.3 (`VORRAT_STANDARD`, 27 Zeilen), dann die Zuordnungen, die die C2-Fiches im Klartext nennen (`anforderung_ueberfaellig_<fluss>`, `tausch_offen`, `lv_alarm`, `bestand_niedrig`, `fahrzeug_bedarf`, `rechnung_fehlt`), dann von der GF gesetzte Zeilen außerhalb dieser Listen. Je Zeile: Vorschlag, Funktion (JosanWahl), Aufgabe (nur nicht archivierte Aufgaben dieser Funktion, sonst „Ohne feste Aufgabe“), „aktiv“.
- **Vorausgefüllt, nie geschrieben ohne Klick:** Vorschlag = Funktion, wenn sie im Stamm existiert, Aufgabe nach exaktem Titel. Gespeichert wird nur über „Übernehmen“ / „Speichern“ je Zeile oder „Alle Vorschläge übernehmen“ (ein Aufruf, alles oder nichts; nur offene Vorschläge mit vorhandener Funktion). Hinweise: „Regel ohne Funktion“, „Aufgabe nicht im Stamm“, „Aufgabe archiviert“. Ausschalten = `aktiv` aus (nie gelöscht).
- **Cockpit › „Wochenvorrat je Funktion“** (T2 §3; R2 des k97p): je lebende Funktion die Zahl der **offenen Fälle** der Entscheidungs-Warteschlange der GF (`entscheidungenFuer(drole, menueWelt)`, dieselbe Lesung wie der Wochenvorrat), zugeordnet über die **wirksame** Tabelle (aktive Zeilen der GF, sonst die bestätigte Tabelle — wie `tagesbericht_vorrat_lesen`), gezählt von `wochenvorrat()` (`vorrat.js`: je Fall-Kennung einmal, Lohn ausgeschlossen); „Quelle stumm — nicht gemessen“, „Funktion unbesetzt“ (kein Inhaber laut Stamm; nie wer). **Nie je Person.** Die Warteschlange kommt von der Hülle: `docs/tagesbericht/SIGNALE-APP-PATCH.md` (eine Zeile, M8); ohne sie außerhalb der Demo: „nicht gemessen“, nie eine Null. Knopf „Signale im Stamm bearbeiten“.
- **Lohn: kein Bezug** (P2, P6). Kein Lohn-Code wird vorgeschlagen oder gesendet (`istLohnRegel`, Zwilling der Server-Wache). Keine Tabelle, keine Funktion von Lohn, Urlaub, Abwesenheit, Zeitbefund oder Stundenzettel.

## Beweise

- `src/modules/tagesbericht/__tests__/signale.test.js` (rein: Vorschläge, Vorausfüllung, Op, nie Lohn, je Funktion).
- `src/modules/tagesbericht/__tests__/signale-ansicht.test.jsx` (① AUS = gleiche Bytes; ② AN: Maske, kein Schreiben ohne Klick, Op beim Klick; Kachel je Funktion, kein Name).

## Rückweg

`read_from["tagesbericht:signale"] = "aus"` (UPDATE ||). Die gesetzten Zeilen von `tagesbericht_signale` bleiben (sie gehören zu `tagesbericht:vorrat`).

**Profil** : Sichtbar für: Geschäftsführung und Administrator (Recht „sonder.vollzugriff“) — Ansicht „tagesberichte_team“; Mitarbeiter sehen nichts. Beleg: `src/legacy/App.jsx:6127` (`view==="tagesberichte_team"`), `src/legacy/App.jsx:4037` (`istLeitung:istAdmin`), `src/modules/tagesbericht/schalter.js:335`, `src/lib/roles.js:833`.
