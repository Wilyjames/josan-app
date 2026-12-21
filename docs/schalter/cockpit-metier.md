# Runbook · Tableau de bord métier (Lohn, Verwaltung, LN, Material) · Schalter `cockpit:metier`

> M3.t34-45, 12.11.2026, Zweig `m3/t34-1112`. Ligne de travail T34. Keine Migration.
> **Dieses Dokument schaltet nichts.** Umlegen darf nur A, nach Beweis (lokal, `?demo=…`).

## 1. Worum es geht
Die Profile `lohn`, `verwaltung`, `lnb`, `material` haben nur die Lage, ohne Tageskennzahlen
(roles.js:197, 339, 354-356 ; « cockpit » haben nur teamleiter und einsatzleiter, roles.js:269, 279).
Mit dem Schalter steht unter ihrer Lage ein Block **nur zum Lesen**: 4 bis 6 Kennzahlen + die fälligen Aufgaben.

## 2. Woher die Zahlen kommen (nichts Neues gerechnet)
- Jede Kachel = eine bestehende Regel der Entscheidungs-File (`entscheidungenFuer`, lib/entscheidungen.js),
  mit denselben Rechten (das Profil sieht eine Regel nur, wenn es ihren Schirm erreicht) und derselben Zahl wie
  die Menü-Pastille (`zaehlerFuerMenue`, `anzahl`, Stichtag 01.11.). Stumme Quelle → « — », nie 0.
- Lohn: nur ANZAHLEN offener Fälle, keine Beträge, keine Lohnrechnung.
- Fällige Aufgaben = eigene offene Aufgaben mit maßgeblicher Frist ≤ heute (`aufgabenZonen(...).heute`).

## 3. Der Schalterwert: genau `"an"`, alles andere ist AUS
| Wert in `app_config.read_from["cockpit:metier"]` | Wirkung |
|---|---|
| fehlt (Standard) | **AUS**: nichts wird gemountet, keine Lesung mehr — die App von heute, identisch |
| `"an"` | **AN** |
| jeder andere Wert | **AUS** |

Client: `cockpitMetierAn()` (`src/modules/cockpitMetier/schalter.js`, über `schalterAn`).

## 4. Zurück
Wert entfernen (oder ≠ `"an"`). Keine Daten werden geschrieben, nichts zu archivieren.
