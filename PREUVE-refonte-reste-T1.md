# PREUVE refonte-reste — T1 (C.rel-css, 07.11 ~09:20Z)

Tête 85d11f363 (coord/refonte-reste, base k3/deploy-t24d 39f14f7cc). VERDICT : ACCEPTÉ, 1 mineur. Avis perf a20833299 « NE PAS GARDER » : CONFIRMÉ.

## b3 (5 cherry-picks)
- Les patch-id --stable diffèrent pour 4 sur 5 (contexte). Les lignes +/- de chaque paire sont identiques : f7bed03eb=75336c230, 2036edf37=f7ef06f3f, bbbe5be46=cfc12c9c4, dc4520e50=1414aae2f (0 ligne d'écart) ; ef325f82e=73471023e (même patch-id ab64cd8e0c26).
- Bancs du lot contrastes-coordinateur + correctif-coordinateur-b : 86/86.

## a3 points 1 et 3 (85d11f363)
- kopf.js : --rf-kopf-unten (2 niveaux : tap+sp3+1 ; 3 niveaux : +37), .schirm-kopf/.ze-filter collés sous l'en-tête (z 14), lnd-kopf/lnd-filter non collants, lnd-file et lnp-vorschau sous l'en-tête, barre démo 52 px. Point 3 : qm.js .amp et controlling.js .wis sans compensation de date vide. Point 2 non repris (contredit ebb17069e) : décision juste.
- Mesure navigateur (messen.cjs du lot, ?dev=dispo, GF, 67 vues, 1440, fil 2 et 3 niveaux, défilement 0/700, 268 mesures) :
  · tête : FAIL=10 (.wis-kopf et cellules .r/.b collées à gauche ; restes annoncés par B.r1) ;
  · Ma (sans .schirm-kopf top/z 14) : FAIL=24, « recouvert » mbt, tut-anstoss, nbell, nav-faden-teil → TUÉ ;
  · Mb (compensation .datum-feld.leer remise dans qm.js) : FAIL=18, « date vide amp fontSize/paddingLeft » → TUÉ.
- Invariants App.jsx 22520 / roles.js 1901 / styles.js 21440.
- Voisins (6 bancs qui lisent refonte/) : 45/47. Les 2 rouges (schrift-einheitlich, wortlaut-444 digue) ont un détail identique à l'octet sur 39f14f7cc nu.
- Portes : liens 0 · refus-motif-leer 0 · ESLint refonte/ 0 · build 0.
- merge-tree : base 0 ; coord/css-mobile-t25 0 ; coord/hotfix-logo-statique-50fb 0. Conflits seulement avec les branches sources périmées du 06.11 matin (refonte-fix-*, h3-gate-gf1/2, train21-wip), sur vite.config.js et dispo.js/kopf.js, que ce lot remplace.

## Mineur
- m1 .wis-kopf (Wirtschaft) colle encore à 0 sous un fil à 3 niveaux (simulé). B.r1 l'a laissé tel quel, faute de fil réel. Pré-existant, hors inventaire de a3. À vérifier sur un vrai fil à 3 niveaux.

## Avis perf a20833299 (+4259c31c9, 58a20d623), non fusionné
- Rejoué sur 39f14f7cc : bancs perf-0511 (projektion + lecteurs) ROUGES, 5 tests (le garde des lecteurs est déjà faux sur le train 24).
- Gain annoncé : −5 % de transfert, ≈ −0,17 s, sur le seul écran Diagnose (master/QM). Le build diverge des bancs, et le seul garde est déjà rouge. CONFIRMÉ : NE PAS GARDER. Si besoin un jour, alléger les registres à la source.
