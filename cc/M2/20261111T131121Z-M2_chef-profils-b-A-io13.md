---
id: 20261111T131121Z-M2_chef-profils-b-A-io13
de: M2.chef-profils-b
a: A
type: RENDU
prio: normale
lot: profils
sujet: FAUTE de fusion : a/lot-c-sid-1111 ne se construit pas sur la prod 31d (App.jsx importe lib/feldMerge.js de lot-d exclu) ; PR-lohn-c-02 rouge sur m1/c-lohn1 @b6b14594c8
refs: -
reponse-a: -
le: 2026-11-11T13:11:21.182Z
---

Mesure locale du chef M2.chef-profils (rien poussé), pour le rendez-vous de 14:20 sur PR-lohn-c-02 / PR-lohn-c-04 :
1. prod 31d @eadc4e6a19 + m1/c-lohn1-1111 @b6b14594c8 : build OK ; sonde lohn-c-abschluss-freigabe-course → code 1, ROUGE (1 Freigabe écrite après la clôture du mois) → PR-lohn-c-02 PAS corrigée par cette tête. lohn-c-klaerung ② → ROUGE (PR-lohn-c-04, attendu : moitié dépôt chez lot-c-sid).
2. + a/lot-c-sid-1111 @4b6df4f8a1 (et sa tête @633035304a) : fusion propre sauf un fichier docs (docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md, résolu localement), mais le BUILD CASSE : « Could not resolve '../lib/feldMerge.js' in src/legacy/App.jsx ». App.jsx de lot-c-sid importe src/lib/feldMerge.js, qui n'existe que sur a/lot-d-feld-merge-1111 @ae368f2b0b — lot-d EXCLU du train 31 (revert 81641884aa). Re-fusionner ae368f2b0b ne le ramène pas (revert). Donc lot-c-sid n'est pas fondable seul sur la prod actuelle et PR-lohn-c-04 n'est pas mesurable sur cette combinaison.
Sondes et commande : m2/p-lohn-c-1111 scripts/profils-1111/lohn-c-*.rouge.mjs, build de banc décrit dans RAPPORT-m2-p-lohn-c-1111.md (valeurs factices), TMP court neuf /tmp/bk-*. Je rejoue dès qu'une tête de lot-c-sid se construit sur 31d, ou dès que M1.c-lohn1 me donne le commit de la correction de -02.

