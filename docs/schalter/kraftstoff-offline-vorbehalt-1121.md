# Schalter `kraftstoff:offline_vorbehalt_1121` — der Bildschirm verspricht offline keinen Erfolg mehr

M8 · NUIT 21.11.2026 · n°189 (entschieden von F3). Messung : `fuelreq-portes-mesure-pglite` @0307ae6ee0 (n°191).

## Worum es geht

Ohne Netz geben die Türen des Mitarbeiters auf `state:fuelreq` die Hand zurück (die Eingabe geht in die Schlange) und der Bildschirm meldet Erfolg — obwohl die Disposition den Eintrag inzwischen geändert hat und der Server beim Netz-Rückkehr **ablehnt**. 7 Fälle, 4 Türen :

| Tür | Disposition dazwischen | Bildschirm (Text) |
|---|---|---|
| belegErgaenzen | Beleg geprüft | « Beleg nachgereicht — danke! » (MeineAnfragen, TankBlattBeleg) |
| maNachtraeglich.anfrageZurueckziehen | a2 freigegeben / a2 abgelehnt | « Anfrage zurückgezogen » (TankNachtraeglich) |
| einreichen (nach Ablehnung) | Ablehnung aufgehoben / aufgehoben und freigegeben | « Offline gespeichert — wird gesendet … » bzw. « Anfrage gesendet … » (KraftstoffAnfrage) |
| anfrageKorrigieren | a2 freigegeben / a2 abgelehnt | « Anfrage korrigiert — die Disposition sieht die neue Fassung » (KraftstoffAnfrage ; TankNachtraeglich « Anfrage korrigiert ») |

Die 2 « umgekehrten » Fälle (belegVerlustMelden, Lesen gefallen : der Bildschirm ist strenger als der Server) : **ohne Wirkung**, kein Los.

## Was geändert wird

Nur Text. Wartet das Schreiben von `state:fuelreq` noch in der Schlange des Geräts (`ausstehendeSchreibungen`), behält der Erfolgstext seinen Wortlaut und bekommt den Vorbehalt : « … — noch nicht beim Server: er prüft, sobald wieder Netz da ist — eine Ablehnung siehst du dann hier ». Keine Sperre, keine Geste entfernt, nichts am Server. Online (Schlange leer) : Text unverändert. `src/modules/kraftstoff/offlineVorbehalt.js` (`mitVorbehalt`) ; fünf Toast-Zeilen ersetzt (keine Zeile eingefügt).

## Zwei Stellungen

`app_config.read_from["kraftstoff:offline_vorbehalt_1121"] = "an"` — nur `"an"`. Fehlt, `""`, `"aus"`, `"ein"`, `true`, `"AN"` → AUS = jeder Text Byte für Byte wie heute.

Einschalten : `update public.app_config set value = value || '{"kraftstoff:offline_vorbehalt_1121": "an"}'::jsonb where key = 'read_from';`
Zurück : `update public.app_config set value = value - 'kraftstoff:offline_vorbehalt_1121' where key = 'read_from';`

## Bank

- `src/__tests__/m8-nuit-1121/fuelreq-ecart-vorbehalt-pglite.test.js` (22, Welt der Messung) : die 7 ÉCART, AUS Text unverändert / AN Vorbehalt, jedes Mal der Befund der Messung unverändert (rend, Schlange, Server, Rückkehr) ; 6 Zeugen online : Text unverändert ; Karte 7 Werte. Ohne die Änderung : 8 rot.
- `src/__tests__/m8-nuit-1121/fuelreq-ecart-vorbehalt-ecrans.test.js` (6) : die fünf Erfolgstexte laufen über `mitVorbehalt`. Ohne die Änderung : 6 rot.

**Profil** : Sichtbar für: nur Mitarbeiter — in der Mitarbeiter-App; Büro-Profile sehen es nur in der geliehenen Ansicht „als Mitarbeiter“ (Nur-Ansicht). Beleg: `src/legacy/App.jsx:3292` (`screen==="ma"`), `src/legacy/App.jsx:3275` (`viewAsMa`), `src/legacy/App.jsx:20012` (`MaAntraege`).
