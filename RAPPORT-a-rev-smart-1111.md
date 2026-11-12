# RAPPORT — REVUE 41 « smart » (`a/rev-smart-1111`) — 11.11.2026

## État
- **FINI.** Aucun travail en cours, arbre propre. Audit `a/mod-smart-1111` @ cebef969a0 fusionné et relu (7 commits, tous BONS).
- Base : `claude/coord-trains-27-28-pamhni`. Pas de PR. Aucune migration (aucun numéro utilisé). Aucun déploiement.
- Si une nouvelle faute smart arrive : commit neuf par-dessus la tête de cette branche, push simple.

## Corrections (périmètre src/modules/smart + src/lib/smart)
| faute | réponse | commit |
|---|---|---|
| P011-5 / 050-F7 — « Heute arbeitet 1 Person » | CORRIGÉE | 62f040b0d7 |
| P071-1 — un seul juge « heute im Einsatz » (`heuteEinsaetze`) | CORRIGÉE (part smart) | b69531c0cd |
| P071-2 / P091-6 — Nachtschicht d'hier en cours dans la Lage, « Nachtschicht seit gestern » (360 px vérifié) | CORRIGÉE, TRANCHÉ | 62a74f9e07 + 3227892f89 |
| P071-3 — verbes constatifs pour un profil en lecture (`handeln`) | CORRIGÉE (part smart) | bc87344edb |
| P071-4 — « Schichten bestätigt » | CORRIGÉE | 22f3608dd2 |
| X1 / F97 — titre de la liste MA = phase du héros | CORRIGÉE | a96dc62aeb |
| P001-2 — pendant la nuit d'hier, l'accueil MA montre la Schicht en cours, pas « Heute frei » | CORRIGÉE | cf68cbb18d |
| P015-F3 — « Anträge entscheiden » = ce que le profil décide (`antraegeEntscheidbar`) | CORRIGÉE (part smart) | 0299e59672 |
| P095-F6 / P025-F2 — bande muette sous des décisions ouvertes (`hierOffen`) | CORRIGÉE (part smart) | d7e0e21db5 (+ banc 025 ef56bbdd55) |
| P067-3 — porte des Nachrichten | porte paramétrable livrée (`ungelesenView`) ; changement seul REFUSÉ tant que le compte ne change pas | d04d6564b2 |
| P033-F2 — tuile Kraftstoff dit 3, pas 1 | CORRIGÉE | e894d949aa |
| P032-3 — « Erledigen » sur l'écran LN | REFUSÉE côté smart : rien à corriger (la bande passe déjà phrase + regel) | 0890be83dd |

Banc existant réécrit aussi strict : `src/__tests__/hotfix-0211-ma-kw-aktuell.test.js:21` (condition de l'en-tête, P001-2) ; `smart-h-woerterbuch-schirm.test.jsx` (par l'audit, plus strict).

## Décisions tranchées (délégation de le propriétaire du 10.11 / ordre du 11.11)
- **D1** : la Nachtschicht d'hier reste « la » Schicht jusqu'à sa fin (`lage.naechste`) — révisé par P001-2 ; alternative écartée : statu quo (« Heute frei » en plein service).
- **D2** : après la fin de la Schicht du jour, `naechste` passe à la suivante ; le héros réel (HeuteHeld, maHeute) garde la Schicht du jour en phase « nach » jusqu'à minuit.
- **P071-2** : « Heute im Einsatz » ajoute les Nacht de la veille encore en cours (rangées au jour où elles commencent).
- **P067-3** : la porte ne change qu'avec le compte.

## Fautes HORS périmètre (détail : src/__tests__/rev-smart-1111/HORS-PERIMETRE.md)
- H1 src/legacy/App.jsx:6233 — Cockpit compte Storniert/Ausfall → `heuteEinsaetze(week,tag)` (lot C).
- H2 App.jsx:5683 — passer `handeln` à `dispoErledigen` (lot C).
- H3 App.jsx:6348 — « Leute bestätigt » (lot C).
- H4 src/lib/woche.js:1320 — `nextShifts` jette une Schicht en cours depuis plus de 6 h → filtrer par la fin.
- H5 src/modules/maHeute/logic.js — X1 et P001-2 dépendent de maHeute H1 (`vortag`) : fusionner ensemble.
- H6 App.jsx:4516 — envoyée au lot C (audit).
- H7 App.jsx:4334 / :5683 — compter les Anträge décidables, passer `antraegeEntscheidbar` (lot C).
- H8 src/modules/ma-design/MaHeuteTor.jsx:58 — sans maHeute H1, « Nächste Schicht : Di. 20:00 » pendant la nuit.
- H9 App.jsx:5216-5218 — passer `hierOffen` à `beifahrerFuer` (lot C).
- H10 App.jsx:4335 + dispoteam KommTeam.jsx:444/521 — compte Postfach + route Team › Postfach, puis `ungelesenView`.
- H11 App.jsx:5726/6140 + src/modules/ln/lnBereiche.js + LnManagementView.jsx:310/318 — onglet LN de la tâche (lot C + revue ln).

## Bancs (codes de sortie nus)
- smart + ma-design + maHeute + mod-smart-1111 + rev-smart-1111 + bancs qui lisent les fichiers touchés, `--maxWorkers=4` : 172 fichiers, 1492 tests → **0** (au commit e894d949aa ; ensuite seulement bancs et notes).
- smart (modules + lib) + rev-smart-1111 à la tête : 52 fichiers, 436 tests → **0**.
- `npx eslint` fichiers touchés → **0**. `npm run build` → **0** (133 fichiers dans dist/assets, limite 140 ; dist non commité).
- `git diff --numstat` App.jsx / styles.js / roles.js contre la base : vide.

## Reste à faire (autres fenêtres)
Lot C : H1–H3, H6, H7, H9, H10, H11 · woche.js : H4 · fusion maHeute H1 avec cette branche (H5, H8) · dispoteam : route Postfach (H10) · revue ln : H11.

## Relève M1.c-divers1 — 11.11, SAUVEGARDE §8 (arrêt demandé par le chef de relève)

- Fait : a/mod-smart-1111 déjà contenue dans cette branche ; tête du train coord/train-ecrans-5 @ac82d59cc9 fusionnée (merge) ; bancs rejoués après fusion.
- Bancs :  Test Files 40 passed (40); Tests 182 passed (182); vitest exit 0 (dossier du module + bancs mod-/rev- + bancs changés par la branche) ; eslint src/modules/smart exit 0. Build non rejoué.
- Aucun code écrit par cette fenêtre, aucune migration neuve, aucun RENDU envoyé à A.
- Fautes reçues sur le bus : F22b (20261111T040312Z-A_q-f22b-…-v447) : eslint des bancs smart, 13 erreurs — NON traité, non acquitté. Six composants smart sont dans le lot C.
- **POINT D'ARRÊT** : tour des branches fait (fusion du train + bancs verts). Reste : RENDU du wagon à A (devant/derrière, merge-tree), fautes ci-dessus, puis revue en profondeur (fonction, serveur, lenteur, collisions, CSS 390/820/1440) — rien de commencé.
