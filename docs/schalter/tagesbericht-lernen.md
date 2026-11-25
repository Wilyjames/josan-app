# tagesbericht:lernen

**Schlüssel:** `app_config.read_from["tagesbericht:lernen"]` — nur der Wert `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS**. Wirkt nur zusammen mit `read_from["tagesbericht:modul"] = "an"` (`docs/schalter/tagesbericht-modul.md`): fehlt einer der beiden, ist alles AUS.
**Leser:**
- Server, G3: `public.tagesbericht_lernen_an()` (Migration `supabase/migrations/20261125230000_tagesbericht_lernen.sql`), über `public.tagesbericht_lernen_konto()` von jeder Lern-RPC gelesen: `tagesbericht_lernen_lesen`, `tagesbericht_lernen_annehmen`, `tagesbericht_lernen_ablehnen`.
- Client: `src/modules/tagesbericht/schalter.js` (`tagesberichtLernenAn()` = `tagesberichtAn()` und `schalterAn("tagesbericht:lernen")`) → Reiter „Vorschläge“ in „Tagesberichte · Team“ (`components/TagesberichteTeam.jsx`, `components/LernVorschlaege.jsx`).
**Eintrag:** `docs/schalter/ETAT-CIBLE.json` (der Schlüssel wird von einer Migration gelesen).
**Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261125230000_tagesbericht_lernen_inverse.sql`.
**Vertrag für den Client:** `docs/tagesbericht/VERTRAG-STUFE-A.md` §2 quater.

## Stand bei der Lieferung

- Im Repository: der Schlüssel steht in KEINER Migration und in keinem Seed → jede frische Datenbank ist **AUS**.
- **Bei der Setzung bleibt er AUS.** `ETAT-CIBLE.json` steht auf `null` (= AUS, Schlüssel fehlt); setzt M8 bei der Setzung ausdrücklich `"aus"`, wird die Zeile im selben Zug auf `"aus"` gestellt.
- **Einschaltwert `"an"`** — erst nach der Durchsicht (M3 / M8.ersatz-m3) und wenn der Datenschutzhinweis (Art. 13) den Zweck nennt: „wiederkehrende Texte einer Funktion werden der Geschäftsführung als feste Aufgabe vorgeschlagen; nie je Person“ (T6 §6).
- Eine Migration, gesetzt von M8 allein (zuerst Staging): `20261125230000`.

## Warum

Konzept v7 §4 G (Apprentissage), Achse T6 §2.4: was sich in den Berichten einer Funktion wiederholt, soll die Geschäftsführung mit einem Griff als feste Aufgabe übernehmen können — statt dass es jeden Tag neu geschrieben wird. Nichts entsteht von selbst. Ein eigener Schalter, damit das Lernen unabhängig vom Modul ein- und ausgeschaltet werden kann, ohne Deploy.

## AUS (Schlüssel fehlt, `"aus"` oder ein anderer Wert)

- `tagesbericht_lernen_lesen`, `tagesbericht_lernen_annehmen`, `tagesbericht_lernen_ablehnen` lehnen ab (`42501` „Lernvorschläge sind ausgeschaltet“); nichts wird gelesen oder geschrieben.
- Client: „Tagesberichte · Team“ wie gestern — dieselben Reiter (dieselben Objekte), kein „Vorschläge“, keine Lern-Anfrage an den Server.

## AN (`"an"`, und `tagesbericht:modul` = `"an"`)

