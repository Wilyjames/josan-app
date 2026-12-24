-- =============================================================================
-- 20261224010900 · Z1 (24.12.2026, compte 4, audit du serveur V5) : L'OUVERTURE N'ENVOIE PLUS UNE SEMAINE DEUX FOIS.
-- ÉCRITE SEULEMENT : COORD la pose, après 20261224010100. Aucune clé.
--
-- CONSTAT (production, 24.12., lectures n° 13 et 15) : l'ouverture envoie chaque semaine deux fois, le plan rangé et sa copie ancienne (app_state plan:week:…).
--   Quinze semaines, quinze copies, quinze égales au plan : 1,6 Mo pour rien (2 Mo avec leur habillage), à chaque ouverture.
-- CORRECTIF : l'app neuve demande « gleich_ohne ». Une copie égale au plan revient sans sa valeur (clé, version, heure, gleich:true) ; l'app la refait du plan reçu.
--   Une copie DIFFÉRENTE voyage entière, comme hier, et l'écart est noté dans kv_lese_abweichungen (domaene plan, art spiegel), une fois par version.
--   Le verdict est gardé sous l'empreinte des deux textes (oeffnung_woche_gleich_1224) : la comparaison entière ne se refait que si un texte a changé.
-- CE QUI NE CHANGE PAS : une app plus ancienne (sans « gleich_ohne ») reçoit la même réponse au caractère ; les droits (plan_wochen_lesen juge le plan,
--   app_state_lesbar juge chaque copie : la règle de la ligne) ; la signature.
-- ROLLBACK : supabase/rollback/20261224010900_oeffnung_wochen_kopie_1224_inverse.sql
-- BANC : src/__tests__/serveur-1224/oeffnung-kopie-pglite.test.js
-- =============================================================================
create table if not exists public.oeffnung_woche_gleich_1224 (
  abdruck text primary key,
  anders  text[] not null,
  am      timestamptz not null default now()
);
comment on table public.oeffnung_woche_gleich_1224 is 'Z1 1224 : unter dem Fingerabdruck von Plan und Kopien, welche Wochen verschieden sind (oeffnung_wochen_kopie_1224). Kein Inhalt ; jederzeit löschbar, wird neu verglichen.';
alter table public.oeffnung_woche_gleich_1224 enable row level security;
revoke all on table public.oeffnung_woche_gleich_1224 from public, anon, authenticated;
do $klasse$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('oeffnung_woche_gleich_1224', 'system', 'Z1 20261224010900 : Fingerabdrücke, jederzeit neu rechenbar.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$klasse$;

create or replace function public.oeffnung_wochen_kopie_1224(p_tags text[])
returns json
language plpgsql
volatile
security definer
set search_path to ''
as $kopie$
declare
  v_plan   json;
  v_k      text[];   -- les copies lues : clé, texte, version, heure
  v_w      text[];
  v_v      bigint[];
  v_u      timestamptz[];
  v_ab     text;
  v_anders text[];
  v_kv     json;
begin
  if coalesce(cardinality(p_tags), 0) > 60 then
    raise exception 'oeffnung_wochen_kopie_1224: höchstens 60 Wochen' using errcode = '22023';
  end if;
  -- le plan (plan_wochen_lesen juge lui-même le droit) et les copies que ce compte a le droit de lire (la règle de la ligne d'app_state) : UNE requête, un seul
  -- instant ; sinon une écriture entre les deux ferait passer une copie juste pour différente, ou l'inverse
  select p.plan, c.k, c.w, c.v, c.u into v_plan, v_k, v_w, v_v, v_u
    from (select public.plan_wochen_lesen(p_tags) as plan offset 0) p,
         (select coalesce(array_agg(s.key order by s.key collate "C"), '{}') k, coalesce(array_agg(s.value order by s.key collate "C"), '{}') w,
                 coalesce(array_agg(s.version order by s.key collate "C"), '{}') v, coalesce(array_agg(s.updated_at order by s.key collate "C"), '{}') u
            from public.app_state s
           where s.key = any (array(select 'plan:week:' || x from unnest(p_tags) x)) and public.app_state_lesbar(s.key)) c;
  select md5(md5(coalesce(v_plan::text, '')) || coalesce(string_agg(k || ':' || coalesce(md5(w), '-'), ',' order by n), ''))
    into v_ab from unnest(v_k, v_w) with ordinality u(k, w, n);
  select g.anders into v_anders from public.oeffnung_woche_gleich_1224 g where g.abdruck = v_ab;
  if v_anders is null then
    select coalesce(array_agg(c.k), '{}') into v_anders
      from unnest(v_k, v_w) c(k, w)
      left join (select 'plan:week:' || e.key as key, (e.value ->> 'woche')::jsonb as woche from json_each(v_plan) e) p on p.key = c.k
     where (case when c.w is null or p.woche is null or not pg_input_is_valid(c.w, 'jsonb') then false else c.w::jsonb = p.woche end) is not true;
    insert into public.oeffnung_woche_gleich_1224 (abdruck, anders) values (v_ab, v_anders) on conflict (abdruck) do nothing;
    delete from public.oeffnung_woche_gleich_1224 g where g.am < now() - interval '14 days';
  end if;
  -- l'écart ne passe jamais en silence ; sans plan lisible ou sans valeur, il n'y a rien à comparer
  if cardinality(v_anders) > 0 then
    insert into public.kv_lese_abweichungen (domaene, schluessel, kv_version, art)
      select 'plan', c.k, c.v, 'spiegel'
        from unnest(v_k, v_w, v_v) c(k, w, v)
       where c.k = any (v_anders) and c.w is not null and c.w <> 'null'
         and json_typeof(v_plan -> substr(c.k, 11) -> 'woche') = 'object'
         and not exists (select 1 from public.kv_lese_abweichungen a where a.domaene = 'plan' and a.schluessel = c.k and a.kv_version is not distinct from c.v and a.art = 'spiegel')
      on conflict do nothing;
  end if;
  select coalesce(json_agg(case when c.k = any (v_anders)
                   then json_build_object('key', c.k, 'value', c.w, 'version', c.v, 'updated_at', c.u)
                   else json_build_object('key', c.k, 'gleich', true, 'version', c.v, 'updated_at', c.u) end order by c.n), '[]'::json)
    into v_kv from unnest(v_k, v_w, v_v, v_u) with ordinality c(k, w, v, u, n);
  return json_build_object('tags', to_json(p_tags), 'plan', v_plan, 'kv', v_kv);
end
$kopie$;
comment on function public.oeffnung_wochen_kopie_1224(text[]) is 'Z1 1224 : die Wochen der Öffnung ; eine alte Kopie, die dem Plan gleicht, reist ohne ihren Wert, eine verschiedene ganz und wird vermerkt.';
revoke all on function public.oeffnung_wochen_kopie_1224(text[]) from public, anon;
grant execute on function public.oeffnung_wochen_kopie_1224(text[]) to authenticated;

do $z1$
declare
  v_oid oid := to_regprocedure('public.oeffnung_buendel_lesen(jsonb)');
  v_def text;
  v_1 text := $a$        select json_build_object('tags', to_json(k), 'plan', to_json(public.plan_wochen_lesen(k)),
$a$;
  n_1 text := $b$        if z -> 'gleich_ohne' = 'true'::jsonb then erg := public.oeffnung_wochen_kopie_1224(k); else   -- 20261224010900
        select json_build_object('tags', to_json(k), 'plan', to_json(public.plan_wochen_lesen(k)),
$b$;
  v_2 text := $a$x from unnest(k) x))) t)) into erg;   -- 20261224010000 : par la clé
$a$;
  n_2 text := $b$x from unnest(k) x))) t)) into erg;   -- 20261224010000 : par la clé
        end if;   -- 20261224010900
$b$;
begin
  if v_oid is null then raise warning 'Z1 20261224010900 : oeffnung_buendel_lesen fehlt'; return; end if;
  v_def := pg_catalog.pg_get_functiondef(v_oid);
  if position('20261224010900' in v_def) > 0 then return; end if;
  if length(v_def) - length(replace(v_def, v_1, '')) <> length(v_1) or length(v_def) - length(replace(v_def, v_2, '')) <> length(v_2) then
    raise warning 'Z1 20261224010900 : oeffnung_buendel_lesen n''est pas le corps attendu, laissée telle quelle'; return;
  end if;
  execute replace(replace(v_def, v_1, n_1), v_2, n_2);
end
$z1$;
