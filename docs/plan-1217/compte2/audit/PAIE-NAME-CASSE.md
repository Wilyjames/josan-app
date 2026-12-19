# PAIE_NAME et la casse — audit I160j (compte 2, 19.12.2026)

Lot I160j C2-PAIE-NAME-CASSE. Lecture seule, puis patchs pour C sous `docs/plan-1217/compte2/besoins/I160j/`. Aucun fichier de
paie n'a été ouvert. Les noms ont été pris avec `git ls-files` et `git ls-files -- <pathspecs>` (des noms seulement), et les bancs
ont tourné sous l'espion fs (`besoins/I160j/spion-fs.mjs.txt`, décision COORD 08:00Z).

- Recensement : tête `7f29601cca`. Le relevé a été refait sur la nouvelle tête `345b7076f0` (10 commits plus loin), qui ajoute
  un seul utilisateur, `sicht-1218.test.js`.
- Preuves : sur `345b7076f0`.

## 1. Le défaut

`PAIE_NAME` (`docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs:18`) est **sensible à la casse**. Le surveillant de C
(`scripts/paie-garde.mjs`, `PAIE_REGEL`, sur `origin/reprise/c-paie-scripts-1219` @ `6389f71fe3`) est, lui, en `/i`.
`PAIE_AUSSCHLUSS` (ligne 15) a la même faille : `:(exclude,glob)**/lohn*` est une glob git sensible à la casse.

Sur les 40 204 fichiers suivis, PAIE_NAME en voit 894 et PAIE_NAME/i en voit 902. Les **8 noms en plus** :

| fichier | lu par |
|---|---|
| `src/components/LohnAusgleichHinweis.jsx` | parcours de src/ et `git grep -- src` |
| `src/modules/statistik/components/LohnkostenAblage.jsx` | parcours de src/ et `git grep -- src` |
| `docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/etat/Lohn.json` | aucun banc recensé (hors src) |
| `docs/AUTOPILOT/VT2609/LAUF-4/REFONTE-RELEVE/LOHN-AVANT.{json,md}`, `LOHN-DIFF-bf52e74c8.{json,md}` | aucun banc recensé (hors src) |
| `docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/LOHN-MINEURS.md` | aucun banc recensé (hors src) |

Le périmètre de `git grep -- src supabase …PAIE_AUSSCHLUSS` à 345b7076f0 compte **19 211** fichiers, dont les 2 fichiers `Lohn…`
de src/. Avec `icase`, il en compte **19 209** : il sort exactement ces 2 fichiers, et il ne reste aucun nom lohn*/Lohn*.

Pour mémoire (hors règle) : `src/modules/stammdaten/austrittLohnGlocke.js` porte « Lohn » au milieu du nom. Ni PAIE_NAME/i ni
`PAIE_REGEL` ne le classent en paie. `/lohn/i` sans ancre est trop large (`signalOhneAblauf.js`, `digitalOhneDokument.js`) : la
forme ancrée `/(^|\/)lohn/i` est la bonne.

## 2. Qui teste PAIE_NAME SEUL (tête 7f29601cca, puis 345b7076f0)

`git grep -l PAIE_NAME` (pathspecs paie exclus) trouve 25 fichiers à 7f29601cca (+1 à 345b7076f0). 17 testent aussi
`/(^|\/)lohn/i` (ou `/^lohn/i` sur le nom) : ils sont couverts. Les **9 qui s'en remettent à PAIE_NAME seul** :

