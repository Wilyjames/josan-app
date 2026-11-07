# PREUVE-t25-T1 — refusion train 25 (B.t25), 11 branches, base 8b38f205d

Relecteur adverse C.rel-t25, 07.11.2026. RENDU relu : 20261107T073000Z-B_t25-C-scbc. css-mobile-t25 hors lot (C.rel-css).

## VERDICT : 11 × ACCEPTÉ — aucun bloquant, aucun majeur imputable à la refusion.

| branche | tête | patch-id (annoncé = mesuré) | verdict |
|---|---|---|---|
| notif-bout-en-bout-t25 | dcac1aa1f | 2188804b54b6 | ACCEPTÉ |
| notif-a12-t25 | 8ed0a319e | 79dfed654d13 | ACCEPTÉ |
| notif-a3-t25 | 779c48b1a | 600c791fcfe4 | ACCEPTÉ |
| lohn-droits-t25 | 124b3a8df | d27e7a3c15d0 | ACCEPTÉ |
| sante-prod-t25 | 0d492807e | 9eb3bcdaf645 | ACCEPTÉ |
| portee-troncature-t25 | 0146aefee | 3e88b0c1ad43 | ACCEPTÉ |
| ma-erreichbarkeit-t25 | b3e1f057b | 4fa344ca93a8 | ACCEPTÉ |
| hotfix-schicht-mi5-t25 | 07b308b88 | 48aea16202ea | ACCEPTÉ |
| serene-h3-t6b-t25 | 34e24b669 | 68dc80d346e5 | ACCEPTÉ |
| admin-a3-t25 | 42fd2922e | 3dee0d46c97c | ACCEPTÉ |
| lohn-buero-t25 | fff3a23ee | 195edb4474e5 | ACCEPTÉ |

## (1) Branches « propres » — diff à trois voies par fichier (sondes/cmp.sh)
Pour chaque fichier touché par la tête acceptée (contre sa merge-base avec 8b38f205d) : t25 == tête, ou fusion 3 voies (base, mb, tête) == t25.
notif-bout-en-bout (5dd1562cf+e8f6fae92+41ac12d55), notif-a3, lohn-droits, sante-prod, portee, admin-a3 : 0 écart ; seuls ajouts hors tête = echtzeitKarte.js (généré). Unions automatiques (sw.js, logic.js, repository.js, planSenden.js, notify/index.ts, zurueck-auf-27-10) = résultat de git merge-file à l'octet près.

## (2) Unions — rien perdu (sondes/lost.sh : lignes ajoutées par la tête OU par la base absentes de t25)
- A12 schichtGruppe.js = 7f4bc8eb6 (sur-ensemble de fb2d60a7 des trois têtes notif) : 0 perte.
- mae planSenden.js, App.jsx, audit-schirm-rendu : 0 perte des deux côtés. hooks.js : la voie `wocheBefehl` de la base est remplacée par wocheNachZellenBestaetigen (qui appelle wocheBestaetigen/RPC, befehle.js:428) — c'est déjà le texte de la tête mi-5 acceptée 3f0a1c56b (écart t25 = 2 commentaires).
- mi5 : les 25 « base gardée » viennent de la fusion droits-fuites ce17d6730 dans 3f0a1c56b, déjà dans la base (plus récente) ; apport propre mi-5 (460286e99, fe2e3affe, c528bf9d7) identique (mi5-maid.test, backup.js) ; zelleBestaetigbar reçoit `gesendet` par cellule (résolution B.t25, cohérente avec mi-5).
- serene global.js / durchfuehrung / zeitbefund : 0 perte ; sim5-t6u : épingle de la base gardée (2480), verte.
- lohn-buero App.jsx (paie) : 2 lignes = exactement le diff de 9fc7764da (import vertragWechsel l.608, setMa l.14126) ; isoDay importé (l.38).
- PushEinladung.jsx = base (230a0fd51), conforme au RENDU.

