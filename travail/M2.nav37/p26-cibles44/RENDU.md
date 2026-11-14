# nav37 — P26 (cibles 44 px) : contrôle visuel local sur le candidat 40 — 16:10Z
Cible : origin/m4/train40-cand-v2-1114 @52a0ddf0a8 (contient le delta edd793c20d : .sx-link hors liste). Build local (faux back PGlite, monde du banc), AUCUNE ouverture du staging ni de la prod. 390 px (doigt) et 1440 px (souris, puis doigt forcé), clair/sombre.
Règle P26 : `@media (pointer:coarse)`, min-height var(--tap,44px) sur .ca-btn.ca-sm, .qmu-btn, .btn-dark.sm, .btn-addp, .dc-blick-tab, .btn-wa.sm, .drow.klickbar.

| cible | écran local | 390 doigt (h min / débord) | 1440 souris | 1440 doigt |
|---|---|---|---|---|
| .qmu-btn (9) | QM-Übersicht | 44 / 0 | 28 (inchangé, règle éteinte) | 44 / 0 |
| .dc-blick-tab (3) | Datencenter | 44 / 0 | 44 | 44 |
| .ca-btn.ca-sm (2) | Baustellen-Postfach | 44×44 / 0 | 23 | 44 |
| .btn-dark.sm (1) | Baustellen-Postfach | 44 / 0 | 44 | 44 |
| .drow.klickbar (2) | Baustellen-Postfach | 84 / 0 | 44 | 44 |
| .btn-addp (2) | Stammdaten | 44 / 0 | 38 | 44 |
| .btn-wa.sm | NON ATTEINT | — | — | — |
Défauts : 0 sur ces 6 cibles — rien ne déborde (écart de largeur de page 0, aucun élément hors fenêtre), pas de texte coupé dans une cible, pas de bouton nu, mode sombre identique en structure. Les 44 px n'apparaissent qu'au doigt (souris = valeurs d'aujourd'hui), comme voulu.
**Non couvert, dit sans détour** : .btn-wa.sm (UnbestaetigtBoard l.680) n'est rendu que pour une personne à relancer dont le plan est déjà envoyé et qui a un numéro ; dans le monde du banc le tableau montre « Erst den Plan senden » à la place, donc 0 élément. Je ne l'ai pas forcé (il faudrait semer l'envoi du plan). Aussi : Material › Mietmaterial n'a aucun loyer ouvert dans la graine → pas de bouton « Rückgabe » ; la cible .btn-dark.sm est mesurée au Postfach.
Remarque : sur Stammdaten, 390 px, le mesureur de « texte collé au bord » signale 20 éléments ; la prod (86cba9abef, même graine, même écran) en signale aussi 20 → préexistant, pas dû à P26. (Sur le Postfach, le build prod ne montre pas les 3 cibles : écran plus ancien / données, non investigué.)
Mesures brutes : mesures-o390.json, mesures-o1440.json, mesures-o1440t.json, mesures-oprod.json (sans captures : certains écrans montrent des noms de la graine, E78).
