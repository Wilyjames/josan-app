# tagesbericht:vorschlag

**Schlüssel:** `app_config.read_from["tagesbericht:vorschlag"]` — nur der Wert `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS**. Wirkt nur zusammen mit `read_from["tagesbericht:modul"] = "an"` (`docs/schalter/tagesbericht-modul.md`): fehlt einer der beiden, ist alles AUS.
**Leser:**
- Server, F2: `public.tagesbericht_vorschlag_an()` (Migration `supabase/migrations/20261125280000_tagesbericht_vorschlag.sql`), über `public.tagesbericht_vorschlag_konto()` von jeder F2-RPC gelesen: `tagesbericht_vorschlag_lesen`, `tagesbericht_herkunft_lesen`, `tagesbericht_herkunft_setzen`, `tagesbericht_vorschlag_abwahl`.
- Client: `src/modules/tagesbericht/schalter.js` (`tagesberichtVorschlagAn()` = `tagesberichtAn()` und `schalterAn("tagesbericht:vorschlag")`), gelesen von `TagEditor.jsx` (Panel „Aus dem Cockpit“, Marke „aus Vorschlag“).
**Eintrag:** `docs/schalter/ETAT-CIBLE.json` (der Schlüssel wird von einer Migration gelesen).
**Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261125280000_tagesbericht_vorschlag_inverse.sql`.

## Stand bei der Lieferung

- Im Repository: der Schlüssel steht in KEINER Migration und in keinem Seed → jede frische Datenbank ist **AUS**.
- **Bei der Setzung bleibt er AUS.** `ETAT-CIBLE.json` steht auf `null`; setzt M8 ausdrücklich `"aus"`, wird die Zeile im selben Zug auf `"aus"` gestellt.
- **Einschaltwert `"an"`** — nach der Durchsicht durch M8.ersatz-m3 und der DSFA (Art. 35, Konzept v7 §0 Q1). Vorher nicht.
- **F2b (Zahl der Vorgänge im Lohn-Profil) ist GESTRICHEN** (Entscheid des Inhabers: P2 NEIN). Es gibt keinen Unterschlüssel, keinen Zähler, keine Lesung.

## Warum

Konzept v7 §4 „F2+ · Brouillon et Josan“: ein Vorschlag für den eigenen Bericht, aus den eigenen Spuren im Cockpit — nur gezeigt, nie geschrieben; die Person übernimmt mit einem Griff („Übernehmen“), oder nicht. Eigener Schalter, damit der Vorschlag unabhängig vom Modul ein- und ausgeschaltet werden kann, ohne Deploy.

## AUS (Schlüssel fehlt, `"aus"` oder ein anderer Wert)

- Die vier F2-RPC lehnen ab (`42501` „Der Vorschlag ist ausgeschaltet“); nichts wird gelesen oder geschrieben.
- Client: „Mein Tagesbericht“ wie gestern, kein Panel, keine Marke, keine Anfrage an den Server.

## AN (`"an"`, und `tagesbericht:modul` = `"an"`)

