# Schalter `ln:mail_signatur_pflicht_1204` — kein Büro-LN ohne Unterschrift des LN-Managements per E-Mail (C1-D2, M10-C5, 04.12.2026)

Entscheidung M10 pt 8 (DECISIONS-M10-1204.md): « le serveur refuse l'envoi d'un LN Büro sans signature bureau (même règle que l'écran) ».
Defekt C1-D2: die Regel « Unterschrift vor Freigabe » prüft nur der Client (`projektBuero.js#bueroFreigabeErlaubt`) ; ein LN, dessen
Freigabe ohne Unterschrift geschrieben wurde, ginge per E-Mail raus. Schlüssel SERVER (`read_from`, Edge `ln-mail`), Standard AUS.
Migration `20261204202020_ln_mail_signatur_1204.sql` (neue Funktion `public.ln_mail_buero_signiert(text[])`, nur Lesen, SECURITY DEFINER,
search_path '', nur service_role) ; Inverse `supabase/rollback/20261204202020_ln_mail_signatur_1204_inverse.sql`.
Code: `lnMailRegeln1204.js#lnsOhneSignatur`, `kern.js#versandVorbereiten`, `index.ts#versenden`. **Migration posieren + Edge `ln-mail` neu ausrollen** (M3).

## AUS
Wie gestern (die Funktion wird nicht aufgerufen).

## AN
Vor jedem Versand (Jetzt versenden, Erneut senden, Termin, Wiederaufnahme) liest der Server, welche LN eine Unterschrift der Zone
`ln_management` tragen (gleiche Regel wie der Bildschirm). Fehlt sie bei einem LN eines Projekts mit « Unterschrift vor Freigabe »
(Standard ; nur `unterschrift_vor_freigabe = false` hebt es auf), geht NICHTS raus : Meldung `ohne_signatur`, Glocke
« LN ohne Unterschrift — nicht gesendet » an das LN-Management (zurückgezogen beim nächsten erfolgreichen Versand derselben Periode).
Die Vorschau prüft die Unterschrift nicht (sie zeigt den Text ; der Versand entscheidet).

## Kontrolle (M3, Staging)
Schlüssel AN → Test-LN ohne Unterschrift freigeben (nur über die Datenbank möglich, der Bildschirm verhindert es) → « Jetzt versenden » :
Meldung, keine Mail, Glocke. Unterschriebenes LN : Versand wie gestern.

## Rückweg
Schlüssel AUS (sofort). Nichts wird gespeichert außer der Glocke.
