# `material:miete_ende_server_1204` — la fin d'une location de matériel sonne au serveur

**Lot** M10 T5b (04.12.2026) · branche `m10/zw-waechter-signale-1204` · migrations `20261204200130_material_miete_ende_server.sql`
(`_mat_miete_soll`, `material_miete_ende_ticken`, job `material-miete-ende` `49 4,5 * * *` = 06:49 Berlin) et
`20261204200150_netz_d2_material.sql` (groupe D2 `material`) ; client : S101 (`drahtVorschlaege.js`), `netzLauf.js#netzEreignisGruppen`,
fonction edge `netz-vorschlaege` (n'appelle le groupe que sous la clé), `signalRegister.js` (miete_ende).
**État livré** ÉTEINT (clé absente).

| | AUS | AN (et `waechter_uhr.aktiv` pour la cloche ; `tagesbericht:netz` pour le fait) |
|---|---|---|
| Écran Miete | indices « Rückgabe in n Tagen / heute / überfällig » (inchangés) | inchangés |
| Cloche | aucune | location OUVERTE (ni rendue, ni archivée), retour prévu dans 1 à 3 jours (info), aujourd'hui ou dépassé (wichtig), typ `mat_miete_ende`, ziel `material` |
| Destinataire | — | porteur du jour de `material_logistik`, sinon `dispo:material` |
| Netz | groupe `material` jamais appelé (ordre d'appels de l'edge = hier) | fait `material:miete_ende` `<id>.<AAAAMMJJ>` (même règle, dépassé depuis 30 jours au plus) → S101 → Ablauf `mietmaterial`, schutz geld : NIVEAU 1 au plus, la Leitung décide |

ARGENT : la cloche AVERTIT seulement. Ni prix, ni caution, ni frais, ni loueur ne sont lus pour la cloche ni écrits
dans son texte (désignation · Baustelle · date). Un fait = une sonnerie ; plafond 500 ; `dauer_ms` ; aucun DELETE ;
`state:material` illisible → `nicht_gelesen`.
HORS LOT : les indices « Baustelle beendet » / « nicht (mehr) im Plan » de `mieteEnde.js` (plan des semaines, archive
des Baustellen, clôture de projet derrière une clé AUS) restent à l'écran.

**Allumer** : `update public.app_config set value = value || '{"material:miete_ende_server_1204":"an"}'::jsonb where key = 'read_from';`
puis « Ja » de la Leitung au lien S101 (Verbindungen) pour la proposition du Netz.
**Vérifier** : `cron.job` contient `material-miete-ende` ; après 06:49 succeeded ; `select an, count(*) from public.notifications where typ = 'mat_miete_ende' group by 1;`.
**Éteindre** : retirer la clé. **Inverses** (jamais d'office, dans cet ordre) : `supabase/rollback/20261204200150_netz_d2_material_inverse.sql`
(si la clé Bestand est aussi éteinte) puis `supabase/rollback/20261204200130_material_miete_ende_server_inverse.sql`.
**Bancs** : `src/__tests__/m10-t45/t45-miete-ende-server-pglite.test.js`, `t45-client-aus-an.test.jsx`, `t45-schirm-rendu.test.jsx`.
