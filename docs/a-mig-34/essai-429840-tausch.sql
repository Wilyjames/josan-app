\set ON_ERROR_STOP 0
begin;
create table public.t_as (like public.app_state including defaults);
create trigger t before insert or update on public.t_as for each row execute function public.app_state_tausch_entscheiden_garde();
insert into public.t_as(key,value) values('state:sonstige_antraege','{"antraege":[{"id":"a","typ":"tausch","status":"beantragt"},{"id":"v","typ":"vorschuss","status":"beantragt"}]}');
select set_config('request.jwt.claims','{"role":"authenticated","sub":"00000000-0000-0000-0000-000000000009"}',true);
select 'AUS genehmigt sans droit'; savepoint s; update public.t_as set value='{"antraege":[{"id":"a","typ":"tausch","status":"genehmigt"}]}'; select 'passe (attendu en AUS)'; rollback to s;
select set_config('request.jwt.claims','',true);
update app_config set value = value || '{"antraege.tausch_nur_entscheider":"ein"}' where key='read_from';
select set_config('request.jwt.claims','{"role":"authenticated","sub":"00000000-0000-0000-0000-000000000009"}',true);
savepoint s1; update public.t_as set value='{"antraege":[{"id":"a","typ":"tausch","status":"genehmigt"}]}'; select 'EIN genehmigt sans droit: PASSE (faute)'; rollback to s1;
savepoint s2; update public.t_as set value='{"antraege":[{"id":"a","typ":"tausch","status":"entfallen"}]}'; select 'EIN retrait: passe'; rollback to s2;
savepoint s3; update public.t_as set value='{"antraege":[{"id":"a","typ":"tausch","status":"beantragt"},{"id":"v","typ":"vorschuss","status":"genehmigt"}]}'; select 'EIN vorschuss genehmigt: passe (pas son affaire)'; rollback to s3;
savepoint s4; update public.t_as set value='{"antraege":[{"id":"a","typ":"tausch","status":"kollege"}]}'; update public.t_as set value='{"antraege":[{"id":"a","typ":"tausch","status":"abgelehnt","kollegeAntwort":"nein"}]}'; select 'EIN nein du collègue: passe'; rollback to s4;
rollback;
