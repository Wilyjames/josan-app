# RAPPORT M2.v12 — preuves des parcours 056, 057, 058, 059, 060 (poste n°33–42, chef M2.chef-preuves)

Branche `m2/v12-1111`, partie de `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (candidate du train 30) = l'arbre fondu jugé.
Passage du 11.11.2026, 03:50Z–04:05Z (hors de la fenêtre 23:00Z–00:00Z). Aucun fichier de l'app touché.

## Fait
- Lu : CONSIGNE-PREUVES-1111, PROTOCOLE, AGENTS-1111, les 5 rapports de parcours, groupe-1 à 7, REPRISE-PAR-A, train-30, DECISIONS-1111, le bus.
- Liste des 27 fautes dressée, état de chacune d'après les sources (commits, relevés, messages du bus).
- Constat : **aucun correctif de ces 5 parcours n'est ancêtre de 2a8b95bc09**. Tous les bancs sont rouges sur le train 30 et verts sur la branche du correctif (worktree détaché, bancs joués seuls).
- Les 9 bancs `.rouge` des parcours (+ le monde 057) sont repris SANS changement dans `src/__tests__/preuves-1111/` (seule la ligne d'import du monde 057 est renommée).
- Aucun banc neuf à écrire : chaque faute dite corrigée sans banc au parcours a un banc sur la branche de son correctif ; contrôle fait qu'il est rouge sur le train 30.
- Aucune faute ROUVERTE, donc aucun RENDU « FAUTE … » envoyé.

## Compte par parcours (train 30 @2a8b95bc09)
| parcours | fautes | dites corrigées | PROUVÉES | ROUVERTES | PAS DANS CE TRAIN | SANS BANC (banc écrit) | ouvertes | décisions |
|---|---|---|---|---|---|---|---|---|
| 056 | 5 | 5 | 0 | 0 | 5 | 0 | 0 | 0 |
| 057 | 5 | 5 | 0 | 0 | 5 | 0 | 0 | 0 |
| 058 | 5 | 4 | 0 | 0 | 4 | 0 | 1 (058-1 MAJEUR) | 0 |
| 059 | 6 | 5 | 0 | 0 | 5 (P059-6 à moitié) | 0 | 0 | 1 (P059-1 refusée) |
| 060 | 6 | 3 | 0 | 0 | 3 | 0 | 2 (F3, reste de F5) | 1 (F6, n° 31) |
| **total** | **27** | **22** | **0** | **0** | **22** | **0** | **3** | **2** |

Détail par faute : `docs/PREUVES-1111/056.md` … `060.md`.

## Où sont les correctifs (à rejouer au train qui les porte)
| branche (tête jouée) | fautes | dans l'assemblage du train 31 @8429f3f0c2 ? |
|---|---|---|
| `a/u-app1-1111` @0d6154d056 | 056-1, 056-3, 056-4, 056-5, P057-1, P057-2, P059-3, P059-4, 060-F4 | non |
| `a/rev-datencenter-1111` @a34ed32b80 | 056-2 | non |
| `a/rev-notifications-1111` @ae0164ec6a | P057-3 | OUI (15b755d165) |
| `a/rev-dispoteam-1111` @4a4332ba01 | P057-4, P057-5 | non |
| `a/rev-statistik-1111` @347b404703 | 058-2 | non |
| `a/lot-k-paie-reste-1111` @515e5f0187 | 058-3, 058-5, P059-2, P059-5, P059-6 (module) | non |
| `a/rev-components-1111` @3a6ab7a8ea | 058-4, 060-F2 | OUI (757f2e2552, 2052d16012) |
| `a/l-horsligne-1111` @854eb12723 | 060-F1 | non |

## À dire au chef
- **058-1 (MAJEUR, compteur de clôture de la paie)** : jamais corrigée, aucun commit sur `src/modules/abschluss/logic.js` depuis le 10.11 ; banc rouge sur le train 30 ET sur `a/rev-abschluss-1111` @be812ca0f5. Routée une fois (Revue 01, 00:47Z). Pas routée une 2e fois par moi (CONSIGNE §3).
- **P059-6** : corrigée à moitié. Le module est vert sur le lot K ; le branchement dans App.jsx reste à faire (banc rouge voulu sur le lot K, déjà rendu à A : 20261111T035347Z-M1_lot-k-A-y3ja).
- **P057** : le banc navigateur entier ne sera vert que sur un arbre qui porte `a/u-app1-1111` ET `a/rev-dispoteam-1111`.
- Mon 1er commit (216a015b64) porte par erreur un nom de modèle dans sa ligne « Co-Authored-By ». Pas de force-push : il reste. Les commits suivants ne le portent plus.

## Bancs joués (commande : `TZ=Europe/Berlin npx vitest run <banc>`, chacun seul ; codes nus)
`P/` = `src/__tests__/preuves-1111/`.

| banc | train 30 @2a8b95bc09 | branche du correctif |
|---|---|---|
| `P/p056-2-umsortieren-versteckt.rouge.test.js` | 1 | rev-datencenter @a34ed32b80 : 0 |
| `P/p056-lohnabrechnungen-browser.rouge.test.js` (navigateur local) | 1 | u-app1 @8ea65d97cf : 0 ; @0d6154d056 : 0 |
| `P/p057-lohn-kommunikation.rouge.test.js` (navigateur local) | 1 | u-app1 @8ea65d97cf : 0 ; @0d6154d056 : 0 ; rev-dispoteam @4a4332ba01 : 1 (③ ④ verts, ① ② rouges = part App.jsx) |
| `P/p057-glocke-hinweis-erinnerung.rouge.test.js` | 1 | rev-notifications @81237a0a5d : 0 ; @ae0164ec6a : 0 ; assemblage 31 @8429f3f0c2 : 0 |
| `P/p058-1-ausfall-bezahlt-im-abschluss.rouge.test.js` | 1 | rev-abschluss @be812ca0f5 : 1 (faute ouverte) |
| `P/p058-2-lohnkosten-ablage-meldung.rouge.test.js` | 1 | rev-statistik @347b404703 : 0 |
| `P/p058-3-schwere-punkte-singular.rouge.test.jsx` | 1 | lot-k @8c24643b19 : 0 ; @515e5f0187 : 0 |
| `P/p058-4-freigabe-ohne-papierkorb.rouge.test.jsx` | 1 | rev-components @7ac855778d : 0 ; assemblage 31 : 0 |
| `P/p059-1-lohn-darf-blob-von-loehne-befreien-pglite.rouge.test.js` | 1 (décision : refusée) | — |
| `P/p059-2-grundlohn-negativ.rouge.test.js` | 1 | lot-k @8c24643b19 : 0 ; @515e5f0187 : 0 |
| `src/__tests__/rev-dispoteam-1111/parcours/p057-lohn-kommunikation.test.js` | (pas dans l'arbre) | rev-dispoteam @4a4332ba01 : 0 |
| `src/__tests__/lot-c-app-1111/p056-lohnabrechnungen.test.js` | 1 (copié à l'essai, puis retiré) | u-app1 : 0 |
| `src/__tests__/lot-c-app-1111/p067-postfach-zahl-und-fokus.test.js` | 1 (essai) | u-app1 : 0 |
| `src/__tests__/lot-c-app-1111/p059-p099-04-eingaben.test.js` | 1 (essai) | u-app1 : 0 |
| `src/__tests__/lot-c-app-1111/p050-f1-konto-gespeichert-nach-urteil.test.js` | 1 (essai) | u-app1 : 0 |
| `src/__tests__/parcours-059-1111/p059-5-wochenstunden-ueber-168.test.jsx` | 1 (essai) | lot-k : 0 |
| `src/__tests__/parcours-059-1111/p059-6-stundenlohn-wartet.test.js` | 1 (essai, ne se charge pas) | lot-k : 0 |
| `src/__tests__/parcours-059-1111/p059-6-stundenlohn-wartet-app.rouge.test.js` | — | lot-k @515e5f0187 : 1 (rouge voulu, part App.jsx) |
| `src/modules/lohn/__tests__/p058-5-freigabe-ohne-netz-sagt-es.test.js` | 1 (essai, ne se charge pas) | lot-k : 0 |
| `src/__tests__/l-horsligne-1111/p060-f1-startwache-offline.test.js` | 1 (essai) | l-horsligne @854eb12723 : 0 |
| `src/__tests__/rev-components-1111/p014-5-offline-bereich-sagt-nicht-neue-version.test.jsx` | 1 (essai) | rev-components @3a6ab7a8ea : 0 ; assemblage 31 : 0 |

« essai » = banc de la branche copié dans l'arbre du train 30 le temps de le jouer, puis retiré (rien de commité).

## AVENANT 1 (reçu 04:06Z) — fait
- Plus aucune ligne « Co-Authored-By » ni nom de modèle dans mes commits à partir de celui-ci ; rien de poussé n'est réécrit.
- Chaque correctif a été jugé d'abord par `git merge-base --is-ancestor <hash> 2a8b95bc09` : tous HORS (code 1) → « PAS DANS CE TRAIN ».
- Corrections hors du hash vert d'un wagon (REPRISE §4), signalées au propriétaire par le bus :
  - 056-2 (996824a32a hors du wagon rev-datencenter 992228966b) → M1.r30a : `20261111T040656Z-M2_v12-M1_r30a-m6rs`.
  - 058-3, 058-5, P059-2, P059-5, P059-6 module (hors du wagon lot-k 9d7684a035) → M1.lot-k : `20261111T040747Z-M2_v12-M1_lot-k-2u4z`.
- Dans un wagon rendu ou une tête verte (rien à signaler) : P057-3 (rev-notifications 81237a0a5d), P057-4 et P057-5 (rev-dispoteam a8927acd0e, sorti du train 31 vers le 33 par A.file), 058-2 (wagon rev-statistik @347b404703), 058-4 et 060-F2 (wagon rev-components @b7218f2917), 060-F1 (wagon l-horsligne @854eb12723).
- `a/u-app1-1111` (056-1/3/4/5, P057-1, P057-2, P059-3, P059-4, 060-F4) : branche de travail du porteur d'App.jsx, pas encore rendue en wagon ; prévue en dernier (REPRISE §4, Lot C). Pas de message : son auteur est son propriétaire.
- Compte envoyé au chef : `20261111T040420Z-M2_v12-M2_chef-preuves-btxn`.

## AVENANT 2 (reçu 04:13Z)
- Les 10 bancs rouges de la candidate que A corrige avant le deploy ne touchent aucune faute de 056–060 : rien compté, rien routé.
- La tête du train 30 ne sera plus 2a8b95bc09 : à l'INFO « TRAIN 30 en prod @<tête> », `git merge <tête>` puis rejeu du delta seulement.

## POINT D'ARRÊT
Passage train 30 fini, attend le train suivant (train 30b annoncé, puis 31 : têtes données par le chef).
À l'INFO « TRAIN n en prod @<tête> » : `git merge <tête>` (jamais rebase), puis rejouer les 22 fautes « PAS DANS CE TRAIN » avec les bancs du tableau (ceux de `P/` sont déjà dans la branche ; ceux des branches arrivent avec le train). Une faute devient PROUVÉE quand son correctif est ancêtre de la tête ET son banc vert, joué seul. Si le correctif est fondu et le banc rouge : ROUVERTE, RENDU « FAUTE … » au propriétaire (AGENTS §4).
Attention : les bancs de `P/` sont « rouges voulus » sur cette branche tant que les correctifs ne sont pas fondus ; cette branche n'est pas un wagon.
