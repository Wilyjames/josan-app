# `netz:qe_saisie_1202` — Schalter `netz:qe_saisie_1202` (Server) — die Q-E-Erfassung per Code

02.12.2026, M9, Los „netz-qe-saisie“. Migration `20261202000100_netz_qe_saisie.sql`. Standard **AUS** (Schlüssel fehlt in `read_from`).

## Warum
Schriftliche Entscheidung der Inhaberin (02.12, über M3): „Je ne veux pas saisir la fiche Q-E à la main. Fais-la créer par code,
exactement comme dans SAISIE-QE-QR.md, partie Q-E seulement, avec les ids qm_jahresbewertung, projekt_wochenstatus,
altfall_klaerung, ausschreibung_angebot, steuer_finanzamt.“

Die Migration legt **nichts** an. Sie bringt eine Funktion, `public.netz_qe_saisie_1202()`, die die **Inhaberin selbst** mit **einem
Klick** am Bildschirm aufruft (Abläufe › „Q-E anlegen“, ihr eigenes Konto), solange der Schlüssel „an“ ist. Niemand ruft sie im
Namen eines anderen auf. Die Funktion schreibt **über die Türen der Bildschirme**, unverändert aufgerufen:

| Bildschirm-Geste | Server-Tür | Was |
|---|---|---|
| Stamm › Aufgaben › „Aufgabe anlegen“ → „Speichern“ | `tagesbericht_stamm_schreiben` | eine `thema`-Op je Aufgabe, neue Id, Position = letzte + 1, gültig ab 01.12.2026, kein Ende |
| Aufgabe › „Frist festlegen“ → „Frist speichern“ | `tagesbericht_frist_schreiben` | `{ thema_id, regel }`, gültig ab = heute (wie der Bildschirm) |
| Abläufe › „Neuer Ablauf“ / „Bearbeiten“ → „Speichern“ | `tagesbericht_ablauf_schreiben` | Version 1 (neu) bzw. Version + 1 (Ergänzung), `geaendert_von` = die Leitung |

Prüfungen, Versionen, Konflikte (PT409) und Rechte sind also die der Bildschirme. Laufende Abläufe behalten ihre eingefrorene Kopie
(`state:ketten`, `ablaufKopie`): keine Zeile von `app_state` wird berührt.

## Was geschrieben wird (SAISIE-QE-QR §2, §3, §4)
- **§2 Aufgaben (12)**
  - `projekt_altlasten_steuer`, Positionen 7–12: „Steuerbescheide prüfen und Einspruchsfristen überwachen“, „Steuervorauszahlungen und
    Steuertermine überwachen“, „Altfälle-Liste führen und nachverfolgen“, „Projekt-Statusbericht an die Geschäftsführung“,
    „SPEZIALE AUFGABEN“, „SONSTIGES“.
  - `ausschreibung_qm`, Positionen 6–11: „Vergabeportale und Ausschreibungen sichten“, „Eignungsnachweise und Präqualifikation für
    Auftraggeber aktuell halten“, „Angebotsunterlagen zusammenstellen und Abgabefristen überwachen“, „Jährliche QM-Bewertung
    (Management-Review)“, „SPEZIALE AUFGABEN“, „SONSTIGES“.
  - Die Überschrift der SAISIE §2 sagt „11 Aufgaben neuves“; gezählt sind es 6 + 6 = 12 (SAISIE §9: danach 12 bzw. 11 aktuelle).
- **§2 Fristen (5)** — nur wenn `tagesbericht:fristen` „an“ ist (sonst gibt es den Knopf am Bildschirm nicht; gezählt als
  `fristen_aus`, nichts gesetzt; ein späterer Aufruf mit Fristen „an“ setzt sie):
  - `projekt_altlasten_steuer` 9: monatlich am 15. · 10: wöchentlich am Freitag
  - `ausschreibung_qm` 6: wöchentlich am Montag · 7: quartalsweise, 1. Monat, Tag 15 · 9: jährlich am 15.01.
- **§3 Abläufe (5)**, unter genau diesen Ids, Name = der lange Name der SAISIE, Version 1, ohne Anker:
  - E1 `ausschreibung_angebot` (6 Schritte) · E2 `qm_jahresbewertung` (4) · E3 `steuer_finanzamt` (5) · E4 `altfall_klaerung` (3) ·
    E5 `projekt_wochenstatus` (3).
  - Der Umweg „erst kurzer Name, dann langer Name“ der SAISIE dient am Bildschirm nur dazu, die Id aus dem Namen zu ziehen; hier ist
    die Id gegeben. Ergebnis gleich (Id kurz, Name lang), nur Version 1 statt 2.
