# Lot anrufen (LAUF 4)

Demande : un bouton d'appel (lien tel:, gratuit, sans service tiers) partout où c'est utile. Jeton App.jsx : 4 remplacements purs (13808, 20742, 21120, 21186).

| Date | Tête | État |
|---|---|---|
| 06.11.2026 | (ce commit) | RENDU — anrufHref (nettoyage, +49, vide/invalide → pas de lien), ContactActions appelle par défaut, boutons « anrufen » dans la cloche (Notfall/Problem/Absage, seulement dispo:), SchichtDetail, Unterkunft, en-tête Dispo↔MA ; hotfix prod-hotfix-3e23 fusionné ; banc 31 tests (rouge 24/29 sur 26e4d78de), mutants A1–A9 tués ; chaîne au point fixe, portes 0/0, gate-sweep 40/40, build vert. |
