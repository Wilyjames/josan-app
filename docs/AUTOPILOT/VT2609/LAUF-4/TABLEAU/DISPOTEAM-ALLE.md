# DISPOTEAM-ALLE — toute l'équipe Disposition dans « Team & Nachrichten »

Demande du propriétaire (06.11) : « ça ne prend que ceux qui sont online… améliore le concept ».
Branche `coord/dispoteam-alle`, depuis `coord/prod-hotfix-3e23` (c8c924263).

| date | état |
|---|---|
| 06.11.2026 | livré : trois groupes (Gespräche / Online / Team), recherche, en-tête « N online · M im Team », mention hors ligne, état vide à 4 raccourcis. Banc `dispoteam-alle.test.jsx` rouge 10/11 sur c8c924263, vert 11/11 ; 7 mutants tués. Captures dans `dispoteam-alle/`. |
| 06.11.2026 | ajout coord : plus aucun e-mail affiché comme nom (nameAusEmail dans roles.js, 3 lignes remplacées, 1901 constant ; anzeigeName dans dispoteam ; dispoIch du chat). 3 anciens bancs alignés (s61, wortlaut-260, dispoteam-logic vorname). 11 mutants tués au total. |
| 06.11.2026 | partie 2 : six modes (Nachricht, Frage, Aufgabe réservée chefin/teamleiter/master, Empfehlung, Verweis, Erinnerung) + Dringend, push A (titres par type, kritisch), bandeau B (PushEinladung paramétrée, 7 j). Banc dispoteam-arten rouge 16/16 sur c8c924263, vert ; 14 mutants tués. App.jsx:5577 (data) en attente du jeton. |
| 06.11.2026 | partie C : Erinnerung programmée (colonne notifications.sichtbar_ab, migration 20261106140000 à poser par la coordination, staging d'abord ; notification_upsert inchangée, pforte notification_upsert_geplant ; push_faellige_beanspruchen + push_uhr_ticken filtrés ; cloche filtrée côté client ; notify touché). Banc pglite 7/7, 6 mutants tués. |
