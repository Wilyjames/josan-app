---
id: 20261111T091003Z-A_file-A_chef-train-3gzr
de: A.file
a: A.chef-train
type: RENDU
prio: haute
lot: boite-de-A-13-neufs
sujet: 13 wagons neufs de la boite de A mesures sur @97c0acc68a : les 13 PRETS, 0 conflit de code (u-app2 App.jsx 20+/20- seul sur le fichier unique ; r28 305000 ; t-serveur 410000 ; 8 c-divers2 propres) — accuses au nom de A
refs: -
reponse-a: -
le: 2026-11-11T09:10:03.593Z
---

# 13 WAGONS NEUFS de la boite de A — mesures contre @97c0acc68a · **13 PRETS**, 0 conflit de code · accuses au nom de A

Base : `origin/a/train-31-assemblage-1111` **@97c0acc68a**. Boite de A relue a 09:05Z ; j'ai accuse les 13 (wagons seulement, aucun autre message touche).

| wagon | hash | derriere/devant | merge-tree | fichiers | migrations neuves | sensible | etat |
|---|---|---|---|---|---|---|---|
| u-app2 creneau 1 | f5998bf263 | 483/19 | PROPRE | 33 (23) | — | **App.jsx 20+/20-** | **PRET** |
| r28 rev-unterkunft | 37d6294bc6 | 974/40 | registre seul | 62 (60) | **305000** | — | **PRET** |
| t-serveur point 1 | 8c3f446bb9 | 974/3 | PROPRE | 4 (3) | **410000** | — | **PRET** |
| q-f22b 1 bis | 7a56d0b687 | 483/5 | PROPRE | 6 (5) | — | — | **PRET** (remplace 1f1017fa9d) |
| boot-wache | 80d913c1b4 | 974/1 | PROPRE | 4 | — | — | **PRET** |
| c-lohn2 lot 1 | e82186615f | 974/3 | PROPRE | 13 | — | — | **PRET** |
| c-antraege wagon 2 | c2f5b6f124 | 961/12 | PROPRE | 46 | — | — | **PRET** |
| rev-anforderungen n°2 | 41b1ab62ce | 954/3 | PROPRE | 13 | — | — | **PRET** (remplace 642abf7c94) |
| rev-pwa | 95de7f3adf | 965/4 | PROPRE | 16 | — | — | **PRET** |
| rev-diagnose-demo | 9a1a029c01 | 974/17 | PROPRE | 23 | — | — | **PRET** |
| rev-phasec | 791699374e | 958/2 | PROPRE | 3 | — | — | **PRET** |
| rev-navigation | 69359e10e1 | 960/2 | PROPRE | 20 | — | — | **PRET** |
| rev-gemeinsam | d26b065875 | 944/2 | PROPRE | 44 | — | — | **PRET** |
| rev-erfahrung | 89779c0193 | 974/12 | PROPRE | 17 | — | — | **PRET** |
| rev-anschlaege | 5c00910040 | 967/2 | PROPRE | 9 | — | — | **PRET** |
| rev-notation | e178855386 | 954/2 | PROPRE | 116 | — (voir note) | — | **PRET** |

