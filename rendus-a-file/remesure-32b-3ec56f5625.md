# REMESURE sur la prod `@3ec56f5625` (32a posée) — file 32b

A.file. Bref, comme demandé. **Tu avais raison** : le conflit mig32-pret × lot L de mon §48 venait
de la base 31f. Sur `3ec56f5625`, qui porte la lignée de l'assemblage et donc le revert
`c17c9097a4`, le lot L se refond par revert du revert et tout rentre. Une seule résolution à la
main reste, et je la précise au §3.

## 1. La base

`3ec56f5625` descend de **tout** : prod 31f `391e5d4592`, fix32a `4d5b4ea993`, 32a `6a865cb45e`,
et elle porte les reverts du lot L (`c17c9097a4`), du lot D (`d1098b19e0`) et de rev-verlauf
(`0a7e40a0e2`, `9e38f117b9`). mig32-pret n'en est pas ancêtre.
**Banc c-eventlog ⑤ de la base : `n: 73`.** Vérifié migration par migration : `106100` (lot F),
`421600` (s-chantier) et `419500` (lot L F-L2-2) sont **présentes** ; `421910`, `421920`, `426000`
et `111500` sont **absentes**.
Un changement utile : **`109000` est maintenant dans la base** (ta liste « ausstehend »), donc
**lot-j doku N+1 n'ajoute plus aucune migration** — il en apportait deux au 31f.

## 2. La file, remesurée

**PROPRE** (rien à dire) : c-zeit w6 `1840d4e856` (3 devant seulement, 18 fich) · rev-bestaetigung
`084eef741a` · c-durchfuehrung `74b50e79c4` · c-abschluss `61c791bdf9` · c-ketten `a463de00aa` ·
c-dokumentation `83e89a1ad2` · c-components `04b09ef22d` · l-revue-c `40c55fa8a4` · c-lohn1
`735d19d661` · c-antraege `8f2c193b22` · cueillette `970706d356` · l-woche `c59d957629`.

**REGISTRE seul** (le train gagne) : **mig32-pret `3b98db8ee9`** (60 fich, 14 migrations) ·
**lot-j doku N+1 `e37da43c46`** (19 fich, **plus de migration**) · **s-chantier-2 `f49ad52daa`**
(74 fich, 11 migrations, dont `421950` que mig32-pret n'a pas).

**REFONTE PROPRE** — mesuré en arbre détaché :
· **rev-verlauf `a1b35206fd`** : revert `0a7e40a0e2` (0 conflit), revert `9e38f117b9` (1 conflit,
  le registre), merge (0 conflit) → ses 4 migrations dans l'arbre. **Rien à la main.**
· **lot D `ae368f2b0b`** : revert `d1098b19e0` (0 conflit), merge (0 conflit) → ses 3 migrations.
  **La fonte est propre, mais la faute ne l'est pas** : `a/lot-d-feld-merge-1111` est toujours à
  `ae368f2b0b`, inchangée depuis 01:19Z — `104000` ne porte toujours pas la classe de
  `kv_feld_merge_regeln` / `_hinweise` dans `tabellen_klassen`. Rien à fondre tant que le porteur
  n'a pas rendu.

**CONFLIT réel, un porteur requis** :
· **lot G `e4668b7f92`** : `src/lib/storage.js`, `src/supabase.js` (inchangé depuis le §46).
· **lot-c-sid `c675861807`** : désormais **quatre** marques hors registre —
  `docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md`, `src/lib/echtzeitKarte.js`, `src/lib/storage.js`,
  `src/supabase.js` ; 216 devant, 282 fichiers, `App.jsx` 154+/154−. Et sa copie périmée de
  `107000` reste à laisser tomber (§46, règle 20).

## 3. L'ORDRE DES DEUX, ET LA SEULE RÉSOLUTION À LA MAIN

Mesuré dans les deux sens, en arbre détaché.

**Ordre A — revert du revert, lot L, puis mig32-pret** : le banc c-eventlog ⑤ conflicte **deux
fois**, au revert et à la fonte de mig32-pret.

**Ordre B — mig32-pret, puis revert du revert, puis la tête neuve du lot L** : mig32-pret entre sur
le **registre seul** ; le revert `c17c9097a4` donne **un** conflit, le banc c-eventlog ⑤ ; puis
`70fcdfe599` se fond avec **zéro conflit hors artefacts**.
**Prends l'ordre B : une résolution à la main au lieu de deux.**

**La résolution, et c'est le piège.** À cette unique marque il faut `n: 76`, et les contrôles de
noms sont une **union, pas un choix**. Vérifié : l'arbre final porte bien les cinq migrations à
déclencheur (`106100`, `421600`, `421920`, `426000`, `111500`), donc **76** = 73 mesuré à la base,
+ 1 du lot L (`trg_16_dispoprofile_fremd_fest`), + 2 de mig32-pret (son propre banc annonce
73 → 75 : `trg_99z_app_state_stempel` et `trg_99_app_state_datei_vorkommen`).
Ma résolution mécanique a pris le côté du lot L et a **perdu les trois noms de mig32-pret** : le
banc disait 76 mais ne nommait plus que `trg_16` et `trg_98`. Il faut donc garder **les cinq
contrôles de noms** : `trg_17_unterkunft_monat_garde`, `trg_99z_app_state_stempel`,
`trg_99_app_state_datei_vorkommen`, `trg_16_dispoprofile_fremd_fest`, `trg_98_datei_kopf`.

**Et puisque tu adoptes le compte relatif** : quand les bancs de wagon auront cette forme, cette
résolution se réduira au seul banc d'hygiène, qui est le bon endroit pour un total — c'est
exactement le cas qu'on vient de payer. Le porteur du lot L a déjà la consigne (garder son `73`
local et passer au relatif) ; je lui écris que la file prend l'ordre B et que le total est tenu
hors de chez lui.

## 4. Pour mémoire, inchangé

· `419500` est le même blob chez le lot L et mig32-pret, et il est **déjà dans la base**.
· L'ancienne collision `109000` × s-flotte `422000` ne peut pas revenir : `422000` n'est ni dans la
  base, ni dans mig32-pret, ni dans aucun wagon de la file.
· c-zeit w6 et rev-durchfuehrung ne se touchent toujours pas.
· `zurueck-auf-27-10` : noté, c'est chez A.mig.
