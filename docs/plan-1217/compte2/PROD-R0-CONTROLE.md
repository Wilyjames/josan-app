# PROD-R0-CONTROLE (I165, compte 2, 19.12.2026) — ce que la prod 1ec2cda549 montre avec les 13 clés R0 V2 AN

## Verdict
**ALERTE PROD (plantage, sans Kopie ni fuite)** : avec R0+R1 (la prod depuis 06:32Z), l'écran **Ausführung** plante (erreur de
page, 0 nœud) quand l'état chargé est illisible, au lieu de dire « nicht gelesen ». Cause : `namenSicht.js` l.48 (`namenTafel`,
hors try), appelé à chaque rendu par `useLeser` dès que `fix:v2_namen_verdikt_1219` est AN. Auteur : REPRISE `f6f69172af` (C1).
Correctif : posé par C1 sur la tête d'essai (« HOTFIX I165 », `a103c886b1`, 08:43) — à poser en prod. Dans l'app, la Grenze de
FaulerBildschirm attrape (écran d'erreur), jamais la Kopie. Déclencheur : un état dont l'accès à `.sd` lève — non observé sur
données saines.

Avec la **carte R0 EXACTE** (sans R1) : **aucun** des 13 hôtes de l'app n'allume d'écran V2 → 0 Kopie, 0 plantage, 0 requête,
pour les 4 profils, 390/1280, 3 états du lecteur. Les 13 clés R0 n'ont pas d'écran propre : toutes les portes d'écran sont des
clés R1/R2/R3 (relevé ci-dessous).

## La liste des 13 clés (source, pas devinée)
`docs/plan-1217/PROD-SHA` ligne 5, sur `reprise/plan-1217` @ `5547d07d5a` :
« Clés R0 AN 06:25Z staging puis prod … : concept:v2_{dossier,gedaechtnis,l0,personal,propagation,resilienz,ressourcen,szenario,zeit,ziel,ausfuehrung}_1216,
concept:v2_{quellen,modell}_1218 ». Recoupée par `RALLUMAGE-V2-1219.md` (§ R0, 13 lignes) et `compte2/REPONSES.md` l.469.

## La carte jouée
`src/__tests__/c2-prod-r0-1219/karte-prod-r0-1219.json` : relevé prod 00:50Z (`einstellung/ist-prod-1219-0050.json`, 1734 clés)
− les 33 clés éteintes (`CLES-V2-ETEINTES-INCIDENT-1219.txt`) + `concept:v2_echte_daten_1217` et `fix:v2_namen_verdikt_1219`
(AN 05:59Z) + les 13 clés R0 = 1736 clés. Carte R0+R1 = la même + les 6 clés de `PROD-SHA` l.6 (06:32Z).

## Les portes d'écran (1ec2cda549) — aucune n'est une clé R0
| Hôte de l'app (fichier) | Point V2 | Clé qui l'allume |
|---|---|---|
| MeinZwillingD1.jsx | `ausfuehrungDazu` | concept:v2_ausfuehrung_1218 + concept:v2_dossier_1218 (R1) |
| Leitstand.jsx | `V2LageKopf`, `bedingungenLibellDazu` | concept:v2_ecran_lage_1217, concept:v2_bedingungen_libell_1218 |
| ReglerSeite.jsx | `V2Vergleich`, `V2Krise`, `V2Selbst`, `V2Steuerung`, `V2Szenarien` | ecran_vergleich_1217, ecran_krise_1217, ecran_selbst_1217 (R1), ecran_steuerung_1218, ecran_szenarien_1218 |
| TagesberichteTeam.jsx | `V2Modi` | concept:v2_ecran_modi_1218 |
| tagesbericht/index.js | `mitV2Mz` | concept:v2_ecran_mz_1217 |
| MaHeute.jsx | `v2TerrainHeld` | concept:v2_ecran_terrain_1217 |
| PlanspielTor.jsx | `V2StadtTor` | concept:v2_ecran_stadt_1217 |
| WochePruefen / TeamCockpit / KraftstoffZwilling | `libellDazu` | concept:v2_libellen_1218 |
| f5bAppHosts.js | `PlanZwilling` | ecran_wochenplan_1217, libellen_1218, ecran_terrain_1217 (non monté par le banc : AUS = l'élément d'hier) |
| signale1216/anbindung.js, lib/assistent/wissen/stellen.js | signaux, assistant | concept:v2_signale_1218, concept:v2_assistent_1218 |

Les moteurs R0 sont chargés par les écrans R1 (graphe d'imports statiques) : Ausführung → dossier, modell, personal,
propagation, ressourcen, szenario, ziel ; Selbstständigkeit → ausfuehrung, l0, modell, personal, propagation, quellen,
ressourcen, szenario, zeit, ziel ; Überwachung → l0, modell, personal, propagation, quellen, ressourcen, szenario, zeit, ziel.
`gedaechtnis` et `resilienz` ne sont chargés par aucun écran allumé.

## Banc
`src/__tests__/c2-prod-r0-1219/prod-r0-1219.test.js` — Chromium sans réseau (toute requête coupée et relevée), vrais composants
assemblés (rolldown). Porte A61 : `import * as` de FaulerBildschirm.jsx, rechte.js, fixProfileSicht1216.js ; `faul` = fonction
(relevé : 5, 27, 9 exports) ; sur la tête d'essai, la porte `kern/appTor.js` reçoit `faul`. Profils : chefin, disponent (drole
`teamleiter` — aucun drole « disponent » dans roles.js), einsatzleiter, mitarbeiter (maId e01). Largeurs 390 et 1280. États :
**echt** (`_echtWelt.js` + une absence « Krank » de MA-02 ; dossier avec montants ; surveillance lue), **leer** (rien lu),
**kaputt** (état dont la lecture lève ; RPC en échec sous la forme que le vrai client rend). 4 relevés : R0×hôtes, R0×écrans,
R0+R1×hôtes, R0+R1×écrans = 1 248 rendus. Contre-épreuve : la Lage complète nourrie de la copie est vue (≥ 2 marques).
Règles à chaque rendu : 0 `data-v2-kopie` ni marque de Kopie ; « nicht gelesen » pour leer/kaputt sur un écran monté ;
0 erreur de page ; 0 requête ; MA : aucun motif, aucune ville, aucune autre personne ; aucun montant hors profil Geld ;
« Std. » jamais « h » ; dates TT.MM.JJJJ. Les écarts doivent être EXACTEMENT les besoins C1 nommés (`BESOIN_C1`) ;
`PROD_R0_STRENG=1` (patchs appliqués, clés AN) → aucun.

| Code | Mode | UTC | Europe/Berlin |
|---|---|---|---|
| 1ec2cda549 (prod) | défaut | 7/7 | 7/7 |
| tête d'essai 7f29601cca (fusionnée) | défaut | 7/7 | 7/7 |
| tête d'essai 7f29601cca + patch 03 | STRENG | 7/7 | 7/7 |

Rejeu prod : `git worktree add <dir> 1ec2cda549`, copier `src/__tests__/c2-prod-r0-1219/`, puis
`TZ=UTC npx vitest run src/__tests__/c2-prod-r0-1219/prod-r0-1219.test.js --maxWorkers=1` (et TZ=Europe/Berlin).

## Défauts trouvés
| # | Écran (carte) | Défaut | Auteur (git blame) | Correctif |
|---|---|---|---|---|
| 01 | Ausführung (R0+R1), état kaputt | plantage : erreur de page « Woche unlesbar », 0 nœud | REPRISE `f6f69172af` (namenSicht.js l.48, HOTFIX N1) | C1 « HOTFIX I165 » `a103c886b1` (essai) — à poser en prod |
| 02 | Überwachung (R0+R1), état echt | dates sans année « Fr 18.12., 10:00 » | REPRISE `30d6eb36c3` (ueberwachung/modell.js zeitText, R8-2) | C1 RACCORD I163d `87669877e8`, `fix:v2_ueberwachung_datum_1219` (essai) — à poser en prod |
| 02b | Ausführung (R0+R1), état echt | dates sans année « 18.12. 09:05 » | REPRISE `3ed11ec067` (ausfuehrung/stand.js zeitBerlin) | C1 RACCORD I158c `ea2ea6ad5d`, `fix:ausfuehrung_anzeige_1219` (essai) — à poser en prod |
| 03 | Ausführung (essai seulement), MA, états leer et kaputt | « Keine Entscheidungen gespeichert » alors que rien n'est lu | REPRISE `df327dbc57` (dossier/speicher.js, A63) | `besoins/I165/03-ma-nicht-buero/` — sous `fix:ausfuehrung_anzeige_1219` |

Aucun défaut sur une ligne du compte 2 : aucune branche c2 ouverte. Aucun fichier de paie ouvert, lu ni importé.
Le banc connaît les deux têtes : sur 1ec2cda549 il attend 01, 02, 02b ; sur la tête d'essai (HOTFIX I165 présent) il attend
02, 02b (clés AUS) et 03. `PROD_R0_STRENG=1` allume les clés de correctif (`fix:ausfuehrung_anzeige_1219`,
`fix:v2_ueberwachung_datum_1219`, …) : 0 écart avec 03 appliqué.

## Observations (sans écart au banc)
- Ausführung en prod (1ec2cda549) : le client ne filtre pas les dossiers pour un compte MA ; seule la lecture serveur
  (`zwilling_entscheidungen_lesen`) décide. Les montants sont filtrés (« Betrag nicht freigegeben », hotfix7b point 3) et aucun
  nom de personne n'apparaît. La garde client arrive avec A63 (essai). L'hôte (MeinZwillingD1) est la vue de direction.
- Überwachung : le banc la monte pour les 4 profils ; dans l'app, le serveur ne répond qu'à la Geschäftsführung (42501).
- `lot-c-app-1111/f4-bearbeitet-gerade-fichen` est rouge sur la tête d'essai propre (App.jsx : 2
  `<BearbeitetGerade art="mitarbeiter">`), sans lien avec I165.

