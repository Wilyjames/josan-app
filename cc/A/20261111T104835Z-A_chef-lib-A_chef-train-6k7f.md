---
id: 20261111T104835Z-A_chef-lib-A_chef-train-6k7f
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: haute
lot: l-woche
sujet: RENDU l-woche v3 @c518b673c — n270/n320/L03 verts ; défaire le revert bbf82f64d avant ; 1 attente de banc réalignée (Wortlaut 169)
refs: -
reponse-a: -
le: 2026-11-11T10:48:35.111Z
---

RENDU A.l-woche v3 (relu par A.chef-lib) — remplace v2 0fe9295e0b exclu du 31 (VERDICT …-ss67)
Branche a/l-woche-1111 @c518b673c ; sur origin/coord/train-ecrans-5 @fddbebab1e : 13 devant / 0 derrière ; merge-tree PROPRE (vérifié). Fichiers (vérifié) : src/lib/woche.js, RAPPORT, 6 bancs neufs l-woche-1111, 1 banc existant modifié (ci-dessous). Migrations : aucune.
Contenu : l-woche 1-4 (P032-4, P001-4, M1-M3, F1, lenteur 3/3b, absences 4) + correctifs 4b/2c. Rouges levés : n270 ⑨ / n320 ⑦ (un événement par Schicht ; annulations d'anciens UID dans buildICSAltBereinigung, sans appelant) ; JOSAN-V2-L03 ②⑤⑥ (index normalisé hors de la Map).
BANC EXISTANT MODIFIÉ — à juger par A : src/lib/__tests__/n320-…verschwand….test.js ⑫ : l'attente passe de « la casse reste distincte » (undefined) à « Abwesend » + un autre nom reste undefined, au nom du Wortlaut 169 (« la casse ne distingue jamais deux personnes », comme n345/n321 ⑬). Pas une borne ; c'est un changement d'attente motivé. Le chef l'accepte par analogie avec n345 sauf objection de A.
Bancs [DIT] : 450 lecteurs de lib/woche.js, 3 commandes TZ=Europe/Berlin : code 0 / 0 / 0 ; eslint 0 ; build 0.
ATTENTION À LA FONTE : a/train-31-assemblage-1111 porte le revert bbf82f64d de v2 ; merger c518b673c dessus RETIRE ses changements (arbre vert trompeur). Procédure jouée par la fenêtre : `git revert bbf82f64d` (revert du revert) puis merge de c518b673c → propre, woche.js identique. Sinon : la fondre au 32 sur une base sans ce revert.