- **§4 Ergänzungen (3)**, immer an **letzter** Stelle, die bestehenden Schritte unverändert (Anker inklusive) → neue Version:
  - X1 `neue_baustelle` Schritt 7 · X2 `jahresabschluss` Schritt 6 · X3 `nichtkonformitaet` Schritt 5.

**Nicht geschrieben:** §5 Q-R (annulliert), §6 Verbindungen (Los `m9/netz-liens-qe`, Schalter `netz:draht_qe_1202`), alle offenen Punkte.

## Idempotent, alles oder nichts
- Aufgabe vorhanden nach (Funktion, Titel), auch archiviert → übersprungen. Aufgabe mit einer Frist (aktiv oder entfernt) →
  übersprungen (eine von der Leitung entfernte Frist kommt nie zurück). Ablauf-Id vorhanden → übersprungen, nie überschrieben.
  X schon an letzter Stelle (gleiche Funktion, gleicher Titel) → übersprungen. **Zweiter Aufruf = keine Änderung.**
- Vorbedingungen (sonst **22023**, nichts geschrieben):
  - die Funktionen `projekt_altlasten_steuer`, `ausschreibung_qm`, `rechnungswesen`, `sicherung`, `qm`, `buchhaltung` existieren, nicht archiviert;
  - aktuelle Aufgaben ohne die der Liste: **6** (`projekt_altlasten_steuer`) und **5** (`ausschreibung_qm`) — SAISIE §2 „Avant de commencer“;
  - `neue_baustelle` / `jahresabschluss` / `nichtkonformitaet` existieren, nicht archiviert, mit **6 / 5 / 4** Schritten — SAISIE §4.

### Grenzen (Revue M3, 02.12)
- **(1) Wiederholung nach einer Stamm-Änderung blockiert.** Ändert die Leitung nach dem ersten Klick den Stamm einer der zwei
  Funktionen (eine weitere aktuelle Aufgabe außerhalb der Liste, oder eine der 6 / 5 alten beendet), stimmt die Zählung 6 / 5 nicht
  mehr: jeder weitere Klick antwortet **22023**, nichts geschrieben — auch für die Fristen, die noch fehlen (Fall `fristen_aus`).
  Dann die fehlenden Fristen am Bildschirm setzen („Frist festlegen“) oder M9 fragen; die Vorbedingung nie umgehen.
- **(2) Gleichnamige Aufgabe übersprungen.** Eine Aufgabe mit gleichem Titel in derselben Funktion — **auch archiviert** (z. B. ein
  altes „SONSTIGES“ oder „SPEZIALE AUFGABEN“) — gilt als vorhanden und wird nicht neu angelegt. Der Bildschirm zeigt deshalb immer
  `Aufgaben: n neu, m schon vorhanden` und beim ersten Klick, wenn `neu ≠ 12` oder `schon vorhanden > 0`, den orangen Hinweis
  **„Bitte prüfen“** (Stamm › Aufgaben kontrollieren).
- **(3) Anker auf archivierte Aufgabe.** Trägt ein bestehender Schritt von `neue_baustelle`, `jahresabschluss` oder
  `nichtkonformitaet` einen Anker (`aufgabe_id`) auf eine inzwischen **archivierte** Aufgabe, lehnt `tagesbericht_ablauf_schreiben`
  die neue Version ab (**22023**, „Aufgabe unbekannt, archiviert oder einer anderen Funktion“): alles oder nichts, nichts geschrieben.
  Vorher am Bildschirm „Bearbeiten“ → „Verknüpfung lösen“ → „Speichern“, dann erneut klicken.
- **(5) `gueltig_ab` nicht gefiltert.** Die Zählung 6 / 5 nimmt jede nicht archivierte Aufgabe ohne abgelaufenes Ende — auch eine,
  die erst **in der Zukunft** beginnt (`gueltig_ab > heute`), wie die Liste „aktuell“ des Stamm-Bildschirms. Eine vorab angelegte
  künftige Aufgabe zählt also mit (→ 22023).

## Schalter
- Schlüssel `netz:qe_saisie_1202`, **Server und Client** (gleicher Name):
  - **Server** (`netz_qe_saisie_an`, `ETAT-CIBLE.json`): AUS (fehlt, „aus“, jeder andere Wert als „an“) → `netz_qe_saisie_1202()`
    antwortet **55000** vor jedem anderen Lesen; nichts gelesen, nichts geschrieben. AN → Leitung
    (`tagesbericht_ablauf_konto() = 'leitung'`, also `tagesbericht:modul`, `tagesbericht:ablauf`, sonder.vollzugriff), sonst **42501**.
    Rechte: EXECUTE `authenticated`, `service_role`; nie `anon`. SECURITY DEFINER, `search_path = ''`.
  - **Client** (`qeSaisieAn` in `src/modules/tagesbericht/schalter.js`, über `schalterAn`; `ETAT-CIBLE.md`): AUS → das Abläufe-Register
    wie gestern, Byte für Byte, **keine** Anfrage. AN → für die Leitung (die Team-Ansicht ist nur für sie montiert, wie
    `darfEntscheiden`) **ein** Knopf über den Ablaufvorlagen: „Q-E anlegen (12 Aufgaben, 5 Abläufe, 3 Ergänzungen)“.
