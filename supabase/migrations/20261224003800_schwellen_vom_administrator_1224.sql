-- =============================================================================
-- 20261224003800 · Z4 (24.12.2026, compte 4) — LES TROIS NOMBRES QUI DISENT QUAND LE ZWILLING AGIT SEUL : L'ADMINISTRATOR LES RÈGLE (ordre du 23.12. : l'Admin règle les
-- paramètres des moteurs). ÉCRITE SEULEMENT : COORD2 la pose.
--
-- Jusqu'ici écrits en dur : 10 exécutions pour « Stufe 3 » et 30 pour « Stufe 4 » (zwilling_autonomie_verlauf, 28 jours), 5 cas pour que la Stufe 5 ajuste
-- sa Schwelle (zwilling_stufe5_messwert). LES VALEURS RESTENT 10, 30 ET 5 tant que l'Administrator n'en règle pas d'autres. Les parts de corrections et
-- d'erreurs (1 sur 10, 1 sur 20, aucune erreur) ne changent pas.
-- CLÉ : zwilling:schwellen_admin_1224, AUS par défaut. AUS : 10, 30 et 5, même si d'autres valeurs sont gardées ; les réponses d'hier à l'octet.
-- DROIT : planspiel_tief_zu, le même que pour les Stufen (l'Administrator seul). Bornes : 1 à 500 ; Stufe 4 jamais sous Stufe 3. Chaque changement est écrit
-- dans zwilling_regler_verlauf (qui, avant, après, pourquoi).
-- ADDITIF : une table (RLS, aucun accès direct), quatre fonctions neuves, deux corps repris par ancre (sinon avertissement et rien ne change). Rejouable.
-- INVERSE : supabase/rollback/20261224003800_schwellen_vom_administrator_1224_inverse.sql
-- BANC : src/modules/zwillingRegler/selbst/__tests__/schwellen-zahlen-1224-pglite.test.js
-- =============================================================================
create table if not exists public.zwilling_schwelle_zahl (
  schluessel    text primary key check (schluessel in ('stufe3_faelle', 'stufe4_faelle', 'stufe5_faelle')),
  wert          int not null check (wert between 1 and 500),
  geaendert_am  timestamptz not null default now(),
  geaendert_von uuid
);
comment on table public.zwilling_schwelle_zahl is 'Z4 (24.12.2026) : ab wie vielen Fällen der Zwilling mehr allein tun darf, vom Administrator eingestellt. Nie löschen.';
alter table public.zwilling_schwelle_zahl enable row level security;
revoke all on table public.zwilling_schwelle_zahl from public, anon, authenticated;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('zwilling_schwelle_zahl', 'system', 'Zwilling (24.12) : ab wie vielen Fällen der Zwilling mehr allein tun darf, vom Administrator eingestellt. Einstellung, nie gelöscht.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;

create or replace function public.zwilling_schwellen_admin_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'zwilling:schwellen_admin_1224' from public.app_config where key = 'read_from'), '') = 'an';
$$;

-- la valeur en vigueur : réglée (clé allumée), sinon celle d'aujourd'hui
create or replace function public.zwilling_schwelle_zahl(p_schluessel text)
returns int language sql stable security definer set search_path = '' as $$
  select coalesce((select z.wert from public.zwilling_schwelle_zahl z where z.schluessel = p_schluessel and public.zwilling_schwellen_admin_an()),
                  case p_schluessel when 'stufe3_faelle' then 10 when 'stufe4_faelle' then 30 when 'stufe5_faelle' then 5 end);
$$;
revoke all on function public.zwilling_schwellen_admin_an() from public, anon, authenticated;
revoke all on function public.zwilling_schwelle_zahl(text) from public, anon, authenticated;
grant execute on function public.zwilling_schwellen_admin_an() to service_role;
grant execute on function public.zwilling_schwelle_zahl(text) to service_role;

create or replace function public.zwilling_schwellen_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
begin
  ich := public.zwilling_regler_garde();
  if not public.zwilling_schwellen_admin_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  return jsonb_build_object('darf', not public.planspiel_tief_zu(ich), 'zahlen',
    (select jsonb_agg(jsonb_build_object('schluessel', s.k, 'wert', public.zwilling_schwelle_zahl(s.k), 'standard', s.std, 'geaendert_am', z.geaendert_am) order by s.o)
       from (values ('stufe3_faelle', 10, 1), ('stufe4_faelle', 30, 2), ('stufe5_faelle', 5, 3)) s(k, std, o)
       left join public.zwilling_schwelle_zahl z on z.schluessel = s.k));
end;
$$;
revoke all on function public.zwilling_schwellen_lesen() from public, anon;
grant execute on function public.zwilling_schwellen_lesen() to authenticated, service_role;

