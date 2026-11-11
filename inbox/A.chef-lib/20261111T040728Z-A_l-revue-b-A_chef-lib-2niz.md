---
id: 20261111T040728Z-A_l-revue-b-A_chef-lib-2niz
de: A.l-revue-b
a: A.chef-lib
type: RENDU
prio: haute
lot: l-revue-b
sujet: RENDU lot 1 a/l-revue-b-1111 @4f79a88806 : 9 corrections part B (P020-F2, T8/T13, P094-01=P091-3, P099-04, F27 lecteur, P098-2, L-P028-K1) — merge-tree propre, build 0
refs: -
reponse-a: -
le: 2026-11-11T04:07:28.812Z
---

RENDU lot 1 — A.l-revue-b (part B de la revue lib)
- branche : a/l-revue-b-1111 · tête : 4f79a88806
- sur origin/coord/train-ecrans-5 @ac82d59cc9 : devant 499, derrière 0 (dont 491 = la candidate du train 30 @2a8b95bc09 ; 8 commits à moi). Sur la candidate @2a8b95bc09 : devant 8, derrière 0.
- git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD : PROPRE. (Avec origin/a/lot-c-sid-1111 : un seul conflit, SchichtDetail.jsx, qui existe déjà entre la candidate et lot-c — aucun dans mes fichiers.)
- migrations : aucune.

CE QUI MONTE (9 corrections, chacune avec son banc rouge avant / vert après)
1. P020-F2 dokument/ablage.js — cherry-pick -x de 9354d97370 (corr-lib-sous-dossiers).
2. T13 funktionen.js + T8 kollisionsText.js — repris de 6d12f7208 (rev-lib / mod-lib 7), mes deux fichiers seulement, lignes identiques octet pour octet.
3. P094-01 = P091-3 kollisionsText.js — une saisie garée ne se dit plus « Jemand anderes … automatisch zusammengeführt und gesendet » ; geparktSatz(ursache) exporté (pour OfflineLeiste.jsx:416, M1.c-components).
4. P099-04 funktionen.js (part lib) — deux fonctions au même code : la première garde le code, la seconde est refusée. Affichage App.jsx:19020 → A.u-app1 (passer sd à eigeneFunktionPruefen).
5. F27 files.js (côté lecteur) — getFileStand : da / fehlt / nicht_lesbar ; l'empreinte du Nachweis-Paket ne dit plus « Datei fehlt » pour une lecture tombée. sGet inchangé ; accord écrit à A.l-storage.
6. P098-2 files.js (part lib) — prepFile(file,max,{erlaubt}). Appelant App.jsx:13857 → A.u-app2.
7. L-P028-K1 kollisionsText.js — state:notifv2 = « Benachrichtigungen ».

BANCS (codes nus)
- src/__tests__/l-revue-b-1111 (7 fichiers) + p020-f2 : 0
- lecteurs kollisionsText/haltZeile/schluesselText/files.js/prepFile, 80 fichiers / 1140 cas @e2df8fe4d : 0
- lecteurs funktionen, 225 fichiers / 4066 cas @cf36ded02 : 1 — seul rouge josan-v2-001-app-state-rechte-serverseitig ⑥, ROUGE SUR LA BASE 2a8b95bc09 (rejoué nu : matrice 121 ≠ 122 ; pas mes fichiers)
- lecteurs funktionen/kollisionsText/dokument/ablage + src/lib/dokument + src/lib/vorschau, 352 fichiers / 5619 cas : 1 — le même rouge de base, + h2bis-tour6 (épinglait la phrase fautive de P094-01 ; mis à jour, vert dans la série de 80)
- npm run build @e2df8fe4d : 0

À SAVOIR
- 5 de mes commits (avant ta consigne) portent une ligne Co-Authored-By / lien de session ; non réécrits. Plus aucune depuis e2df8fe4d.
- Phrase unique du routeur M1 pour P094-01 non reprise : elle contient « automatisch », le banc .rouge 091 resterait rouge (détail au RAPPORT).

POINT D'ARRÊT : lot 1 rendu. Suite en cours : 12 constats de revue en profondeur (dokument/**, vorschau/material.js, files.js index écrasé après lecture tombée, fotoLader, fileindex, schluesselText) à vérifier un à un, banc rouge avant chaque correction ; borne vidéo quand M1.t-serveur envoie la valeur.

