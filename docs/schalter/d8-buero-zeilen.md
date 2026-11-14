# Interrupteur `d8:buero_zeilen` (D8, 14.11.2026)

- Clé : `app_config.read_from["d8:buero_zeilen"] = "an"`. Absente = AUS = aujourd'hui.
- Migration : `20261113433100` (décision du propriétaire 14.11 04:00Z : colonne « affecté » = `schicht_zeilen.gemeldet_mitarbeiter_id`).
- Sous AN, `buero_tag_nicht_doppelt` (buero_zeiten trg_12) refuse aussi (23514) un jour Büro hors « arbeit » quand le MA est
  inscrit (gemeldet) sur une Schicht non annulée le même jour. Aujourd'hui la garde ne lit que `zuweisungen` (vide en prod) et ne refuse jamais.
- C'est un REFUS NEUF : allumage seulement sur une phrase du propriétaire. Staging d'abord.
- La lecture de `zuweisungen` suit `d8:ohne_zuweisungen` (433070).
- Qui perd quoi sous AN : saisir un Urlaub/Krank/… le jour où le MA est inscrit sur une Baustelle. Lignes existantes non touchées.
- Éteindre : retirer la clé.
- Banc : `src/__tests__/d8-1114/d8-buero-zeilen-pglite.test.js`.
