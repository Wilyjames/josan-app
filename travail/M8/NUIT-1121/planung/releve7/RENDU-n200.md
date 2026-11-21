RENDU n°200 — LOT SEUL (écriture bestaetigung : Verlauf) · EMPILÉ sur n°199 c6094b13ae (lui-même sur 621393fd8e) : même ligne d'import de bestaetigung/repository.js · OUI de M3 REQUIS sur cette tête.
Clé neuve : bestaetigung:gehalten_verlauf_1121 (AUS = aujourd'hui ; fiche docs/schalter/bestaetigung-gehalten-verlauf-1121.md).
Branche m8/nuit-gehalten-verlauf-1121 · tête b369bca85c1a98288c7bd578815a6f4d8b0c2f44 · arbre f35cb1570409ee14ee8a6df3410eb2186a98651e · rouge 8d41a62fee.
Fichiers (contre c6094b13ae) : bestaetigung/gehaltenerVerlauf.js +43 (neuf) ; bestaetigung/repository.js 2+/2− (l.214 sSet de kv.antwort + .catch, ligne d'import : remplacements ; l.270 de la semaine NON touchée) ; 1 banc ; 1 fiche. App.jsx/styles.js/roles.js : 0.
TRANCHÉ : AU GESTE. Le rejeu (ausstandSelbstErledigen) ne connaît que la valeur de state:conf2 — ni personne, ni Schicht, ni ancien statut. La ligne est la même que celle de la réponse écrite (auteur, rôle, vorher→nachher, motif, ref, quelle, Baustelle) + details.gehalten = true ; une par geste (marque tag|schichtKey|status|gesteTs : les essais rejoués du même geste n'en ajoutent pas) ; void, erreurs avalées.
LIMITE dite : écrite même si la saisie est garée au rejeu (comme la cloche du n°96) ; le refus « bestaetigung_verweigert / schreiben_fehlgeschlagen » reste écrit, inchangé, quelques ms APRÈS la ligne de succès gardée.
ROUGE AVANT : TZ=Europe/Berlin npx vitest run src/__tests__/m8-nuit-1121/gehalten-verlauf.test.js --maxWorkers=2 → EXIT=1, 2 failed | 3 passed (« expected [] to have a length of 1 but got +0 »).
VERT APRÈS : même commande → EXIT=0, 5 passed.
Voisins : 21 bancs citant schicht_abgelehnt / schicht_bestaetigt / bestaetigung_verweigert / schreiben_fehlgeschlagen + tout m8-nuit-1121 + lauf4/kontrollen + bestaetigung/__tests__ → EXIT=0, 106 fichiers, 889 tests. eslint 0.
Ce que l'utilisateur voit (clé « an ») : Disposition, Verlauf (domaine bestaetigung) : après une réponse donnée hors ligne et gardée, une ligne « schicht_abgelehnt » (ou bestaetigt / pendeln) au nom du Mitarbeiter, offen → abgelehnt, avec son motif, à côté du refus de la porte. AUS : seul le refus, comme aujourd'hui.
Hérités : aucun. Non joué : monde PGlite (Verlauf en table) ; « Ganze Woche » gardée (woche_bestaetigt) ; chaîne LAUF 4 (aucun écran touché).
Merge-tree : empilé sur le n°199 (même branche-mère) — aucun conflit possible.
