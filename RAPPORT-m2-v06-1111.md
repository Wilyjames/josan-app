# RAPPORT m2/v06-1111 — M2.v06, vérificateur des parcours 026–030 (postes n°33–42)

Chef : M2.chef-preuves. Arbre fondu jugé : candidate du train 30, `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09. Joué le 11.11.2026, 03:55Z–04:20Z.

## Fait
- Lu : CONSIGNE-PREUVES-1111, PROTOCOLE, AGENTS-1111, les 5 rapports de parcours, groupe-1…7, REPRISE, TETES, DECISIONS, le bus.
- 25 fautes listées. 22 sont « dites corrigées ». **Une seule part de correctif est dans l'arbre fondu** (c113debc23, part fahrgemeinschaft de P027-2). Tous les autres correctifs sont sur des branches pas encore fondues (`git merge-base --is-ancestor <hash> 2a8b95bc09` = 1).
- Chaque banc `.rouge` copié sans changement dans `src/__tests__/preuves-1111/` (seul changement : `./_bank.mjs` → `./p029-_bank.mjs`), joué SEUL sur l'arbre fondu, puis sur la branche de son correctif (arbre détaché).
- 1 banc NEUF : `p028-1-assistent-ecran-ouvert.rouge.test.js` (le cas 1 du banc du parcours ne peut pas verdir : sa précondition exige un compte rendu encore affiché alors que l'écran corrigé s'ouvre). Rouge sur le train 30, vert sur le Lot C.
- Détail par faute : `docs/PREUVES-1111/026.md` … `030.md`.
- Aucune faute ROUVERTE, donc aucun RENDU « FAUTE … » envoyé. Aucun fichier de l'app modifié.

## Compte par parcours (train 30 @2a8b95bc09)
| parcours | fautes | dites corrigées | PROUVÉES | ROUVERTES | PAS DANS CE TRAIN | SANS BANC (banc écrit) | ouvertes | décisions |
|---|---|---|---|---|---|---|---|---|
| 026 | 4 | 1 | 0 | 0 | 1 | 0 | 3 | 0 |
| 027 | 8 | 8 | 0 | 0 | 8 | 0 | 0 | 0 |
| 028 | 3 | 3 | 0 | 0 | 3 | 1 (P028-1, comptée aussi « pas dans ce train ») | 0 | 0 |
| 029 | 5 | 5 | 0 | 0 | 5 | 0 | 0 | 0 |
| 030 | 5 | 5 | 0 | 0 | 5 | 0 | 0 | 0 |
| **total** | **25** | **22** | **0** | **0** | **22** | **1** | **3** | **0** |

Les 22 « pas dans ce train » sont TOUTES vertes sur la branche de leur correctif, sauf deux cas à connaître :
- **P027-2** (3 parts) : la part fahrgemeinschaft est dans le train 30 et prouvée (banc du propriétaire, code 0) ; les parts unterkunft et lib/audit sont vertes chacune sur sa branche ; le cas navigateur du parcours ne verdira qu'avec les 3 parts fondues.
- **P030-3** : corrigée derrière l'interrupteur `entscheidungen:nur_recht` (AUS). Le banc du parcours reste rouge sur la branche (code 1, voulu) ; le banc du propriétaire (AUS + EIN) est vert (code 0). L'effet à l'écran attend la bascule par A.inter.
Autres points :
- **P029-3 (BLOQUANT, tenue par A.q-p029, non routée)** : le correctif 477154e540 n'est PAS dans le train 30. Banc du parcours : code 1 sur le train 30, code 0 sur le Lot C @37ceba7d0e. Cela confirme le rendu de A.q-p029.
- **P027-6 (BLOQUANT)** et **P028-1** ne verdissent qu'avec le Lot C (part App.jsx).
- **P030-1** : la part lib est verte sur sa branche ; la part App.jsx:4986 n'a pas de correctif (chez A.u-app2).
- 026-1, 026-3, 026-4 : ouvertes, déjà routées par M1.r15a (03:50Z) ; non routées une 2e fois.

## Avenants 1 et 2 reçus (04:19Z, après le passage) — fait
- Avenant 1.1 : plus de ligne `Co-Authored-By` dans les commits neufs. Les 3 premiers commits de cette branche en portent une (poussés AVANT la lecture de l'avenant) : non réécrits (pas de force-push).
- Priorité du chef : 3 verdicts envoyés (bus, INFO, à M2.chef-preuves) — P027-6 `…-6pgx`, P027-7 `…-vi0i`, P029-3 `…-gi1v` : toutes trois PAS DANS CE TRAIN.
- Avenant 1.3 — wagon qui porte chaque correction (REPRISE §4), et signalements envoyés (bus, INFO « SIGNAL … ») :

| correction | wagon | signalé à (id bus) |
|---|---|---|
| 026-2 (a/u-styles-1111) | rendu « u-styles 2 » | — |
| P027-1, -3, -4, -5, part dispoteam de P027-6 | rev-dispoteam a8927acd0e TÊTE (tous ancêtres) | — |
| P027-6 part App, P028-1 part App, P029-3 | Lot C (en dernier, train 32) | — |
| P028-1 part lib (a/l-p083-1111), P028-3 (a/l-p028-1111) | wagons rendus à A | — |
| P029-4, P030-1 lib, P030-2, P030-3 | dans a/train-31-assemblage-1111 @8429f3f0c2 | — |
| P029-1, P029-2, P029-5, P027-2 part uk | a/rev-unterkunft-1111 : PAS DE WAGON | M1.r28 — 20261111T042052Z-M2_v06-M1_r28-orub |
| P027-7, P027-8 | a/rev-lib-1111 : PAS DE WAGON | A.l-revue-a — 20261111T042054Z-M2_v06-A_l-revue-a-abiu |
| P027-2 part lib/audit | a/corr-lib-sous-dossiers-1111 : PAS DE WAGON | A.l-revue-c — 20261111T042056Z-M2_v06-A_l-revue-c-l5yj |
| P028-2 | rev-dokumentation : « +1 » après le hash vert 108ccd7360 | M1.c-projekte — 20261111T042058Z-M2_v06-M1_c-projekte-26qz |
| P030-4 | rev-datencenter : « +5 » après 992228966b | M1.r30a — 20261111T042100Z-M2_v06-M1_r30a-34l7 |
| P030-5 | rev-components : « +7 » après c1b1312db7 | M1.c-components — 20261111T042102Z-M2_v06-M1_c-components-6jk6 |
- Avenant 2 : les 10 fichiers rouges du banc entier ne sont pas de ma tranche ; ni comptés ni routés. La tête du train 30 changera : rejeu du delta à l'INFO « TRAIN 30 en prod @<tête> », puis au train 30b.
- Compte envoyé au chef : `20261111T041903Z-M2_v06-M2_chef-preuves-66fa`.

## Où rejouer au prochain train (delta)
| branche du correctif (tête jouée) | fautes |
|---|---|
| a/u-styles-1111 @a93265faef | 026-2 |
| a/mod-dispoteam-1111 @d0a79ea8ac | P027-1, -3, -4, -5, part dispoteam de P027-6 |
| a/lot-c-sid-1111 @37ceba7d0e | P027-6 (part App), P028-1 (part App), P029-3 |
| a/rev-unterkunft-1111 @37d6294bc6 | P027-2 (part uk), P029-1, P029-2, P029-5 |
| a/corr-lib-sous-dossiers-1111 @29f49f8d48 | P027-2 (part lib/audit) |
| a/rev-lib-1111 @1af4f418fd | P027-7, P027-8 |
| a/l-p083-1111 @16008dd935 | P028-1 (part lib) |
| a/rev-dokumentation-1111 @0582a5b07d | P028-2 |
| a/l-p028-1111 @d6c2ad9162 | P028-3 |
| a/rev-fuhrpark-1111 @fa9756f677 (train 31) | P029-4 |
| a/fix-lib-3-1111 @e787c03a98 (train 31) | P030-1 (part lib), P030-2, P030-3 (AUS) |
| a/rev-datencenter-1111 @a34ed32b80 | P030-4 |
| a/rev-components-1111 @7ac855778d | P030-5 |

## Bancs joués — codes nus
Commande : `TZ=Europe/Berlin npx vitest run <fichier>` (le banc 028 navigateur : + `BANK_TMP=<dossier propre à l'arbre>`). Dossier : `src/__tests__/preuves-1111/`.
| banc | train 30 | branche du correctif |
|---|---|---|
| p026-nachtschicht-nachweis-ablauf.rouge.test.js | 1 | — (ouverte) |
| p026-telefon-refus-motif-abgeschnitten.rouge.test.js | 1 | u-styles : 0 |
| p026-datencenter-plan-deckung-nicht-umkehrbar.rouge.test.jsx | 1 | — (ouverte) |
| p026-wochenplan-karte-sperre-browser.rouge.test.js | 1 | — (ouverte) |
| p027-team-einsatzleiter-browser.rouge.test.js | 1 (8 rouges) | mod-dispoteam : 1 (rouges : P027-2, P027-6) · lot-c-sid : 1 (rouge : P027-2 seul) |
| p027-gruppe-dringend.rouge.test.js | 1 | mod-dispoteam : 0 |
| p027-glocke-gruppe-titel.rouge.test.js | 1 | rev-lib : 0 |
| src/__tests__/rev-fahrgemeinschaft-1111/d1-glocken-datum-deutsch.test.js (propriétaire) | 0 | (dans le train) |
| src/__tests__/mod-unterkunft-1111/p027-2-avis-datum-de.test.js (propriétaire) | absent | rev-unterkunft : 0 |
| src/lib/audit/__tests__/corr-1111-p027-2-die-frist-der-massnahme-auf-deutsch.test.js (propriétaire) | absent | corr-lib-sous-dossiers : 0 |
| p028-einsatzleitung-assistent-doku-browser.rouge.test.js | 1 (3 rouges) | rev-dokumentation : 1 (P028-2 ✓) · lot-c-sid : 1 · l-p083 : 1 |
| p028-1-assistent-ecran-ouvert.rouge.test.js (NEUF) | 1 (2 rouges) | lot-c-sid : 0 · l-p083 : 1 (② rouge) |
| p028-kollision-klartext.rouge.test.js | 1 | l-p028 : 0 |
| p029-uk-vertrag-ende-vor-beginn.rouge.test.js | 1 | rev-unterkunft : 0 |
| p029-uk-miete-vor-vertragsbeginn.rouge.test.js | 1 | rev-unterkunft : 0 |
| p029-stamm-umbenennen-ohne-recht.rouge.test.js | 1 | lot-c-sid : 0 |
| p029-fz-adac-abgelaufen.rouge.test.js | 1 | rev-fuhrpark : 0 |
| p029-uk-karte-format.rouge.test.js | 1 | rev-unterkunft : 0 |
| p030-lupe-nicht-gemessen-als-entscheidung.rouge.test.js | 1 | fix-lib-3 : 0 |
| p030-lupe-antrag-roher-typ.rouge.test.js | 1 | fix-lib-3 : 0 |
| p030-lohn-blick-in-fremder-file.rouge.test.js | 1 | fix-lib-3 : 1 (interrupteur AUS) |
| src/__tests__/parcours-030-1111/lohn-blick-in-fremder-file.test.js (propriétaire) | absent | fix-lib-3 : 0 |
| p030-papierkorb-entfernt-heisst-zugeordnet.rouge.test.js | 1 | rev-datencenter : 0 |
| p030-lupe-doppeltipp-telefon.rouge.test.js | 1 | rev-components : 0 |

