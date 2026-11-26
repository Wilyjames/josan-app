# tagesbericht:ablauf

**Schlüssel:** `app_config.read_from["tagesbericht:ablauf"]` — nur der Wert `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS**. Wirkt nur zusammen mit `read_from["tagesbericht:modul"] = "an"` (`docs/schalter/tagesbericht-modul.md`): fehlt einer der beiden, ist alles AUS.
**Leser:**
- Server: `public.tagesbericht_ablauf_an()` (Migration `supabase/migrations/20261125270000_tagesbericht_ablauf.sql`), über `public.tagesbericht_ablauf_konto()` von jeder Ablauf-RPC gelesen: `tagesbericht_ablaeufe_lesen`, `tagesbericht_ablauf_schreiben`, `tagesbericht_ablauf_empfaenger`, `tagesbericht_ablauf_weitergabe_eintragen`.
- Client: `src/modules/tagesbericht/ablaufKette.js` (`ablaufSchalterAn()` — der generische Kettencode `funktion_folge` in `state:ketten`, von `src/lib/ketten/repository.js` nur unter dem Schlüssel gelesen) und `src/modules/tagesbericht/schalter.js` (`tagesberichtAblaufAn()` — Reiter „Abläufe“ in „Tagesberichte · Team“, Block „Meine Ablauf-Schritte“ in „Mein Tagesbericht“).
**Eintrag:** `docs/schalter/ETAT-CIBLE.json` (der Schlüssel wird von einer Migration gelesen).
**Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261125270000_tagesbericht_ablauf_inverse.sql` (die Funktionen fallen, die Tabelle `tagesbericht_ablaeufe` bleibt mit ihren Vorlagen).

## Stand bei der Lieferung

- Im Repository: der Schlüssel steht in KEINER Migration und in keinem Seed → jede frische Datenbank ist **AUS**.
- **Bei der Setzung bleibt er AUS.** `ETAT-CIBLE.json` steht auf `null`.
- **Einschaltwert `"an"`** — nach der Durchsicht durch M8.ersatz-m3 (P5: kein Lohn-Link).
- **Setzreihenfolge:** D1 (`20261125200000_tagesbericht_vertretung`, `tagesbericht_traeger_am`) **vor** `20261125270000` — ohne D1 bricht die Migration mit `P0001` ab und setzt nichts (Garde ⓪).

## Warum

Konzept v7 §4 G („Ketten“), T6 §2.3: Abläufe über mehrere Funktionen — Monatsabschluss, Übergaben zwischen Büro-Funktionen. In dieser Lieferung (G2 r1) **startet nur die GF** einen Ablauf (Vorlage + Anlass); innerhalb eines Ablaufs gibt der Träger von Schritt n an Schritt n+1 weiter. Der Start **durch eine erledigte Aufgabe** (eine Aufgabe außerhalb eines Ablaufs löst einen Ablauf aus) ist **nicht** Teil dieser Lieferung, sondern des nächsten Loses. Kein neuer Motor: der vorhandene Kettenmotor (`src/lib/ketten`) mit einem generischen Code `funktion_folge`. Ein eigener Schalter, damit die Ketten unabhängig vom Modul ein- und ausgeschaltet werden können, ohne Deploy.

## AUS (Schlüssel fehlt, `"aus"` oder ein anderer Wert)

- `tagesbericht_ablaeufe_lesen`, `tagesbericht_ablauf_schreiben`, `tagesbericht_ablauf_empfaenger`, `tagesbericht_ablauf_weitergabe_eintragen` lehnen ab (`42501` „Abläufe sind ausgeschaltet“); nichts wird gelesen oder geschrieben.
- Client: `funktion_folge` existiert nicht (Definition `null`, `vorbereiten` → „Diese Handlungskette ist nicht definiert.“). **Alle bestehenden Ketten bitgenau wie gestern**: dieselben Definitionsobjekte, ohne `folge`; der Refus `vorgaenger_offen` hat keinen Weg zu ihnen (Beweis: `ablauf-kette.test.js` Ⓐ, plus die bestehenden Kettenbänke unverändert grün).
- „Tagesberichte · Team“ ohne Reiter „Abläufe“ (dieselben Objekte an die Ressort-Leiste), „Mein Tagesbericht“ ohne „Meine Ablauf-Schritte“.
- Ein schon gestartetes Ablauf-Dossier **erstarrt**: jeder Schritt lehnt ab (benannter Refus), nichts wird geschrieben; seine Aufgaben bleiben, wie sie sind.

## AN (`"an"`, und `tagesbericht:modul` = `"an"`)

