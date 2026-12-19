# I148j · Les 11 dates sans année des fichiers REPRISE — patchs C1 (`git am`), une clé : `fix:v2_datum_jahr_rest_1219`

Ce lot reprend le relevé d'I163d (`docs/plan-1217/compte2/besoins/I163d/ueberwachung-datum/LISEZ-MOI.md`, branche
`reprise/c2-seul-i163d-1219` @ d1242b8f9e, tableau « Autres dates sans année »). Les **11 lignes REPRISE** qui restaient y sont
corrigées. Ce sont des fichiers du compte 1, et plusieurs sont en zone interdite au compte 2 (`v2/anschluss`, `v2/ansicht/warum`).
Le compte 2 livre donc **des patchs seulement**, au format `git am`, avec COMPTE2 pour auteur : un dossier par écran, plus `00-schluessel`.
Les 7 lignes COMPTE2 du même relevé ne sont pas dans ce lot.

## La clé
`fix:v2_datum_jahr_rest_1219` est **neuve** et **AUS** par défaut. C'est une seule clé pour tout le lot. Elle a sa fiche c2
`docs/schalter/fix-v2-datum-jahr-rest-1219.md`.
- Le lecteur est `src/modules/v2/datumjahr/schalter.js` : `datumJahrRestAn = schalterAn(clé) === true` (« an » strict). Il est rangé hors de `zeit/` : la garde de pureté de `zeit/__tests__/zeit.test.js` interdit à `zeit/` d'importer hors de v2, et `lib/schalterKarte.js` est hors de v2. C'est la même forme que `personal/schalter.js`.
- `tagMitJahr(iso)` écrit le jour au format `TT.MM.JJJJ` en passant par `zeit/anzeigeDatum.js`.
- À chaque site, la forme est `clé AN ? jour avec année : l'expression d'hier, inchangée`. Seul le jour change : l'heure, le jour
  de la semaine et les mots restent les mêmes.
- 0 CSS, 0 lookbehind, 0 px. Ces patchs ne touchent aucun fichier de paie ni aucun fichier épinglé.

| Dossier | Fichier : fonction (auteur de la ligne, d'après I163d) | AUS (hier) | AN |
|---|---|---|---|
| `00-schluessel` | lecteur `datumjahr/schalter.js` + fiche + `c2-cles-2bis` (66 → 67) | — | — |
| `lagekopf` | `ansicht/lagekopf/modell.js` `kurz` (REPRISE 8cb263ddd4) | KW 51 · Do 17.12. abgeschlossen | KW 51 · Do 17.12.2026 abgeschlossen |
| `warum-dossier` | `ansicht/warum/dossier.js` `berlinZeit` (REPRISE 46892ad945) | Fr 18.12. 21:05 | Fr 18.12.2026 21:05 |
| `audit104` | `audit104/erster.js` `datumDe` (REPRISE 1fcd6827a7) | 18.12. | 18.12.2026 |
| `resilienz` | `resilienz/letzterMoment.js` `uhrText` (REPRISE e351040c53) | 21:05 Uhr (18.12.) | 21:05 Uhr (18.12.2026) |
| `anschluss-echt` | `anschluss/echt.js` `tagText` (REPRISE 9064915a49) | Fr 18.12. | Fr 18.12.2026 |
| `anschluss-namensicht` | `anschluss/namenSicht.js` `tagKurz` (REPRISE f6f69172af) | Fr 18.12. | Fr 18.12.2026 |
| `anschluss-zielecht` | `anschluss/zielEcht.js` `tag` (REPRISE 9908463a8e) | 14.12. | 14.12.2026 |
| `anschluss-quellenzeit` | `anschluss/quellenZeit.js` `tagKurz` (REPRISE 0ed2c669a9) | 18.12. 21:05 | 18.12.2026 21:05 |
| `quellen-stempel` | `quellen/stempel.js` l.45 `standText` et l.130 `kurz` (REPRISE 7541c90954) | Stand 18.12. 21:05 | Stand 18.12.2026 21:05 |
| `a53` | `a53/rueckgabe.js` `tagKurz` (REPRISE 9778811686) | Fr 18.12. | Fr 18.12.2026 |

## Appliquer
```
# sur reprise/pose-1218-n-essai @ 643d9432fd
git cherry-pick 09873ecc77          # I158 : crée src/modules/v2/zeit/anzeigeDatum.js (prérequis, comme I163d)
git am docs/plan-1217/compte2/besoins/I148j/00-schluessel/*.patch
git am docs/plan-1217/compte2/besoins/I148j/<écran>/*.patch      # un, plusieurs ou tous : chacun s'applique seul après 00
node scripts/zwilling-fichen-index.mjs && node scripts/messung-schalter-manifest.mjs   # fichiers générés, par leurs scripts
```
Vérifié dans un arbre jetable :
- chaque dossier d'écran passe `git apply --check` **seul**, après 00 ;
- les dix, appliqués ensemble, donnent l'arbre exact qui a été prouvé ;
- `fichenIndex.json` change par son script ; le manifeste reste « aktuell ».

**Fusion** avec d'autres patchs qui ajoutent une clé à `c2-cles-2bis` (I163d/01, I163b/01, I150e/02b, I154g, et I148i sur
`reprise/c2-seul-pilot-kopie-wort-1219`) : il suffit de fondre le compte `toBe(N)` et les lignes de `LECTEUR`. Le compte final vaut
66 + le nombre de clés posées.

