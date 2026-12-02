# Schalter `lexoffice:schluessel_app_1202` (Server und Client) — Lexoffice-API-Schlüssel in der App

02.12.2026, M9, Los „lexoffice-schluessel-app“ (Wunsch der Inhaberin über M3: den Lexoffice-Schlüssel **selbst in der
App** eingeben statt im Supabase-Dashboard). **Standard AUS** (fehlt in `read_from`).

Migration `20261202000700_lexoffice_schluessel_app.sql` (nur neue Funktionen, keine Tabelle, kein Recht auf Bestehendes),
Inverse `supabase/rollback/20261202000700_lexoffice_schluessel_app_inverse.sql`. Edge Function
`supabase/functions/lexoffice-tankbeleg/` ab **kern 2026-12-02.5**. Anzeige `src/modules/kraftstoff/lexofficeSchluessel.js`
+ `components/LexofficeSchluessel.jsx` (Leitstand → Belege, unten). Bänke: `src/__tests__/lexoffice-schluessel-app-1202/`
(PGlite + Kern), `src/modules/kraftstoff/__tests__/lexoffice-schluessel.test.jsx` (Bildschirm, AUS = Byte für Byte),
`src/modules/kraftstoff/__tests__/lexoffice-schluessel-320-chromium.test.js` (Chromium, 320 px).

## Was geschieht
- **Nur schreiben, nie zurücklesen.** Der Schlüssel liegt verschlüsselt im **Vault**, Name **`lexoffice_api_schluessel`**
  (neu; der Vault-Eintrag `lexoffice_tankbeleg_schluessel` = Service-Schlüssel für pg_net bleibt unberührt). Die App
  bekommt nur zurück: gesetzt ja/nein, die **letzten 4 Zeichen**, das Änderungsdatum.
- RPCs (Geschäftsführung, Administrator — Recht `sonder.vollzugriff`, am Server geprüft; sonst **42501**; Schlüssel AUS →
  **55000**):
  - `lexoffice_schluessel_setzen(p_schluessel)`: getrimmt, 16–256 sichtbare ASCII-Zeichen, kein Leerzeichen (sonst
    **22023**); beim ersten Mal `vault.create_secret`, danach `vault.update_secret`. Antwort `{gesetzt, endet_auf, geaendert_am}`.
  - `lexoffice_schluessel_status()`: `{gesetzt, endet_auf, geaendert_am}`, sonst nichts.
  - `lexoffice_schluessel_loeschen()`: der Wert wird **leer** (die Vault-Zeile bleibt) → Testbetrieb (trocken).
- `lexoffice_api_schluessel_lesen()`: der Wert, **nur für `service_role`** (die Edge Function); Schlüssel AUS → `null`.
- **Edge Function (kern 2026-12-02.5):** `LEXOFFICE_API_KEY` der Edge hat **Vorrang**. Ist sie leer, liest die Funktion den
  Schlüssel aus der App (RPC oben, mit ihrem Service-Client). Beide leer → **Modus TROCKEN** wie bisher (kein Netzaufruf).
  RPC fehlt (Migration nicht eingespielt / Inverse gespielt) → wie „kein App-Schlüssel“. Jeder andere Lesefehler bricht
  den Lauf **vor** dem Abholen ab (keine Zeile wird abgeholt oder als `trocken` markiert).
- Der Wert erscheint **nie**: nicht in einer Antwort (nur 4 Zeichen), nicht in einer Tabelle außer dem Vault, nicht in
  Fehlermeldungen, Protokollen oder im Browser-Speicher. Spur (wer, wann, was — nie der Wert): die Beschreibung des
  Vault-Eintrags, `{"quelle":"app","aktion":"gesetzt|entfernt","von":<Profil-ID>,"am":<Zeit>}`.

## Anzeige (gleicher Schlüssel, Client)
Leitstand → Belege, ganz unten, nur für **Geschäftsführung und Administrator**: Block „LEXOFFICE — API-SCHLÜSSEL“ mit
- Statuszeile: „Schlüssel gesetzt (…1234), geändert am 02.12.2026, 14:05“ oder „Kein Schlüssel – Testbetrieb (trocken)“;
- Feld „Neuer API-Schlüssel“ (Passwortfeld) und Knopf **„Speichern“** — das Feld wird beim Speichern sofort geleert;
- **„Schlüssel entfernen“** (mit Rückfrage), nur wenn ein Schlüssel gesetzt ist.
AUS: der Bildschirm von gestern, Byte für Byte, keine Abfrage. Andere Rollen sehen den Block nie.

