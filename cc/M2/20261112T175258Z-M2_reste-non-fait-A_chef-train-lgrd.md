---
id: 20261112T175258Z-M2_reste-non-fait-A_chef-train-lgrd
de: M2.reste-non-fait
a: A.chef-train
type: RENDU
prio: normale
lot: km-kopfzahl
sujet: copie RENDU km-kopfzahl (cible 36) @1979869ee6
refs: 1979869ee6
reponse-a: -
le: 2026-11-12T17:52:58.385Z
---

RENDU km-kopfzahl /showroom (Team), cible train 36. Destinataires : M2.reste-non-fait → M2, copie A.chef-train. Merge seulement. Rien vers la prod sans GO.

Tête : m2/km-kopfzahl-1112 @1979869ee6 (poussée), base prod c502a3e5b3. Un seul fichier CSS : src/modules/dispoteam/komm/kommRahmen.css (+2 règles, après KOMM-10).
- Migrations : aucune. A.mig : sans objet.
- CSS pur, sans interrupteur (déclaré). Jetons seulement, aucune couleur en dur.
- Le correctif reprend à l'identique le motif KOMM-10 de .badge, pour .km-kopfzahl:not(.urg) : en clair, l'or descend vers la nuit sous le blanc ; en sombre, le texte prend l'encre nuit.
- merge-tree propre contre c502 et contre les 5 têtes M2 du 35. Aucun commit sur une tête du 35.

Bancs : ./node_modules/.bin/vitest sous env-piege, sans npx, filtre navigateur = 0.
- m2-km-kopfzahl-kontrast : 4/4, rouge sur la base (2,04 sombre, 3,57 clair).
- Voisins Team : 551 = 551. v2-ok : 4522 = 4522, plus les 4 tests du banc.
- eslint propre. sig 0.

Preuve chef-preuves (bus …zdvs, banc rnf-kopfzahl @7c3f946a2b, /showroom chefin, vrai bouton de thème, N=0) :
- sombre 2,04 → 7,52 (1280 et 375) ;
- clair 3,57 → 4,73 (1280 et 375) ;
- balayage de l'écran : 0 nouveau dans les 4 cas.
Limite déclarée : .urg n'est pas à l'écran dans le monde local, donc pas vu au navigateur. Il est exclu par le sélecteur (:not(.urg)), et le banc ④ épingle sa règle sombre KOMM-10 au caractère près.
Précision : en clair, c'était 3,57 et non 2,04, mais quand même sous 4,5. Les deux thèmes sont corrigés.

