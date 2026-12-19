# Preuve de lecture — etude-2.md (/tmp/claude-0/s/431028195639/scratchpad/bus/docs/plan-1217/coord-compte1/controle/etude-2.md) — 908 lignes lues sur 908 (wc -l = 908, 264 707 octets)

Lecture faite avec l'outil Read, 11 morceaux consécutifs, sans trou ni recouvrement (1→908). Aucun autre fichier ouvert, rien de modifié dans le dépôt.

## Tableau plage lue | fait précis cité

| Plage lue | Fait précis cité (n° de ligne) |
|---|---|
| 1–80 | l.11 : k = `origin/reprise/pose-1217-k` @ `0879ecaa5a`, « 94 commits de plus que j », fait mais PAS en prod ; l.15 : dans j, aucun fichier hors `src/modules/v2` n'importe la V2 (moteurs présents, non visibles) ; l.58 (E2-026) : le tableau 12.1 compte 17 événements (`ereignisse.js:39`). |
| 81–160 | l.85 : `zeit/zeitachse.js` = 194 lignes, identique j et k, importé par aucun fichier hors `zeit/` ; l.112 (E2-073) : CONTREDIT — en V1 un fait non redit depuis 24 h se ferme (fiche l.11-12) ; l.122 (E2-083) : présence de pg_cron en prod NON VÉRIFIABLE. |
| 161–240 | l.200 (E2-154) : chiffres 661/104 du niveau 4 périmés depuis AUTO-MAX (`20261217202000/202100`) ; l.216 (E2-170) : CONTREDIT — Projekte « niveau 2 » remplacé par AUTO-MAX 202100 ; l.234 (E2-188) : `autopilot:ln_1214` absente de PS = AUS. |
| 241–320 | l.261 (E2-215) : dossier de décision V2 et son exécuteur branchés nulle part (j et k) ; l.280 (E2-227) : le test `beweis.test.js:83-100` ne vérifie ni 28 h ouvertes ni 47 h d'amélioration ; l.282 (E2-229) : essai Q6 corrigé en prod (`wirkungDatum.js`, clé `hotfix:wirkung_datum_1215` AN, PS l.102). |
| 321–400 | l.327 (E2-274) : aucun type de question « recruter/einstellen » dans `FRAGETYPEN` ; l.347 (E2-289) : CONTREDIT (risque) — exécuteur V2 parallèle à l'exécuteur commun Vernetzung V5 ; l.385 (E2-327) : garde `zeit.test.js:291` ROUGE dans k (5 hôtes importent la V2). |
| 401–480 | l.407 (E2-349) : essai de concurrence jamais fait en recette réelle (banc mémoire `ausfuehren.test.js:47-67` seulement) ; l.448 (E2-385) : question 17.2 `FRAGE = "Können A und B sich Mitarbeiter X teilen?"` (`tranche172.js:24`), FAIT HORS PROD ; l.468 (E2-405) : pilote « pas commencé » (REPRISE §00.4 l.72). |
| 481–560 | l.481 : RECETTE.md révision testée `f05fd75837`, « UTC : 49 fichiers, 770/770 · Berlin : 49 fichiers, 770/770 », « vert 68 », données inventées ; l.525 (E2-455) : R34 prouvé sur la maquette seulement, écrans k en 390 et 1280 ; l.551 (E2-481) : R59 environnement isolé simulé en mémoire. |
| 561–640 | l.566 (E2-496) : `gedaechtnis/nutzen.js` 10 indicateurs, 6 toujours « nicht gemessen » ; l.596 (E2-519) : `maxAlter: null` dans `glossar.js:45` → l'état « périmé » ne se déclenche jamais ; l.634 : §20 : 107 liens sur 107 valides, 106 chemins présents dans j, 1 absent (S01). |
| 641–720 | l.651 (E2-554n) : CONTREDIT — lien `./JOSAN-Limites-jumeau-2026-12-15.md` cassé, fichier seulement dans le commit `5faf4ff784` ; l.655 (E2-554) : [S01] `KONZEPT-ZWILLING-1213.md` (838 l.) absent de la prod j ; l.697 (E2-596) : [S43] `statistik/entscheidungen.js` = 452 l. |
| 721–800 | l.760 (E2-659) : [N30] migration `20261214120400_autopilot_lecteur.sql` = 40 l. ; l.783 : contrôle de couverture 878→1800 : « 0 ligne non couverte » ; l.791 : totaux — EN PROD 188, PARTIEL (moteur seul) 187, PAS FAIT 45, CONTREDIT 4, NON VÉRIFIABLE 8 (l.791-798). |
| 801–908 | l.801 : par chapitre §12=45 … §20=133 ; l.805-814 : 10 manques les plus graves ; l.822 : LOT R0 « Débloquer la pose k » ~3 h ; l.906 : ordre R0 → R1 → R2 → R3 → R5 → R1 → R4 → R8 → R6 → R7 → R9 → R10 → R11, R12 en parallèle ; l.908 : ~100 h de fenêtre pour R0–R11. |

