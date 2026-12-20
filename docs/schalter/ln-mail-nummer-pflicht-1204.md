# Schalter `ln:mail_nummer_pflicht_1204` — kein LN ohne Nummer per E-Mail (D-C3-5 / C1-D3, M10-C5, 04.12.2026)

Antwort der Eigentümerin: « REFUSER l'envoi d'un LN sans numéro, message clair à l'écran + cloche au LN-Management (poser la lettre F/K/L/M) ».
Schlüssel SERVER (`read_from`, gelesen von der Edge `ln-mail`), Standard AUS (fehlt). Code: `src/modules/projekte/lnVersand/lnMailRegeln1204.js`
(`lnsOhneNummer`), `supabase/functions/ln-mail/kern.js` (`versandVorbereiten`, Parameter `regeln`), `index.ts` (`versenden`, MELDUNG `ohne_nummer`).
Keine Migration. **Edge `ln-mail` neu ausrollen** (M3).

## AUS (fehlt, « aus », jeder andere Wert als « an »)
Wie gestern: ein LN ohne Nummer geht raus (Betreff ohne « [LN …] », Datei « LN-<id>.pdf »). Banc `offenbach-mail-1204-c5-antworten-pglite`
« AUS » : gleiche Graph-Nachrichten und Antworten für die drei Projekte.

## AN
Enthält ein Versand (Jetzt versenden, Erneut senden, Termin, Vorschau) ein freigegebenes LN ohne Nummer F/K/L/M-JJJJ-NNNN, geht NICHTS raus:
Antwort `{ ok:false, grund:"ohne_nummer", meldung }` (rot im Reiter Verlauf), Glocke « LN ohne Nummer — nicht gesendet » an das LN-Management
(dispo:lnb), mit dem Hinweis, den LN-Buchstaben des Projekts zu setzen; sie wird beim nächsten erfolgreichen Versand derselben Periode zurückgezogen.
Achtung (C1-D3, offen): ein LN, das ohne Nummer geboren wurde, bekommt sie nicht nachträglich, wenn der Buchstabe später gesetzt wird.

## Kontrolle (M3, Staging)
Schlüssel AN → Testprojekt ohne Buchstaben, ein LN freigeben → « Jetzt versenden » : Meldung, keine Mail, Glocke beim LN-Management.
Projekt mit Buchstaben : Versand wie gestern.

## Rückweg
Schlüssel AUS (sofort). Nichts wird gespeichert außer der Glocke.