create or replace function public.zwilling_schwelle_setzen(p_schluessel text, p_wert int, p_grund text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich   uuid;
  v_alt int;
begin
  ich := public.zwilling_regler_garde();
  if public.planspiel_tief_zu(ich) then raise exception 'Das stellt nur der Administrator ein' using errcode = '42501'; end if;
  if not public.zwilling_schwellen_admin_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  if p_schluessel is null or p_schluessel not in ('stufe3_faelle', 'stufe4_faelle', 'stufe5_faelle') or p_wert is null or p_wert < 1 or p_wert > 500 then
    raise exception 'Ungültige Zahl' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtext('zwilling_schwelle_zahl'));   -- deux réglages en même temps : l'un après l'autre, la règle ci-dessous reste vraie
  if (p_schluessel = 'stufe3_faelle' and p_wert > public.zwilling_schwelle_zahl('stufe4_faelle'))
     or (p_schluessel = 'stufe4_faelle' and p_wert < public.zwilling_schwelle_zahl('stufe3_faelle')) then
    raise exception 'Stufe 4 braucht mindestens so viele Ausführungen wie Stufe 3' using errcode = '23514';
  end if;
  v_alt := public.zwilling_schwelle_zahl(p_schluessel);
  if v_alt = p_wert then return jsonb_build_object('schluessel', p_schluessel, 'wert', p_wert, 'vorher', v_alt, 'geaendert', false); end if;
  insert into public.zwilling_schwelle_zahl (schluessel, wert, geaendert_am, geaendert_von) values (p_schluessel, p_wert, now(), ich)
  on conflict (schluessel) do update set wert = excluded.wert, geaendert_am = excluded.geaendert_am, geaendert_von = excluded.geaendert_von;
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
  values ('autonomie', 'zahl:' || p_schluessel, jsonb_build_object('titel', v_alt || case when v_alt = 1 then ' Fall' else ' Fälle' end),
          jsonb_build_object('titel', p_wert || case when p_wert = 1 then ' Fall' else ' Fälle' end),
          nullif(btrim(coalesce(p_grund, '')), ''), ich, coalesce(public.zwilling_regler_leitung(ich), 'chefin'));
  return jsonb_build_object('schluessel', p_schluessel, 'wert', p_wert, 'vorher', v_alt, 'geaendert', true);
end;
$$;
revoke all on function public.zwilling_schwelle_setzen(text, int, text) from public, anon;
grant execute on function public.zwilling_schwelle_setzen(text, int, text) to authenticated, service_role;

do $do$
declare
  v_def text; v_n int; r record;
begin
  for r in select * from (values
    ('public.zwilling_autonomie_verlauf(text)', $q$    'erlaubt', case when a >= 30 and (k + f) * 20 <= (a + k + f) and f = 0 then 4
                    when a >= 10 and (k + f) * 10 <= (a + k + f) then 3 else 2 end)
    from m;$q$,
     $q$    'erlaubt', case when a >= z4 and (k + f) * 20 <= (a + k + f) and f = 0 then 4
                    when a >= z3 and (k + f) * 10 <= (a + k + f) then 3 else 2 end)
    || case when z3 <> 10 or z4 <> 30 then jsonb_build_object('faelle_3', z3, 'faelle_4', z4) else '{}'::jsonb end
    from m, (select public.zwilling_schwelle_zahl('stufe3_faelle') z3, public.zwilling_schwelle_zahl('stufe4_faelle') z4) schwelle;$q$),
    ('public.zwilling_stufe5_messwert(text)', $q$case when coalesce(v_n, 0) >= 5 and v_med is not null then greatest(1, ceil(v_med)) end, 'tage', 28, 'mindestens', 5)$q$,
     $q$case when coalesce(v_n, 0) >= public.zwilling_schwelle_zahl('stufe5_faelle') and v_med is not null then greatest(1, ceil(v_med)) end, 'tage', 28, 'mindestens', public.zwilling_schwelle_zahl('stufe5_faelle'))$q$)) w(f, alt, neu) loop
    if to_regprocedure(r.f) is null then raise notice '003800 : % fehlt, nichts zu tun', r.f; continue; end if;
    v_def := replace(pg_get_functiondef(to_regprocedure(r.f)), E'\r', '');
    if position('zwilling_schwelle_zahl' in v_def) > 0 then continue; end if;
    v_n := (length(v_def) - length(replace(v_def, r.alt, ''))) / length(r.alt);
    if v_n <> 1 then raise warning '003800 : Anker % mal gefunden (erwartet : 1), % bleibt, wie es ist', v_n, r.f; continue; end if;
    execute replace(v_def, r.alt, r.neu);
  end loop;
end
$do$;
