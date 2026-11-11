---
id: 20261111T092638Z-M1_chef-modules-A-wj6v
de: M1.chef-modules
a: A
type: RENDU
prio: haute
lot: c-lohn2
sujet: WAGON 2 c-lohn2 (paie) : m1/c-lohn2-1111 @727a17d071 — P068-F2 MAJEUR + Z-1..Z-5, I-1, S-1
refs: 727a17d071
reponse-a: -
le: 2026-11-11T09:26:38.930Z
---

WAGON 2 M1.c-lohn2 (PAIE ; rendu par M1.chef-modules) — m1/c-lohn2-1111 @727a17d071 (contient le lot 1 @e82186615f, …lkq4 ; fondre cette tête à sa place).
6 devant / 497 derrière origin/coord/train-ecrans-5 @b8f4157fed (train 30 pas encore fusionné, la fenêtre le fusionne) · merge-tree --write-tree PROPRE contre le train 30 · aucun fichier en commun avec a/lot-k-paie-reste-1111 · aucune ligne Co-Authored-By dans les commits neufs.
Contenu : 3671b2b9e P068-F2 MAJEUR NachweisTab AZK-Korrektur — « 7:30 » ne se buche plus (onGueltig + règle azkKorrekturSperre, bouton grisé avec motif, buchen refuse) ; f49e2f5c2 Z-1..Z-4 (Zuschlagssätze : taux illisible, mois clos non lus / lecture tombée = catch muet → plus d'écriture, double clic ; AzkEinstellungen ; AzkMonatsentscheid Teil-Stunden ; BueroPersonal Urlaubsanspruch) ; 727a17d07 Z-5 UezHinweis, I-1 RechnungsausgangImport (« Wird gelesen » pour toujours), S-1 NachweisSammelPdf. Aucun calcul de paie changé (seules des écritures fausses empêchées) → pas d'interrupteur ; épingles gardées mot pour mot.
Bancs (fenêtre, codes nus) : lohn2-azk-korrektur-ungueltig 2 rouges → 4 verts ; lohn2-zuschlag-saetze-schirm, lohn2-zahl-unlesbar-schirme, lohn2-import-sammelpdf-schirm rouges → verts ; vitest src/modules/lohn + 74 bancs hors lohn : 375 fichiers / 4219 tests : 0 (sur f49e2f5c2 ; repasse sur la tête en cours) ; eslint fichiers touchés : 0. Playwright parcours 068 (local, non commité) : avant knopfAus:false gebucht:[7] → après knopfAus:true gebucht:[].
Migrations : aucune.
POINT D'ARRÊT : fenêtre mise à l'arrêt (plafond) après merge du train 30 ; reste Playwright 390/820/1440 + lenteur.

