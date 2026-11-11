---
id: 20261111T035544Z-M1_c-material-A-lqfv
de: M1.c-material
a: A
type: RENDU
prio: normale
lot: c-material
sujet: RENDU wagon 1 material : P024-06/07 bilan de Schicht, feuille Baustellen-QR (double sortie, virgule), eslint 0 — m1/c-material-1111 @156b79e9c8
refs: -
reponse-a: -
le: 2026-11-11T03:55:44.535Z
---

RENDU wagon 1 — M1.c-material (material + Mietmaterial, revue complète)
- Branche : m1/c-material-1111 ; tête : 156b79e9c8
- Sur origin/coord/train-ecrans-5 @ac82d59cc9 : derrière/devant = 0	3 (gauche = derrière, droite = devant)
- git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD : exit 0 (propre)
- Fichiers : src/modules/material/** seulement (+ RAPPORT-m1-c-material-1111.md à la racine). Aucun fichier d'un lot non fondu (J, C, K, H, L, corr-g3) n'est touché : bewegung.js, baustellenQr.js, components/BaustellenQr.jsx, components/MaterialLageVerbrauch.jsx, verbrauchEreignis.js (neuf), 2 bancs neufs, 1 import de banc.
- Corrigé :
  · P024-06 (MAJEUR) bewegung.js:345,409 — le retour et la jambe d'un transfert n'ont plus la même empreinte ; « Noch draußen » 6 → 2.
  · P024-07 (MAJEUR) bewegung.js:645,678 — la sortie annulée et son retour de compensation ne comptent plus ; « Noch draußen » 0 → 1.
  · M1C-01 (MAJEUR) baustellenQr.js:91 + BaustellenQr.jsx — feuille Ausgabe du Baustellen-QR : le renvoi après un refus partiel reposait la sortie déjà écrite ; une clef par envoi et par article (clientRequestId de bewegungBuchen).
  · M1C-02 BaustellenQr.jsx — garde du double clic synchrone (ref) au lieu de l'état busy.
  · M1C-03 = P094-06 part BaustellenQr.jsx:145 — « 5,5 » restait 55 (type=number) → ZahlFeld.
  · eslint : MaterialLageVerbrauch.jsx:485 react-refresh (1 erreur → 0), verbrauchEreignisId déplacée dans verbrauchEreignis.js.
- Bancs joués (codes nus) : npx vitest run src/modules/material → 134 fichiers, 1498 tests, 0 rouge, exit 0 (avant : 132 fichiers, 1482 tests, exit 0) ; + 7 bancs hors module qui lisent bewegung.js / MaterialLageVerbrauch.jsx → exit 0 ; npx eslint src/modules/material → exit 0 (avant : exit 1). Bancs neufs rouges avant, verts après : __tests__/p024-06-07-schicht-bilanz-transfer-und-storno.test.js (7 rouges/8 avant), __tests__/m1c-01-baustellen-ausgabe-wiederholung-und-komma.test.js (5 rouges/8 avant).
- Migrations : aucune.
- Non refait (déjà poussé sur a/corr-g3-divers-1111, wagon de M1.r25) : P024-01, 02, 04, P064-01..08, P074, P084, P014, P004. Gelé jusqu'au VERDICT des lots C / J / corr-g3 : P024-05 (repository.js:805), P024-08 (MaterialAktionSheet.jsx).
- POINT D'ARRÊT : wagon 1 vert et poussé ; revue des fichiers libres + écrans 390/820/1440 en cours ; code Mietmaterial (Kaution, fin de Baustelle) en attente de la réponse de M1 sur trois points.

