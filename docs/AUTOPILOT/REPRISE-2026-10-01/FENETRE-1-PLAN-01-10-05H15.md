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
- 01.10, 05h20 à 05h30 : WIP de la fenêtre 4 retrouvé NON COMMITÉ dans son arbre (276 lignes, quatre fichiers neufs) ; commité tel quel (4c54a35a), v2-socle fusionné dedans, vérifié (les quatre points du Wortlaut 270 verts avec leurs témoins, Gate Sweep zéro rouge, registre 22 écrans et 421 ancres, i18n et styles verts) et fusionné (db0e7229). WIP de la fenêtre 2 vérifié (111 fichiers Unterkunft et Kraftstoff verts, 1 415 cas) et fusionné (16bcff1c).
- 01.10, 05h23 à 05h33 : chaîne complète sur 16bcff1c : build vert, suite à 1 778 fichiers verts et 3 rouges, code 94, RIEN déployé. La mise en ligne a été refusée par le garde-fou de cette fenêtre (« Production Deploy ») : elle attend l'autorisation de Wilfrid.
- 01.10, 05h30 : concept Qualitätsmanager mené à son terme (sections 10 à 16) et mission QM1 écrite (c42fae36) ; clauses 278 à 281 inscrites ; les quatre fenêtres voisines rouvertes, chacune avec son premier message et l'état réel du matin.
- 01.10, 05h40 : les trois rouges traités. Le motif du registre ne vit plus qu'à un endroit (wortlaut-tableau.mjs lit par eintragMarken) ; la dette du code sans loi redescend de 13 à 6 par le dossier de preuve des clauses de procédure, sans faire passer la clause 265 pour tenue ; la barre mobile passe en break-word (correctif rendu par la fenêtre 4, mesuré, fusionné). Tête 8487f508, poussée.
- 01.10, 05h45 : agents L3 (Postfach) et I1 (Lohn E2/E4) relancés sur leurs branches et leurs WIP, Opus 5, deux à la fois (RAM 1 707 Mo libres) ; I2 attend le prochain créneau. Mission F3 écrite (les Stammdaten ligne par ligne, update 14).
- 01.10, 06h00 à 06h15 : la fenêtre 3 livre la couche sans écran du Nachweis-Paket (fusionnée, un seul bouton et il reste à S5) ; la fenêtre 5 mesure le concept QM et corrige deux de mes propositions (l'atterrissage sur postfach, les blocs de la Wochenbilanz), vérifiées ici fichier par fichier avant fusion ; la fenêtre 4 prouve au navigateur les quatre points du 270 aux trois largeurs et trouve deux défauts que les bancs ne disaient pas (le Verlauf en JSON brut, le commentaire qui portait une estimation). Un rouge corrigé sans demander : qui décide d'un Nachtrag a un nom (trois champs stockés passaient un libellé de profil pour une personne, et l'écran le rendait sur une décision d'argent). Wortlaut 285 inscrit. I2 lancé en troisième agent, 759 Mo libres. S5 à la fenêtre 4, G1 à la fenêtre 5 : l'échéance du 13.10 commande l'ordre.
- 01.10, 06h10 à 06h35 : L3 livré et fusionné (le Postfach, ses quatre tris, la lecture Deckung ; un faux vert de seize ancres désarmé ; une panne de la milliseconde qui empêchait le réexamen d'une acceptation réaffectée). Sa ligne d'App.jsx posée : le garde-fou lnState||{} retiré de l'hôte embarqué (undefined et non null, mesuré). L4 lancé à sa place. Les trois sondes de staging de la fenêtre 2 fusionnées : 269 à 273 prouvés, M1 et L2 bloqués par l'absence de tout Leistungsnachweis préparé sur ce sol, et dit comme tel. Voie A autorisée pour le semis (par la porte de l'app, nommé, résidu assumé ; pas de SQL sur un sol partagé). S5 à la fenêtre 4, qui a mesuré que l'hôte des deux boutons est l'AKTE et non la Kontrolle : retenu. G1 à la fenêtre 5 ; R14 déclaré sans titulaire pour la déclaration. Mission B1 écrite (les 49 portes de dokumentAblage hors du corpus du balayage).
- 01.10, 06h40 à 07h00 : I1 livré et fusionné (E4 trouve son appelant : la file unique des écarts de paie était écrite depuis le 30.09 et personne ne l'appelait ; E2 : les soixante-trois lignes qui refaisaient l'agrégat du mois dans l'écran sont parties, le total se lit sur l'agrégateur, la dernière addition du DATEV est tombée ; 2 678 cas verts). Deux refus motivés de l'agent retenus : il n'a pas fusionné deux exports que la clause 241 avait séparés, et il a mesuré avant d'obéir deux fois. Piège d'outil corrigé : les deux instruments de scripts/reprise visaient le dépôt principal en dur et rendaient un vert qui parlait d'un autre fichier. Décisions 7 et 8 ajoutées pour Wilfrid (l'écran qui promet un effet qu'il n'a pas ; le périmètre des deux exports). S1 et S2 lancés (2 288 Mo libres), donc quatre agents en vol avec I2 et L4.
