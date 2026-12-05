# Schalter `ln:mail_regeln_1204` — fünf Korrekturen der Edge `ln-mail` (D-C3-1, -2, -3, -4, -7 ; M40-CB, 05.12.2026)

Entscheidung M10 109 (R2 der Relecture C) : die fünf Korrekturen von C3, zuerst OHNE Schlüssel geliefert, kommen unter einen
neuen Schlüssel. Es ist neues Verhalten eines echten Versands an Dritte, keine « nackte Korrektur ».
Schlüssel SERVER (`read_from`), gelesen von der **Edge allein** (`supabase/functions/ln-mail/index.ts` liest die Karte
`read_from`, `regeln1204` in `src/modules/projekte/lnVersand/lnMailRegeln1204.js` → `mailRegeln`, an `kern.js` weitergegeben).
Nur der Wert « an » schaltet ein. Standard AUS. Keine Migration liest ihn → **keine Zeile in `ETAT-CIBLE.json`** (Eintrag in
`ETAT-CIBLE.md`). **Edge `ln-mail` neu ausrollen** (M3, mit den übrigen Edge-Änderungen der Integration C).

## AUS (Schlüssel fehlt oder ≠ « an »)
Die Edge von gestern, Verhalten auf das Byte : Banc `src/modules/projekte/lnVersand/__tests__/offenbach-mail-1204-regeln-aus-pglite.test.js`
spielt jeden der fünf Fälle mit der Edge der nackten Prod 36f731e830 (`git show`) und mit der Edge des Kopfes in vier AUS-Formen
(fehlt, « aus », « true », "") auf demselben PGlite : Antworten, Graph-Nachrichten und -Aufrufe, Glocken, Versandjournal,
Adressstatus, RPC-Aufrufe gleich.

## AN
- **D-C3-1** : ein Projekt ohne eigene Zuständige / Vertretung versendet über die « Zuständig (Standard) » / Vertretung der
  Portée « Standard (alle Projekte) » (`kern.js` `versandVorbereiten`).
- **D-C3-2** : ein Termin, der nicht versenden kann (`kein_absender` / `keine_empfaenger`), läutet beim LN-Management
  (Glocke « LN-Versand nicht möglich », beim nächsten erfolgreichen Versand zurückgezogen) statt still zu scheitern.
- **D-C3-3** : scheitert das Microsoft-Token beim Versand (außer « nicht eingerichtet »), läutet die Fehler-Glocke.
- **D-C3-4** : der Tic nimmt einen gescheiterten Versand nicht wieder auf, wenn jeder seiner LN schon durch ein erfolgreiches
  « Erneut senden » ersetzt ist (kein Doppelversand) ; dessen Glocke wird zurückgezogen.
- **D-C3-7** : ein Testmail mit vorübergehender Störung (429 / 5xx / Netz) ändert den Status der Adresse nicht ; « abgelehnt »
  bleibt der Ablehnung durch Microsoft vorbehalten.
Bancs AN : `offenbach-mail-1204-defauts-pglite.test.js` (die fünf Fälle setzen den Schlüssel AN ; Assertions unverändert).

## Kontrolle (M3, Staging)
Schlüssel AN → Projekt ohne Zuständige mit Standard-Zuständiger : « Jetzt versenden » geht von der Standard-Adresse ;
Empfänger leeren → Termin → Glocke « LN-Versand nicht möglich ».

## Rückweg
Schlüssel AUS (sofort, ohne Neuausrollen). Keine Daten zu entfernen (Glocken bleiben wie jede Glocke).