- **Nur das eigene Büro-Konto** (`tagesbericht_konto()` = `buero`). Die Leitung (Geschäftsführung, Administrator, `sonder.vollzugriff`) bekommt `42501`: sie liest keinen Vorschlag, keine Zahl, keine Marke. Kein Profil-Parameter, nirgends.
- **`tagesbericht_vorschlag_lesen(p_datum)`**, heute bis heute − 7 (Berlin), sonst `22023`. Nur **Zahlen**:
  - `letzter_tag` — der eigene letzte Tag vor `p_datum` (≤ 14 Tage) mit „Geplant“: Datum und Zahl der Aufgaben (den Text liest der Client aus dem eigenen Bericht);
  - `verlauf` — die eigenen Vorgänge des Tages im Verlauf (`event_log`, Autor vom Server gesetzt), je (Profil, Bereich): Anzahl, höchstens 3 Aktionen (Kennung + Anzahl), `thema_id` wenn die GF den Bereich einer Aufgabe zugeordnet hat, die die Person an dem Tag hält. **Nie** ref, details, vorher/nachher, Grund, Name, Uhrzeit. Bereiche und Profile in **geschlossener Liste** (ohne Lohn, ohne Abwesenheiten, ohne Anträge, ohne Personalakte, ohne Stundenbestätigung, ohne Chat/Benachrichtigungen, ohne system/app/assistent). **Aktionen per Zulassung (r1):** gezählt und genannt wird eine Aktion NUR, wenn ihre Kennung in der geschlossenen Liste `v_aktionen` steht (26 Kennungen, alle ohne Lohnbezug; Zwilling im Client `VORSCHLAG_AKTIONEN` in `src/modules/tagesbericht/vorschlag.js`, zeichengleich). Jede andere Kennung — unbekannt, neu, aus einem anderen Modul, oder mit lohn/urlaub/abwesenheit/krank/zeit/zeiterfassung/stundenzettel/zeitbefund/vorschuss/abzug — wird nie gezählt und nie angezeigt. Liste: schicht_geaendert, schicht_zugewiesen, schicht_entfernt, schicht_status_geaendert, woche_angelegt, woche_kopiert, plan_kasten_freigegeben, plan_kasten_uebernommen, plan_vorschlag_uebernommen, artikel_angelegt, artikel_geaendert, ausgabe_gebucht, rueckgabe_gebucht, aufgabe_angelegt, aufgabe_geaendert, aufgabe_status_geaendert, problem_gemeldet, problem_erledigt, projekt_angelegt, projekt_geaendert, fahrzeug_geaendert, fahrt_angelegt, dokument_erfasst, befund_angelegt, nichtkonformitaet_erfasst, kette_schritt_erledigt. Leistungsnachweise sind auf Entscheidung des Eigentümers (Vorsicht P2) ausgeschlossen: keine Kennung `ln_*`, weder Bereich `ln` noch Profil `lnb`. Erweitern = neue Migration + Client-Zwilling. `null` = „nicht gelesen“: Journal aus (`verlauf:ganz = "aus"`) oder nicht in der Tabelle (`verlauf` ≠ `tables`/`dual`);
  - `auftragsbuch` — Zahl der eigenen Josan-Aufträge, an dem Tag „erledigt“ (ohne bloßes „zeigen“), nur wenn `smart.auftragsbuch_server = "ein"`; sonst `null`. Nie ein Titel.
  - Tag mit Status Urlaub / Krank / Frei (aus dem Bericht selbst, nie aus dem Urlaubs- oder Abwesenheitsmodul) → `{ gesperrt: true }`, nichts sonst gelesen.
  - Abgewählt (Art. 21) → `{ abgewaehlt: true }`, nichts gelesen.
  - Nichts wird gespeichert, der Aufruf wird nicht protokolliert.
- **Herkunft** (`tagesbericht_eintraege.herkunft`): „vorgeschlagen“ am Bildschirm (nur Client), nach dem Speichern „aus Vorschlag“ (`vorschlag`, `vorschlag_bearbeitet`, `geplant_uebernommen`) über `tagesbericht_herkunft_setzen`. Keine Version, keine Korrektur. Die Leitung sieht die Marke nie (`tagesbericht_tag_json` unverändert).
- **Widerspruch (Art. 21)**: „Vorschlag abschalten“ = `tagesbericht_vorschlag_abwahl(true)`; ändert nur `tagesbericht_personen.vorschlag_aus`.
- **Kein Sprachmodell** (§0 Q7): kein Text des Berichts geht an ein Modell; der Vorschlag ist regelbasiert.
- **Lohn: kein Bezug.** Keine Tabelle, keine Funktion von Lohn, Urlaub, Abwesenheit, Zeitbefund oder Stundenzettel wird gelesen oder geschrieben (Bank ⑨ prüft den Text der Migration).
- **Kein neues Recht**, kein Eintrag in `role_permissions`; keine Zeile in `event_log` oder `app_state`.