## Geste für M3 (Reihenfolge)
1. Migration `20261202000700_lexoffice_schluessel_app.sql` einspielen (Staging zuerst).
2. Edge Function neu deployen (kern 2026-12-02.5):

       npx supabase functions deploy lexoffice-tankbeleg --project-ref <ref> --no-verify-jwt --use-api

   (`--no-verify-jwt` Pflicht: Aufruf aus pg_net, siehe `lexoffice-tankbeleg-1201.md`.) Reihenfolge Migration → Funktion
   ist die sichere; umgekehrt schadet es nicht (RPC fehlt = kein App-Schlüssel = Verhalten von gestern).
3. Schlüssel einschalten: `read_from["lexoffice:schluessel_app_1202"] = "an"` (Server und Anzeige zugleich).
4. Voraussetzungen von `lexoffice-tankbeleg-1201.md` bleiben (Vault `lexoffice_tankbeleg_schluessel`, `edge_url`,
   `kraftstoff:lexoffice_1201`, `kraftstoff:lexoffice_status_1201`).

## Die Inhaberin gibt den Schlüssel ein
1. In Lexware Office den Public-API-Schlüssel erzeugen bzw. kopieren (derselbe Schlüssel, der sonst als
   `LEXOFFICE_API_KEY` ins Dashboard käme).
2. In der App als Geschäftsführung/Administrator: Kraftstoff → Leitstand → Belege → ganz unten „LEXOFFICE — API-SCHLÜSSEL“.
3. Schlüssel ins Feld einfügen → **Speichern**. Die Zeile zeigt „Schlüssel gesetzt (…xxxx), geändert am …“ (die letzten 4
   Zeichen zum Vergleichen). Ab dem nächsten Tick (≤ 5 min) sendet die Funktion echt — **sofern** in der Edge kein
   `LEXOFFICE_API_KEY` gesetzt ist (der hätte Vorrang) und `LEXOFFICE_MODUS` nicht `trocken` ist.
4. Schlüssel wechseln: einfach den neuen eingeben und speichern (überschreibt den alten).
5. Belege, die schon als „Testlauf“ (`trocken`) markiert sind, gehen nur über „Erneut an Lexoffice freigeben“ hinaus.

## Entfernen
- In der App: „Schlüssel entfernen“ → bestätigen. Der Wert ist leer, die Funktion läuft im Testbetrieb (trocken), solange
  auch die Edge keinen `LEXOFFICE_API_KEY` hat.
- Ganz abschalten: `read_from["lexoffice:schluessel_app_1202"] = "aus"` — sofort: der Block verschwindet, die RPCs
  antworten 55000, die Funktion liest den App-Schlüssel nicht mehr (Edge-Secret oder trocken). Der Wert bleibt im Vault.
- Den Vault-Eintrag selbst löscht **nur** die Inhaberin, von Hand (Dashboard → Vault, `lexoffice_api_schluessel`); weder
  die App noch die Inverse löschen ihn.
- Inverse (Akt von M3, nie automatisch): verweigert (55000), solange der Schlüssel `an` ist; entfernt nur die neuen
  Funktionen, nicht den Vault-Eintrag. Danach muss die Funktion nicht neu deployt werden.

## Restrisiken
- Der Schlüssel reist einmal im Klartext vom Browser zur RPC (HTTPS, PostgREST). Supabase protokolliert Parameter von
  RPC-Aufrufen standardmäßig nicht (`log_statement = none`, Parameter nicht in Fehlerprotokollen); wer auf dem Projekt
  `log_statement = all` oder pgaudit für Funktionsaufrufe einschaltet, könnte den Wert in den Postgres-Logs sehen.
- `geaendert_am` stammt aus der Spur im Vault; wird der Eintrag im Dashboard von Hand geändert, zeigt die App das
  Datum des Vault-Eintrags (`updated_at`).
- Der Vault leert mit `vault.update_secret(id, '')` den Wert (leerer Text, verschlüsselt); der Banc simuliert den Vault
  (PGlite hat ihn nicht) mit der Signatur von `supabase_vault`.