## Tableau clé | écran | profil | verdict
| Clé | Écran | Profil | Verdict |
|---|---|---|---|
| `concept:v2_dossier_1216` | R0 exact : 13 hôtes de l'app | chefin | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_dossier_1216` | R0 exact : 13 hôtes de l'app | disponent | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_dossier_1216` | R0 exact : 13 hôtes de l'app | einsatzleiter | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_dossier_1216` | R0 exact : 13 hôtes de l'app | mitarbeiter | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_dossier_1216` | R0+R1 : Ausführung (moteur `v2/dossier` chargé) | chefin | ROUGE (plantage, état kaputt ; corrigé essai a103c886b1) ; date « 18.12. » (état echt ; corrigé essai I158c) |
| `concept:v2_dossier_1216` | R0+R1 : Ausführung (moteur `v2/dossier` chargé) | disponent | ROUGE (plantage, état kaputt ; corrigé essai a103c886b1) ; date « 18.12. » (état echt ; corrigé essai I158c) |
| `concept:v2_dossier_1216` | R0+R1 : Ausführung (moteur `v2/dossier` chargé) | einsatzleiter | ROUGE (plantage, état kaputt ; corrigé essai a103c886b1) ; date « 18.12. » (état echt ; corrigé essai I158c) |
| `concept:v2_dossier_1216` | R0+R1 : Ausführung (moteur `v2/dossier` chargé) | mitarbeiter | ROUGE (plantage, état kaputt ; corrigé essai a103c886b1) ; date « 18.12. » (état echt ; corrigé essai I158c) ; MA voit les dossiers servis (aucun nom, montant filtré) — garde serveur à confirmer |
| `concept:v2_gedaechtnis_1216` | R0 exact : 13 hôtes de l'app | chefin | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_gedaechtnis_1216` | R0 exact : 13 hôtes de l'app | disponent | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_gedaechtnis_1216` | R0 exact : 13 hôtes de l'app | einsatzleiter | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_gedaechtnis_1216` | R0 exact : 13 hôtes de l'app | mitarbeiter | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_l0_1216` | R0 exact : 13 hôtes de l'app | chefin | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_l0_1216` | R0 exact : 13 hôtes de l'app | disponent | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_l0_1216` | R0 exact : 13 hôtes de l'app | einsatzleiter | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_l0_1216` | R0 exact : 13 hôtes de l'app | mitarbeiter | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_l0_1216` | R0+R1 : Selbstständigkeit (moteur `v2/l0` chargé) | chefin | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_l0_1216` | R0+R1 : Selbstständigkeit (moteur `v2/l0` chargé) | disponent | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_l0_1216` | R0+R1 : Selbstständigkeit (moteur `v2/l0` chargé) | einsatzleiter | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_l0_1216` | R0+R1 : Selbstständigkeit (moteur `v2/l0` chargé) | mitarbeiter | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_l0_1216` | R0+R1 : Überwachung (moteur `v2/l0` chargé) | chefin | date « Fr 18.12., 10:00 » (état echt ; corrigé essai I163d) ; leer/kaputt « nicht gelesen » OK ; 0 Kopie |
| `concept:v2_l0_1216` | R0+R1 : Überwachung (moteur `v2/l0` chargé) | disponent | date « Fr 18.12., 10:00 » (état echt ; corrigé essai I163d) ; leer/kaputt « nicht gelesen » OK ; 0 Kopie |
| `concept:v2_l0_1216` | R0+R1 : Überwachung (moteur `v2/l0` chargé) | einsatzleiter | date « Fr 18.12., 10:00 » (état echt ; corrigé essai I163d) ; leer/kaputt « nicht gelesen » OK ; 0 Kopie |
| `concept:v2_l0_1216` | R0+R1 : Überwachung (moteur `v2/l0` chargé) | mitarbeiter | date « Fr 18.12., 10:00 » (état echt ; corrigé essai I163d) ; leer/kaputt « nicht gelesen » OK ; 0 Kopie |
| `concept:v2_personal_1216` | R0 exact : 13 hôtes de l'app | chefin | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_personal_1216` | R0 exact : 13 hôtes de l'app | disponent | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_personal_1216` | R0 exact : 13 hôtes de l'app | einsatzleiter | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_personal_1216` | R0 exact : 13 hôtes de l'app | mitarbeiter | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_personal_1216` | R0+R1 : Ausführung (moteur `v2/personal` chargé) | chefin | ROUGE (plantage, état kaputt ; corrigé essai a103c886b1) ; date « 18.12. » (état echt ; corrigé essai I158c) |
| `concept:v2_personal_1216` | R0+R1 : Ausführung (moteur `v2/personal` chargé) | disponent | ROUGE (plantage, état kaputt ; corrigé essai a103c886b1) ; date « 18.12. » (état echt ; corrigé essai I158c) |
| `concept:v2_personal_1216` | R0+R1 : Ausführung (moteur `v2/personal` chargé) | einsatzleiter | ROUGE (plantage, état kaputt ; corrigé essai a103c886b1) ; date « 18.12. » (état echt ; corrigé essai I158c) |
| `concept:v2_personal_1216` | R0+R1 : Ausführung (moteur `v2/personal` chargé) | mitarbeiter | ROUGE (plantage, état kaputt ; corrigé essai a103c886b1) ; date « 18.12. » (état echt ; corrigé essai I158c) ; MA voit les dossiers servis (aucun nom, montant filtré) — garde serveur à confirmer |
| `concept:v2_personal_1216` | R0+R1 : Selbstständigkeit (moteur `v2/personal` chargé) | chefin | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_personal_1216` | R0+R1 : Selbstständigkeit (moteur `v2/personal` chargé) | disponent | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_personal_1216` | R0+R1 : Selbstständigkeit (moteur `v2/personal` chargé) | einsatzleiter | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_personal_1216` | R0+R1 : Selbstständigkeit (moteur `v2/personal` chargé) | mitarbeiter | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_personal_1216` | R0+R1 : Überwachung (moteur `v2/personal` chargé) | chefin | date « Fr 18.12., 10:00 » (état echt ; corrigé essai I163d) ; leer/kaputt « nicht gelesen » OK ; 0 Kopie |
| `concept:v2_personal_1216` | R0+R1 : Überwachung (moteur `v2/personal` chargé) | disponent | date « Fr 18.12., 10:00 » (état echt ; corrigé essai I163d) ; leer/kaputt « nicht gelesen » OK ; 0 Kopie |
| `concept:v2_personal_1216` | R0+R1 : Überwachung (moteur `v2/personal` chargé) | einsatzleiter | date « Fr 18.12., 10:00 » (état echt ; corrigé essai I163d) ; leer/kaputt « nicht gelesen » OK ; 0 Kopie |
| `concept:v2_personal_1216` | R0+R1 : Überwachung (moteur `v2/personal` chargé) | mitarbeiter | date « Fr 18.12., 10:00 » (état echt ; corrigé essai I163d) ; leer/kaputt « nicht gelesen » OK ; 0 Kopie |
| `concept:v2_propagation_1216` | R0 exact : 13 hôtes de l'app | chefin | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_propagation_1216` | R0 exact : 13 hôtes de l'app | disponent | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_propagation_1216` | R0 exact : 13 hôtes de l'app | einsatzleiter | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_propagation_1216` | R0 exact : 13 hôtes de l'app | mitarbeiter | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_propagation_1216` | R0+R1 : Ausführung (moteur `v2/propagation` chargé) | chefin | ROUGE (plantage, état kaputt ; corrigé essai a103c886b1) ; date « 18.12. » (état echt ; corrigé essai I158c) |
| `concept:v2_propagation_1216` | R0+R1 : Ausführung (moteur `v2/propagation` chargé) | disponent | ROUGE (plantage, état kaputt ; corrigé essai a103c886b1) ; date « 18.12. » (état echt ; corrigé essai I158c) |
| `concept:v2_propagation_1216` | R0+R1 : Ausführung (moteur `v2/propagation` chargé) | einsatzleiter | ROUGE (plantage, état kaputt ; corrigé essai a103c886b1) ; date « 18.12. » (état echt ; corrigé essai I158c) |
| `concept:v2_propagation_1216` | R0+R1 : Ausführung (moteur `v2/propagation` chargé) | mitarbeiter | ROUGE (plantage, état kaputt ; corrigé essai a103c886b1) ; date « 18.12. » (état echt ; corrigé essai I158c) ; MA voit les dossiers servis (aucun nom, montant filtré) — garde serveur à confirmer |
| `concept:v2_propagation_1216` | R0+R1 : Selbstständigkeit (moteur `v2/propagation` chargé) | chefin | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_propagation_1216` | R0+R1 : Selbstständigkeit (moteur `v2/propagation` chargé) | disponent | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_propagation_1216` | R0+R1 : Selbstständigkeit (moteur `v2/propagation` chargé) | einsatzleiter | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_propagation_1216` | R0+R1 : Selbstständigkeit (moteur `v2/propagation` chargé) | mitarbeiter | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_propagation_1216` | R0+R1 : Überwachung (moteur `v2/propagation` chargé) | chefin | date « Fr 18.12., 10:00 » (état echt ; corrigé essai I163d) ; leer/kaputt « nicht gelesen » OK ; 0 Kopie |
| `concept:v2_propagation_1216` | R0+R1 : Überwachung (moteur `v2/propagation` chargé) | disponent | date « Fr 18.12., 10:00 » (état echt ; corrigé essai I163d) ; leer/kaputt « nicht gelesen » OK ; 0 Kopie |
| `concept:v2_propagation_1216` | R0+R1 : Überwachung (moteur `v2/propagation` chargé) | einsatzleiter | date « Fr 18.12., 10:00 » (état echt ; corrigé essai I163d) ; leer/kaputt « nicht gelesen » OK ; 0 Kopie |
| `concept:v2_propagation_1216` | R0+R1 : Überwachung (moteur `v2/propagation` chargé) | mitarbeiter | date « Fr 18.12., 10:00 » (état echt ; corrigé essai I163d) ; leer/kaputt « nicht gelesen » OK ; 0 Kopie |
| `concept:v2_resilienz_1216` | R0 exact : 13 hôtes de l'app | chefin | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_resilienz_1216` | R0 exact : 13 hôtes de l'app | disponent | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_resilienz_1216` | R0 exact : 13 hôtes de l'app | einsatzleiter | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_resilienz_1216` | R0 exact : 13 hôtes de l'app | mitarbeiter | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_ressourcen_1216` | R0 exact : 13 hôtes de l'app | chefin | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_ressourcen_1216` | R0 exact : 13 hôtes de l'app | disponent | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_ressourcen_1216` | R0 exact : 13 hôtes de l'app | einsatzleiter | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_ressourcen_1216` | R0 exact : 13 hôtes de l'app | mitarbeiter | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_ressourcen_1216` | R0+R1 : Ausführung (moteur `v2/ressourcen` chargé) | chefin | ROUGE (plantage, état kaputt ; corrigé essai a103c886b1) ; date « 18.12. » (état echt ; corrigé essai I158c) |
| `concept:v2_ressourcen_1216` | R0+R1 : Ausführung (moteur `v2/ressourcen` chargé) | disponent | ROUGE (plantage, état kaputt ; corrigé essai a103c886b1) ; date « 18.12. » (état echt ; corrigé essai I158c) |
| `concept:v2_ressourcen_1216` | R0+R1 : Ausführung (moteur `v2/ressourcen` chargé) | einsatzleiter | ROUGE (plantage, état kaputt ; corrigé essai a103c886b1) ; date « 18.12. » (état echt ; corrigé essai I158c) |
| `concept:v2_ressourcen_1216` | R0+R1 : Ausführung (moteur `v2/ressourcen` chargé) | mitarbeiter | ROUGE (plantage, état kaputt ; corrigé essai a103c886b1) ; date « 18.12. » (état echt ; corrigé essai I158c) ; MA voit les dossiers servis (aucun nom, montant filtré) — garde serveur à confirmer |
| `concept:v2_ressourcen_1216` | R0+R1 : Selbstständigkeit (moteur `v2/ressourcen` chargé) | chefin | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_ressourcen_1216` | R0+R1 : Selbstständigkeit (moteur `v2/ressourcen` chargé) | disponent | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_ressourcen_1216` | R0+R1 : Selbstständigkeit (moteur `v2/ressourcen` chargé) | einsatzleiter | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_ressourcen_1216` | R0+R1 : Selbstständigkeit (moteur `v2/ressourcen` chargé) | mitarbeiter | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_ressourcen_1216` | R0+R1 : Überwachung (moteur `v2/ressourcen` chargé) | chefin | date « Fr 18.12., 10:00 » (état echt ; corrigé essai I163d) ; leer/kaputt « nicht gelesen » OK ; 0 Kopie |
| `concept:v2_ressourcen_1216` | R0+R1 : Überwachung (moteur `v2/ressourcen` chargé) | disponent | date « Fr 18.12., 10:00 » (état echt ; corrigé essai I163d) ; leer/kaputt « nicht gelesen » OK ; 0 Kopie |
| `concept:v2_ressourcen_1216` | R0+R1 : Überwachung (moteur `v2/ressourcen` chargé) | einsatzleiter | date « Fr 18.12., 10:00 » (état echt ; corrigé essai I163d) ; leer/kaputt « nicht gelesen » OK ; 0 Kopie |
| `concept:v2_ressourcen_1216` | R0+R1 : Überwachung (moteur `v2/ressourcen` chargé) | mitarbeiter | date « Fr 18.12., 10:00 » (état echt ; corrigé essai I163d) ; leer/kaputt « nicht gelesen » OK ; 0 Kopie |
| `concept:v2_szenario_1216` | R0 exact : 13 hôtes de l'app | chefin | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_szenario_1216` | R0 exact : 13 hôtes de l'app | disponent | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_szenario_1216` | R0 exact : 13 hôtes de l'app | einsatzleiter | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_szenario_1216` | R0 exact : 13 hôtes de l'app | mitarbeiter | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_szenario_1216` | R0+R1 : Ausführung (moteur `v2/szenario` chargé) | chefin | ROUGE (plantage, état kaputt ; corrigé essai a103c886b1) ; date « 18.12. » (état echt ; corrigé essai I158c) |
| `concept:v2_szenario_1216` | R0+R1 : Ausführung (moteur `v2/szenario` chargé) | disponent | ROUGE (plantage, état kaputt ; corrigé essai a103c886b1) ; date « 18.12. » (état echt ; corrigé essai I158c) |
| `concept:v2_szenario_1216` | R0+R1 : Ausführung (moteur `v2/szenario` chargé) | einsatzleiter | ROUGE (plantage, état kaputt ; corrigé essai a103c886b1) ; date « 18.12. » (état echt ; corrigé essai I158c) |
| `concept:v2_szenario_1216` | R0+R1 : Ausführung (moteur `v2/szenario` chargé) | mitarbeiter | ROUGE (plantage, état kaputt ; corrigé essai a103c886b1) ; date « 18.12. » (état echt ; corrigé essai I158c) ; MA voit les dossiers servis (aucun nom, montant filtré) — garde serveur à confirmer |
| `concept:v2_szenario_1216` | R0+R1 : Selbstständigkeit (moteur `v2/szenario` chargé) | chefin | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_szenario_1216` | R0+R1 : Selbstständigkeit (moteur `v2/szenario` chargé) | disponent | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_szenario_1216` | R0+R1 : Selbstständigkeit (moteur `v2/szenario` chargé) | einsatzleiter | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_szenario_1216` | R0+R1 : Selbstständigkeit (moteur `v2/szenario` chargé) | mitarbeiter | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_szenario_1216` | R0+R1 : Überwachung (moteur `v2/szenario` chargé) | chefin | date « Fr 18.12., 10:00 » (état echt ; corrigé essai I163d) ; leer/kaputt « nicht gelesen » OK ; 0 Kopie |
| `concept:v2_szenario_1216` | R0+R1 : Überwachung (moteur `v2/szenario` chargé) | disponent | date « Fr 18.12., 10:00 » (état echt ; corrigé essai I163d) ; leer/kaputt « nicht gelesen » OK ; 0 Kopie |
| `concept:v2_szenario_1216` | R0+R1 : Überwachung (moteur `v2/szenario` chargé) | einsatzleiter | date « Fr 18.12., 10:00 » (état echt ; corrigé essai I163d) ; leer/kaputt « nicht gelesen » OK ; 0 Kopie |
| `concept:v2_szenario_1216` | R0+R1 : Überwachung (moteur `v2/szenario` chargé) | mitarbeiter | date « Fr 18.12., 10:00 » (état echt ; corrigé essai I163d) ; leer/kaputt « nicht gelesen » OK ; 0 Kopie |
| `concept:v2_zeit_1216` | R0 exact : 13 hôtes de l'app | chefin | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_zeit_1216` | R0 exact : 13 hôtes de l'app | disponent | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_zeit_1216` | R0 exact : 13 hôtes de l'app | einsatzleiter | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_zeit_1216` | R0 exact : 13 hôtes de l'app | mitarbeiter | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_zeit_1216` | R0+R1 : Selbstständigkeit (moteur `v2/zeit` chargé) | chefin | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_zeit_1216` | R0+R1 : Selbstständigkeit (moteur `v2/zeit` chargé) | disponent | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_zeit_1216` | R0+R1 : Selbstständigkeit (moteur `v2/zeit` chargé) | einsatzleiter | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_zeit_1216` | R0+R1 : Selbstständigkeit (moteur `v2/zeit` chargé) | mitarbeiter | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_zeit_1216` | R0+R1 : Überwachung (moteur `v2/zeit` chargé) | chefin | date « Fr 18.12., 10:00 » (état echt ; corrigé essai I163d) ; leer/kaputt « nicht gelesen » OK ; 0 Kopie |
| `concept:v2_zeit_1216` | R0+R1 : Überwachung (moteur `v2/zeit` chargé) | disponent | date « Fr 18.12., 10:00 » (état echt ; corrigé essai I163d) ; leer/kaputt « nicht gelesen » OK ; 0 Kopie |
| `concept:v2_zeit_1216` | R0+R1 : Überwachung (moteur `v2/zeit` chargé) | einsatzleiter | date « Fr 18.12., 10:00 » (état echt ; corrigé essai I163d) ; leer/kaputt « nicht gelesen » OK ; 0 Kopie |
| `concept:v2_zeit_1216` | R0+R1 : Überwachung (moteur `v2/zeit` chargé) | mitarbeiter | date « Fr 18.12., 10:00 » (état echt ; corrigé essai I163d) ; leer/kaputt « nicht gelesen » OK ; 0 Kopie |
| `concept:v2_ziel_1216` | R0 exact : 13 hôtes de l'app | chefin | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_ziel_1216` | R0 exact : 13 hôtes de l'app | disponent | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_ziel_1216` | R0 exact : 13 hôtes de l'app | einsatzleiter | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_ziel_1216` | R0 exact : 13 hôtes de l'app | mitarbeiter | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_ziel_1216` | R0+R1 : Ausführung (moteur `v2/ziel` chargé) | chefin | ROUGE (plantage, état kaputt ; corrigé essai a103c886b1) ; date « 18.12. » (état echt ; corrigé essai I158c) |
| `concept:v2_ziel_1216` | R0+R1 : Ausführung (moteur `v2/ziel` chargé) | disponent | ROUGE (plantage, état kaputt ; corrigé essai a103c886b1) ; date « 18.12. » (état echt ; corrigé essai I158c) |
| `concept:v2_ziel_1216` | R0+R1 : Ausführung (moteur `v2/ziel` chargé) | einsatzleiter | ROUGE (plantage, état kaputt ; corrigé essai a103c886b1) ; date « 18.12. » (état echt ; corrigé essai I158c) |
| `concept:v2_ziel_1216` | R0+R1 : Ausführung (moteur `v2/ziel` chargé) | mitarbeiter | ROUGE (plantage, état kaputt ; corrigé essai a103c886b1) ; date « 18.12. » (état echt ; corrigé essai I158c) ; MA voit les dossiers servis (aucun nom, montant filtré) — garde serveur à confirmer |
| `concept:v2_ziel_1216` | R0+R1 : Selbstständigkeit (moteur `v2/ziel` chargé) | chefin | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_ziel_1216` | R0+R1 : Selbstständigkeit (moteur `v2/ziel` chargé) | disponent | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_ziel_1216` | R0+R1 : Selbstständigkeit (moteur `v2/ziel` chargé) | einsatzleiter | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_ziel_1216` | R0+R1 : Selbstständigkeit (moteur `v2/ziel` chargé) | mitarbeiter | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_ziel_1216` | R0+R1 : Überwachung (moteur `v2/ziel` chargé) | chefin | date « Fr 18.12., 10:00 » (état echt ; corrigé essai I163d) ; leer/kaputt « nicht gelesen » OK ; 0 Kopie |
| `concept:v2_ziel_1216` | R0+R1 : Überwachung (moteur `v2/ziel` chargé) | disponent | date « Fr 18.12., 10:00 » (état echt ; corrigé essai I163d) ; leer/kaputt « nicht gelesen » OK ; 0 Kopie |
| `concept:v2_ziel_1216` | R0+R1 : Überwachung (moteur `v2/ziel` chargé) | einsatzleiter | date « Fr 18.12., 10:00 » (état echt ; corrigé essai I163d) ; leer/kaputt « nicht gelesen » OK ; 0 Kopie |
| `concept:v2_ziel_1216` | R0+R1 : Überwachung (moteur `v2/ziel` chargé) | mitarbeiter | date « Fr 18.12., 10:00 » (état echt ; corrigé essai I163d) ; leer/kaputt « nicht gelesen » OK ; 0 Kopie |
| `concept:v2_ausfuehrung_1216` | R0 exact : 13 hôtes de l'app | chefin | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_ausfuehrung_1216` | R0 exact : 13 hôtes de l'app | disponent | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_ausfuehrung_1216` | R0 exact : 13 hôtes de l'app | einsatzleiter | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_ausfuehrung_1216` | R0 exact : 13 hôtes de l'app | mitarbeiter | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_ausfuehrung_1216` | R0+R1 : Selbstständigkeit (moteur `v2/ausfuehrung` chargé) | chefin | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_ausfuehrung_1216` | R0+R1 : Selbstständigkeit (moteur `v2/ausfuehrung` chargé) | disponent | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_ausfuehrung_1216` | R0+R1 : Selbstständigkeit (moteur `v2/ausfuehrung` chargé) | einsatzleiter | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_ausfuehrung_1216` | R0+R1 : Selbstständigkeit (moteur `v2/ausfuehrung` chargé) | mitarbeiter | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_quellen_1218` | R0 exact : 13 hôtes de l'app | chefin | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_quellen_1218` | R0 exact : 13 hôtes de l'app | disponent | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_quellen_1218` | R0 exact : 13 hôtes de l'app | einsatzleiter | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_quellen_1218` | R0 exact : 13 hôtes de l'app | mitarbeiter | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_quellen_1218` | R0+R1 : Selbstständigkeit (moteur `v2/quellen` chargé) | chefin | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_quellen_1218` | R0+R1 : Selbstständigkeit (moteur `v2/quellen` chargé) | disponent | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_quellen_1218` | R0+R1 : Selbstständigkeit (moteur `v2/quellen` chargé) | einsatzleiter | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_quellen_1218` | R0+R1 : Selbstständigkeit (moteur `v2/quellen` chargé) | mitarbeiter | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_quellen_1218` | R0+R1 : Überwachung (moteur `v2/quellen` chargé) | chefin | date « Fr 18.12., 10:00 » (état echt ; corrigé essai I163d) ; leer/kaputt « nicht gelesen » OK ; 0 Kopie |
| `concept:v2_quellen_1218` | R0+R1 : Überwachung (moteur `v2/quellen` chargé) | disponent | date « Fr 18.12., 10:00 » (état echt ; corrigé essai I163d) ; leer/kaputt « nicht gelesen » OK ; 0 Kopie |
| `concept:v2_quellen_1218` | R0+R1 : Überwachung (moteur `v2/quellen` chargé) | einsatzleiter | date « Fr 18.12., 10:00 » (état echt ; corrigé essai I163d) ; leer/kaputt « nicht gelesen » OK ; 0 Kopie |
| `concept:v2_quellen_1218` | R0+R1 : Überwachung (moteur `v2/quellen` chargé) | mitarbeiter | date « Fr 18.12., 10:00 » (état echt ; corrigé essai I163d) ; leer/kaputt « nicht gelesen » OK ; 0 Kopie |
| `concept:v2_modell_1218` | R0 exact : 13 hôtes de l'app | chefin | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_modell_1218` | R0 exact : 13 hôtes de l'app | disponent | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_modell_1218` | R0 exact : 13 hôtes de l'app | einsatzleiter | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_modell_1218` | R0 exact : 13 hôtes de l'app | mitarbeiter | VERT — aucun écran allumé (rien, ou l'élément d'hier à l'octet), 0 Kopie, 0 erreur, 0 requête |
| `concept:v2_modell_1218` | R0+R1 : Ausführung (moteur `v2/modell` chargé) | chefin | ROUGE (plantage, état kaputt ; corrigé essai a103c886b1) ; date « 18.12. » (état echt ; corrigé essai I158c) |
| `concept:v2_modell_1218` | R0+R1 : Ausführung (moteur `v2/modell` chargé) | disponent | ROUGE (plantage, état kaputt ; corrigé essai a103c886b1) ; date « 18.12. » (état echt ; corrigé essai I158c) |
| `concept:v2_modell_1218` | R0+R1 : Ausführung (moteur `v2/modell` chargé) | einsatzleiter | ROUGE (plantage, état kaputt ; corrigé essai a103c886b1) ; date « 18.12. » (état echt ; corrigé essai I158c) |
| `concept:v2_modell_1218` | R0+R1 : Ausführung (moteur `v2/modell` chargé) | mitarbeiter | ROUGE (plantage, état kaputt ; corrigé essai a103c886b1) ; date « 18.12. » (état echt ; corrigé essai I158c) ; MA voit les dossiers servis (aucun nom, montant filtré) — garde serveur à confirmer |
| `concept:v2_modell_1218` | R0+R1 : Selbstständigkeit (moteur `v2/modell` chargé) | chefin | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_modell_1218` | R0+R1 : Selbstständigkeit (moteur `v2/modell` chargé) | disponent | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_modell_1218` | R0+R1 : Selbstständigkeit (moteur `v2/modell` chargé) | einsatzleiter | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_modell_1218` | R0+R1 : Selbstständigkeit (moteur `v2/modell` chargé) | mitarbeiter | VERT — 0 Kopie, « nicht gelesen » (leer/kaputt), 0 erreur |
| `concept:v2_modell_1218` | R0+R1 : Überwachung (moteur `v2/modell` chargé) | chefin | date « Fr 18.12., 10:00 » (état echt ; corrigé essai I163d) ; leer/kaputt « nicht gelesen » OK ; 0 Kopie |
| `concept:v2_modell_1218` | R0+R1 : Überwachung (moteur `v2/modell` chargé) | disponent | date « Fr 18.12., 10:00 » (état echt ; corrigé essai I163d) ; leer/kaputt « nicht gelesen » OK ; 0 Kopie |
| `concept:v2_modell_1218` | R0+R1 : Überwachung (moteur `v2/modell` chargé) | einsatzleiter | date « Fr 18.12., 10:00 » (état echt ; corrigé essai I163d) ; leer/kaputt « nicht gelesen » OK ; 0 Kopie |
| `concept:v2_modell_1218` | R0+R1 : Überwachung (moteur `v2/modell` chargé) | mitarbeiter | date « Fr 18.12., 10:00 » (état echt ; corrigé essai I163d) ; leer/kaputt « nicht gelesen » OK ; 0 Kopie |