## Hinweis Produktion (Stand der Karte, nicht geändert)

In der Produktion steht `read_from["verlauf"] = "kv"` und `read_from["verlauf:ganz"] = "aus"` (Hotfix 15.11), `smart.auftragsbuch_server` fehlt. Mit F2 „an“ zeigt das Panel dort also nur den letzten Tag; „Aus dem Cockpit“ und „Josan“ stehen auf „nicht gelesen“ — nie „0“. Dieser Lot ändert keinen dieser Schlüssel. `verlauf:ganz` steht nicht in `ETAT-CIBLE.json` (Client-Schlüssel des Hotfix); F2 liest ihn jetzt auch am Server — Punkt für M8.

## Beweise

- `src/modules/tagesbericht/__tests__/vorschlag-pglite.test.js` — ⓪ ohne Migration 42883, ohne Schlüssel / ohne Modul 42501; ① anon / Mitarbeiter / inaktiv / GF 42501; ② kein Profil-Parameter, J−8 / Zukunft / null 22023; ③ nur Zahlen, Berliner Tag, geschlossene Listen, je ein Fall pro ausgeschlossenem Fragment (lohn … abzug), „ln_eingereicht wird nicht gezählt“, „unbekannte Kennung NICHT gezählt“, nie ein anderer, nie ref/details/Name/Uhrzeit; ④ Krank/Urlaub/Frei gesperrt ohne `event_log` zu lesen, Journal aus → null; ⑤ Auftragsbuch; ⑥ Art. 21; ⑦ Herkunft; ⑧ `event_log` / `app_state` unverändert; ⑨ Tabellen und interne Funktionen direkt 42501, Rechte, Text der Migration; ⑩ Hin / Rück / Wieder-hin.
- `src/modules/tagesbericht/__tests__/vorschlag-admission.test.js` — Zulassungslisten Server = Client zeichengleich (Domänen, Profile, Aktionen); kein zugelassener Code trägt ein Lohn-/Abwesenheits-/Zeit-/LN-Fragment (ln, leistungsnachweis); jeder ist eine bekannte Verlauf-Kennung.
- `src/modules/tagesbericht/__tests__/vorschlag-panel.test.jsx` — Client: die Anzeige nennt nie einen Code außerhalb der Liste; AUS = kein Panel, keine Anfrage; Zahlen, „nicht gelesen“, gesperrt, abgewählt; „Übernehmen“ schreibt nur in den Entwurf, nie einen Status, nie eine Uhrzeit, hängt an; Marke nach dem Speichern.

## Vor dem Einschalten

1. Durchsicht M8.ersatz-m3; DSFA (Art. 35) durch die Geschäftsführung; Datenschutzhinweis (A+) um den Vorschlag ergänzen.
2. Code in Produktion; `20261125280000` auf Staging, dann Produktion.
3. Schalter EIN:

```sql
update public.app_config set value = value || '{"tagesbericht:vorschlag":"an"}'::jsonb where key = 'read_from';
```

4. Sonde (`docs/schalter/sonde-etat-cible.sql`) und `ETAT-CIBLE.json` im selben Zug auf `"an"`.
5. Beobachtung: PostgREST `tagesbericht_vorschlag_lesen`, `tagesbericht_herkunft_*`, `tagesbericht_vorschlag_abwahl`: 200 gut; 42501 Recht / AUS; 22023 Eingabe.

## Rückweg — Wert `"aus"`, nie ein Löschen

```sql
update public.app_config set value = value || '{"tagesbericht:vorschlag":"aus"}'::jsonb where key = 'read_from';
```

- Wirkung: sofort am Server, im Client nach höchstens 5 Minuten.
- **Keine Daten werden entfernt**: `herkunft` und `vorschlag_aus` bleiben und gelten wieder beim Einschalten.
