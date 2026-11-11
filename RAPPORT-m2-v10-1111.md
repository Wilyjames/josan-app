# RAPPORT M2.v10 — preuves des parcours 046–050 (poste n°33–42)

Arbre fondu jugé : candidate du train 30, `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09. Joué le 11.11.2026 entre 03:50Z et 04:15Z.

## Fait
- Liste des 28 fautes des parcours 046–050 dressée d'après les rapports `docs/PARCOURS-1111/NNN.md` (branches a/parcours-NNN-1111), groupe-6.md, REPRISE §4/§6, DECISIONS-1111 et `git log --remotes`.
- Les 21 bancs `.rouge` des parcours copiés SANS changement dans `src/__tests__/preuves-1111/` (seul changement : le chemin de la page de scène du banc navigateur 046, dossier `p046-browser/`).
- Chaque banc joué SEUL sur l'arbre fondu : **tous rouges (code 1)**. Raison : AUCUN correctif de ces cinq parcours n'est ancêtre de 2a8b95bc09 (`git merge-base --is-ancestor` → 1 pour les 25 hash). Aucune correction fondue n'est fausse ; rien à rouvrir.
- Chaque banc rejoué sur la branche qui porte son correctif (worktree détaché) : vert partout où un correctif existe, sauf quatre cas où le banc d'origine ne peut plus juger et où la REPRISE du propriétaire juge (046-3, 046-4, 050-F1, 050-F8 : raisons dans docs/PREUVES-1111/046.md et 050.md) et 047-F3, où le banc d'origine tombe au clic « Team » de son témoin : une sonde (mêmes assertions sur la Lage, sans ce clic) est verte sur a/u-app1-1111 @0d6154d056 — pas de faute à router.
- Les deux bloquantes (P047-F1, 046-1) jugées en premier et dites au chef (bus bkpv) : PAS DANS CE TRAIN, non routées (tenues par M1.t-dispoteam et A.l-supakv).
- Corrections sur des branches SANS WAGON signalées à leur propriétaire (avenant 1 §3) : M1.r29a (046-3/4/6/7 écran, bus nteh), M1.r28 (P049-F1/F3, bus 3t0f), A.l-f12 (050-F5, bus 6qzk).
- Tranché seul : 046-3 ① — l'attendu « noch nicht kontrolliert » du banc d'origine ne vaut pas pour une pièce d'avant le 04.08.2026 (DÉCISION n° 22, Bestandsschutz inchangé) ; je ne rouvre pas, la reprise (pièce datée après) juge.
- Note : mon 1er commit (3968e5940c, poussé avant l'avenant 1) porte une ligne Co-Authored-By ; il n'est pas réécrit (pas de force-push). Les suivants n'en portent plus.

## Compte par parcours (train 30 @2a8b95bc09)
| parcours | fautes | dites corrigées | PROUVÉES | ROUVERTES | PAS DANS CE TRAIN | SANS BANC (banc écrit) | ouvertes | décisions |
|---|---|---|---|---|---|---|---|---|
| 046 | 7 | 7 | 0 | 0 | 7 | 0 | 0 | 0 |
| 047 | 5 | 4 | 0 | 0 | 4 | 0 | 1 (F4) | 0 |
| 048 | 3 | 1 | 0 | 0 | 1 | 0 | 2 (P048-1, P048-2) | 0 |
| 049 | 3 | 2 | 0 | 0 | 2 | 0 | 1 (F2) | 0 |
| 050 | 10 | 8 | 0 | 0 | 8 | 0 | 2 (F4, F4b) | 0 |
| **total** | **28** | **22** | **0** | **0** | **22** | **0** | **6** | **0** |

Où attendent les 22 : Lot C / a/u-app1-1111 (046-2, 047-F1/F2/F3/F5, 050-F1/F2/F8) · train 31 en assemblage (046-5, 050-F3/F6/F7/F9) · a/l-supakv-1111 (046-1, 046-7 cause) · a/l-pdf-1111 (P048-3) · SANS WAGON : a/corr-verwaltung-1111 (046-3/4/6, 046-7 écran), a/rev-unterkunft-1111 (P049-F1/F3), a/rev-lib-1111 (050-F5).

## Bancs joués sur l'arbre fondu (commande : `TZ=Europe/Berlin npx vitest run src/__tests__/preuves-1111/<banc>`, seul) — codes nus
- p046-dokumente-schirm-browser.rouge.test.js → 1 (4 failed (4))
- p046-hors-ligne-lecture-sans-reprise.rouge.test.js → 1 (1 failed (1))
- p046-lage-verwaltung-nicht-planbar-browser.rouge.test.js → 1 (1 failed (1))
- p046-teil-wettlauf-verwaltung-pglite.rouge.test.js → 1 (1 failed | 1 passed (2))
- p047-04-glocke-info-ungelesen.rouge.test.jsx → 1 (1 failed | 1 passed (2))
- p047-team-schirm.rouge.test.js → 1 (3 failed (3))
- p048-monat-statistik-zaehlt-wie-wochenbilanz.rouge.test.js → 1 (1 failed | 1 passed (2))
- p048-pdf-kpi-beschriftung.rouge.test.js → 1 (2 failed (2))
- p048-personalbuch-fokus-kennzahlen.rouge.test.js → 1 (3 failed | 1 passed (4))
- p049-f1-maison-sans-bail-impossible.rouge.test.js → 1 (2 failed (2))
- p049-f2-ziel-stunden-komma.rouge.test.js → 1 (1 failed | 1 passed (2))
- p049-f3-vertrag-datum-deutsch.rouge.test.js → 1 (1 failed (1))
- p050-genehmigen-frage-mit-muelleimer.rouge.test.jsx → 1 (1 failed | 1 passed (2))
- p050-initialen-emoji-halbes-zeichen.rouge.test.js → 1 (3 failed | 1 passed (4))
- p050-konto-speichern-meldet-gespeichert-trotz-kollision.rouge.test.js → 1 (1 failed | 3 passed (4))
- p050-lage-satz-eine-person-arbeiten.rouge.test.jsx → 1 (1 failed | 1 passed (2))
- p050-lupe-findet-papierkorb-nicht.rouge.test.js → 1 (1 failed | 2 passed (3))
- p050-papierkorb-lesefehler-sagt-leer.rouge.test.jsx → 1 (2 failed | 1 passed (3))
- p050-passwort-aendern-fehler-roh-englisch.rouge.test.js → 1 (3 failed | 2 passed (5))
- p050-verlauf-csv-person-nur-mail.rouge.test.js → 1 (1 failed | 2 passed (3))
- p050-verwaltung-eigener-verlauf-dual-leer.rouge.test.js → 1 (3 failed | 1 passed (4))

## Rejeux sur les branches des correctifs (worktree détaché) — codes nus
- a/l-supakv-1111 @31d2471302 : p046-teil-wettlauf → 0 (2/2) · p046-hors-ligne → 0 (1/1)
- a/u-app1-1111 @6fd4ad3817 : p046-lage-…-browser → 0 (1/1) · p050-passwort → 0 (5/5) · p050-lage-satz → 0 (2/2) · p050-konto → 1 (banc d'origine cassé par la forme neuve) · p050-lupe → 1 (idem) · p049-f2 → 1 · p048-monat → 1
- a/u-app1-1111 @0d6154d056 : p047-team-schirm (TMPDIR neuf) → 1, joué deux fois (① vert, ② vert, ③ délai dépassé au clic « Team ») · reprises du Lot C : p050-f1-konto-gespeichert-nach-urteil → 0 (5/5) · p070-suche-schirme → 0 (2/2) · p067-postfach-zahl-und-fokus → 0 (6/6) · p015-f3-lage-antraege-entscheidbar → 0 (3/3) · p050-f2-passwort-fehler-deutsch → 0 (3/3) · p076-f1-lage-radar-gemessen → 0 (6/6)
- a/corr-verwaltung-1111 @d629466273 : p046-dokumente-…-browser → 1 (④ vert ; ① ② rouges par la scène, ③ pas sur cette branche) · reprise corr-verwaltung-1111/dokumente-schirm-browser.test.js → 0 (13/13) ; la même sur le parent db053bd1f6 → 1 (9 rouges, dont ① ② ④ ④ ⑦)
- a/train-31-assemblage-1111 @bb5dde618c : p046-dokumente-…-browser → 1 (③ vert) · p050-papierkorb → 0 (3/3) · p050-verlauf-csv → 0 (3/3) · p050-lage-satz → 0 (2/2) · p050-genehmigen → 0 (2/2) · p047-04-glocke → 1 · p048-personalbuch → 1
- a/l-pdf-1111 @afd6929f85 : p048-pdf-kpi → 0 (2/2)
- a/rev-unterkunft-1111 @37d6294bc6 : p049-f1 → 0 (2/2) · p049-f3 → 0 (1/1)
- a/rev-lib-1111 @1af4f418fd : p050-initialen → 0 (4/4) · p050-verwaltung-eigener-verlauf → 1 (F4/F4b sans correctif)

## Pièges de banc notés
- p047-team-schirm garde son build dans `os.tmpdir()/parcours-047-team-dist` : toujours le jouer avec un TMPDIR court et neuf par arbre (un TMPDIR long fait tomber Chromium).
- Ne jamais juger entre 23:00Z et 00:00Z.

## POINT D'ARRÊT
Passage train 30 FINI (5 parcours jugés sur 2a8b95bc09) ; COMPTE envoyé au chef. Attend le train suivant (30b, puis 31) : `git merge <tête>` (jamais rebase), puis rejouer les 22 « PAS DANS CE TRAIN » dont le correctif devient ancêtre de la tête (d'abord P047-F1 et 046-1), 047-F3 par la reprise p067 et la sonde, et les fichiers changés (`git diff --name-only 2a8b95bc09 <tête>`). Les bancs sont dans `src/__tests__/preuves-1111/` ; les reprises des propriétaires arrivent avec leurs wagons.
