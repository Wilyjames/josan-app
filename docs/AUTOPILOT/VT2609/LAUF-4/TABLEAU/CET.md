# CET — ligne d'état

Fenêtre « Active CET environment » (session cloud), branche `claude/active-cet-environment-72cko6`.
Seul écrivain du catalogue `scripts/v10/lauf4/ecran/rezepte/` (décision de la coordination du 13.10).
Le registre de chaque porte relevée est dans `scripts/v10/lauf4/ecran/rezepte/PORTES-SANS-GABARIT.md`.

| Date (Berlin) | État | Quoi |
|---|---|---|
| 13.10.2026 01:20 | EN MAIN | Gabarits de porte, lots W07 et suivants (W19, W21 à W26 relancés après la limite de session de 00:50). Paquet 4 poussé : 16 gabarits au catalogue, 2732 gestes jouables sur la fenêtre (2688 avant le paquet 1), 0 régression. 304 portes relevées sur 516. |
| 13.10.2026 01:20 | BLOQUÉ (retenus, pas de moi) | 8 gabarits d'actions destructrices ou à défaut d'app, prêts et retenus : backup.dashboardsZuruecksetzen, backup.adminProtokolleLoeschen, backup.backupWiederherstellen, baustelleCascade.verwaisteBaustellendatenBereinigen, materialRepository.bewegungenLeeren, notationRepository.regelnZuruecksetzen, bueroRepository.eintragen et bueroRepository.monatPruefen (ces deux derniers vident la corbeille du Büro : src/modules/lohn/buero.js:232-233). 6 gabarits retenus pour le correctif K9 (braucht appliqué aux refus #deckung) : panneMelden, fahrzeugAnfrageStellen, einstellungenSpeichern, ereignisSpeichern, kfzKostenSpeichern, sonstigeAntraegeRepository.antragStellen. |
