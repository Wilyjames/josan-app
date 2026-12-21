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

## M-2 (03.12, Review M3, nicht blockierend) — Migration `20261203000300_netz_messung_2.sql`
Inverse `supabase/rollback/20261203000300_netz_messung_2_inverse.sql` (verweigert 55000 unter dem Schlüssel; gibt den Körper
von 20261203000100 Byte für Byte zurück; nie automatisch). Derselbe Schlüssel, dieselbe Signatur, dieselben Rechte.
1. **Engpass** nur mit überfälligen Schritten **oder** einer Median-Dauer > 0 (vorher konnte eine Funktion ohne Verzug mit
   Median 0 als « meist 0 Werktagen » erscheinen). Auch im Client.
2. **Bekannte Grenze:** ein wieder geöffneter Schritt (`grund = wieder_offen`, 20261201001500) bekommt ein neues
   `eroeffnet_am` — seine Dauer wird ab der Wiederöffnung gezählt, also **unterschätzt**.
3. `auto_geschlossen` zählt nur noch **Schritte**, die der Motor geschlossen hat (`vorschlag_id` leer); die vom Motor
   geschlossenen **Vorschläge** stehen getrennt in `auto_vorschlaege`. Karte: « Das Netz hat N Schritte selbst
   abgeschlossen. » und « … N Vorschläge selbst erledigt. »
4. Höchstens **20 000** erledigte Schritte werden gelesen (die jüngsten); `gekappt` sagt, ob es mehr gab.
5. **Cockpit:** die Messung wird **nach** der gebündelten Lesung gelesen, getrennt und ohne sie aufzuhalten; bis sie da ist,
   fehlt nur die Karte (Auftrag der Eigentümerin: « ne doit pas ralentir l'app »).
6. `schritte[].funktion_id`: `null` ohne Funktion (vorher `''`), wie `funktionen` und `engpaesse`.
