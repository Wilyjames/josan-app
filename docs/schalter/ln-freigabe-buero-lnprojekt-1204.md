# Schalter `ln:freigabe_buero_lnprojekt_1204` — Unterschrift des Büros vor der Freigabe, auch für LN aus dem Plan (D-C2-5, M10-C5, 04.12.2026)

Entscheidung M10 pt 55 : « règle d'or : signature bureau avant Freigabe, rétablie à l'écran ET au serveur ». Defekt D-C2-5 (C2, am Bildschirm
gesehen) : ein Büro-LN, der aus dem Plan entsteht (`lnProjekt` gesetzt, noch ohne `variante`), ließ sich OHNE Unterschrift freigeben —
`projektBuero.js#bueroFreigabeRefus` erkannte den Büro-LN nur an Vorlage, `variante` (erst bei der Unterschrift gesetzt) oder am Projekt,
das `DokumentAnsicht.jsx` nicht übergibt. Datei von M13 : minimale Korrektur (eine Bedingung). Serverseite : `ln:mail_signatur_pflicht_1204`.
Schlüssel CLIENT (`read_from`), Standard AUS. Code : `src/modules/ln/lnBuero1204.js`, eine Zeile in `projektBuero.js`. Keine Migration, keine Edge.
Kein neues Bildschirmelement (die Ablehnung erscheint in der bestehenden Meldung der Freigabe).

## AUS
Wie gestern.

## AN (zusammen mit `ln:projekt_buero_1203`)
Ein Dokument mit `lnProjekt` gilt für die Freigabe-Garde als Büro-LN : « Zur Unterschrift freigeben » wird abgelehnt
(`unterschrift_vor_freigabe`, gleicher Text wie heute für Büro-LN), solange die Zone « ln_management » nicht unterschrieben ist.
Ein Projekt mit `unterschrift_vor_freigabe = false` bleibt ausgenommen, wenn der Aufrufer es übergibt.

## Kontrolle (M3, Staging)
Schlüssel AN → LN aus dem Plan eines Büro-Projekts öffnen → « Zur Unterschrift freigeben » ohne Unterschrift : abgelehnt ; nach der Unterschrift : erlaubt.

## Rückweg
Schlüssel AUS (sofort). Nichts wird gespeichert.
