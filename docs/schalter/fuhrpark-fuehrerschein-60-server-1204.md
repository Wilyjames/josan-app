# `fuhrpark:fuehrerschein_60_server_1204` — le palier 60 jours du permis posé par le serveur

**Lot** M10 T4a (04.12.2026) · branche `m10/zw-waechter-signale-1204` · migration `20261204200110_fuhrpark_fuehrerschein_60_server.sql`
(`_fz_fs60_soll`, `fuhrpark_fs60_ticken`, job `fuhrpark-fs-60` `27 4,5 * * *` = 06:27 Berlin (M10-A1 : était 29, minute interdite)) ;
navigateur : `src/modules/fuhrpark/server60.js`, `FuehrerscheinWaechter.jsx` (lignes inchangées en nombre).
**État livré** ÉTEINT (clé absente).

| | AUS | AN (avec `fuhrpark:fz02_fristen_glocken` = an et `waechter_uhr.aktiv`) |
|---|---|---|
| Palier 60 du permis (31 à 60 jours, typ `fz_fuehrerschein`, info) | FuehrerscheinWaechter, navigateur ouvert (hier) | le tick serveur ; le navigateur ne l'ENVOIE plus (son retrait reste le même) |
| Paliers 30 / 7 / abgelaufen | serveur (20261130160100), inchangé | inchangé |

Même carte des permis que le tick existant (`_fz_fs_karte` : fuhrpark.fuehrerscheine + verwaltung.maDokumente) ; ids
`fz-fs:<maId>:<gueltigBis>:60:<an>` pour `dispo:fuhrpark` et `ma:<maId>` (adresse du navigateur, même raison que le TÜV :
un id `konto:` serait retiré par le navigateur). Un MA sans compte : compté `ohne_empfaenger`, rien posé (comme le
navigateur). `fz02` AUS → `{lauf:"fz02_aus"}`. Source illisible → `nicht_gelesen` ; verwaltung sans `maDokumente` →
`ohne_verwaltung` ; rien écrit. Plafond 500, `dauer_ms`, aucun DELETE.

**Allumer** : `update public.app_config set value = value || '{"fuhrpark:fuehrerschein_60_server_1204":"an"}'::jsonb where key = 'read_from';`
**Vérifier** : `cron.job` contient `fuhrpark-fs-60` ; après 06:27, `cron.job_run_details` succeeded ;
`select count(*) from public.notifications where typ = 'fz_fuehrerschein' and quelle_id like 'fz-fs:%:60:%' and created_at > now() - interval '1 day';` plausible, pas de doublon.
**Éteindre** : retirer la clé. **Inverse** : `supabase/rollback/20261204200110_fuhrpark_fuehrerschein_60_server_inverse.sql`.
**Bancs** : `src/__tests__/m10-t45/t45-fuehrerschein-60-server-pglite.test.js`, `src/__tests__/m10-t45/t45-client-aus-an.test.jsx`.

**Profil** : Sichtbar für: Büro-Profile (Disposition) — keine Profil-Garde zwischen der Dispo-Hülle und der Lesung, unabhängig von der Ansicht; die Mitarbeiter-App ist nicht betroffen. Beleg: `src/legacy/App.jsx:3284` (`screen==="dispo"`), `src/legacy/App.jsx:5557` (`FuhrparkWaechter`).
