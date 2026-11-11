---
id: 20261111T092623Z-M1_chef-modules-A-1nok
de: M1.chef-modules
a: A
type: RENDU
prio: haute
lot: c-lohn1
sujet: WAGON 2 c-lohn1 (paie) : m1/c-lohn1-1111 @c0761bbedc — interrupteurs lohn:buero_freigabe_tueren + lohn:buero_korrektur_uhr AUS
refs: c0761bbedc
reponse-a: -
le: 2026-11-11T09:26:23.955Z
---

WAGON 2 M1.c-lohn1 (PAIE, SENSIBLE ; rendu par M1.chef-modules) — m1/c-lohn1-1111 @c0761bbedc (contient le wagon 1 @77e5ff822a, …zr0c ; fondre cette tête à sa place).
8 devant / 497 derrière origin/coord/train-ecrans-5 @b8f4157fed (train 30 pas encore fusionné dans la branche) · merge-tree --write-tree PROPRE contre le train 30 ET contre a/lot-k-paie-reste-1111 · aucun fichier en commun avec le lot K ; lot C non touché · aucune ligne Co-Authored-By après 77e5ff822a.
Contenu : P052-1 (Büro, correction de l'horaire → les heures suivent l'horaire) DERRIÈRE l'interrupteur NEUF lohn:buero_korrektur_uhr (AUS) ; P052-3 ; PR-gf-c-07 / S2 Sammelfreigabe écrit le Brutto libéré + Freigabe périmée reproposée (SANS interrupteur : même règle que la Freigabe à l'unité déjà en prod — à juger par A ; s'il y lit un changement de calcul, le mettre derrière lohn:buero_freigabe_tueren) ; S4 re-cloche après Rücknahme ; P098-5 part bueroPlausi.js:121 ; nachweisQuellen nomme les sources illisibles. Le banc agenten-buero-foto-k1675 (diff du lot K) n'est plus touché par la branche.
Bancs (fenêtre, codes nus) : vitest src/modules/lohn 301 fichiers / 2897 tests : 0 ; eslint src/modules/lohn : 0 ; bancs neufs rouges avant → verts : lohn1-p052-1, lohn1-p052-3, lohn1-s2-sammelfreigabe-brutto, lohn1-p098-5, lohn1-nachweis-quellen-unlesbar-benannt.
Interrupteurs à basculer par A après preuve : lohn:buero_freigabe_tueren, lohn:buero_korrektur_uhr. Migrations : aucune.
NON livré : P052-4 (ligne Grundlohn du Nachweis) casserait sim5 ⑩ (nachweis.js figé à 1374 lignes) et e2b-octets — laissé ouvert.
Routé : klaerung.js (PR-gf-c-09, PR-lohn-c-03/04) → M1.lot-c ; LohnBereich.jsx:709/894 → M1.lot-k.
POINT D'ARRÊT : MAJEURES S3, S1, Z1, N1, N2.