- **Vorlagen** (Geschäftsführung / Administration, `sonder.vollzugriff`, bestehendes Recht): 1 bis 8 Schritte `{ Funktion, Titel, Frist in Werktagen 0–30 }`, eine Liste ohne Rücksprung (Nr. 1, 2, 3 …), ohne Ablauf im Ablauf, ohne Link (geschlossene Form, sonst `22023`); Version (`PT409` bei veraltetem Stand, HTTP 409, nie wiederholt; nie `40001`, Regel 20261021225500); archivieren statt löschen.
- **Start** (nur die GF, in r1; ein Start durch eine erledigte Aufgabe kommt erst im nächsten Los): aus einer Vorlage und einem Anlass. Das Dossier `funktion_folge:<vorlage>:<anlass>` in `state:ketten` trägt eine **eingefrorene Kopie** der Schritte; eine spätere Änderung der Vorlage berührt es nicht. Gleiche Vorlage + gleicher Anlass = dasselbe Dossier. Das Ja des Starts deckt **nur Schritt 1** (`SAMMEL_JA_ERLAUBT` bleibt `false`).
- **Jeder Schritt = eine Aufgabe** (`state:koordination.todos`) bei der Person, die die Funktion an diesem Tag trägt (`tagesbericht_ablauf_empfaenger` → Regel von D1), Frist = Tag der Weitergabe + Frist-Werktage (Mo–Fr ohne Feiertage RP). Der Server gibt **null oder genau einen** Träger zurück (Regel von D1, siehe unten): niemand trägt → „nicht besetzt“. Den Fall „mehr als eine Person“ gibt es vom Server nicht mehr; der Client behält dafür nur eine Schutzregel (`ablauf.js#empfaengerAus`: zwei Konten → Refus „mehrdeutig“, nie eine Zufallswahl), die ein fehlerhafter Server erreichen würde.
- **Weitergabe per Geste** der Person, die Schritt n trägt: „Erledigt melden“ (Schritt n+1 **wartet**, die GF sieht „Wartet auf Weitergabe“) oder „Erledigt melden und an ‹Funktion› weitergeben“ (eine Geste: eigene Aufgabe erledigt, nächste Aufgabe gesetzt). Die Geste schreibt die Aufgaben in `state:koordination` (Recht `koordination`, alle Profile); der Träger der nächsten Funktion wird VOR jedem Schreiben gelesen. Danach trägt der **Server** die Weitergabe in den Ablauf ein (`tagesbericht_ablauf_weitergabe_eintragen`, siehe unten) — **kein neues Recht**.
- **Eintrag durch den Träger** (Entscheid des Inhabers vom 25.11.): wer die Funktion von Schritt n **an diesem Tag** trägt (`tagesbericht_ablauf_traeger`, Regel von D1 — auch eine Vertretung, die D1 nennt), trägt die Weitergabe **seines** Schrittes in das Dossier ein — genau das, was der Kettenmotor schreiben würde (Eintrag `folge_(n+1)`: erledigt, das Ja des Trägers, die schon gesetzte Aufgabe). Nichts sonst: kein Start, keine Vorlage, kein fremder Schritt, kein Abbruch. Der Server prüft: Dossier `funktion_folge` bekannt (sonst `42501`), Träger heute (sonst `42501` — ein anderes Büro, der Träger von Schritt n für Schritt n+1, die GF ohne die Funktion), nicht abgebrochen, Aufgabe n erledigt, Aufgabe n+1 als Weitergabe von n gesetzt (sonst `22023`); Wiederholung = nichts Neues; veraltete Version `PT409`. Das Recht `kette` bekommen die Büros **nicht**; kein Eintrag in `role_permissions`. Lehnt der Server ab, bleibt die Aufgabe gesetzt und „Weitergaben eintragen“ der GF holt es nach.
- **Reihenfolge**: der Refus `vorgaenger_offen` (`src/lib/ketten/kette.js`) gilt — nur für `funktion_folge` — Schritt n startet nicht, solange die Aufgabe von Schritt n−1 nicht erledigt ist (gelesen an der Aufgabe; nicht lesbar = gesperrt).
- **GF**: „An ‹Funktion› weitergeben“ für einen wartenden Schritt; „Weitergaben eintragen“ trägt die per Geste gemachten Weitergaben ins Dossier ein (das Ja bleibt das der Person, die weitergegeben hat); „Ablauf abbrechen“ mit Grund.
- **P5 — Lohn: kein Link.** Ein Schritt an die Funktion Lohn ist nur ein Aufgabentext; keine Aufgabe einer Kette trägt einen Link, eine Ansicht oder ein Ziel (`zielTor` = „ohne Tür“). Keine Tabelle, keine Funktion von Lohn, Urlaub, Abwesenheit, Zeitbefund oder Stundenzettel wird gelesen oder geschrieben.
- **Kein neues Recht**, kein Eintrag in `role_permissions`; keine Zeile in `event_log` durch die RPC; in `app_state` schreibt nur `tagesbericht_ablauf_weitergabe_eintragen`, und nur einen Eintrag eines Dossiers `funktion_folge` von `state:ketten` (der Löschlauf der Aufbewahrung, unten, löscht fällige Dossiers und die Aufgaben ihrer Schritte).

