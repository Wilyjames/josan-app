# Interrupteur `d8:arbzg_zeilen` (D8, 14.11.2026)

- Clé : `app_config.read_from["d8:arbzg_zeilen"] = "an"`. Absente = AUS = aujourd'hui.
- Migration : `20261113433110` (décision du propriétaire 14.11 04:00Z : colonne « affecté » = `schicht_zeilen.gemeldet_mitarbeiter_id`,
  MAIS l'ArbZG reste désactivé : `planung:arbzg_streng` reste « aus »).
- Sous AN, l'ArbZG serveur (plafond du jour, repos 11 h) compte aussi les Schichten où le MA est inscrit (gemeldet) :
  `arbzg_tag_befund`, `arbzg_schicht_tor`, et une porte neuve `arbzg_zeile_tor` sur `schicht_zeilen`.
- DEUX VERROUS : un refus n'arrive que si `planung:arbzg_streng = an` ET `d8:arbzg_zeilen = an`.
  Tant que `planung:arbzg_streng` est aus, cette clé ne change rien au plan.
- Limite (comme aujourd'hui) : écritures sous `josan.intern` (miroir KV), service_role ou déclencheur non jugées.
- Allumage : phrase du propriétaire. Éteindre : retirer la clé.
- Banc : `src/__tests__/d8-1114/d8-arbzg-zeilen-pglite.test.js`.
