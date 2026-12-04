-- ============================================================
--  M12 (03.12) — OF-2 / OF-3 : VÉRIFICATION STAGING, LECTURE SEULE.
--  À coller dans le SQL-Editor de STAGING (rôle service). Transaction READ ONLY + rollback : rien ne s'écrit.
--  Ne rend AUCUNE valeur secrète ni AUCUNE adresse : seulement des oui/non, des comptes, des codes.
-- ============================================================
begin transaction read only;

-- 1. Les clés (attendu avant l'essai : les deux absentes ou ≠ "an")
select k as schalter, coalesce(value ->> k, '(absent)') as wert
from public.app_config, unnest(array['ln:mail_ms_1203', 'auth:einladung_ms_1203']) as k
where key = 'read_from';

-- 2. Les migrations sont là (tables, colonne OF-3)
select to_regclass('public.ln_mail_uhr') is not null as of2_tabellen,
       exists (select 1 from information_schema.columns where table_schema = 'public'
               and table_name = 'ln_mail_einstellungen' and column_name = 'einladung_absender') as of3_spalte;

-- 3. L'horloge : edge_url posée et de la bonne forme (sans la montrer), dernier tic
select edge_url is not null as edge_url_gesetzt,
       coalesce(edge_url ~ '^https://[a-z0-9]{20}\.supabase\.co/functions/v1/ln-mail$', false) as edge_url_form_ok,
       letzter_aufruf, letzter_grund
from public.ln_mail_uhr where id = 1;

-- 4. Vault : le secret existe (nom seulement, jamais decrypted_secrets)
select exists (select 1 from vault.secrets where name = 'ln_mail_schluessel') as vault_schluessel_da;

-- 5. pg_net et pg_cron : présents, job « ln-mail » et ses 5 dernières exécutions
select to_regprocedure('net.http_post(text,jsonb,jsonb,jsonb,integer)') is not null as pg_net_da;
select jobname, schedule, active from cron.job where jobname = 'ln-mail';
select d.status, d.return_message, d.start_time
from cron.job_run_details d join cron.job j on j.jobid = d.jobid
where j.jobname = 'ln-mail' order by d.start_time desc limit 5;
-- réponses HTTP récentes de pg_net (codes seulement ; 200 attendu, 401 = mauvais secret Vault)
select status_code, timed_out, created from net._http_response order by created desc limit 5;

-- 6. Absender : comptes par état (aucune adresse)
select aktiv, abwesend, testmail_status, count(*) as anzahl
from public.ln_mail_absender group by 1, 2, 3 order by 1, 2, 3;

-- 7. OF-3 : l'Absender für Einladungen est-il réglé, et est-il prêt (même règle que einladungsWeg)
select e.einladung_absender is not null as einladung_absender_gesetzt,
       exists (select 1 from public.ln_mail_absender a
               where a.adresse = e.einladung_absender and a.aktiv and not a.abwesend and a.testmail_status = 'ok') as einladung_absender_bereit
from public.ln_mail_einstellungen e where e.projekt_key = '*';

-- 8. Envois et retours : comptes par état
select status, count(*) from public.ln_mail_versand group by 1 order by 1;
select status, via, absender_unbekannt, count(*) from public.ln_mail_eingang group by 1, 2, 3 order by 1, 2, 3;

-- 9. Les droits : sonder.ln_mail_senden existe et n'est donné qu'aux rôles attendus
select rolle, permission from public.role_permissions where permission = 'sonder.ln_mail_senden' order by 1;

rollback;