## Aufbewahrung und Löschung (Purge Q5 : `20261125410000` + `20261125420000`)

Der Löschlauf der Aufbewahrung (`tagesbericht_aufbewahrung_purgen`, Schlüssel `tagesbericht:aufbewahrung_loeschen`, siehe `tagesbericht-aufbewahrung-loeschen.md`) löscht auch die Abläufe:

- **Das Dossier** (`20261125410000`, G2): ein Eintrag `{ kette: "funktion_folge", id: "funktion_folge:…" }` von `state:ketten` ist fällig, wenn das Ende des Ablaufs vor der Grenze liegt (`coalesce(Ende, Beginn) < grenze`, Jahr J bis 31.12.(J+3)). Ende = die letzte datierte Tatsache des Ablaufs (Abbruch, letzte Änderung des Dossiers, Weitergaben und Ja der Schritte, Aufgaben der Schritte: `erledigtAm`, `updatedAt`), sonst sein Beginn — auch für einen offenen oder abgebrochenen Ablauf. Die Dossiers der anderen Ketten bleiben, in ihrer Reihenfolge.
- **Die Aufgaben seiner Schritte** (`20261125420000`, G2b, Korrektur (a) der Inhaberin): mit jedem gelöschten Dossier verlassen seine Aufgaben `kette:<Dossier>:folge_<n>` (`folgeAufgabeId`) `state:koordination.todos` — genau die Aufgaben, die sein Ende datiert haben. Alle anderen Aufgaben und Teile von `state:koordination` bleiben, in ihrer Reihenfolge; eine Version mehr, unter der gelesenen Version (`FOR UPDATE`, sonst `PT409`). Ein Dossier-Kennzeichen, das ein bleibender Eintrag von `state:ketten` noch trägt, gibt keine Aufgabe frei. `state:koordination` fehlt, leer, unlesbar oder `todos` null → 0 Aufgaben gelöscht (unlesbar / `todos` null: auch kein Dossier).
- **Warum (R2):** das Dossier-Kennzeichen ist deterministisch (Vorlage + Anlass). Blieben die Aufgaben, fände ein neuer Start mit derselben Vorlage und demselben Anlass die alten Aufgaben wieder: Schritt 1 „schon da“, keine neue Aufgabe, der Vorgänger gälte als erledigt. Banc: `src/modules/tagesbericht/__tests__/purge-ablauf-aufgaben-pglite.test.js` (iii).
- **Nicht gelöscht:** die Einträge im **Verlauf der App** (`kette_eroeffnet`, `kette_schritt_freigegeben`, `kette_abgebrochen`, die Einträge `aufgabe_*` der Aufgaben; `src/lib/verlauf.js`) — sie leben weder in `state:ketten` noch in `state:koordination`; die Vorlagen (`tagesbericht_ablaeufe`). Der Datenschutzhinweis (Art. 13, `HINWEIS_TEXT`, Textfassung 2) sagt beides.
- Protokoll: nur Zahlen (`tagesbericht_ablauf_dossiers`, `tagesbericht_ablauf_aufgaben`).

## Datenschutz (Entscheid des Inhabers vom 25.11.)

`tagesbericht_ablauf_empfaenger` zeigt einem Büro-Konto, **wer** eine Funktion einer Kette an einem Tag trägt (das Konto des Trägers, im Bildschirm sein Name). Wird eine Vertretung genannt, lässt das mittelbar erkennen, dass die Hauptperson an dem Tag nicht trägt — **ohne** Grund, Status oder Art (nie urlaub/krank/frei, nie haupt/vertretung). Der Inhaber hat das am 25.11. **so angenommen**. Im Text nach Art. 13 DSGVO (Datenschutz-Hinweis des Moduls) zu nennen: „Wer in einem Ablauf seinen Schritt weitergibt, sieht, wer die nächste Funktion heute trägt (auch eine Vertretung); ein Grund wird nie angezeigt. Die Geschäftsführung sieht die Träger der Funktionen ihrer Abläufe.“

