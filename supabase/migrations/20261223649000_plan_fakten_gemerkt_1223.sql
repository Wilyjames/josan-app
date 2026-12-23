-- 20261223649000 (23.12.2026) C2-VITESSE-SERVEUR : LES FAITS DU PLAN NE SONT PLUS RECALCULÉS QUAND RIEN N'A CHANGÉ.
--  AVANT : netz_plan_server_fakten (moteur du Netz toutes les 10 minutes, et l'écran par tagesbericht_netz_ereignisse_plan) relisait et recroisait deux semaines
--  de plan avec les véhicules, les logements, les covoiturages et le matériel : la plus grande part du passage du moteur.
--  LE GESTE : ① le dernier résultat du jour est gardé avec l'état exact de ce qu'il lit ; même état → le résultat gardé. ② Le calcul du lit manquant normalise
--  chaque Belegung une fois. Le calcul lui-même garde son corps (netz_plan_server_fakten_rechnen_1223).
--  MÊME RÉPONSE. Aucune donnée métier, aucun droit, aucune clé, aucune tâche modifiés. Un calcul complet chaque heure, quoi qu'il arrive.
--  GARDE : un corps inattendu (md5) : rien n'est posé, avec un avertissement.
--  RETOUR : supabase/rollback/20261223649000_plan_fakten_gemerkt_1223_inverse.sql
do $c2$
begin
  if exists (select 1 from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.netz_plan_server_fakten(date)') and position('20261223649000' in p.prosrc) > 0) then return; end if;
  if (select md5(replace(p.prosrc, E'\r', '')) from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.netz_plan_server_fakten(date)')) is distinct from 'd413d4b2745b25086fa1547151f91175' then raise warning '20261223649000 : corps inattendu (netz_plan_server_fakten), rien n''est posé'; return; end if;
  if (select md5(replace(p.prosrc, E'\r', '')) from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.netz_plan_unterkunft_fehlt(jsonb,text,jsonb)')) is distinct from '7ff87a50b8201b88c2c8badb1d30b931' then raise warning '20261223649000 : corps inattendu (netz_plan_unterkunft_fehlt), rien n''est posé'; return; end if;
  create table if not exists public.netz_plan_fakten_1223 (
    tag    date primary key,
    stand  text not null,
    fakten jsonb not null,
    am     timestamptz not null default now()
  );
  alter table public.netz_plan_fakten_1223 enable row level security;
  revoke all on table public.netz_plan_fakten_1223 from public, anon, authenticated;
  comment on table public.netz_plan_fakten_1223 is 'Interner Merker (20261223649000): die Plan-Fakten des Tages und der Stand ihrer Eingaben. Leeren kostet nur eine volle Rechnung.';
  if to_regclass('public.tabellen_klassen') is not null then   -- sans classe, la remise à zéro d'usine refuserait la table ; elle nomme des personnes par leur Kennung : elle part avec les données
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('netz_plan_fakten_1223', 'betrieb', 'Plan-Fakten des Tages (C2-VITESSE-SERVEUR, 23.12.2026) : abgeleitet aus Plan, Fuhrpark, Unterkunft und Material, entsteht von selbst neu.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
  execute $c2neu$CREATE OR REPLACE FUNCTION public.netz_plan_fakten_stand_1223(p_heute date)
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
-- 20261223649000 · tout ce que netz_plan_server_fakten_rechnen_1223 lit (plan de la semaine du jour et de la suivante, cinq sources, ses propres fonctions),
-- sans rien décompresser : une ligne réécrite change de xmin et de ctid. Avec l'heure : un calcul complet chaque heure, quoi qu'il arrive.
  with w as materialized (
    select w.id, w.xmin::text || w.ctid::text x from public.plan_wochen w
     where w.monday in (p_heute - (extract(isodow from p_heute)::int - 1), p_heute - (extract(isodow from p_heute)::int - 1) + 7)
  ), b as materialized (select b.id, b.xmin::text || b.ctid::text x from public.plan_bloecke b join w on b.woche_id = w.id)
  , s as materialized (select s.id, s.xmin::text || s.ctid::text x from public.schichten s join b on s.block_id = b.id)
  , z as (select z.id, z.xmin::text || z.ctid::text x from public.schicht_zeilen z join s on z.schicht_id = s.id)
  select md5(concat_ws('|', p_heute, date_trunc('hour', now()),
    (select md5(string_agg(w.id::text || w.x, '|' order by w.id)) from w), (select md5(string_agg(b.id::text || b.x, '|' order by b.id)) from b),
    (select md5(string_agg(s.id::text || s.x, '|' order by s.id)) from s), (select md5(string_agg(z.id::text || z.x, '|' order by z.id)) from z),
    (select string_agg(a.key || a.version::text || a.xmin::text || a.ctid::text, '|' order by a.key collate "C") from public.app_state a
      where a.key in ('state:fuhrpark', 'state:verwaltung', 'state:unterkunft', 'state:fahrgemeinschaften', 'state:material')),
    (select md5(string_agg(p.oid::text || p.xmin::text, '|' order by p.oid)) from pg_catalog.pg_proc p
      where p.pronamespace = 'public'::regnamespace and p.proname like 'netz\_plan\_%')));
$function$$c2neu$;
  execute $c2neu$CREATE OR REPLACE FUNCTION public.netz_plan_fakten_merken_1223(p_tag date, p_stand text, p_fakten jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
-- 20261223649000 · n'écrit que si elle le peut tout de suite : jamais dans une transaction de lecture, jamais en attendant un autre poste
begin
  if current_setting('transaction_read_only') = 'on' or p_tag is distinct from (now() at time zone 'Europe/Berlin')::date then return; end if;
  if not pg_catalog.pg_try_advisory_xact_lock(20261223, 649000) then return; end if;
  delete from public.netz_plan_fakten_1223 g where g.tag <> p_tag;
  insert into public.netz_plan_fakten_1223 as g (tag, stand, fakten, am) values (p_tag, p_stand, p_fakten, now())
  on conflict (tag) do update set stand = excluded.stand, fakten = excluded.fakten, am = excluded.am;
end;
$function$$c2neu$;
  execute $c2neu$CREATE OR REPLACE FUNCTION public.netz_plan_server_fakten_rechnen_1223(p_heute date)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_montag date := p_heute - (extract(isodow from p_heute)::int - 1);
  v_w record;
  v_woche jsonb;
  v_fakten jsonb := '[]'::jsonb;
begin
  if p_heute is null then return '[]'::jsonb; end if;
  for v_w in select w.id, w.kopf from public.plan_wochen w
              where w.monday = v_montag and w.deleted_at is null and w.kopf is not null
              order by w.rang nulls last, w.tag collate "C" loop
    -- la semaine telle que plan_woche_lesen la rend (cpu_2210) : kopf + blocs (ordre block_index), jours par wochentag
    select v_w.kopf || jsonb_build_object('blocks', coalesce(jsonb_agg(jsonb_build_object('d', d.tage) order by b.block_index), '[]'::jsonb))
      into v_woche
      from public.plan_bloecke b
      cross join lateral (
        select coalesce(jsonb_agg(coalesce(s.roh, 'null'::jsonb) order by t.t), '[]'::jsonb) tage
          from generate_series(0, (select coalesce(max(x.wochentag), -1) from public.schichten x where x.block_id = b.id)) t(t)
          left join public.schichten s on s.block_id = b.id and s.wochentag = t.t
      ) d
     where b.woche_id = v_w.id;
    v_fakten := v_fakten || coalesce((select jsonb_agg(jsonb_build_object('typ', 'plan:schicht_problem', 'objekt', x ->> 'sid'))
                                        from jsonb_array_elements(public.netz_plan_schicht_problem(v_woche)) x
                                       where x ->> 'sid' ~ '^[A-Za-z0-9_.-]{1,71}$'), '[]'::jsonb);
  end loop;
  v_fakten := v_fakten || public.netz_plan_s57_fakten(p_heute);   -- lot T15-bis (S57, 20261204202110) : les besoins de véhicule de la semaine du jour et de la suivante
  v_fakten := v_fakten || public.netz_plan_s90_fakten(p_heute);   -- lot T15-bis (S90, 20261204202120) : un lit sur un autre chantier, semaine du jour
  v_fakten := v_fakten || public.netz_plan_s70_fakten(p_heute);   -- lot T15-bis (S70, 20261204202130) : covoiturages devenus faux après un changement de plan, semaine du jour
  v_fakten := v_fakten || public.netz_plan_s80_fakten(p_heute);   -- lot T15-bis (S80, 20261204202140) : matériel signalé « nicht erhalten » encore ouvert, par état de propriété
  return coalesce((select jsonb_agg(distinct f order by f) from jsonb_array_elements(v_fakten) f), '[]'::jsonb);
end;
$function$$c2neu$;
  execute $c2neu$CREATE OR REPLACE FUNCTION public.netz_plan_unterkunft_fehlt(p_woche jsonb, p_montag text, p_uk jsonb)
 RETURNS jsonb
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
  with uk as (
    select u.v, u.o from jsonb_array_elements(case when jsonb_typeof(p_uk) = 'array' then p_uk else '[]'::jsonb end) with ordinality u(v, o)
     where jsonb_typeof(u.v) = 'object'
  ), be as materialized (   -- 20261223649000 : chaque Belegung une fois, son nom normalisé une fois (avant : à chaque personne et chaque jour)
    select u.o uo, b.x, b.x -> 'maId' mid, lower(public.netz_plan_js_cleanj(b.x -> 'name')) nm
      from uk u, jsonb_array_elements(case when jsonb_typeof(u.v -> 'belegungen') = 'array' then u.v -> 'belegungen' else '[]'::jsonb end) b(x)
     where jsonb_typeof(b.x) = 'object'
  ), e as materialized (
    select x.v, x.o, x.v ->> 'datum' datum, x.v ->> 'name' nmw, x.v ->> 'maid' maid, public.netz_plan_js_cleanj(x.v -> 'baustelle') bname
      from jsonb_array_elements(public.netz_plan_einsaetze(jsonb_build_array(jsonb_build_object('montag', p_montag, 'woche', p_woche)), array[p_montag]))
           with ordinality x(v, o)
     where not (public.netz_plan_js_cleanj(x.v -> 'status') = 'Storniert' or public.netz_plan_js_cleanj(x.v -> 'status') ~* '^Ausfallschicht')
  ), bett as (   -- maUnterkunftAm : la PREMIÈRE maison dont une Belegung couvre le jour, par l'id d'abord (s'il y en a un), sinon par le nom
    select e.*, w.wer,
           (select u.v from uk u
             where w.wer <> '' and u.o in (select b.uo from be b
                                         where case when b.nm = lower(w.wer) or b.mid = to_jsonb(w.wer) then public.netz_plan_deckt(b.x, e.datum) else false end)
             order by u.o limit 1) haus
      from e
      cross join lateral (
        select case when e.maid <> '' and exists (
                 select 1 from be b
                  where case when b.nm = lower(e.maid) or b.mid = to_jsonb(e.maid) then public.netz_plan_deckt(b.x, e.datum) else false end) then e.maid else e.nmw end wer
      ) w
  ), fall as (
    select distinct on (lower(b.nmw) || '|' || lower(b.bname)) b.o, b.datum, b.maid, b.bname
      from bett b
     where b.haus is not null
       and lower(public.netz_plan_js_cleanj(b.haus -> 'baustelle')) <> '' and lower(b.bname) <> ''
       and lower(public.netz_plan_js_cleanj(b.haus -> 'baustelle')) <> lower(b.bname)
     order by lower(b.nmw) || '|' || lower(b.bname), b.o
  )
  select coalesce(jsonb_agg(jsonb_build_object('tag', f.datum, 'maId', f.maid, 'baustelle', f.bname) order by f.o), '[]'::jsonb) from fall f;
$function$$c2neu$;
  execute $c2neu$CREATE OR REPLACE FUNCTION public.netz_plan_server_fakten(p_heute date)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
-- 20261223649000 (C2-VITESSE-SERVEUR) : rien de ce que le calcul lit n'a bougé → les faits gardés ; sinon le calcul d'avant (netz_plan_server_fakten_rechnen_1223), gardé à son tour
declare
  v_stand text;
  v_out jsonb;
begin
  if p_heute is null then return '[]'::jsonb; end if;
  v_stand := public.netz_plan_fakten_stand_1223(p_heute);
  select g.fakten into v_out from public.netz_plan_fakten_1223 g where g.tag = p_heute and g.stand = v_stand;
  if found then return v_out; end if;
  v_out := public.netz_plan_server_fakten_rechnen_1223(p_heute);
  perform public.netz_plan_fakten_merken_1223(p_heute, v_stand, v_out);
  return v_out;
end;
$function$$c2neu$;
  revoke all on function public.netz_plan_fakten_stand_1223(date) from public, anon, authenticated;
  revoke all on function public.netz_plan_fakten_merken_1223(date,text,jsonb) from public, anon, authenticated;
  revoke all on function public.netz_plan_server_fakten_rechnen_1223(date) from public, anon, authenticated;
end $c2$;
