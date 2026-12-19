# BILAN 3 — concept V2 : état réel en fin de journée (lot I150l, COMPTE 2, 2026-12-19)

> Docs seuls, 0 ligne de code. Base : BILAN-2 `reprise/c2-bilan-2-1219` @ `34cce52ead`. Tête mesurée : `reprise/pose-1218-n-essai` @ `7f29601cca`. Prod : `43a3f1851e` (PROD-SHA 08:43Z).
> Sources lues (lecture seule, `origin/reprise/plan-1217` @ `1c20d54fe4`) : `compte2/PRETS.md` jusqu'à 08:42 UTC, `compte2/REPONSES.md` jusqu'à COORD 08:12Z, `LIVRAISON-COMPLETE.md` jusqu'à 08:42, `PROD-SHA`. Ancêtres vérifiés par `git merge-base --is-ancestor <sha> 7f29601cca`.
> Relevé : Sat Dec 19 08:51:38 UTC 2026 (date -u).

## Contrôle 09:04 UTC (lot I150n C2-GARDE-PRET) — les 23 GETESTET-PRÊT contre la tête 345b7076f0

Méthode : pour chaque branche, `git merge-tree --write-tree <tête> <sha>` ; puis worktree jetable = tête + `git merge --no-commit` de la branche ; conflits de compteurs résolus côté tête (`c2-cles-2bis` : version de la tête ; `fichenIndex.json` : régénéré par `scripts/zwilling-fichen-index.mjs`, qui ne lit aucune fiche lohn*) ; bancs = fichiers de tests changés par la branche (paie exclue, 2bis non lancé car son compteur est à ajuster à la pose), chacun seul, `--maxWorkers=1`, UTC puis Europe/Berlin. Voie a (exécution transitive tolérée) ; `paie-garde.wache.mjs` n'est pas dans la tête 345b7076f0, donc pas de passage sous wache ici. Les 5 sha sont toujours la pointe de leur branche ; aucun n'est encore ancêtre de la tête.

| Lignes | Branche @ sha | Fusion dans 345b7076f0 | Bancs sur (tête + branche), UTC = Berlin |
|---|---|---|---|
| §6.2, §6.4, §6.6, §6.7, §7.1, §9.1 (+ §1.1, §1.4, §6.3 BESOIN C1 sécurité) | reprise/c2-seul-vsk-a-1219 @ 9c786ef9f6 | conflit **fichenIndex.json seul** (nouveau depuis 7f29601cca : tête f49eb18f42 lot D faux verts + 22b7d070c6 fusion prod-43a3f1851e, index régénéré) | inverse-sicht 13/13, ohne-paie 6/6, vsk-a 22/22, vsk-b 22/22, vsk-c 10/10, vsk-b-chromium 6/6, vsk-c-chromium 3/3 — VERT |
| §12.2, §14.1, §14.2, §14.4, §14.6, R05, R34 | reprise/c2-seul-vsk-b-1219 @ 6250b803a7 | **0 conflit** | vsk-b-echt 20/20, r34-echt-chromium 11/11 — VERT |
| R44, R46, R47, R57 (+ 2e source R25) | reprise/c2-seul-r25-r44-echt-1219b @ 761d4f3d81 | conflit compteur **c2-cles-2bis + fichenIndex.json** (déjà déclaré 08:19) | echt-r46-r47 11/11, echt-r57 8/8, echt-r25-bezahlt 10/10, echt-r44 8/8, architektur-16-1-2 97/97, pilot-173-174 17/17 — VERT |
| R15, R16, R17, R35 | reprise/c2-seul-repli-22-1219b @ 8a435fb521 | conflit compteur **c2-cles-2bis + fichenIndex.json** (déjà déclaré 08:31) | repli-22-echt 24/24 — VERT |
| §5.5, §7.7 | reprise/c2-seul-constats-repli-1219-d @ d41a73ecbd | conflit compteur **c2-cles-2bis + fichenIndex.json** (déjà déclaré 08:08) | constats-repli 21/21, echt-i149e-vergleich 13/13 — VERT |

Résultat : **0 branche rouge, 0 conflit hors compteurs.** Les 4 conflits sont le cas accepté par C1 à 07:45Z (« B ajuste le compte » ; fichenIndex régénéré par son script à la pose). Aucune fenêtre c2 n'a besoin de refaire sa branche. Une seule nouveauté : vsk-a 9c786ef9f6, MERGE_OK sur 7f29601cca, est maintenant en conflit sur fichenIndex.json, à cause de f49eb18f42 / 22b7d070c6. Si B préfère une branche sans conflit, c'est I150k (vsk-a) qui la refait en fusionnant la tête ; c'est la priorité 1 (sécurité inverse_sicht).

### Rejeu SOUS wache (I150p, après le RAPPEL PAIE 09:05Z) — relevé Sat Dec 19 09:31:10 UTC 2026

Les bancs ci-dessous avaient d'abord tourné SANS surveillant (I150l, I150n, I150o : déclaré à COORD2 à 09:08Z). Ils ont été rejoués sous `node --import paie-garde.wache.mjs` (copie de `reprise/c-paie-scripts-1219` @ `6389f71fe3`, hors dépôt), `--maxWorkers=1`, UTC puis Europe/Berlin, dans des arbres jetables. Les aides de l'arbre jetable n'ont PAS été commitées.