| fichier | origine (1er commit) | parcours | atteint un `Lohn…` ? | espion, base 345b7076f0 |
|---|---|---|---|---|
| `docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs` (`spurenVon`) | C (B1) | `git grep -- src supabase …PAIE_AUSSCHLUSS` | **oui** : git lit les 2 fichiers `Lohn…` (périmètre ci-dessus) | `--check` = 0 (git n'est pas vu par l'espion) |
| `tests/ablaeufe-1216/d2-alt-zuordnung.test.mjs` | C (B1) | `spurenVon` | **oui** (même git grep) | 6/6 |
| `src/modules/v2/pilot/__tests__/pilot-1218.test.js` | AUDIT §17 (B) | `git grep -- src …PAIE_AUSSCHLUSS` (copie) | **oui** (git) | 17/17 |
| `src/modules/v2/ansicht/ergebnis/__tests__/ergebnis-1218.test.jsx` | V2 R9.3 | readdir de tout src/ puis `readFileSync` | **oui, LU** | **2 rouges : `lecture refusée (LohnAusgleichHinweis.jsx)`** |
| `src/modules/v2/anschluss/__tests__/sicht-1218.test.js` (nouveau, 3a017686e3) | raccord RACCORD 08:00Z | readdir de tout src/ puis `readFileSync` | **oui, LU** | **1 rouge : `lecture refusée (LohnAusgleichHinweis.jsx)`** |
| `src/__tests__/quellen-vertretung-porte/vertretung-porte-1219.test.js` | porte Vertretung (COORD) | graphe d'import depuis `src/main.jsx` | non aujourd'hui ; latent (App.jsx importe `LohnAusgleichHinweis.jsx`) | 9/9, 0 paie directe |
| `src/modules/tagesbericht/__tests__/ziele-pglite.test.js` | Tagesbericht | readdir de `src/modules/tagesbericht` seul | non | 16/16 |
| `src/modules/v2/ansicht/prognose134/__tests__/prognose-host-1219.test.jsx` | raccord I166b (**c2**) | graphe depuis V2ZeitBand / prognose134 (100 modules) | non | 20/20 |
| `src/modules/v2/anschluss/__tests__/fahrer-echt-r09-1219.test.js` | raccord I160e/r09 (**c2**) | graphe depuis echt.js… (81 modules) | non | 9/9 |

Importeurs de `LohnAusgleichHinweis.jsx` et `LohnkostenAblage.jsx` (hors paie, hors bancs) : `src/legacy/App.jsx` et
`src/modules/statistik/components/StatistikBereich.jsx`.

Script hors PAIE_NAME, même faille : `scripts/c2-paie/graphe.mjs:37-46` (c2, I11, 8933ca7705). `PAIE_BANC` et `PAIE_PROMPT` y
sont sensibles à la casse, et la liste n'a pas `maLohnSicht.js`. Il est listé pour I158i, pas corrigé ici.

## 3. Proposition pour C : PAIE_NAME et PAIE_AUSSCHLUSS insensibles à la casse

`besoins/I160j/01-paie-name-casse-C.patch`, 6 fichiers, +12 −12 :

- `d2-alt-spuren.mjs` : `PAIE_NAME` reçoit le drapeau `i`. Chaque entrée de `PAIE_AUSSCHLUSS` reçoit la magie `icase`
  (`:(exclude,icase,glob)…`, `:(exclude,icase)src/modules/lohn`). Les deux règles restent d'accord : `pilot-1218` vérifie
  `geprueft.length = alle − PAIE_NAME`, et c'est vert.
- Les copies qui vérifient leur **concordance au texte** de d2-alt-spuren (`toContain(\`export const PAIE_NAME = ${PAIE_NAME}\`)`)
  reçoivent le même `i` : pilot-1218 (PAIE_NAME + PAIE_AUSSCHLUSS), ziele-pglite, sicht-1218, ergebnis-1218, et
  vertretung-porte (concordance avec l'export d'ergebnis-1218).

Ce que le patch couvre **en plus**, dans les bancs et scripts recensés : les 2 fichiers `Lohn…` de src/ ne sont plus parcourus
par aucun des 9 utilisateurs ci-dessus. ergebnis-1218 et sicht-1218 cessent de les lire, et `git grep` (d2-alt-spuren,
d2-alt-zuordnung, pilot-1218) cesse de les fouiller. Les 6 fichiers `docs/AUTOPILOT/…LOHN…` ne sont lus par aucun banc recensé.

