# fermeture-1219 l.156 — compte de lignes de choixWelt.js (I144, COMPTE 2 pour le compte 1)

Banc : `src/modules/v2/ansicht/__tests__/fermeture-1219.test.jsx` ⑥ « aucune ligne ajoutée » compare 8 fichiers à la base
du lot fermeture (`BASIS = 712e099b4b`). Mesuré (`split("\n").length`) :

| fichier | base 712e099b4b | tête n @940486de62 | c2-int-ecran-choix @c9a22d4af1 |
|---|---|---|---|
| ansicht/choix/choixWelt.js | 85 | **87** (C2-ABWAEGUNG-RANG 4de90cd5d8 : +2) | **89** (+2 C2-ECRAN-CHOIX 7121bcc1ab) |
| les 7 autres (V2LageVoll, lage/modell, zeit/lage, vergleich, V2Vergleich, ressourcen, karte/modell) | = | = | = |

Le banc est donc ROUGE sur n sans aucun lot c2 posé (« expected 87 to be 85 »).
Correctif : une exception NOMMÉE au compte exact pour choixWelt.js seul ; les 7 autres restent comparés à la base. Aucune garde relâchée.

- `01-tete-n.patch` : choixWelt.js = 87 — à poser tant que c2-int-ecran-choix n'est pas posé.
- `02-apres-ecran-choix.patch` : choixWelt.js = 89 — à poser avec / après c2-int-ecran-choix (remplace 01).

Preuves (`--maxWorkers=1`, fichier seul) :

| arbre | patch | UTC | Europe/Berlin |
|---|---|---|---|
| n @940486de62 | 01 | 12/12 | 12/12 |
| n @940486de62 | 02 (contre-épreuve) | 1 rouge | — |
| c2-int-ecran-choix @c9a22d4af1 | 02 | 12/12 | 12/12 |
| c2-int-ecran-choix @c9a22d4af1 | 01 (contre-épreuve) | 1 rouge | — |

Application : `git apply docs/plan-1217/compte2/besoins/integration/fermeture-compte/0X-….patch` (un seul des deux).
