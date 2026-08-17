# CAPSULE — reprise immediate

phase  : P1 (TESTS 1..100)
cursor : **TEST 39 — SCHULUNGEN, PSA ET MEDICAL** (OUVERT : ecran 1 fait,
         n218 converti ; RESTENT echeance/rappel Schulungen + PSA + medical)
nextN  : **n219**
profil de travail : **Administrator** (rendu comme trouve, I3)
pane   : tab `seed` — TOUJOURS verifier l origin au premier geste d un wake

> La capsule dit OU REPRENDRE, pas ce qui s est passe.
> L histoire est dans `docs/TEST-ULTIME/SZENARIEN.md` (ledger A), et lui seul.

## ETAT — n218 CONVERTI, deploye, chunk `index-DafR0AhY.js`

L id nu d un Mitarbeiter supprime s affichait tel quel (« 22zxqsj » dans
la table Schulungen). Fait `maFehlt` en logique, huit ecrans disent
« <id> · nicht mehr vorhanden » (chaine preexistante ×5). Banc 10 tests,
rouge-avant 9/10. Re-mesure : la table dit le trou, voisins intacts.

## ▶ REPRENDRE ICI — suite du TEST 39

1. **Schulungen — echeance + rappel** : l enrichissement lit `s.ablaufAm`
   que le FORMULAIRE (Thema/MA/Von/Bis/Kosten/Bezahlt/Notiz) ne saisit
   jamais -> soupcon de declencheur manquant sur le rappel. Verifier aussi
   le chip « kommend » et la cloche.
2. **PSA & Kleidung** : attribution, commande, livraison, stock, couts ->
   statistique (le 27b-D8 couvre le banc ; JOUER a l ecran).
3. **Medizinische Unterlagen — qui voit quoi** : acces logge cable (n74,
   27b-D3) ; jouer le QUI par profil (au moins un profil qui ne DOIT PAS
   voir : Einsatzleitung ? Teamleiter ?) — I3 : annoncer et restaurer.
4. **n216 non converti** : escalade LN sans `lnKey` (`App.jsx:1373`, S-082).
5. **n208 non converti** : table `Klassisch` v1 (mercredi STORNIERT,
   vendredi couvert — n207).

## P-* a nettoyer en fin de campagne (I4)

Docs soft-deleted `2f9b98bb`+`5fd507b4` (T14-MA-C) · Antrag
`a1786940168455` (T14-MA-B, storniert, 0) · `P-TEST36-AU.png`
(`file:nd909f5`) · `P-TEST33-LN.png` · `P-TEST33-LN-B.png` ·
`P-TEST22-JAHRESWECHSEL` KW 53 (+notification ln-eskalation) · Urlaub
`T4-MA-STORNO` 30.08→02.09 (`rf8lyzf`) · `P-TEST17-STORNO` (KW 34) ·
`P-TEST17-MATERIAL` · `P-TEST17-FS-0001` · `DA-AB 1100 → T4-MA-STORNO` ·
« nicht durchgefuehrt » 16.08 `T10-BAU-CONFIRM` · Stellungnahmen
`P-TEST31-NOMMER` + `P-TEST31-BAUSTELLE`.
