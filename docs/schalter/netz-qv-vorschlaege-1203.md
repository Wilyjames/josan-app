# `netz:qv_vorschlaege_1203` — Schalter `netz:qv_vorschlaege_1203` — Q-V für die Vorschläge des Netzes

03.12.2026, M9 (Los `m9/netz-qv-vorschlaege-1203`). Migration `20261203000050_netz_qv_vorschlaege.sql`, Inverse
`supabase/rollback/20261203000050_netz_qv_vorschlaege_inverse.sql` (nie automatisch). Standard AUS (Schlüssel fehlt).

## Warum
`tagesbericht_netz_vorschlaege_lesen()` (20261201001200) prüfte nur die Tür des Moduls (`tagesbericht_ablauf_konto()`),
nicht die Leitung, und filterte nicht: jedes Büro-Konto konnte **alle** offenen Vorschläge lesen — der Anlass trägt ids
von Personen. Die Entscheidung Q-V vom 30.11 (Konzept §9): die GF sieht alles, die Einsatzleitung den Planungsteil, jede
Abteilung ihren Teil; gefiltert **auf dem Server**.

## Was AN tut
Dieselbe Funktion, dieselbe Signatur, dieselben Rechte, dieselben Felder in derselben Reihenfolge — nur gefiltert, nach
den Profilen von `netz_leitstand` (20261201002000: `aktuelle_rollen()`, `tagesbericht_funktion_abteilungen`,
`rolle_aus_drole('disposition', rolle)`):

| Konto | sieht |
|---|---|
| Leitung (GF, Administrator) | alles, Byte für Byte wie heute |
| Einsatzleitung | Vorschläge, deren Ablauf-Modell einen Schritt einer EL-Funktion hat; dazu die ihrer anderen Abteilungen |
| Abteilung | ein Schritt-Vorschlag (`nr` gesetzt), wenn dieser Schritt bei einer ihrer Funktionen liegt; ein Vorschlag für den ganzen Ablauf (`nr` leer), wenn das Modell einen Schritt bei ihr hat |
| Büro ohne Funktion | leere Liste (kein 42501: die Büro-Ansicht bricht nicht) |
| Mitarbeiter | 42501, wie heute |

Nichts wird geschrieben. Die Gesten « Ja » / « Nein » und das Cockpit bleiben bei der Leitung (unverändert). Das Cockpit
für Einsatzleitung und Abteilungen (nur lesen) ist **nicht** Teil dieses Loses: es liest Funktionen, die heute nur die
Leitung aufrufen darf (`netz_leitung_lesen`, Steuerung) — das wäre ein eigenes, größeres Los.

## AUS
Die Liste von heute, Byte für Byte, für jedes Konto.

## Zurück
Schlüssel AUS (sofort). Inverse: verweigert 55000 unter dem Schlüssel; gibt der Funktion den Körper von 20261201001200
zurück; entfernt `netz_qv_vorschlaege_an()`.

## Banc
`src/modules/tagesbericht/__tests__/netz-qv-vorschlaege-pglite.test.js`: ein Konto je Profil (GF, Einsatzleitung,
Abteilung Fuhrpark, Abteilung Verwaltung, Büro ohne Funktion, Mitarbeiter), was jedes sieht; AUS gleich; kein Anlass einer
anderen Abteilung; dieselben Felder und dieselbe Reihenfolge wie die GF; Rechte; Inverse.

## QV-2 (03.12, Review M3, nicht blockierend) — Migration `20261203000200_netz_qv_2.sql`
Inverse `supabase/rollback/20261203000200_netz_qv_2_inverse.sql` (verweigert 55000 unter dem Schlüssel; gibt den Körper von
20261203000050 Byte für Byte zurück; nie automatisch). Derselbe Schlüssel.
- **Nur `melden` trägt eine `nr`.** `starten` und `beenden` kommen **ohne** `nr`: für sie gilt die Regel « ganzer Ablauf »
  (das Modell hat einen Schritt bei einer Funktion der Abteilung). Der Kopf von 000050 (Z. 16–18) sagte « melden / beenden »:
  falsch, korrigiert im Kopf von 000200 (000050 ist gesetzt und wird nicht umgeschrieben).
- **Der Filter liest das AKTUELLE Modell** (`tagesbericht_ablaeufe.schritte`): ein noch offener `melden`-Vorschlag kann die
  Abteilung, die ihn sieht, wechseln, wenn das Modell umnummeriert wird oder der Schritt die Funktion wechselt.
- Die Schrittnummer im Modell wird über `::numeric` gelesen (vorher `::int`: eine als `1.0` gespeicherte `nr` brach die
  Lesung mit 22P02). Vergleich exakt: `1.0` = 1; `2.5` passt zu keinem Schritt. Banc ⑤ im selben Test.
