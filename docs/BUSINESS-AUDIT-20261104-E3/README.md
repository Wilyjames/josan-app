# Lot E3 (back-end) — Business-Audit 05.11.2026 · ce que la coordination applique

Rien de ce dossier n'a été joué sur staging ni sur prod. Ordre conseillé.

## Migrations (supabase/migrations, additives, rejouables, bancs PGlite)

| Fichier | Constat | Effet |
|---|---|---|
| 20261105010000_audit_e3_status_check.sql | AUD-BACK-G6-013 | CHECK NOT VALID `schichten.ln_status ∈ {NULL,'X'}`, `geo_cache.art ∈ {geo,geoadr,route}` ; 0 ligne fautive (staging, prod) |
| 20261105010100_audit_e3_fahrzeuge_aktueller_ma.sql | AUD-D10-306 | le miroir fuhrpark pose `aktueller_mitarbeiter_id` → trg_50 tient `fahrzeug_zuordnungen` ; Nachzug (staging 11, prod 3 véhicules) |
| 20261105010200_audit_e3_unterkunft_fristen_glocken.sql | AUD-D12-006 p.2 | `uk_fristen_soll` / `uk_fristen_glocken` + pg_cron quotidien 05:47 UTC ; mêmes ids que l'Übersicht |
| 20261105010300_audit_e3_zuweisungen_stand.sql | AUD-BACK-G6-006 | COMMENT seulement ; bascule OUVERTE (raisons dans l'en-tête) |

`supabase/baseline/manifest-abweichungen.json` : entrées « ausstehend » des trois
premières — à retirer après application en prod + manifeste réécrit.

## Scripts d'opération (STAGING seulement)

Chacun : `…-trocken.sql` (lecture seule, `begin transaction read only; …; rollback;`),
`…-ausfuehren.sql` (une transaction, garde, sauvegarde, trace Verlauf),
`…-rollback.sql`. Joués sur PGlite par `src/__tests__/audit-e3/e3-betrieb-skripte-pglite.test.js`.

- **6a** `6a-staging-2026-08-*` — 2026-08 « geschlossen » = ligne `monatsabschluesse`
  (Übernahme L.8, SEMIS-213, daten NULL) que le KV ne porte pas → `offen`, motif,
  `monatsabschluss_verlauf` + Verlauf. La garde refuse si la ligne n'est pas exactement celle-là.
- **6b** `6b-staging-stammdaten-spiegel-*` — miroir Stammdaten allumé et réaligné
  (BETRIEB-STAGING-MESSREGELN §4) ; exige parité `abweichend = 0` et `fehlt = 0`,
  sinon tout est annulé. La garde refuse si le miroir est déjà allumé (prod).
- **3** `3-unterkunft-fristen-glocken-trocken.sql` — après la migration 010200 :
  ce que le premier passage écrirait / retirerait (lecture seule).

## admin-accounts --verify-jwt

Voir docs/BETRIEB-STAGING-MESSREGELN.md §3a (commande exacte, contrôle écran, retour).
