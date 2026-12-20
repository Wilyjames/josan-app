# Schalter `ln:versand_spur_1204` — Absender und Message-ID im Reiter Verlauf (D-C3-8, M10-C5, 04.12.2026)

Antwort der Eigentümerin: « montrer à l'écran Verlauf l'adresse d'envoi et le message-id ». Schlüssel CLIENT (`read_from`), Standard AUS.
Code: `lnVersandText.js` (`versandSpurAn`), `lnMailRegeln1204.js` (`versandSpur`), 2 Zeilen in `LnVersandSchirm.jsx` (Reiter Verlauf),
`lnVersandDaten.js` liest zusätzlich `internet_message_id` (unsichtbar unter AUS). Keine Migration, keine Edge.

## AUS
Der Reiter Verlauf von gestern, Byte für Byte (Banc `ln-versand-spur-1204-aus` : md5 gegen ecb654f141).

## AN
Unter jeder Versandzeile : « von <Absenderadresse> · Message-ID <…> » (ohne Message-ID, solange keine bekannt ist, z. B. bei einem Fehler).

## Kontrolle (M3, Staging)
Schlüssel AN → Projekte › LN-Versand › Verlauf : jede Zeile nennt die Absenderadresse und die Message-ID.

## Rückweg
Schlüssel AUS (sofort). Nichts wird gespeichert.
