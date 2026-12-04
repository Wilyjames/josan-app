# Schalter `ln:nummer_kopf_1204` — LN-Nummer F/K/L/M im Kopf des LN (M10 pt 53, M10-C5, 04.12.2026)

Entscheidung M10 pt 53 : « Le numéro F/K/L/M apparaît dans l'en-tête du document LN (même numéro qu'objet, fichier, journal). »
Heute steht die Nummer in `dok.lnNummer` (vom Server gezogen), der Kopf der Vorlage liest aber das Feld `lnNr` (« Bleibt leer: die Nummer
vergibt das Büro »), das niemand füllt → leer am Bildschirm und im PDF. Datei von M13 (`lib/dokument/objekt.js#dokumentFeld`, eine
Lesestelle für Bildschirm, Kundenmodus und PDF) : minimale Korrektur. Schlüssel CLIENT (`read_from`, gelesen über den reinen Leser
`lib/schalterKarte.js`), Standard AUS. Code : `src/lib/dokument/lnNummerKopf1204.js`. Keine Migration, keine Edge, kein neues Element.

## AUS
Wie gestern (Banc `ln-nummer-kopf-1204` ; Suite lib/dokument 72 Dateien grün).

## AN
Ein leeres / fehlendes Feld `lnNr` liest sich als die LN-Nummer (Form F-2026-0001) ; ein eingetragener Wert hat Vorrang ; andere Felder
unverändert. Nur Anzeige und neu erzeugte PDFs : bereits abgelegte PDFs bleiben, wie sie sind.

## Kontrolle (M3, Staging)
Schlüssel AN → Büro-LN mit Nummer öffnen → Kopf « Leistungsnachweis - Nr.: F-… » ; Freigabe → PDF trägt dieselbe Nummer.

## Rückweg
Schlüssel AUS (sofort). Nichts wird gespeichert.
