# CAPSULE — reprise immediate

phase  : P1 (TESTS 1..100)
cursor : **TEST 37** — 34, 35 et 36 sont clos (35/36 par un tick voisin)
nextN  : **n213**
profil de travail : **Administrator** (rendu comme trouve, I3)

> La capsule dit OU REPRENDRE, pas ce qui s est passe.
> L histoire est dans `docs/TEST-ULTIME/SZENARIEN.md` (ledger A), et lui seul.
> Plafond 40 lignes.

## ETAT — TEST 34 CLOS, 5 clauses sur 5, PASS-JOUE

Quatre defauts en sont nes : **n209** (verrou muet), **n210** (trace ecrite
pour personne), **n211** (le refus ne se comptait pas), **n212** (l escalade
manquait au radar de la Koordination). Tous deployes et re-mesures a l ecran.
Ma reserve « pas vu dans la cloche du Teamleiter » est **levee** : vue.

## ▶ REPRENDRE ICI

1. **n213, etabli et non converti** : l escalade arrive mais ne dit pas OU.
   `Öffnen` de la ligne rouge ouvre `Leistungsnachweise` sur la **semaine
   affichee** (KW 34) alors que le cas est en **KW 53** ; la notification
   porte `ziel:{view:"ln"}` **sans `lnKey`**. Le mecanisme existe deja
   (`App.jsx:1373`, S-082 « ouvre PRECISEMENT le LN ») et la cle est deja
   dans l id `ln-eskalation:28.12-03.01.27|0|2`. Meme famille que n205.
2. **Puis TEST 37**, dans l ordre.
3. **n208 toujours non converti** : la table `Klassisch` v1 reclame un
   Nachweis pour le mercredi STORNIERT et pour le vendredi couvert (n207).
4. **Dette nommee** : la table hebdo de `App.jsx` ecrit en parallele du
   repository — n208, n210, n211 y sont nes. Cure = router ses ecritures par
   `lnManagementRepository` et resynchroniser `lnState`.
5. **Candidats** : un `/assets/*.js` absent repond 200 + `text/html` ;
   `spure()` a perdu 1 ligne sur 4 mutations de bareme ;
   `stellungnahmeStatus("erledigt")` ne retire aucune cloche ;
   `{tt(e.text)}` sur un texte construit (`koordination` radar) ne peut pas
   trouver de cle — a verifier en francais avant d en faire un defaut.

## ⚠ COMMITS DU n°212 — deviation ecrite, pas cachee

Le code, le banc et le ledger du n°212 ont ete emportes par le `git add -A`
d un tick voisin dans `a8fbf0f` (« TEST 36 ») puis `c792ef0`. Tout est sur
origin, vert et deploye, mais **« un defaut = un commit » n a pas ete tenu**
pour ce defaut. Historique laisse tel quel : le reecrire a deux ticks
concurrents ferait plus de degats que la deviation elle-meme.

## P-* a nettoyer en fin de campagne (I4)

`P-TEST33-LN.png` et `P-TEST33-LN-B.png` · `P-TEST22-JAHRESWECHSEL` KW 53
(`Mi 30.12.26` reste `abgelehnt` `anzahlAblehnungen: 2` + notification
`ln-eskalation:28.12-03.01.27|0|2`) · `P-TEST17-STORNO` (KW 34) ·
`P-TEST17-MATERIAL` · Fuehrerschein `P-TEST17-FS-0001` · `DA-AB 1100 →
T4-MA-STORNO` · disponibilite `T4-MA-STORNO` 20.08 · « nicht durchgefuehrt »
16.08 sur `T10-BAU-CONFIRM` · Stellungnahmen `P-TEST31-NOMMER` et
`P-TEST31-BAUSTELLE` (+ leurs cloches).
