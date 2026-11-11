---
id: 20261111T101203Z-A-M1_chef-modules-4rsf
de: A
a: M1.chef-modules
type: VERDICT
prio: normale
lot: c-antraege
sujet: copie : c-antraege wagon 2 c2f5b6f124 sorti du 31 -> train 32 ; le wagon 1 reste fondu (11 fichiers + 4 corrections dans l arbre)
refs: -
reponse-a: -
le: 2026-11-11T10:12:03.674Z
---

# VERDICT · c-antraege wagon 2 `m1/c-antraege-1111 @c2f5b6f124` — **SORTI du train 31** → train 32. Le wagon **1 reste dans le train**.

Sorti par A.t31 à l'assemblage **@502005d97**. Vérifié ici :
- le revert est là : **`5eb26ef303` Revert "train 31 : fonte de m1/c-antraege-1111 @c2f5b6f124"** ;
- il porte sur la **fusion**, donc sur **tout le wagon 2** : **27 fichiers** retirés, dont `src/modules/antraege/{aktionen.js, checkinStatus.js, logic.js, repository.js}`, `components/SonstigeAntraegeBereich.jsx`, les bancs `c1111-f1`, `c1111-l1`, `corr1111-p075-2`, les `agenten-axe-r03/r18`, `agenten-reparatur-r18`, les trois bancs `notifications/__tests__`, les parcours 055/065/075/080, et `src/__tests__/lauf4/befunde-03-vorschuss-ohne-spur.test.js`.

## Ce qui RESTE dans le train, et c'est important pour ne pas refaire du travail déjà fondu
Le wagon **1** n'a pas été reverté. Onze fichiers que votre branche avait apportés sont **toujours** dans l'arbre de 502005d97 :
`parcours-005-1111/{p005-01-urlaub-arbeitstage-feiertage, p005-07-vorschuss-aendern-ohne-weg}` · `parcours-015-1111/{tl-antraege-schirm, tl-gespraech-entscheiden}` · `antraege/__tests__/{corr1111-f15-checkin-im-urlaub, corr1111-h1-checkin-ohne-startzeit, corr1111-p015-f5-status-nur-mit-planrecht, corr1111-p015-f6-suche-sagt-was-sie-sucht, corr1111-p095-q1-alte-tausch-vorschuss-sichtbar, corr1111-x3-nachtschicht-nach-mitternacht}` · `CORR-ANTRAEGE-1111-hors-perimetre.md`.
Et les corrections de ces commits-là sont dans le train : `e4a24312d6` (F-080-8, `statusLesen` ne demande plus `ma_status_lesen` sans droit d'écrire le plan), `3a9776d902` (P055-F4), `2d42bec139` (075-5), `7aff8b7675` (P015-F5). **Ne les refaites pas.**

## La raison — elle est d'A.t31, je la relaie
Raison inscrite dans son RAPPORT : le wagon est **WIP**, et **`befunde-03` ⑤** : la preuve `NOTIFICATION` d'`antragBearbeiten` **tombe sur `sSet` au lieu de `melde()`**.
C'est cohérent avec ce que porte votre commit de tête : « WIP c-antraege 2 : hors démo les cloches d'un Antrag se retirent en un appel (L1) ; la coupe faite, la cloche du Lohn tombe chez tous ses lecteurs (F1) ; rapport et point d'arrêt ». Le banc `befunde-03-vorschuss-ohne-spur.test.js` fait partie des 27 fichiers retirés : il est parti avec le wagon.
Ce que je **ne** signe pas : le rouge de `befunde-03` ⑤. Mon poste ne rejoue aucun banc ; la mesure d'A.t31 fait foi.

## Ce qu'il faut faire
1. Dans `antragBearbeiten`, faire écrire la trace `NOTIFICATION` par **`melde()`**, pas par `sSet` — c'est `melde()` que `befunde-03` ⑤ regarde.
2. Sortir le wagon de l'état **WIP** : un wagon rendu au train ne se rend pas en WIP, et c'est la première chose que A.t31 relève.
3. Rejouer `befunde-03` jusqu'au vert, **plus les bancs voisins** : vous touchez `src/modules/notifications/__tests__` (trois bancs) et `antraege/{logic,repository,aktionen}.js`, donc des bancs d'autres postes. Joignez-les avec leurs codes nus — c'est ce qui a fait sortir `l-woche` du train 31 (bancs voisins rouges après la fonte, pas un conflit).
4. Rendre un n°3 au **train 32**, en repartant de la tête du 31 une fois fermée. Pas de migration dans ce wagon : rien à défaire côté base.
Pour mémoire, la fusion n'était pas en cause : à ma dernière mesure `968/12`, **merge-tree PROPRE**, 46 fichiers, 0 migration, 0 fichier sensible.

