# Le plan de travail de la fenêtre 1 rouverte le 01.10 à 05h15 (Wortlaut 278)

Une seule fenêtre tourne sur cette machine (ListAgents : aucune session « JOSAN prompt updates », « Module Unterkunft et Tankgeld », « Datencenter-Konzept Anpassung », « Registrer state:dienste », « Profil Qualitätsmanager »). Cette fenêtre prend le rôle de la fenêtre 1 et exécute son message ; le reste à faire des fenêtres 2, 3, 4 et 5 lui revient (clause 278).

État au départ : `v2-socle` = `origin/v2-socle` = 158ced13, arbre propre ; en ligne dans les deux mondes 98efbcb1 (bundle `index-BNljQriY.js`, empreinte `16ab6bf8dc0ab6fd…`) ; RAM libre 1 718 Mo sur 7 384 ; prochain numéro de Wortlaut après celui-ci : 279.

## L'ordre des travaux

| # | Travail | D'où il vient | État |
|---|---|---|---|
| 1 | Vérifier le WIP de la fenêtre 4 (775f03c4 : QM-Freigabe de la Kontrolle, bancs de la revue premium) et le fusionner | §5.2 du dossier, premier message de la fenêtre 4 | à faire |
| 2 | Vérifier le WIP de la fenêtre 2 (15c37d97 : exigences nouvelles de la revue 269, Tankgeld) et le fusionner | §5.3, premier message de la fenêtre 2 | à faire |
| 3 | Chaîne complète sur la tête obtenue, déploiement des deux mondes, empreinte sur les trois hôtes | 265, `scripts/reprise/deploy-chain.sh` | à faire |
| 4 | Preuve d'écran sur staging de ce qui est en ligne (M1 : la Sakra signe depuis sa Mappe, le pad, la Mappe qui se retire, le LNW à 375 px ; L2 : la correction cellule par cellule ; Unterkunft 269 à 273) | §5.1 ; un banc n'est pas un navigateur | à faire |
| 5 | Les onze vagues, deux agents Opus 5 à la fois, en arbres séparés, jamais de push ; fusion, bancs, instruments, chaîne et déploiement entre deux vagues | 276, `workflows/workflow-reprise-01-10.js`, `AGENTS.md` | à faire |
| 6 | Mener le concept du profil Qualitätsmanager à son terme et écrire la mission QM1 ; la création du profil reste à Wilfrid | 277, premier message de la fenêtre 5 | à faire |
| 7 | Écrire la mission F3 (les Stammdaten côté base, derrière un drapeau) après la vague K | 277, `UPDATES-18-ETAT.md` update 14 | à faire |
| 8 | Recettes sur staging vers 100 % des 568 fonctions ; migrations SQL de production (deux commandes chez Wilfrid) | §5.7, §5.8 | à faire |

Les vagues E (S5 : Audit-Probe, registre des non-conformités R13, Nachweis-Paket R16) et H (K1 + G1 : texte de la déclaration DB du 13.10) passent devant si la date du 13.10 approche.

## Ce qui ne se décide pas ici

La création du profil Qualitätsmanager dans `src/lib/roles.js`, les droits, la conception, les migrations de production, les décisions listées au §6 du dossier et dans `docs/AUTOPILOT/ENTSCHEIDUNGEN-OFFEN-30-09.md` : elles se posent à Wilfrid avec leur matière, et elles attendent son oui.

## Journal

- 01.10, 05h15 : fenêtre ouverte, dossier de reprise lu en entier (maître, fiche de la fenêtre 1, AGENTS.md, BANCS-ROUGES, CONCEPTS-DONNES, UPDATES-18-ETAT, PREMIERS-MESSAGES), clause 278 inscrite, ce plan posé.
