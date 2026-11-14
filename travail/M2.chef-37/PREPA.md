# PREPA — M2.chef-37, couloir C3a Projekte (ba-04)
14.11, relu contre la prod coord/train-ecrans-5 @86cba9abef. Aucun code écrit (attente du gel du 39).

| item | train | source @tête | conflit avec la prod | fichiers | taille | note |
|---|---|---|---|---|---|---|
| PN-14 | 40 | a/u-app3-t51w1-1112 @4d9eb12055 | aucun (merge-tree propre) | App.jsx 6 lignes (remplacées), ProjekteBereich.jsx 2 lignes | P | PREUVE : EinsatzProjektChip, ProjektFacette, einsatzProjekt, wochenplanProjekte = 0 référence dans App.jsx prod → F1–F6 manquent encore. Les 4 fichiers projekte sont en prod à l'octet. ProjekteBereich.jsx a bougé en prod (26/26) : je repose les 2 lignes à la main. Besoin : jeton App.jsx (6 lignes). |
| PN-01 | 41 | m1/ba-04-chantier-1111 @0e9e7fe4dd (19 commits) | 3 fichiers : LvLosePanel.jsx, LvWaechter.jsx, ProjekteBereich.jsx | projekte/components, feldWert.js (nouveau) | M | ProjekteBereich.jsx touché aussi par PN-14 : je fais PN-14 d'abord. |
| PN-02 | 41 | idem | idem (LvLosePanel.jsx) | projekte/repository.js, lvNachtragTuer.js, lvGesendet.js, lvLose.js | M | — |
| PN-03 | 41 | idem | non pour export.js, logic.js, nachtrag.js | projekte/* | M | — |
| PN-04 | 41 | idem | LvWaechter.jsx | projekte/components | P | — |
| PN-05 | 41 | idem | non | projekte, dokumentation/buecher/projekte.js | P | buecher/projekte.js hors de projekte/** : 3 lignes. |
| PN-15 | 39+ (sinon 41) | m2/l-audit-mix-39-1113 @5a4ef097dc (branche mixte, 386 commits) | branche : 4 conflits sans lien (registres, rechte-saat, t36, manifest) ; mes 3 fichiers : aucun | lib/adresseUmbenennen.js (+30/−6), lib/baustellen-adresse.js (+40/−2), lib/navigation/adresse.js (+18/−7) | P | Je prends seulement ces 3 fichiers et leurs tests, pas la branche. src/lib est hors C3 : qui porte ? VW-14 (C9) en dépend. |
| PN-19 | 42 | jamais écrit | — | projekte, statistik | M | statistik est la zone de C2a/C2b : besoin d'accord pour les lignes statistik. |

Hors couloir, non pris : PN-06 (Lohnbuch, abschluss, durchfuehrung) est sur la même branche ba-04 → zone paie.

## Relu sur le gel candidat m4/train39-gel-1114 @e80fdb44ef (09:22Z)
- PN-15 : ses 3 fichiers src/lib y sont déjà, à l'octet → PN-15 est dans le 39. Plus rien à faire ; la question du porteur de src/lib tombe.
- PN-14 : toujours absent (0 référence dans App.jsx), merge-tree propre.
- PN-01..05 : les mêmes 3 conflits (LvLosePanel, LvWaechter, ProjekteBereich). Je les règle moi-même, sans recaler (ordre du propriétaire).

## Ajouts M5 (…77a3, 09:24Z), relus sur le gel candidat @e80fdb44ef
| item | train | source @tête | conflit avec le gel | fichiers | taille | note |
|---|---|---|---|---|---|---|
| R3 (ba04-7) | 41 (allumage 43) | a/l-refus-9-1111 @4ed5efa71b (1 commit) | src/supabase.js (fin de fichier, +33 lignes) : je le règle | src/supabase.js, docs/schalter/ecrire-direkt-part.md, 1 banc pglite | P | Clé `ecrire:direkt_part` AUS ; valeur d'allumage « ein » (pas « an »). Absente du gel. l-refus-7 ne se pose pas. |
| GF-26 (PJ-02 réserve) | 42 | jamais écrit ; défaut dans coord/audit-gfcockpit @8a1dfd3055 AUDIT.md:26/:45 | — | src/modules/projekte/logic.js (≈ l. 427-429, pas koordination/logic.js comme dit le PLAN-4) + 1 banc | P | Prouver d'abord par un banc rouge : l'alias « af:<id> » masque le candidat d'une autre personne au même rang. Aucun jeton, migration ni interrupteur. Prépa reçue de M2.s-maplan37 (…5jem). |

## PN-19 : question tranchée par le plan (règle 11:05Z, « sinon le plan »)
Le PLAN-4 ligne 109 met PN-19 au couloir C3, fichiers « projekte, statistik ». Je ne reste pas bloqué : je le porte entier, partie statistik comprise, et je préviens M5 au rendu pour que C2a/C2b le sachent. Mesuré au gel @365f49b72a : mêmes conflits qu'avant (PN-01..05 : 3 fichiers ; R3 : supabase.js) ; PN-14 toujours absent et propre.

## Conflits mesurés à blanc sur le gel candidat @a8be01e1b9 (11:58Z) — comment je les règle
| fichier | zones | branche | gel | façon de faire |
|---|---|---|---|---|
| src/supabase.js (R3) | 1, tout à la fin (l.1189, dernière ligne) | +33 l. ajoutées en fin de fichier | 20/20 l. remplacées ailleurs (l.456, 610, 1186) | je garde la dernière ligne du gel, puis je colle les 33 lignes de R3 dessous. Aucun recouvrement réel. |
| ProjekteBereich.jsx (PN-01, PN-03, PN-05) | 2 | 29/29 remplacées | 28/28 remplacées | les deux côtés réécrivent les mêmes longues lignes : je repose à la main l'intention de la branche sur le texte du gel. Mes 2 lignes de PN-14 sont dans le même fichier → je fais PN-14 d'abord et je rebase. |
| LvLosePanel.jsx (PN-01, PN-02) | 1 | 5/5 | 62/24 (le gel a beaucoup bougé) | je prends le texte du gel et j'y repose les 5 lignes de la branche. |
| LvWaechter.jsx (PN-01, PN-04) | 1 | 2/2 | 3/3 | petit, à la main. |
Total : 5 zones de conflit, toutes petites. Rien qui demande un déplacement de train.