- **Wer:** die Leitung (`sonder.vollzugriff`, bestehendes Recht: Geschäftsführung und Administrator) **liest**; **entscheiden** darf, wer dazu das Recht `sonder.tagesbericht_lernen_entscheiden` hat (Rechte-Katalog, Standard master + chefin, gesät an Geschäftsführung und Administrator — „master hat immer alles“, 27.10; im Code nie ein Rollenname, Rechte-Regel ③); ohne das Recht sieht man die Vorschläge ohne Knöpfe. Das Recht allein öffnet nichts ohne die Leitung. Jedes Büro-Konto — der **Teamleiter** eingeschlossen (Entscheid des Inhabers 25.11 „Teamleiter ne lit plus“) —, Mitarbeiter, inaktive Konten, anon: `42501`.
- **Vorschlag** (berechnet im Client, `src/modules/tagesbericht/lernen.js`, rein): Texte aus *Erledigt* und *Geplant* der letzten 28 Tage, je Zeile, normalisiert (Groß/Klein, Leerzeichen, Satzzeichen, Akzente, Umlaute ä→ae, Ziffern); **je Funktion** gruppiert; Schwelle = der bestehende Detektor aus `koordination/logic.js` (`istWiederkehrend`: 3 verschiedene Tage in 28). **Nie vorgeschlagen, nie gespeichert:** Texte mit **Betrag** (Ziffer + €/EUR/Euro, €/EUR + Ziffer, Dezimalpreis „12,50“, Geld-Wort `GELD_SCHLUESSEL`), mit **Namen** (Namen der Konten der App; Anrede + Großbuchstabe; E-Mail), zu kurz (< 2 Wörter), zu lang (> 120 Zeichen); schon feste Aufgabe der Funktion; schon entschieden.
- **Nie je Person:** kein Vorschlag trägt eine Person, einen Autor oder eine Zahl je Person; bei weniger als 2 Autoren zeigt er weder Tage noch Anzahl.
- **„Als Thema übernehmen“** (`tagesbericht_lernen_annehmen`): Titel (änderbar, 1–120, kein Betrag) → die bestehende Op `thema` von `tagesbericht_stamm_schreiben` (neue Aufgabe, gilt ab heute, letzte Position + 1), dann der Entscheid — alles oder nichts.
- **„Ablehnen“** (`tagesbericht_lernen_ablehnen`): Grund **Pflicht** (3–300 Zeichen); der Vorschlag (gleicher normalisierter Text + gleiche Funktion) kommt **nie wieder**.
- **Gespeichert** (`tagesbericht_lernentscheide`): Funktion, Empreinte des Textes (nie der Text), Entscheid, Grund, Aufgabe, Spur `leitung`, Datum — nie eine Kennung eines Kontos. Nie gelöscht.
- **Keine Glocke, kein Badge**; keine Zeile in `event_log` oder `app_state` (außer dem, was die Op `thema` ohnehin tut).
- **Lohn: kein Bezug.** Keine Tabelle, keine Funktion von Lohn, Urlaub, Abwesenheit, Zeitbefund oder Stundenzettel wird gelesen oder geschrieben.
- **Kein neues Recht**, kein Eintrag in `role_permissions`.

## Beweise

- `src/modules/tagesbericht/__tests__/lernen-pglite.test.js` — ⓪ ohne Schlüssel / ohne Modul 42501; ① anon / Mitarbeiter / Büro / Teamleiter / inaktiv 42501; ② das Recht entscheidet (GF und Administrator gesät; ohne Recht 42501; Recht ohne Leitung 42501; nur einmal gesät); ③ annehmen (Op `thema`, Refus je Motiv, Betrag im Titel, alles oder nichts); ④ ablehnen (Grund Pflicht, kommt nie wieder); ⑤ keine Person; ⑥ Rechte, RLS, Text; ⑦ Hin / Rück / Wieder-hin.
- `src/modules/tagesbericht/__tests__/lernen.test.js` — Normalisierung, ein Fall je ausgeschlossenem Motiv, Schwelle (importiert), je Funktion, nie je Person, entschieden = nie wieder.
- `src/modules/tagesbericht/__tests__/lernen-vorschlaege.test.jsx` — Schlüssel AUS = Team-Ansicht von gestern; Reiter, Gesten, 44 px, Grund Pflicht; Repository.

## Vor dem Einschalten

1. Durchsicht M3 / M8.ersatz-m3 (DSGVO/BetrVG: automatisierte Auswertung von Berichten, nur je Funktion).
2. Datenschutzhinweis (Art. 13) nennt den Zweck.
3. Code in Produktion; `20261125230000` auf Staging, dann Produktion.
4. Schalter EIN:

```sql
update public.app_config set value = value || '{"tagesbericht:lernen":"an"}'::jsonb where key = 'read_from';
```

5. Sonde (`docs/schalter/sonde-etat-cible.sql`) und `ETAT-CIBLE.json` im selben Zug auf `"an"`.

## Rückweg — Wert `"aus"`, nie ein Löschen

```sql
update public.app_config set value = value || '{"tagesbericht:lernen":"aus"}'::jsonb where key = 'read_from';
```

Die Entscheide bleiben (eine abgelehnte Zeile kommt auch nach dem Wiedereinschalten nicht wieder); übernommene Aufgaben bleiben im Stamm (dort wie jede Aufgabe beendbar).
