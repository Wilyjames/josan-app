# BILAN 2 — concept V2 vers « getestet » (lot I167, COMPTE 2, 2026-12-19)

> Docs seuls. Base : bilan 1 `reprise/c2-bilan-getestet-1219` @ `a3ae32a77e` (I154b). Tête mesurée : `reprise/pose-1218-n-essai` @ `98a0ca6b22`. Prod : `1ec2cda549` (hotfix7b).
> Livraisons lues : `docs/plan-1217/compte2/PRETS.md` (05:40 → 07:29 UTC), `LIVRAISON-COMPLETE.md` §A-quattuordecies et suivants, `compte2/REPONSES.md` (COORD jusqu'à 07:02Z), `B-21.md` (`reprise/c2-b21-1219` @ `a323c31add`), `PROD-18.md` (`reprise/c2-prod-18-1219` @ `352919c37f`), `audit/ECHT-R-SERIE.md`, `rouges-8/RAPPORT-I158e.md`, `echt-13-19/RAPPORT-I158c.md`, `besoins/I149e/LISEZ-MOI.md`, `docs/plan-1217/PROD-SHA`.

## Statuts

- **GETESTET** : clés AN en prod (13 R0 + R1 + echte_daten + namen_verdikt, PROD-SHA 06:25Z/06:32Z, et PROD-CLES-0602), ET chaque banc de l'exigence existe dans le code de prod `1ec2cda549` et y passe, rejoué en UTC puis en Berlin, dont au moins un banc sur vraies données.
- **GETESTET-PRÊT** : banc sur vraies données vert (rejoué sur la tête de l'essai, ou livré vert par une branche vérifiée), branche livrée, mais pas encore en prod (code absent de `1ec2cda549` ou clé encore AUS).
- **VERT-SUR-KOPIE** : bancs verts, aucun banc sur vraies données.
- **ROUGE** : au moins un banc rouge sur la tête `98a0ca6b22` (UTC ou Berlin) sans correctif livré, ou un écart prouvé sur vraies données (le chemin réel donne un autre résultat que le concept).
- **BESOIN C1** : la suite dépend d'un patch C1, d'une décision C1 / du Chef, ou touche la paie (intouchable pour le compte 2).

Le statut VERT-PAS-EN-PROD du bilan 1 disparaît : chaque ligne passe en GETESTET-PRÊT (banc vraies données vert) ou VERT-SUR-KOPIE.

## Totaux (161 exigences)

| Statut | Bilan 2 | Bilan 1 (I154b) |
|---|---|---|
| GETESTET | **3** | 14 |
| GETESTET-PRÊT | **103** | — |
| VERT-SUR-KOPIE | **22** | 94 |
| ROUGE | **0** | 35 |
| BESOIN C1 | **33** | — |
| VERT-PAS-EN-PROD | — | 18 |
| **Total** | **161** | 161 |

Pourquoi GETESTET baisse (14 → 3) : depuis l'incident « Kopie » (06:02Z), les clés V2 de l'ancien relevé read_from ne sont plus AN ; et la règle est appliquée strictement (tous les bancs de l'exigence présents ET verts dans le code de prod). Les 11 autres anciennes GETESTET ont leurs vraies données prouvées, mais une partie du code ou une clé n'est pas en prod → GETESTET-PRÊT.

## Rejeu de contrôle (19.12, worktrees jetables, chaque banc seul, `--maxWorkers=1`, UTC puis Europe/Berlin)

- **Tête `98a0ca6b22`, les 16 bancs rouges du bilan 1 (I154b)** : 15 VERTS — zulaessigkeit 18/18, registre-recette-1218 8/8, zwilling-suite-1218-chromium 5/5, sicht-1218 17/17, banc-ankertabelle 2/2, v10.loi 8/8, ergebnis-1218 5/5, sprache-1219 10/10, anschluss-lesen-1217 19/19, signale-alle-1218 24/24, speicher-r6 10/10, montages-c2-1219 8/8, liste-karte-1219 9/9, recette 24/24, aus-octet-global-1219 10/10. **1 ROUGE : pilot-173-174 16/17** (UTC et Berlin) ; vert 17/17 (UTC et Berlin) sur `reprise/c2-seul-pilot-173-174-1219` @ `229583a884` (I146d, 07:22Z), rejoué par I167 : les 11 lignes concernées sont classées avec ce correctif livré.
  - Cause neuve (plus celle du bilan 1) : `docs/schalter/concept-v2-rechnungen-echt-1219.md` (I161c, `c5cf7d84c2`, COMPTE2) n'a pas de clé dans `src/modules/v2/pilot/plan.js` ; c'est la seule différence fiches ↔ plan (121 ≠ 122). Correctif d'une ligne : clé au plan, ou la marque « Projekte : manuell » qu'admet l'exception I107 ④ (clé Projekte + argent, qui ne s'allume pas).
- **Tête `98a0ca6b22`, les bancs sur vraies données (annexe C du bilan 1) des lignes candidates** : 28 fichiers, 56/56 passes vertes (détail en annexe A).
- **Prod `1ec2cda549`, bancs des anciennes GETESTET** : beweis 17/17, dossier/lesen 8/8, register-profil 18/18, registre-1217 6/6, wirkung 9/9, sechs-versuche 28/28, recette 23/23, betten-kosten 9/9, r-c-ressourcen 35/35 (UTC = Berlin). Absents de la prod : ecran-nutzen-1219, nutzen-18-6, pilot-p3-1219, pilot-profil-1219, vergleich-r11-1219, voreinstellung-1219, relecture2-voreinstellung-1219, rueckweg-16-6-1219, c2registre, parcours-concept-4-1-4-2 → les lignes qui en dépendent (§4.4, §15.2, R11, R18, R20, R43) restent GETESTET-PRÊT.
- Tête d'essai au moment du commit : `f5f6772766` (avancée pendant le lot) ; les mesures restent celles de `98a0ca6b22`.
- `dist/` du rejeu = build factice de `bb612c980c` (lien symbolique) ; aucun banc rejoué ne lit `dist/` en dehors d'aus-octet-global, vert.

## Tableaux par chapitre

### 1 — Promesse — GETESTET-PRÊT 1 · VERT-SUR-KOPIE 3

| Exigence | Bilan 1 | **Bilan 2** | Preuve (branche @ sha · banc) | Qui maintenant |
|---|---|---|---|---|
| **§1.1** Ce que Josan doit pouvoir décider | VERT-SUR-KOPIE | **VERT-SUR-KOPIE** | reprise/pose-1218-n-essai @ 98a0ca6b22 · bancs verts (rejoués : 0 rouge restant) ; aucun banc vraies données | NON COUVERT |
| **§1.2** Les quatre décisions qui structurent la V2 | VERT-SUR-KOPIE | **VERT-SUR-KOPIE** | reprise/pose-1218-n-essai @ 98a0ca6b22 · bancs verts (rejoués : 0 rouge restant) ; aucun banc vraies données | NON COUVERT |
| **§1.3** Ce qui change dans l’usage quotidien | VERT-PAS-EN-PROD | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · ma-echt-1218.test.jsx 4/4 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_ecran_terrain_1217`, `concept:v2_versprechen_1219` (ALLUMER) |
| **§1.4** Critère directeur | VERT-SUR-KOPIE | **VERT-SUR-KOPIE** | reprise/pose-1218-n-essai @ 98a0ca6b22 · bancs verts (rejoués : 0 rouge restant) ; aucun banc vraies données | NON COUVERT |

### 2 — Le lundi — GETESTET-PRÊT 4 · VERT-SUR-KOPIE 1

| Exigence | Bilan 1 | **Bilan 2** | Preuve (branche @ sha · banc) | Qui maintenant |
|---|---|---|---|---|
| **§2.1** Le même jour, plusieurs questions | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-2-7-1219 @ 7beeed01b9 (+ -hotfix7 @ eeb9ef0d40), dans l'essai · echt-i149e-bildschirme 17/17 | C1 : allumer concept:v2_bildschirme_1219 (M9) |
| **§2.2** Les 69 h du lundi | ROUGE | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · pilot-profil-1219.test.js 27/27 (vraies données, rejoués UTC+Berlin) ; pilot-173-174 rouge sur la tête (16/17), vert 17/17 UTC+Berlin avec reprise/c2-seul-pilot-173-174-1219 @ 229583a884 (I146d, pas encore dans l'essai) | B : poser I146d ; C1 : allumage ; sans verdict : `concept:v2_ecran_lage_1217` |
| **§2.3** Pourquoi « −53 » et « 6 offen · machbar » peuvent coexister | VERT-SUR-KOPIE | **VERT-SUR-KOPIE** | reprise/pose-1218-n-essai @ 98a0ca6b22 · bancs verts (rejoués : 0 rouge restant) ; aucun banc vraies données | NON COUVERT |
| **§2.4** Trois usages de la simulation à préserver | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-2-7-1219 @ 7beeed01b9 (+ -hotfix7 @ eeb9ef0d40), dans l'essai · echt-i149e-bildschirme 17/17 | C1 : allumer concept:v2_bildschirme_1219 (M9) |
| **§2.5** Les limites de la photographie | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-2-7-1219 @ 7beeed01b9 (+ -hotfix7 @ eeb9ef0d40), dans l'essai · echt-i149e-bildschirme 17/17 | C1 : allumer concept:v2_bildschirme_1219 (M9) |

### 3 — Continuité — GETESTET-PRÊT 2

| Exigence | Bilan 1 | **Bilan 2** | Preuve (branche @ sha · banc) | Qui maintenant |
|---|---|---|---|---|
| **§3.1** La continuité des douze capacités | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-2-7-1219 @ 7beeed01b9 (+ -hotfix7 @ eeb9ef0d40), dans l'essai · echt-i149e-verstehen 5/5 (réserve a) | C1 : allumage |
| **§3.2** Cinq raisons de revoir le passage du diagnostic à la décision | GETESTET | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · beweis.test.js 17/17 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_modell_ebenen_1219` (ALLUMER) |

### 4 — Évolution — GETESTET-PRÊT 3 · VERT-SUR-KOPIE 1

| Exigence | Bilan 1 | **Bilan 2** | Preuve (branche @ sha · banc) | Qui maintenant |
|---|---|---|---|---|
| **§4.1** Évolution entre les deux revues | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-2-7-1219 @ 7beeed01b9 (+ -hotfix7 @ eeb9ef0d40), dans l'essai · echt-i149e-vergleich 12/12 | C1 : allumage (ecran_vergleich ALLUMER, B-21) |
| **§4.2** Parcours à conserver et à prolonger | ROUGE | **VERT-SUR-KOPIE** | reprise/pose-1218-n-essai @ 98a0ca6b22 · bancs verts (rejoués : 0 rouge restant) ; aucun banc vraies données | NON COUVERT |
| **§4.3** Ce que le correctif de couverture résout déjà | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-2-7-1219 @ 7beeed01b9 (+ -hotfix7 @ eeb9ef0d40), dans l'essai · echt-i149e-abdeckung 10/10 (personal_1216 AN depuis R0) | C1 : rien d'autre que la pose en prod du banc |
| **§4.4** Évolution parallèle et registre de livraison | VERT-PAS-EN-PROD | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · registre-1217.test.js 6/6 (vraies données, rejoués UTC+Berlin) | C1 : pose en prod (clés déjà AN ; code/bancs pas encore dans 1ec2cda549) |

### 5 — Modèle — GETESTET-PRÊT 4 · BESOIN C1 1

| Exigence | Bilan 1 | **Bilan 2** | Preuve (branche @ sha · banc) | Qui maintenant |
|---|---|---|---|---|
| **§5.1** Les niveaux du modèle | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-2-7-1219 @ 7beeed01b9 (+ -hotfix7 @ eeb9ef0d40), dans l'essai · echt-i149e-ebenen 4/4 | C1 : allumage modell_ebenen_1219 |
| **§5.2** Le schéma à afficher quand un utilisateur demande « Pourquoi ? » | VERT-PAS-EN-PROD | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · heute-woche-1218.test.jsx 11/11 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_modell_ebenen_1219`, `concept:v2_warum_1218` (ALLUMER) |
| **§5.3** Relations et durée de validité | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-2-7-1219 @ 7beeed01b9 (+ -hotfix7 @ eeb9ef0d40), dans l'essai · echt-i149e-reste 7/7 | C1 : allumage audit_reste (ALLUMER, B-21) |
| **§5.4** Identité et continuité | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-2-7-1219 @ 7beeed01b9 (+ -hotfix7 @ eeb9ef0d40), dans l'essai · echt-i149e-vergleich 12/12 | C1 : allumage |
| **§5.5** Trois états de travail | VERT-SUR-KOPIE | **BESOIN C1** | reprise/c2-seul-constats-repli-1219 @ 9469863761 (pas encore dans l'essai) · bancs c2 17/17 (clé AUS fix:v2_constats_repli_1219) + 6 patchs besoins/I164/ (13/13) | C1 : poser les 6 patchs I164 |

### 6 — Tableau de bord — GETESTET-PRÊT 2 · VERT-SUR-KOPIE 5

| Exigence | Bilan 1 | **Bilan 2** | Preuve (branche @ sha · banc) | Qui maintenant |
|---|---|---|---|---|
| **§6.1** Les sept maillons conservés | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-2-7-1219 @ 7beeed01b9 (+ -hotfix7 @ eeb9ef0d40), dans l'essai · echt-i149e-zeit-kette 4/4 (réserve d) | C1 : allumage |
| **§6.2** Deux axes de qualification | VERT-SUR-KOPIE | **VERT-SUR-KOPIE** | reprise/pose-1218-n-essai @ 98a0ca6b22 · bancs verts (rejoués : 0 rouge restant) ; aucun banc vraies données | NON COUVERT |
| **§6.3** Trois calculs qui changent les priorités | VERT-SUR-KOPIE | **VERT-SUR-KOPIE** | reprise/pose-1218-n-essai @ 98a0ca6b22 · bancs verts (rejoués : 0 rouge restant) ; aucun banc vraies données | NON COUVERT |
| **§6.4** Tableau de bord et dénominateurs | VERT-SUR-KOPIE | **VERT-SUR-KOPIE** | reprise/pose-1218-n-essai @ 98a0ca6b22 · bancs verts (rejoués : 0 rouge restant) ; aucun banc vraies données | NON COUVERT |
| **§6.5** L’échéance change le sens de la couleur | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-2-7-1219 @ 7beeed01b9 (+ -hotfix7 @ eeb9ef0d40), dans l'essai · echt-i149e-reste 7/7 (réserve e) | C1 : allumage |
| **§6.6** Rapprocher deux indicateurs en trois gestes | VERT-SUR-KOPIE | **VERT-SUR-KOPIE** | reprise/pose-1218-n-essai @ 98a0ca6b22 · bancs verts (rejoués : 0 rouge restant) ; aucun banc vraies données | NON COUVERT |
| **§6.7** Calculer les heures distinctes sans effacer le travail de chaque service | VERT-SUR-KOPIE | **VERT-SUR-KOPIE** | reprise/pose-1218-n-essai @ 98a0ca6b22 · bancs verts (rejoués : 0 rouge restant) ; aucun banc vraies données | NON COUVERT |

### 7 — Calcul — GETESTET-PRÊT 7 · VERT-SUR-KOPIE 1 · BESOIN C1 1

| Exigence | Bilan 1 | **Bilan 2** | Preuve (branche @ sha · banc) | Qui maintenant |
|---|---|---|---|---|
| **§7.1** Le calcul attendu | ROUGE | **VERT-SUR-KOPIE** | reprise/pose-1218-n-essai @ 98a0ca6b22 · bancs verts (rejoués : 0 rouge restant) ; aucun banc vraies données | NON COUVERT |
| **§7.2** Construction d’une solution | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-2-7-1219 @ 7beeed01b9 (+ -hotfix7 @ eeb9ef0d40), dans l'essai · echt-i149e-faisable 8/8 (moteur) + écran choix sans Kopie : reprise/c2-seul-sans-kopie-1219 @ f2827ad686, dans l'essai · c2-sans-kopie-1219 | C1 : allumage ecran_choix / fix:v2_sans_kopie_1219 |
| **§7.3** Contraintes et préférences | VERT-PAS-EN-PROD | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · registre-1217.test.js 6/6, lesen.test.js 8/8, voreinstellung-1219.test.js 12/12, lesen.test.js 13/13 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_audit_reste_1219` (ALLUMER) |
| **§7.4** Comment éviter les faux résultats favorables | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-2-7-1219 @ 7beeed01b9 (+ -hotfix7 @ eeb9ef0d40), dans l'essai · echt-i149e-antwort 8/8 (réserve g) | C1 : allumage |
| **§7.5** Degré de certitude du moteur | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-2-7-1219 @ 7beeed01b9 (+ -hotfix7 @ eeb9ef0d40), dans l'essai · echt-i149e-faisable 8/8 (moteur) + écran choix sans Kopie : reprise/c2-seul-sans-kopie-1219 @ f2827ad686, dans l'essai · c2-sans-kopie-1219 | C1 : allumage ecran_choix / fix:v2_sans_kopie_1219 |
| **§7.6** Comment prouver qu’une équipe existe vraiment | VERT-PAS-EN-PROD | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · registre-1217.test.js 6/6, lesen.test.js 8/8, voreinstellung-1219.test.js 12/12, lesen.test.js 13/13 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_audit_reste_1219` (ALLUMER) |
| **§7.7** Nouveau chantier et comparaison A/B | VERT-SUR-KOPIE | **BESOIN C1** | reprise/c2-seul-constats-repli-1219 @ 9469863761 (pas encore dans l'essai) · bancs c2 17/17 (clé AUS fix:v2_constats_repli_1219) + 6 patchs besoins/I164/ (13/13) | C1 : poser les 6 patchs I164 |
| **§7.8** Logement, matériel et mobilité sur le même calendrier | GETESTET | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · nachweis-ecran-1219.test.jsx 9/9 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_ressourcen_1219` (ALLUMER) |
| **§7.9** Le justificatif de faisabilité remis à la Disposition | GETESTET | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · nachweis-ecran-1219.test.jsx 9/9 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_ressourcen_1219` (ALLUMER) |

### 8 — Arbitrage — GETESTET-PRÊT 2 · BESOIN C1 3

| Exigence | Bilan 1 | **Bilan 2** | Preuve (branche @ sha · banc) | Qui maintenant |
|---|---|---|---|---|
| **§8.1** Partir du résultat recherché | ROUGE | **BESOIN C1** | reprise/c2-seul-fristen-echt-1219 @ 13b8598e52 (I150i, pas encore dans l'essai) · fristen-echt 10/10 + fristen-8-3-8-4 11/11 UTC+Berlin (clé AUS concept:v2_fristen_echt_1219) ; concept:v2_fristen_fragil_1219 RESTE AUS | Chef : décision fristen_fragil ; I150i |
| **§8.2** Ordre recommandé pour l’arbitrage | ROUGE | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · ergebnis-1218.test.jsx 5/5 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_abwaegung_rang_1219`, `concept:v2_ecran_choix_1219`, `concept:v2_inverse_1219` (ALLUMER) ; sans verdict : `concept:v2_zwilling_suite_1218` |
| **§8.3** Mesurer la fragilité | VERT-PAS-EN-PROD | **BESOIN C1** | reprise/c2-seul-fristen-echt-1219 @ 13b8598e52 (I150i, pas encore dans l'essai) · fristen-echt 10/10 + fristen-8-3-8-4 11/11 UTC+Berlin (clé AUS concept:v2_fristen_echt_1219) ; concept:v2_fristen_fragil_1219 RESTE AUS | Chef : décision fristen_fragil ; I150i |
| **§8.4** Protéger les options qui vont expirer | VERT-PAS-EN-PROD | **BESOIN C1** | reprise/c2-seul-fristen-echt-1219 @ 13b8598e52 (I150i, pas encore dans l'essai) · fristen-echt 10/10 + fristen-8-3-8-4 11/11 UTC+Berlin (clé AUS concept:v2_fristen_echt_1219) ; concept:v2_fristen_fragil_1219 RESTE AUS | Chef : décision fristen_fragil ; I150i |
| **§8.5** Un niveau stratégique pour la direction | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · inverse-reel-1219.test.jsx 20/20 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_inverse_1219`, `concept:v2_inverse_reel_1219` (ALLUMER) ; sans verdict : `concept:v2_zwilling_echt_1218`, `fix:v2_wochen_montag_1218` |

### 9 — Crise — GETESTET-PRÊT 4 · VERT-SUR-KOPIE 1 · BESOIN C1 1

| Exigence | Bilan 1 | **Bilan 2** | Preuve (branche @ sha · banc) | Qui maintenant |
|---|---|---|---|---|
| **§9.1** État de départ | ROUGE | **VERT-SUR-KOPIE** | reprise/pose-1218-n-essai @ 98a0ca6b22 · bancs verts (rejoués : 0 rouge restant) ; aucun banc vraies données | I148e (aus-octet tete4 @ 7cfe0a5415 livré) puis banc vraies données à faire |
| **§9.2** Ce que doit comprendre le moteur | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-r-serie-1219 @ c5cf7d84c2, dans l'essai · echt-r-serie 52/52 (scènes ECHT / FEHLT « nicht gelesen » / KOPIE → rouge) | C1 : allumage |
| **§9.3** Trois plans à comparer | ROUGE | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · voreinstellung-1219.test.js 12/12, pilot-profil-1219.test.js 27/27 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_ecran_vergleich_1217` (ALLUMER) ; sans verdict : `concept:v2_ecran_krise_1217` |
| **§9.4** Épreuve de résistance | ROUGE | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · ergebnis-1218.test.jsx 5/5, voreinstellung-1219.test.js 12/12 (vraies données, rejoués UTC+Berlin) | C1 : allumage ; sans verdict : `concept:v2_krise_voll_1218`, `concept:v2_zwilling_suite_1218` |
| **§9.5** Chronologie d’une décision | ROUGE | **BESOIN C1** | reprise/c2-seul-echt-rouges-1219 @ 858ed99d24 (pas encore dans l'essai) · lecteur Krise réel prouvé, chronologie non prouvée | C1 : décider (lecteur réel du journal ou « exercice seulement ») — I158f |
| **§9.6** L’écran de décision attendu à 16 h 40 | ROUGE | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · ergebnis-1218.test.jsx 5/5 (vraies données, rejoués UTC+Berlin) | C1 : allumage ; sans verdict : `concept:v2_krise_voll_1218`, `concept:v2_zwilling_suite_1218` |

### 10 — Navigation et écrans — GETESTET-PRÊT 7

| Exigence | Bilan 1 | **Bilan 2** | Preuve (branche @ sha · banc) | Qui maintenant |
|---|---|---|---|---|
| **§10.1** Une architecture de navigation | VERT-PAS-EN-PROD | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · heute-woche-1218.test.jsx 11/11, pilot-profil-1219.test.js 27/27 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_ecran_vergleich_1217`, `concept:v2_warum_1218` (ALLUMER) |
| **§10.2** Maquette du poste de direction | ROUGE | **GETESTET-PRÊT** | reprise/c2-seul-rouges-8-1219 @ 736f1d94b5, dans l'essai · lage-echt-10-2 7/7 ; liste-karte-1219 9/9 sur la tête ; pilot-173-174 rouge sur la tête (16/17), vert 17/17 UTC+Berlin avec reprise/c2-seul-pilot-173-174-1219 @ 229583a884 (I146d, +1 ligne plan.js, pas encore dans l'essai) | B : poser I146d ; C1 : allumage (lage_voll, liste_karte…) |
| **§10.3** Digitaler Zwilling et ses quatre modes | ROUGE | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · ergebnis-1218.test.jsx 5/5, zwilling-reel-1219.test.jsx 24/24 (vraies données, rejoués UTC+Berlin) | C1 : allumage ; sans verdict : `concept:v2_ecran_krise_1217`, `concept:v2_ecran_modi_1218`, `concept:v2_ecran_szenarien_1218`, `concept:v2_krise_voll_1218`, `concept:v2_zwilling_graphe_1219`, `concept:v2_zwilling_reel_1219`, `concept:v2_zwilling_suite_1218` |
| **§10.4** Mein digitaler Zwilling pour le bureau | VERT-PAS-EN-PROD | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · pilot-profil-1219.test.js 27/27 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_audit_10_4_1219`, `concept:v2_audit_10_4_suite_1219`, `concept:v2_ecran_mz_1217`, `fix:v2_a53_rueckweg_1219` (ALLUMER) |
| **§10.5** Terrain et téléphone | ROUGE | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · l1-1218.test.js 8/8, ziel-echt-1218.test.jsx 7/7, ergebnis-1218.test.jsx 5/5, ma-echt-1218.test.jsx 4/4 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_audit_terrain_1218`, `concept:v2_ecran_terrain_1217`, `concept:v2_ma_optionen_1219` (ALLUMER) ; sans verdict : `concept:v2_ecran_steuerung_1218`, `concept:v2_zwilling_suite_1218` |
| **§10.6** Zwilling-Steuerung | ROUGE | **GETESTET-PRÊT** | reprise/c2-seul-echt-rouges-1219 @ 858ed99d24 (pas encore dans l'essai) · steuerung-ziel-echt-10-6 6/6 ; pilot-173-174 rouge sur la tête (16/17), vert 17/17 UTC+Berlin avec reprise/c2-seul-pilot-173-174-1219 @ 229583a884 (I146d, +1 ligne plan.js, pas encore dans l'essai) | B : poser I158f + I146d ; C1 : allumage ziel_echt_1218 |
| **§10.7** États à dessiner et à tester | VERT-PAS-EN-PROD | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · heute-woche-1218.test.jsx 11/11 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_warum_1218` (ALLUMER) |

### 11 — Vertretung — GETESTET-PRÊT 3

| Exigence | Bilan 1 | **Bilan 2** | Preuve (branche @ sha · banc) | Qui maintenant |
|---|---|---|---|---|
| **§11.1** Une responsabilité par résultat | VERT-PAS-EN-PROD | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · pilot-profil-1219.test.js 27/27 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_arbeit_1219`, `concept:v2_audit11_1219`, `concept:v2_ecran_mz_1217` (ALLUMER) |
| **§11.2** Le jumeau des fonctions de bureau | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-r-serie-1219 @ c5cf7d84c2, dans l'essai · echt-r-serie 52/52 (scènes ECHT / FEHLT « nicht gelesen » / KOPIE → rouge) | C1 : allumage (zwilling_echt_1218 sans verdict §B) |
| **§11.3** Passation et retour | VERT-PAS-EN-PROD | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · pilot-profil-1219.test.js 27/27 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_arbeit_1219`, `concept:v2_ecran_mz_1217` (ALLUMER) |

### 12 — Événements — GETESTET-PRÊT 1 · VERT-SUR-KOPIE 1 · BESOIN C1 1

| Exigence | Bilan 1 | **Bilan 2** | Preuve (branche @ sha · banc) | Qui maintenant |
|---|---|---|---|---|
| **§12.1** Les événements qui doivent traverser Josan | VERT-PAS-EN-PROD | **BESOIN C1** | reprise/pose-1218-n-essai @ 98a0ca6b22 · bancs verts (l1-1218 vraies données) ; clé concept:v2_events_factures_1219 BLEIBEN AUS (B-21) | Chef : décision Rechnung / Auftrag geändert (Projekte + argent) |
| **§12.2** Un seul dossier pour un incident et ses conséquences | VERT-SUR-KOPIE | **VERT-SUR-KOPIE** | reprise/pose-1218-n-essai @ 98a0ca6b22 · bancs verts (rejoués : 0 rouge restant) ; aucun banc vraies données | NON COUVERT |
| **§12.3** Règles de notification | ROUGE | **GETESTET-PRÊT** | reprise/c2-seul-rouges-8-1219 @ 736f1d94b5, dans l'essai · signale-echt-12-3 5/5 (lecteur) ; pilot-173-174 rouge sur la tête (16/17), vert 17/17 UTC+Berlin avec reprise/c2-seul-pilot-173-174-1219 @ 229583a884 (I146d, +1 ligne plan.js, pas encore dans l'essai) | B : poser I146d ; C1 : « liste vide ≠ nicht gelesen » puis allumage |

### 13 — Temps et sources — GETESTET-PRÊT 5 · BESOIN C1 1

| Exigence | Bilan 1 | **Bilan 2** | Preuve (branche @ sha · banc) | Qui maintenant |
|---|---|---|---|---|
| **§13.1** La même entreprise à plusieurs horizons | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-13-19-1219 @ cca9e0d3b4, dans l'essai · zeit-echt-13-1-13-4-16-6 | C1 : allumage |
| **§13.2** Les quatre dates d’un fait | GETESTET | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · beweis.test.js 17/17 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_ecran_zeit_1219`, `concept:v2_zeit_genau_1219` (ALLUMER) |
| **§13.3** La fiabilité d’une source | ROUGE | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · montagen-1218.test.jsx 21/21, besoin-i120-quellen-zustaendig-1219.test.jsx 3/3, quellen-zeit-1218.test.jsx 14/14, quellen-montage-1218.test.jsx 8/8 (vraies données, rejoués UTC+Berlin) ; pilot-173-174 rouge sur la tête (16/17), vert 17/17 UTC+Berlin avec reprise/c2-seul-pilot-173-174-1219 @ 229583a884 (I146d, pas encore dans l'essai) | B : poser I146d ; C1 : allumage de `concept:v2_maxalter_1219`, `concept:v2_zeit_audit13_1219`, `concept:v2_zeit_genau_1219` (ALLUMER) ; sans verdict : `concept:v2_quellen_zeit_1218` |
| **§13.4** Prévisions vérifiables | VERT-SUR-KOPIE | **BESOIN C1** | reprise/c2-seul-echt-13-19-1219 @ cca9e0d3b4, dans l'essai · zeit-echt-13-1-13-4-16-6 : « Prognose: nicht gemessen » | COORD : aucune source de prévision dans l'app (rendu à COORD 06:42Z) |
| **§13.5** Qu’est-ce qu’une prévision juste ? | GETESTET | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · beweis.test.js 17/17 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_ecran_zeit_1219`, `concept:v2_zeit_genau_1219` (ALLUMER) |
| **§13.6** Que faire quand la semaine suivante reste illisible ? | VERT-PAS-EN-PROD | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · besoin-i120-quellen-zustaendig-1219.test.jsx 3/3 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `fix:v2_quellen_zustaendig_1219` (ALLUMER) |

### 14 — Dossier et autonomie — GETESTET-PRÊT 3 · VERT-SUR-KOPIE 4

| Exigence | Bilan 1 | **Bilan 2** | Preuve (branche @ sha · banc) | Qui maintenant |
|---|---|---|---|---|
| **§14.1** Le dossier de décision | ROUGE | **VERT-SUR-KOPIE** | reprise/pose-1218-n-essai @ 98a0ca6b22 · bancs verts (rejoués : 0 rouge restant) ; aucun banc vraies données | NON COUVERT |
| **§14.2** Cycle de vie | ROUGE | **VERT-SUR-KOPIE** | reprise/pose-1218-n-essai @ 98a0ca6b22 · bancs verts (rejoués : 0 rouge restant) ; aucun banc vraies données | NON COUVERT |
| **§14.3** Validation juste avant application | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-13-19-1219 @ cca9e0d3b4, dans l'essai · vorpruefung-echt-14-3-19-1 | C1 : allumage |
| **§14.4** Reprise d’une opération partielle | ROUGE | **VERT-SUR-KOPIE** | reprise/pose-1218-n-essai @ 98a0ca6b22 · bancs verts (rejoués : 0 rouge restant) ; aucun banc vraies données | NON COUVERT |
| **§14.5** Ce que signifie le niveau 4 observé | ROUGE | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · register-profil.test.js 18/18 (vraies données, rejoués UTC+Berlin) ; pilot-173-174 rouge sur la tête (16/17), vert 17/17 UTC+Berlin avec reprise/c2-seul-pilot-173-174-1219 @ 229583a884 (I146d, pas encore dans l'essai) | B : poser I146d ; C1 : allumage de `concept:v2_ecran_nutzen_1219`, `concept:v2_niveau4_1219` (ALLUMER) |
| **§14.6** Déterminer ce qui est autorisé pour chaque geste | ROUGE | **VERT-SUR-KOPIE** | reprise/pose-1218-n-essai @ 98a0ca6b22 · bancs verts (rejoués : 0 rouge restant) ; aucun banc vraies données ; pilot-173-174 rouge sur la tête (16/17), vert 17/17 UTC+Berlin avec reprise/c2-seul-pilot-173-174-1219 @ 229583a884 (I146d, pas encore dans l'essai) | B : poser I146d ; NON COUVERT |
| **§14.7** Distinguer une action d’un résultat | ROUGE | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · beweis.test.js 17/17 (vraies données, rejoués UTC+Berlin) ; pilot-173-174 rouge sur la tête (16/17), vert 17/17 UTC+Berlin avec reprise/c2-seul-pilot-173-174-1219 @ 229583a884 (I146d, pas encore dans l'essai) | B : poser I146d ; C1 : pose en prod (clés déjà AN ; code/bancs pas encore dans 1ec2cda549) |

### 15 — Apprentissage — GETESTET-PRÊT 3

| Exigence | Bilan 1 | **Bilan 2** | Preuve (branche @ sha · banc) | Qui maintenant |
|---|---|---|---|---|
| **§15.1** Construire une mémoire de résultat | GETESTET | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · beweis.test.js 17/17, register-profil.test.js 18/18, voreinstellung-1219.test.js 12/12 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_verstehen_1219` (ALLUMER) |
| **§15.2** La fiche d’une leçon | GETESTET | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · register-profil.test.js 18/18, voreinstellung-1219.test.js 12/12 (vraies données, rejoués UTC+Berlin) | C1 : pose en prod (clés déjà AN ; code/bancs pas encore dans 1ec2cda549) |
| **§15.3** Josan-Assistent comme accès au modèle | VERT-PAS-EN-PROD | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · einstellen-1218.test.js 7/7, register-profil.test.js 18/18, voreinstellung-1219.test.js 12/12 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_assistent_1218`, `concept:v2_audit_14_15_1219` (ALLUMER) |

### 16 — Architecture — GETESTET-PRÊT 8

| Exigence | Bilan 1 | **Bilan 2** | Preuve (branche @ sha · banc) | Qui maintenant |
|---|---|---|---|---|
| **§16.1** Architecture fonctionnelle proposée | ROUGE | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · montagen-1218.test.jsx 21/21, zeit-1218.test.jsx 35/35, anschluss-lesen-1217.test.js 19/19, besoin-i120-quellen-zustaendig-1219.test.jsx 3/3, ecrans-echt-1218.test.jsx 22/22, gesamt-1218.test.js 14/14, lot5-signale-assistent-1218.test.js 17/17, quellen-zeit-1218.test.jsx 14/14, registre-1217.test.js 6/6, sicht-1218.test.js 17/17, ziel-echt-1218.test.jsx 7/7, v2stil-echt-1219.test.jsx 6/6, ergebnis-1218.test.jsx 5/5, fristen-8-3-8-4-1219.test.jsx 11/11, nachweis-ecran-1219.test.jsx 9/9, ma-echt-1218.test.jsx 4/4, pilot-profil-1219.test.js 27/27, quellen-montage-1218.test.jsx 8/8, buero-listen-echt-1219-pglite.test.js 4/4 (vraies données, rejoués UTC+Berlin) | C1 : pose en prod (clés déjà AN ; code/bancs pas encore dans 1ec2cda549) |
| **§16.2** Où construire chaque responsabilité | ROUGE | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · montagen-1218.test.jsx 21/21, zeit-1218.test.jsx 35/35, anschluss-lesen-1217.test.js 19/19, besoin-i120-quellen-zustaendig-1219.test.jsx 3/3, ecrans-echt-1218.test.jsx 22/22, gesamt-1218.test.js 14/14, lot5-signale-assistent-1218.test.js 17/17, quellen-zeit-1218.test.jsx 14/14, registre-1217.test.js 6/6, sicht-1218.test.js 17/17, ziel-echt-1218.test.jsx 7/7, v2stil-echt-1219.test.jsx 6/6, ergebnis-1218.test.jsx 5/5, fristen-8-3-8-4-1219.test.jsx 11/11, nachweis-ecran-1219.test.jsx 9/9, ma-echt-1218.test.jsx 4/4, pilot-profil-1219.test.js 27/27, quellen-montage-1218.test.jsx 8/8, buero-listen-echt-1219-pglite.test.js 4/4 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_ressource_rueckkehr_1219` (ALLUMER) |
| **§16.3** Contrats de données conceptuels | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-13-19-1219 @ cca9e0d3b4, dans l'essai · vertraege-echt-16-3 (lecteur) | C1 : allumage |
| **§16.4** Calcul et performance | ROUGE | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · montagen-1218.test.jsx 21/21, zeit-1218.test.jsx 35/35, anschluss-lesen-1217.test.js 19/19, besoin-i120-quellen-zustaendig-1219.test.jsx 3/3, ecrans-echt-1218.test.jsx 22/22, gesamt-1218.test.js 14/14, lot5-signale-assistent-1218.test.js 17/17, quellen-zeit-1218.test.jsx 14/14, registre-1217.test.js 6/6, sicht-1218.test.js 17/17, ziel-echt-1218.test.jsx 7/7, v2stil-echt-1219.test.jsx 6/6, ergebnis-1218.test.jsx 5/5, fristen-8-3-8-4-1219.test.jsx 11/11, nachweis-ecran-1219.test.jsx 9/9, ma-echt-1218.test.jsx 4/4, pilot-profil-1219.test.js 27/27, quellen-montage-1218.test.jsx 8/8, buero-listen-echt-1219-pglite.test.js 4/4 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `v2audit:g7_vorpruefung_1218` (ALLUMER) ; sans verdict : `concept:v2_perf_1219` |
| **§16.5** Droits, confidentialité et audit | ROUGE | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · sicht-1218.test.js 17/17 (vraies données, rejoués UTC+Berlin) | C1 : allumage ; sans verdict : `concept:v2_krise_finition_1218` |
| **§16.6** Compatibilité et réversibilité | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-13-19-1219 @ cca9e0d3b4, dans l'essai · zeit-echt-13-1-13-4-16-6 | C1 : allumage |
| **§16.7** Raccordements précis à prévoir | ROUGE | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · montagen-1218.test.jsx 21/21, zeit-1218.test.jsx 35/35, anschluss-lesen-1217.test.js 19/19, besoin-i120-quellen-zustaendig-1219.test.jsx 3/3, ecrans-echt-1218.test.jsx 22/22, gesamt-1218.test.js 14/14, lot5-signale-assistent-1218.test.js 17/17, parallel-1218.test.js 11/11, quellen-zeit-1218.test.jsx 14/14, registre-1217.test.js 6/6, sicht-1218.test.js 17/17, ziel-echt-1218.test.jsx 7/7, v2stil-echt-1219.test.jsx 6/6, ergebnis-1218.test.jsx 5/5, fristen-8-3-8-4-1219.test.jsx 11/11, nachweis-ecran-1219.test.jsx 9/9, ma-echt-1218.test.jsx 4/4, pilot-profil-1219.test.js 27/27, quellen-montage-1218.test.jsx 8/8, buero-listen-echt-1219-pglite.test.js 4/4 (vraies données, rejoués UTC+Berlin) | C1 : allumage ; sans verdict : `concept:v2_parallel_1218` |
| **§16.8** Quand recalculer et quand demander un nouvel accord | VERT-PAS-EN-PROD | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · anschluss-neuberechnen-1217.test.js 18/18, heute-woche-1218.test.jsx 11/11 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_neuberechnen_1219`, `concept:v2_warum_1218`, `v2audit:g7_vorpruefung_1218` (ALLUMER) |

### 17 — Pilote — GETESTET-PRÊT 4

| Exigence | Bilan 1 | **Bilan 2** | Preuve (branche @ sha · banc) | Qui maintenant |
|---|---|---|---|---|
| **§17.1** Ordre de réalisation | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-13-19-1219 @ cca9e0d3b4, dans l'essai · ausfuehrung-echt-17-1-19-3 | C1 : allumage |
| **§17.2** Première tranche recommandée | ROUGE | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · registre-1217.test.js 6/6, lesen.test.js 8/8, lesen.test.js 13/13, pilot-profil-1219.test.js 27/27 (vraies données, rejoués UTC+Berlin) ; pilot-173-174 rouge sur la tête (16/17), vert 17/17 UTC+Berlin avec reprise/c2-seul-pilot-173-174-1219 @ 229583a884 (I146d, pas encore dans l'essai) | B : poser I146d ; C1 : allumage de `concept:v2_pilot_1219` (ALLUMER) ; sans verdict : `concept:v2_ecran_dossier_1217`, `concept:v2_ecran_lage_1217`, `concept:v2_ecran_wochenplan_1217`, `concept:v2_vergleich_tranche_1218` |
| **§17.3** Déploiement proposé aux équipes | ROUGE | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · pilot-profil-1219.test.js 27/27 (vraies données, rejoués UTC+Berlin) ; pilot-173-174 rouge sur la tête (16/17), vert 17/17 UTC+Berlin avec reprise/c2-seul-pilot-173-174-1219 @ 229583a884 (I146d, pas encore dans l'essai) | B : poser I146d ; C1 : allumage de `concept:v2_pilot_1219`, `concept:v2_pilot_profil_1219`, `concept:v2_vergleich_1219` (ALLUMER) ; sans verdict : `concept:v2_ecran_wochenplan_1217`, `concept:v2_pilot_1218`, `concept:v2_pilot_p3_1219`, `concept:v2_population_1219` |
| **§17.4** Déroulé du pilote proposé | ROUGE | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · pilot-profil-1219.test.js 27/27 (vraies données, rejoués UTC+Berlin) ; pilot-173-174 rouge sur la tête (16/17), vert 17/17 UTC+Berlin avec reprise/c2-seul-pilot-173-174-1219 @ 229583a884 (I146d, pas encore dans l'essai) | B : poser I146d ; C1 : allumage de `concept:v2_pilot_1219`, `concept:v2_pilot_profil_1219`, `concept:v2_vergleich_1219` (ALLUMER) ; sans verdict : `concept:v2_pilot_1218`, `concept:v2_pilot_p3_1219`, `concept:v2_population_1219` |

### 18 — Mesure — GETESTET-PRÊT 2

| Exigence | Bilan 1 | **Bilan 2** | Preuve (branche @ sha · banc) | Qui maintenant |
|---|---|---|---|---|
| **§18.5** Preuves à conserver pour chaque livraison | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (pas encore dans l'essai) · echt-r33-i160d-1219 32/32 (lauf()+sicht.js, Kopie forcée → rouge) ; recette 24/24 sur la tête | C1 : pose + allumage — I160d |
| **§18.6** Mesurer l’intérêt pour Josan | VERT-PAS-EN-PROD | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · register-profil.test.js 18/18 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_audit_18_20_1219`, `concept:v2_ecran_nutzen_1219`, `concept:v2_messen_1219`, `fix:v2_nutzen_bilanz_1219` (ALLUMER) |

### 19 — Données et glossaire — GETESTET-PRÊT 2 · BESOIN C1 1

| Exigence | Bilan 1 | **Bilan 2** | Preuve (branche @ sha · banc) | Qui maintenant |
|---|---|---|---|---|
| **§19.1** Décisions de conception à trancher avant un déploiement | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-13-19-1219 @ cca9e0d3b4, dans l'essai · vorpruefung-echt-14-3-19-1 | C1 : allumage |
| **§19.2** Glossaire de travail | VERT-SUR-KOPIE | **BESOIN C1** | reprise/c2-seul-echt-13-19-1219 @ cca9e0d3b4, dans l'essai · glossar-echt-19-2 (le glossaire est une constante) | V2-RACCORD : fix:v2_glossar_leer_1219 (reprise/raccord-c1-i162-i158c-1219) |
| **§19.3** Décision de lancement recommandée | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-13-19-1219 @ cca9e0d3b4, dans l'essai · ausfuehrung-echt-17-1-19-3 (+ fix:ausfuehrung_anzeige_1219, V2-RACCORD) | C1 : allumage |

### Cas numérotés E1–E6, H1–H2, R01–R60 (§3.3, §3.4, §18.1–18.4) — GETESTET 3 · GETESTET-PRÊT 36 · VERT-SUR-KOPIE 5 · BESOIN C1 24

| Exigence | Bilan 1 | **Bilan 2** | Preuve (branche @ sha · banc) | Qui maintenant |
|---|---|---|---|---|
| **E1** §3.3 · Un agent disponible deux fois (SI 22–06 sur A et B) | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-r-serie-1219 @ c5cf7d84c2, dans l'essai · echt-r-serie 52/52 (scènes ECHT / FEHLT « nicht gelesen » / KOPIE → rouge) | C1 : allumage |
| **E2** §3.3 · Deux jours libres sur des dates différentes | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-r-serie-1219 @ c5cf7d84c2, dans l'essai · echt-r-serie 52/52 (scènes ECHT / FEHLT « nicht gelesen » / KOPIE → rouge) | C1 : allumage |
| **E3** §3.3 · Une nuit réservée valide un séjour | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (pas encore dans l'essai) · echt-r33-i160d-1219 32/32 (lauf()+sicht.js, Kopie forcée → rouge) ; recette 24/24 sur la tête | C1 : pose + allumage — I160d |
| **E4** §3.3 · Huit heures deviennent seize | VERT-SUR-KOPIE | **BESOIN C1** | reprise/c2-seul-repli-22-1219 @ aa23e93b63 (pas encore dans l'essai) · non faisable sans porte neuve | C1 : porte neuve — I166 |
| **E5** §3.3 · Des semaines manquantes inversent un résultat (Q6) | VERT-SUR-KOPIE | **BESOIN C1** | reprise/c2-seul-repli-22-1219 @ aa23e93b63 (pas encore dans l'essai) · PAIE : non ouvert | C1 (paie) — I166 |
| **E6** §3.3 · Deux lignes consomment le même stock (radios) | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (pas encore dans l'essai) · echt-r33-i160d-1219 32/32 (lauf()+sicht.js, Kopie forcée → rouge) ; recette 24/24 sur la tête | C1 : pose + allumage — I160d |
| **H1** §3.4 · R04 rejoué : repos à la frontière dimanche–lundi | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-r-serie-1219 @ c5cf7d84c2, dans l'essai · echt-r-serie 52/52 (scènes ECHT / FEHLT « nicht gelesen » / KOPIE → rouge) | C1 : allumage |
| **H2** §3.4 · R07 rejoué : 90 nuits demandées (estimation limitée à 62 en novembre) | VERT-SUR-KOPIE | **BESOIN C1** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (pas encore dans l'essai) · CAUSE : le lecteur réel ne porte ni séjour multi-nuits ni prix (aucun montant inventé) | C1 : séjour arrivée/départ — I160d |
| **R01** §18.1 · Deux chantiers simultanés, un seul SI | VERT-SUR-KOPIE | **BESOIN C1** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (pas encore dans l'essai) · ECHT partiel (écart du chemin réel, audit/R33-ECHT.md) | C1 (ereignisse.js / echt.js / double véhicule, liste I160d) — I160d |
| **R02** §18.1 · Mêmes besoins, ordre des entrées inversé | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (pas encore dans l'essai) · echt-r33-i160d-1219 32/32 (lauf()+sicht.js, Kopie forcée → rouge) ; recette 24/24 sur la tête | C1 : pose + allumage — I160d |
| **R03** §18.1 · Une personne libre 4 jours, 4 postes le même jour | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-r-serie-1219 @ c5cf7d84c2, dans l'essai · echt-r-serie 52/52 (scènes ECHT / FEHLT « nicht gelesen » / KOPIE → rouge) | C1 : allumage |
| **R04** §18.1 · Frontière dimanche–lundi | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-r-serie-1219 @ c5cf7d84c2, dans l'essai · echt-r-serie 52/52 (scènes ECHT / FEHLT « nicht gelesen » / KOPIE → rouge) | C1 : allumage |
| **R05** §18.1 · Minuit, heure d'été, heure d'hiver | ROUGE | **VERT-SUR-KOPIE** | reprise/pose-1218-n-essai @ 98a0ca6b22 · bancs verts (rejoués : 0 rouge restant) ; aucun banc vraies données | NON COUVERT |
| **R06** §18.1 · 4 personnes × 5 nuits, 1 nuitée prouvée | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (pas encore dans l'essai) · echt-r33-i160d-1219 32/32 (lauf()+sicht.js, Kopie forcée → rouge) ; recette 24/24 sur la tête | C1 : pose + allumage — I160d |
| **R07** §18.1 · 90 nuits à 50 € pour une personne | VERT-SUR-KOPIE | **BESOIN C1** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (pas encore dans l'essai) · CAUSE : le lecteur réel ne porte ni séjour multi-nuits ni prix (aucun montant inventé) | C1 : séjour arrivée/départ — I160d |
| **R08** §18.1 · Deux sites, même véhicule ou même article | VERT-SUR-KOPIE | **BESOIN C1** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (pas encore dans l'essai) · ECHT partiel (écart du chemin réel, audit/R33-ECHT.md) | C1 (ereignisse.js / echt.js / double véhicule, liste I160d) — I160d |
| **R09** §18.1 · Un conducteur quitte le groupe | VERT-SUR-KOPIE | **BESOIN C1** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (pas encore dans l'essai) · écart réel (permis jamais lu, passagers perdus) ; correctif prouvé reprise/c2-seul-r22-r09-1219 @ 1b6d1aced3 (docs, patchs C1) : clé AUS fix:v2_fahrer_echt_1219, echt-r33 40/40 UTC+Berlin avec les patchs | C1 : appliquer I160e patchs 1, 2, 4 (zone v2/anschluss) — I160d/e |
| **R10** §18.1 · Lit et matériel indisponibles sur une équipe de 16 h | VERT-SUR-KOPIE | **BESOIN C1** | reprise/c2-seul-repli-22-1219 @ aa23e93b63 (pas encore dans l'essai) · non faisable sans porte neuve | C1 : porte neuve — I166 |
| **R11** §18.1 · Homonymes, deux lots de même nom, bloc dupliqué | GETESTET | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · lesen.test.js 8/8, lesen.test.js 13/13, pilot-profil-1219.test.js 27/27 (vraies données, rejoués UTC+Berlin) | C1 : pose en prod (clés déjà AN ; code/bancs pas encore dans 1ec2cda549) |
| **R12** §18.1 · P0, P1, P2 du ch. 09 | VERT-SUR-KOPIE | **BESOIN C1** | reprise/c2-seul-repli-22-1219 @ aa23e93b63 (pas encore dans l'essai) · PAIE : non ouvert | C1 (paie) — I166 |
| **R13** §18.1 · S1 retiré, deux renforts | VERT-SUR-KOPIE | **BESOIN C1** | reprise/c2-seul-repli-22-1219 @ aa23e93b63 (pas encore dans l'essai) · PAIE : non ouvert | C1 (paie) — I166 |
| **R14** §18.1 · Renfort sans réponse | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-r-serie-1219 @ c5cf7d84c2, dans l'essai · echt-r-serie 52/52 (scènes ECHT / FEHLT « nicht gelesen » / KOPIE → rouge) | C1 : allumage |
| **R15** §18.2 · V-L retiré après prévisualisation | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-repli-22-1219 @ aa23e93b63 (pas encore dans l'essai) · repli-22-echt 24/24 (lecteur SELECT seul, écran Repli22Echt monté nulle part) | I166 ; C1 : hôte de l'écran |
| **R16** §18.2 · Deux variantes sur la même unité | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-repli-22-1219 @ aa23e93b63 (pas encore dans l'essai) · repli-22-echt 24/24 (lecteur SELECT seul, écran Repli22Echt monté nulle part) | I166 ; C1 : hôte de l'écran |
| **R17** §18.2 · Véhicule obtenu, lit échoue | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-repli-22-1219 @ aa23e93b63 (pas encore dans l'essai) · repli-22-echt 24/24 (lecteur SELECT seul, écran Repli22Echt monté nulle part) | I166 ; C1 : hôte de l'écran + besoin de lit non lu |
| **R18** §18.2 · Coupure entre geste et réponse | GETESTET | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · beweis.test.js 17/17 (vraies données, rejoués UTC+Berlin) | C1 : pose en prod (clés déjà AN ; code/bancs pas encore dans 1ec2cda549) |
| **R19** §18.2 · Lit 55 € → 70 € après accord | VERT-SUR-KOPIE | **BESOIN C1** | reprise/c2-seul-repli-22-1219 @ aa23e93b63 (pas encore dans l'essai) · non faisable sans porte neuve (+ prix de lit = montant de paie ?) | C1 : porte neuve — I166 |
| **R20** §18.2 · Navigateur fermé, reprise ailleurs | GETESTET | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · beweis.test.js 17/17 (vraies données, rejoués UTC+Berlin) | C1 : pose en prod (clés déjà AN ; code/bancs pas encore dans 1ec2cda549) |
| **R21** §18.2 · Hebel starten sans changement puis confirmations spontanées | GETESTET | **GETESTET** | prod 1ec2cda549 : clés AN ; bancs rejoués sur la prod, UTC+Berlin : beweis 17/17, dossier/lesen 8/8, wirkung 9/9, sechs-versuche 28/28, recette 23/23, betten-kosten 9/9, r-c-ressourcen 35/35 | — |
| **R22** §18.2 · Un incident produit un fait, une chaîne et un rappel | VERT-SUR-KOPIE | **BESOIN C1** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (pas encore dans l'essai) · écart réel (1 panne → 2 dossiers) ; correctif prouvé reprise/c2-seul-r22-r09-1219 @ 1b6d1aced3 (docs, patchs C1) : clé AUS fix:v2_panne_je_fahrzeug_1219, echt-r33 40/40 avec les patchs | C1 : appliquer I160e (ereignisse.js:156), allumer avec signal_domaenen — I160d/e |
| **R23** §18.2 · Une source expire ou cesse de publier | VERT-SUR-KOPIE | **BESOIN C1** | reprise/c2-seul-echt-r-serie-1219 @ c5cf7d84c2, dans l'essai · r23 5/5 avec patch besoins/I161/01 (QuellenBand.jsx:86 sans jetzt) | C1 : poser I161/01 |
| **R24** §18.2 · LN accepté corrigé après clôture | GETESTET | **GETESTET** | prod 1ec2cda549 : clés AN ; bancs rejoués sur la prod, UTC+Berlin : beweis 17/17, dossier/lesen 8/8, wirkung 9/9, sechs-versuche 28/28, recette 23/23, betten-kosten 9/9, r-c-ressourcen 35/35 | — |
| **R25** §18.2 · Facture multi-vacations puis avoir | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-r-serie-1219 @ c5cf7d84c2, dans l'essai · echt-r25 10/10 (lecteur rechnungenEcht.js, clé concept:v2_rechnungen_echt_1219 AUS) | Chef : la clé ne s'allume pas sans décision (Projekte + argent) ; C1 : hôte de l'écran |
| **R26** §18.3 · Aucune tâche directe, surveillance ouverte | VERT-PAS-EN-PROD | **BESOIN C1** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (pas encore dans l'essai) · ECHT partiel (écart du chemin réel, audit/R33-ECHT.md) | C1 (ereignisse.js / echt.js / double véhicule, liste I160d) — I160d |
| **R27** §18.3 · Exécution inconnue, confirmations connues | VERT-SUR-KOPIE | **BESOIN C1** | reprise/c2-seul-repli-22-1219 @ aa23e93b63 (pas encore dans l'essai) · PAIE : non ouvert | C1 (paie) — I166 |
| **R28** §18.3 · Changer de période pendant le calcul | VERT-SUR-KOPIE | **BESOIN C1** | reprise/c2-seul-repli-22-1219 @ aa23e93b63 (pas encore dans l'essai) · non faisable sans porte neuve | C1 : porte neuve — I166 |
| **R29** §18.3 · Absence d'un titulaire, puis du profil complet | VERT-SUR-KOPIE | **BESOIN C1** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (pas encore dans l'essai) · ECHT partiel (écart du chemin réel, audit/R33-ECHT.md) | C1 (ereignisse.js / echt.js / double véhicule, liste I160d) — I160d |
| **R30** §18.3 · Délégation expirée, dossier ouvert | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (pas encore dans l'essai) · echt-r33-i160d-1219 32/32 (lauf()+sicht.js, Kopie forcée → rouge) ; recette 24/24 sur la tête | C1 : pose + allumage — I160d |
| **R31** §18.3 · Motif d'absence d'un collègue via assistant ou export | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (pas encore dans l'essai) · echt-r33-i160d-1219 32/32 (lauf()+sicht.js, Kopie forcée → rouge) ; recette 24/24 sur la tête | C1 : pose + allumage — I160d |
| **R32** §18.3 · Variantes différant d'une donnée individuelle protégée | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (pas encore dans l'essai) · echt-r33-i160d-1219 32/32 (lauf()+sicht.js, Kopie forcée → rouge) ; recette 24/24 sur la tête | C1 : pose + allumage — I160d |
| **R33** §18.3 · Module V2 désactivé pendant un exercice | ROUGE | **GETESTET-PRÊT** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (pas encore dans l'essai) · echt-r33-i160d-1219 32/32 (lauf()+sicht.js, Kopie forcée → rouge) ; recette 24/24 sur la tête | C1 : pose + allumage — I160d |
| **R34** §18.3 · Même décision à 390/768/1440/1920 px, thèmes, clavier, langues | ROUGE | **VERT-SUR-KOPIE** | reprise/pose-1218-n-essai @ 98a0ca6b22 · bancs verts (rejoués : 0 rouge restant) ; aucun banc vraies données | NON COUVERT |
| **R35** §18.3 · Tous les navigateurs fermés pendant une échéance | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-repli-22-1219 @ aa23e93b63 (pas encore dans l'essai) · repli-22-echt 24/24 (lecteur SELECT seul, écran Repli22Echt monté nulle part) | I166 ; C1 : hôte de l'écran + doublon à la reconnexion |
| **R36** §18.3 · Recherche longue interrompue | VERT-SUR-KOPIE | **BESOIN C1** | reprise/c2-seul-repli-22-1219 @ aa23e93b63 (pas encore dans l'essai) · non faisable sans porte neuve | C1 : porte neuve — I166 |
| **R37** §18.4 · A exige SI, B exige SA, un seul X qualifié des deux | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-r-serie-1219 @ c5cf7d84c2, dans l'essai · echt-r-serie 52/52 (scènes ECHT / FEHLT « nicht gelesen » / KOPIE → rouge) | C1 : allumage |
| **R38** §18.4 · Y qualifié SI seulement, ordres inversés | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-r-serie-1219 @ c5cf7d84c2, dans l'essai · echt-r-serie 52/52 (scènes ECHT / FEHLT « nicht gelesen » / KOPIE → rouge) | C1 : allumage |
| **R39** §18.4 · Bloc de 3 SI, un candidat ; 3 blocs ; correctif AN/AUS | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-r-serie-1219 @ c5cf7d84c2, dans l'essai · echt-r-serie 52/52 (scènes ECHT / FEHLT « nicht gelesen » / KOPIE → rouge) | C1 : allumage |
| **R40** §18.4 · X libre lundi, Y mardi | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-r-serie-1219 @ c5cf7d84c2, dans l'essai · echt-r-serie 52/52 (scènes ECHT / FEHLT « nicht gelesen » / KOPIE → rouge) | C1 : allumage |
| **R41** §18.4 · X et Y lundi, projet limité au mardi | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-r-serie-1219 @ c5cf7d84c2, dans l'essai · echt-r-serie 52/52 (scènes ECHT / FEHLT « nicht gelesen » / KOPIE → rouge) | C1 : allumage |
| **R42** §18.4 · Une personne, 5 nuits, une réservation d'une nuit ; séjour finissant à l'arrivée | GETESTET | **GETESTET** | prod 1ec2cda549 : clés AN ; bancs rejoués sur la prod, UTC+Berlin : beweis 17/17, dossier/lesen 8/8, wirkung 9/9, sechs-versuche 28/28, recette 23/23, betten-kosten 9/9, r-c-ressourcen 35/35 | — |
| **R43** §18.4 · Même lit deux occupants, annulation, chambre sans nom | GETESTET | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · lesen.test.js 8/8, lesen.test.js 13/13 (vraies données, rejoués UTC+Berlin) | C1 : pose en prod (clés déjà AN ; code/bancs pas encore dans 1ec2cda549) |
| **R44** §18.4 · Deux causes complètes, puis deux remontées identiques | VERT-SUR-KOPIE | **BESOIN C1** | reprise/c2-seul-i161e-1219 @ e810b64385 (I161e, remplace i161d 41958d205f ; pas encore dans l'essai) · repli Kopie prouvé (exposition non branchée) | C1 : brancher l'exposition si voulu — I161 |
| **R45** §18.4 · Motifs 22–02 et 00–06, fractionnable puis indivisible | VERT-SUR-KOPIE | **VERT-SUR-KOPIE** | reprise/c2-seul-i161e-1219 @ e810b64385 (I161e, remplace i161d 41958d205f ; pas encore dans l'essai) · repli Kopie prouvé, aucun lecteur réel | I161 |
| **R46** §18.4 · Six semaines Q6, ordre de réception inversé | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-i161e-1219 @ e810b64385 (I161e, remplace i161d 41958d205f ; pas encore dans l'essai) · r46-r47 11/11 (RPC zwilling_kette_woche_lesen, clé concept:v2_ergebnis_echt_1219) | I161 → pose B |
| **R47** §18.4 · Zéro mesuré, absence, 3 paires, série constante, années | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-i161e-1219 @ e810b64385 (I161e, remplace i161d 41958d205f ; pas encore dans l'essai) · r46-r47 11/11 (RPC zwilling_kette_woche_lesen, clé concept:v2_ergebnis_echt_1219) | I161 → pose B |
| **R48** §18.4 · Deux lignes de 2 radios ; retransmission | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (pas encore dans l'essai) · echt-r33-i160d-1219 32/32 (lauf()+sicht.js, Kopie forcée → rouge) ; recette 24/24 sur la tête | C1 : pose + allumage — I160d |
| **R49** §18.4 · Demande déplacée au lendemain sur un autre site | VERT-SUR-KOPIE | **BESOIN C1** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (pas encore dans l'essai) · ECHT partiel (écart du chemin réel, audit/R33-ECHT.md) | C1 (ereignisse.js / echt.js / double véhicule, liste I160d) — I160d |
| **R50** §18.4 · Dossier vérifié, titre expiré, preuve non lue, contrôle en attente | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-r-serie-1219 @ c5cf7d84c2, dans l'essai · echt-r-serie 52/52 (scènes ECHT / FEHLT « nicht gelesen » / KOPIE → rouge) | C1 : allumage |
| **R51** §18.4 · 280,5 Std. planifiées, 211,5 Std. confirmées | VERT-SUR-KOPIE | **BESOIN C1** | reprise/c2-seul-i161e-1219 @ e810b64385 (I161e, remplace i161d 41958d205f ; pas encore dans l'essai) · repli Kopie prouvé (format lu seulement par woche.js, paie) | C1 : après I161b/01 — I161 |
| **R52** §18.4 · Lage lundi et Ziele 7–15 alignés | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-r-serie-1219 @ c5cf7d84c2, dans l'essai · echt-r-serie 52/52 (scènes ECHT / FEHLT « nicht gelesen » / KOPIE → rouge) | C1 : allumage |
| **R53** §18.4 · 43 journées sur 176, 356 points partagés | VERT-SUR-KOPIE | **BESOIN C1** | reprise/c2-seul-i161e-1219 @ e810b64385 (I161e, remplace i161d 41958d205f ; pas encore dans l'essai) · PAIE : rien ouvert | C1 (paie intouchable pour C2) — I161 |
| **R54** §18.4 · Sept justificatifs sans montant | VERT-SUR-KOPIE | **BESOIN C1** | reprise/c2-seul-i161e-1219 @ e810b64385 (I161e, remplace i161d 41958d205f ; pas encore dans l'essai) · PAIE : rien ouvert | C1 (paie intouchable pour C2) — I161 |
| **R55** §18.4 · Planning non lu, semaine vide, prévision sans semaine close ; 100/96/90/82 | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-echt-r-serie-1219 @ c5cf7d84c2, dans l'essai · echt-r-serie 52/52 (scènes ECHT / FEHLT « nicht gelesen » / KOPIE → rouge) | C1 : allumage |
| **R56** §18.4 · Niveau 4, catalogue lu (témoin 765/661/104 « Stand 14.12 », changé par AUTO-MAX le 17.12), aucune opération | ROUGE | **GETESTET-PRÊT** | reprise/pose-1218-n-essai @ 98a0ca6b22 · beweis.test.js 17/17 (vraies données, rejoués UTC+Berlin) | C1 : pose en prod (clés déjà AN ; code/bancs pas encore dans 1ec2cda549) |
| **R57** §18.4 · Échange accepté, absent du plan | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-i161e-1219 @ e810b64385 (I161e, remplace i161d 41958d205f ; pas encore dans l'essai) · r57 8/8 (lecteur tauschEcht.js, clé AUS concept:v2_tausch_echt_1219) | I161 → pose B |
| **R58** §18.4 · Covoiturage du lendemain, conducteur changé | VERT-SUR-KOPIE | **VERT-SUR-KOPIE** | reprise/c2-seul-i161e-1219 @ e810b64385 (I161e, remplace i161d 41958d205f ; pas encore dans l'essai) · repli Kopie prouvé, aucun lecteur réel | I161 |
| **R59** §18.4 · Niveaux 1–5, Lexoffice > 72 h, geste de paie | ROUGE | **VERT-SUR-KOPIE** | reprise/pose-1218-n-essai @ 98a0ca6b22 · bancs verts (rejoués : 0 rouge restant) ; aucun banc vraies données | NON COUVERT |
| **R60** §18.4 · Location, lit 70 €, plafond 470 € | VERT-SUR-KOPIE | **BESOIN C1** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (pas encore dans l'essai) · CAUSE : le lecteur réel ne porte ni séjour multi-nuits ni prix (aucun montant inventé) | C1 : séjour arrivée/départ — I160d |

## Ce qui manque pour « getestet » (trié par effort, du plus petit au plus grand)

| # | Effort | Action | Qui | Exigences débloquées |
|---|---|---|---|---|
| 1 | XS | Poser I146d `reprise/c2-seul-pilot-173-174-1219` @ `229583a884` (+1 ligne plan.js ; 17/17 UTC+Berlin vérifié par I167) | B | 11 lignes dont pilot-173-174 est le seul rouge : §10.2, §10.6, §12.3, §13.3, §14.5, §14.6, §14.7, §17.2, §17.3, §17.4, §2.2 |
| 1b | XS | Mettre en prod, avec echte_daten, la clé `fix:v2_sans_kopie_1219` (I159) : sur la tête, la garde Kopie exige les DEUX clés (constat I148h `83d694ba82`, 07:25Z) ; sans elle, le Choix sous le Vergleich affiche l'Übung | C1 | toutes les GETESTET-PRÊT d'écran (§7.2, §7.5, §8.2 en premier) |
| 2 | S | Poser dans l'essai les branches livrées pas encore dedans : I161e `e810b64385` (remplace I161d), I160d `67bac470d0`, I166 `aa23e93b63`, I158f `858ed99d24`, I164 `9469863761` (+ 6 patchs), aus-octet tete4 `7cfe0a5415` ; liste-karte `cd916448cb` reprise par DOSSIER (#296) | B / C1 | sans cette pose, la preuve de ces lignes reste hors de l'essai : §2.2, §10.2, §10.6, §12.3, §13.3, §14.5, §14.7, §17.2, §17.3, §17.4, §18.5, E3, E6, R02, R06, R15, R16, R17, R30, R31, R32, R33, R35, R46, R47, R48, R57 |
| 3 | S | Pose en prod de l'essai (clés déjà AN en prod, seul le code / les bancs manquent dans `1ec2cda549`) | C1 | 8 → GETESTET : §4.4, §15.2, §16.1, R11, R18, R20, R43, R56 |
| 4 | M | Allumer en prod les clés qui ont déjà le verdict ALLUMER (B-21 ou §B), une à une, après le verdict CSS sur vraies données (règle COORD 06:16Z) — 38 clés : `concept:v2_abwaegung_rang_1219`, `concept:v2_arbeit_1219`, `concept:v2_assistent_1218`, `concept:v2_audit11_1219`, `concept:v2_audit_10_4_1219`, `concept:v2_audit_10_4_suite_1219`, `concept:v2_audit_14_15_1219`, `concept:v2_audit_18_20_1219`, `concept:v2_audit_reste_1219`, `concept:v2_audit_terrain_1218`, `concept:v2_ecran_choix_1219`, `concept:v2_ecran_mz_1217`, `concept:v2_ecran_nutzen_1219`, `concept:v2_ecran_terrain_1217`, `concept:v2_ecran_vergleich_1217`, `concept:v2_ecran_zeit_1219`, `concept:v2_inverse_1219`, `concept:v2_inverse_reel_1219`, `concept:v2_ma_optionen_1219`, `concept:v2_maxalter_1219`, `concept:v2_messen_1219`, `concept:v2_modell_ebenen_1219`, `concept:v2_neuberechnen_1219`, `concept:v2_niveau4_1219`, `concept:v2_pilot_1219`, `concept:v2_pilot_profil_1219`, `concept:v2_ressource_rueckkehr_1219`, `concept:v2_ressourcen_1219`, `concept:v2_vergleich_1219`, `concept:v2_versprechen_1219`, `concept:v2_verstehen_1219`, `concept:v2_warum_1218`, `concept:v2_zeit_audit13_1219`, `concept:v2_zeit_genau_1219`, `fix:v2_a53_rueckweg_1219`, `fix:v2_nutzen_bilanz_1219`, `fix:v2_quellen_zustaendig_1219`, `v2audit:g7_vorpruefung_1218` | C1 (COORD) | §1.3, §10.1, §10.4, §10.5, §10.7, §11.1, §11.3, §13.2, §13.3, §13.5, §13.6, §14.5, §15.1, §15.3, §16.2, §16.4, §16.8, §17.2, §17.3, §17.4, §18.6, §3.2, §5.2, §7.3, §7.6, §7.8, §7.9, §8.2, §8.5, §9.3 (en plus de la pose n° 3) |
| 5 | M | Donner un verdict §B aux 21 clés encore sans verdict : `concept:v2_ecran_dossier_1217`, `concept:v2_ecran_krise_1217`, `concept:v2_ecran_lage_1217`, `concept:v2_ecran_modi_1218`, `concept:v2_ecran_steuerung_1218`, `concept:v2_ecran_szenarien_1218`, `concept:v2_ecran_wochenplan_1217`, `concept:v2_krise_finition_1218`, `concept:v2_krise_voll_1218`, `concept:v2_parallel_1218`, `concept:v2_perf_1219`, `concept:v2_pilot_1218`, `concept:v2_pilot_p3_1219`, `concept:v2_population_1219`, `concept:v2_quellen_zeit_1218`, `concept:v2_vergleich_tranche_1218`, `concept:v2_zwilling_echt_1218`, `concept:v2_zwilling_graphe_1219`, `concept:v2_zwilling_reel_1219`, `concept:v2_zwilling_suite_1218`, `fix:v2_wochen_montag_1218` (même méthode que B-21) | C2 (lot à ouvrir) → C1 | §10.3, §10.5, §13.3, §16.4, §16.5, §16.7, §17.2, §17.3, §17.4, §2.2, §8.2, §8.5, §9.3, §9.4, §9.6 |
| 6 | M | Patchs / décisions C1 déjà prêts : I164 (6 patchs, §5.5 §7.7), I161/01 QuellenBand (R23), décision §9.5 (journal réel ou « exercice seulement »), §12.3 « liste vide ≠ nicht gelesen », §19.2 glossaire (V2-RACCORD fix:v2_glossar_leer_1219), hôte des écrans RechnungenEcht / Repli22Echt | C1 | §5.5, §7.7, R23, §9.5, §12.3, §19.2, R15, R16, R17, R25, R35 |
| 7 | M | Décisions du Chef : `concept:v2_events_factures_1219` (Rechnung / Auftrag geändert) et `concept:v2_rechnungen_echt_1219` (paiements lus) — Projekte + argent | Chef via C1 | §12.1, R25 |
| 8 | M–L | Écrire un banc sur vraies données (echte_daten AN, lecteur réel, scènes réel / « nicht gelesen » / Kopie forcée → rouge) pour les VERT-SUR-KOPIE sans fenêtre | C2 (lot à ouvrir) | 18 : §1.1, §1.2, §1.4, §2.3, §4.2, §6.2, §6.3, §6.4, §6.6, §6.7, §7.1, §12.2, §14.1, §14.2, §14.4, R05, R34, R59 |
| 9 | L | Recette R33, écarts du chemin réel trouvés par I160d (`67bac470d0`, audit/R33-ECHT.md) : ereignisse.js:156 (R22, R26), fuehrerscheine absent de lauf (R09), séjour multi-nuits et prix (H2, R07, R60), double véhicule (R08), poste perdu (R01), restitution (R49), Vertretung (R29) | C1 (zones echt.js / ereignisse.js) ; I160d | R01, R07, R08, R09, R22, R26, R29, R49, R60, H2 (R09 et R22 : patchs C1 prouvés, I160e `1b6d1aced3`) |
| 10 | M | Fristen : vraies échéances branchées par I150i `13b8598e52` (concept:v2_fristen_echt_1219 AUS) ; reste la décision du Chef sur `concept:v2_fristen_fragil_1219` (RESTE AUS) | Chef via C1 ; I150i | §8.1, §8.3, §8.4 |
| 11 | L | Lecteurs réels encore absents (repli Kopie prouvé) | I161 | R45, R58 ; R44 (exposition), R51 (après I161b/01) |
| 12 | L / hors C2 | Paie (intouchable pour le compte 2) ou porte neuve | C1 (I166 / I161 ont relevé) | E5, R12, R13, R27, R53, R54 (paie) ; E4, R10, R19, R28, R36 (porte neuve) |
| 13 | ? | §13.4 : aucune source de prévision dans l'app | COORD | §13.4 |

Les 6 moteurs 1216 (I148f) : les clés concept:v2_*_1216 sont AN en prod depuis R0 (06:25Z, PROD-SHA). I148g `f29f061004` (prod) et I148h `83d694ba82` (tête) prouvent qu'elles sont inertes à l'écran (AN = AUS à l'octet, 0 Kopie, UTC+Berlin). Elles ne bloquent plus aucune ligne de ce bilan.

## Annexe A — rejeu des bancs sur vraies données, tête `98a0ca6b22`

| Banc | UTC | Berlin |
|---|---|---|
| `src/modules/planspiel1215/host/__tests__/montagen-1218.test.jsx` | 21 passed (21) | 21 passed (21) |
| `src/modules/planspiel1215/host/__tests__/zeit-1218.test.jsx` | 35 passed (35) | 35 passed (35) |
| `src/modules/v2/anschluss/__tests__/anschluss-neuberechnen-1217.test.js` | 18 passed (18) | 18 passed (18) |
| `src/modules/v2/anschluss/__tests__/besoin-i120-quellen-zustaendig-1219.test.jsx` | 3 passed (3) | 3 passed (3) |
| `src/modules/v2/anschluss/__tests__/ecrans-echt-1218.test.jsx` | 22 passed (22) | 22 passed (22) |
| `src/modules/v2/anschluss/__tests__/einstellen-1218.test.js` | 7 passed (7) | 7 passed (7) |
| `src/modules/v2/anschluss/__tests__/gesamt-1218.test.js` | 14 passed (14) | 14 passed (14) |
| `src/modules/v2/anschluss/__tests__/heute-woche-1218.test.jsx` | 11 passed (11) | 11 passed (11) |
| `src/modules/v2/anschluss/__tests__/l1-1218.test.js` | 8 passed (8) | 8 passed (8) |
| `src/modules/v2/anschluss/__tests__/lot5-signale-assistent-1218.test.js` | 17 passed (17) | 17 passed (17) |
| `src/modules/v2/anschluss/__tests__/parallel-1218.test.js` | 11 passed (11) | 11 passed (11) |
| `src/modules/v2/anschluss/__tests__/quellen-zeit-1218.test.jsx` | 14 passed (14) | 14 passed (14) |
| `src/modules/v2/anschluss/__tests__/registre-1217.test.js` | 6 passed (6) | 6 passed (6) |
| `src/modules/v2/anschluss/__tests__/ziel-echt-1218.test.jsx` | 7 passed (7) | 7 passed (7) |
| `src/modules/v2/ansicht/__tests__/v2stil-echt-1219.test.jsx` | 6 passed (6) | 6 passed (6) |
| `src/modules/v2/ansicht/fristen/__tests__/fristen-8-3-8-4-1219.test.jsx` | 11 passed (11) | 11 passed (11) |
| `src/modules/v2/ansicht/inverse/__tests__/inverse-reel-1219.test.jsx` | 20 passed (20) | 20 passed (20) |
| `src/modules/v2/ansicht/ressourcen/__tests__/nachweis-ecran-1219.test.jsx` | 9 passed (9) | 9 passed (9) |
| `src/modules/v2/ansicht/terrain/__tests__/ma-echt-1218.test.jsx` | 4 passed (4) | 4 passed (4) |
| `src/modules/v2/ansicht/zwilling/__tests__/zwilling-reel-1219.test.jsx` | 24 passed (24) | 24 passed (24) |
| `src/modules/v2/dossier/__tests__/lesen.test.js` | 8 passed (8) | 8 passed (8) |
| `src/modules/v2/gedaechtnis/__tests__/beweis.test.js` | 17 passed (17) | 17 passed (17) |
| `src/modules/v2/gedaechtnis/__tests__/register-profil.test.js` | 18 passed (18) | 18 passed (18) |
| `src/modules/v2/gedaechtnis/__tests__/voreinstellung-1219.test.js` | 12 passed (12) | 12 passed (12) |
| `src/modules/v2/personal/__tests__/lesen.test.js` | 13 passed (13) | 13 passed (13) |
| `src/modules/v2/pilot/__tests__/pilot-profil-1219.test.js` | 27 passed (27) | 27 passed (27) |
| `src/modules/v2/quellen/__tests__/quellen-montage-1218.test.jsx` | 8 passed (8) | 8 passed (8) |
| `src/modules/v2/resilienz/__tests__/buero-listen-echt-1219-pglite.test.js` | 4 passed (4) | 4 passed (4) |

## Annexe B — sha vérifiés (`git ls-remote origin`, 19.12 ~07:10Z) et rapport à l'essai `98a0ca6b22`

| Branche | sha local = ls-remote | Dans l essai (98a0ca6b22 ; 5 dernières : tête f5f6772766) |
|---|---|---|
| reprise/c2-seul-echt-2-7-1219 | 7beeed01b9 = | oui |
| reprise/c2-seul-echt-2-7-hotfix7-1219 | eeb9ef0d40 = | oui |
| reprise/c2-seul-echt-13-19-1219 | cca9e0d3b4 = | oui |
| reprise/c2-seul-echt-r-serie-1219 | c5cf7d84c2 = | oui |
| reprise/c2-seul-i161d-1219 | 41958d205f = | non |
| reprise/c2-seul-repli-22-1219 | aa23e93b63 = | non |
| reprise/c2-seul-rouges-8-1219 | 736f1d94b5 = | oui |
| reprise/c2-seul-echt-rouges-1219 | 858ed99d24 = | non |
| reprise/c2-seul-liste-karte-1219 | cd916448cb = | non |
| reprise/c2-seul-population-fiche-1219 | 68a2765af1 = | oui |
| reprise/c2-seul-sans-kopie-1219 | f2827ad686 = | oui |
| reprise/c2-seul-constats-repli-1219 | 9469863761 = | non |
| reprise/c2-seul-sicht-1218-1219b | 725526cc66 = | oui |
| reprise/c2-seul-datenwahl-repli-1219b | 3dbc90b3c7 = | oui |
| reprise/c2-aus-octet-global-1219-tete4 | 7cfe0a5415 = | non |
| reprise/c2-seul-gardes-derivees-1219 | 980fb33f91 = | oui |
| reprise/c2-seul-chromium-rendu-1219 | 49fa1c7e93 = | oui |
| reprise/c2-seul-rouges-tete-nue-1219 | 1b1455a863 = | oui |
| reprise/c2-seul-i161b-1219 | 5bf30f9f5b = | non |
| reprise/c2-b21-1219 | a323c31add = | non |
| reprise/c2-prod-18-1219 | 352919c37f = | oui |
| reprise/c2-bilan-getestet-1219 | a3ae32a77e = | non |
| reprise/c2-seul-pilot-173-174-1219 | 229583a884 = | non |
| reprise/c2-seul-r33-echt-1219 | 67bac470d0 = | non |
| reprise/c2-seul-i161e-1219 | e810b64385 = | non |
| reprise/c2-seul-moteurs-1216-prod-1219 | f29f061004 = | non |
| reprise/c2-seul-moteurs-1216-tete-1219 | 83d694ba82 = | non |
| reprise/c2-seul-r22-r09-1219 | 1b6d1aced3 = | non |
| reprise/c2-seul-fristen-echt-1219 | 13b8598e52 = | non |

## Annexe C — branches NON comptées (REMPLACÉES ou ABANDONNÉES dans PRETS / REPONSES)

fix:ma_nur_id_1219 et tous ses sha (e9a847e3d3, 14df6423d8, b6f50214cd, 3612365540, d676a51701, 7fc159a50d, ab65da685c) ; c2-seul-ma-nur-id-quellen 79810f27f9 (fondue) ; echt-r-serie f371384751 / 7b23122369 / 24241c7499 / 6b98dfe1cd (→ c5cf7d84c2) ; aus-octet-global tete2 bbbcc89a33 / 4be5efdd35 et tete3 aa9eac507e (→ tete4 7cfe0a5415) ; wochen-ordnung bbc803e0fd / 281ec5546c (→ -1219b 5d6a3e7612) ; bancs-froids c480842cd4 (ABANDONNÉE) ; echt-rouges cfe1c7ea32 (→ 858ed99d24) ; sicht-1218 6a4fac93ea (→ 725526cc66) ; zugang-cle-n c269a4e2a3 ; tafel-stand 437e30c4c5 ; regles-ecran 5ca67e91b8 (renvoyé) ; rouges-tete-3 755c39bcbb ; fichen-auteur-sur268 69dd20ad12 ; sicht-ma-nur-ich-prod cd0879dc71 / 93fc1e247c (→ -prod-1219c 0ef73dee69) ; index-besoins-1219d ; pglite-berlin-1219 (→ -1219b) ; patchs I159 sans-kopie 01–05, I163b/01-02, I150e/02, I158f 02-03 (écartés ou refusés).

## Annexe D — commits COMPTE2 qui touchent du CSS (demande COORD 07:11Z, F12/F17)

Méthode : `git log --author=COMPTE2 --no-merges` sur la tête d'essai, fichiers `*.css`, `**/stil*.js`, et tout ajout/retrait contenant `_CSS` sous `src/` (bancs et paie exclus avant lecture). Clé = clé citée par une ligne ajoutée du commit. 14 commits ; 0 n'est sur un fichier `.css`.

| Commit | Lot | CSS touché | Clé | Verdict |
|---|---|---|---|---|
| `d5ad28b54b` | C2-ZUGANG (F12) | **partagé** : `ansicht/stil.js` (règle globale `.v2e` ≥ 2.75rem au doigt) + `lage/stil.js` (4 règles 2.5 → 2.75rem, `.v2l-kette` sans puces) | aucune | **SANS CLÉ** (partagé) |
| `ed9d8ce895` | C2-LANGSAM (F17) | **partagé** : `ansicht/stil.js` (`@media (pointer:coarse)` ≥ 2.75rem) | aucune | **SANS CLÉ** (partagé) |
| `cff1236f3d` | C2-PATCH-BLOQUANT-M 01 | partagé : `ansicht/stil.js` (règle scindée en deux, même effet), `zwilling/stil.js` +1 ligne | aucune | sans clé ; dit « retour à l'octet de cea0b20 » ; **en prod** (1ec2cda549) |
| `daf4a057a9` | C2-MAQUETTE (lot 29) | local : `PILOT_CSS` dans V2Pilot.jsx (cartes au téléphone) | aucune propre | **SANS CLÉ PROPRE** (visible dès que l'écran Pilot est AN) |
| `bd9505b61d` | C2-MAQUETTE (lot 29) | local : `PROFIL_CSS` dans ProfilPilot.jsx | aucune propre | **SANS CLÉ PROPRE** |
| `1f6d900660` | C2-MAQUETTE (lot 29) | local : `CHOIX_CSS` dans Choix.jsx (3 colonnes) + style du h4 dans V2Nutzen.jsx | aucune propre | **SANS CLÉ PROPRE** |
| `49c83d489b` | C2-ECRAN-TAFEL | `tafel/stil.js` neuf | concept:v2_ecran_tafel_1219 | sous clé (écran neuf) |
| `cb5839e187` | C2-LISTE-KARTE | `karte/stil.js` neuf | concept:v2_liste_karte_1219 | sous clé |
| `00dde100b8` | ZUGANG-C1 (I137) | `ZugangC1Stil.jsx` neuf | concept:v2_zugang_c1_1219 | sous clé |
| `30e53ca546` | C2-MA-OPTIONEN | style de MaOptionen.jsx neuf | concept:v2_ma_optionen_1219 | sous clé |
| `4cf7d4cb31` | AUDIT-10-4 bis | `HZ_CSS` de HeuteZuerst | concept:v2_audit_10_4_suite_1219 | sous clé |
| `679c417636`, `da739dcf72` | C2-PILOT-BRANCHE | style de PilotBranche.jsx neuf | concept:v2_population_1219 | sous clé |
| `e6ffc0b94c` | C2-ZWILLING-GRAPHE | style de GraphKarte.jsx neuf | concept:v2_zwilling_graphe_1219 | sous clé |

À reprendre selon la règle COORD 07:11Z (CSS sous clé AUS + fiche, rendu AUS identique à l'octet) : **d5ad28b54b, ed9d8ce895** (partagés), **daf4a057a9, bd9505b61d, 1f6d900660** (locaux sans clé propre). Aucun n'est en prod sauf cff1236f3d.
