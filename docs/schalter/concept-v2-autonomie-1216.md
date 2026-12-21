# concept:v2_autonomie_1216

**Profil** : kein Bildschirm — reiner Motor, von keinem Profil direkt sichtbar (nur über die V2-Bildschirme, die ihn rufen).

**Clé** : `read_from["concept:v2_autonomie_1216"]` = "an" (AUS par défaut), client seulement.
**Rückweg** : clé absente ou ≠ "an" → rien n'appelle `src/modules/v2/autonomie/` ; hors src/modules/v2 seuls les hôtes nommés
importent v2 (banc `zeit/__tests__/zeit.test.js` « AUS = l'app identique »), l'app est identique à l'octet. Aucune donnée,
aucun stockage, aucune migration. Banc de pureté du moteur : `autonomie/__tests__/zulaessigkeit.test.js`. Inventaire 16.6 : `v2/__tests__/rueckweg-16-6-1219.test.js`.

**Ce que fait la clé** : ouvre la lecture de l'autonomie V2 (lot T-D, concept ch. 14) : admissibilité d'un geste et catalogue, en LECTURE SEULE ; aucune exécution (l'exécution est la clé concept:v2_ausfuehrung_1216).

**Empfehlung: an.** Valeurs par défaut : celles du moteur, déjà posées dans le code et sourcées dans le rapport
`docs/v2-1216/rapports/T-D.md` ; rien à régler par l'utilisateur. Le moteur ne lit que ce que l'app a déjà lu ; ce qui n'est
pas lu reste « nicht gelesen », ce qui n'est pas mesuré « nicht gemessen ».

Lohn/Projekte : manuell, auf Wunsch des Chefs (le moteur ne lit pas la paie et n'écrit rien dans les projets).

Fiche posée par C2-RUECKWEG (concept 16.6) : la clé existait dans le code sans fiche.