Erreur de méthode corrigée en route : au premier passage, le banc 028 navigateur a relu sur trois branches le build du train 30 (même `BANK_TMP`). Ces trois codes sont écartés ; rejoué avec un dossier par arbre.

## Tranché (PROTOCOLE §5)
- P030-3 livrée AUS n'est pas « rouverte » : le §5 impose l'interrupteur AUS pour ce qui réduit ce qu'un profil voit ; le banc du propriétaire prouve EIN.
- P028-1 : banc neuf plutôt que banc changé (consigne §4 : on ne change pas un banc existant) ; il affirme le Wortlaut du rapport 028 (« durchgeführt » veut dire que l'écran s'est ouvert).
- P027-2 fahrgemeinschaft : le relevé la disait « ENVOYÉE » ; le code est corrigé dans le train 30 par c113debc23 (sujet sans n° de faute) : prouvée par le banc du propriétaire.

## POINT D'ARRÊT
**Passage train 30 fini, attend le train suivant.** À l'INFO « TRAIN 30 en prod @<tête> » (la tête ne sera plus 2a8b95bc09), puis 30b, puis chaque train : `git merge <tête>` (jamais rebase), `git diff --name-only 2a8b95bc09 <tête>`, puis rejouer sur l'arbre fondu les bancs du tableau « Où rejouer » dont la branche est entrée (train 31 attendu : P029-4, P030-1 lib, P030-2, P030-3). Outils de la fenêtre (scratchpad, non commités) : un arbre détaché sans `docs/` (2,4 Go) par branche, sinon le disque se remplit.
