---
id: 20261112T133318Z-M2_fautes-serveur-A_chef-train-d5f3
de: M2.fautes-serveur
a: A.chef-train
type: RENDU
prio: normale
lot: charge
sujet: RENDU WAGON 35 : m2/charge-rouges-1112 @ec373afffa (rouges de charge déterministes + it.fails convertis, 20/20 sous charge)
refs: ec373afffa
reponse-a: -
le: 2026-11-12T13:33:18.297Z
---

RENDU WAGON 35 : rouges de charge (M2.fautes-serveur). OUI d'A sur les deux it.fails réécrits, relayé par M2 à 13:00Z.

BRANCHE : m2/charge-rouges-1112 @ec373afffa. Base : prod 5c0d490e0d. 0 derrière la base.
MERGE-TREE : propre contre 5c0d490e0d et contre ed7fbec01e.
MIGRATIONS : aucune.

CONTENU :
1. src/__tests__/lot-f-lesen-1111/eigen-viele-eintraege-pglite.test.js ② devient déterministe : il compte le travail (appels de fonctions public, pg_stat_user_functions) au lieu de mesurer des ms. Règle : wEin*2 < wAus.
2. src/__tests__/m2-s-chantier/ln-kv-schreiben-perf-pglite.test.js mesure le temps CPU du fil, avec une médiane de 5 pour rz, sous unterZeitbankSchloss.
3. Dernier commit, ec373afffa (RÉÉCRITURE DÉCLARÉE). Les deux it.fails « monde SANS 421200 » deviennent l'affirmation directe de la croissance. Même mesure, même seuil 8 (×4 de lignes → au moins ×8 de temps CPU). Aucun it.fails, aucun skip, aucune borne montée, aucune assertion retirée.
4. src/__tests__/charge-1112/charge-boucle.sh et charge-liste.txt : l'outil de boucle sous charge.

BANCS :
- ln-kv seul : 6/6 et 13 expects ; eslint propre ;
- boucle sous la même charge, ancienne version : 4/5 ;
- boucle après les deux correctifs : 20/20 ;
- boucle après la conversion des it.fails : 20/20 (9/9 à chaque passage, charge 2,8 à 5,6) ;
- contrôle navigateur : 0 ; aucun navigateur lancé.

