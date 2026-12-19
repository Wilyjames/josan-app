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

## Mise à jour : la tête est à f5b5566928 (hotfix3, hotfix4)

Sur f5b5566928, `ansicht/vergleich.js` a aussi grandi : base 58 → **65** (`split("\n")`) par prod hotfix3 ef2a07438c / hotfix4 0cf942c777
(règle Geld sur la copie). choixWelt.js = 87 ; les 6 autres = base.

- `03-tete-f5b5566928.patch` : choixWelt.js = 87 ET vergleich.js = 65 (remplace 01 sur cette tête ; avec ecran-choix rafraîchi : choixWelt = 89).
- Preuve sur f5b5566928 : sans patch 2 rouges (⑥ lignes + ci-dessous) ; avec 03 : ⑥ VERT en UTC et Europe/Berlin, reste **1 rouge**.
- Rouge restant, HORS de ce patch : « Vergleich, choix, préférences, deckungUndMachbarkeit, Karte : même sortie » (rendu AUS de
  V2Vergleich ≠ base après hotfix3/hotfix4). → BESOIN COMPTE 1 (propriétaire de hotfix3/4) : la clé AUS du banc fermeture n'est plus à l'octet.
