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

## Voreinstellung (§2bis, C2-EINSTELLEN-B, lot 23, 18.12.2026)

**Empfehlung: an.** Toutes les valeurs sont déjà posées dans le moteur ; rien à régler par l'utilisateur, aucun fichier ajouté :
- marge avant le début de service `margeMin` = 0 (`letzterMoment.js:36`) — concept 8.4, exemple chiffré « 20 h 15 en l'absence d'autre marge » ;
- réserve : au plus 50 postes supplémentaires essayés (`fragilitaet.js:127`) ; recherche d'affectation bornée à 200 000 nœuds (`ersatz.js:53`) ;
- points uniques de rupture : par défaut toutes les ressources du plan (`fragilitaet.js:110`).

Volontairement sans défaut (une mesure ne s'invente pas) : capacité de la suppléance bureau (`buero.js`, R29 → « nicht gemessen »),
montants de storno (« nicht gemessen »). Plafond `mandat` du coût : décision humaine (Geld bleibt beim Menschen).

Lohn/Projekte : manuell, auf Wunsch des Chefs.
