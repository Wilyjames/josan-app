# Schalter `ln:mail_einzeln_1223` : die LN in Ordnung gehen raus, auch wenn ein anderer derselben Woche noch wartet (23.12.2026, S5-LAGE)

Entschieden am 23.12.2026 (`DECISIONS-1223.md`, « LN dans l'ordre, même si un autre de la semaine manque : oui »).
Schlüssel SERVER (`read_from`, gelesen von der Edge `ln-mail`), Standard AUS. Keine Migration. **Edge `ln-mail` neu ausrollen**, nach der Pose von P4/P5.
Code: `src/modules/projekte/lnVersand/lnMailRegeln1204.js` (`einzelnTeilen`), `lnMailLage.js`, `supabase/functions/ln-mail/kern.js` (`versandVorbereiten`), `index.ts` (`versenden`).

## AUS (fehlt, « aus », jeder andere Wert als « an »)
Wie heute: hat ein freigegebener LN keine Nummer oder keine Unterschrift des LN-Managements, wartet die ganze Woche.

## AN
- Die LN in Ordnung gehen raus. Der andere wartet, die Glocke sagt welcher und was ihm fehlt. Ist es nachgetragen, geht er allein raus, genau einmal.
- Sind alle LN der Woche betroffen, geht nichts raus, wie heute.
- Das Ja einer Person bleibt nötig wie heute: nichts geht ohne Ja von selbst raus.
- Eine Wiederholung nach einem Fehler behält ihren genauen Inhalt; sie wird nie geteilt.
- Wirkt nur mit `ln:mail_nummer_pflicht_1204` oder `ln:mail_signatur_pflicht_1204`.

## Kontrolle
`src/modules/projekte/lnVersand/__tests__/ln-mail-einzeln-1223-pglite.test.js` (echte Edge, PGlite, Microsoft nachgestellt, erfundene Daten).

## Rückweg
Schlüssel AUS (sofort). Nichts wird gespeichert außer der Glocke.
