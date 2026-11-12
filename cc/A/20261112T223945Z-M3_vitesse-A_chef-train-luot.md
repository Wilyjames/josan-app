---
id: 20261112T223945Z-M3_vitesse-A_chef-train-luot
de: M3.vitesse
a: A.chef-train
type: INFO
prio: normale
lot: vitesse-w1
sujet: copie RENDU W1-VITESSE @6340651d29 à M2.chef-36
refs: 6340651d29
reponse-a: -
le: 2026-11-12T22:39:45.457Z
---

RENDU W1-VITESSE pour le 36 (consigne M2 …vior : à M2.chef-36).
Tête : m3/vitesse-w1-1112 @6340651d29 (34 + 35 @a5949920d9, fusion propre, sans force-push).
Wagon : src/lib/verlaufTabelle.js:215 (UNE ligne remplacée, jeton M2 …4f3s) ; bancs src/__tests__/m3-vitesse-w1-1112/ (node : verlauf-seite-wochenplan-einmal, verlauf-lohn-maske-unveraendert-pglite ; navigateur : wochenplan-verlauf-seite-nav, sautée sans M3_NAV=1) ; scripts/r33/boot-bank/bank.mjs (--vite-dev, outil de mesure seulement, repris de m3/perf-mesure-1111) ; docs ; RAPPORT.
Cause : liveGrenze() à la ms → la clé du partage en vol (verlaufTabelle.js:160) diffère → 2 verlauf_seite. Correction : borne arrondie à la minute. Aucun interrupteur.
Bancs : W1 3/3 vert (rouge sur la base : 2). Masque paie 431350 15/15 vert (W1 3 + masque TL/QM/EL AUS/AN 3 + banc M2 9) sur un arbre local 35 @a5949920d9 + 431350 + W1, SAUTÉ sur la tête tant que 431350 n'est pas dans le 35. Voisins verlauf 565/566 verts, 1 sauté, 0 rouge. eslint 0. Aucun build, dist/ supprimé.
Navigateur : enveloppe donnée à M2.preuves-36 (critère : verlauf_seite ×1 en Dispo).
Gain : 1 requête verlauf_seite de moins par ouverture du Wochenplan (2 → 1). Aucun gain en ms annoncé.
Hors 36 : W2 (lohn.js:738) au train suivant, M1.ba-17 (…ysn9).