## Preuves (19.12, chaque fichier lancé seul, `--maxWorkers=1`, en UTC puis en Europe/Berlin)
Chaque dossier d'écran apporte son banc `src/__tests__/c2-datum-jahr-rest-1219/<écran>.test.js` et sa référence `<écran>.ref.json`.
- **La référence** a été relevée avec `I148J_REF=1` sur le code **d'avant**. Les valeurs sont celles de la colonne AUS, avec un cas
  au passage de l'année (31.12. 23:30 UTC, soit le 01.01. à Berlin) et des valeurs vides ou cassées.
- **① AUS = octet** : avec la clé absente, à "aus", à "AN" ou à `true`, chaque valeur === la référence. Les fonctions non exportées
  (`kurz`, `datumDe`, `tagText`, `tagKurz`, `tag`) sont lues dans la source, ligne exacte, et exécutées telles quelles.
- **② AN** : chaque valeur qui portait une date porte désormais `TT.MM.20JJ`, sans aucun `TT.MM.` nu. Les valeurs sans date sont
  inchangées.
- **Contre-épreuve** : sur le code d'avant, ② est **rouge** pour les 10 écrans, et ① est vert (4/4).
- **Résultats** : 10 × 5/5 en UTC et 10 × 5/5 en Berlin. `c2-cles-2bis` : 150/150 en UTC et en Berlin (le contrôle ④ « fiche
  indexée » demande le fichenIndex régénéré).
- **Voisins (ordre COORD2 07:40Z)** : 39 fichiers. Ce sont les bancs qui importent un des 10 fichiers patchés (`git grep -l`, paie exclue),
  plus `aus-octet-global`, `c2-cles-2bis`, `keine-paie` et `keine-paie-jsx`. Ils tournent dans l'arbre jetable où tous les patchs
  sont appliqués et le fichenIndex régénéré, en UTC et en Berlin.
  - **36/39 sont verts dans les deux fuseaux** (grep vide) : `zeit.test` 33/33, `c2-cles-2bis` 150/150, `keine-paie` 481/481,
    `keine-paie-jsx` 86 + 4 « expected fail ».
  - **3 rouges sont PRÉEXISTANTS**, avec le même nombre d'échecs sur la tête nue 643d9432fd + 09873ecc77, sans aucun patch :
    - `datenwahl-repli-1219` : 1/8 (connu, I164 le réancre) ;
    - `ansicht/zwilling/modi-echt-1219` : 2/13 ;
    - `aus-octet-global-1219` : 6/10.
  - **Leçon** : un premier essai avait rangé le lecteur dans `zeit/`. `zeit.test` est alors devenu rouge (pureté), puis vert une fois
    le lecteur sorti de `zeit/`. Les patchs livrés sont ceux de la version corrigée.

Mode auto : aucun refus. Tous les patchs sont **PROUVÉS**.
