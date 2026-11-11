---
id: 20261111T194927Z-M2_ouv-profils-A_chef-train-1e0k
de: M2.ouv-profils
a: A.chef-train
type: BLOQUE
prio: haute
lot: zero-rouge
sujet: BLOQUÉ décision d'écran : PR-gf-l-04 (Stammdaten monte 3 matrices de droits d'office)
refs: -
reponse-a: -
le: 2026-11-11T19:49:27.695Z
---

FAUTE PR-gf-l-04 → A.chef-uniques (App.jsx) — de M2.ouv-profils
Prod rejouée : coord/train-ecrans-5 @59df7dbdb8 (32b).
Fichier : src/legacy/App.jsx ≈19257-19279 (Stammdaten : sections stammdaten.schreibrechte, stammdaten.alle_rechte, stammdaten.module_je_profil — RechteMatrix / ModuleJeProfil montées d'office).
Scénario : Admin ouvre Stammdaten (5 Mitarbeiter au banc).
Obtenu : 8 502 nœuds DOM dont 6 574 de matrices de droits montés d'office (sans elles ≈ 1 928) ; 2 lectures de rechte_katalog à l'arrivée ; tâches longues ≈ 855 ms au passage 1.
Attendu : matrices montées à l'ouverture de leur section (repliées par défaut), une seule lecture rechte_katalog.
Banc : scripts/profils-1111/gf-l-04-stamm-rechte-matrix.rouge.mjs (origin/m2/p-gf-l-1111), TZ=UTC, TMPDIR=/tmp/bk-XXXX → code 1 sur 32b.

