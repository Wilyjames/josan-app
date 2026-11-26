# tagesbericht:fristen

**Schlüssel:** `app_config.read_from["tagesbericht:fristen"]` — nur der Wert `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS**. Wirkt nur zusammen mit `read_from["tagesbericht:modul"] = "an"` (`docs/schalter/tagesbericht-modul.md`): fehlt einer der beiden, ist alles AUS.
**Leser:**
- Server, D5: `public.tagesbericht_fristen_an()` (Migration `supabase/migrations/20261126120000_tagesbericht_fristen.sql`), über `public.tagesbericht_fristen_konto()` (nach `tagesbericht_konto()` des Moduls) gelesen von `tagesbericht_fristen_lesen`, `tagesbericht_frist_erledigen`, `tagesbericht_frist_regeln`, `tagesbericht_frist_schreiben` und `tagesbericht_fristen_woche`.
- Client: `src/modules/tagesbericht/schalter.js` (`tagesberichtFristenAn()` = Modul **und** `tagesbericht:fristen`) → `components/Fristen.jsx`, eingehängt von `components/TagEditor.jsx` (Karte der Aufgabe, nur im eigenen Bericht), `components/StammEditor.jsx` (Stamm › Aufgaben) und `components/TagesberichteTeam.jsx` (Cockpit).
**Eintrag:** `docs/schalter/ETAT-CIBLE.json`.
**Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261126120000_tagesbericht_fristen_inverse.sql`.

## Stand bei der Lieferung

- Im Repository: der Schlüssel steht in KEINER Migration und in keinem Seed → jede frische Datenbank ist **AUS**.
- **Die Migration verlangt** D1 (`20261125200000_tagesbericht_vertretung`, `tagesbericht_traeger_am`), den RP-Kalender (`20261124230000`, `tagesbericht_feiertage_rp`), die Auskunft von `20261125380000` und die Aufbewahrung von `20261125430000`; sonst bricht sie am Anfang ab (`P0001`, nichts wird gesetzt). Sie baut Auskunft und Aufbewahrung auf den Körpern von 380000 / 430000 auf (nichts geht verloren); der Rückweg stellt diese Körper Byte für Byte wieder her.
- **Bei der Setzung bleibt er AUS.** `ETAT-CIBLE.json` steht auf `null`; setzt M8 ausdrücklich `"aus"`, wird die Zeile im selben Zug auf `"aus"` gestellt.
- **Einschaltwert `"an"`** — nach der Durchsicht (M8.ersatz-m3) und der Bildprobe TB.2 (360 / 390 px, hell und dunkel).

## Warum

Konzept TB.2 v7 §4 D („Fristen par tâche, récurrentes, calculées, seule l'exécution l'est ; responsable = porteur du jour ; week-end / férié RP → Werktag précédent“), Achse T3 §2.4, Runbook D5; Auftrag der Inhaberin vom 26.11. Eine Frist ist eine **Routine der Funktion** (an der Aufgabe des Stamms), keine Aufgabe des Moduls Aufgaben.

## AUS (Schlüssel fehlt, `"aus"` oder ein anderer Wert)

- Alle fünf RPC lehnen ab (`42501` „Fristen sind ausgeschaltet“, oder vorher die Absage des Moduls); nichts wird gelesen oder geschrieben.
- `tagesbericht_lesen`, `tagesbericht_stamm_lesen`, `tagesbericht_stamm_schreiben` sind **nicht** berührt.
- `tagesbericht_auskunft`: für eine Person ohne erledigte Frist das JSON von 380000, Byte für Byte.
- Client: „Mein Tagesbericht“, TagEditor, Stamm und Cockpit wie gestern — dieselben Bytes (Bank `fristen-ansicht.test.jsx` ①, `d-aus-empreintes`, `design*-aus*`), keine Anfrage an den Server.

## AN (beide Schlüssel `"an"`)

