# concept:v2_ausfuehrung_1216

**Profil** : kein Bildschirm — reiner Motor, von keinem Profil direkt sichtbar (nur über die V2-Bildschirme, die ihn rufen).

**Clé** : `read_from["concept:v2_ausfuehrung_1216"]` = "an" (AUS par défaut), client seulement.
Rückweg : clé absente ou ≠ "an" → les portes de `src/modules/v2/ausfuehrung/tore.js` rendent `aus` pour toute opération ; aucun
écran n'importe encore ce module, l'app est identique à l'octet. Aucune donnée, aucun stockage, aucune migration.

**Ce que fait la clé** : ouvre l'exécution sous contrôle V2 (lot T-A vague 2, concept V2 ch. 14) : portes Autopilot par
opération (paie interdite à tout niveau, Lexoffice/geld/externe → humain), revérification juste avant d'agir
(`vorpruefung`), exécution idempotente par les portes existantes (`ausfuehren`), reprise après échec partiel
(`wiederaufnahme`), « action ≠ résultat » (`wirkung`). Rien n'est exécuté sans main injectée par l'appelant.

**Aucune UI**. Rapport : `docs/v2-1216/rapports/T-A.md`.