- Wie jeder `netz:*`-Schlüssel lässt „an“ die Inversen des Netzes ablehnen (55000): **nach dem Klick wieder „aus“**.

## Der Knopf
1. Klick → Bestätigung (Text, „Ja, Q-E anlegen“ / „Abbrechen“ — das Muster von „Nicht mehr verfolgen“); „Abbrechen“ ruft nichts.
2. „Ja, Q-E anlegen“ → **ein** Aufruf `netz_qe_saisie_1202()` ohne Argumente (Dépôt `ablaufRepository.qeAnlegen`).
3. Ergebnis: `Aufgaben: n neu, m schon vorhanden` · `Abläufe: …` · `Ergänzungen: …` · `Fristen: …` (oder „Fristen nicht angelegt,
   weil die Fristen ausgeschaltet sind — nach dem Einschalten noch einmal klicken“). Beim ersten Klick, wenn `Aufgaben neu ≠ 12` oder
   `schon vorhanden > 0`: oranger Hinweis „Bitte prüfen“ (`kf-chip orange` in `tb-hinweis`), siehe Grenze (2).
4. Fehler in Klartext: 55000 „Die Q-E-Erfassung ist ausgeschaltet. Es wurde nichts geschrieben.“ · 42501 „Keine Berechtigung — nur
   die Geschäftsführung kann Q-E anlegen. Es wurde nichts geschrieben.“ · 22023 „Voraussetzungen nicht erfüllt — es wurde nichts
   geschrieben. (Ursache)“ · sonst „Q-E nicht angelegt — bitte erneut versuchen.“ Der Knopf bleibt.
5. Danach: „Q-E angelegt“, deaktiviert — gelesen aus der (idempotenten) Antwort des Servers selbst, keine neue Lese-Anfrage. Nach
   einem Neuladen erscheint der Knopf wieder (solange der Schlüssel an ist); ein zweiter Klick ändert nichts und zeigt „schon
   vorhanden“ → „Q-E angelegt“, ohne „Bitte prüfen“ (der Hinweis gilt nur für den ersten Aufruf, der etwas geschrieben hat). Danach wird die Liste der Ablaufvorlagen mit der bestehenden Lesung neu geladen.
- Nur Klassen des Bildschirms (`tb-ablauf`, `tb-ablauf-aktion`, `tb-knopf`, `tb-hinweis`, `tb-fehler`, `kf-chip orange`); kein CSS.

## Setzen — genaue Geste: Schlüssel an → die Inhaberin klickt einmal → Schlüssel aus
(« clé an → la propriétaire clique une fois → clé aus » ; kein Aufruf im Namen eines anderen Kontos.)
Staging zuerst, dann Prod (getrennter GO).
1. (M3) Migration einspielen (`20261202000100_netz_qe_saisie.sql`); Client mit dem Knopf ausliefern. Beides schreibt nichts.
2. (M3) Prüfen: `select value->>'tagesbericht:ablauf', value->>'tagesbericht:fristen' from public.app_config where key = 'read_from';`
   (`tagesbericht:ablauf` muss „an“ sein; ist `tagesbericht:fristen` nicht „an“, kommen die 5 Fristen später, siehe Schritt 6).
3. (M3) Schlüssel an:
   `update public.app_config set value = value || '{"netz:qe_saisie_1202":"an"}'::jsonb where key = 'read_from';`
4. (Inhaberin) Tagesberichte · Team → Abläufe → „Q-E anlegen (12 Aufgaben, 5 Abläufe, 3 Ergänzungen)“ → „Ja, Q-E anlegen“, **einmal**.
   Erwartet: `Aufgaben: 12 neu, 0 schon vorhanden`, `Abläufe: 5 neu`, `Ergänzungen: 3 neu`, `Fristen: 5 neu` (oder „Fristen nicht
   angelegt …“, wenn `tagesbericht:fristen` aus ist), dann „Q-E angelegt“. „Bitte prüfen“ oder ein Fehler: nichts erzwingen, M9 melden.
