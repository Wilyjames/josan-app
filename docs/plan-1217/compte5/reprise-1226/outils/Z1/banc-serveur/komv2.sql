\pset tuples_only on
begin; select set_config('request.jwt.claims',json_build_object('sub',(select id from profiles where drole='chefin' limit 1),'role','authenticated')::text,true) \g /dev/null
\timing on
select md5(planspiel_kom_lesen()::text);
select md5(planspiel_kom_lesen()::text);
select count(*) from v2_erinnerungen_zurueckgezogen(current_date-23,current_date);
select count(*) from v2_erinnerungen_zurueckgezogen(current_date-23,current_date);
select count(*) from notifications n where n.typ !~* '(lohn|vorschuss|gehalt)' and n.typ <> 'chat_nachricht';
select count(*) from notifications n where n.typ <> 'chat_nachricht';
select count(*) from notifications n where n.typ = any(array(select t.typ from (select distinct x.typ from notifications x) t where t.typ !~* '(lohn|vorschuss|gehalt)' and t.typ <> 'chat_nachricht'));
select count(*) from notifications n where n.zurueckgezogen_am is not null and (n.zurueckgezogen_am at time zone 'Europe/Berlin')::date between current_date-23 and current_date;
select count(*) from notifications n where n.zurueckgezogen_am >= current_date-24 and (n.zurueckgezogen_am at time zone 'Europe/Berlin')::date between current_date-23 and current_date;
rollback;
