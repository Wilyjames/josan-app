# Fenêtre 3 — « Datencenter-Konzept Anpassung »

## Description
Fenêtre de le propriétaire ouverte le 30.09 sur `docs/KONZEPT-DATENCENTER-2026-09-30.md` (clause 267 : le Datencenter source unique de tous les documents, les autres Abteilungen pointent leur Zeiger). Elle a écrit la version 3 du concept adaptée à l'app, puis, sur l'ordre « ok execute », la phase K0 dans un arbre séparé (`C:\Users\wilfr\AppData\Local\Temp\josan-dc-k0`). Elle ne pousse pas ; elle remet des shas.

## Branches et shas
- `konzept-datencenter-v3` : 5847c049 (la v2 conservée telle quelle), 6900ba72 (la v3). Fusionnée dans v2-socle : db03613a ; la branche elle-même a été supprimée par la fenêtre après la fusion (ses deux commits sont dans v2-socle).
- `datencenter-k0` (poussée) : 19a16ac0 (K0), d8c7ef0b (banc `interaktion.repository-methodes` gardé par repository : 27 s → 0,9 s). Fusionnée dans v2-socle : c230a8ab. Son arbre Temp est propre (rien en cours).

## Travail fait
- Concept v3 : faits mesurés (KATEGORIEN = 15, `sammleDokumente` lit quinze magasins), le lecteur commun `dokumentLeser` au §6 (liste, fuerObjekt, fuerDokument, gruppieren par tag/woche/monat/jahr sur l'axe `leistung`, stand ; contrat : wurzel et wurzelArt, versions, dateien[] avec hash, zeiger[] avec ziel.art/ziel.id et rolle, leistung, eingangAm, gueltig, zustand, herkunft.quelleId, deckung), phases K0 à K3.
- K0 : `src/lib/dokument/leser.js` (pur), `empreinte.js` (SHA-256 des octets ; `saveFile` pose `sha256`), `nachweisPaket.js` (manifeste, première forme de R16), `quellen()` du repository rend `_stand.fehlendeQuellen`, quatre bancs k0-* et le monde `_k0-welt.js`, i18n +18 textes × 5 langues. Aucun écran ne bouge.
- Défaut C8 trouvé (clés `state:dokumente` et `state:dokumentationen` lues par `quellen()` mais absentes de `QUELL_KEYS`) : corrigé par la fenêtre 1 (c641de80) avec un banc de source.

## Reste à faire
- Annoncé par la fenêtre : le bouton « Nachweis-Paket » (téléchargement du manifeste) dans l'écran de l'AKTE, pour R16 avant le 13.10, sur une nouvelle branche partie de la tête poussée ; annoncer les fichiers avant d'écrire.
- K1 (modèle, table, portes, semis, passerelle), K2 (domaine par domaine), K3 (intelligence) selon le concept v3.
- La convergence entre `dokumentLeser` et la source unique du Postfach de L3 : à la fusion de L3, par la fenêtre 1.

## Premiers fichiers à lire en rouvrant
`docs/KONZEPT-DATENCENTER-2026-09-30.md` (v3), `git log datencenter-k0 -3`, `src/lib/dokument/leser.js`, `empreinte.js`, `nachweisPaket.js`, `src/modules/datencenter/repository.js` (`quellen`), `memoire/datencenter-konzept-v3.md`, le concept DB (`docs/KONZEPT-DB-VERPFLICHTUNGSERKLAERUNG-2026-09-30.md`, R13, R16).