## Mutants (arbre fusionné f062b1588 = base + 11 branches, echtzeitKarte régénérée) : 10/10 tués
M1 zelleBestaetigbar sans gesendet cellule TUÉ (6) · M2 zelleSichtbar `return false` (822355e74 perdu) TUÉ (13) · M3 nurLesenIds ignoré TUÉ (4) · M4 hooks `wer`→`name` TUÉ (1) · M5 A12 protokoll 2 retiré TUÉ (2) · M6 K01 doppel* restent TUÉ · M7 K15 verbrauch reste TUÉ · M8 lohn-buero vertragWechsel perdu : survit aux 2 bancs unitaires, TUÉ par les bancs du lot 9fc7764da (1/165) · M9 glockeFuerMaGesendet retiré TUÉ · M10 droits-fuites 8 → 7 TUÉ.

## (3) Rouges de la base — mesurés sur 8b38f205d nu
rollen-inventar-wache, wache1-jede-tabelle, gs0-d2 ④ (287), leser-anker-uebertragen ⑦ : ROUGES (4 failed / 59). Sur l'arbre fusionné : mêmes sorties (md5 identique pour wache1 ; même liste de 4 sites pour rollen-inventar). lot-d4-kosten seul : 1/1 vert.
Note : k3/deploy-t24d a avancé à 922923864 (gs0-d2 287→294) ; merge-tree des 11 contre 922923864 : propre.

## Bancs (arbre fusionné) : 112 fichiers touchés → 1417/1418 ; seul rouge = audit-schirm-rendu ⑨ (voir m1).
## (4) ESLint 183 fichiers touchés : 24 erreurs, 24/24 lignes présentes dans la tête acceptée (077e2e1c5 ×15, 472d66bba ×8, cf8270e47 ×1) ; 0 de résolution.
## (5) Droits : droits-fuites + w4-reihenfolge + audit-droits + glocke-droits + kv-droits + rechte = 488/489 (c13, c15 verts dans le lot) ; seul rouge rollen-inventar-wache (base).
## (6) Migrations : 14 nouvelles, aucun numéro en double dans l'arbre, aucune collision avec 8d8f37c29 (20261107138000) ; droits_fuites : 8 (120000…120520) toutes avant 120600.
## Portes : refus-motif-leer 0 (0/7869) ; liens --plan --controle 1 = table périmée portesCiteesInconnues 731730/709389 (chiffres du RENDU ; base seule 0) → à régénérer à la pose ; build prod 0. Invariants 11/11 : App.jsx 22520, roles.js 1901, styles.js 21440.
## merge-tree : 11 × prod hotfix-accueil propre ; 11 × 922923864 propre ; × css-mobile-t25, e4391dc8c, 82484c68e propre ; **8d8f37c29 × mi5-t25 : planSenden.js, 5 blocs** (voir i1).

## Constats
- m1 (Mineur) audit-schirm-rendu.test.js ⑨ : rouge NON annoncé sur notif-bout-en-bout-t25, notif-a12-t25 et l'arbre fusionné — écran `notifications/PushErreichbarkeit` qui ne peint rien, absent de la liste (67 → 68). Déjà rouge à l'identique sur la tête acceptée 7f4bc8eb6 : hérité, pas de la refusion. À fermer à la pose (nommer l'écran et sa raison dans ⑨).
- m2 (Mineur, pose) : 20261106150500 / 150700 (mae) sont antérieures aux 20261107* de la base et à 150600 en prod : pose hors ordre (application nommée / --include-all) — propriété du lot accepté.
- i1 (pour C/A) : hotfix Plan senden r2 8d8f37c29 × mi5-t25 : 5 blocs de conflit dans planSenden.js (zellUrteil/copie contre zelleSichtbar/zelleBestaetigbar par cellule). Le second posé devra porter le juge par cellule (waZelleGesendet, maId) de mi-5 dans zellUrteil.
