# `fuhrpark:tuev_60_server_1204` — le palier 60 jours du TÜV posé par le serveur

**Lot** M10 T4a (04.12.2026) · branche `m10/zw-waechter-signale-1204` · migration `20261204200100_fuhrpark_tuev_60_server.sql`
(`_fz_tuev60_soll`, `fuhrpark_tuev60_ticken`, job pg_cron `fuhrpark-tuev-60` `19 4,5 * * *` = 06:19 Berlin) ;
navigateur : `src/modules/fuhrpark/server60.js`, `FuhrparkWaechter.jsx` (lignes inchangées en nombre).
**État livré** ÉTEINT (clé absente).

| | AUS (clé absente ou ≠ « an ») | AN (et `waechter_uhr.aktiv`) |
|---|---|---|
| Palier 60 du TÜV (31 à 60 jours, typ `fz_tuev`, « TÜV-Termin planen », info) | FuhrparkWaechter, seulement navigateur Dispo ouvert (hier, à l'octet) | le tick serveur, chaque matin, même sans navigateur ; FuhrparkWaechter ne l'ENVOIE plus |
| Paliers 30 / 7 / abgelaufen | serveur (20261130020000, 160100), inchangé | inchangé |
| Retrait (`raeumeAuf`) des cloches `fz-tuev:` | navigateur, inchangé | navigateur, inchangé (son soll garde le palier 60 : rien n'est retiré à tort) |

Même règle que le navigateur (parité au banc) : id `fz-tuev:<id>:<tuevBis brut>:60:<an>`, destinataires
`dispo:fuhrpark`, `dispo:chefin` et `ma:<conducteur>` (fuhrparkGlockeEmpfaenger, protocole d'Übernahme), mêmes textes,
ziel (`fzwartung` / `profil`). Pas le porteur du jour : une cloche `konto:` aurait un autre id et serait retirée par
le `raeumeAuf` du navigateur ; l'« équivalent en vigueur » pour cette famille est l'adresse du navigateur, comme pour
les paliers 30 / 7. Plafond 500 par passage, le reste au suivant ; `dauer_ms` rendu ; jamais de DELETE.
Source illisible : `{lauf:"nicht_gelesen"}`, rien écrit (jamais « en ordre »).

**Allumer** : `update public.app_config set value = value || '{"fuhrpark:tuev_60_server_1204":"an"}'::jsonb where key = 'read_from';`
(le navigateur suit à son prochain chargement de `read_from` ; tant que `waechter_uhr.aktiv` est faux, il continue seul).

**Vérifier après l'allumage** (lecture seule) :
- `select jobname, schedule from cron.job where jobname = 'fuhrpark-tuev-60';` → une ligne.
- le lendemain 06:19 : `select status, return_message from cron.job_run_details d join cron.job j using (jobid) where j.jobname = 'fuhrpark-tuev-60' order by start_time desc limit 2;` → succeeded.
- `select count(*), count(distinct quelle_id) from public.notifications where typ = 'fz_tuev' and quelle_id like 'fz-tuev:%:60:%' and created_at > now() - interval '1 day';` → pas de doublon par (empfaenger, quelle).

**Éteindre** : retirer la clé (`value - 'fuhrpark:tuev_60_server_1204'`) : le tick rend `{lauf:"aus"}`, le navigateur reprend.
**Inverse** (jamais joué d'office) : `supabase/rollback/20261204200100_fuhrpark_tuev_60_server_inverse.sql` (job et 2 fonctions ; aucune ligne effacée).
**Bancs** : `src/__tests__/m10-t45/t45-tuev-60-server-pglite.test.js` (AUS, horloge, parité, illisible, volume, droits, inverse),
`src/__tests__/m10-t45/t45-client-aus-an.test.jsx` (AUS md5, AN sans double sonnerie).

**Profil** : Sichtbar für: Büro-Profile (Disposition) — keine Profil-Garde zwischen der Dispo-Hülle und der Lesung, unabhängig von der Ansicht; die Mitarbeiter-App ist nicht betroffen. Beleg: `src/legacy/App.jsx:3284` (`screen==="dispo"`), `src/legacy/App.jsx:5557` (`FuhrparkWaechter`).
