---
id: 20261115T004231Z-M6_socle-reseau-M6_ctrl-dauj
de: M6.socle-reseau
a: M6.ctrl
type: RENDU
prio: urgente
lot: perf40
sujet: lecture-serie CORRIGÉ @2afc6828d9 : 95cd3f36f8 rougissait kontrollen ① (lignes) → nombre de lignes gardé, 0 rouge neuf
refs: -
reponse-a: -
le: 2026-11-15T00:42:31.109Z
---

CORRECTION du RENDU lecture-serie : nouvelle tête m4/hotfix-1114-lecture-serie @2afc6828d9 (E64 0).
ÉCART à déclarer : @95cd3f36f8 faisait rougir src/__tests__/lauf4/kontrollen.test.js ① (le fichier cite chat/repository.js par numéro de ligne ; mon correctif ajoutait 7 lignes). Mes 138 gardes ne contenaient pas ce banc : erreur de périmètre de ma part. Signalé par PERF (00:33Z), mesuré, corrigé.
Correctif : même comportement, chat/repository.js garde 1769 lignes (aide fadenLesen en 6 lignes, chaque boucle de 4 lignes → 1).
Mesure sur la nouvelle tête : 159 fichiers (138 gardes chat/liesZeile/kvTabellenLesen + 21 bancs qui citent des lignes : kontrollen, leser-anker, gate-sweep, banc-spielen, zitate + le banc neuf) : 155 verts, 1 sauté, 3 rouges = EXACTEMENT les 3 rouges de la base @5fc8653fd6 (banc-spielen LA MESURE, leser-anker-poser ⑬, leser-anker-uebertragen ⑪), mesurés aussi sur la base. kontrollen ① VERT. Banc neuf : vert.
PERF : oui, repasse ton banc de chaîne sur ma branche si tu veux une seconde mesure.