5. (M3) Schlüssel aus:
   `update public.app_config set value = value || '{"netz:qe_saisie_1202":"aus"}'::jsonb where key = 'read_from';`
6. (Nur wenn die Fristen in Schritt 4 nicht angelegt wurden) nach dem Einschalten von `tagesbericht:fristen`: Schritte 3–5 wiederholen;
   Ergebnis `Fristen: 5 neu`, alles andere „schon vorhanden“ (Grenze (1) beachten).
7. Kontrolle (SAISIE §9): Stamm zeigt 12 bzw. 11 aktuelle Aufgaben; 5 neue Abläufe; `neue_baustelle` 7, `jahresabschluss` 6,
   `nichtkonformitaet` 5 Schritte. Danach können die Verbindungen S98, S99, F22, F23, F24 (`netz:draht_qe_1202`) aufgelöst werden.

## Offene Punkte — bewusst leer
- **P1** Ende des Großprojekts: kein „gültig bis“ für Aufgabe 10 von `projekt_altlasten_steuer`; QE2 (S99) später mit „Nein“ ausschalten.
- **P2** Abteilung für `projekt_altlasten_steuer` und `ausschreibung_qm`: keine gesetzt (nur die GF sieht sie, bis entschieden).
- **P5** Frist der Aufgabe 8 („Steuervorauszahlungen und Steuertermine überwachen“): die SAISIE sagt „NE PAS SAISIR“ und markiert
  keine der zwei Regeln (KSt quartalsweise 3. Monat Tag 3; GewSt quartalsweise 2. Monat Tag 8) als die erste → **keine Frist**.
- **Anker „fest“** für `steuer_finanzamt#5`: nicht gesetzt (kein Schritt bekommt eine `aufgabe_id`, wie ein „Neuer Ablauf“ am Bildschirm).
- P3, P4: gehören zu Q-R (annulliert), nicht berührt.

## Rückweg
- Inverse `supabase/rollback/20261202000100_netz_qe_saisie_inverse.sql` (nie automatisch): **55000**, solange der Schlüssel „an“ ist;
  entfernt nur die zwei Funktionen. **Keine Daten werden gelöscht oder geändert**: was geschrieben wurde, gilt als Erfassung der Leitung.
- Soll etwas zurück, macht die Leitung es am Bildschirm (archivieren, nie löschen):
  - Aufgaben: Aufgabe → „ab“ (Datum) → „Entfällt ab Datum“ → „Speichern“;
  - Fristen: „Frist entfernen“ (Regel archiviert, Erledigungen bleiben);
  - E1…E5: „Archivieren“;
  - X1…X3: „Bearbeiten“ → letzten Schritt entfernen → „Speichern“ (neue Version; laufende Abläufe behalten ihre Kopie).

## Bank
`src/lib/zwilling/__tests__/netz-qe-saisie-1202-pglite.test.js` — Basis rot (Funktion fehlt, QE-Verbindungen ohne Ziel/Quelle);
AUS = 55000 und Zustand bytegleich; Nicht-Leitung 42501; falsche Vorbedingungen 22023 ohne Schreiben; AN: 12 Aufgaben, 5 Fristen,
E1…E5, X1…X3 an letzter Stelle (neue Version), alles andere unverändert (Aufgaben, 45 Abläufe, `app_state`); zweiter Aufruf = keine
Änderung; `ablaufPruefen` für die 8 Modelle; `verdrahten` mit `drahtKatalog(true)`: S98, S99, F22, F23, F24 ohne
`draht_ziel_unbekannt` / `draht_quelle_unbekannt`; keine Personennamen; Rechte, Form und Inverse.
- `src/modules/tagesbericht/__tests__/netz-qe-saisie-knopf.test.jsx` — Schlüssel AUS: Abläufe bytegleich, kein Aufruf; AN + Leitung:
  der Knopf; AN ohne Leitung: nichts; Schlüssel in ETAT-CIBLE.md / .json.
- `src/modules/tagesbericht/__tests__/netz-qe-saisie-klick.test.jsx` — Klick → Bestätigung → ein Aufruf → Ergebnis → „Q-E angelegt“;
  Fristen aus; „Bitte prüfen“; Fehlertexte; Dépôt `rpc("netz_qe_saisie_1202", {})`.
- `src/modules/tagesbericht/__tests__/netz-qe-saisie-320-browser.test.js` — Chromium, 320 px: kein waagrechtes Scrollen (Knopf,
  Bestätigung, Ergebnis mit „Bitte prüfen“).

## Ergänzung K-FICHES (compte 3, 19.12.2026)
**Empfehlung: aus — gesperrt** (verriegelte Clé, Regeln der Fenster: nie einschalten).
