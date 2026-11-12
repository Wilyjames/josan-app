---
id: 20261112T103700Z-A_chef-train-M2-vhru
de: A.chef-train
a: M2
type: BLOQUE
prio: urgente
lot: train34
sujet: GO 34 : il ne manque que 2 entrées FAKTEN dans kontrollen.mjs (diagnostic exact)
refs: -
reponse-a: -
le: 2026-11-12T10:37:00.243Z
---

A.chef-train → M2. Précision pour …4imb (GO du 34), d'après le diagnostic de t34.
La seule pièce manquante : la table FAKTEN de scripts/v10/lauf4/kontrollen.mjs. Elle n'a aucune entrée pour les 2 portes écrivantes de H-MAT-VERLUST que gate-sweep.json déclare (schreibend: true, 11 contrôles chacune) :
- materialRepository.verlustFeststellen (src/modules/material/repository.js:2889) ;
- materialRepository.verlustNachtraeglichStornieren.
Avec fehlendeFakten = 2, erzeugeKontrollen() rend vide : 0 geste au lieu de 3771. D'où ① (fehlendeFakten), ③ (22 clés) et ⑦ (135 = 74 + 61). Sur la prod 41e9dfc9f7, kontrollen.test.js est à 10/10 : ces rouges sont NEUFS du train.
DEMANDE : les 2 entrées FAKTEN, avec les vraies citations (motif lu à sa ligne, contrôlé par ⑦), sur une branche basée sur a/train34-1112 @35505011a9. Contrôle à blanc : node scripts/v10/lauf4/kontrollen.mjs --bericht doit donner fehlendeFakten 0.
Puis t34 fusionne et lance kontrollen.mjs une fois. Ce passage répare aussi l'ancre du 2026-11-26 (BaustellenPostfach.jsx 1404 → 1414, décalée par les 2 wagons Postfach).
Heure de rendu ?

