# `netz:audit_bild_1205` — Schalter `netz:audit_bild_1205` — Netz-Audit 05.12: Linien-Icons statt Emoji, zwei Schriftstärken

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

Dazu (Audit-Mangel 4) im Cockpit **zwei Schriftstärken je Karte** (400 / `--fw-text`) statt 800/700/900: Überschriften,
Sätze, große Zahlen, leere Zeilen. Diese Stärken stehen im Inline-Stil (also im DOM), deshalb hinter dem Schlüssel; die
übrigen Punkte des Audits (Primärknopf, ≡, Listenwerte, `b`/`strong`) sind reines CSS und gelten ohne Schlüssel.

Dazu der **Hotfix der Inhaberin (05.12)** für die Karte « So entscheidet das Netz »: Lohn wird nur einmal gesagt (die untere
Zeile « Lohn entscheidest immer du. » bleibt, die dritte Spalte « Nur Lohn: immer du » entfällt), « Fragt dich vorher » bekommt
ein Beispiel ohne Lohn (« z. B. Krankmeldung weitergeben »). Nur Anzeige: Stufen, Schlüssel und das Stufen-Abzeichen der Karten
bleiben (`STUFEN_KLAR` in `netzCockpit.js`).

## Was es nie tut
Keine Lesung, kein Schreiben, kein Server. Die Daten (`netzCockpit.js`, Feld `ic`) ändern sich nicht: die Übersetzung
geschieht beim Zeichnen (`src/modules/tagesbericht/netzLinien.jsx`, Stärken: `S_AUDIT` in `NetzCockpit.jsx`).

## AUS
Das Cockpit von gestern, Byte für Byte (dieselben React-Kinder, dasselbe DOM; die md5-Bänke der AUS-Szenen bleiben).

## Bänke
`src/__tests__/m9-netz-emoji-1205/` — die echte App unter der exakten Prod-Karte (0801 + `netz:qe_saisie_1202` aus +
`netz:zurueck_garde_1205` an), 390/1280 × hell/dunkel: vorher Emoji sichtbar (Zeuge), nachher keine, Linien-Icons an ihrer
Stelle, derselbe Text, kein Audit-Fehler, keine Konsolenfehler.
