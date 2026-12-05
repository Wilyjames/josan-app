# Schalter `netz:linien_icon_1205` — Linien-Icons statt Emoji im Netz

05.12.2026, M9 (Los `m9/audit-netz-1205`, Lot E des Netz-Audits, Entscheidung M3 05.12). **Nur Client-Schlüssel**, keine
Migration, daher keine Zeile in `ETAT-CIBLE.json`. Standard AUS (Schlüssel fehlt). Wirkt nur zusammen mit `tagesbericht:netz`.
Nur « an » schaltet ein; fehlend, « aus », « AN », unlesbare Karte: AUS.

## Was AN zeigt
Im Cockpit (Tagesberichte · Team › Abläufe), in « Einstellung testen » und in « Automatik pausieren » stehen statt der Emoji
die Linien-Icons des Hauses (`LinienIcon`, dieselben wie in den Premium-Karten der Integration 5): Überschriften (Was ist das
hier, Wartet auf dich, Läuft gerade, Probleme, Steuern, Was wäre wenn, Messung, Einstellung testen), Status-Banner (Punkt in der
Farbe des Status), Karten « Wartet » und « Probleme », Knöpfe (Ja / Nein, Details, Steuern, Simulieren, Verwerfen,
Zurücksetzen), Stufen, « Wie funktioniert das? », die Rückfragen (Pausieren, Fortsetzen, Nicht mehr verfolgen).
Die Texte bleiben dieselben, ohne Emoji (« Alles erledigt », « Nichts hängt. »).

## Was es nie tut
Keine Lesung, kein Schreiben, kein Server. Die Daten (`netzCockpit.js`, Feld `ic`) ändern sich nicht: die Übersetzung
geschieht beim Zeichnen (`src/modules/tagesbericht/netzLinien.jsx`).

## AUS
Das Cockpit von gestern, Byte für Byte (dieselben React-Kinder, dasselbe DOM; die md5-Bänke der AUS-Szenen bleiben).

## Bänke
`src/__tests__/m9-netz-emoji-1205/` — die echte App unter der exakten Prod-Karte (0801 + `netz:qe_saisie_1202` aus +
`netz:zurueck_garde_1205` an), 390/1280 × hell/dunkel: vorher Emoji sichtbar (Zeuge), nachher keine, Linien-Icons an ihrer
Stelle, derselbe Text, kein Audit-Fehler, keine Konsolenfehler.
