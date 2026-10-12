# CET — ligne d'état

Fenêtre « Active CET environment » (session cloud), branche `claude/active-cet-environment-72cko6`.
Seul écrivain du catalogue `scripts/v10/lauf4/ecran/rezepte/` (décision de la coordination du 13.10).
Le registre de chaque porte relevée est dans `scripts/v10/lauf4/ecran/rezepte/PORTES-SANS-GABARIT.md`.

| Date (Berlin) | État | Quoi |
|---|---|---|
| 13.10.2026 01:20 | EN MAIN | Gabarits de porte, lots W07 et suivants (W19, W21 à W26 relancés après la limite de session de 00:50). Paquet 4 poussé : 16 gabarits au catalogue, 2732 gestes jouables sur la fenêtre (2688 avant le paquet 1), 0 régression. 304 portes relevées sur 516. |
| 13.10.2026 01:20 | BLOQUÉ (retenus, pas de moi) | 8 gabarits d'actions destructrices ou à défaut d'app, prêts et retenus : backup.dashboardsZuruecksetzen, backup.adminProtokolleLoeschen, backup.backupWiederherstellen, baustelleCascade.verwaisteBaustellendatenBereinigen, materialRepository.bewegungenLeeren, notationRepository.regelnZuruecksetzen, bueroRepository.eintragen et bueroRepository.monatPruefen (ces deux derniers vident la corbeille du Büro : src/modules/lohn/buero.js:232-233). 6 gabarits retenus pour le correctif K9 (braucht appliqué aux refus #deckung) : panneMelden, fahrzeugAnfrageStellen, einstellungenSpeichern, ereignisSpeichern, kfzKostenSpeichern, sonstigeAntraegeRepository.antragStellen. |
| 13.10.2026 01:40 | BLOQUÉ | Clause 548 (Sonnet 5 et Opus 5, jamais 5.5) : l'outil de sous-agents de cette session n'offre que des alias, mesurés à claude-sonnet-5-5 et claude-opus-5-5. Les 7 sous-agents relancés (W21 à W26, famille rz-lohn-vorschuss-abziehen) sont arrêtés. Cette session elle-même tourne en claude-opus-5-5 (modèle du lancement). Proposé à la coordination : (a) sessions cloud lancées avec le modèle explicite claude-sonnet-5, ou (b) cette session passée en Opus 5 par Wilfrid, sans sous-agent. Rien de neuf n'est lancé en attendant. Retenus prêts (Büro) : correction d'abord, décision de la coordination. |
