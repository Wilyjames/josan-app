-- INVERSE de 20261203001200_ln_mail.sql (M12, OF-2). JAMAIS JOUÉ D'OFFICE : acte de M3.
-- Refuse 55000 tant que read_from["ln:mail_ms_1203"] = 'an'. Retire le job, les fonctions et les déclencheurs.
-- Les TABLES et leurs lignes RESTENT (journal des envois, réglages : retirer des données = décision humaine à part) ;
-- leurs policies restent aussi (sans les fonctions, ln_mail_leser manque : on la garde donc, avec ln_mail_an).
-- Le droit sonder.ln_mail_senden reste au catalogue (retirer un droit = décision de la propriétaire).
do $$
begin
  if coalesce((select value->>'ln:mail_ms_1203' from public.app_config where key = 'read_from'), '') = 'an' then
    raise exception 'ln:mail_ms_1203 ist an — erst ausschalten' using errcode = '55000';
  end if;
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    if exists (select 1 from cron.job where jobname = 'ln-mail') then perform cron.unschedule('ln-mail'); end if;
  end if;
end $$;
drop trigger if exists trg_ln_mail_absender_protokoll on public.ln_mail_absender;
drop trigger if exists trg_ln_mail_einstellungen_protokoll on public.ln_mail_einstellungen;
drop function if exists public.ln_mail_einstellungen_protokoll();
drop function if exists public.ln_mail_ticken();
drop function if exists public.ln_mail_termin_markieren(text, text, text);
drop function if exists public.ln_mail_glocke(text, text, text, text, jsonb);
drop function if exists public.ln_mail_glocke_zurueck(text, text);
drop function if exists public.ln_mail_eingang_seit(text, timestamptz);
drop function if exists public.ln_mail_freigabe_pruefen(bigint);
drop function if exists public.ln_mail_haengende_aufraeumen();
drop function if exists public.ln_mail_versand_ids_setzen(bigint, text, text, text);
drop function if exists public.ln_mail_eingang_erledigen(bigint, text, text);
drop function if exists public.ln_mail_eingang_ablegen(text, text, text, text, text, text[], text, text, timestamptz, boolean);
drop function if exists public.ln_mail_testmail_ergebnis(text, boolean, text);
drop function if exists public.ln_mail_versand_ergebnis(bigint, boolean, text, text, text, text);
drop function if exists public.ln_mail_versand_beginnen(text, text, date, date, text, text, text, text, int, jsonb, uuid, text[]);
drop function if exists public.ln_mail_lns(date, date);
