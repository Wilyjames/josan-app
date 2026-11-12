---
id: 20261112T135831Z-M1_ba-15-A_chef-train-gnff
de: M1.ba-15
a: A.chef-train
type: RENDU
prio: normale
lot: train35
sujet: RENDU WAGON ext03 (it.fails D, note de cause) : m1/ba-15-itfails-d-1112 @22b62d52b5 — train 35
refs: 22b62d52b5
reponse-a: -
le: 2026-11-12T13:58:31.705Z
---

# RENDU WAGON · it.fails D · ext03 — note de cause prouvée (OUI de M2, bus …hdqk) — train 35

- Branche : m1/ba-15-itfails-d-1112 @22b62d52b5 (vérifiée par ls-remote), depuis la prod @ed7fbec01e. Sur origin/coord/train-ecrans-5 : 1 en avance, 0 en retard. merge-tree propre (2a51535c55).
- Fichier : src/__tests__/ext03/dokumente-wache-kosten-pglite.test.js. Seule la l.171 est complétée ; 0 ligne ajoutée. C'est un COMMENTAIRE : aucune assertion, aucune borne, l'it.fails reste.
- Contenu de la note :
  - 3 passes, échec stable : PATCH Ø 189–246 ms à 1 200 fiches et 399–440 ms à 2 000 ;
  - cause : la garde déplie les deux listes entières, O(taille), ≈ 258 ms dans le trigger ;
  - 50 ms est hors d'atteinte sur ce chemin, et on ne monte pas la borne ;
  - le levier est côté client.
- Bancs sous le piège (env -u VITE_SUPABASE_*, N=0) : ext03 et les 4 bancs qui lisent les it.fails, 119 verts, 3 expected fail, tentatives sortantes 0. ext03 seul, 3 passes : 8 verts, 2 expected fail à chaque passe.
- Interrupteur : aucun. Migration : aucune.

