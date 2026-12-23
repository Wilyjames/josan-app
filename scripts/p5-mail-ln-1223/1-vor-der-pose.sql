-- P5-MAIL-LN · AVANT la pose. Lecture seule, nombres seulement (aucun nom, aucune adresse, aucun numéro de LN).
-- À jouer juste avant la migration 20261223440000. Une ligne par mesure.
select '1 Schalter ln:mail_ms_1203' as messung, coalesce((select value->>'ln:mail_ms_1203' from public.app_config where key = 'read_from'), 'fehlt') as wert
union all select '2 Mails gesendet', count(*) filter (where status = 'gesendet')::text from public.ln_mail_versand
union all select '3 Mails Fehler oder läuft', count(*) filter (where status <> 'gesendet')::text from public.ln_mail_versand
union all select '4 Termine gelaufen', count(*) filter (where art = 'gelaufen')::text from public.ln_mail_termin_lauf
union all select '5 LN digital, 56 Tage', count(*)::text from public.ln_mail_lns(current_date - 56, current_date)
union all select '6 davon freigegeben', count(*) filter (where freigegeben)::text from public.ln_mail_lns(current_date - 56, current_date)
union all select '7 freigegeben und noch nicht gesendet', count(*)::text from public.ln_mail_lns(current_date - 56, current_date) l
  where l.freigegeben and not exists (select 1 from public.ln_mail_versand_ln v join public.ln_mail_versand x on x.id = v.versand_id where v.dok_id = l.dok_id and v.version = l.version and x.status = 'gesendet')
union all select '8 Projekte mit Nachtrag « sofort »', count(*)::text from public.ln_mail_einstellungen e
  where e.projekt_key <> '*' and e.aktiv and coalesce(e.plan->>'nachtrag', (select g.plan->>'nachtrag' from public.ln_mail_einstellungen g where g.projekt_key = '*')) = 'sofort'
order by 1;
-- Attendu : 2 = 0, 4 = 12, 6 = 0 (c'est la cause). Si 7 > 0 : des LN attendent déjà, poser l'Edge neuve avant le prochain Termin
-- (dans les 10 minutes si 8 > 0).
