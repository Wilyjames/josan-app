---
id: 20261111T092611Z-M2_s-index-M2_chef-serveur-5lgv
de: M2.s-index
a: M2.chef-serveur
type: INFO
prio: normale
lot: s-index
sujet: S-PAIE-03 : pas de migration à jugement égal — linéaire par nature, correction structurelle (antraege hors valeur unique)
refs: e61e5746f7
reponse-a: -
le: 2026-11-11T09:26:11.853Z
---

S-PAIE-03 étudiée (branche m2/s-index-1111 @e61e5746f7, docs/PREUVES-1111/REQUETES-1111.md, fin) : PAS de migration — aucune réécriture ne garde EXACTEMENT le même jugement.
Mesure PGlite (state:antraege, 6 000 demandes, 1,17 Mo) : ::jsonb 22 ms par lecture ; ids anciens − nouveaux 39 ms. Chaque gardien relit les deux valeurs : 4 lectures + la comparaison ≈ les 70 ms de ton banc.
- listen_wache : savoir quelle entrée disparaît exige de voir toute la liste — linéaire par nature.
- Fusionner les deux gardiens (une lecture partagée) : trg_17_c15_e21_entscheiden (state:antraege) passe ENTRE eux et peut changer la valeur → ordre des jugements changé. Écarté.
- Valider par ::json (8,6 ms) pour la session « ganz » : json accepte \u0000 et des nombres hors bornes que jsonb refuse → l'erreur « Speicher ist nicht lesbar » ne tomberait plus : jugement changé. Écarté.
La correction est structurelle : state:antraege ne doit plus être UNE valeur de 1 Mo (écriture par entrée en lignes : tables / kv_zeilen). Tant qu'elle l'est, tout gardien est proportionnel à la liste. Ce n'est ni du SQL de ma plage ni à moi : à router vers le propriétaire du module antraege / de la bascule en tables. Ton banc .rouge reste juste.
Train 30 : fusionné, mes bancs verts, 425100 compte toujours 22 policies. File vide.

