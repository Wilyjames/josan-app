# CAPSULE — reprise immediate

phase  : P1 (TESTS 1..100)
cursor : **TEST 31 — NOTATION & STELLUNGNAHME : OUVERT**
nextN  : **n205**
profil de travail : **Administrator** (rendu comme trouve, I3)

> La capsule dit OU REPRENDRE, pas ce qui s est passe.
> L histoire est dans `docs/TEST-ULTIME/SZENARIEN.md` (ledger A), et lui seul.
> Plafond 40 lignes.

## ✅ n203 + n204 — detail au ledger A

n203 (deploye, `index-C7BzTCEn.js`) : la faute ne se constate plus sans motif.
n204 : le RETOUR ne reprenait rien — sa boite disait « 2× Stellungnahme
abgeschlossen » pendant que la Dispo affichait « 2 offen ». Quatre chemins
corriges. Banc : 6 echecs sur 9 sans le correctif, 9/9 avec.

## ⛔ UN SEUL CHANTIER DE CODE A LA FOIS, ET COMMIT TOT

Le 17.08, deux ticks ont travaille en meme temps sur
`notation/repository.js` et se sont detruits mutuellement (blocs et banc
effaces du disque, rien de commite). Voir I16.

## PROCHAIN GESTE

· TEST 31, clause restante : la **Stellungnahme demandee, sa reponse, son
  delai**. La demande PART (notif `stellungnahme_offen`, cible `tab:"antr"`),
  mais aucun module cote salarie ne porte de reponse ni de **Frist**. A JOUER
  a l ecran (MITARBEITER-ANSICHT > Antraege) avant de le nommer (P4).
· TEST 31, clause restante : l **effet de la note sur l assistant de
  planification** (`hinweiseFuerPersonen`, `App.jsx:3154`).
Sur qui : **`T4-MA-STORNO`** — jamais un vrai salarie (I2).

## INSTRUMENT — quatre pieges payes

1. **`resize_window{1280x900}` AU BOOT** : a 403 px l app rend sa mise en
   page MOBILE, tiroir hors ecran. Seule la CAPTURE meurt si le panneau est
   masque ; le DOM, le menu et le pont vivent.
2. **La notification de tache donne le code du DERNIER maillon** (`echo`),
   donc toujours 0. Lire le FICHIER `exit`.
2bis. **Vitest rend 0 quand un fichier tombe A L IMPORT** — aucun de ses
   tests n a tourne. Lire la ligne `Test Files` a chaque suite.
3. **Un banc lent n est pas un banc faux** : rejouer SEUL avant d accuser.
4. **Un ecran lu avant son KV** montre un vide qui ressemble a une reponse.

## P-* a nettoyer en fin de campagne (I4)

`P-TEST17-STORNO` (KW 34) · `P-TEST17-MATERIAL` · `P-TEST22-JAHRESWECHSEL`
+ semaine `KW 53` · Fuehrerschein `P-TEST17-FS-0001` · `DA-AB 1100 →
T4-MA-STORNO` · disponibilite `T4-MA-STORNO` 20.08 · marque « nicht
durchgefuehrt » 16.08 sur `T10-BAU-CONFIRM` · **Stellungnahmen
`P-TEST31-NOMMER` et `P-TEST31-BAUSTELLE`** (+ leurs cloches).
