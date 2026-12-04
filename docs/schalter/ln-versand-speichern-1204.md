# Schalter `ln:versand_speichern_1204` — Einstellungen des LN-Versands speichern (D-C2-4, M10-C5, 04.12.2026)

Defekt D-C2-4 (C2, Passage Chromium, in SQL bewiesen) : die Leitung kann KEINE Einstellung eines Projekts im LN-Versand speichern
(Zuständig, Empfänger, Zeitplan) : « Keine Berechtigung. ». Ursache : der Bildschirm schreibt per PostgREST-Upsert ; PostgREST setzt jede
gesendete Spalte, auch `projekt_key`, in « ON CONFLICT … DO UPDATE SET » ; die Migration 20261203001200 gibt auf `projekt_key` kein
UPDATE-Recht → 42501. Folge : « Jetzt versenden » → « Kein Absender bereit ».
Schlüssel CLIENT (`read_from`), Standard AUS. Code : `lnVersandText.js#versandSpeichernAn`, `lnVersandDaten.js#einstellungenSpeichern`.
Keine Migration (das Recht wird NICHT erweitert), keine Edge.

## AUS
Wie gestern (Upsert ; Banc `ln-versand-speichern-1204` : gleicher Aufruf).

## AN
Update der Zeile OHNE `projekt_key` ; gibt es die Zeile nicht, Insert mit `projekt_key` (Recht vorhanden) ; Insert-Konflikt (gleichzeitig
angelegt) → noch einmal Update. Beweis in SQL (PGlite, als Leitung) : Upsert 42501, Update und Insert erlaubt.

## Kontrolle (M3, Staging)
Schlüssel AN → als Leitung im LN-Versand eines Projekts « Zuständig » wählen → gespeichert, keine Fehlermeldung.

## Rückweg
Schlüssel AUS (sofort). Gespeicherte Einstellungen bleiben.
