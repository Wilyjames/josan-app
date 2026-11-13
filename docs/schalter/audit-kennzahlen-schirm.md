# Runbook · « Lebendiges Unternehmen » — Kennzahlen und Zuständigkeiten · Schalter `audit:kennzahlen_schirm` (VORSCHLAG)

> M3.t34-45, 12.11.2026, Zweig `m3/t45-1112`. Ligne de travail T45. Keine Migration.
> **Dieses Dokument schaltet nichts.** Der Schalter ist ein Vorschlag (die Seite hängt unter einem bestehenden
> Schirm, der Audit-Mappe) ; umlegen darf nur A, nach Beweis (lokal, `?demo=…`).

## 1. Worum es geht
`auditKennzahlen` (lib/audit/kennzahlen.js:130) und die Zuständigkeitsmatrix (`zustaendigkeitLesen`,
lib/zustaendigkeit.js:117) werden berechnet, haben aber keinen Schirm. Mit dem Schalter steht unter der
Audit-Mappe, nur für Geschäftsführung (`chefin`) und Administrator (`master`), eine Seite **nur zum Lesen**.

## 2. Woher die Zahlen kommen (nichts Neues gerechnet)
- Die sieben Kennzahlen = Ausgabe von `auditKennzahlen` (Zählung: `anzahl` ; Dauer: `median`, `mittel`,
  `schlechtester`). Heute hat nur das NK-Register einen Leser (`state:nichtkonformitaeten`, umbenannt
  `wirksamkeit.{am,wirksam}` → `wirksamkeitGeprueftAm`/`wirksam`) ; alle anderen Quellen: « nicht gemessen ».
- Matrix = `zustaendigkeitLesen` / `zustaendigkeitLuecken` / `prozessRechte` (Schreibrecht heute, mit
  Stammdaten-Überschreibung). Die Matrix hat heute keinen Speicher: alle Rollen « nicht benannt ».

## 3. Der Schalterwert: genau `"an"`, alles andere ist AUS
| Wert in `app_config.read_from["audit:kennzahlen_schirm"]` | Wirkung |
|---|---|
| fehlt (Standard) | **AUS**: nichts wird gemountet, keine Lesung mehr — die App von heute, identisch |
| `"an"` | **AN** (nur chefin, master) |
| jeder andere Wert | **AUS** |

## 4. Zurück
Wert entfernen. Nichts wird geschrieben.
