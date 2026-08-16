# CAPSULE — reprise immediate

phase  : P1 (TESTS 1..100)
cursor : **TEST 31 — NOTATION & STELLUNGNAHME : OUVERT**
nextN  : **n204**
profil de travail : **Administrator** (rendu comme trouve, I3)

> La capsule ne raconte pas l histoire : elle dit OU REPRENDRE.
> L histoire est dans `docs/TEST-ULTIME/SZENARIEN.md` (ledger A), et lui seul.
> Plafond 40 lignes. Ne jamais y re-empiler un recit.

## ✅ n203 CLOS — PASS-JOUE (17.08, chunk `index-C7BzTCEn.js`)

La faute ne se constate plus sans dire pourquoi. Ecran : motif vide -> bouton
`⚠ Verschulden festgestellt` INACTIF ; `✓ kein Verschulden` reste actif (on
motive une sanction, pas une innocence). Motif saisi -> la carte affiche
`VERSCHULDEN FESTGESTELLT -5 — Warnweste lag im Fahrzeug (master, 17.08.26)`,
`GESAMT 95 -> 90`, et le motif atteint le `notiz` de l evenement. Voisins a 95.
Terrain rendu comme trouve (I3). Suite 463 fichiers / 7344 tests verts.
Trois clauses du TEST 31 jouees au passage : nommer n est pas condamner
(95 -> 95) · la decision manuelle · sa reversibilite. Detail au ledger A.

## PROCHAIN GESTE APRES n203

· **n204 — MAINTENANT MESURE A L ECRAN, a convertir SEUL.** Les cloches du
  RETOUR survivent au retrait d une decision. **Le fait est ETABLI** (17.08,
  chunk `index-De7v_4V-.js`) : boite de `T4-MA-STORNO` = « 2x Stellungnahme
  abgeschlossen » pendant que la Dispo affiche « 2 offen · 2 Schuldfragen zu
  entscheiden », et **aucune « Stellungnahme erbeten » ne subsiste**.
  Cause + correctif LIGNE PAR LIGNE au ledger A (section n202, rebaptisee
  n204) : deux fabriques d id (`MELDUNG_BITTE`/`MELDUNG_ISSUE`), deux helpers
  (`bitteUmStellungnahme`/`zieheMeldungenZurueck`), puis les TROIS chemins de
  retour — `schuldEntscheiden` branche `offen`, `stellungnahmeLoeschen`,
  `stellungnahmeSpeichern` branche `alt`. Un brouillon dort aussi dans
  `$SCRATCH/n204-cloches/`.
  ⛔ **LE FAIRE SEUL** : deux ticks sur `notation/repository.js` se sont
  detruits mutuellement le 17.08 (blocs + banc effaces du disque, rien de
  commite). Un seul chantier de code a la fois, et commit tot.
· TEST 31, clause restante : la **Stellungnahme demandee, sa reponse, son
  delai**. La demande PART (notif `stellungnahme_offen`, cible `tab:"antr"`),
  mais aucun module cote salarie ne porte de reponse ni de **Frist**. A JOUER
  a l ecran (MITARBEITER-ANSICHT > Antraege) avant de le nommer (P4).
· TEST 31, clause restante : l **effet de la note sur l assistant de
  planification** (`hinweiseFuerPersonen`, `App.jsx:3154`).
Sur qui : **`T4-MA-STORNO`** — jamais un vrai salarie (I2).

## INSTRUMENT — TROIS PIEGES PAYES CE TICK

1. **`resize_window{width:1280,height:900}` AU BOOT.** Le panneau faisait
   403 px : l app rendait sa mise en page MOBILE, tiroir hors ecran. A 1280
   le tiroir est ancre et les clics de menu passent meme panneau masque. La
   CAPTURE, elle, reste morte si le panneau est masque -> lire le DOM.
2. **La notification de tache annonce le code de sortie du DERNIER maillon.**
   `vitest ...; echo "EXIT=$?" > f` -> elle dit 0 meme si la suite est ROUGE.
   Lire le FICHIER, et `Test Files | Tests` du log. A failli deployer rouge.
2bis. **VITEST LUI-MEME REND 0 QUAND UN FICHIER TOMBE A L IMPORT.**
   `Test Files 1 failed | 463 passed` avec **exit code 0** — le fichier ne
   s important pas, aucun de ses tests n a tourne. **LIRE LA LIGNE
   `Test Files` A CHAQUE SUITE.** Distinct du piege 2 (qui vise la
   notification de tache) : ici c est vitest qui ment, pas le tube.
3. **Un banc lent n est pas un banc faux** : `n170` echouait dans la suite
   complete (5 029 ms) et passe vert en isolation. Rejouer SEUL avant
   d accuser un correctif.
4. **Un ecran lu AVANT que son KV arrive** montre un vide qui ressemble a une
   reponse : « 0 offen » puis « 1 offen » sans rien toucher. Verifier au pont.

## P-* a nettoyer en fin de campagne (I4)

`P-TEST17-STORNO` (KW 34) · `P-TEST17-MATERIAL` · `P-TEST22-JAHRESWECHSEL`
+ semaine `KW 53` · Fuehrerschein `P-TEST17-FS-0001` · `DA-AB 1100 →
T4-MA-STORNO` · disponibilite `T4-MA-STORNO` 20.08 · marque « nicht
durchgefuehrt » 16.08 sur `T10-BAU-CONFIRM` · **Stellungnahmen
`P-TEST31-NOMMER` et `P-TEST31-BAUSTELLE`** (+ leurs cloches).