`besoins/I160j/02-copies-c2-pour-I158i.patch`, 2 fichiers, +2 −2 : le même `i` dans les copies **c2** de prognose-host-1219 et
fahrer-echt-r09-1219, qui vérifient elles aussi leur concordance. Elles ne sont pas corrigées ici (I158i s'occupe des bancs c2).
Le patch sert de **preuve** : **01 sans 02 fait rougir ces 2 bancs** (1 rouge chacun, concordance). 01 et 02 doivent passer
dans le même train.

## 4. Preuves (worktree jetable 345b7076f0, `git apply`, espion fs, `--maxWorkers=1`)

Les 25 bancs de `besoins/I160j/bancs-prouves.txt` (tous les utilisateurs de PAIE_NAME), plus
`node docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs --check`. Fenêtres `date -u` :

- base UTC : 08:58:18Z → 09:00:25Z ;
- 01+02 UTC : 09:00:25Z → 09:02:42Z ;
- 01+02 Berlin : 09:02:42Z → 09:05:04Z ;
- 01 seul UTC : 09:05:05Z → 09:07:36Z.

| banc | base UTC | 01+02 UTC | 01+02 Berlin | lectures directes du banc (01+02 UTC), 0 paie directe |
|---|---|---|---|---|
| c2-echt-r-serie-1219/echt-r25-rechnungen-1219 | 11 passed | 11 passed | 11 passed | 27 |
| c2-pilot-kopie-wort-1219/pilot-kopie-wort-1219 | 10 failed, 90 passed | 10 failed, 90 passed | 10 failed, 90 passed | 8776 |
| c2-prevision-glossaire-1219/prognose-echt-1219 | 12 passed | 12 passed | 12 passed | 24 |
| c2-seul-allumage-21-1219/allumage-21 | 132 passed | 132 passed | 132 passed | 8774 |
| c2-seul-moteurs-1216-prod-1219/moteurs-1216-prod | 9 failed, 66 passed | 9 failed, 66 passed | 9 failed, 66 passed | 8787 |
| c2-seul-moteurs-1216-tete-1219/moteurs-1216-tete | 83 passed | 83 passed | 83 passed | 8788 |
| quellen-vertretung-porte/vertretung-porte-1219 | 9 passed | 9 passed | 9 passed | 543 |
| rechte/rollen-recht-1219 | 1 failed, 37 passed | 1 failed, 37 passed | 1 failed, 37 passed | 7693 |
| tagesbericht/ziele-pglite | 16 passed | 16 passed | 16 passed | 3335 |
| v2/ohne-kopie-hotfix7-1219 | 23 passed | 23 passed | 23 passed | 4391 |
| v2/anschluss/fahrer-echt-r09-1219 | 9 passed | 9 passed | 9 passed | 88 |
| v2/anschluss/lot6-konvergenz-1218 | 10 passed | 10 passed | 10 passed | 3928 |
| v2/anschluss/zielvier-echt-1219 | 12 passed | 12 passed | 12 passed | 4389 |
| v2/ansicht/ergebnis/ergebnis-1218 | **2 failed (paie lue)**, 4 passed | 1 failed, 5 passed | 1 failed, 5 passed | 32806 |
| v2/ansicht/prognose134/prognose-host-1219 | 20 passed | 20 passed | 20 passed | 106 |
| v2/arbeit/schalter-reinheit | 8 passed | 8 passed | 8 passed | 13 |
| v2/gedaechtnis/reinheit | 3 passed | 3 passed | 3 passed | 3939 |
| v2/modell/audit54 | 19 passed | 19 passed | 19 passed | 13161 |
| v2/pilot/pilot-1218 | 17 passed | 17 passed | 17 passed | 3 |
| v2/recette/rallumage-echt-r02-1219 | 49 passed | 49 passed | 49 passed | 448 |
| v2/recette/recette | 24 passed | 24 passed | 24 passed | 3917 |
| v2/szenario/echt-r33-i160d-1219 | 36 passed | 36 passed | 36 passed | 1572 |
| v2/szenario/faisable-1219 | 19 passed | 19 passed | 19 passed | 16321 |
| tests/ablaeufe-1216/d2-alt-zuordnung | 6 passed | 6 passed | 6 passed | 9 |
| v2/anschluss/sicht-1218 | **1 failed (paie lue)**, 17 passed | **18 passed** | **18 passed** | 10307 |
| `d2-alt-spuren.mjs --check` | exit 0 | exit 0 | exit 0 | — |

**Aucun banc ne rougit à cause du patch** : chaque compte avec 01+02 est égal ou meilleur qu'à la base.

- sicht-1218 passe au vert.
- ergebnis-1218 perd son rouge de paie. Son test A8 (« la recherche n'ouvre AUCUN fichier de paie ») passe.
- `d2-alt-zuordnung.json` est inchangé (`--check` = 0) : aucune id de `spuren` n'était portée par un fichier `Lohn…`.

**01 seul** (UTC) : même résultat que 01+02, sauf fahrer-echt-r09 (1 rouge, 8 verts) et prognose-host-1219 (1 rouge, 19 verts),
qui rougissent sur la concordance. D'où la règle : 02 passe dans le même train.

Rouges présents à la base et **inchangés** (hors paie, non traités ici) :

- pilot-kopie-wort-1219 : 10 rouges, empreintes « AUS = octet ».
- moteurs-1216-prod : 9 rouges, « Kopie » à l'écran et `src/modules/v2/pilot/plan.js` en trop.
- rollen-recht-1219 : 1 rouge, `prognoseEcht.js PROFILE` indéfini.
- ergebnis-1218 : le rouge restant est **démasqué** par le patch. Avant, la marche tombait sur la paie ; elle va maintenant au
  bout, et la liste épinglée des importeurs de l'écran (6) ne compte pas 4 bancs ajoutés depuis :
  - `c2-seul-allumage-21-1219/allumage-21.test.jsx`
  - `c2-seul-moteurs-1216-prod-1219/moteurs-1216-prod.test.jsx`
  - `c2-seul-moteurs-1216-tete-1219/moteurs-1216-tete.test.jsx`
  - `quellen-r2-kreuz/r2-kreuz-1219-chromium.test.js`

  C'est une liste périmée, sans rapport avec la paie. Elle est à repiquer par le propriétaire d'ergebnis-1218 ; les 3 premiers
  sont des bancs c2.

Limite de l'espion : il ne voit pas ce que `git grep` lit, ni ce que rolldown lit en natif. Pour `git grep`, la preuve est le
périmètre par noms du §1 (19 211 → 19 209, 0 nom `Lohn…` restant).

## 5. Pour I158i (bancs et scripts c2 : listés, NON corrigés ici)

1. `src/modules/v2/ansicht/prognose134/__tests__/prognose-host-1219.test.jsx:29` et
   `src/modules/v2/anschluss/__tests__/fahrer-echt-r09-1219.test.js:27` : ajouter `i` à la copie de PAIE_NAME (patch 02), **dans
   le même train que 01**, sinon leur concordance rougit. Aucun des deux n'atteint de `Lohn…` aujourd'hui.
2. `scripts/c2-paie/graphe.mjs:37-46` (`PAIE_BANC`, `PAIE_PROMPT`) : sensible à la casse, et sans `maLohnSicht.js`.
3. ergebnis-1218, liste épinglée périmée : 3 des 4 importeurs absents sont des bancs c2 (allumage-21, moteurs-1216-prod,
   moteurs-1216-tete). C'est à signaler au propriétaire, pas à corriger côté c2.
4. Copies c2 de PAIE_NAME **sans** concordance et déjà doublées de `/lohn/i` (rien à faire) : echt-r25-rechnungen,
   prognose-echt, allumage-21, moteurs-1216-prod/-tete, pilot-kopie-wort, echt-r33-i160d.

## 6. Rappel PAIE 09:05Z : rejeu sous `paie-garde.wache.mjs` (6389f71fe3)

Le §4 a été rejoué sous l'**espion fs** seul (08:58Z → 09:07Z). Le rappel COORD de 09:05Z (reçu après) exige le surveillant pour
tout banc qui parcourt src/ ou qui utilise `c2-sans-kopie-1219/schluessel.js`.

Ce que l'espion garantissait déjà :
- echt-r25 et prognose-echt n'importent de `schluessel.js` que la constante `LOHN`. Ils n'appellent pas `c2Schluessel`.
- Leur parcours de graphe tourne dans un `it()`, donc dans la pile du banc : l'espion aurait levé sur un `Lohn…`, et il n'a
  pas levé.

Rejeu complet sous wache (01+02 appliqués, 345b7076f0), en UTC puis en Europe/Berlin, même résultat dans les deux fuseaux.
`date -u` : 09:10:41Z → 09:12:45Z.

- **Prouvés sous wache** (verts, « [wache] … 0 paie ») :
  - ziele-pglite 16/16, ohne-kopie-hotfix7-1219 23/23, fahrer-echt-r09 9/9, prognose-host-1219 20/20 ;
  - schalter-reinheit 8/8, gedaechtnis/reinheit 3/3, audit54 19/19, pilot-1218 17/17 ;
  - recette 24/24, faisable-1219 19/19, d2-alt-zuordnung 6/6 ;
  - `d2-alt-spuren.mjs --check` = 0 sous wache.
- **Prouvés sous wache, avec leur rouge hors paie** :
  - ergebnis-1218 5/6 : le test A8, « aucun fichier de paie ouvert », est **vert sous wache** ; le rouge restant est la liste
    épinglée périmée du §4 ;
  - rollen-recht-1219 37/38 : le même rouge hors paie qu'à la base.
- **NON PROUVÉ sous wache** : les 12 bancs suivants lèvent tous `lecture refusée (lohnKontoProfile.js)` à `src/lib/roles.js:1:39`.
  C'est le chargement TRANSITIF de l'app, avant tout test, jamais leur propre parcours. Pour eux, seule la preuve espion du §4
  existe ; je ne les ai pas relancés hors surveillant.
  - echt-r25-rechnungen, pilot-kopie-wort, prognose-echt, allumage-21, moteurs-1216-prod, moteurs-1216-tete ;
  - vertretung-porte, lot6-konvergenz, zielvier-echt, rallumage-echt-r02, echt-r33-i160d, **sicht-1218**.

  En particulier, « sicht-1218 passe au vert » (§4) est prouvé sous espion, **pas sous wache**.
