# Congés, à mettre en ligne avant le 01.01. (A3, 23.12.2026)

PRÊT · `c4/a3-conges-avant-0101-1223` @ 14b91a55001 · un commit sur `c4/app-entiere-suite-1223` @ 6081f00e6ca

## Ce que corrige ce commit
| Cas (relecture d'A6) | Avant | Maintenant |
|---|---|---|
| Entrée 01.01., sortie 30.06., 24 jours | 22 | 12 |
| Entrée 02.07.2025, sortie 01.01.2026, 20 jours | 0 | 2 (20 × 1/12 = 1,67, arrondi vers le haut, § 5 al. 2) |
| Entrée 15.03., sortie 14.09., 24 jours | 22 | 10 |
| Retour le 01.05., ancienne sortie 15.02. restée sur la fiche | 0 | 23 |
| Compte passé d'un coup de 2026 à 2028 | 12 jours par an | 24 jours par an, 2027 compris |

**Limite gardée et écrite dans la fiche :** un congé de décembre 2026 annulé quand le compte est déjà en 2028 ne revient pas seul dans le report. L'app ne devine pas ce qui a périmé entre-temps.

## Ordre
1. Migrations, par COORD2 seul, chacune avec son retour : `20261223520000`, `20261223520100`, `20261223520200`, `20261223520300` (de préférence après `20261223624000`). Les congés n'en ont pas besoin : ces clés marchent sans elles.
2. L'app.
3. **Avant le premier « Jahreswechsel buchen » :** `urlaub:dezember_korrektur_1223` = « an », `urlaub:volles_jahr_1223` = « an ».
4. Quand le Chef veut : `urlaub:uebertrag_minus_1223` = « an ».
5. Après la nouvelle relecture d'A6 et les nombres de `A3-PRORATA-ZAHLEN.sql` (`unter_minimum` = 0) : `verwaltung:ad4_urlaub_anteilig` = « ein ».
6. Après la migration 520300 : `verlauf:personendaten_ohne_wert_1223` = « an ».

## Tests
Les cas étaient rouges avant, verts après. Verwaltung, Abwesenheit et tests qui les lisent : 3 648 verts, 2 rouges, les mêmes sur la tête (`ereignisse.js`, 2090 lignes au lieu de 2082). Mes tests aussi en UTC et à New York : 63 sur 63. La lecture SQL donne le même compte que le code sur 4 000 personnes inventées. **Pas joué :** la grande série sur ce commit, la vraie base.
**Retour :** clés éteintes, commit d'avant.
