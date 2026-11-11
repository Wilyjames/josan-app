# RAPPORT m2/v15-1111 — M2.v15, vérificateur des parcours 071–075 (postes n°33–42)

Arbre fondu jugé : `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (candidate du train 30). Passage du 11.11, 03:50Z–04:05Z.

## Fait
- Lu : CONSIGNE-PREUVES-1111, PROTOCOLE (§3, §5, §6, §7), AGENTS-1111 (§3, §4), les 5 rapports de parcours, groupe-7.md, train-30.md, DECISIONS-1111.
- Liste des 23 fautes des 5 parcours, avec leur état d'après les sources : fiches `docs/PREUVES-1111/071.md` … `075.md`.
- Les bancs `.rouge` des parcours n'étaient PAS dans l'arbre fondu : copiés sans changement dans `src/__tests__/preuves-1111/` (20 fichiers ; seuls 3 chemins d'import de harnais suivent le nouveau nom ; les harnais `p071-_woche.js`, `p073-_kraftstoffView.harness.jsx`, `p075-buehne.mjs` viennent avec, sinon les bancs ne tournent pas).
- Chaque banc joué seul sur l'arbre fondu, puis sur la branche de sa correction (worktree détaché, hors dépôt).
- Aucun fichier de l'app touché. Aucune faute rouverte, donc aucun RENDU « FAUTE … » envoyé.

## Résultat en une phrase
Sur 19 fautes dites corrigées, UNE SEULE a son correctif dans le train 30 (P075-5, prouvée) ; les 18 autres sont corrigées sur des branches que le train 30 n'a pas fondues (lot C, rev-smart, rev-ln, rev-lib, corr-g3-divers, lot K, corr-verwaltung). Sur ces branches, leurs bancs sont verts.

## Compte par parcours
| parcours | fautes | dites corrigées | PROUVÉES | ROUVERTES | PAS DANS CE TRAIN | SANS BANC (banc écrit) | ouvertes | décisions |
|---|---|---|---|---|---|---|---|---|
| 071 | 5 | 4 | 0 | 0 | 4 | 0 | 0 | 1 |
| 072 | 4 | 3 | 0 | 0 | 3 | 0 | 1 | 0 |
| 073 | 7 | 7 | 0 | 0 | 7 | 0 | 0 | 0 |
| 074 | 2 | 2 | 0 | 0 | 2 | 0 | 0 | 0 |
| 075 | 5 | 3 | 1 | 0 | 2 | 0 | 2 | 0 |
| **total** | **23** | **19** | **1** | **0** | **18** | **0** | **3** | **1** |

Branches qui portent les 18 « PAS DANS CE TRAIN » (têtes rejouées) :
- a/rev-smart-1111 @3c27200dc3 : P071-1 (juge), P071-2, P071-3 (part smart), P071-4 (part smart)
- a/lot-c-sid-1111 @37ceba7d0e : P071-1, -3, -4 (parts App.jsx), P073-F5, -F6, -F7, P074-F2 (part App.jsx), P075-4
- a/rev-ln-1111 @26d9fa1e88 : P072-1, P072-D2
- a/rev-lib-1111 @1af4f418fd : P072-2
- a/corr-g3-divers-1111 @ab3622c046 : P073-F1, -F2, -F3, -F4, P074-F1, P074-F2
- a/lot-k-paie-reste-1111 @762f613780 : P073-F6 (part lohnsaetze)
- a/corr-verwaltung-1111 @d629466273 : P075-1

## Points à savoir
1. **P073-F4** : le banc d'origine reste ROUGE même sur la branche de correction (code 1 sur corr-g3 et sur lot C). Raison lue : il exige un bouton « Erinnern » présent et désactivé ; la correction (ed856919e, P013-F2) retire le bouton pour un profil en lecture. Le défaut (« bouton actif puis refus ») a disparu. Tranché : « absent » vaut « inerte » (Wortlaut : QM « nur LESEND » ; le parcours 074 écrit lui-même « n'apparaissent pas (ou inertes avec motif) »). Au train qui porte corr-g3, la preuve se fera par le banc repris de la branche (`corr-g3-divers-1111/p073-4-…test.jsx`, code 0 sur corr-g3). Je ne change pas le banc d'origine.
2. **P075-3** (ouverte au relevé, « ENVOYÉE ») : sa clause (b) du banc navigateur est VERTE sur lot C @37ceba7d0e. Le relevé peut être en retard ; pas jugée ici (elle n'est pas « dite corrigée »).
3. **P075-2** (ouverte) : part logic.js faite (046a6d6c8, corr-antraege, pas dans le train) ; l'écran (clause a) reste rouge partout, lot C compris.
4. **P072-3** (ouverte, outil de banc) : la ligne est remplacée sur a/lot-h-banc-rapide-1111 @249aed4270 ; pas jugée ici.
5. Les bancs des parcours 071 ne jugent que `startTag.js` : la part App.jsx de P071-1, -3, -4 se prouve par les bancs `lot-c-app-1111` du lot C. Il faut rev-smart ET lot C dans le train pour dire PROUVÉE.

## Bancs joués (un à la fois, `TZ=Europe/Berlin npx vitest run <fichier>`) — codes nus
`P` = `src/__tests__/preuves-1111`.

| banc | arbre fondu @2a8b95bc09 | branche de correction |
|---|---|---|
| P/p071-bestaetigt-einheit.rouge.test.js | 1 | rev-smart 0 · lot C 0 |
| P/p071-cockpit-heute-storniert.rouge.test.js | 1 | rev-smart 0 · lot C 0 |
| P/p071-lage-erledigen-nur-lesen.rouge.test.js | 1 | rev-smart 0 · lot C 0 |
| P/p071-lage-heute-nachtschicht.rouge.test.js | 1 | rev-smart 0 · lot C 0 |
| P/p072-banc-welt-montag-zeitumstellung.rouge.test.js | 1 | lot C 1 (faute ouverte) |
| P/p072-qm-ln-selbst-hochladen-waise.rouge.test.jsx | 1 | rev-ln 0 · lot C 0 |
| P/p072-qm-refus-libelle-roh.rouge.test.js | 1 | rev-lib 0 (lot C 1 : rev-lib n'y est pas) |
| P/p073-1-qm-freigabe-betrag-eingabe.rouge.test.jsx | 1 | corr-g3 0 · lot C 0 |
| P/p073-2-qm-saldo-verborgen-nicht-null.rouge.test.js | 1 | corr-g3 0 · lot C 0 |
| P/p073-3-qm-transaktionschat-nur-lesen.rouge.test.jsx | 1 | corr-g3 0 · lot C 0 |
| P/p073-4-qm-beleg-erinnern-inert.rouge.test.jsx | 1 | corr-g3 1 · lot C 1 (forme, voir point 1) |
| P/p073-5-qm-auswertung-gesten-und-monat.rouge.test.jsx | 1 | lot C 0 (lot K 1 : App.jsx du lot C n'y est pas) |
| P/p074-1-qm-qr-zentrale-schreibgesten.rouge.test.js | 1 | corr-g3 0 · lot C 0 |
| P/p074-2-zustand-ohne-umlaut.rouge.test.js | 1 | corr-g3 0 · lot C 0 |
| P/p075-urlaub-vorlage-qm.rouge.test.jsx | 1 | corr-verwaltung 0 (lot C 1 : corr-verwaltung n'y est pas) |
| P/p075-antraege-qm-browser.rouge.test.js (entier) | 1 (c, a, b rouges) | corr-antraege 1 (c, a, b) · lot C 1 (a seule) |
| P/p075-antraege-qm-browser.rouge.test.js -t "\(d\)" | **0** | — |
| src/modules/antraege/__tests__/corr1111-p015-f5-status-nur-mit-planrecht.test.js | **0** | corr-antraege 0 |
| src/__tests__/rev-smart-1111/p071-*.test.js (4 fichiers) | absents | rev-smart 0, 0, 0, 0 |
| src/__tests__/rev-ln-1111/p072-d2-refus-am-klick.test.jsx | absent | rev-ln 0 |
| src/__tests__/corr-g3-divers-1111/p073-4-qm-beleg-erinnern-inert.test.jsx | absent | corr-g3 0 · lot C 0 |
| src/__tests__/corr-verwaltung-1111/p075-urlaub-vorlage-qm.test.jsx | absent | corr-verwaltung 0 |
| src/__tests__/lot-c-app-1111/p011-2-…, p011-3-…, p015-f3-…, p071-3-lage-handeln, p073-kraftstoff-qm, p074-f2-zustand-wort | absents | lot C 0, 0, 0, 0, 0, 0 |
| src/__tests__/parcours-079-1111/stamm-psa-refus-text.test.js | absent | lot K 0 |
| src/modules/antraege/__tests__/corr1111-p075-2-abwesend-hat-entscheider.test.js | absent | corr-antraege 0 |

Non vérifié : le banc entier ; eslint ; l'écran des parcours 071–074 (leurs bancs ne sont pas des bancs navigateur).

## POINT D'ARRÊT
Passage train 30 fini, attend le train suivant. Au prochain INFO « TRAIN n en prod @<tête> » : `git merge <tête>` (jamais rebase) ; `git diff --name-only 2a8b95bc09 <tête>` ; rejouer les 18 « PAS DANS CE TRAIN » dont la branche est ancêtre de la nouvelle tête (commande : `TZ=Europe/Berlin npx vitest run src/__tests__/preuves-1111/<banc>`, un à la fois ; banc navigateur 075 avec `PARCOURS_DIST` propre). Pour P073-F4 : juger par le banc repris de corr-g3. Pour P071-1/-3/-4, P073-F6, P074-F2 : il faut les deux branches. P075-2, P075-3, P072-3 : ouvertes, à regarder si le relevé les dit corrigées.

## AVENANT 1 (reçu 04:03Z) — wagons des 18 « PAS DANS CE TRAIN » (REPRISE §4)
`git merge-base --is-ancestor <hash> 2a8b95bc09` : seul 7aff8b7675 (P075-5) rend 0. Pour les autres, hash du correctif contre le hash VERT de son wagon :

| branche | wagon (hash vert) | fautes | correctifs dans le hash vert ? |
|---|---|---|---|
| a/rev-smart-1111 | 8d2b17a694 (+4) | P071-1, -2, -3, -4 (parts smart) | oui (b69531c0cd, 62a74f9e07, bc87344edb, 22f3608dd2) |
| a/lot-c-sid-1111 | 13ea8ecf1a (PAS FINI, fondu en dernier ; suite sur a/u-app1-1111) | P071-1, -3, -4 (App.jsx), P073-F5/F6/F7, P074-F2 (App.jsx), P075-4 | oui (d335c6b8e4, 103f4a6a71, d2a4ee2d95, 5f187e8ae6, 5f85edb699, ce1f6fef6e, 9ac12b3fd2) |
| a/rev-ln-1111 | 26d9fa1e88 TÊTE | P072-1, P072-D2 | oui |
| a/corr-g3-divers-1111 | 17aab2113b (+5 WIP, ne pas fondre la tête) | P073-F1, -F2, -F3, -F4, P074-F1, -F2 | oui (105160ba19, bbe6d46ee8, ed856919e, 8b4641766c) — aucun dans le « +5 » |
| a/lot-k-paie-reste-1111 | 9d7684a035 (+5) | P073-F6 (part lohnsaetze) | oui (eac53f2357) |
| a/rev-lib-1111 | **PAS DE WAGON** | P072-2 (4a06a6cdc1) | signalé à A.l-f19, qui tient planung.js : bus 20261111T040433Z-M2_v15-A_l-f19-twqa |
| a/corr-verwaltung-1111 | **PAS DE WAGON** | P075-1 (fa688a697f) | signalé à M1.r29a, qui tient la branche : bus 20261111T040447Z-M2_v15-M1_r29a-tj96 |

Mes bancs ont été joués aux TÊTES des branches (plus loin que les hashes verts) : au train, c'est l'arbre fondu qui jugera.
P073-F4 : selon l'avenant (point 3), c'est la REPRISE de corr-g3 qui juge ; le .rouge d'origine reste rouge parce qu'il exige « disabled » et que la correction retire le bouton.
Depuis l'avenant : commits sans ligne Co-Authored-By. Les 3 premiers commits poussés en portent une ; ils ne sont pas réécrits (règle : rien de poussé n'est réécrit).
