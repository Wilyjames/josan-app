# zwilling:q5_t7_1213

**Clé** : `read_from["zwilling:q5_t7_1213"] = "an"` (AUS par défaut). Lot t7, suite du contre-audit Q5
(`docs/z1-rapports/q5-contre-audit-1213.md`, tableau final `docs/z1-rapports/TABLEAU-FINAL-CONCEPT-1213.md`, lignes 332 à 354).
Lue avec `schalterAn` (`src/lib/schalterKarte.js`), comme les autres clés `zwilling:*`.

**AUS** : rien ne change, à l'octet.

## Ligne 347 — Arbeitsunfall : la QM et le Fuhrpark (concept ch. 13)

- **AN** : `unfallGlocken` (`src/modules/arbeitsunfall/logic.js`) ajoute deux cloches aux deux d'hier (Verwaltung, Einsatzleitung) :
  - `dispo:qm` → vue « abweichungen » : « Ursache und Maßnahme festhalten » ;
  - `dispo:fuhrpark` → vue « fzereignis » : « Fahrzeug beteiligt? Verbandbuch und BG-Anzeige prüfen ».
- Ces cloches portent encore moins que celles d'hier : la Baustelle et l'heure, **sans nom, sans rien de médical** (art. 9 DSGVO).
  Ids `arbeitsunfall:<id>:qm` et `arbeitsunfall:<id>:fuhrpark` : une seule cloche par profil, même si l'envoi est rejoué.
- La part Geschäftsführung (alarme directe) relève du lot F5b (UnfallAlarm, GfCockpit) : elle n'est pas ici.
- Banc : `src/modules/arbeitsunfall/__tests__/q5-t7-unfall-qm-fuhrpark-1213.test.js` (AUS à l'identique ; AN : cibles ouvrables par
  leur profil ; ni nom ni santé).

**Retour** : clé ≠ "an". Aucune migration.
