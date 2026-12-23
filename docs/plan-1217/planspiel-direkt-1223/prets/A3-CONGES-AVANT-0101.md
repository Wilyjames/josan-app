# Congés, à mettre en ligne avant le 01.01. (A3, 23.12.2026)

**PRÊT · `c4/a3-conges-h97-1223` @ 87b6097d496** · huit commits sur `reprise/c2-h97-tete-1223` @ 9c343f137b7. Remplace 14b91a55001 pour la mise en ligne.

Pourquoi des commits posés un par un, et pas une fusion : 14b91a55001 repose sur la grande tête du compte 4 (117 commits qui ne sont pas dans h97). Ici, h97 reçoit seulement les congés et le Verlauf. Le calcul (`urlaubJahresregeln.js`, `urlaubAnteilig.js`, `logic.js`) est identique, octet pour octet, à celui qu'A6 a dit BON.

## L'ordre exact, une ligne par migration et par clé
| N° | Quoi | Valeur | Quand |
|---|---|---|---|
| 1 | migration `20261223520000` | | déjà en production (registre) |
| 2 | migration `20261223520100` | | déjà en production |
| 3 | migration `20261223520200` | | déjà en production |
| 4 | migration `20261223520300` (retour : `supabase/rollback/20261223520300_…_inverse.sql`) | | à poser par COORD2 ; `20261223624000`, qui devait passer avant, est en production |
| 5 | l'app, ce sha | | avant le 01.01. ; ne dépend pas de la ligne 4 |
| 6 | clé `urlaub:dezember_korrektur_1223` | `an` | après 5, avant le premier « Jahreswechsel buchen » |
| 7 | clé `urlaub:volles_jahr_1223` | `an` | avec 6 |
| 8 | clé `verwaltung:ad4_urlaub_anteilig` | **`ein`** (la production porte « an », que le code ne lit pas) | après 5, avec 6 et 7 |
| 9 | clé `urlaub:uebertrag_minus_1223` | `an` | après 5, avec 6, 7 et 8 (décidé le 23.12., 16:04) |
| 10 | clé `verlauf:personendaten_ohne_wert_1223` | `an` | après 4 ET 5 |

**Ne jamais mettre `ein` (ligne 8) avant l'app (ligne 5)** : l'ancienne app calcule encore le prorata sous le minimum légal.

## Tests sur ce sha
- `src/modules/verwaltung` entier, Abwesenheit, Verlauf, Stammdaten et tous les tests qui lisent ce code, à Berlin : 3 847 verts. Rouges restants : 3 tests (`e1-msgs-gleicher-text` deux, `k1676-aktionen…` un), les mêmes sur 9c343f137b7 sans moi.
- Un ancien test du Verlauf (`rev-verlauf-n26…`) ne savait pas poser 520300 : corrigé dans le test, pas dans la migration ; 8 verts.
- Tous les tests `a3-*` : 188 verts en UTC. À New York 187, un rouge de la paie (`a3-ln-versionen-uez-wochentag`), le même sans moi.
- 520300 jouée au bout de la chaîne de h97, avec son test : 5 verts.
- Banc : l'écran Urlaub s'ouvre sans erreur, clés éteintes puis lignes 6, 7 et 8 allumées. Les comptes du banc sont vides : ce sont les tests qui prouvent les nombres.
- **Pas joué :** la grande série sur ce sha.

A6 : BON sur le calcul, 0 cas sous le minimum légal. COORD2 (lecture de 14:31) : 0 compte change aujourd'hui.

## Ce que corrige ce commit
| Cas (relecture d'A6) | Avant | Maintenant |
|---|---|---|
| Entrée 01.01., sortie 30.06., 24 jours | 22 | 12 |
| Entrée 02.07.2025, sortie 01.01.2026, 20 jours | 0 | 2 (20 × 1/12 = 1,67, arrondi vers le haut, § 5 al. 2) |
| Entrée 15.03., sortie 14.09., 24 jours | 22 | 10 |
| Retour le 01.05., ancienne sortie 15.02. restée sur la fiche | 0 | 23 |
| Compte passé d'un coup de 2026 à 2028 | 12 jours par an | 24 jours par an, 2027 compris |

**Limite gardée et écrite dans la fiche :** un congé de décembre 2026 annulé quand le compte est déjà en 2028 ne revient pas seul dans le report. L'app ne devine pas ce qui a périmé entre-temps.

**Retour :** clés éteintes, puis app d'avant.