## Rejeu sur la prod actuelle 5ad3b1a410 (COORD2 08:49Z)
La prod n'est plus 1ec2cda549 mais `5ad3b1a410` (contient le HOTFIX I165 `a103c886b1` ; ni I158c ni I163d). Même banc, mêmes
cartes, UTC et Europe/Berlin : **7/7**, grep `failed|skipped` vide.
- **01 VERT** : Ausführung, état kaputt → « Entscheidungen nicht gelesen », 0 erreur de page, 0 plantage, 0 requête (4 relevés).
- **Seuls rouges : 02 et 02b** (dates sans année, état echt, 4 profils × 390/1280) : Überwachung (cartes R0 et R0+R1) et
  Ausführung (R0+R1) — correctifs I163d et I158c, sous leurs clés, pas encore en prod.
- 0 Kopie, 0 fuite, MA conforme sur les 1 248 rendus.
- Paie : le banc ne lit directement aucun fichier de paie (il lit karte-prod-r0-1219.json, namenSicht.js, existsSync d'un
  fichier v2). Sous `paie-garde.wache.mjs` (c-paie-scripts-1219 @ 6389f71fe3), il s'arrête à l'import TRANSITIF
  `styles.js → styles/refonte/lohn.js` (CSS) : « [wache] 324 lectures, 0 paie », aucune lecture faite. Cette exécution
  transitive est TOLÉRÉE (décision C1 08:00Z, voie a) ; le verdict ci-dessus vient du rejeu sans surveillant.
