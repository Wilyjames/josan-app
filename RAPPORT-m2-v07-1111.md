# RAPPORT m2/v07-1111 — M2.v07, vérificateur des parcours 031–035 (poste n°33–42)

Arbre fondu jugé : candidate du train 30, `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09.
Aucun fichier de l'app touché. Détail par faute : `docs/PREUVES-1111/031.md` … `035.md`.

## Fait (passage train 30)
- Lu : consigne, protocole, agents, les 5 rapports de parcours, les relevés des chefs.
- Pour chaque faute : cherché le correctif (`git log --all --grep`), testé `git merge-base --is-ancestor <hash> 2a8b95bc09`, cherché sa trace dans le code fondu.
- Joué chaque banc SEUL sur le train 30, puis sur la branche du correctif (worktree détaché). Bancs navigateur : builds locaux (train 30, a/u-app1-1111 @8ea65d97cf, a/rev-components-1111 @b7218f2917), 127.0.0.1, réseau coupé.
- Résultat : dans le train 30, seules **P031-F1** et **P031-F3** sont corrigées — et PROUVÉES. Les 13 autres « dites corrigées » sont sur des branches pas encore fondues. Aucune faute rouverte, donc aucun RENDU « FAUTE ». Les 9 ouvertes ne sont pas routées une 2e fois.

## Compte par parcours
| parcours | fautes | dites corrigées | PROUVÉES | ROUVERTES | PAS DANS CE TRAIN | SANS BANC (banc écrit) | ouvertes | décisions |
|---|---|---|---|---|---|---|---|---|
| 031 | 7 | 7 | 2 (F1, F3) | 0 | 5 (F2, F4, F5, F6, F7) | 0 | 0 | 0 |
| 032 | 6 | 2 | 0 | 0 | 2 (P032-4 partielle, P032-6) | 0 | 4 (P032-1, -2, -3, -5) | 0 |
| 033 | 6 | 3 | 0 | 0 | 3 (F1, F2, F5) | 0 | 3 (F3, F4, F6) | 0 |
| 034 | 2 | 1 | 0 | 0 | 1 (P034-01) | 0 | 1 (P034-02) | 0 |
| 035 | 3 | 2 | 0 | 0 | 2 (P035-1, P035-2) | 0 | 1 (P035-3) | 0 |
| **total** | **24** | **15** | **2** | **0** | **13** | **0** | **9** | **0** |

## À savoir pour les trains suivants
- **P031-F2** : la part lib (0506a4de31) vit derrière l'interrupteur `lohn_minute_streng`, AUS par défaut (PROTOCOLE §5). Le banc d'origine reste rouge tant que c'est AUS ; la preuve sera `src/__tests__/rev-lib-1111/uhrzeit-minute-unmoeglich.test.js` (0 sur rev-lib).
- **P031-F4** : aucun commit ne la nomme ; c'est P011-1 (76939c4b0e, Lot C) qui la ferme (sonde ② verte sur u-app1). Comptée « dite corrigée » pour cela.
- **P032-4** : seule la part lib est faite ; le banc garde 1 rouge sur a/l-woche-1111 (section 07 = `ln/dossier.js`, déjà routée par A.l-woche à M1.r26 et A.u-app2). PROUVÉE seulement quand les trois parts sont fondues.
- **P035-2** : banc unitaire vert sur a/u-styles-1111 ; la sonde ① reste à rejouer sur un build qui porte u-styles.
- **P034-01** : le banc navigateur est vert sur u-app1 : les lignes « en plus » du rapport 034 sont couvertes par b40b304cdf.

## Bancs joués (codes nus) — `TZ=Europe/Berlin npx vitest run <fichier>`, joués seuls, 03:58Z–04:10Z
| banc | train 30 @2a8b95bc09 | branche du correctif |
|---|---|---|
| parcours-031-1111/plan-fusion-kasten-felder.test.js (F1) | **0** (5/5) | — |
| preuves-1111/p031-plan-senden-zaehler.rouge.test.js (F3) | **0** (3/3) | — |
| preuves-1111/p031-uhrzeit-minute-unmoeglich.rouge.test.js (F2) | 1 | a/rev-lib-1111 @1af4f418fd : 1 (AUS) ; banc à interrupteur : 0 (5/5) |
| preuves-1111/p031-welt-wochen-winterzeit.rouge.test.js (F7) | 1 | a/lot-h-banc-rapide-1111 @249aed4270 : 0 |
| preuves-1111/p032-2-postfach-akzeptiert-bleibt-zu-pruefen.rouge.test.js | 1 | — (ouverte) |
| preuves-1111/p032-4-ohne-ln-zwei-zahlen.rouge.test.js | 1 | a/l-woche-1111 @785708d590 : 1 (1 rouge sur 4) |
| preuves-1111/p032-6-planzeiten-zukunft.rouge.test.js | 1 | a/rev-zeitbefund-1111 @87a72c5384 : 0 |
| preuves-1111/p033-abweichungen-satz.rouge.test.js (F5) | 1 | m1/c-kraft-1111 @70847ab99a : 0 |
| preuves-1111/p033-lage-kachel-kraftstoff-zahl.rouge.test.js (F2) | 1 | a/rev-smart-1111 @3c27200dc3 : 0 |
| preuves-1111/p033-rueckzahlung-fall-datum-und-grund.rouge.test.js (F3, F4) | 1 | — (ouvertes) |
| preuves-1111/p033-suche-tag-der-schicht.rouge.test.js (F6) | 1 | — (ouverte) |
| preuves-1111/p034-02-stueck-ganz.rouge.test.js | 1 | — (ouverte) |
| preuves-1111/p035-antrag-knopf-gesperrt-sichtbar.rouge.test.js (P035-2) | 1 | a/u-styles-1111 @a93265faef : 0 |
| sonde schirm-031.rouge.mjs (F5 ①, F4 ②, F6 ③) — `TZ=UTC node … --dist <build>` | 1 (①②③ rouges) | a/u-app1-1111 @8ea65d97cf : 0 (①②③ verts) |
| sonde doppeltipp-frage.rouge.mjs (033 F1) | 1 | a/rev-components-1111 @b7218f2917 : 0 |
| p034-01-teamleiter-gesten-browser.rouge.test.js | 1 | a/u-app1-1111 : 0 (2/2) |
| sonde schirm-035.rouge.mjs (P035-2 ①, P035-1 ②, P035-3 ③) | 1 (①②③ rouges) | a/u-app1-1111 : 1 (② VERT ; ① et ③ rouges) |

Les bancs `.rouge` de `src/__tests__/preuves-1111/` sont des copies sans changement (même profondeur de dossier : aucun chemin d'import à corriger). Les sondes navigateur et leurs aides (`.mjs`) n'ont pas été copiées : jouées depuis la branche de leur parcours. Aucun banc neuf à écrire (0 « SANS BANC »).

## Écart à signaler
Le 1er commit de cette branche (3e192f241d) porte une ligne « Co-Authored-By » avec un nom de modèle. Pas de force-push : il reste tel quel ; les commits suivants n'en portent plus.

## POINT D'ARRÊT
**Passage train 30 fini, attend le train suivant.** Au prochain INFO « TRAIN n en prod @<tête> » : `git merge <tête>`, puis rejouer les 13 « PAS DANS CE TRAIN » (bancs ci-dessus ; sondes navigateur sur un build local de la nouvelle tête) et tout banc dont les fichiers ont changé. Rien à rejouer pour les 9 ouvertes tant qu'aucun commit ne les dit corrigées.
