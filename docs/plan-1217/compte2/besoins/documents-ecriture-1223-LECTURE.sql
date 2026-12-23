-- C2-VITESSE-SERVEUR (23.12.2026) — LECTURE pour COORD2, production. Point 19 a) : que coûte VRAIMENT une écriture de document aujourd'hui ?
-- W2 écrit puis annule tout (rollback) ; il tient la ligne state:dokumente une à deux secondes. À lancer dans un moment calme. Aucun contenu rendu.

-- W1 · les voies réellement prises depuis la dernière remise à zéro des compteurs
select s.calls, round(s.mean_exec_time) as ms, round(s.max_exec_time) as pire, substring(s.query from 'dokumente?_[a-z_]+') as fonction, left(regexp_replace(s.query, '\s+', ' ', 'g'), 70) as debut
  from extensions.pg_stat_statements s where s.query ~ 'dokumente?_[a-z_]+' order by s.total_exec_time desc limit 25;

-- W2 · une seule fiche, la voie de l'app ; puis la liste entière
begin;
set local statement_timeout = '60s'; set local lock_timeout = '3s';
select set_config('request.jwt.claims', json_build_object('sub', (select id from public.profiles where drole = 'chefin' and coalesce(aktiv, true) limit 1), 'role', 'authenticated')::text, true) is not null;
create temp table mess (nr int generated always as identity, was text, ms numeric, ok text) on commit drop;
do $m$
declare t timestamptz; v_ver bigint; v_dok text; r jsonb;
begin
  insert into mess(was, ms, ok) values ('voie courte prête (dokumente_direkt_bereit)', null, public.dokumente_direkt_bereit('state:dokumente')::text);
  for i in 1..2 loop
    select version into v_ver from public.app_state where key = 'state:dokumente';
    select (z.daten || jsonb_build_object('c2_mess', i))::text into v_dok from public.kv_zeilen z where z.schluessel = 'state:dokumente' and z.teil = '' and z.daten is not null order by z.eintrag_id limit 1;
    t := clock_timestamp(); r := public.dokument_setzen('state:dokumente', v_dok, v_ver);
    insert into mess(was, ms, ok) values ('dokument_setzen, une fiche', extract(epoch from clock_timestamp() - t) * 1000, coalesce(r ->> 'weg', 'texte') || ' ' || (r ->> 'ok'));
  end loop;
  perform set_config('request.jwt.claims', '', true);
  t := clock_timestamp(); r := public.dokumente_blob_nachziehen();
  insert into mess(was, ms, ok) values ('dokumente_blob_nachziehen après une fiche', extract(epoch from clock_timestamp() - t) * 1000, r ->> 'nachgezogen');
  t := clock_timestamp(); update public.app_state set value = replace(value, '"c2_mess"', '"c2_mesx"'), version = version + 1, updated_at = now() where key = 'state:dokumente';
  insert into mess(was, ms, ok) values ('liste entière, un mot changé', extract(epoch from clock_timestamp() - t) * 1000, null);
end $m$;
select was, round(ms) as ms, ok from mess order by nr;
rollback;
