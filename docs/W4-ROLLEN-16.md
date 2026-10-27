
## Anhang C — 3.2-Fassung der Bank (`fix/r32-rollen-16`, ab `integration/r32` `8be41ff60`)

Einzige Änderung: ④ Gesundheit — `#gesundheitsdateien` ist in 3.2 **scharf** (`20261027040800`);
die Inhaber von `personal.gesundheit_lesen` bleiben administrator, geschaeftsfuehrung, teamleiter,
einsatzleiter, verwaltung. `integration/r32` enthält noch nicht `fix/r31-stammdaten-pin` (A2/A2b/A3)
und nicht die Rechte-Einheit (S1, A7 fuel/verlauf): diese bleiben hier `it.fails`, bis sie nach 3.2
zusammengeführt werden — dann gelten die Übergaben aus Anhang B.
