# RAPPORT M2.v04 — preuves des parcours 016–020 (postes n°33–42)

Arbre fondu jugé : candidate du train 30, `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09.
Branche : `m2/v04-1111` (partie de 2a8b95bc09). Joué le 11.11.2026, 03:50Z–04:00Z.

## POINT D'ARRÊT
**Passage train 30 fini, attend le train suivant.** Les 5 parcours sont jugés sur 2a8b95bc09. Rien de routé (aucune faute ROUVERTE). Au prochain INFO « TRAIN n en prod @<tête> » : `git merge <tête>` (jamais rebase), puis rejouer les 30 « PAS DANS CE TRAIN » dont la branche porteuse est fondue (liste « À rejouer » en bas de chaque `docs/PREUVES-1111/NNN.md`), et la sonde navigateur du parcours 020 en local quand F4/F8/F10–F14 seront fondues.

## Fait
- Lu : consigne, PROTOCOLE §3/§5/§6/§7, AGENTS §3/§4, les 5 rapports de parcours, relevés groupe-2 à groupe-5, train-30.md, DECISIONS n° 10 et n° 31.
- Liste de toutes les fautes des 5 parcours (33) et de leur correctif (hash, branche, `git merge-base --is-ancestor`).
- 22 bancs `.rouge` des parcours repris TELS QUELS dans `src/__tests__/preuves-1111/` (3 autres sont déjà dans l'arbre fondu sous un nom sans « .rouge »). Seul changement : le chemin de la scène navigateur du 017 (copiée dans `p017-browser/`).
- Chaque banc joué SEUL sur l'arbre fondu, puis dans un worktree détaché à la tête de la branche porteuse.
- Tableaux : `docs/PREUVES-1111/016.md` … `020.md`.

## Ce que le train 30 porte vraiment de ces 5 parcours
Trois correctifs sur 31 : P016-F4 (entière, **PROUVÉE**), la part koordination de P016-F2 et la part lib de P019-F6 (prouvées, mais la ligne d'App.jsx qui les branche est sur le Lot C : à l'écran la faute reste). Les 28 autres correctifs sont sur des branches pas fondues, ou fondues à une tête plus ancienne que le correctif (rev-dateien, rev-verlauf, corr-lib-sous-dossiers).
**Le BLOQUANT P020-F4 (= P010-1, PWA déconnectée hors ligne) n'est PAS dans le train 30** : banc rouge sur l'arbre fondu, vert sur a/rev-lib-1111.

## Compte par parcours
| parcours | fautes | dites corrigées | PROUVÉES | ROUVERTES | PAS DANS CE TRAIN | SANS BANC (banc écrit) | ouvertes | décisions |
|---|---|---|---|---|---|---|---|---|
| 016 | 5 | 5 | 1 (F4) | 0 | 4 (F1, F2, F3, F5) | 0 | 0 | 0 |
| 017 | 4 | 4 | 0 | 0 | 4 | 0 | 0 | 0 |
| 018 | 2 (P018-1 + P018-D1) | 2 | 0 | 0 | 2 | 0 | 0 | 0 |
| 019 | 8 | 8 | 0 | 0 | 8 | 0 | 0 | 0 |
| 020 | 14 | 12 | 0 | 0 | 12 | 0 | 0 | 2 (F1 n° 31 ; F3 refus du coordinateur) |
| **total** | **33** | **31** | **1** | **0** | **30** | **0** | **0** | **2** |

SANS BANC = 0 : chaque faute dite corrigée a un banc (celui du parcours, ou la sonde navigateur du 020 plus le banc vitest du correctif). Aucun banc neuf écrit.

## Deux alertes pour le train porteur (pas des fautes rouvertes aujourd'hui)
1. **P019-F1 / F1b / F2 (Lot C 477154e540)** : les deux bancs du parcours restent ROUGES sur a/lot-c-sid-1111 @37ceba7d0e (code 1). Ils demandent deux fonctions (`stammSchirm.darfPersonalakte`, `umbenennenAblauf`) que le Lot C n'a pas créées : il a corrigé dans App.jsx seul, et son propre banc est vert (8/8). Rouge de FORME, pas de fond ; je ne change pas les bancs. Détail : docs/PREUVES-1111/019.md note ①.
2. **P020-F8 (Lot C bc80105a44)** : le correctif fait attendre le toast, mais `saveInfo` écrit toujours l'objet entier ; « B garde sa saisie » n'est pas prouvé. À juger par la sonde F8 (deux onglets) au train porteur. Détail : 020.md note ②.

## Bancs joués (codes nus) — commande : `TZ=Europe/Berlin npx vitest run <banc>`
Sur l'arbre fondu 2a8b95bc09 :
- 0 · src/modules/koordination/__tests__/p016-f2-tl-radar-ablauf.test.jsx (3/3)
- 0 · src/modules/koordination/__tests__/p016-f4-radar-karte-person.test.jsx (2/2)
- 0 · src/__tests__/parcours-019-1111/unbekannte-adresse-gibt-es-nicht.test.js (4/4)
- 1 · chacun des 22 bancs de src/__tests__/preuves-1111/ (p016 ×3, p017 ×4, p018 ×1, p019 ×6, p020 ×8)

Sur les branches porteuses (worktree détaché, banc copié au même chemin) :
- a/rev-lib-1111 @1af4f418fd : 0 · p016-tl-radar-sperre (6/6) ; 0 · p020-startwache-offline-meldet-ab (2/2) ; 0 · p020-offline-lesung-wartet-auf-wiederholungen (3/3)
- a/rev-dateien-1111 @188a4bbf69 : 0 · p016-postfach-ln-depot-fehler (4/4) ; 0 · p016-postfach-start-kw (3/3)
- a/rev-dispoteam-1111 @a8927acd0e : 0 · p017-team-antraege-teamleiter (4/4) ; 0 · p017-team-gruppe-zu-lang-stumm (1/1) ; 0 · p017-team-liste-liest-mit (4/4) ; 0 · p017-team-zu-langer-text (1/1) ; 0 · mod-dispoteam-1111/p020-f14-praesenz-nach-abmelden (2/2)
- a/lot-k-paie-reste-1111 @762f613780 : 0 · p018-chronik-ohne-person-meldung (1/1)
- a/lot-c-sid-1111 @37ceba7d0e : **1** · p019-stamm-personalakte-recht (2 rouges, 1 vert) ; **1** · p019-umbenennen-ablauf-nach-server (4 rouges) ; 0 · lot-c-app-1111/p019-stammdaten-personalakte (8/8) ; 0 · p016-f2-teamleiter-bekommt-wochen (1/1) ; 0 · p018-d1-monat-nennt-nicht-konstatierte (3/3) ; 0 · p019-f6-unbekannte-adresse (3/3) ; 0 · p050-f1-konto-gespeichert-nach-urteil (5/5) ; 0 · p020-f10-passwort-schliesst-menue (1/1) ; 0 · parcours-019-1111/unbekannte-adresse-gibt-es-nicht (4/4)
- a/rev-unterkunft-1111 @37d6294bc6 : 0 · p019-uk-entscheidung-vergangener-einsatz (3/3) ; 0 · p019-uk-zuordnung-anlegen-nur-lesen (2/2)
- a/rev-projekte-1111 @9f392592fa : 0 · p019-projekte-leer-hinweis-nur-lesen (2/2)
- a/q-seed-1111 @b284c9cd02 : 0 · p019-seed-rechte-write-nur-admin-pglite (2/2) ; 0 · w4/p019-f7-seed-rechte-write-nur-admin-pglite (4/4)
- a/fix-lib-2-1111 @6d31bbf364 : 0 · p020-lupe-umlaut-umschrift (3/3) ; 0 · p020-verlauf-korrektur-zeigt-uuid (3/3) ; 0 · p020-verlauf-mitteilung-interne-codes (4/4) ; 1 · p020-lupe-gruppe-wie-menue (F3 refusée : rouge attendu)
- a/corr-lib-sous-dossiers-1111 @29f49f8d48 : 0 · p020-verlauf-geburt-ohne-geste-akteur (2/2)
- a/rev-verlauf-1111 @b6022734b5 : 0 · parcours-100-1111/p100-verlauf-csv-bom (3/3) ; 0 · modules/verlauf/__tests__/p020-f12-heute-um-mitternacht (5/5)
- a/rev-datencenter-1111 @a34ed32b80 : 0 · rev-datencenter-1111/f13-papierkorb-leer (2/2)

## Non fait, et pourquoi
- Sonde navigateur du parcours 020 (`parcours-020.rouge.schirm.mjs`, F4, F8, F10–F14) : pas jouée — aucune de ces corrections n'est dans le train 30 ; elle demande un build et le monde de banc. À jouer en local sur l'arbre du train porteur.
- Aucun fichier de l'app touché ; aucune faute recorrigée ; aucun message « FAUTE » envoyé (rien de rouvert).

## Tranché sans Wilfrid (PROTOCOLE §5)
- P018-D1 (« décision à prendre » du parcours, tranchée par délégation et codée par le Lot C) est comptée comme faute dite corrigée : les relevés des chefs l'écrivent « CORRIGÉE 9d12d2f524 ».
- P019-F7 est comptée « dite corrigée » : les relevés la disent encore « NON CORRIGÉE », mais le commit b284c9cd02 (a/q-seed-1111) la dit corrigée et son banc est vert sur cette branche.
- P020-F3 est comptée « décision » (refus écrit du coordinateur, relevé groupe-5 l.131), pas « ouverte ».
- Une faute dont une part est fondue et l'autre non (P016-F2, P019-F6) reçoit « PAS DANS CE TRAIN », pas « PROUVÉE » : la consigne §4 demande que LE correctif soit ancêtre de la tête, et sans la ligne d'App.jsx l'écran ne change pas.

## AVENANT 1 (04:00Z) — où part chaque correction, et signalements
Wagon de chaque « PAS DANS CE TRAIN » (REPRISE §4, vérifié par `git merge-base --is-ancestor <correctif> <hash vert>`) :
| fautes | branche | wagon ? | signalé à (id bus) |
|---|---|---|---|
| P017-1..4, P020-F14 | a/rev-dispoteam-1111 a8927acd0e | TÊTE, correctifs dedans | — |
| P020-F7, F9, F15 | a/fix-lib-2-1111 6d31bbf364 | train 31 | — |
| P018-1 | a/lot-k-paie-reste-1111 | dans le hash vert 9d7684a035 ; déjà sur a/train-31-assemblage-1111 @8429f3f0c2 | — |
| P020-F11, F12 | a/rev-verlauf-1111 | dans le hash vert 2af3435417 ; déjà sur a/train-31-assemblage-1111 @8429f3f0c2 | — |
| P019-F5 | a/rev-projekte-1111 | dans le hash vert 03801bf5ff | — |
| P016-F2 (App), P018-D1, P019-F1/F1b/F2, P019-F6 (App), P020-F8, F10 | a/lot-c-sid-1111 | dans 13ea8ecf1a (Lot C, fondu en dernier ; repris par a/u-app1-1111) | A.u-app1 : alerte bancs de forme P019 + P020-F8 partielle — 20261111T040136Z-M2_v04-A_u-app1-lmle |
| P019-F7 | a/q-seed-1111 b284c9cd02 | branche vivante de son propriétaire A.q-seed | — |
| **P016-F1** | a/rev-lib-1111 | **SANS WAGON** | A.l-p030 — 20261111T040115Z-M2_v04-A_l-p030-1ddd |
| **P020-F4 BLOQUANT** | a/rev-lib-1111 | **SANS WAGON** | A.l-horsligne — 20261111T040118Z-M2_v04-A_l-horsligne-4bob |
| **P020-F5** | a/rev-lib-1111 | **SANS WAGON** | A.l-storage — 20261111T040120Z-M2_v04-A_l-storage-1u45 |
| **P020-F2** | a/corr-lib-sous-dossiers-1111 | **SANS WAGON** | A.l-revue-b — 20261111T040122Z-M2_v04-A_l-revue-b-mskk |
| **P016-F3, F5** | a/rev-dateien-1111 | **hors du hash vert** 694cbb5db1 (dans les +3) | M1.r30b — 20261111T040124Z-M2_v04-M1_r30b-fwlr |
| **P019-F3, F4** | a/rev-unterkunft-1111 | **SANS WAGON** | M1.r28 — 20261111T040126Z-M2_v04-M1_r28-r6gs |
| **P020-F13** | a/rev-datencenter-1111 | **hors du hash vert** 992228966b (dans les +5) | M1.r30a — 20261111T040134Z-M2_v04-M1_r30a-tm5g |

Ces 8 messages sont des SIGNALEMENTS (type INFO), pas des fautes rouvertes : le compte ne change pas.
Compte envoyé au chef : 20261111T035944Z-M2_v04-M2_chef-preuves-05ju.
Commits : les deux premiers (08d23d472b, b332be678a) portent une ligne Co-Authored-By, poussés AVANT l'avenant ; ils ne sont pas réécrits. Les suivants n'en portent plus.
Train 30b annoncé : j'attends les têtes de mon chef pour rejouer le delta.

## RECTIFICATIFS (04:03Z) — correctifs repris en DOUBLE (même titre, autre hash)
Leçon : chercher aussi par titre (`git log <branche> --grep='P0NN-Fx'`), pas seulement par le hash du relevé.
- **P020-F4 BLOQUANT** : le double f0d9616f06 est sur a/l-horsligne-1111 @854eb12723 ; banc du parcours rejoué seul à cette tête : code 0 (2/2). Wagon porteur = a/l-horsligne-1111 (pas rev-lib). Ni f0d9616f06 ni 50c7f2a8f7 n'est dans 2a8b95bc09 (codes 1, 1) : verdict inchangé, PAS DANS CE TRAIN. Verdict demandé en priorité par le chef : 20261111T040232Z-M2_v04-M2_chef-preuves-yg3u, rectifié par 20261111T040302Z-M2_v04-M2_chef-preuves-lgcp ; rectificatif à A.l-horsligne : 20261111T040337Z-M2_v04-A_l-horsligne-btmu.
- **P020-F2** : le double c754265266 est sur a/l-revue-b-1111. Wagon porteur = a/l-revue-b-1111. Rectificatif envoyé à A.l-revue-b.
- P016-F1 (a/fix-lib-3-1111) et P020-F5 (a/l-storage-1111) : aucun double trouvé par titre ; les signalements tiennent.
Le tableau « AVENANT 1 » ci-dessus se lit avec ces deux corrections.

## AVENANT 2 (04:13Z, de A)
Les 10 fichiers de banc rouges que A corrige avant le deploy ne touchent aucune faute des parcours 016–020 : aucun n'est dans mes tableaux, rien n'est compté ni routé de ce fait. La tête du train 30 ne sera plus 2a8b95bc09.
**POINT D'ARRÊT (inchangé)** : passage sur la candidate 2a8b95bc09 fini. À l'INFO « TRAIN 30 en prod @<tête> » : `git merge <tête>` (jamais rebase), `git diff --name-only 2a8b95bc09 <tête>`, rejouer seulement les bancs des fautes dont les fichiers ont changé et les 30 « PAS DANS CE TRAIN » dont le correctif (hash d'origine OU double de même titre) devient ancêtre.