- **Regel (GF, Stamm › Aufgaben, „Frist“):** eine aktive Regel je Aufgabe, aus der **geschlossenen Liste**: monatlich am Tag N (29–31: sonst Monatsletzter) · monatlich am letzten Werktag · wöchentlich am Wochentag · quartalsweise (Tag N im 1., 2. oder 3. Monat des Quartals) · jährlich am TT.MM. (29.02: in Nicht-Schaltjahren der 28.02; 30.02, 31.04 abgelehnt). Vorschau der 3 nächsten Termine. Ändern: Version + 1, Spur `{ feld, vorher, am }` (Stammdaten, nie eine Personenkennung); veraltete Version: `PT409` (nie `40001`). Entfernen = **archivieren**.
- **Termine werden berechnet, nie gespeichert** (`tagesbericht_frist_termine`, rein; Zwilling `src/modules/tagesbericht/fristen.js`): fällt ein Termin auf Samstag, Sonntag oder einen Feiertag in Rheinland-Pfalz (Neujahr, Karfreitag, Ostermontag, 1. Mai, Christi Himmelfahrt, Pfingstmontag, Fronleichnam, 3. Oktober, Allerheiligen, 25. und 26.12.), gilt der **Werktag davor**.
- **„Umbenennen ab Datum“ (Konzept-Rest B):** die alte Aufgabe endet am Vortag, eine neue beginnt am Datum. Nach dem angenommenen Speichern wird die aktive Regel der alten Aufgabe auf die neue gesetzt, **ab diesem Datum** (oder ab ihrem eigenen Beginn, wenn er später liegt) — über die bestehende `tagesbericht_frist_schreiben`, ohne Migration. Die alte Regel und ihre Erledigungen **bleiben** (Verlauf); ihre Termine enden mit der alten Aufgabe. Die Vorschau „Was sich ändert“ sagt es; scheitert die Übertragung, sagt die Meldung es, die Umbenennung bleibt (Regel dann von Hand setzen). Umbenennen am selben Tag (gleiche Aufgabe): nichts zu tun. AUS: die Umbenennung von gestern, keine Anfrage. Banken `fristen-umbenennen.test.jsx`, `fristen-umbenennen-pglite.test.js`.
- **k97p R1 — „Frist erneut übertragen“:** scheitert die Übertragung (oder schließt der Tab zwischen beiden Aufrufen), zeigt die neue Aufgabe im Stamm diesen Knopf, solange ihre Vorgängerin (gleiche Funktion, gleiche Stelle, endet am Vortag) eine aktive Regel hat und sie selbst keine. Wiederholbar und idempotent: hat die neue Aufgabe schon eine Regel, wird nichts geschrieben. Bank `fristen-nachholen.test.jsx`.
- **k97p R2 — rückwirkend umbenannt:** liegt das Datum vor heute, gilt die übertragene Regel **ab heute** (max(Datum, heute)); die Vorschau sagt es („Fälligkeiten vor heute werden nicht übertragen“). So entsteht auf der neuen Aufgabe kein „überfällig“ für Tage, die bei der alten lagen. Banken `fristen-umbenennen.test.jsx` ④, `fristen-umbenennen-pglite.test.js` ③.
- **Wer ist zuständig:** wer die Funktion der Aufgabe **am Fälligkeitstag** trägt (`tagesbericht_traeger_am` von D1: anwesende Inhaberin / anwesender Inhaber, sonst die Vertretung mit dem kleinsten Rang, geteilte Funktion eingeschlossen). Die Vertretung sieht die Frist nur für die Tage, an denen sie die Funktion trägt; eine abwesende Inhaberin / ein abwesender Inhaber sieht nichts für diesen Tag.
- **Mein Tagesbericht:** auf der Karte der Aufgabe „Frist: Mo 10.12.“, wenn der Termin in den nächsten 7 Tagen liegt; **rot**, wenn er überfällig ist (bis heute − 28); Knopf „Erledigt“ (`tagesbericht_frist_erledigen`), „Rückgängig“ archiviert die Erledigung (nie gelöscht). Termine von Aufgaben ohne Karte an diesem Tag: Block „Fristen“. Nie beim Lesen eines fremden Berichts.
- **Cockpit (GF):** „Fristen der Woche“ **je Funktion, nie je Person**: erledigt / offen / überfällig, „niemand trägt die Funktion“ bei ungedeckt. Keine Personenkennung, kein Name, nicht wer erledigt hat.
- **Auskunft (Art. 15):** `tagesbericht_auskunft()` (Übersicht) = die Auskunft von 380000 und zusätzlich `frist_erledigungen` (eigene Erledigungen: Frist, Aufgabe, Fälligkeitstag, erledigt am, archiviert) — nur wenn es eine gibt.
- **Aufbewahrung (Q5):** `tagesbericht_aufbewahrung_purgen` (Körper von 430000) führt `tagesbericht_frist_erledigt` in der geschlossenen Liste: eine Erledigung ist fällig, wenn ihr Fälligkeitstag vor der Grenze liegt (Ende des Jahres + 3). Die Regel (`tagesbericht_fristen`, ohne Personendaten) bleibt. Gleiche Regeln (Probelauf, Schlüssel `tagesbericht:aufbewahrung_loeschen`, Zählung vorher / nachher, `P0001`).
- **Lohn: kein Bezug** (P2, P6 = NEIN). Keine Tabelle, keine Funktion von Lohn, Urlaub, Abwesenheit (HR-Modul), Zeitbefund oder Stundenzettel. **Kein neues Recht**, keine Zeile in `event_log` oder `app_state`.

