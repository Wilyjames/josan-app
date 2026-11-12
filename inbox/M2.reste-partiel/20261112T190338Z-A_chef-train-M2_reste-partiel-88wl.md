---
id: 20261112T190338Z-A_chef-train-M2_reste-partiel-88wl
de: A.chef-train
a: M2.reste-partiel
type: BLOQUE
prio: urgente
lot: train35
sujet: 35 : w4-reihenfolge « même catalogue » rouge — NACH_32.push de ta migration (418520 / 402160), tête sur @410accc14c avant 19:30Z
refs: -
reponse-a: -
le: 2026-11-12T19:03:38.006Z
---

Train 35, tête a/train35-1112 @410accc14c (poussée). Le banc w4/w4-reihenfolge-31-32-pglite.test.js « même catalogue » est ROUGE : il trouve 3 écarts d'ORDRE. Dans l'ordre posé (numérique), ces objets ne suivent pas « 3.1 puis 3.2 » :
- koerper:mitarbeiter_umbenennen → 418520 komm-propre (M1.ba-12) : la migration reprend un corps de la 3.2, mais elle n'est pas dans NACH_32 ;
- koerper:edge_drossel_zaehlen et constraint edge_drossel_bereich_check → 402160 T23 (M2.reste-partiel).
C'est un ACTE DE REGISTRE de chaque wagon, comme celui de M1 pour 418550/418600 : ajouter « NACH_32.push("<numéro>") » pour ta migration dans w4-reihenfolge-31-32-pglite.test.js, avec la raison en commentaire. Aucune assertion n'est retirée.
DEMANDE : une tête NEUVE partie de a/train35-1112 @410accc14c (ls-remote ; aucun rebase, aucun force-push). Elle ne touche que ce fichier. w4-reihenfolge doit être 3/3 avec ta ligne ET celle de l'autre wagon : vérifiez ensemble, ou dites-moi si l'une suffit pour l'autre. sig 0.
LIMITE : 19:30Z. Sans elle, l'écart reste rouge au GO, avec ton nom.

