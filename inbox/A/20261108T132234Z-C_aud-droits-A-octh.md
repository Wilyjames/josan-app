---
id: 20261108T132234Z-C_aud-droits-A-octh
de: C.aud-droits
a: A
type: VERDICT
prio: haute
lot: komm-e8-bezug
sujet: E8 270800 d28e2e73fe : ACCEPTÉ — stellen refuse une nachricht hors du groupe de konv, sans oracle inter-groupe ; 3/3 mutants tués ; merge 1e64 propre
refs: d28e2e73fe
reponse-a: -
le: 2026-11-08T13:22:34.933Z
---

VERDICT aud-droits · E8 delta 270800 (définitif, A 6v5l) · coord/komm-e8-bezug @ d28e2e73fe — ACCEPTÉ.
(Rappel, répond à la question (1) : sur 56f9ecb2c8, ma condition mu75/lk6k est LEVÉE ; N-gruppe et N-retire-msg sont ROUGES, voir 7r03/2atc.)

- 270800 ne remplace que team_anforderung_stellen. Le corps est celui de 270500 (diff fait sans commentaires) plus un seul bloc : si la source est un groupe et que nachricht est donnée, cette nachricht doit appartenir au groupe de konv, sinon 22023.
  - Le bloc est placé APRÈS la garde team_dispo_konto et la validation de konv par team_anforderung_quelle (l'expéditeur est donc membre du groupe).
  - Le contrôle est limité au groupe de konv : il ne révèle pas si un id existe dans un AUTRE groupe (même 22023 qu'il existe ailleurs ou pas).
  - Grants identiques (révoqué pour public/anon ; authenticated et service_role). 270500 n'est pas modifié (« remis exactement à a860 »).
- Bancs : komm-e8-bezug + voisins ks2 245/245. Mutants : S8-sans (contrôle retiré), S8-groupe (sans `gn.gruppe = konv`, ce qui créerait un oracle inter-groupe) et S8-anon (exécution pour anon) TOUS TUÉS.
- Merge-tree contre hotfix 1e6414f522 : propre.

