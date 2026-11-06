# Lot anrufen (LAUF 4)

Demande : un bouton d'appel (lien tel:, gratuit, sans service tiers) partout où c'est utile. Jeton App.jsx : 4 remplacements purs (13808, 20742, 21120, 21186).

| Date | Tête | État |
|---|---|---|
| 06.11.2026 | (ce commit) | RENDU — anrufHref (nettoyage, +49, vide/invalide → pas de lien), ContactActions appelle par défaut, boutons « anrufen » dans la cloche (Notfall/Problem/Absage, seulement dispo:), SchichtDetail, Unterkunft, en-tête Dispo↔MA ; hotfix prod-hotfix-3e23 fusionné ; banc 31 tests (rouge 24/29 sur 26e4d78de), mutants A1–A9 tués ; chaîne au point fixe, portes 0/0, gate-sweep 40/40, build vert. |
| 06.11.2026 | 64eecaaca | REJETÉ par la coordination (B1 numéro dans state:notifv2, M1 r34, M2 anrufHref laxiste, M3 payload forgeable, m1–m4). |
| 06.11.2026 | (ce commit) | RENDU tour 2 (A) — plus aucun numéro ni champ anrufen dans une glocke : « Kontakt öffnen » ouvre le fil, l'appel est dans l'en-tête du fil (anrufHref, Stammdaten) ; M2 règle stricte + forme rangée 49…, M1 cherry-pick dcc80966e, m1 (App.jsx 408 + 13808, 2/2), m3 (jamais d'appel anonyme, LnManagementView nommé) ; banc 55 tests, 22 rouges sur 64eecaaca ; 11 mutants tués dont X3 ; 236 fichiers voisins verts ; chaîne au point fixe, portes 0/0, gate-sweep 40/40, build. |
