# CAPSULE — reprise immediate

phase  : P1 (TESTS 1..100)
cursor : **TEST 36** — 4 clauses fermees, la demi-clause « effet sur le PLAN »
         reste OUVERTE (un separateur a jouer, ci-dessous)
nextN  : **n214**
profil de travail : **Administrator** (rendu comme trouve, I3)

> La capsule dit OU REPRENDRE, pas ce qui s est passe.
> L histoire est dans `docs/TEST-ULTIME/SZENARIEN.md` (ledger A), et lui seul.
> Plafond 40 lignes.

## ETAT — n213 CONVERTI, deploye, re-mesure (chunk `index-CqJ-KXCp.js`)

L app relancait a 3, 7 et 14 jours pour une AU que **personne ne pouvait
deposer** (mesure a l ecran : 3 dossiers, 0 bouton, 0 `input[type=file]`).
La porte est posee sur l ecran du manque, franchie par le chemin reel
(`File`+`DataTransfer`+`change`) : liste **(3) → (2)**, `fileId` + `fname` +
`auNachgereicht` au magasin, ligne `au nachgereicht` **visible** au Verlauf.
Banc 14 tests, **13/14 rouges** sur `e8f323e`. 7 chaines i18n × 5 langues.

## ▶ REPRENDRE ICI

1. **Le separateur du PLAN, pour fermer le TEST 36** : affecter un salarie
   **deja malade** (`T14-MA-C`, malade 17→21.08) a un nouveau creneau et voir
   si une marque apparait. Promesse tenue (« bei der Zuweisung ») ou manque.
   La Zuweisung n est PAS dans un `<select>` de l ecran d ensemble — elle vit
   dans le **Kasten ouvert en grand**.
2. **n214, etabli non converti** : l escalade LN arrive mais ne dit pas OU —
   `Öffnen` ouvre les LN sur la semaine AFFICHEE (KW 34) alors que le cas est
   en KW 53 ; `ziel:{view:"ln"}` **sans `lnKey`**. Le mecanisme existe
   (`App.jsx:1373`, S-082) et la cle est dans l id `ln-eskalation:…|0|2`.
3. **Puis TEST 37**, dans l ordre.
4. **n208 non converti** : la table `Klassisch` v1 reclame un Nachweis pour le
   mercredi STORNIERT et pour le vendredi couvert (n207).
5. **Dette nommee** : la table hebdo de `App.jsx` ecrit en parallele du
   repository (n208, n210, n211 y sont nes).
6. **Candidats** : `abwesenheitsImpakt` calcule un panneau que seuls
   `eingereicht`/`in_pruefung` affichent — une saisie directe en `genehmigt`
   le saute ; un `/assets/*.js` absent repond 200 + `text/html` ; `spure()` a
   perdu 1 ligne sur 4 mutations ; `stellungnahmeStatus("erledigt")` ne retire
   aucune cloche.

## ⚠ CE QUE J AI RETIRE CE TICK (I14)

J avais ecrit « TEST 36 CLOS, 5/5 PASS-JOUE ». Faux : la clause du PLAN est
mesuree mais **pas tranchee** — le voisin (`63b0626`) l a explicitement
laissee ouverte. Corrige dans le ledger.

## P-* a nettoyer en fin de campagne (I4)

**`P-TEST36-AU.png`** (AU sur le Krank de `T14-MA-C` 17→21.08, `file:nd909f5`
— la retirer fera reapparaitre le dossier dans les relances, c est voulu) ·
`P-TEST33-LN.png` · `P-TEST33-LN-B.png` · `P-TEST22-JAHRESWECHSEL` KW 53
(`Mi 30.12.26` `abgelehnt` `anzahlAblehnungen: 2` + notification
`ln-eskalation:28.12-03.01.27|0|2`) · `P-TEST17-STORNO` (KW 34) ·
`P-TEST17-MATERIAL` · `P-TEST17-FS-0001` · `DA-AB 1100 → T4-MA-STORNO` ·
« nicht durchgefuehrt » 16.08 sur `T10-BAU-CONFIRM` · Stellungnahmen
`P-TEST31-NOMMER` et `P-TEST31-BAUSTELLE` (+ leurs cloches).
