# PREUVE — coord/ln-nur-bestaetigt 98b2f5e33 (B.dispo iclp) : **ACCEPTÉ**
Base prod fa50f0de3 (merge-base exacte). patch-id `aa50ab321ee1` = annoncé. App.jsx non touché ; aucun SQL, aucune migration, aucun droit.
- ROUGE → VERT : banc neuf ln-nur-bestaetigt copié sur fa50f0de3 nu = 8/8 rouges ; sur la tête 8/8 verts.
- Bancs (modules/ln, lauf500, droits-fuites, modules/chat, team-chat-t2, 5 fichiers recalés) : 202 fichiers, 2952/2952.
- Chaîne : portes liens/refus 0 ; seul rouge kontrollen ⑦ hérité ; régénération = horodatages + `kopf` seulement (point fixe).
- ESLint 0, build 0, invariants 22520/1901/21440.
- Mutants 6/6 tués : L1 Nachtschicht ; L2 unbestaetigt ; L3 refusée demandée ; L4 garde du hook ; L5 pièce déposée listée « nicht möglich » ; L6 Ausfall de retour.
- merge-tree : propre contre hotfix-accueil, team-chat-t2a-e3, uebergabe… ; notif-mineurs et gf-projekte-t25 ne heurtent que des JSON LAUF-4 générés (déjà en conflit avec la prod seule), aucune source.
## Décisions (règles 1–3 : aucune question à Wilfrid)
1. Ausfall bezahlt exclue : lettre de la décision « gearbeitet UND bestätigt » ; une Ausfall n'est pas gearbeitet. Gardé.
2. Côté LN-Management (management.js, lnFehltGesamt, rechnung.js) : hors du lot, non bloquant. Esprit du Wortlaut = une seule règle ; le LN-Manager ne devrait pas voir « manquant » ce que le Sakra ne peut pas déposer. → lot suivant à ordonner par A (touche la facturation).
## Mineurs
- m-L1 = point 2 ci-dessus (incohérence Sakra / LN-Manager tant que le lot suivant n'est pas posé).
- m-L2 hooks.js:74 : `jetzt` figé au memo (deps data/name/q.data) ; écran ouvert au passage du Schichtende ne bascule qu'au prochain rafraîchissement.
- m-L3 logic.js:lnNichtMoeglich : toutes les Schichten futures chargées s'y listent (« in der Zukunft ») ; liste potentiellement longue.
