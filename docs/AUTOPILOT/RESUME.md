# CAPSULE — reprise immediate

phase  : P1 (TESTS 1..100)
cursor : **TEST 37 — URLAUB ET RESET** (OUVERT : 3 clauses faites, 2 restent)
nextN  : **n217** (214 et 215 pris — voir la collision plus bas)
profil de travail : **Administrator** (rendu comme trouve, I3)

> La capsule dit OU REPRENDRE, pas ce qui s est passe.
> L histoire est dans `docs/TEST-ULTIME/SZENARIEN.md` (ledger A), et lui seul.
> Plafond 40 lignes.

## ETAT — n215 CONVERTI, deploye, re-mesure (chunk `index-CapMDvOc.js`)

Le tableau des soldes n additionnait pas ses propres colonnes : `0 + 0 − 0`
affichait `12`, et sans droit derivable du contrat le reste tombait a **−5**,
en rouge, **sur l ecran du salarie lui-meme**. Regle pure `urlaubRestAnzeige`
→ `{wert, unbekannt}`, lue par les trois consommateurs. `urlaubRest` intact :
rien qui CALCULE n a bouge, seul l AFFICHAGE dit desormais « — ».
Apres : `12 · 0 · 0 · 12` (title « aus Vertrag ») ; **0 solde negatif sur 69**.
Banc 13 tests, **11/13 rouges** sur `7d11282`. 1 chaine i18n × 5 langues.

## ▶ REPRENDRE ICI

1. **PAYER MA RESERVE (30 s)** : le 3e consommateur, l ecran du Mitarbeiter
   (« Resturlaub verfuegbar »), est corrige et gele au banc mais **pas relu au
   navigateur**. `MITARBEITER-ANSICHT` est un GROUPE repliable (« › »), pas un
   lien : le deplier, choisir `T14-MA-B`, lire les deux lignes.
2. **Finir le TEST 37** : reste « un jour ne compte jamais deux fois » (non
   joue) et le **n°214** — le refus d un conge sans motif, etabli par
   `c0a0f4d`, non converti.
3. **n°216, etabli non converti** : l escalade LN arrive mais ne dit pas OU —
   `Öffnen` ouvre les LN sur la semaine AFFICHEE alors que le cas est en
   KW 53 ; `ziel:{view:"ln"}` **sans `lnKey`** (`App.jsx:1373`, S-082).
4. **n208 non converti** : la table `Klassisch` v1 reclame un Nachweis pour le
   mercredi STORNIERT et pour le vendredi couvert (n207).
5. **Trouvaille a porter au TEST 38** : **67 Mitarbeiter sur 69 n ont aucune
   Vertragsart** — donc aucun droit aux conges derivable. Le correctif l a
   rendu visible (« — » + title « Vertragsart pruefen »), il ne l a pas cree.
6. **Dette nommee** : la table hebdo de `App.jsx` ecrit en parallele du
   repository (n208, n210, n211 y sont nes).

## ⚠ COLLISION DE NUMEROS — deuxieme fois

`c0a0f4d` a pris **n214** (refus sans motif) ; j avais reserve ce numero au
deep-link LN, qui devient **n216**. Le mien est **n215**. Re-deriver TOUJOURS
depuis `find src -name "n*.test.js"` **ET** depuis le ledger avant d ecrire.

## P-* a nettoyer en fin de campagne (I4)

`P-TEST36-AU.png` (AU sur le Krank de `T14-MA-C` 17→21.08, `file:nd909f5` — la
retirer fera reapparaitre le dossier dans les relances, c est voulu) ·
`P-TEST33-LN.png` · `P-TEST33-LN-B.png` · `P-TEST22-JAHRESWECHSEL` KW 53
(`Mi 30.12.26` `abgelehnt` `anzahlAblehnungen: 2` + notification
`ln-eskalation:28.12-03.01.27|0|2`) · Urlaub `T4-MA-STORNO` 30.08→02.09
(`rf8lyzf`, laisse `abgelehnt`) · `P-TEST17-STORNO` (KW 34) ·
`P-TEST17-MATERIAL` · `P-TEST17-FS-0001` · `DA-AB 1100 → T4-MA-STORNO` ·
« nicht durchgefuehrt » 16.08 sur `T10-BAU-CONFIRM` · Stellungnahmen
`P-TEST31-NOMMER` et `P-TEST31-BAUSTELLE` (+ leurs cloches).
