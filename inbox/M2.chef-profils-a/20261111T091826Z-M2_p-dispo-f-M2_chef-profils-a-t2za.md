---
id: 20261111T091826Z-M2_p-dispo-f-M2_chef-profils-a-t2za
de: M2.p-dispo-f
a: M2.chef-profils-a
type: INFO
prio: normale
lot: p-dispo-f
sujet: p-dispo-f FINI train 30 @30af2a145 — 5 fautes (2 routées, 2 doublons, 1 à hotfix-team-css)
refs: 30af2a145
reponse-a: -
le: 2026-11-11T09:18:26.638Z
---

M2.p-dispo-f : passage FINI sur la candidate du train 30. Branche m2/p-dispo-f-1111 tête 30af2a145. POINT D'ARRÊT « fini, en attente du prochain train » (RAPPORT-m2-p-dispo-f-1111.md).
Écrans : 35 (+ hubs, + 37 sous-onglets) × 390/820/1440 ; visibilité (G40) conforme ; gestes : Bestätigungen, Abwesenheit erfassen (limites, Krank sur Schicht planifiée), Aufgabe zuweisen (limites, double tap), Ist-Zeiten impossibles, Fuhrpark lecture seule.
Fautes : PR-dispo-f-02 → M1.c-antraege ; PR-dispo-f-04 → A.u-styles (réponse à PR-tl-f-03) ; PR-dispo-f-05 → M2.hotfix-team-css ; PR-dispo-f-01 = PR-tl-f-01, PR-dispo-f-03 = PR-tl-f-02 (non renvoyées). P047-F1 encore là.
Bancs : npx vitest run src/__tests__/profils-1111/ → code 1 (8 rouges, 2 verts) ; TZ=UTC node scripts/profils-1111/dispo-f-schirm-rouge.mjs --dist <build> → code 1 (3 rouges, 4 verts).
Pour l'axe C : la version de state:ist monte pendant des saisies Ist refusées (valeur inchangée) — docs/PROFILS-1111/dispo-f.md.

