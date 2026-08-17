# CAPSULE — reprise immediate

phase  : P1 (TESTS 1..100)
cursor : **TEST 37 — URLAUB ET RESET** (le 36 est CLOS, 5 clauses sur 5)
nextN  : **n214**
profil de travail : **Administrator** (rendu comme trouve, I3)

> La capsule dit OU REPRENDRE, pas ce qui s est passe.
> L histoire est dans `docs/TEST-ULTIME/SZENARIEN.md` (ledger A), et lui seul.
> Plafond 40 lignes.

## ETAT — TEST 36 CLOS, sans code touche ce tick

Le separateur du PLAN est joue : la promesse « Abwesende … werden **bei der
Zuweisung** markiert » est **TENUE**. Deux preuves a l ecran, KW 34,
`T4-MA-STORNO` (krank 20.08, `genehmigt`, planifie ce jour-la) :
· ecran d ensemble, panneau `Planungsqualität` : `1 × Krank`, avec
  `title = "Abwesenheit prüfen oder andere Person wählen — P-TEST17-STORNO
  Donnerstag"` ;
· **Kasten ouvert** (l ecran de la Zuweisung) : la ligne dont l `input` vaut
  `T4-MA-STORNO` porte une chip rouge **`KRANK!`**.
Avant ouverture : 8 `.wchip`, **aucune rouge**. Apres : 8
`input[list=k2-manames]`, **3 `.wchip.red`**. La marque n etait pas absente —
l ecran ou elle vit n etait pas ouvert.

## ▶ REPRENDRE ICI

1. **TEST 37 — URLAUB ET RESET** (spec `TEST-ULTIME-COMPLET.md:688`).
2. **n214, etabli non converti** : l escalade LN arrive mais ne dit pas OU —
   `Öffnen` ouvre les LN sur la semaine AFFICHEE (KW 34) alors que le cas est
   en KW 53 ; `ziel:{view:"ln"}` **sans `lnKey`**. Le mecanisme existe
   (`App.jsx:1373`, S-082), la cle est dans l id `ln-eskalation:…|0|2`.
3. **n208 non converti** : la table `Klassisch` v1 reclame un Nachweis pour le
   mercredi STORNIERT et pour le vendredi couvert (n207).
4. **Dette nommee** : la table hebdo de `App.jsx` ecrit en parallele du
   repository (n208, n210, n211 y sont nes).
5. **Candidats** : `abwesenheitsImpakt` calcule un panneau que seuls
   `eingereicht`/`in_pruefung` affichent ; le selecteur de candidats
   (`nichtFrei` + `grund`, `App.jsx:3238`) **non exerce** ; un `/assets/*.js`
   absent repond 200 + `text/html` ; `spure()` a perdu 1 ligne sur 4
   mutations ; `stellungnahmeStatus("erledigt")` ne retire aucune cloche.

## ⚠ LA LECON DU TICK — trois retractations sur UNE clause

Une mesure invalide ne devient pas vraie parce qu on avoue qu elle etait
invalide : il faut la REFAIRE. La 2e retractation avait corrige la methode et
**garde la conclusion**. Et : quand une promesse nomme un MOMENT (« bei der
Zuweisung »), aller sur l ecran de ce moment-la — chercher au mauvais moment
ressemble trait pour trait a une absence.

## P-* a nettoyer en fin de campagne (I4)

`P-TEST36-AU.png` (AU sur le Krank de `T14-MA-C` 17→21.08, `file:nd909f5` — la
retirer fera reapparaitre le dossier dans les relances, c est voulu) ·
`P-TEST33-LN.png` · `P-TEST33-LN-B.png` · `P-TEST22-JAHRESWECHSEL` KW 53
(`Mi 30.12.26` `abgelehnt` `anzahlAblehnungen: 2` + notification
`ln-eskalation:28.12-03.01.27|0|2`) · `P-TEST17-STORNO` (KW 34) ·
`P-TEST17-MATERIAL` · `P-TEST17-FS-0001` · `DA-AB 1100 → T4-MA-STORNO` ·
« nicht durchgefuehrt » 16.08 sur `T10-BAU-CONFIRM` · Stellungnahmen
`P-TEST31-NOMMER` et `P-TEST31-BAUSTELLE` (+ leurs cloches).
