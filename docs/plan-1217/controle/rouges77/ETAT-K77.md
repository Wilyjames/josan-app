# K-ROUGES-77 — état à la remise (21.12.2026, ~16:50, arrêt demandé par le Chef ; un autre compte reprend)

## Branches poussées (toutes sur origin)
| paquet | branche | sha10 | base | contenu |
|---|---|---|---|---|
| P1 | c3/rouges77-p1-1221 | dd4c411c26 | f25c95657b (merge) | 4 rouges hors paie corrigés, 9 PROUVÉS, 2 BLOQUÉ-GARDE — P1.tsv |
| P2 | c3/rouges77-p2-1221 | 11b136504e | f25c95657b (merge) | 12 bancs voie A (semaine modèle inventée) — P2.tsv |
| P3 | c3/rouges77-p3-1221 | c79f8d947a | f25c95657b (merge) | 2 voie A, 11 PROUVÉS — P3.tsv |
| P4 | c3/rouges77-p4-1221 | ffcd95d449 | f25c95657b (merge) | 9 Leitstand voie A, GARDE-K77.txt — P4.tsv |
| P5 | c3/rouges77-p5-1221 | 529bc9ddc1 | f79f809725 | classement seul : 11 PROUVÉS, 39 BLOQUÉ-GARDE — P5.tsv |
| P6 | c3/rouges77-p6-1221 | dff1f6807d | f25c95657b | 4 rev-projekte voie A — P6.tsv |
| P7 | c3/rouges77-p7-1221 | f21ad8ec4b | 7c42b5186a (ABANDONNÉE, n°164) | 3 bancs via lib/schichtKern.js ; à refaire sur la base l9c — P7.tsv |
| SG | c3/rouges77-sg-1221 | (ce commit) | a008fbceed (garde retirée) | cette fiche seulement |

COORD3 dit P1–P4 et P6 posés en prod d38e6bccfa.

## Travail en cours au moment de l'arrêt (NON fait)
Ordre COORD3 15:40Z : la garde de paie est retirée (a008fbceed, décision du Chef, MESSAGES-C3 16:45Z).
1. Rejouer sur a008fbceed, en UTC et en Europe/Berlin, les 104 fichiers de GARDE-K77.txt (= les 41 de ROUGES-PROD + les 64 de ETAT.tsv, qui contiennent les 50 de P5 et les 11 de P7).
   Lancé puis ARRÊTÉ à la demande du Chef, aucun résultat. Commande :
   `TZ=UTC npx vitest run $(cat docs/plan-1217/controle/rouges77/GARDE-K77.txt) --reporter=json --outputFile=<sortie>.json` (puis TZ=Europe/Berlin). Durée : ~1 h par fuseau (bancs chromium).
2. Dire à COORD3 lesquels sont verts sans rien faire, lesquels restent rouges et pourquoi.
3. Corriger les rouges restants (le code de paie peut être lu et modifié) : un banc par correction, aucun nom réel de salarié ni montant réel dans les commits.
4. P7 : en attente de la base l9c (c3/planspiel-hotes-l9c-1221, sha à donner par COORD3) ; peut devenir inutile sans la garde. Les 39 BLOQUÉ-GARDE sont confiés à COORD2 par le Chef.

## Méthode de vérification utilisée pour chaque paquet
Bancs du paquet + R33 (src/modules/v2/recette/__tests__/recette.test.js) en UTC et Berlin ; diff de zeit.test.js et recette.test.js contre la base = vide ; voisins (dossiers des bancs) comparés à la base sur le texte des échecs : 0 nouveau rouge.