- CSS : 0 ligne `*.css` / `stil.js` sur la branche.

## Prod 21309d3a82 (I150p, COORD2 09:09Z) — HOTFIX PLANSPIEL + 4 clés planspiel AN
Relevé : Sat Dec 19 09:26:52 UTC 2026 (date -u). PROD-SHA : `21309d3a82` (09:10Z, index-DjCNgtly.js) = 43a3f1851e + HOTFIX PLANSPIEL ; clés AN : `fix:planspiel_null_1218`, `fix:planspiel_laufend_null_1219`, `fix:planspiel_probe_fest_1219`, `fix:planspiel_keine_fakezahlen_1219`.
Contenu vérifié par `git merge-base --is-ancestor` : HOTFIX I165 `a103c886b1`, lots B/C/D faux verts (`55817bfd2a`, `42dc6dfa54`, `f49eb18f42`) et hotfix UUID `cea3d43f3d` sont DANS la prod ; RACCORD I163d `87669877e8` et I158c `ea2ea6ad5d` n'y sont PAS.

**Tout tourne sous le surveillant** `node --import scripts/paie-garde.wache.mjs` (copie de `reprise/c-paie-scripts-1219` @ `6389f71fe3`, posée hors dépôt), worktree jetable de 21309d3a82 + ce dossier de bancs, `--maxWorkers=1`.

