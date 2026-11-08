# PREUVE — hotfix-rouges-prod, tête 2 (C.rel-cets, 08.11.2026)

Tête : 1af0c3e3c6. Base prod 52cdafb16 (ancêtre). patch-id --stable vs 52cdafb16 : f85f4683e244.
8 fichiers : LIENS-LAUF-4.json, 6 drehbuch/*.kontrolle.json, k4-plus-inventar.test.js.
- src applicatif = prod : aucun fichier hors src/__tests__ ne diffère.
- App.jsx, roles.js, styles.js intacts.
- ESLint du banc touché : 0.

## Régénérations
| fichier | constat |
|---|---|
| kontrolle.json ×6 | Comparés à la prod en ignorant les numéros de ligne et les dates (sondes/cmp-regen.mjs) : IDENTIQUES. `kontrollen.mjs` relancé sur la tête : 0 écart. |
| LIENS-LAUF-4.json | Le contenu diffère de celui de la prod (+386 Ko normalisés), mais `liens.mjs` relancé sur la tête rend le fichier commité à l'identique (seul `erzeugtAm` change). `--plan --controle` EXIT 0. Le diff est donc la mise à jour fidèle d'un artefact périmé dans la prod, pas une édition à la main. |

## K4-PLUS
`MaEinreichen.jsx:47-50` : le bouton « ＋ Einreichen » fait seulement `setOffen(o=>!o)`.
La Wahl referme le panneau et appelle `oeffneEinreichen` (MaChatSchichten.jsx:144-152), qui fait l'une des trois choses suivantes :
- ouvrir le formulaire confié par App.jsx ;
- ouvrir le fil d'Abteilung (setAktiv) ;
- afficher une erreur.
Aucune écriture → ZUSTAND exact.

## Rouges (TZ=Europe/Berlin), prod 52cdafb16 → tête
| banc | prod | tête | statut |
|---|---|---|---|
| k4-plus-inventar | 1 rouge | 3/3 | corrigé |
| lauf4/kontrollen | 1 rouge | 10/10 | corrigé |
| lauf4/liens | 1 rouge | 11/11 | corrigé |
| design.schrift-einheitlich | 1 rouge | 1 rouge | HÉRITÉ, confirmé |
| wortlaut-444-dispo-uniformitaet | 1 rouge | 1 rouge | HÉRITÉ, confirmé |
| audit-knopf-ohne-grund | 1 rouge | 1 rouge | HÉRITÉ, confirmé |

## R7 (t26) de la tête 1
- aa4e7e63eb est ancêtre de la prod 52cdafb16 : la tête 1 est déployée.
- A a confirmé R7 par une lecture de la prod (bus hbq8 : « 209800, 209810 et 209950 y sont »).
- Le banc t26 n'est pas touché par la tête 2. R7 est clos.
