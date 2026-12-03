# Schalter `zwilling:messung_1203` — Die Messung (Schritt 7 des Konzepts)

03.12.2026, M9 (Los M, Branche `m9/zwilling-was-waere-1203`). Migration `20261203000100_netz_messung.sql`, Inverse
`supabase/rollback/20261203000100_netz_messung_inverse.sql` (nie automatisch). Standard AUS (Schlüssel fehlt).
Auftrag der Eigentümerin über M3: « Exécute et mets l'écran ».

## Was AN liefert — nur Zahlen, nur die Leitung
`public.netz_messung(p_tage int default 30)` (Leitung: `tagesbericht_ablauf_konto() = 'leitung'`, sonst 42501; 1–90 Tage,
sonst 22023). Zeitraum: die letzten `p_tage` Berliner Tage als Zeitintervall (Indizes `netz_motor_vorgaenge_geschlossen`,
`netz_motor_aktionen_erledigt`).

| Feld | Inhalt |
|---|---|
| `gesamt` | erledigte Schritte (`netz_motor_vorgaenge`, `grund` erledigt / fakt_da), Median der echten Dauer (Werktage RP, Öffnung → erledigt), wie viele hatten eine Frist, wie viele davon fristgerecht |
| `schritte` | dasselbe je Schritt (Ablauf, Nr.), höchstens 50 |
| `funktionen` | dasselbe je Funktion, dazu offene und überfällige Schritte |
| `engpaesse` | höchstens 3 Funktionen: zuerst die meisten überfälligen offenen Schritte, dann die längste Dauer |
| `auto_geschlossen`, `auto_gruende` | vom Motor wirklich ausgeführte « schliessen »-Gesten im Zeitraum, je Grund |

Keine Namen, keine Träger, kein Anlass: Ablauf- und Funktions-ids und Zahlen. Nur lesen, keine neue Tabelle. Kein Lohn.

## Cockpit (Client, derselbe Schlüssel)
`messungAn()` (zusätzlich zu `tagesbericht:netz`): das Cockpit liest `netz_messung(30)` in seiner gebündelten Lesung
(Leitung) und zeigt die kompakte Karte « 📏 So läuft es »: ein Satz (« Letzte 30 Tage: 42 Schritte erledigt, 75 % in der
Frist, meist nach 2 Werktagen. »), bis zu 3 Engpässe, die selbst geschlossenen Signale. Nicht lesbar: « Die Messung konnte
nicht gelesen werden. », nie eine Zahl.

## AUS
`netz_messung()` → 55000 vor jedem Lesen; das Cockpit liest nichts Neues, keine Karte.

## Zurück
Schlüssel AUS (sofort). Inverse: verweigert 55000 unter dem Schlüssel; entfernt die 3 Funktionen.

## Bancs
- `src/lib/zwilling/__tests__/netz-messung-1203-pglite.test.js` (Türen, Zahlen auf festem Satz, Berliner Fenster, Rechte,
  Werktage RP mit Weihnachten, Inverse).
- `src/modules/tagesbericht/__tests__/zwilling-messung-1203.test.jsx` (Satz, AUS = keine Lesung, AN = eine Lesung mehr,
  Fehler = nicht gelesen).
- `src/modules/tagesbericht/__tests__/zwilling-was-waere-1203-browser.test.js` (die Karte in Chromium 390 / 1280 × hell /
  dunkel: kein Überlauf, Kontrast AA).
