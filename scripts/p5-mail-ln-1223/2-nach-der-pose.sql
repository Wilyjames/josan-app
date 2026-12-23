-- P5-MAIL-LN · APRÈS la pose (migration PUIS Edge ln-mail). Lecture seule, nombres et codes seulement.
-- À jouer 15 minutes après l'Edge : un passage de la tâche doit avoir eu lieu.
select '1 Spalten für das Ja vorhanden' as messung, (count(*) = 4)::text as wert from information_schema.columns
  where table_schema = 'public' and table_name = 'ln_mail_einstellungen' and column_name in ('bestaetigt_am', 'bestaetigt_von', 'bestaetigt_lns', 'bestaetigt_weg')
union all select '2 neue Funktionen nur für den Dienst', bool_and(not has_function_privilege('authenticated', f, 'execute') and not has_function_privilege('anon', f, 'execute') and has_function_privilege('service_role', f, 'execute'))::text
  from unnest(array['public.ln_mail_bestaetigen(text,uuid,text,text[])', 'public.ln_mail_ja_staende()', 'public.ln_mail_lauf_ergebnis(jsonb)']) f
union all select '3 Projekte mit Ja', count(*) filter (where bestaetigt_am is not null)::text from public.ln_mail_einstellungen
union all select '4 Edge neu (Ergebnis der letzten 20 Minuten)', coalesce((select (ergebnis_am > now() - interval '20 minutes')::text from public.ln_mail_uhr where id = 1), 'false')
union all select '5 Ergebnis des letzten Durchgangs', coalesce((select ergebnis::text from public.ln_mail_uhr where id = 1), 'noch keins')
union all select '6 Mails gesendet', count(*) filter (where status = 'gesendet')::text from public.ln_mail_versand
union all select '7 automatisch gesendet ohne Ja (muss 0 sein)', count(*)::text from public.ln_mail_versand v join public.ln_mail_einstellungen e on e.projekt_key = v.projekt_key
  where v.status = 'gesendet' and v.art in ('termin', 'nachtrag') and (e.bestaetigt_am is null or v.gesendet_am < e.bestaetigt_am)
order by 1;
-- Attendu : 1 et 2 = true, 3 = 0, 4 = true, 6 inchangé, 7 = 0. Si 4 = false : l'ancienne Edge tourne encore, NE PAS poser le lot de P4.
