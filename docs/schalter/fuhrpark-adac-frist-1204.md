# `fuhrpark:adac_frist_1204` — la fin du Schutz ADAC : une cloche et un fait du Netz

**Lot** M10 T5a (04.12.2026) · branche `m10/zw-waechter-signale-1204` · migration `20261204200120_fuhrpark_adac_frist.sql`
(`_fz_adac_soll`, `fuhrpark_adac_ticken`, `tagesbericht_netz_ereignisse_fuhrpark` redéfinie, job `fuhrpark-adac` `39 4,5 * * *` = 06:39 Berlin) ;
client : `drahtVorschlaege.js` (S100), `netzVorschlaege.js`, `netzVerbindungen.js`, `signalRegister.js` (adac_laeuft_ab), `verdrahtung.js`.
**État livré** ÉTEINT (clé absente).

| | AUS | AN (et `waechter_uhr.aktiv` pour la cloche ; `tagesbericht:netz` pour le fait) |
|---|---|---|
| Cloche | aucune (comme hier : ADAC n'avait ni signal ni cloche) | J-30 (info), J-7, J0, abgelaufen (wichtig), typ `fz_adac`, ziel `fzadac`, une fois par fait |
| Destinataire | — | le PORTEUR DU JOUR de `lager_fuhrpark` (`netz_motor_traeger`), `konto:<uuid>` ; sans porteur : `dispo:fuhrpark` |
| Netz D2 | `tagesbericht_netz_ereignisse_fuhrpark` = corps de 20261129901500 (lignes « -- lot T5 » inertes) | fait `fuhrpark:adac_faellig`, objet `<id>.<AAAAMMJJ>` (fenêtre J-30..J+30) |
| Lien | absent du catalogue | S100 `ereignis:fuhrpark:adac_faellig` → Ablauf `fahrzeug`, schutz geld (niveau 1 au plus) ; propose seulement après le « Ja » de la Leitung dans Verbindungen |
| Registre des signaux | inchangé | `adac_laeuft_ab` (lager_fuhrpark) |

Source : `state:fuhrpark` (`adac`, `adacBis`) ; la colonne `fahrzeuge.adac_bis` n'est jamais écrite par le miroir
(tSpeichern n'en porte pas les champs ADAC), elle n'est donc pas lue. Texte : plaque · nom et date, JAMAIS le numéro
ADAC. Un fait déjà sonné (cloche non retirée, quel qu'en soit le porteur) ne sonne plus. Plafond 500, `dauer_ms`, aucun DELETE.
Source illisible → `nicht_gelesen`.

**Allumer** : `update public.app_config set value = value || '{"fuhrpark:adac_frist_1204":"an"}'::jsonb where key = 'read_from';`
puis, pour le Netz, la Leitung répond « Ja » au lien S100 dans Tagesbericht → Verbindungen (personne ne le fait à sa place).
**Vérifier** : `cron.job` contient `fuhrpark-adac` ; après 06:39, `cron.job_run_details` succeeded ;
`select an, count(*) from public.notifications where typ = 'fz_adac' group by 1;` ; au passage suivant du Netz, des lignes S100 en niveau ≤ 1.
**Éteindre** : retirer la clé (le tick rend `aus`, le fait disparaît, le lien quitte le catalogue).
**Inverse** : `supabase/rollback/20261204200120_fuhrpark_adac_frist_inverse.sql` (rend le corps de 20261129901500 à l'octet).
**Bancs** : `src/__tests__/m10-t45/t45-adac-frist-pglite.test.js`, `t45-client-aus-an.test.jsx`, `t45-schirm-rendu.test.jsx`.
