# Schalter `ui:zentrale_kopf` (M3.css37b, 13.11.2026 — T32)

## Worum es geht
Sechs Zentralen (Fuhrpark, Verwaltung, Lohn, Statistik, LN, Dokumentation) öffnen ohne `<ModulKopf>` :
kein Ressort-Titel, kein Stand in einem Satz (« 3 von 8 erledigt »), anders als Material, Unterkunft,
Projekte, Kraftstoff, Fahrgemeinschaft, Mitteilungen.

## Schalter
- `app_config.read_from["ui:zentrale_kopf"] = "an"` → EIN.
- fehlt / jeder andere Wert → AUS (Standard) : kein Kopf, Wort für Wort wie heute.
- Einziger Leser : `zentraleKopfAn()` in `src/modules/gemeinsam/zentraleKopf.js`.

## Was EIN ändert
- LN-Zentrale (`src/modules/ln/components/LnZentrale.jsx`) : Kopf « Ressort · Leistungsnachweise »,
  Satz « {angenommen} von {alle ausgegeben} angenommen », Ring « {neu · zu prüfen} zu prüfen ».
  Die Zahlen sind dieselben wie die Kacheln darunter (`lnZentrale(...).zahlen`, ohne Teil-Filter).
- Personal (VerwaltungBereich), Lohn & Gehalt, Controlling (Statistik), Dokumentation : Kopf mit
  Ressort und Titel, OHNE Satz und OHNE Ring. Grund : keine dieser Zentralen zeigt heute schon die Zählung,
  die der Satz bräuchte ; eine neue Rechnung ist ausgeschlossen (Regel : nur Zahlen, die das Schirm schon zeigt).
- Komponente : `src/modules/gemeinsam/ZentraleKopf.jsx` (AUS → `null`).
- Fuhrpark : noch nicht — die Bank lauf4-fuhrpark-suche ⑤ pinnt die Zeile `const kopf = <FuhrparkSuche …` ; eine Änderung der Pinne braucht ein schriftliches OUI.

## Wortlaut — VORSCHLAG, vom Inhaber vor dem Einschalten zu bestätigen
- LN : « X von Y angenommen » · Ring « zu prüfen » (gebaut).
- Fuhrpark « X von Y Fahrzeuge einsatzbereit », Lohn « X von Y Mitarbeiter freigegeben » (Monat ; nur Anzahlen,
  NIE ein Betrag), Personal « X von Y Fristen erledigt », Dokumentation « X von Y Dokumente aktuell »,
  Controlling : Titel allein. Nicht gebaut, solange das Schirm diese Zählung nicht selbst zeigt.
- Nur Anzeige : keine Daten, kein Recht, keine Lesung, kein Schreiben.

## Wer gewinnt / verliert was
Niemand verliert etwas : der Kopf ist eine Zeile mehr oben ; alles Bisherige bleibt an seinem Platz.

## Bänke
- `src/modules/gemeinsam/__tests__/t32-zentrale-kopf.test.jsx` : AUS → kein `mod-kopf` ; EIN → Kopf mit Satz und Ring ;
  `vonSatz` sagt nichts bei fehlender Zahl, Gesamt 0 oder Teil > Gesamt.

## Rückweg
`update public.app_config set value = value - 'ui:zentrale_kopf' where key='read_from'` (Cache 5 min, kein Deploy).
