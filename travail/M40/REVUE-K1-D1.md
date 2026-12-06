# REVUE K1 — D1 (m10/c-d1-abruf-1204)

- **SHA relu : `a436ae41f5`** (« R17-D1-pret », inbox/M3/20261206T024231Z), en avance rapide, merges seulement. La prod du journal est le front **c760c9b893** (C posée à 02:14Z), contenue.
- Relectrice indépendante K1 : je n'ai écrit ni D1, ni D1-113, ni ses fusions. Rien n'a été corrigé ni poussé sur la branche relue.
- Périmètre (D136 : une seule relecture, sur la tête finale) :
  - ce que D1 apporte par rapport à la prod (c'est-à-dire après la refusion de la C finale, D66) ;
  - ce qui a changé depuis la dernière tête dont le code a été relu (01b5dd1585 : D1 GO puis D1-113 GO, R17) ;
  - les fusions (R17 : C c692460e37, 07257f7ae9, sur train25, b018cd7460, b715f41bc6, c760c9b893 ; prod 08fbe1140e, 92fc1205c6, train24).

## Verdict : **GO**

## Constats
**K1-D1-1 (OK) : 137 A et D66.** La tête contient C **c760c9b893** (prod), et donc train27, train25b et l'int6. La refusion de la C finale est faite. Mes bancs ont tourné sur la tête.

**K1-D1-2 (OK) : par rapport à la prod, D1 n'apporte que ses propres fichiers.** `git diff c760c9b893 a436ae41f5` donne 8 fichiers :
- `src/lib/lv/lnAbrufTabelle.js` et 3 bancs (`ln-abruf-vorschlag-1204`, `-aus`, `-pglite`), tous neufs et **identiques à l'octet à 01b5dd1585**, la tête dont le code a été relu ;
- la fiche `docs/schalter/projekte-ln-abruf-vorschlag-1204.md` (neuve). Depuis 01b5dd1585, elle ne gagne qu'**une phrase** (f9c4dbad32, décision 123 R2 : une ZSS dont la position du groupe gagnant manque au LV reste « zuzuordnen », jamais attribuée par devinette) ;
- `ETAT-CIBLE.md` : +1 ligne (la clé client `projekte:ln_abruf_vorschlag_1204`) ;
- LIENS-LAUF-4/PLAN, régénérés par les générateurs (D61).
Les fusions n'ont donc rien introduit d'autre. Il n'y a **aucune migration, aucune edge, aucun intouchable** (App.jsx, styles.js, roles.js, AuthGate.jsx, CSS commun, lohn.js), et repository.js est celui de C.

**K1-D1-3 (OK) : effet en prod nul à la pose.** **Rien n'importe `lnAbrufTabelle.js`** en dehors des bancs (grep sur src/). La clé client `projekte:ln_abruf_vorschlag_1204` est livrée AUS. Le module est pur : il ne lit ni n'écrit rien, et ne touche à aucun calcul de paie. 137 B et C sont sans objet côté SQL. Les corps des 2 fonctions de C (0bb10576…, 5e49a5b0…) ne sont pas touchés.

**K1-D1-4 (OK) : rouges voisins, préexistants.** Bancs voisins C/Offenbach (19 fichiers) : **5 rouges**, les mêmes noms en UTC et en Berlin. Ce sont les spécifications de défauts `offenbach-mail-1204-defauts-pglite` (D-C3-5, D-C3-6, D-C3-10) et `-defauts-schirm` (D-C3-8 ×2). **Rejoués sur la prod pure c760c9b893 : les mêmes 5 rouges, en UTC et en Berlin.** D1 n'en cause aucun : ce sont les rouges voulus de C (défauts écrits avant leur correction).

**K1-D1-5 (transmis, hors D1) :** R17 signale `tagesbericht/hotfix-zwilling-name-aus-1205` rouge depuis minuit sur toutes les têtes, prod comprise. D'après R17, la cause est l'horloge : un composant de TagesberichteTeam lit la date du jour malgré `HEUTE`. Je ne l'ai pas rejoué (hors périmètre). Il est à attribuer au porteur du hotfix Zwilling-Name.

## Bancs K1 sur a436ae41f5 (`--maxWorkers=1`, UTC PUIS Europe/Berlin)
- Bancs de D1 et t12 (4 fichiers) : **75/75 UTC ; 75/75 Berlin**.
- Voisins C/Offenbach (19 fichiers, hors navigateur) : 177 verts + 5 « expected fail » + 5 rouges, identiques à la prod (K1-D1-4), en UTC et en Berlin.
- kontrollen --pruefen : rc 0 en UTC et en Berlin.
- db-manifest vergleich : **0 écart** (3249 acceptés).
- Build D70 : **140 assets**, 0 sous-domaine de projet dans dist/ ; dist/ supprimé, jamais commité.
- Je n'ai pas rejoué : le passage de R17 sur 10221 tests. Je reprends ses chiffres pour le reste.

## Clé (je n'allume rien)
`projekte:ln_abruf_vorschlag_1204` : client, AUS à la livraison, à allumer après les clés de C (commandes dans travail/M10/GRAND-CHANTIER/C/d1-pret-r17.md). Allumée seule, elle reste sans effet tant qu'aucun écran n'appelle le module : l'accrochage aux écrans (M11/M13) est « pour arbitrage M3 » dans d1-abruf.md.