| Banc | Code | Aide d'arbre jetable (non commitée) | UTC | Berlin | Surveillant |
|---|---|---|---|---|---|
| pilot-173-174 | tête f6a860c6f8 | aucune | 17/17 | 17/17 | **sous wache** — « 269 lectures, 0 paie » |
| fristen-echt-1219 | tête f6a860c6f8 | `_ohnePaie.js` de vsk-a (6868796b28) importé en premier (sinon arrêt à l'import transitif de lohnKontoProfile.js, 0 test) | 10/10 | 10/10 | **sous wache** — « 642 lectures, 0 paie » |
| echt-r-serie-1219 | tête f6a860c6f8 | `_ohnePaie.js` en premier + `src/__tests__/c2-sans-kopie-1219/schluessel.js` remplacé par le blob `fb29f7c3ba` (bancs-sans-paie-1219-a ; sans lui, c2Schluessel ouvre LohnAusgleichHinweis.jsx → refusé, 50/52 rouges) | 52/52 | 52/52 | **sous wache** — « 643 lectures, 0 paie » |
| vsk-b-1219-chromium | vsk-a 6868796b28 | aucune (le lot a déjà `_ohnePaie.js` et `_schluessel.js` locaux) | 6/6 | 6/6 | **sous wache** — « 271 lectures, 0 paie » ; partie Chromium (rolldown) invisible au surveillant : voie a, transitif |
| vsk-c-1219-chromium | vsk-a 6868796b28 | aucune | 3/3 | 3/3 | **sous wache** — « 270 lectures, 0 paie » ; partie Chromium : voie a, transitif |

Conséquences :
- Les verts de ces 5 bancs dans BILAN-3, dans la section Contrôle 09:04 et dans le PRÊT I150o sont maintenant PROUVÉS sous wache. Pour pilot-173-174 et les deux bancs chromium, c'est sans aucune aide.
- Pour fristen-echt et echt-r-serie, la preuve exige les deux aides ci-dessus. Le banc de la TÊTE, tel quel, ne passe pas sous wache : NON PROUVÉ en l'état. BESOIN : poser dans la tête le `schluessel.js` de bancs-sans-paie-1219-a (ou `reprise/c2-seul-sans-kopie-wache-1219` @ `b8a533f9ab`), et l'import `_ohnePaie.js` pour fristen-echt et echt-r-serie.
- pilot-173-174 rejoué sur la tête seule, pas sur (tête + r25-r44-1219b) comme dans le contrôle 09:04 : ce cas-là reste NON PROUVÉ sous wache.

## Statuts (définitions de ce bilan)

- **GETESTET** : le banc sur vraies données de l'exigence est POSÉ dans la tête de l'essai et vert. La colonne « Reste » dit ce qui manque encore pour la prod (en général : allumer la clé).
- **GETESTET-PRÊT** : livré vert par le compte 2, mais pas encore posé dans la tête (branche @ sha).
- **VERT-SUR-KOPIE** : bancs verts, aucun banc sur vraies données.
- **ROUGE** : un banc de l'exigence est rouge sur la tête `7f29601cca`, sans correctif livré.
- **BESOIN C1** : la ligne ne peut pas avancer sans une action de C1 (patch à poser, clé de sécurité, décision, porte neuve) ; ou elle touche la paie (manuel).

Changement de définition : dans BILAN-2, GETESTET exigeait le code en PROD avec les clés AN. Ici, comme demandé pour BILAN-3, GETESTET = posé dans la tête avec son banc. Les 3 GETESTET de BILAN-2 (R21, R24, R42) sont aussi en prod.

Rappels : `concept:v2_fristen_fragil_1219` et `concept:v2_events_factures_1219` RESTENT AUS (décision du Chef). Lohn et Projekte restent MANUELS (INTERDIT CHEF) : aucune ligne ne demande de les allumer.

## Totaux (161 exigences)

| Statut | **BILAN-3** | BILAN-2 | Écart |
|---|---|---|---|
| GETESTET | **100** | 3 | +97 |
| GETESTET-PRÊT | **23** | 103 | -80 |
| VERT-SUR-KOPIE | **2** | 22 | -20 |
| ROUGE | **1** | 0 | +1 |
| BESOIN C1 | **35** | 33 | +2 |
| **Total** | **161** | 161 | |

Mouvements BILAN-2 → BILAN-3 :

- GETESTET-PRÊT → GETESTET : **88** (§1.3, §2.1, §2.2, §2.4, §2.5, §3.1, §3.2, §4.1, §4.3, §4.4, §5.1, §5.2, §5.3, §5.4, §6.1, §6.5, §7.2, §7.3, §7.4, §7.5, §7.6, §7.8, §7.9, §9.2, §10.1, §10.4, §10.5, §10.6, §10.7, §11.1, §11.3, §12.3, §13.1, §13.2, §13.3, §13.5, §13.6, §14.3, §14.5, §14.7, §15.1, §15.2, §15.3, §16.1, §16.2, §16.3, §16.4, §16.5, §16.6, §16.7, §16.8, §17.1, §17.2, §17.3, §17.4, §18.5, §18.6, §19.1, §19.3, E1, E2, E3, E6, H1, R02, R03, R04, R06, R11, R14, R18, R20, R25, R30, R31, R32, R33, R37, R38, R39, R40, R41, R43, R48, R50, R52, R55, R56)
- VERT-SUR-KOPIE → GETESTET-PRÊT : **13** (§6.2, §6.4, §6.6, §6.7, §7.1, §9.1, §12.2, §14.1, §14.2, §14.4, §14.6, R05, R34)
- GETESTET-PRÊT → BESOIN C1 : **7** (§8.2, §8.5, §9.3, §9.4, §9.6, §10.3, §11.2)
- BESOIN C1 → GETESTET : **6** (§8.1, §8.3, §8.4, §12.1, R09, R22)
- VERT-SUR-KOPIE → BESOIN C1 : **4** (§1.1, §1.4, §6.3, R59)
- VERT-SUR-KOPIE → GETESTET : **3** (§1.2, §2.3, §4.2)
- BESOIN C1 → GETESTET-PRÊT : **3** (§5.5, §7.7, R44)
- GETESTET-PRÊT → ROUGE : **1** (§10.2)

Pourquoi GETESTET monte (3 → 100) : la plupart des GETESTET-PRÊT de BILAN-2 avaient déjà leur banc dans l'essai ; et dans la journée ont été posés echt-rouges `858ed99d24`, r33-echt `67bac470d0`, aus-octet tete4 `7cfe0a5415`, fristen-echt `aec40b7ccc`, liste-karte, vsk-a lot A `a5f889b827`, R22 `8c553dc91d`, R09 `402b2be084`. I146d (`229583a884`) a été REFUSÉ (doublon de RACCORD `b3ccc7f817`) : pilot-173-174 est maintenant vert sur la tête sans lui (17/17, rejoué).

Pourquoi BESOIN C1 monte (33 → 35) : 3 lignes sont bloquées par la sécurité inverse_sicht (§1.1, §1.4, §6.3), 3 par zwilling_echt inatteignable (§8.5, §10.3, §11.2, constat I167b), 4 par l'écran 16 h 40 et le défaut Vergleich (§8.2, §9.3, §9.4, §9.6), 1 par gesteZulaessig sans lecteur (R59) ; en sens inverse, §5.5, §7.7, R44 sont livrés, R09, R22 sont posés, §8.1, §8.3, §8.4, §12.1 n'attendent plus que le Chef (pas C1).

## BESOIN C1 — par priorité

| # | Action exacte | Branche @ sha | Lignes débloquées |
|---|---|---|---|
| 1 | **SÉCURITÉ** — allumer `fix:v2_inverse_sicht_1219` EN MÊME TEMPS que `concept:v2_inverse_reel_1219` (jamais inverse_reel seul : sinon un Mitarbeiter voit « Ziel suchen · echter Plan », la simulation sur le plan de toute l'entreprise). Si inverse_reel est déjà AN en prod : l'éteindre tout de suite. Avant : poser la branche (MERGE_OK sur 7f29601cca). | reprise/c2-seul-vsk-a-1219 @ 9c786ef9f6 (I150k) | §1.1, §1.4, §6.3 (BESOIN) + §6.2, §6.4, §6.6, §6.7, §7.1, §9.1 (PRÊT) = 9 |
| 2 | Poser le patch `besoins/I167b/zwilling-echt-zugang/01-V2Zwilling-echt-zugang.patch` (2 lignes) et la branche ; allumer `concept:v2_zwilling_echt_1218` avec `fix:v2_zwilling_echt_zugang_1219` (BueroEcht / StrategieEcht inatteignables sinon). | reprise/c2-seul-zwilling-echt-zugang-1219 @ e039ae6e3a (I167b) | §8.5, §10.3, §11.2 = 3 |
| 3 | Poser `besoins/I164c/vergleich/01-echt-vergleich-nicht-gelesen.patch` (anschluss/echt.js +2/−1) ; allumer `fix:v2_vergleich_nicht_gelesen_1219` (relais vide → aujourd'hui « Alle Schichten bereit. », « 0 Std. »). | reprise/c2-besoins-i164c-1219 @ 19e2461c4a (I164c) | §9.3, §8.2 (+ protège §4.1, §5.4) |
| 4 | Écran de décision 16 h 40 sur vraies données (krise_voll, krise_finition, vergleich_tranche sont des écrans de copie : BLEIBT AUS). | verdict I167b c2aa7682ce (posé) | §8.2, §9.4, §9.6 = 3 |
| 5 | Appliquer `besoins/I160h/01-doppelt-posten-fahrzeug-arbitrage.patch` ; allumer `fix:v2_doppelt_posten_1219` et `fix:v2_fahrzeug_arbitrage_1219` ; allumer aussi `fix:v2_fahrer_echt_1219` (R09, code déjà posé) et `fix:v2_panne_je_fahrzeug_1219` avec signal_domaenen (R22, code déjà posé). | reprise/c2-besoins-i160h-1219 @ b538bce972 (I160h) | R01, R08 (+ R09, R22 en prod) |
| 6 | Poser la migration `20261219506321` (n3_prognose_ist : ist_art, regel_version, quellen ; additive, rollback) + brancher une source réelle de l'Ist par KW ; poser le patch glossaire `fix:v2_glossar_funktionen_1219` (AUS). | reprise/c2-besoins-i166c-1219 @ c30181c0bb (I166c ; remplace d2f5b53106) | §13.4, §19.2 = 2 |
| 7 | Poser `besoins/I161/01` (QuellenBand.jsx:86 sans jetzt), dans l'ordre de l'INDEX I130e (fp-00e → I161/01). | reprise/c2-index-besoins-1219f @ 94a7872c7b (I130e) | R23 = 1 |
| 8 | R59 : brancher `gesteZulaessig` (niveaux 1–5 ; anwendungPruefen n'est jamais appelé) ou le déclarer « sans objet ». | reprise/c2-seul-vsk-b-1219 @ 6250b803a7 (I167b-2) | R59 = 1 |
| 9 | §9.5 : décider « lecteur réel du journal » ou « exercice seulement ». | reprise/c2-seul-echt-rouges-1219 @ 858ed99d24 (posé) | §9.5 = 1 |
| 10 | Écarts du chemin réel (I160d) : restitution (R49), Vertretung (R29), surveillance sans tâche (R26) ; séjour arrivée/départ multi-nuits et prix (H2, R07, R60 — aucun montant inventé). | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (posé) · audit/R33-ECHT.md | R26, R29, R49, H2, R07, R60 = 6 |
| 11 | Porte neuve (I166) : E4, R10, R19 (prix de lit : à vérifier côté paie), R28, R36. | reprise/c2-seul-repli-22-1219b @ 8a435fb521 | E4, R10, R19, R28, R36 = 5 |
| 12 | PAIE — aucune action demandée : Lohn reste manuel (INTERDIT CHEF). Lignes listées pour mémoire. | — | E5, R12, R13, R27, R51, R53, R54 = 7 |

Total des lignes en BESOIN C1 : 35 (dont 7 de paie, sans demande).

### Poses (B) qui font passer GETESTET-PRÊT → GETESTET

| Branche @ sha | Lignes | Note |
|---|---|---|
| reprise/c2-seul-vsk-a-1219 @ 9c786ef9f6 | §6.2, §6.4, §6.6, §6.7, §7.1, §9.1 | avec la priorité 1 (sécurité) |
| reprise/c2-seul-vsk-b-1219 @ 6250b803a7 | §12.2, §14.1, §14.2, §14.4, §14.6, R05, R34 | 0 ligne d'app |
| reprise/c2-seul-r25-r44-echt-1219b @ 761d4f3d81 | R44, R46, R47, R57 (+ 2e source R25) | contient I161e e810b64385 ; relancer registre.mjs après fusion |
| reprise/c2-seul-repli-22-1219b @ 8a435fb521 | R15, R16, R17, R35 | remplace aa23e93b63 ; conflit seulement compteur 2bis + fichenIndex ; écran Repli22Echt sans hôte |
| reprise/c2-seul-constats-repli-1219-d @ d41a73ecbd | §5.5, §7.7 | patchs I164 00–05 déjà posés ; conflit seulement compteur 2bis + fichenIndex |

### Clés à allumer en prod pour les GETESTET (rappel, sans changement depuis BILAN-2)

Les GETESTET dont la colonne « Reste » dit « allumage » attendent les 38 clés ALLUMER de BILAN-2 (n° 4) et les 16 ALLUMER du verdict I167b (`c2aa7682ce`, posé). Toujours une à une, après `fix:v2_sans_kopie_1219` AN avec echte_daten (constat I148h). `concept:v2_inverse_reel_1219` seulement avec `fix:v2_inverse_sicht_1219` (priorité 1).

## Le seul ROUGE

§10.2 : `src/__tests__/c2-rouges-8-1219/lage-echt-10-2.test.jsx` 6/7 sur la tête `7f29601cca`, en UTC et en Berlin (rejoué I150l). Cas en échec : « relais vide » — le banc attend `data-v2l-gesamt` = « nicht gelesen ». Vert 7/7 sur `98a0ca6b22` (BILAN-2). V2LageVoll a été touché depuis (SELBST lage-voll `076aec87bc`, `da026d0a76`) ; la cause n'est pas établie par ce lot (docs seulement). À confier à un lot c2.

## Rejeu de contrôle I150l (tête 7f29601cca, worktree jetable, chaque banc seul, `--maxWorkers=1`)

| Banc | UTC | Europe/Berlin |
|---|---|---|
| c2-echt-r-serie-1219/echt-r-serie-1219 | 52/52 | 52/52 |
| c2-echt-r-serie-1219/echt-r23-veraltet-1219 | 5/5 | 5/5 |
| c2-echt-rouges-1219/steuerung-ziel-echt-10-6 | 6/6 | 6/6 |
| c2-rouges-8-1219/lage-echt-10-2 | **6/7 (1 rouge)** | **6/7 (1 rouge)** |
| c2-rouges-8-1219/signale-echt-12-3 | 5/5 | 5/5 |
| c2-vsk-1219/vsk-a-1219 | 22/22 | 22/22 |
| v2/ansicht/fristen/fristen-echt-1219 | 10/10 | 10/10 |
| v2/ansicht/karte/liste-karte-1219 | 9/9 | 9/9 |
| v2/pilot/pilot-173-174 | 17/17 | 17/17 |
| v2/szenario/echt-r33-i160d-1219 | 36/36 | 36/36 |

Les autres bancs cités sont repris tels que livrés (PRETS.md) ou du rejeu de BILAN-2 (annexe A, tête 98a0ca6b22) ; ils n'ont pas été relancés par ce lot. Aucun fichier de paie ouvert ni lu par ce lot (sélection des bancs par nom, paie exclue).

## Tableau ligne par ligne


### 1 — GETESTET 2 · BESOIN C1 2

| Exigence | BILAN-2 | **BILAN-3** | Preuve (branche @ sha · banc) | Reste / qui |
|---|---|---|---|---|
| **§1.1** Ce que Josan doit pouvoir décider | VERT-SUR-KOPIE | **BESOIN C1** | reprise/c2-seul-vsk-a-1219 lot A (3aa0eabad0, posé dans la tête via a5f889b827) · vsk-a-1219 22/22 sur la tête (rejoué I150l, UTC+Berlin) + Chromium A61 ; condition : fix:v2_inverse_sicht_1219 AN (sinon un Mitarbeiter voit « Ziel suchen · echter Plan ») | C1 : poser 9c786ef9f6, allumer fix:v2_inverse_sicht_1219 EN MÊME TEMPS que concept:v2_inverse_reel_1219 (sécurité) |
| **§1.2** Les quatre décisions qui structurent la V2 | VERT-SUR-KOPIE | **GETESTET** | reprise/c2-seul-vsk-a-1219 lot A (3aa0eabad0, posé dans la tête via a5f889b827) · vsk-a-1219 22/22 sur la tête (rejoué I150l, UTC+Berlin) + Chromium A61 | allumage |
| **§1.3** Ce qui change dans l’usage quotidien | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · ma-echt-1218.test.jsx 4/4 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_ecran_terrain_1217`, `concept:v2_versprechen_1219` (ALLUMER) |
| **§1.4** Critère directeur | VERT-SUR-KOPIE | **BESOIN C1** | reprise/c2-seul-vsk-a-1219 lot A (3aa0eabad0, posé dans la tête via a5f889b827) · vsk-a-1219 22/22 sur la tête (rejoué I150l, UTC+Berlin) + Chromium A61 ; condition : fix:v2_inverse_sicht_1219 AN (sinon un Mitarbeiter voit « Ziel suchen · echter Plan ») | C1 : poser 9c786ef9f6, allumer fix:v2_inverse_sicht_1219 EN MÊME TEMPS que concept:v2_inverse_reel_1219 (sécurité) |

### 2 — GETESTET 5

| Exigence | BILAN-2 | **BILAN-3** | Preuve (branche @ sha · banc) | Reste / qui |
|---|---|---|---|---|
| **§2.1** Le même jour, plusieurs questions | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-2-7-1219 @ 7beeed01b9 (+ -hotfix7 @ eeb9ef0d40), posé dans la tête · echt-i149e-bildschirme 17/17 | C1 : allumer concept:v2_bildschirme_1219 (M9) |
| **§2.2** Les 69 h du lundi | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · pilot-profil-1219.test.js 27/27 (vraies données, rejoués UTC+Berlin) ; pilot-173-174 17/17 sur la tête (rejoué I150l, UTC+Berlin ; I146d refusé : doublon de b3ccc7f817) | C1 : allumage ; sans verdict : `concept:v2_ecran_lage_1217` |
| **§2.3** Pourquoi « −53 » et « 6 offen · machbar » peuvent coexister | VERT-SUR-KOPIE | **GETESTET** | reprise/c2-seul-vsk-a-1219 lot A (3aa0eabad0, posé dans la tête via a5f889b827) · vsk-a-1219 22/22 sur la tête (rejoué I150l, UTC+Berlin) + Chromium A61 | allumage |
| **§2.4** Trois usages de la simulation à préserver | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-2-7-1219 @ 7beeed01b9 (+ -hotfix7 @ eeb9ef0d40), posé dans la tête · echt-i149e-bildschirme 17/17 | C1 : allumer concept:v2_bildschirme_1219 (M9) |
| **§2.5** Les limites de la photographie | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-2-7-1219 @ 7beeed01b9 (+ -hotfix7 @ eeb9ef0d40), posé dans la tête · echt-i149e-bildschirme 17/17 | C1 : allumer concept:v2_bildschirme_1219 (M9) |

### 3 — GETESTET 2

| Exigence | BILAN-2 | **BILAN-3** | Preuve (branche @ sha · banc) | Reste / qui |
|---|---|---|---|---|
| **§3.1** La continuité des douze capacités | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-2-7-1219 @ 7beeed01b9 (+ -hotfix7 @ eeb9ef0d40), posé dans la tête · echt-i149e-verstehen 5/5 (réserve a) | C1 : allumage |
| **§3.2** Cinq raisons de revoir le passage du diagnostic à la décision | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · beweis.test.js 17/17 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_modell_ebenen_1219` (ALLUMER) |

### 4 — GETESTET 4

| Exigence | BILAN-2 | **BILAN-3** | Preuve (branche @ sha · banc) | Reste / qui |
|---|---|---|---|---|
| **§4.1** Évolution entre les deux revues | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-2-7-1219 @ 7beeed01b9 (+ -hotfix7 @ eeb9ef0d40), posé dans la tête · echt-i149e-vergleich 12/12 | C1 : allumage (ecran_vergleich ALLUMER, B-21) |
| **§4.2** Parcours à conserver et à prolonger | VERT-SUR-KOPIE | **GETESTET** | reprise/c2-seul-vsk-a-1219 lot A (3aa0eabad0, posé dans la tête via a5f889b827) · vsk-a-1219 22/22 sur la tête (rejoué I150l, UTC+Berlin) + Chromium A61 | allumage |
| **§4.3** Ce que le correctif de couverture résout déjà | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-2-7-1219 @ 7beeed01b9 (+ -hotfix7 @ eeb9ef0d40), posé dans la tête · echt-i149e-abdeckung 10/10 (personal_1216 AN depuis R0) | C1 : rien d'autre que la pose en prod du banc |
| **§4.4** Évolution parallèle et registre de livraison | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · registre-1217.test.js 6/6 (vraies données, rejoués UTC+Berlin) | pose en prod du code (clés déjà AN) |

### 5 — GETESTET 4 · GETESTET-PRÊT 1

| Exigence | BILAN-2 | **BILAN-3** | Preuve (branche @ sha · banc) | Reste / qui |
|---|---|---|---|---|
| **§5.1** Les niveaux du modèle | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-2-7-1219 @ 7beeed01b9 (+ -hotfix7 @ eeb9ef0d40), posé dans la tête · echt-i149e-ebenen 4/4 | C1 : allumage modell_ebenen_1219 |
| **§5.2** Le schéma à afficher quand un utilisateur demande « Pourquoi ? » | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · heute-woche-1218.test.jsx 11/11 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_modell_ebenen_1219`, `concept:v2_warum_1218` (ALLUMER) |
| **§5.3** Relations et durée de validité | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-2-7-1219 @ 7beeed01b9 (+ -hotfix7 @ eeb9ef0d40), posé dans la tête · echt-i149e-reste 7/7 | C1 : allumage audit_reste (ALLUMER, B-21) |
| **§5.4** Identité et continuité | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-2-7-1219 @ 7beeed01b9 (+ -hotfix7 @ eeb9ef0d40), posé dans la tête · echt-i149e-vergleich 12/12 | C1 : allumage |
| **§5.5** Trois états de travail | BESOIN C1 | **GETESTET-PRÊT** | reprise/c2-seul-constats-repli-1219-d @ d41a73ecbd (I164c-B, remplace 9469863761 / 4d09c673c0 / 7f0f7bb1a7, pas posé) · constats-repli 21/21, antwort-wirkung 9/9, sous wache 0 paie, UTC+Berlin ; patchs I164 00–05 déjà posés par C1 | B : poser d41a73ecbd (conflit seulement compteur 2bis + fichenIndex) ; C1 : allumer fix:v2_constats_repli_1219 |

### 6 — GETESTET 2 · GETESTET-PRÊT 4 · BESOIN C1 1

| Exigence | BILAN-2 | **BILAN-3** | Preuve (branche @ sha · banc) | Reste / qui |
|---|---|---|---|---|
| **§6.1** Les sept maillons conservés | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-2-7-1219 @ 7beeed01b9 (+ -hotfix7 @ eeb9ef0d40), posé dans la tête · echt-i149e-zeit-kette 4/4 (réserve d) | C1 : allumage |
| **§6.2** Deux axes de qualification | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-vsk-a-1219 @ 9c786ef9f6 (I150k, pas posé) · vsk-b 22/22, vsk-c 10/10, Chromium 6/6/3, inverse-sicht 13/13, sous wache 0 paie, UTC+Berlin | B : poser 9c786ef9f6 ; C1 : allumage |
| **§6.3** Trois calculs qui changent les priorités | VERT-SUR-KOPIE | **BESOIN C1** | reprise/c2-seul-vsk-a-1219 @ 9c786ef9f6 (I150k, pas posé) · vsk-b 22/22, vsk-c 10/10, Chromium 6/6/3, inverse-sicht 13/13, sous wache 0 paie, UTC+Berlin ; condition : fix:v2_inverse_sicht_1219 AN | C1 : poser 9c786ef9f6, allumer fix:v2_inverse_sicht_1219 EN MÊME TEMPS que concept:v2_inverse_reel_1219 (sécurité) |
| **§6.4** Tableau de bord et dénominateurs | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-vsk-a-1219 @ 9c786ef9f6 (I150k, pas posé) · vsk-b 22/22, vsk-c 10/10, Chromium 6/6/3, inverse-sicht 13/13, sous wache 0 paie, UTC+Berlin | B : poser 9c786ef9f6 ; C1 : allumage |
| **§6.5** L’échéance change le sens de la couleur | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-2-7-1219 @ 7beeed01b9 (+ -hotfix7 @ eeb9ef0d40), posé dans la tête · echt-i149e-reste 7/7 (réserve e) | C1 : allumage |
| **§6.6** Rapprocher deux indicateurs en trois gestes | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-vsk-a-1219 @ 9c786ef9f6 (I150k, pas posé) · vsk-b 22/22, vsk-c 10/10, Chromium 6/6/3, inverse-sicht 13/13, sous wache 0 paie, UTC+Berlin | B : poser 9c786ef9f6 ; C1 : allumage |
| **§6.7** Calculer les heures distinctes sans effacer le travail de chaque service | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-vsk-a-1219 @ 9c786ef9f6 (I150k, pas posé) · vsk-b 22/22, vsk-c 10/10, Chromium 6/6/3, inverse-sicht 13/13, sous wache 0 paie, UTC+Berlin | B : poser 9c786ef9f6 ; C1 : allumage |

### 7 — GETESTET 7 · GETESTET-PRÊT 2

| Exigence | BILAN-2 | **BILAN-3** | Preuve (branche @ sha · banc) | Reste / qui |
|---|---|---|---|---|
| **§7.1** Le calcul attendu | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-vsk-a-1219 @ 9c786ef9f6 (I150k, pas posé) · vsk-b 22/22, vsk-c 10/10, Chromium 6/6/3, inverse-sicht 13/13, sous wache 0 paie, UTC+Berlin | B : poser 9c786ef9f6 ; C1 : allumage |
| **§7.2** Construction d’une solution | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-2-7-1219 @ 7beeed01b9 (+ -hotfix7 @ eeb9ef0d40), posé dans la tête · echt-i149e-faisable 8/8 (moteur) + écran choix sans Kopie : reprise/c2-seul-sans-kopie-1219 @ f2827ad686, posé dans la tête · c2-sans-kopie-1219 | C1 : allumage ecran_choix / fix:v2_sans_kopie_1219 |
| **§7.3** Contraintes et préférences | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · registre-1217.test.js 6/6, lesen.test.js 8/8, voreinstellung-1219.test.js 12/12, lesen.test.js 13/13 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_audit_reste_1219` (ALLUMER) |
| **§7.4** Comment éviter les faux résultats favorables | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-2-7-1219 @ 7beeed01b9 (+ -hotfix7 @ eeb9ef0d40), posé dans la tête · echt-i149e-antwort 8/8 (réserve g) | C1 : allumage |
| **§7.5** Degré de certitude du moteur | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-2-7-1219 @ 7beeed01b9 (+ -hotfix7 @ eeb9ef0d40), posé dans la tête · echt-i149e-faisable 8/8 (moteur) + écran choix sans Kopie : reprise/c2-seul-sans-kopie-1219 @ f2827ad686, posé dans la tête · c2-sans-kopie-1219 | C1 : allumage ecran_choix / fix:v2_sans_kopie_1219 |
| **§7.6** Comment prouver qu’une équipe existe vraiment | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · registre-1217.test.js 6/6, lesen.test.js 8/8, voreinstellung-1219.test.js 12/12, lesen.test.js 13/13 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_audit_reste_1219` (ALLUMER) |
| **§7.7** Nouveau chantier et comparaison A/B | BESOIN C1 | **GETESTET-PRÊT** | reprise/c2-seul-constats-repli-1219-d @ d41a73ecbd (I164c-B, remplace 9469863761 / 4d09c673c0 / 7f0f7bb1a7, pas posé) · constats-repli 21/21, antwort-wirkung 9/9, sous wache 0 paie, UTC+Berlin ; patchs I164 00–05 déjà posés par C1 | B : poser d41a73ecbd (conflit seulement compteur 2bis + fichenIndex) ; C1 : allumer fix:v2_constats_repli_1219 |
| **§7.8** Logement, matériel et mobilité sur le même calendrier | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · nachweis-ecran-1219.test.jsx 9/9 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_ressourcen_1219` (ALLUMER) |
| **§7.9** Le justificatif de faisabilité remis à la Disposition | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · nachweis-ecran-1219.test.jsx 9/9 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_ressourcen_1219` (ALLUMER) |

### 8 — GETESTET 3 · BESOIN C1 2

| Exigence | BILAN-2 | **BILAN-3** | Preuve (branche @ sha · banc) | Reste / qui |
|---|---|---|---|---|
| **§8.1** Partir du résultat recherché | BESOIN C1 | **GETESTET** | reprise/c2-seul-fristen-echt-1219 @ aec40b7ccc (posé dans la tête) · fristen-echt-1219 10/10 sur la tête (rejoué I150l, UTC+Berlin) + fristen-8-3-8-4 11/11 | aucun : concept:v2_fristen_fragil_1219 RESTE AUS (décision du Chef) ; fristen_echt sans effet tant que fragil est AUS |
| **§8.2** Ordre recommandé pour l’arbitrage | GETESTET-PRÊT | **BESOIN C1** | tête 7f29601cca · ergebnis-1218 5/5 (vraies données) ; verdict I167b : krise_voll, krise_finition, vergleich_tranche = écrans de copie (BLEIBT AUS) ; même défaut Vergleich que §9.3 (I164c) | C1 : écran de décision 16 h 40 sur vraies données (I167b) + patch I164c vergleich/01 |
| **§8.3** Mesurer la fragilité | BESOIN C1 | **GETESTET** | reprise/c2-seul-fristen-echt-1219 @ aec40b7ccc (posé dans la tête) · fristen-echt-1219 10/10 sur la tête (rejoué I150l, UTC+Berlin) + fristen-8-3-8-4 11/11 | aucun : concept:v2_fristen_fragil_1219 RESTE AUS (décision du Chef) ; fristen_echt sans effet tant que fragil est AUS |
| **§8.4** Protéger les options qui vont expirer | BESOIN C1 | **GETESTET** | reprise/c2-seul-fristen-echt-1219 @ aec40b7ccc (posé dans la tête) · fristen-echt-1219 10/10 sur la tête (rejoué I150l, UTC+Berlin) + fristen-8-3-8-4 11/11 | aucun : concept:v2_fristen_fragil_1219 RESTE AUS (décision du Chef) ; fristen_echt sans effet tant que fragil est AUS |
| **§8.5** Un niveau stratégique pour la direction | GETESTET-PRÊT | **BESOIN C1** | reprise/c2-seul-zwilling-echt-zugang-1219 @ e039ae6e3a (I167b, pas posé) · echt-zugang 15/15, allumage-21 132/132 ; constat I167b : BueroEcht / StrategieEcht inatteignables derrière kopieGesperrt() | C1 : poser besoins/I167b/zwilling-echt-zugang/01 (V2Zwilling, 2 lignes) ; allumer concept:v2_zwilling_echt_1218 + fix:v2_zwilling_echt_zugang_1219 |

### 9 — GETESTET 1 · GETESTET-PRÊT 1 · BESOIN C1 4

| Exigence | BILAN-2 | **BILAN-3** | Preuve (branche @ sha · banc) | Reste / qui |
|---|---|---|---|---|
| **§9.1** État de départ | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-vsk-a-1219 @ 9c786ef9f6 (I150k, pas posé) · vsk-b 22/22, vsk-c 10/10, Chromium 6/6/3, inverse-sicht 13/13, sous wache 0 paie, UTC+Berlin | B : poser 9c786ef9f6 ; C1 : allumage |
| **§9.2** Ce que doit comprendre le moteur | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-r-serie-1219 @ c5cf7d84c2, posé dans la tête · echt-r-serie 52/52 (scènes ECHT / FEHLT « nicht gelesen » / KOPIE → rouge) | C1 : allumage |
| **§9.3** Trois plans à comparer | GETESTET-PRÊT | **BESOIN C1** | tête 7f29601cca · voreinstellung-1219 12/12, pilot-profil-1219 27/27 ; DÉFAUT prouvé par I164c (reprise/c2-besoins-i164c-1219 @ 19e2461c4a) : relais vide → echterVergleich (anschluss/echt.js l.280) dit « Alle Schichten bereit. », « 0 Std. » | C1 : poser besoins/I164c/vergleich/01 (echt.js +2/−1) ; allumer fix:v2_vergleich_nicht_gelesen_1219 |
| **§9.4** Épreuve de résistance | GETESTET-PRÊT | **BESOIN C1** | tête 7f29601cca · ergebnis-1218 5/5 (vraies données) ; verdict I167b : krise_voll, krise_finition, vergleich_tranche = écrans de copie (BLEIBT AUS) | C1 : écran de décision 16 h 40 sur vraies données (I167b) |
| **§9.5** Chronologie d’une décision | BESOIN C1 | **BESOIN C1** | reprise/c2-seul-echt-rouges-1219 @ 858ed99d24 (posé dans la tête) · lecteur Krise réel prouvé, chronologie non prouvée | C1 : décider (lecteur réel du journal ou « exercice seulement ») — I158f |
| **§9.6** L’écran de décision attendu à 16 h 40 | GETESTET-PRÊT | **BESOIN C1** | tête 7f29601cca · ergebnis-1218 5/5 (vraies données) ; verdict I167b : krise_voll, krise_finition, vergleich_tranche = écrans de copie (BLEIBT AUS) | C1 : écran de décision 16 h 40 sur vraies données (I167b) |

### 10 — GETESTET 5 · ROUGE 1 · BESOIN C1 1

| Exigence | BILAN-2 | **BILAN-3** | Preuve (branche @ sha · banc) | Reste / qui |
|---|---|---|---|---|
| **§10.1** Une architecture de navigation | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · heute-woche-1218.test.jsx 11/11, pilot-profil-1219.test.js 27/27 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_ecran_vergleich_1217`, `concept:v2_warum_1218` (ALLUMER) |
| **§10.2** Maquette du poste de direction | GETESTET-PRÊT | **ROUGE** | tête 7f29601cca · lage-echt-10-2 6/7 UTC et Berlin (rejoué I150l) : cas « relais vide » attend data-v2l-gesamt « nicht gelesen », ne l'a plus ; vert 7/7 sur 98a0ca6b22 (BILAN-2) ; liste-karte-1219 9/9 vert | C2 : lot à ouvrir (régression depuis 98a0ca6b22 ; V2LageVoll touché par SELBST lage-voll da026d0a76 / 076aec87bc — cause non établie) |
| **§10.3** Digitaler Zwilling et ses quatre modes | GETESTET-PRÊT | **BESOIN C1** | reprise/c2-seul-zwilling-echt-zugang-1219 @ e039ae6e3a (I167b, pas posé) · echt-zugang 15/15, allumage-21 132/132 ; constat I167b : BueroEcht / StrategieEcht inatteignables derrière kopieGesperrt() | C1 : poser besoins/I167b/zwilling-echt-zugang/01 (V2Zwilling, 2 lignes) ; allumer concept:v2_zwilling_echt_1218 + fix:v2_zwilling_echt_zugang_1219 |
| **§10.4** Mein digitaler Zwilling pour le bureau | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · pilot-profil-1219.test.js 27/27 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_audit_10_4_1219`, `concept:v2_audit_10_4_suite_1219`, `concept:v2_ecran_mz_1217`, `fix:v2_a53_rueckweg_1219` (ALLUMER) |
| **§10.5** Terrain et téléphone | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · l1-1218.test.js 8/8, ziel-echt-1218.test.jsx 7/7, ergebnis-1218.test.jsx 5/5, ma-echt-1218.test.jsx 4/4 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_audit_terrain_1218`, `concept:v2_ecran_terrain_1217`, `concept:v2_ma_optionen_1219` (ALLUMER) ; sans verdict : `concept:v2_ecran_steuerung_1218`, `concept:v2_zwilling_suite_1218` |
| **§10.6** Zwilling-Steuerung | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-rouges-1219 @ 858ed99d24 (posé dans la tête) · steuerung-ziel-echt-10-6 6/6 sur la tête (rejoué I150l, UTC+Berlin) ; pilot-173-174 17/17 | allumage ziel_echt_1218 |
| **§10.7** États à dessiner et à tester | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · heute-woche-1218.test.jsx 11/11 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_warum_1218` (ALLUMER) |

### 11 — GETESTET 2 · BESOIN C1 1

| Exigence | BILAN-2 | **BILAN-3** | Preuve (branche @ sha · banc) | Reste / qui |
|---|---|---|---|---|
| **§11.1** Une responsabilité par résultat | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · pilot-profil-1219.test.js 27/27 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_arbeit_1219`, `concept:v2_audit11_1219`, `concept:v2_ecran_mz_1217` (ALLUMER) |
| **§11.2** Le jumeau des fonctions de bureau | GETESTET-PRÊT | **BESOIN C1** | reprise/c2-seul-zwilling-echt-zugang-1219 @ e039ae6e3a (I167b, pas posé) · echt-zugang 15/15, allumage-21 132/132 ; constat I167b : BueroEcht / StrategieEcht inatteignables derrière kopieGesperrt() | C1 : poser besoins/I167b/zwilling-echt-zugang/01 (V2Zwilling, 2 lignes) ; allumer concept:v2_zwilling_echt_1218 + fix:v2_zwilling_echt_zugang_1219 |
| **§11.3** Passation et retour | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · pilot-profil-1219.test.js 27/27 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_arbeit_1219`, `concept:v2_ecran_mz_1217` (ALLUMER) |

### 12 — GETESTET 2 · GETESTET-PRÊT 1

| Exigence | BILAN-2 | **BILAN-3** | Preuve (branche @ sha · banc) | Reste / qui |
|---|---|---|---|---|
| **§12.1** Les événements qui doivent traverser Josan | BESOIN C1 | **GETESTET** | tête 7f29601cca · l1-1218 8/8 (vraies données) | aucun : concept:v2_events_factures_1219 RESTE AUS (décision du Chef ; Projekte = manuel, INTERDIT CHEF) |
| **§12.2** Un seul dossier pour un incident et ses conséquences | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-vsk-b-1219 @ 6250b803a7 (I167b-2, pas posé) · vsk-b-echt 20/20, r34-echt-chromium 11/11 A61, UTC+Berlin | B : poser 6250b803a7 ; C1 : allumage |
| **§12.3** Règles de notification | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-rouges-8-1219 @ 736f1d94b5 (posé dans la tête) · signale-echt-12-3 5/5 sur la tête (rejoué I150l, UTC+Berlin) ; pilot-173-174 17/17 | C1 : trancher « liste vide ≠ nicht gelesen », puis allumage |

### 13 — GETESTET 5 · BESOIN C1 1

| Exigence | BILAN-2 | **BILAN-3** | Preuve (branche @ sha · banc) | Reste / qui |
|---|---|---|---|---|
| **§13.1** La même entreprise à plusieurs horizons | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-13-19-1219 @ cca9e0d3b4, posé dans la tête · zeit-echt-13-1-13-4-16-6 | C1 : allumage |
| **§13.2** Les quatre dates d’un fait | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · beweis.test.js 17/17 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_ecran_zeit_1219`, `concept:v2_zeit_genau_1219` (ALLUMER) |
| **§13.3** La fiabilité d’une source | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · montagen-1218.test.jsx 21/21, besoin-i120-quellen-zustaendig-1219.test.jsx 3/3, quellen-zeit-1218.test.jsx 14/14, quellen-montage-1218.test.jsx 8/8 (vraies données, rejoués UTC+Berlin) ; pilot-173-174 17/17 sur la tête (rejoué I150l, UTC+Berlin ; I146d refusé : doublon de b3ccc7f817) | C1 : allumage de `concept:v2_maxalter_1219`, `concept:v2_zeit_audit13_1219`, `concept:v2_zeit_genau_1219` (ALLUMER) ; sans verdict : `concept:v2_quellen_zeit_1218` |
| **§13.4** Prévisions vérifiables | BESOIN C1 | **BESOIN C1** | lecteur réel I166b posé (183a307568, hôte V2ZeitBand c948d2120b / 56c0ca6bb7, clé concept:v2_prognose_echt_1219 AUS) · prognose-echt dans la tête ; reste « MAE / biais : nicht gemessen » faute d'Ist par KW ; reprise/c2-besoins-i166c-1219 @ c30181c0bb (remplace d2f5b53106) | C1 : poser la migration 20261219506321 (n3_prognose_ist : ist_art, regel_version, quellen) + source réelle de l'Ist par KW |
| **§13.5** Qu’est-ce qu’une prévision juste ? | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · beweis.test.js 17/17 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_ecran_zeit_1219`, `concept:v2_zeit_genau_1219` (ALLUMER) |
| **§13.6** Que faire quand la semaine suivante reste illisible ? | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · besoin-i120-quellen-zustaendig-1219.test.jsx 3/3 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `fix:v2_quellen_zustaendig_1219` (ALLUMER) |

### 14 — GETESTET 3 · GETESTET-PRÊT 4

| Exigence | BILAN-2 | **BILAN-3** | Preuve (branche @ sha · banc) | Reste / qui |
|---|---|---|---|---|
| **§14.1** Le dossier de décision | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-vsk-b-1219 @ 6250b803a7 (I167b-2, pas posé) · vsk-b-echt 20/20, r34-echt-chromium 11/11 A61, UTC+Berlin | B : poser 6250b803a7 ; C1 : allumage |
| **§14.2** Cycle de vie | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-vsk-b-1219 @ 6250b803a7 (I167b-2, pas posé) · vsk-b-echt 20/20, r34-echt-chromium 11/11 A61, UTC+Berlin | B : poser 6250b803a7 ; C1 : allumage |
| **§14.3** Validation juste avant application | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-13-19-1219 @ cca9e0d3b4, posé dans la tête · vorpruefung-echt-14-3-19-1 | C1 : allumage |
| **§14.4** Reprise d’une opération partielle | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-vsk-b-1219 @ 6250b803a7 (I167b-2, pas posé) · vsk-b-echt 20/20, r34-echt-chromium 11/11 A61, UTC+Berlin | B : poser 6250b803a7 ; C1 : allumage |
| **§14.5** Ce que signifie le niveau 4 observé | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · register-profil.test.js 18/18 (vraies données, rejoués UTC+Berlin) ; pilot-173-174 17/17 sur la tête (rejoué I150l, UTC+Berlin ; I146d refusé : doublon de b3ccc7f817) | C1 : allumage de `concept:v2_ecran_nutzen_1219`, `concept:v2_niveau4_1219` (ALLUMER) |
| **§14.6** Déterminer ce qui est autorisé pour chaque geste | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-vsk-b-1219 @ 6250b803a7 (I167b-2, pas posé) · vsk-b-echt 20/20, r34-echt-chromium 11/11 A61, UTC+Berlin | B : poser 6250b803a7 ; C1 : allumage |
| **§14.7** Distinguer une action d’un résultat | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · beweis.test.js 17/17 (vraies données, rejoués UTC+Berlin) ; pilot-173-174 17/17 sur la tête (rejoué I150l, UTC+Berlin ; I146d refusé : doublon de b3ccc7f817) | pose en prod du code (clés déjà AN) |

### 15 — GETESTET 3

| Exigence | BILAN-2 | **BILAN-3** | Preuve (branche @ sha · banc) | Reste / qui |
|---|---|---|---|---|
| **§15.1** Construire une mémoire de résultat | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · beweis.test.js 17/17, register-profil.test.js 18/18, voreinstellung-1219.test.js 12/12 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_verstehen_1219` (ALLUMER) |
| **§15.2** La fiche d’une leçon | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · register-profil.test.js 18/18, voreinstellung-1219.test.js 12/12 (vraies données, rejoués UTC+Berlin) | pose en prod du code (clés déjà AN) |
| **§15.3** Josan-Assistent comme accès au modèle | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · einstellen-1218.test.js 7/7, register-profil.test.js 18/18, voreinstellung-1219.test.js 12/12 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_assistent_1218`, `concept:v2_audit_14_15_1219` (ALLUMER) |

### 16 — GETESTET 8

| Exigence | BILAN-2 | **BILAN-3** | Preuve (branche @ sha · banc) | Reste / qui |
|---|---|---|---|---|
| **§16.1** Architecture fonctionnelle proposée | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · montagen-1218.test.jsx 21/21, zeit-1218.test.jsx 35/35, anschluss-lesen-1217.test.js 19/19, besoin-i120-quellen-zustaendig-1219.test.jsx 3/3, ecrans-echt-1218.test.jsx 22/22, gesamt-1218.test.js 14/14, lot5-signale-assistent-1218.test.js 17/17, quellen-zeit-1218.test.jsx 14/14, registre-1217.test.js 6/6, sicht-1218.test.js 17/17, ziel-echt-1218.test.jsx 7/7, v2stil-echt-1219.test.jsx 6/6, ergebnis-1218.test.jsx 5/5, fristen-8-3-8-4-1219.test.jsx 11/11, nachweis-ecran-1219.test.jsx 9/9, ma-echt-1218.test.jsx 4/4, pilot-profil-1219.test.js 27/27, quellen-montage-1218.test.jsx 8/8, buero-listen-echt-1219-pglite.test.js 4/4 (vraies données, rejoués UTC+Berlin) | pose en prod du code (clés déjà AN) |
| **§16.2** Où construire chaque responsabilité | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · montagen-1218.test.jsx 21/21, zeit-1218.test.jsx 35/35, anschluss-lesen-1217.test.js 19/19, besoin-i120-quellen-zustaendig-1219.test.jsx 3/3, ecrans-echt-1218.test.jsx 22/22, gesamt-1218.test.js 14/14, lot5-signale-assistent-1218.test.js 17/17, quellen-zeit-1218.test.jsx 14/14, registre-1217.test.js 6/6, sicht-1218.test.js 17/17, ziel-echt-1218.test.jsx 7/7, v2stil-echt-1219.test.jsx 6/6, ergebnis-1218.test.jsx 5/5, fristen-8-3-8-4-1219.test.jsx 11/11, nachweis-ecran-1219.test.jsx 9/9, ma-echt-1218.test.jsx 4/4, pilot-profil-1219.test.js 27/27, quellen-montage-1218.test.jsx 8/8, buero-listen-echt-1219-pglite.test.js 4/4 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_ressource_rueckkehr_1219` (ALLUMER) |
| **§16.3** Contrats de données conceptuels | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-13-19-1219 @ cca9e0d3b4, posé dans la tête · vertraege-echt-16-3 (lecteur) | C1 : allumage |
| **§16.4** Calcul et performance | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · montagen-1218.test.jsx 21/21, zeit-1218.test.jsx 35/35, anschluss-lesen-1217.test.js 19/19, besoin-i120-quellen-zustaendig-1219.test.jsx 3/3, ecrans-echt-1218.test.jsx 22/22, gesamt-1218.test.js 14/14, lot5-signale-assistent-1218.test.js 17/17, quellen-zeit-1218.test.jsx 14/14, registre-1217.test.js 6/6, sicht-1218.test.js 17/17, ziel-echt-1218.test.jsx 7/7, v2stil-echt-1219.test.jsx 6/6, ergebnis-1218.test.jsx 5/5, fristen-8-3-8-4-1219.test.jsx 11/11, nachweis-ecran-1219.test.jsx 9/9, ma-echt-1218.test.jsx 4/4, pilot-profil-1219.test.js 27/27, quellen-montage-1218.test.jsx 8/8, buero-listen-echt-1219-pglite.test.js 4/4 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `v2audit:g7_vorpruefung_1218` (ALLUMER) ; sans verdict : `concept:v2_perf_1219` |
| **§16.5** Droits, confidentialité et audit | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · sicht-1218.test.js 17/17 (vraies données, rejoués UTC+Berlin) | C1 : allumage ; sans verdict : `concept:v2_krise_finition_1218` |
| **§16.6** Compatibilité et réversibilité | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-13-19-1219 @ cca9e0d3b4, posé dans la tête · zeit-echt-13-1-13-4-16-6 | C1 : allumage |
| **§16.7** Raccordements précis à prévoir | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · montagen-1218.test.jsx 21/21, zeit-1218.test.jsx 35/35, anschluss-lesen-1217.test.js 19/19, besoin-i120-quellen-zustaendig-1219.test.jsx 3/3, ecrans-echt-1218.test.jsx 22/22, gesamt-1218.test.js 14/14, lot5-signale-assistent-1218.test.js 17/17, parallel-1218.test.js 11/11, quellen-zeit-1218.test.jsx 14/14, registre-1217.test.js 6/6, sicht-1218.test.js 17/17, ziel-echt-1218.test.jsx 7/7, v2stil-echt-1219.test.jsx 6/6, ergebnis-1218.test.jsx 5/5, fristen-8-3-8-4-1219.test.jsx 11/11, nachweis-ecran-1219.test.jsx 9/9, ma-echt-1218.test.jsx 4/4, pilot-profil-1219.test.js 27/27, quellen-montage-1218.test.jsx 8/8, buero-listen-echt-1219-pglite.test.js 4/4 (vraies données, rejoués UTC+Berlin) | C1 : allumage ; sans verdict : `concept:v2_parallel_1218` |
| **§16.8** Quand recalculer et quand demander un nouvel accord | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · anschluss-neuberechnen-1217.test.js 18/18, heute-woche-1218.test.jsx 11/11 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_neuberechnen_1219`, `concept:v2_warum_1218`, `v2audit:g7_vorpruefung_1218` (ALLUMER) |

### 17 — GETESTET 4

| Exigence | BILAN-2 | **BILAN-3** | Preuve (branche @ sha · banc) | Reste / qui |
|---|---|---|---|---|
| **§17.1** Ordre de réalisation | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-13-19-1219 @ cca9e0d3b4, posé dans la tête · ausfuehrung-echt-17-1-19-3 | C1 : allumage |
| **§17.2** Première tranche recommandée | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · registre-1217.test.js 6/6, lesen.test.js 8/8, lesen.test.js 13/13, pilot-profil-1219.test.js 27/27 (vraies données, rejoués UTC+Berlin) ; pilot-173-174 17/17 sur la tête (rejoué I150l, UTC+Berlin ; I146d refusé : doublon de b3ccc7f817) | C1 : allumage de `concept:v2_pilot_1219` (ALLUMER) ; sans verdict : `concept:v2_ecran_dossier_1217`, `concept:v2_ecran_lage_1217`, `concept:v2_ecran_wochenplan_1217`, `concept:v2_vergleich_tranche_1218` |
| **§17.3** Déploiement proposé aux équipes | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · pilot-profil-1219.test.js 27/27 (vraies données, rejoués UTC+Berlin) ; pilot-173-174 17/17 sur la tête (rejoué I150l, UTC+Berlin ; I146d refusé : doublon de b3ccc7f817) | C1 : allumage de `concept:v2_pilot_1219`, `concept:v2_pilot_profil_1219`, `concept:v2_vergleich_1219` (ALLUMER) ; sans verdict : `concept:v2_ecran_wochenplan_1217`, `concept:v2_pilot_1218`, `concept:v2_pilot_p3_1219`, `concept:v2_population_1219` |
| **§17.4** Déroulé du pilote proposé | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · pilot-profil-1219.test.js 27/27 (vraies données, rejoués UTC+Berlin) ; pilot-173-174 17/17 sur la tête (rejoué I150l, UTC+Berlin ; I146d refusé : doublon de b3ccc7f817) | C1 : allumage de `concept:v2_pilot_1219`, `concept:v2_pilot_profil_1219`, `concept:v2_vergleich_1219` (ALLUMER) ; sans verdict : `concept:v2_pilot_1218`, `concept:v2_pilot_p3_1219`, `concept:v2_population_1219` |

### 18 — GETESTET 2

| Exigence | BILAN-2 | **BILAN-3** | Preuve (branche @ sha · banc) | Reste / qui |
|---|---|---|---|---|
| **§18.5** Preuves à conserver pour chaque livraison | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (posé dans la tête) · echt-r33-i160d-1219 36/36 sur la tête (rejoué I150l, UTC+Berlin) | allumage |
| **§18.6** Mesurer l’intérêt pour Josan | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · register-profil.test.js 18/18 (vraies données, rejoués UTC+Berlin) | C1 : allumage de `concept:v2_audit_18_20_1219`, `concept:v2_ecran_nutzen_1219`, `concept:v2_messen_1219`, `fix:v2_nutzen_bilanz_1219` (ALLUMER) |

### 19 — GETESTET 2 · BESOIN C1 1

| Exigence | BILAN-2 | **BILAN-3** | Preuve (branche @ sha · banc) | Reste / qui |
|---|---|---|---|---|
| **§19.1** Décisions de conception à trancher avant un déploiement | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-13-19-1219 @ cca9e0d3b4, posé dans la tête · vorpruefung-echt-14-3-19-1 | C1 : allumage |
| **§19.2** Glossaire de travail | BESOIN C1 | **BESOIN C1** | fix:v2_glossar_leer_1219 posé (RACCORD I162+I158c) · glossar-echt-19-2 dans la tête ; pointeur R/SI/SA vise l0/regeln.js au lieu de lib/funktionen.js ; reprise/c2-besoins-i166c-1219 @ c30181c0bb | C1 : poser le patch glossaire fix:v2_glossar_funktionen_1219 (AUS), puis l'allumer |
| **§19.3** Décision de lancement recommandée | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-13-19-1219 @ cca9e0d3b4, posé dans la tête · ausfuehrung-echt-17-1-19-3 (+ fix:ausfuehrung_anzeige_1219, V2-RACCORD) | C1 : allumage |

### Cas numérotés E1–E6, H1–H2, R01–R60 (§3.3, §3.4, §18.1–18.4) — GETESTET 34 · GETESTET-PRÊT 10 · VERT-SUR-KOPIE 2 · BESOIN C1 22

| Exigence | BILAN-2 | **BILAN-3** | Preuve (branche @ sha · banc) | Reste / qui |
|---|---|---|---|---|
| **E1** §3.3 · Un agent disponible deux fois (SI 22–06 sur A et B) | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-r-serie-1219 @ c5cf7d84c2, posé dans la tête · echt-r-serie 52/52 (scènes ECHT / FEHLT « nicht gelesen » / KOPIE → rouge) | C1 : allumage |
| **E2** §3.3 · Deux jours libres sur des dates différentes | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-r-serie-1219 @ c5cf7d84c2, posé dans la tête · echt-r-serie 52/52 (scènes ECHT / FEHLT « nicht gelesen » / KOPIE → rouge) | C1 : allumage |
| **E3** §3.3 · Une nuit réservée valide un séjour | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (posé dans la tête) · echt-r33-i160d-1219 36/36 sur la tête (rejoué I150l, UTC+Berlin) | allumage |
| **E4** §3.3 · Huit heures deviennent seize | BESOIN C1 | **BESOIN C1** | reprise/c2-seul-repli-22-1219 @ aa23e93b63 (posé dans la tête) · non faisable sans porte neuve | C1 : porte neuve — I166 |
| **E5** §3.3 · Des semaines manquantes inversent un résultat (Q6) | BESOIN C1 | **BESOIN C1** | reprise/c2-seul-repli-22-1219 @ aa23e93b63 (posé dans la tête) · PAIE : non ouvert | PAIE : manuel (INTERDIT CHEF) — rien à poser par le compte 2, aucune demande d'allumage |
| **E6** §3.3 · Deux lignes consomment le même stock (radios) | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (posé dans la tête) · echt-r33-i160d-1219 36/36 sur la tête (rejoué I150l, UTC+Berlin) | allumage |
| **H1** §3.4 · R04 rejoué : repos à la frontière dimanche–lundi | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-r-serie-1219 @ c5cf7d84c2, posé dans la tête · echt-r-serie 52/52 (scènes ECHT / FEHLT « nicht gelesen » / KOPIE → rouge) | C1 : allumage |
| **H2** §3.4 · R07 rejoué : 90 nuits demandées (estimation limitée à 62 en novembre) | BESOIN C1 | **BESOIN C1** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (posé dans la tête) · CAUSE : le lecteur réel ne porte ni séjour multi-nuits ni prix (aucun montant inventé) | C1 : séjour arrivée/départ — I160d |
| **R01** §18.1 · Deux chantiers simultanés, un seul SI | BESOIN C1 | **BESOIN C1** | reprise/c2-besoins-i160h-1219 @ b538bce972 (I160h, docs) · echt-r33 54/54, Chromium 6/6, sous wache 0 paie, UTC+Berlin | C1 : appliquer besoins/I160h/01-doppelt-posten-fahrzeug-arbitrage.patch ; allumer fix:v2_doppelt_posten_1219 et fix:v2_fahrzeug_arbitrage_1219 |
| **R02** §18.1 · Mêmes besoins, ordre des entrées inversé | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (posé dans la tête) · echt-r33-i160d-1219 36/36 sur la tête (rejoué I150l, UTC+Berlin) | allumage |
| **R03** §18.1 · Une personne libre 4 jours, 4 postes le même jour | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-r-serie-1219 @ c5cf7d84c2, posé dans la tête · echt-r-serie 52/52 (scènes ECHT / FEHLT « nicht gelesen » / KOPIE → rouge) | C1 : allumage |
| **R04** §18.1 · Frontière dimanche–lundi | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-r-serie-1219 @ c5cf7d84c2, posé dans la tête · echt-r-serie 52/52 (scènes ECHT / FEHLT « nicht gelesen » / KOPIE → rouge) | C1 : allumage |
| **R05** §18.1 · Minuit, heure d'été, heure d'hiver | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-vsk-b-1219 @ 6250b803a7 (I167b-2, pas posé) · vsk-b-echt 20/20, r34-echt-chromium 11/11 A61, UTC+Berlin | B : poser 6250b803a7 ; C1 : allumage |
| **R06** §18.1 · 4 personnes × 5 nuits, 1 nuitée prouvée | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (posé dans la tête) · echt-r33-i160d-1219 36/36 sur la tête (rejoué I150l, UTC+Berlin) | allumage |
| **R07** §18.1 · 90 nuits à 50 € pour une personne | BESOIN C1 | **BESOIN C1** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (posé dans la tête) · CAUSE : le lecteur réel ne porte ni séjour multi-nuits ni prix (aucun montant inventé) | C1 : séjour arrivée/départ — I160d |
| **R08** §18.1 · Deux sites, même véhicule ou même article | BESOIN C1 | **BESOIN C1** | reprise/c2-besoins-i160h-1219 @ b538bce972 (I160h, docs) · echt-r33 54/54, Chromium 6/6, sous wache 0 paie, UTC+Berlin | C1 : appliquer besoins/I160h/01-doppelt-posten-fahrzeug-arbitrage.patch ; allumer fix:v2_doppelt_posten_1219 et fix:v2_fahrzeug_arbitrage_1219 |
| **R09** §18.1 · Un conducteur quitte le groupe | BESOIN C1 | **GETESTET** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (posé dans la tête) · echt-r33-i160d-1219 36/36 sur la tête (rejoué I150l, UTC+Berlin) ; patch R09 posé par RACCORD (402b2be084, fix:v2_fahrer_echt_1219 AUS) | C1 : allumer fix:v2_fahrer_echt_1219 |
| **R10** §18.1 · Lit et matériel indisponibles sur une équipe de 16 h | BESOIN C1 | **BESOIN C1** | reprise/c2-seul-repli-22-1219 @ aa23e93b63 (posé dans la tête) · non faisable sans porte neuve | C1 : porte neuve — I166 |
| **R11** §18.1 · Homonymes, deux lots de même nom, bloc dupliqué | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · lesen.test.js 8/8, lesen.test.js 13/13, pilot-profil-1219.test.js 27/27 (vraies données, rejoués UTC+Berlin) | pose en prod du code (clés déjà AN) |
| **R12** §18.1 · P0, P1, P2 du ch. 09 | BESOIN C1 | **BESOIN C1** | reprise/c2-seul-repli-22-1219 @ aa23e93b63 (posé dans la tête) · PAIE : non ouvert | PAIE : manuel (INTERDIT CHEF) — rien à poser par le compte 2, aucune demande d'allumage |
| **R13** §18.1 · S1 retiré, deux renforts | BESOIN C1 | **BESOIN C1** | reprise/c2-seul-repli-22-1219 @ aa23e93b63 (posé dans la tête) · PAIE : non ouvert | PAIE : manuel (INTERDIT CHEF) — rien à poser par le compte 2, aucune demande d'allumage |
| **R14** §18.1 · Renfort sans réponse | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-r-serie-1219 @ c5cf7d84c2, posé dans la tête · echt-r-serie 52/52 (scènes ECHT / FEHLT « nicht gelesen » / KOPIE → rouge) | C1 : allumage |
| **R15** §18.2 · V-L retiré après prévisualisation | GETESTET-PRÊT | **GETESTET-PRÊT** | reprise/c2-seul-repli-22-1219b @ 8a435fb521 (I163e-b, remplace aa23e93b63, pas posé) · repli-22 24/24 UTC+Berlin (lecteur SELECT seul) | B : poser 8a435fb521 ; C1 : hôte de l'écran Repli22Echt (monté nulle part) |
| **R16** §18.2 · Deux variantes sur la même unité | GETESTET-PRÊT | **GETESTET-PRÊT** | reprise/c2-seul-repli-22-1219b @ 8a435fb521 (I163e-b, remplace aa23e93b63, pas posé) · repli-22 24/24 UTC+Berlin (lecteur SELECT seul) | B : poser 8a435fb521 ; C1 : hôte de l'écran Repli22Echt (monté nulle part) |
| **R17** §18.2 · Véhicule obtenu, lit échoue | GETESTET-PRÊT | **GETESTET-PRÊT** | reprise/c2-seul-repli-22-1219b @ 8a435fb521 (I163e-b, remplace aa23e93b63, pas posé) · repli-22 24/24 UTC+Berlin (lecteur SELECT seul) | B : poser 8a435fb521 ; C1 : hôte de l'écran Repli22Echt (monté nulle part) |
| **R18** §18.2 · Coupure entre geste et réponse | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · beweis.test.js 17/17 (vraies données, rejoués UTC+Berlin) | pose en prod du code (clés déjà AN) |
| **R19** §18.2 · Lit 55 € → 70 € après accord | BESOIN C1 | **BESOIN C1** | reprise/c2-seul-repli-22-1219 @ aa23e93b63 (posé dans la tête) · non faisable sans porte neuve (+ prix de lit = montant de paie ?) | C1 : porte neuve — I166 |
| **R20** §18.2 · Navigateur fermé, reprise ailleurs | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · beweis.test.js 17/17 (vraies données, rejoués UTC+Berlin) | pose en prod du code (clés déjà AN) |
| **R21** §18.2 · Hebel starten sans changement puis confirmations spontanées | GETESTET | **GETESTET** | prod 1ec2cda549 : clés AN ; bancs rejoués sur la prod, UTC+Berlin : beweis 17/17, dossier/lesen 8/8, wirkung 9/9, sechs-versuche 28/28, recette 23/23, betten-kosten 9/9, r-c-ressourcen 35/35 (en prod) | — |
| **R22** §18.2 · Un incident produit un fait, une chaîne et un rappel | BESOIN C1 | **GETESTET** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (posé dans la tête) · echt-r33-i160d-1219 36/36 sur la tête (rejoué I150l, UTC+Berlin) ; patch R22 posé (8c553dc91d, fix:v2_panne_je_fahrzeug_1219 AUS) | C1 : allumer fix:v2_panne_je_fahrzeug_1219 avec signal_domaenen |
| **R23** §18.2 · Une source expire ou cesse de publier | BESOIN C1 | **BESOIN C1** | tête 7f29601cca · echt-r23-veraltet 5/5 sur la tête (rejoué I150l, UTC+Berlin) ; patch besoins/I161/01 (QuellenBand.jsx:86 sans jetzt) toujours pas posé (QuellenBand inchangé depuis 7836f988ac) | C1 : poser besoins/I161/01 (ordre INDEX I130e : fp-00e → I161/01) |
| **R24** §18.2 · LN accepté corrigé après clôture | GETESTET | **GETESTET** | prod 1ec2cda549 : clés AN ; bancs rejoués sur la prod, UTC+Berlin : beweis 17/17, dossier/lesen 8/8, wirkung 9/9, sechs-versuche 28/28, recette 23/23, betten-kosten 9/9, r-c-ressourcen 35/35 (en prod) | — |
| **R25** §18.2 · Facture multi-vacations puis avoir | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · echt-r25-rechnungen 10/10 (lecteur rechnungenEcht.js) ; 2e source « bezahlt » livrée : reprise/c2-seul-r25-r44-echt-1219b @ 761d4f3d81 (I158g, contient I161e e810b64385, pas posé) · echt-r25-bezahlt 10/10 | aucun : concept:v2_rechnungen_echt_1219 en MANUELL (Projekte + argent, INTERDIT CHEF) ; poser 761d4f3d81 pour la 2e source |
| **R26** §18.3 · Aucune tâche directe, surveillance ouverte | BESOIN C1 | **BESOIN C1** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (posé dans la tête) · ECHT partiel (écart du chemin réel, audit/R33-ECHT.md) | C1 (ereignisse.js / echt.js / double véhicule, liste I160d) — I160d |
| **R27** §18.3 · Exécution inconnue, confirmations connues | BESOIN C1 | **BESOIN C1** | reprise/c2-seul-repli-22-1219 @ aa23e93b63 (posé dans la tête) · PAIE : non ouvert | PAIE : manuel (INTERDIT CHEF) — rien à poser par le compte 2, aucune demande d'allumage |
| **R28** §18.3 · Changer de période pendant le calcul | BESOIN C1 | **BESOIN C1** | reprise/c2-seul-repli-22-1219 @ aa23e93b63 (posé dans la tête) · non faisable sans porte neuve | C1 : porte neuve — I166 |
| **R29** §18.3 · Absence d'un titulaire, puis du profil complet | BESOIN C1 | **BESOIN C1** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (posé dans la tête) · ECHT partiel (écart du chemin réel, audit/R33-ECHT.md) | C1 (ereignisse.js / echt.js / double véhicule, liste I160d) — I160d |
| **R30** §18.3 · Délégation expirée, dossier ouvert | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (posé dans la tête) · echt-r33-i160d-1219 36/36 sur la tête (rejoué I150l, UTC+Berlin) | allumage |
| **R31** §18.3 · Motif d'absence d'un collègue via assistant ou export | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (posé dans la tête) · echt-r33-i160d-1219 36/36 sur la tête (rejoué I150l, UTC+Berlin) | allumage |
| **R32** §18.3 · Variantes différant d'une donnée individuelle protégée | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (posé dans la tête) · echt-r33-i160d-1219 36/36 sur la tête (rejoué I150l, UTC+Berlin) | allumage |
| **R33** §18.3 · Module V2 désactivé pendant un exercice | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (posé dans la tête) · echt-r33-i160d-1219 36/36 sur la tête (rejoué I150l, UTC+Berlin) | allumage |
| **R34** §18.3 · Même décision à 390/768/1440/1920 px, thèmes, clavier, langues | VERT-SUR-KOPIE | **GETESTET-PRÊT** | reprise/c2-seul-vsk-b-1219 @ 6250b803a7 (I167b-2, pas posé) · vsk-b-echt 20/20, r34-echt-chromium 11/11 A61, UTC+Berlin | B : poser 6250b803a7 ; C1 : allumage |
| **R35** §18.3 · Tous les navigateurs fermés pendant une échéance | GETESTET-PRÊT | **GETESTET-PRÊT** | reprise/c2-seul-repli-22-1219b @ 8a435fb521 (I163e-b, remplace aa23e93b63, pas posé) · repli-22 24/24 UTC+Berlin (lecteur SELECT seul) | B : poser 8a435fb521 ; C1 : hôte de l'écran Repli22Echt (monté nulle part) |
| **R36** §18.3 · Recherche longue interrompue | BESOIN C1 | **BESOIN C1** | reprise/c2-seul-repli-22-1219 @ aa23e93b63 (posé dans la tête) · non faisable sans porte neuve | C1 : porte neuve — I166 |
| **R37** §18.4 · A exige SI, B exige SA, un seul X qualifié des deux | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-r-serie-1219 @ c5cf7d84c2, posé dans la tête · echt-r-serie 52/52 (scènes ECHT / FEHLT « nicht gelesen » / KOPIE → rouge) | C1 : allumage |
| **R38** §18.4 · Y qualifié SI seulement, ordres inversés | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-r-serie-1219 @ c5cf7d84c2, posé dans la tête · echt-r-serie 52/52 (scènes ECHT / FEHLT « nicht gelesen » / KOPIE → rouge) | C1 : allumage |
| **R39** §18.4 · Bloc de 3 SI, un candidat ; 3 blocs ; correctif AN/AUS | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-r-serie-1219 @ c5cf7d84c2, posé dans la tête · echt-r-serie 52/52 (scènes ECHT / FEHLT « nicht gelesen » / KOPIE → rouge) | C1 : allumage |
| **R40** §18.4 · X libre lundi, Y mardi | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-r-serie-1219 @ c5cf7d84c2, posé dans la tête · echt-r-serie 52/52 (scènes ECHT / FEHLT « nicht gelesen » / KOPIE → rouge) | C1 : allumage |
| **R41** §18.4 · X et Y lundi, projet limité au mardi | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-r-serie-1219 @ c5cf7d84c2, posé dans la tête · echt-r-serie 52/52 (scènes ECHT / FEHLT « nicht gelesen » / KOPIE → rouge) | C1 : allumage |
| **R42** §18.4 · Une personne, 5 nuits, une réservation d'une nuit ; séjour finissant à l'arrivée | GETESTET | **GETESTET** | prod 1ec2cda549 : clés AN ; bancs rejoués sur la prod, UTC+Berlin : beweis 17/17, dossier/lesen 8/8, wirkung 9/9, sechs-versuche 28/28, recette 23/23, betten-kosten 9/9, r-c-ressourcen 35/35 (en prod) | — |
| **R43** §18.4 · Même lit deux occupants, annulation, chambre sans nom | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · lesen.test.js 8/8, lesen.test.js 13/13 (vraies données, rejoués UTC+Berlin) | pose en prod du code (clés déjà AN) |
| **R44** §18.4 · Deux causes complètes, puis deux remontées identiques | BESOIN C1 | **GETESTET-PRÊT** | reprise/c2-seul-r25-r44-echt-1219b @ 761d4f3d81 (I158g, contient I161e e810b64385, pas posé) · echt-r44-exposition 8/8 sous wache 0 paie, UTC+Berlin (lecteur réel expositionEcht.js, concept:v2_exposition_echt_1219 AUS) | B : poser 761d4f3d81 ; C1 : allumer concept:v2_exposition_echt_1219 |
| **R45** §18.4 · Motifs 22–02 et 00–06, fractionnable puis indivisible | VERT-SUR-KOPIE | **VERT-SUR-KOPIE** | reprise/c2-seul-i161e-1219 @ e810b64385 (I161e, remplace i161d 41958d205f ; pas encore dans l'essai) · repli Kopie prouvé, aucun lecteur réel | C2 (I161) : aucun lecteur réel ; repli Kopie prouvé (vsk-b, BESOIN (b)) |
| **R46** §18.4 · Six semaines Q6, ordre de réception inversé | GETESTET-PRÊT | **GETESTET-PRÊT** | reprise/c2-seul-r25-r44-echt-1219b @ 761d4f3d81 (I158g, contient I161e e810b64385, pas posé) · echt-r46-r47-wochen 11/11 sous wache 0 paie, UTC+Berlin | B : poser 761d4f3d81 ; C1 : allumer concept:v2_ergebnis_echt_1219 |
| **R47** §18.4 · Zéro mesuré, absence, 3 paires, série constante, années | GETESTET-PRÊT | **GETESTET-PRÊT** | reprise/c2-seul-r25-r44-echt-1219b @ 761d4f3d81 (I158g, contient I161e e810b64385, pas posé) · echt-r46-r47-wochen 11/11 sous wache 0 paie, UTC+Berlin | B : poser 761d4f3d81 ; C1 : allumer concept:v2_ergebnis_echt_1219 |
| **R48** §18.4 · Deux lignes de 2 radios ; retransmission | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (posé dans la tête) · echt-r33-i160d-1219 36/36 sur la tête (rejoué I150l, UTC+Berlin) | allumage |
| **R49** §18.4 · Demande déplacée au lendemain sur un autre site | BESOIN C1 | **BESOIN C1** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (posé dans la tête) · ECHT partiel (écart du chemin réel, audit/R33-ECHT.md) | C1 (ereignisse.js / echt.js / double véhicule, liste I160d) — I160d |
| **R50** §18.4 · Dossier vérifié, titre expiré, preuve non lue, contrôle en attente | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-r-serie-1219 @ c5cf7d84c2, posé dans la tête · echt-r-serie 52/52 (scènes ECHT / FEHLT « nicht gelesen » / KOPIE → rouge) | C1 : allumage |
| **R51** §18.4 · 280,5 Std. planifiées, 211,5 Std. confirmées | BESOIN C1 | **BESOIN C1** | reprise/c2-seul-i161e-1219 @ e810b64385 (I161e, remplace i161d 41958d205f ; pas encore dans l'essai) · repli Kopie prouvé (format lu seulement par woche.js, paie) | PAIE : manuel (INTERDIT CHEF) — rien à poser par le compte 2, aucune demande d'allumage |
| **R52** §18.4 · Lage lundi et Ziele 7–15 alignés | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-r-serie-1219 @ c5cf7d84c2, posé dans la tête · echt-r-serie 52/52 (scènes ECHT / FEHLT « nicht gelesen » / KOPIE → rouge) | C1 : allumage |
| **R53** §18.4 · 43 journées sur 176, 356 points partagés | BESOIN C1 | **BESOIN C1** | reprise/c2-seul-i161e-1219 @ e810b64385 (I161e, remplace i161d 41958d205f ; pas encore dans l'essai) · PAIE : rien ouvert | PAIE : manuel (INTERDIT CHEF) — rien à poser par le compte 2, aucune demande d'allumage |
| **R54** §18.4 · Sept justificatifs sans montant | BESOIN C1 | **BESOIN C1** | reprise/c2-seul-i161e-1219 @ e810b64385 (I161e, remplace i161d 41958d205f ; pas encore dans l'essai) · PAIE : rien ouvert | PAIE : manuel (INTERDIT CHEF) — rien à poser par le compte 2, aucune demande d'allumage |
| **R55** §18.4 · Planning non lu, semaine vide, prévision sans semaine close ; 100/96/90/82 | GETESTET-PRÊT | **GETESTET** | reprise/c2-seul-echt-r-serie-1219 @ c5cf7d84c2, posé dans la tête · echt-r-serie 52/52 (scènes ECHT / FEHLT « nicht gelesen » / KOPIE → rouge) | C1 : allumage |
| **R56** §18.4 · Niveau 4, catalogue lu (témoin 765/661/104 « Stand 14.12 », changé par AUTO-MAX le 17.12), aucune opération | GETESTET-PRÊT | **GETESTET** | tête 7f29601cca · beweis.test.js 17/17 (vraies données, rejoués UTC+Berlin) | pose en prod du code (clés déjà AN) |
| **R57** §18.4 · Échange accepté, absent du plan | GETESTET-PRÊT | **GETESTET-PRÊT** | reprise/c2-seul-r25-r44-echt-1219b @ 761d4f3d81 (I158g, contient I161e e810b64385, pas posé) · echt-r57-tausch 8/8 sous wache 0 paie, UTC+Berlin | B : poser 761d4f3d81 ; C1 : allumer concept:v2_tausch_echt_1219 |
| **R58** §18.4 · Covoiturage du lendemain, conducteur changé | VERT-SUR-KOPIE | **VERT-SUR-KOPIE** | reprise/c2-seul-i161e-1219 @ e810b64385 (I161e, remplace i161d 41958d205f ; pas encore dans l'essai) · repli Kopie prouvé, aucun lecteur réel | C2 (I161) : aucun lecteur réel ; repli Kopie prouvé (vsk-b, BESOIN (b)) |
| **R59** §18.4 · Niveaux 1–5, Lexoffice > 72 h, geste de paie | VERT-SUR-KOPIE | **BESOIN C1** | reprise/c2-seul-vsk-b-1219 @ 6250b803a7 (I167b-2, pas posé) · vsk-b-echt 20/20, r34-echt-chromium 11/11 A61, UTC+Berlin ; moitié seulement : gesteZulaessig (niveaux 1–5) sans lecteur dans l'app (anwendungPruefen jamais appelé) ; volet « geste de paie » = paie, manuel | C1 : brancher gesteZulaessig ou le déclarer « sans objet » |
| **R60** §18.4 · Location, lit 70 €, plafond 470 € | BESOIN C1 | **BESOIN C1** | reprise/c2-seul-r33-echt-1219 @ 67bac470d0 (posé dans la tête) · CAUSE : le lecteur réel ne porte ni séjour multi-nuits ni prix (aucun montant inventé) | C1 : séjour arrivée/départ — I160d |

## Annexe — sha vérifiés (ancêtre de la tête 7f29601cca ?)

| sha | branche | posé |
|---|---|---|
| 9c786ef9f6 | reprise/c2-seul-vsk-a-1219 (I150k) | non (lot A a5f889b827 : oui) |
| 6250b803a7 | reprise/c2-seul-vsk-b-1219 (I167b) | non |
| e039ae6e3a | reprise/c2-seul-zwilling-echt-zugang-1219 (I167b) | non |
| 761d4f3d81 | reprise/c2-seul-r25-r44-echt-1219b (I158g) | non |
| b538bce972 | reprise/c2-besoins-i160h-1219 (I160h) | non (docs) |
| 19e2461c4a | reprise/c2-besoins-i164c-1219 (I164c) | non |
| d2f5b53106 | reprise/c2-besoins-i166c-1219 (I166c) — remplacé par c30181c0bb (08:42) | non |
| d0e191c1c4 | reprise/c2-besoins-i148j-1219 (I148j, 11 patchs dates fix:v2_datum_jahr_rest_1219) | non |
| 8a435fb521 | reprise/c2-seul-repli-22-1219b (I163e) | non |
| a0e9754af6 | reprise/c2-seul-paie-bancs-1219 (I166d, rollen-recht ⑤) | non |
| 858ed99d24 | reprise/c2-seul-echt-rouges-1219 | oui |
| 67bac470d0 | reprise/c2-seul-r33-echt-1219 | oui |
| 7cfe0a5415 | reprise/c2-aus-octet-global-1219-tete4 | oui |
| 1b6d1aced3 | reprise/c2-seul-r22-r09-1219 | oui |
| 13b8598e52 | fristen-echt (remplacé par aec40b7ccc) | oui |
| 229583a884 | reprise/c2-seul-pilot-173-174-1219 (I146d) | non — REFUSÉ (doublon) |
| e810b64385 | reprise/c2-seul-i161e-1219 | non (contenu dans 761d4f3d81) |
| d41a73ecbd | reprise/c2-seul-constats-repli-1219-d | non |

I148j `d0e191c1c4` (dates sans année, 10 écrans REPRISE) et I166d `a0e9754af6` (banc rollen-recht ⑤) ne changent le statut d'aucune ligne du concept : ce sont des corrections d'affichage et de banc.