**Enger gefasst nach der Querlesung vom 25.11. (DSGVO R3, kein Sondieren von Abwesenheiten):** ein **Büro-Konto** bekommt von `tagesbericht_ablauf_empfaenger` den Träger **nur am selben Tag** und **nur für die Funktion von Schritt n+1** eines laufenden (nicht abgebrochenen) Dossiers `funktion_folge`, dessen Schritt n es **heute selbst trägt** — also genau den Menschen, an den es gerade weitergibt. Jede andere Abfrage (eine andere Funktion, ein anderer Tag — J+3, gestern —, eine Funktion ohne laufenden Ablauf) wird mit `42501` abgelehnt. Die **Geschäftsführung** (leitung) behält die breite Sicht (heute − 7 bis heute + 7 — nicht weiter, damit sich Abwesenheiten nicht Wochen im Voraus ablesen lassen; jede Funktion einer aktiven Vorlage), die sie für Start und Steuerung braucht. Beweis: `ablauf-pglite.test.js` ⑨.

## Träger „D“ (Regel von D1)

`public.tagesbericht_ablauf_traeger(funktion, datum)` (intern, nur `service_role`; ein eigener Name) ruft `public.tagesbericht_traeger_am(funktion, datum)` von D1 (`20261125200000`) und gibt dessen effektiven Träger zurück (null oder eine Person): Abwesenheitsfenster, Tag `urlaub`/`krank`/`frei`, inaktives Konto, Rang der Vertretungen, „Kann nicht“, Wochenende und Feiertage RP, geteilte Funktion, Konflikt — die Regel von D1, keine Kopie. Eine Vertretung, die D1 als Träger nennt, trägt den Schritt und kann die Weitergabe eintragen. G2 legt `tagesbericht_traeger_am` nie an und entfernt sie nie (auch das Inverse nicht). `tagesbericht_ablauf_empfaenger` gibt nur `{ funktion_id, datum, besetzt, empfaenger }` zurück — **nie** Status, Art oder Grund; nur für Funktionen einer aktiven Vorlage, Datum heute − 7 bis heute + 7.

- **Null oder ein Träger.** D1 gibt `traeger` (eine Person oder `null`) zurück; G2 liest nur dieses Feld (nie `art`, `rang`, `werktag`, `konflikt`, `in_kraft`). `empfaenger` hat also 0 oder 1 Konto — „mehrdeutig“ kommt vom Server nicht mehr (siehe oben).
- **Konflikt (Regel ③ von D1).** Zwei aktive Hauptpersonen derselben Funktion ohne „geteilt“ (der Normalfall einer Stufe-A-Altdaten-Zeile) → D1 gibt `konflikt: true`, `traeger: null` → für G2 **„nicht besetzt“**. Die Weitergabe an diese Funktion wird abgelehnt (nichts geschrieben); der Reiter „Abläufe“ sagt nicht, warum — die GF klärt die Zuordnung im Stamm (Funktion „geteilt“ setzen oder eine Hauptperson beenden).
- **Wochenende und Feiertage RP (Regel ⑥ von D1).** An einem Samstag, Sonntag oder Feiertag RP wird niemand „gerufen“: der **erste Hauptträger** in Kraft trägt, **auch wenn er abwesend ist**; eine Vertretung übernimmt an diesen Tagen **nicht**. Ohne Hauptträger → „nicht besetzt“.
- **Unabhängig von `tagesbericht:vertretung` (NIT 5).** `tagesbericht_traeger_am` liest **keinen** Schlüssel (D1: „la règle porte sur les données ; chaque appelant garde sa propre porte“). G2 wendet die Regel von D1 — Vertretungen, Abwesenheitsfenster, „Kann nicht“ — also **auch dann** an, wenn `tagesbericht:vertretung` AUS ist. Gewollt: der Träger eines Ablaufschrittes ist der, den D1 nennt, gleich ob das Vertretungs-Bildschirm eingeschaltet ist. Die Pforte von G2 bleibt `tagesbericht:ablauf` (plus `tagesbericht:modul`).

## Beweise