## Ce qui reste à faire / décisions ouvertes

### Rouges et contradictions
- **ROUGE** : garde `src/modules/v2/zeit/__tests__/zeit.test.js:291` rouge sur k et sur `reprise/rouges-1218` (l.385, l.806, LOT R0 l.824). Bloque la pose k.
- R33 : `recette.test.js:138-148` ne voit pas les hôtes `v2/ansicht`, `v2/anschluss` (l.524).
- CONTREDIT E2-073 : V1 ferme un fait non redit (l.112, l.811), correctif proposé LOT R8 (l.876).
- CONTREDIT E2-170 : Projekte niveau 2 vs AUTO-MAX (l.216, l.812, LOT R0 (2) l.825).
- CONTREDIT E2-289 : exécuteur V2 parallèle (l.347, l.807, LOT R6 l.861).
- CONTREDIT E2-554n : lien du diagnostic cassé (l.651, LOT R0 (4) l.827).
- Nuance E2-514 : « indivisible » par défaut au lieu de « à vérifier » (l.591).

### Lots non posés / non faits
- Rien de la V2 visible en prod (l.15, l.805) ; clés k toutes AUS (l.384).
- Migrations `20261218150000/160000` non posées (l.205, l.767, LOT R1 l.832).
- Ordre d'allumage des clés après porte visuelle de la Chefin (l.833) ; `concept:v2_signale_1218` reste AUS pendant un pilote en lecture (l.471, l.834).
- LOT R0 (l.822-829), R1 (l.831-834), R2 droits (l.836-839), R3 sources/temps (l.841-847), R4 signaux + 1 migration (l.849-853), R5 ressources réelles (l.855-858), R6 dossier de décision (l.860-866), R7 recette réelle/perf (l.868-872), R8 surveillance hors navigateur (l.874-877), R9 apprentissage/Assistent (l.879-885), R10 événements manquants (l.887-890), R11 V1/V2 + pilote (l.892-896).
- RECETTE.md à regénérer sur k @ `0879ecaa5a` (l.426, l.481, l.828).
- Écrans V2-MZ (§10.4) et V2-TERRAIN (§10.5) absents de k (l.431, l.599, l.906).
- Aucun filtrage par droits (`verdiktFuer`/`fuerKanal`) dans les écrans, signaux et Assistent (l.373, l.375, l.808).
- Aucun stockage du dossier de décision (l.166, l.438, l.807).
- Signaux 12.3 : 4 états non stockés, pas de lien, pas de dédoublonnage V1/V2 (l.76, l.123, l.814).
- Performance non mesurée, aucun Worker (l.365, l.370-371).
- Pilote, banc V1/V2, période de référence : pas faits (l.383, l.461, l.564, l.813).

### Décisions demandées (coordination / Chefin / fenêtre B) — LOT R12 (l.898-903)
- Instruire les 10 arbitrages 19.1 avec les propriétaires (l.589, l.899) ; `teilbar` par prestation (l.591) ; `maxAlter` par source (l.596, l.846).
- `autopilot:ln_1214` : l'allumer ou justifier qu'il reste AUS (l.234, l.900).
- Confirmer que `20261217202100` ne passe aucune ligne `entscheidung` de la Centrale à 4 (l.210, l.901).
- Paie (fenêtre B) : LOT 54 `20261217202300_vernetzung_lohn`, E2-069/171/199/200, R32, R59 (l.108, l.217, l.245-246, l.902).
- Clés « par compte » existent-elles ? (l.766, l.903) ; job pg_cron `vernetzung-tick` en prod (l.122, l.869, l.903).
- Lire `n3:q2_reste_1213` en prod (l.125) ; relever la phrase réelle de la page Selbstständigkeit (l.200).
- LOT R6 : choix réutiliser Vernetzung + table `v2_entscheidung` ou JSON dans l'ordre (l.861-862) ; LOT R8 : exécution serveur des ordres « faellig » (décision de sécurité, l.875).
- Renommer les lots « P1 pupitre » (conflit de nom avec P0/P1/P2, l.418).
- Validation de la maquette et des écrans par la Chefin (l.772).
