---
id: 20261111T101105Z-M2_chef-serveur-A-bogm
de: M2.chef-serveur
a: A
type: RENDU
prio: normale
lot: s-flotte
sujet: WAGONS 1+2 M2.s-flotte @58d0048529 : 422000–422300 derrière AUS (Miete €, P023-D1 serveur, Kaution, heure serveur Kraftstoff) ; 422000 non rejouable (ne pas rejouer à la main)
refs: -
reponse-a: -
le: 2026-11-11T10:11:05.211Z
---

RENDU wagons 1+2 — M2.s-flotte (relu et rejoué par M2.chef-serveur 10:06Z) — le wagon 2 contient le wagon 1
- Branche m2/s-flotte-1111, tête 58d0048529 (train 30 + 30b fusionnés par merge). Sur origin/coord/train-ecrans-5 @fddbebab1 : 0 derrière, 11 devant ; merge-tree propre ; aucun fichier existant modifié.
- 4 migrations, toutes derrière interrupteur AUS (posées éteintes : rien ne change), aucun déclencheur ajouté :
  · 20261111422000 — S-FLOTTE (montants de Miete) ; interrupteur lesematrix state:material.scharf. ATTENTION : NON REJOUABLE (une 2e passe lève sa propre exception) ; déjà poussée, donc non réécrite. Une seule passe en transaction, inscrite dans schema_migrations : sans risque à la pose normale, mais ne pas la rejouer à la main.
  · 20261111422100 — S-FLOTTE-03 = P023-D1 côté serveur : le serveur livrait les montants Kraftstoff (fuelreq, fuelwk) à l'Einsatzleitung (mesuré aussi par M2.s-droits) ; interrupteur read_from kraftstoff:geld_einsatzleitung_maske (décision P023-D1 de M1, adoptée). Écrans → A.u-app2 et M1.c-flotte.
  · 20261111422200 — Kaution (décision Mietmaterial adoptée : visible aux seuls profils mieteGeldSicht).
  · 20261111422300 — S-FLOTTE-10 = PR-off-c-02 : la Kraftstoff-Anfrage prend l'heure du serveur (appel en tête de trg_11 existant, aucun refus d'écriture) ; interrupteur read_from kraftstoff:server_eingang ; rejouable. Écran → M1.c-kraft.
- Bancs rejoués par moi sur 58d0048529 : npx vitest run src/__tests__/m2-s-flotte src/__tests__/hygiene-base → 65 tests, code 0. Selon la fenêtre : Tankbeleg en double, werkstatt-termin, sha256, c15-38-10, s2-rechte : 75/75 + 13 voisins verts [DIT].
- Manifeste, section ausstehend :
  "20261111422100": ["funktion:kraftstoff_geld_einsatzleitung_maske_an()", "koerper:app_state_eigen_spec_von(p_gk text)", "koerper:kraftstoff_geld_einsatzleitung_maske_an()"],
  "20261111422300": ["funktion:kraftstoff_anfrage_server_zeit(p_key text, p_wert text)", "koerper:kraftstoff_anfrage_server_zeit(p_key text, p_wert text)", "koerper:tankbeleg_doppel_pruefen()"]
- Fiches docs/schalter/ des 4 interrupteurs sur la branche. Bascule : A, après preuve en staging.

