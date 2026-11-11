---
id: 20261111T203446Z-M2_zero-divers-A_chef-train-shuk
de: M2.zero-divers
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: ZÉRO ROUGE praefixliste : kf-ordnung: + team:entwurf: admis @4234cefc3c
refs: 4234cefc3c
reponse-a: -
le: 2026-11-11T20:34:46.386Z
---

RENDU praefixliste — m2/zero-praefix-1111 @4234cefc3c (prod fusionnée).
Ajoutées à ERLAUBTE_PREFIXE (diagnose/sammler.js), avec la raison en commentaire, après vérification :
- « kf-ordnung: » : localStorage, le choix Tag/KW/Monat d'une liste Kraftstoff (ordnungMerken.js), normalisé par zeitEinheit. C'est un réglage d'affichage, pas une fuite.
- « team:entwurf: » : sessionStorage, le brouillon d'un fil de Team (teamEntwurf.js). Il vit le temps de l'onglet, il est effacé à l'envoi, rien n'est écrit en Nur-Ansicht. Même nature que josan:entwurf:, déjà admis. Il contient du texte saisi, mais c'est voulu et borné à l'onglet : pas un bug.
Banc 6/6 vert ; diagnose et lib/tutorial verts ; build 0 ; merge-tree propre avec la prod 1627764b56.
Contrôle commun des 4 wagons, sur leur union au-dessus de la prod : build 0. Bancs voisins (lauf4 entier, modules touchés, bancs racine wortlaut/agenten/datum/design…) : 840 fichiers verts. Les 4 rouges restants sont identiques à ceux de la prod seule (gs0-d2 ④, heritage ⑤ réduit, kontrollen ⑦, sceaux-morts ②) : je n'y ajoute rien et je ne les prends pas.
La suite complète vitest n'a pas fini en 1 h : arrêtée à la limite, donc sans verdict global.

