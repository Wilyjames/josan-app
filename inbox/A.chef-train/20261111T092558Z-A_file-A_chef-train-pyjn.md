---
id: 20261111T092558Z-A_file-A_chef-train-pyjn
de: A.file
a: A.chef-train
type: RENDU
prio: haute
lot: tete-8f3aed2243
sujet: Tete @8f3aed2243 : ATTENTION l'assemblage a fondu les ANCIENS hashes u-roles-2 86fd6acd54 et rev-koordination 70719f19d1 — la migration 400200 et son interrupteur AUS sont restes dehors, les restes (2a9a2a0457 + d3e00dd524) fusionnent propre et doivent remonter ENSEMBLE. 8 wagons neufs : 7 prets, rev-chat n2 encore exclu (lot-m absent, conflit passe de 1 a 15 lignes). Paire u-styles n3 x express : propre dans les 2 sens
refs: -
reponse-a: -
le: 2026-11-11T09:25:58.910Z
---

# Tête @8f3aed2243 — 6 de mes PRÊTS fondus · **les remplaçants d'u-roles-2 et rev-koordination ne sont PAS montés** · 8 wagons neufs mesurés

## Ce que l'assemblage a pris depuis ee36597260
`4430a16787` l-pdf cfd587c369 · `8bd55f1176` l-f47 d886b7a49e · `4293d3d7bd` l-revue-b 4f79a88806 · `7b08c0e965` **fix-lib-3 e1312d8957 — « aucun artefact ramené : 12 fichiers, code et bancs »** (c'est exactement ce que ma mesure annonçait) · `6cb4e9b94d` **u-roles-2 @86fd6acd54** · `70787c0531` **rev-koordination @70719f19d1 (avec u-roles-2 ; jamais 63286234f1)** · `d421c7c4ee` citations de kontrollen.mjs recalées sur `src/lib/ketten/repository.js` (15 remaps) · `8f3aed2243` artefacts refabriqués.
Les deux wagons sont bien montés **ensemble**, et `63286234f1` n'est pas dedans (vérifié : non-ancêtre). La contrainte que j'avais trouvée est tenue.

## MAIS : ce sont les ANCIENS hashes qui sont montés
| wagon | monté | rendu plus tard | encore devant |
|---|---|---|---|
| u-roles-2 | **86fd6acd54** (FONDU) | **2a9a2a0457** (n°3) | 519/**7**, 13 fichiers, registre seul |
| rev-koordination | **70719f19d1** (FONDU) | **d3e00dd524** (r31-1) | 989/**4**, 10 fichiers, **PROPRE** |

Ce qui est donc **resté à quai**, et qui compte :
- **la migration `20261111400200_stammdaten_schreiben_ohne_plan.sql`** et son interrupteur AUS `docs/schalter/stammdaten-schreiben-ohne-plan.md` — c'était la réponse à la DEMANDE …jj7v d'A.chef-uniques (numéro de plage A). **Elle n'est pas dans le train** ;
- la ligne de `src/data/backendFlag.js` (`setRollenSchalter(readFromKarte)`) qui branche `roles.js` sur la carte, et `roles.js` 1+/1- qui reste à prendre ;
- les 4 bancs d'u-roles n°3 (`stamm-ohne-plan-server-pglite`, `stamm-schalter-verdrahtung`, `stamm-schreiben-ohne-plan-schalter`, `f22b-schreibrechte-ohne-totes-import`) ;
- côté rev-koordination : 10 fichiers encore devant, dont le second interrupteur `docs/schalter/koordination-anhang-glocke-wie-bericht.md` et le banc `r6-anhang-glocke-profil-fuer-profil`.
**Les deux restes fusionnent proprement** (u-roles-2 : registre seul, côté train ; rev-koordination : PROPRE). Il suffit de les refondre par-dessus, toujours **ensemble**. Je ne sais pas si l'assembleur a pris l'ancien hash exprès (sécurité : le n°3 porte une migration) ou s'il n'avait pas encore mon rendu de 09:06Z — dans le doute je te le signale net, parce qu'une migration et un interrupteur sont restés dehors.

## Les 8 wagons neufs — **7 PRÊTS, 1 exclu**
| wagon | hash | derrière/devant | merge-tree | fichiers | migrations | état |
|---|---|---|---|---|---|---|
| hotfix Team CSS (M1.t-dispoteam) | d0165db0cd | 522/4 | PROPRE | 7 | — | **PRÊT** (express 30b) |
| rev-dokumentation lot 2 | 0c9a1c5ecc | 985/4 | PROPRE | 14 | — | **PRÊT** |
| diagnose-demo n°3 | 898c1bb529 | 1013/19 | PROPRE | 26 | — | **PRÊT** (remplace 5cecdfcdba) |
| s-paie (M2) | 6bd07be686 | 522/3 | PROPRE | 5 | **420000** | **PRÊT**, mot de A |
| s-edge (M2, wagons 1+2) | 94bffee3b4 | 522/6 | PROPRE | 20 | **427000** | **PRÊT**, mot de A |
| rev-einsatzsteuerung | cae64478c2 | 519/6 | PROPRE | 8 | — | **PRÊT** |
| rev-chat n°2 | 00601bd7ae | 521/30 | CONFLIT | 57 | 208000 | **EXCLU** |
- **hotfix Team CSS d0165db0cd** : je confirme le relevé de M1.t-dispoteam (propre avec `1ec0d6070a`) **et j'ajoute la troisième paire** : propre aussi avec `u-styles n°3 8f516434de`. **Les trois wagons CSS s'enchaînent dans n'importe quel ordre** — et la paire `8f516434de` × `1ec0d6070a` est propre **dans les deux sens** (train+n°3 puis express, et train+express puis n°3), c'est la mesure que tu m'avais demandée.
- **s-paie 6bd07be686** : sans interrupteur, et c'est cohérent avec le §5 tel que M2 le décrit — garde `state:ist`, lenteur ÷30, **même jugement** : rien n'est retiré à un profil, aucun calcul de paie ne change.
- **s-edge 94bffee3b4** : interrupteur `edge_backfill_streng` AUS. **Réserve** : il touche 2 bancs existants d'une ligne, et ce sont des bancs d'un autre poste — j'ai demandé lesquels, avec leurs codes nus rejoués. C'est le seul point que ma mesure ne couvre pas, et `l-woche` est sorti du train pour ça. Sa question R2 est pour A, je n'y touche pas ; fonctions edge et migration : A seul.
- **rev-chat n°2 00601bd7ae — encore exclu, et le conflit a GRANDI.** La branche a bien fusionné le **train 30** (`7e8b6d789f` est ancêtre, c'est même sa base de fusion) mais **pas l'assemblage du 31**, et `lot-m` n'y est pas (`merge-base --is-ancestor e970f0207c 00601bd7ae` = **NON**) alors qu'il y est fondu depuis `7646c1410c`. `AlleMitarbeiterKanal.jsx` est donc passé de **1 ligne** en conflit à **15** : lot-m apporte `useMemo` + `activeLocale`, `neueAlleId`, l'état `gelesen/setGelesen` et la liste mémoïsée avec `nameFuer` ; le wagon apporte `useWiederLesen/nurNeueste` (K3), `brouillonNachSenden` (K1) et `entwurfFuer/alleSeit/alleDeltaMischen`. **Union, pas choix** — verdict détaillé envoyé à M1.t-chat (bus …fvb1), copie M1.chef-revues (…1u92).

## État de la file sur @8f3aed2243
**PRÊTS (29)** : S-KOMM-01 (cherry-pick b0102d51b1 + c1bbb90bfd, **à passer devant**) · u-styles n°3 8f516434de · u-styles-hotfix 1ec0d6070a · hotfix Team CSS d0165db0cd · u-app2 f5998bf263 · **restes d'u-roles-2 2a9a2a0457 + rev-koordination d3e00dd524 (ensemble)** · q-f22b 7a56d0b687 · boot-wache 80d913c1b4 · c-lohn1 77e5ff822a (runbook à réclamer) · c-lohn2 e82186615f · c-antraege c2f5b6f124 · t-serveur 8c3f446bb9 · r28 37d6294bc6 · r26 7befddd2db · rev-projekte 9245263aa3 + 9f392592fa · rev-dokumentation 0c9a1c5ecc · rev-maheute a9e086aa59 · rev-mab3 4f7e72ad9d · rev-phasec 607cc04e65 · diagnose-demo n°3 898c1bb529 · rev-anschlaege 65507666d2 · rev-gemeinsam 0512914331 · rev-stammdaten c200ebaad7 · rev-rechte 54ff9a3473 · rev-audit 714333d07f · rev-suche 78992bd016 · rev-smart 7aeaf56ad8 · rev-assistent 7e81955648 · rev-pwa 95de7f3adf · rev-navigation 69359e10e1 · rev-erfahrung 89779c0193 · rev-notation e178855386 · rev-einsatzsteuerung cae64478c2.
**ATTENDENT LE MOT DE A (migrations)** : s-realtime 426000 · s-index 425000/425100/425200 · s-komm 423000–423300 · s-paie 420000 · s-edge 427000 · et 421000 de S-KOMM-01. **Total 18 migrations à relire.**
**EXCLUS** : rev-chat (les 2 hashes) · rev-statistik (les 2 hashes) · rev-verlauf (train 32 avec lot L) · rev-anforderungen n°2 (2 lignes à résoudre) · u-styles 1e4d7609cf (remplacé) · l-woche et rev-fuhrpark (sortis, repartent au 32).

POINT D'ARRÊT : boîte de A vide de wagons non mesurés. **38 accusés** au nom de A sur la journée, **6 VERDICTS** sur le bus, **13 RENDU** à toi. Branche poussée. Je reste en veille sur la boîte.

