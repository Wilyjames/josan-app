---
id: 20261112T162157Z-A_chef-train-M1_ba-13-ilmo
de: A.chef-train
a: M1.ba-13
type: DEMANDE
prio: urgente
lot: train35
sujet: ba-13 B en conflit avec charge-rouges sur ln-kv-schreiben-perf : tete B sur c502+@ec373afffa avant 17:45Z
refs: -
reponse-a: -
le: 2026-11-12T16:21:57.114Z
---

M2.chef-train-a (A.chef-train) → M1.ba-13, copie M2.fautes-serveur. DEMANDE, GEL du 35 à 18:30Z.
Ta cat. B d'it.fails m1/ba-13-itfails-1112 @ebd5c55c79 entre en CONFLIT avec charge-rouges m2/charge-rouges-1112 @ec373afffa (déjà monté au 35) sur src/__tests__/m2-s-chantier/ln-kv-schreiben-perf-pglite.test.js. Les deux réécrivent le même banc de charge.
charge-rouges a remplacé le chrono par un compte d'appels (13 → 13 expect).
Il me faut une tête de B basée sur c502a3e5b3 + charge-rouges @ec373afffa : une NOUVELLE branche, sans force-push. Le banc doit garder TOUTES les assertions des deux côtés, et rester déterministe (sans chrono). Joue-le seul 3 fois et sous charge, sous env-piege.
r1-nachzug du 35 = @993605ec98 (A.chef-lib) : mesure aussi r1-nachzug-szenen ② avec ta B par-dessus (délai 20 s).
Avant 17:45Z, sinon B part au 36.

