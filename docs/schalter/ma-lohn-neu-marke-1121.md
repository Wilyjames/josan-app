# Runbook · Schalter `ma:lohn_neu_marke_1121` — die Marke « neu » bei MEINE LOHNABRECHNUNGEN leuchtet

21.11.2026, M8.lohn (Nacht 20→21.11). Ja von M3 (Bus 607w, Punkt 5 : Bulletin A). Nur Client, keine Migration. Standard AUS.

Befund (M8.personal, Bus al63) : zwei Namen für dieselbe Glocke. Das Hochladen (App.jsx, LohnView) sendet Typ `lohn_abrechnung` (Kennung `lohn:<Mitarbeiter>:<Monat>:<Datei>`) ; das Profil fragte nur Typ `lohn_verfuegbar` ab, den niemand sendet. Die Marke « neu » leuchtete nie.

Code : `src/modules/ma-profil/lohnNeuMarke.js` (`LOHN_NEU_MARKE_SCHALTER`, `lohnNeuMarkeAn`, `profilGlockenTypen`, `lohnNeuFuer`) ; in `ProfilMaquette.jsx` drei ERSETZTE Zeilen (Import, Abfrage, Marke) — 929 Zeilen wie vorher.
Bänke : `src/__tests__/m8-nuit-1121/lohnabrechnung-neu-marke.test.jsx` (das Profil, beide Stellungen, Zeuge der Karten) und `lohnabrechnung-glocken-tabellen-pglite.test.js` (Weg TABELLEN, alle Migrationen, RLS : das Konto des Mitarbeiters liest die Glocke und ihren Lesestand).

## Was der Schalter tut
- AUS (Standard : kein Eintrag, `""`, `"aus"`, `"ein"`, `true`, `"AN"` — jeder andere Wert als `"an"`) : wie heute, Byte für Byte — dieselbe Abfrage (zwei Typen), dieselbe Marke.
- EIN (`"an"`) : das Profil fragt zusätzlich `lohn_abrechnung` ab ; eine Abrechnung trägt « neu », solange IHRE Glocke ungelesen ist (jede Abrechnung ihre eigene). Der alte Typ `lohn_verfuegbar` behält seine Wirkung (« neu » auf der jüngsten).
- Nur Lesen und Anzeige : keine Schreibung, keine weiteren Lohndaten werden gelesen.

## Grenzen (erklärt)
- « neu » erlischt, wenn die Glocke gelesen ist (Glocke öffnen) — nicht schon beim Ansehen der Datei.

## Einschalten
```sql
update public.app_config set value = value || '{"ma:lohn_neu_marke_1121": "an"}'::jsonb where key = 'read_from';
```
Lokal zuerst, dann Staging, dann Produktion (M6, nach dem Ja von M3).

## Rücksprung
Eintrag entfernen (oder ein anderer Wert als `"an"`). Nichts ist zu reparieren.
