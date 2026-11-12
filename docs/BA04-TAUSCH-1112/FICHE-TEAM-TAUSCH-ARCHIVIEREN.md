# Fiche « à archiver » — voie RPC team_tausch_* (pour A.mig)

Décision transmise par M1 (12.11, réponse d'A …kdve) : **on ne retire rien**. La voie reste en place, simplement plus appelée par les cartes « Tausch an mich ».

- Serveur : migration 20261108200000 (`team_tausch_vorschlagen`, `_antworten`, `_zurueckziehen`, `_entscheiden`, `_lesen`, `team_tausch_dispo_konto`). Rien n'est modifié ni retiré.
- Client : `src/modules/anforderungen/tauschRepository.js` reste, inchangé.
- Plus appelée par : `MaFuerDich.jsx`, dont le défaut est désormais `tauschAntragRoute.js`, la route des Anträge, magasin SONSTIGE_KEY.
- Encore lue par : `maTeamB1/fuerDichPalette.js` et `teamLeser.js` (team_tausch_lesen), hors de cette prise. Ils resteront vides tant que `vorschlagen` n'a aucun appelant.
- Pour archiver plus tard (décision d'A, migration NEUVE uniquement, jamais une réécriture) : révoquer l'exécution des RPC team_tausch_*, puis classer la table en archive.
