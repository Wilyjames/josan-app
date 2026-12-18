# concept:v2_resilienz_1216

**Profil** : kein Bildschirm — reiner Motor, von keinem Profil direkt sichtbar (nur über die V2-Bildschirme, die ihn rufen).

**Clé** : `read_from["concept:v2_resilienz_1216"]` = "an" (AUS par défaut), client seulement.
Rückweg : clé absente ou ≠ "an" → rien n'appelle `src/modules/v2/resilienz/` ; aucun écran n'importe ce module, l'app est
identique à l'octet. Aucune donnée, aucun stockage, aucune migration.

**Ce que fait la clé** : ouvre la résilience V2 (lot T-C, concept V2 ch. 10–12) : retrait de chaque ressource (véhicule,
logement, titulaire) rejoué sur copie, repli indépendant, point unique de rupture, réserve, derniers instants (Berlin),
suppléance bureau, lits nuit par nuit, coût après réservation. Les lecteurs reçoivent leurs outils injectés (aucun chemin
vers la paie, banc keine-lohn).

**Aucune UI**. Rapport : `docs/v2-1216/rapports/T-C.md`.
