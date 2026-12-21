# `fuhrpark:fs_sperre_server_1130` — le serveur refuse la remise d'un véhicule à un permis expiré

**Lot** audit L6 (30.11.2026) · branche `m3/lot-l6` · migration `20261130160000_fuhrpark_protokoll_pflicht_server.sql`
**État livré** ÉTEINT (clé absente).

| | AUS (absente, autre valeur) | AN |
|---|---|---|
| `trg_17_fuhrpark_protokoll_pflicht` (app_state, `state:fuhrpark`) | seule la signature est jugée (un PV neuf sans `unterschriftId` → 42501, toujours) | en plus : une Übernahme NEUVE, ou un véhicule dont `mitarbeiterId` passe à un autre homme, est refusée 42501 « Führerschein abgelaufen seit TT.MM.JJJJ … » quand le permis de cet homme est expiré |

Le permis : la pièce `typ-fuehrerschein` de `state:verwaltung` (`dok-fs-<maId>` gagne), sinon l'ancienne fiche
`state:fuhrpark.fuehrerscheine` (`public._fz_fs_karte`, jumeau de `lib/befaehigungen.js#fuehrerscheineSicht`).
Seule l'EXPIRATION est refusée (un fait du document) ; « kein Führerschein erfasst » et les périodes futures de
`zuordnungen` restent au navigateur. Une Rückgabe, une révocation, un conducteur inchangé passent toujours.
Le compte serveur (sans claims, service_role) n'est pas jugé.

**Allumer** : `update public.app_config set value = value || '{"fuhrpark:fs_sperre_server_1130":"an"}'::jsonb where key = 'read_from';`
**Éteindre** : `update public.app_config set value = value - 'fuhrpark:fs_sperre_server_1130' where key = 'read_from';`
**Banc** : `src/__tests__/audit-l6/l6-fuhrpark-protokoll-pflicht-pglite.test.js` (③).

**Vague 2 (30.11.2026)** — à poser AVANT d'allumer : `20261130161400_fuhrpark_pflicht_upsert_widerruf.sql`
(le chemin upsert relit la ligne en place comme OLD ; un Widerruf qui rend le véhicule passe toujours).
Banc : `src/__tests__/audit-l6/l6-v2-pflicht-upsert-widerruf-pglite.test.js`.