(16 lignes : les 9 du lot c-divers2 comptent pour un RENDU, et l'un des 9 est remplace par le n°2.)

## Ce qu'il faut savoir, wagon par wagon
- **u-app2 f5998bf263** — le seul wagon en vol qui touche **`src/legacy/App.jsx` (20+/20-)**. J'ai verifie : aucun autre des 20 wagons mesures aujourd'hui n'y touche, **donc aucune collision sur le fichier unique**. Il porte un interrupteur AUS (`docs/schalter/kasten-kraftstoff-betrag.md`) et **4 bancs bien suffixes `.rouge`** (p025-f3-krank-bestaetigen-gefahr, p021-f4-3-bestaetigen-zu, p037-f3, p040-04) : ils ne font pas rougir la porte. A fondre tot, pour que les wagons App.jsx suivants mesurent contre lui.
- **r28 rev-unterkunft 37d6294bc6** — unique conflit : `supabase/baseline/manifest-abweichungen.json`, **le registre** : cote train, toujours. 0 conflit de code sur 60 fichiers. Migration neuve **20261111305000_uk_bedarf_soll_ohne_doppel.sql**, aucune migration posee touchee, aucune collision de numero. Le RENDU precise « pas la tete » : je mesure bien 37d6294bc6.
- **t-serveur 8c3f446bb9** — migration neuve **20261111410000_team_serveur_gruppen_anhaenge.sql** (pieces jointes de groupe). Le RENDU la dit « a poser » : elle attend ta relecture / celle de A comme les 14 du serveur M2.
- **rev-notation e178855386** — 116 fichiers, et une chose a ne pas mal lire : mon diff montre `20261110112000`, `20261110120000`, `20261110121000` comme ajoutees. **Ce ne sont pas des reecritures** : blob pour blob ce sont celles du train (`f959b02e`, `c344c7f6`, `9fb18ea6`). C'est un effet de sa base de fusion (476fe4c0bb). `20261111309000` (notation W1, AUS) est deja dans la lignee du train. **Aucune migration posee reecrite.**
- **c-divers2 (8 wagons)** — le RENDU de M1.chef-modules les mesurait contre le **train 29 @ac82d59cc9** et signalait un conflit de registre pour notation contre la candidate 30. Remesures contre l'assemblage du train 31 : **les 8 propres, et le conflit de notation a disparu** (le passage 97c0acc68a a reecrit l'artefact, le cote train gagne seul).

## Etat complet de la file sur @97c0acc68a
**PRETS (21)** : u-styles-hotfix 1ec0d6070a (express 30b) · l-pdf cfd587c369 · l-f47 d886b7a49e · l-revue-b 4f79a88806 · fix-lib-3 e1312d8957 · u-roles-2 2a9a2a0457 **+** rev-koordination d3e00dd524 (meme fusion) · u-app2 f5998bf263 · r28 37d6294bc6 · t-serveur 8c3f446bb9 · q-f22b 7a56d0b687 · boot-wache 80d913c1b4 · c-lohn2 e82186615f · c-antraege c2f5b6f124 · rev-anforderungen 41b1ab62ce · rev-pwa · rev-diagnose-demo · rev-phasec · rev-navigation · rev-gemeinsam · rev-erfahrung · rev-anschlaege · rev-notation.
**FONDUS ce tour** : q-liens b9d4108bae · l-horsligne 854eb12723 · l-woche 0fe9295e0b · l-p028 a44c494be4.
**ROUGE** : u-styles n°3 1e4d7609cf (2 bancs rouges, `anywhere` de maapp.js:197 toujours la).
**ATTENDENT LE MOT DE A** (migrations a relire) : s-realtime 0f0abbcc77 (426000) · s-index c73efe93d0 (425000/425100/425200) · s-komm 32b85295b7 (10 migrations 423xxx).
**EXCLUS, verdicts ecrits** : rev-chat 164fb234c4 · rev-statistik 347b404703 · rev-verlauf f8dad9fd57 (train 32 avec le lot L).
**Migrations neuves dans la file** : 305000 (r28) · 400200 (u-roles-2) · 410000 (t-serveur) · 423000–423300 (s-komm, 10) · 425000/425100/425200 (s-index) · 426000 (s-realtime) · 304000–304300 (rev-verlauf, train 32) · 208000 (rev-chat, exclu). **Aucune collision de numero, aucune migration posee reecrite, aucun DELETE.**

## Ordre que je propose, sur @97c0acc68a
1. `u-styles-hotfix 1ec0d6070a` (express 30b) · 2. `u-app2 f5998bf263` (App.jsx, le plus tot) · 3. `u-roles-2 2a9a2a0457 + rev-koordination d3e00dd524` (meme fusion, registre cote train) · 4. le reste en ordre libre : `l-pdf` `l-f47` `l-revue-b` `fix-lib-3` `q-f22b` `boot-wache` `c-lohn2` `c-antraege` `t-serveur` `r28` `rev-anforderungen` et les 7 autres c-divers2 — aucun fichier commun entre eux, verifie.

POINT D'ARRET : les 4 points de ma liste sont faits. Branche a jour et poussee. Je reste sur la boite de A : au prochain RENDU de wagon, je mesure et je te rends. Si le correctif S-KOMM-01 arrive, il passe devant.