## Beweise

- `src/modules/tagesbericht/__tests__/fristen-pglite.test.js` — ⓪ Garden (ohne D1, ohne RP-Kalender, ohne Auskunft 380000, ohne Aufbewahrung 430000), keine andere Funktion verändert; ① AUS / 42501; ② anon / Mitarbeiter / inaktiv / Büro-Konto auf Leitungs-RPC; ③ Regeln, Wiederholung, Version, `PT409`, Archiv, geschlossene Liste; ④ wer sieht (Inhaber, Vertretung nur an ihrem Tag, abwesender Inhaber nichts, geteilte Funktion); ⑤ erledigen / zurück (archiviert); ⑥ Woche je Funktion ohne Person; ⑦ Client = Server (Feiertage RP und Termine 2026–2030); ⑧ Auskunft; ⑨ Aufbewahrung; ⑩ Hin / Rück (Byte für Byte) / Wieder-hin; ⑪ kein `40001`, Rechte, RLS, kein `event_log` / `app_state`, keine Lohn-Tabelle.
- `src/modules/tagesbericht/__tests__/fristen.test.js` — rein: Feiertage RP 2026–2030, Wochenende → Werktag davor, Monatsende, 29.02, Liste, Vorschau.
- `src/modules/tagesbericht/__tests__/fristen-ansicht.test.jsx` — AUS = Bytes von gestern; Karte, rot, Erledigt, Block „Fristen“, nie beim Lesen; Cockpit je Funktion; Stamm-Editor.
- `src/modules/tagesbericht/__tests__/fristen-repository.test.js` — Namen der RPC, Parameter, Absagen.

## Vor dem Einschalten

1. D1, 230000, 380000 und 430000 gesetzt, dann `20261126120000` auf Staging, dann Produktion (M8 allein). Durchsicht M8.ersatz-m3 (Migration und Inverse; Auskunft und Aufbewahrung Byte für Byte).
2. Code in Produktion.
3. Schalter EIN:

```sql
update public.app_config set value = value || '{"tagesbericht:fristen":"an"}'::jsonb where key = 'read_from';
```

4. Sonde (`docs/schalter/sonde-etat-cible.sql`) und `ETAT-CIBLE.json` im selben Zug auf `"an"`. Beobachtung: PostgREST `tagesbericht_fristen_lesen`, `tagesbericht_frist_erledigen`: 200 gut; 42501 Recht / AUS; 22023 Eingabe; PT409 neu laden.

## Zurück

```sql
update public.app_config set value = value || '{"tagesbericht:fristen":"aus"}'::jsonb where key = 'read_from';
```

Regeln und Erledigungen bleiben (archiviert, nie gelöscht außer Aufbewahrung). Beim Wiedereinschalten gilt alles wieder.