| Banc | UTC | Europe/Berlin | wache |
|---|---|---|---|
| prod-r0-1219 (carte R0 + R0+R1, 1 248 rendus) | 7/7 | 7/7 | « 340 lectures, 0 paie » |
| planspiel-cles-ma-1219 (neuf, I150p) | 7/7 | 7/7 | « 365 lectures, 0 paie » |

- **Carte R0+R1 : même verdict que sur 5ad3b1a410.** 01 VERT (Ausführung kaputt → « Entscheidungen nicht gelesen », 0 plantage). Seuls écarts : **02 et 02b** (dates sans année, Überwachung et Ausführung, état echt), exactement le `BESOIN_C1` du banc. Correctifs I163d et I158c, sous leurs clés, toujours hors prod. 0 Kopie, 0 requête, 0 erreur de page ; MA : aucun motif, aucune ville, aucune autre personne ; aucun montant hors profil Geld.
- **Pour passer sous wache**, le banc prod-r0 importe maintenant en premier `_ohnePaie.js` (copie exacte de I150k `6868796b28` : les 37 modules de paie du graphe deviennent des attrappes qui ne sont jamais ouvertes) et `_ohneLohnCss.js` (`styles/refonte/lohn.js`, la CSS de l'écran de paie, devient un module de chaînes vides). Sans ces deux lignes, le surveillant arrête l'import (`styles.js → refonte/lohn.js`, puis `lohnKontoProfile.js`) : « 0 test, 0 paie ». Rien d'autre n'est changé dans le banc ni dans la carte.
- **Les 4 clés planspiel.** Statique : elles ne sont lues que dans `planspiel1215/**` (`fixPlanspielNull1218.js`, `fixPlanspielLaufendNull1219.js`, `einstellen/festZeilen1219.js`, `host/appDaten.jsx`, `leser.js`, `schalter.js`, `planspiel.gen.js`), c'est-à-dire derrière la porte `PlanspielTor` : `buero = PLANSPIEL_PROFILE.includes(drole)`, sinon `<Inner/>` seul. `PLANSPIEL_PROFILE` ne contient pas « mitarbeiter ». Banc neuf `planspiel-cles-ma-1219` (vrai `mitPlanspiel`) :
  - Mitarbeiter et compte sans profil, clés AN comme AUS : seulement Mein Zwilling, aucun onglet ni scène Planspiel, aucun « Planspiel » dans le rendu ;
  - contre-épreuve chefin : l'onglet Planspiel est bien là.
  Ces clés ne peuvent donc montrer au MA ni montant de paie, ni motif d'absence, ni ville, ni Planspiel. Pour le bureau, leurs effets (« nicht gelesen » au lieu de 0, pas de chiffres inventés) sont couverts par les bancs de C1 ci-dessous.
- **NON PROUVÉ sous wache (bancs de C1, non modifiés)** : `fix-planspiel-null-1218`, `fix-planspiel-laufend-null-1219` et `probe-fest-1219` s'arrêtent à l'import transitif de `lohnKontoProfile.js` ; `fakezahlen-1219-browser` s'arrête à `lohnEntscheide1111.js` (UTC ; le rejeu Berlin a dépassé 10 min et a été arrêté). Aucun n'a été relancé hors surveillant. Pour les prouver : même voie (`_ohnePaie.js` importé en premier), à faire par leur auteur (C1 / QUELLEN / ROUGES).