- `src/modules/tagesbericht/__tests__/ablauf-pglite.test.js` — ⓪ ohne Schlüssel / ohne Modul 42501, ① anon / Mitarbeiter / inaktiv / Büro auf Vorlagen 42501, ② Vorlagen (Version, PT409, Wiederholung, Archiv; kein `40001` in einer Funktion von 20261125270000), ③ geschlossene Form (Rücksprung, > 8, Rekursion, Link, Funktion, Titel, Frist) 22023, ⓪ ohne D1 `P0001`, nichts gesetzt; ④ Träger nach D1 (anwesend, abwesend → Vertretung, Abwesenheitsfenster, Rang, „Kann nicht“, nicht besetzt, geteilt, archiviert, inaktiv; nie Status), ⑤ Funktion ohne Vorlage 42501, Datum außerhalb heute − 7 … heute + 7 22023, ⑥ Tabelle / interne Funktionen 42501, Rechte, kein DELETE, ⑦ Hin / Rück / Wieder-hin; ⑧ Eintrag durch den Träger (der Träger schreibt seinen Schritt; anderes Büro, nächster Schritt, anon, Mitarbeiter, inaktiv, GF ohne Funktion, Schlüssel AUS, unbekanntes Dossier 42501; offene Aufgabe, fehlende Weitergabe, abgebrochen 22023; Wiederholung; letzter Schritt; eine Vertretung, die D1 nennt, trägt ein).
- `src/modules/tagesbericht/__tests__/ablauf-kette.test.js` — Ⓐ Schlüssel AUS = bestehende Ketten bitgenau; Ⓑ Start, eingefrorene Kopie, Warten ohne Geste, `vorgaenger_offen`, Weitergabe per Geste, Eintragen, nicht besetzt / mehrdeutig (Schutzregel des Clients) / nicht dein Schritt / abgebrochen, Wiederholung, P5. Ⓒ PT409 → Konflikt; Ⓓ die Geste bittet den Server um den Eintrag des eigenen Schrittes (n, nie n+1; Ablehnung → Aufgabe bleibt).
- `src/modules/tagesbericht/__tests__/ablauf-logic.test.js`, `ablauf-ansicht.test.jsx`, `styles.test.js` ⑨.
- `src/modules/tagesbericht/__tests__/ablauf-lesefehler.test.jsx` (r5, R1-bis) — die echte Ketten-Pforte, ein `window.storage.get`, das „Failed to fetch“ wirft (`state:ketten`, dann `state:koordination`): `liste()` gibt den Lesefehler zurück, der Reiter zeigt den Fehler (einmal) mit „Erneut laden“, **nie** „Kein Ablauf läuft.“; zurück im Netz liest „Erneut laden“ neu.

## Vor dem Einschalten

1. Durchsicht M8.ersatz-m3 (Zeile CMP-PAIE: P5 — kein Link, kein Lesen von Lohn-Daten).
2. Code in Produktion; `20261125270000` auf Staging, dann Produktion (M8).
3. Vorlagen durch die GF anlegen (Reiter „Abläufe“).
4. Schalter EIN:

```sql
update public.app_config set value = value || '{"tagesbericht:ablauf":"an"}'::jsonb where key = 'read_from';
```

5. Sonde (`docs/schalter/sonde-etat-cible.sql`) und `ETAT-CIBLE.json` im selben Zug auf `"an"`.
6. Beobachtung: PostgREST `tagesbericht_ablaeufe_lesen`, `tagesbericht_ablauf_schreiben`, `tagesbericht_ablauf_empfaenger`, `tagesbericht_ablauf_weitergabe_eintragen`: 200 gut; 42501 Recht / AUS; 22023 Eingabe; PT409 (HTTP 409) neu laden.

## Rückweg — Wert `"aus"`, nie ein Löschen

```sql
update public.app_config set value = value || '{"tagesbericht:ablauf":"aus"}'::jsonb where key = 'read_from';
```

Die Vorlagen bleiben; gestartete Dossiers erstarren (benannter Refus), ihre Aufgaben bleiben in „Meine Aufgaben“ wie jede andere Aufgabe.

**Runbook — Reihenfolge der Inversen (NIT 3).** `tagesbericht_ablauf_traeger` ist `language sql` und hat **keine** eingetragene Abhängigkeit auf `tagesbericht_traeger_am`: das Inverse von D1 (`drop function … tagesbericht_traeger_am`) läuft **ohne Fehler** durch, auch wenn `20261125270000` gesetzt ist — danach antworten die Ablauf-RPC unter Schlüssel AN mit `42883`. Deshalb: **zuerst** das Inverse von `20261125270000` (`supabase/rollback/20261125270000_tagesbericht_ablauf_inverse.sql`) **oder** `tagesbericht:ablauf` auf `"aus"`, **danach** erst das Inverse von D1 (`20261125200000`). Nie umgekehrt.
