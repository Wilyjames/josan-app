-- =============================================================================
-- EXT-19 · 28.10.2026 — 3.5.4 · LA LISTEN-WACHE : LA NOTBREMSE, GÉNÉRALISÉE.
-- =============================================================================
-- Inhaber-Entscheid 28.10 14:5xZ (Koordinator #20 6472256730, point 1) : la règle
-- de state:dokumente (trg_19 Notbremse, 20261030250000, en Prod) s'étend aux
-- clés de priorité du Befund EXT-19 (#28) : une écriture d'un client qui PERD
-- une entrée existante est refusée (P0001 « schrumpfen_verboten »), pour toutes
-- les rôles ; retirer passe par une geste générale nommée.
--
-- ① LA CONFIGURATION `app_state_listen_wache` (clé de base → teil, pfad, form,
--   id_feld) — les formes de src/data/kvLeseQuellen.js :
--     liste  : les ids (`id_feld`) des objets de la liste au chemin `pfad` ;
--     objekt : les clés de l'objet au chemin `pfad`.
--   Une entrée sans id (liste) n'est pas protégée (rien pour la nommer).
--   Aucun accès client : les fonctions la lisent en SECURITY DEFINER.
--   state:dokumente n'y est PAS : trg_19_app_state_dokumente_notbremse et
--   dokumente_entfernen (250000/250100/250200, en Prod) restent seuls.
-- ② LE DÉCLENCHEUR `trg_19_app_state_listen_wache`, BEFORE UPDATE OR DELETE :
--   après trg_15 (MA, recoud la valeur entière), trg_16, trg_17/18 et
--   trg_19_app_state_dokumente_notbremse ; avant tout AFTER (trg_93 Papierkorb
--   EXT-21, trg_95 miroir, trg_96/97). Un refus annule l'instruction.
--   Non jugés : le service (claims vides / role ≠ authenticated, anon) ; une
--   ancienne valeur illisible (rien à protéger). Une valeur jsonb est lue UNE
--   fois par côté, puis chaque teil s'y lit sans relire le texte.
-- ③ LA GESTE `app_state_setzen_mit_entfernen(clé, valeur, version, ids, grund)` :
--   SECURITY INVOKER (RLS, trg_15/16/17 jugent l'appelant — rien n'est relâché),
--   compare-and-swap sur la version lue ; la ligne cachée par la RLS (part du
--   Mitarbeiter) passe par app_state_eigen_schreiben. Autour de SON écriture
--   seulement (local, effacés après) :
--     josan.eintraege_entfernen = {"schluessel": <clé>, "ids": [...]}
--       → la Wache n'admet que la perte de ces ids/clés ; trg_93 (EXT-21) les lit ;
--     josan.papierkorb_grund = grund (si donné ; sinon celui de l'appelant).
--   Rend { ok, version } ou { ok:false, grund:'kollision' }.
-- Rejouable : create … if not exists / on conflict / create or replace /
-- drop trigger if exists. ROLLBACK :
--   drop trigger if exists trg_19_app_state_listen_wache on public.app_state;
--   drop function if exists public.app_state_listen_wache();
--   drop function if exists public.app_state_setzen_mit_entfernen(text, text, bigint, text[], text);
--   drop function if exists public.app_state_listen_bewacht(text);
--   drop function if exists public.app_state_listen_ids(jsonb, text[], text, text);
--   drop table if exists public.app_state_listen_wache;
-- =============================================================================

create table if not exists public.app_state_listen_wache (
  grundschluessel text not null,
  teil            text not null default '',
  pfad            text[] not null default '{}',
  form            text not null check (form in ('liste', 'objekt')),
  id_feld         text not null default 'id',
  scharf          boolean not null default true,
  primary key (grundschluessel, teil)
);
alter table public.app_state_listen_wache enable row level security;
revoke all on table public.app_state_listen_wache from public, anon, authenticated;
grant select, insert, update, delete on table public.app_state_listen_wache to service_role;
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('app_state_listen_wache', 'referenz',
  'EXT-19 (3.5.4, Inhaber 28.10 14:5xZ) : la configuration de la Listen-Wache (cle -> forme, chemin, id). '
  'Reglage du code, pas de saisie : elle survit a la sortie d usine, ses lignes viennent de la migration.',
  null)
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

insert into public.app_state_listen_wache (grundschluessel, teil, pfad, form, id_feld) values
  ('state:ln',                      '',         '{}',          'objekt', ''),
  ('state:zeitbefunde',             '',         '{}',          'objekt', ''),
  ('state:dokumentregister',        '',         '{}',          'liste',  'wurzel'),
  ('state:dokumentregister_zeiger', '',         '{}',          'liste',  'id'),
  ('state:akten',                   '',         '{eintraege}', 'liste',  'nummer'),
  ('state:lnanfragen',              '',         '{}',          'liste',  'id'),
  ('state:antraege',                '',         '{}',          'liste',  'id'),
  ('state:sonstige_antraege',       'antraege', '{antraege}',  'liste',  'id'),
  ('state:sonstige_antraege',       'checkins', '{checkins}',  'liste',  'id')
on conflict (grundschluessel, teil) do update
  set pfad = excluded.pfad, form = excluded.form, id_feld = excluded.id_feld;

-- Les ids (liste) ou clés (objekt) d'une valeur, au chemin donné.
create or replace function public.app_state_listen_ids(p_wert jsonb, p_pfad text[], p_form text, p_id text)
returns setof text
language sql
immutable
set search_path to 'public', 'pg_temp'
as $function$
  select k from (
    select jsonb_object_keys(case when jsonb_typeof(p_wert #> p_pfad) = 'object' then p_wert #> p_pfad else '{}'::jsonb end) k
     where p_form = 'objekt'
    union all
    select e ->> p_id
      from jsonb_array_elements(case when jsonb_typeof(p_wert #> p_pfad) = 'array' then p_wert #> p_pfad else '[]'::jsonb end) e
     where p_form = 'liste' and jsonb_typeof(e) = 'object'
  ) x
  where coalesce(k, '') <> ''
$function$;
revoke all on function public.app_state_listen_ids(jsonb, text[], text, text) from public, anon, authenticated;

create or replace function public.app_state_listen_bewacht(p_key text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
  select exists (select 1 from public.app_state_listen_wache w
                  where w.grundschluessel = public.app_state_grundschluessel(p_key) and w.scharf)
$function$;
revoke all on function public.app_state_listen_bewacht(text) from public, anon;
grant execute on function public.app_state_listen_bewacht(text) to authenticated, service_role;

create or replace function public.app_state_listen_wache()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_gk     text;
  v_rolle  text;
  v_alt    jsonb;
  v_neu    jsonb;
  v_r      record;
  v_weg    text[] := '{}';
  v_flag   jsonb;
  v_erlaubt text[];
begin
  -- la clé d'abord (state:dokumente et les autres non gardées sortent ici, sans comparer la valeur)
  v_gk := public.app_state_grundschluessel(old.key);
  if not exists (select 1 from public.app_state_listen_wache w where w.grundschluessel = v_gk and w.scharf) then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  if tg_op = 'UPDATE' and new.value is not distinct from old.value then
    return new;
  end if;
  v_rolle := coalesce(nullif(current_setting('request.jwt.claims', true), '')::json ->> 'role', '');
  if v_rolle not in ('authenticated', 'anon') then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  begin
    v_alt := old.value::jsonb;
  exception when others then
    return case when tg_op = 'DELETE' then old else new end;   -- ancienne illisible : rien à protéger
  end;
  if tg_op = 'UPDATE' then
    begin
      v_neu := new.value::jsonb;
    exception when others then
      raise exception 'schrumpfen_verboten: die neue Fassung von % ist nicht lesbar (Listen-Wache 28.10.2026)', old.key
        using errcode = 'P0001', hint = 'Neu laden; nichts wurde geschrieben.';
    end;
  end if;
  for v_r in select w.teil, w.pfad, w.form, w.id_feld from public.app_state_listen_wache w
              where w.grundschluessel = v_gk and w.scharf order by w.teil loop
    v_weg := v_weg || array(
      select public.app_state_listen_ids(v_alt, v_r.pfad, v_r.form, v_r.id_feld)
      except
      select public.app_state_listen_ids(coalesce(v_neu, 'null'::jsonb), v_r.pfad, v_r.form, v_r.id_feld));
  end loop;
  if coalesce(array_length(v_weg, 1), 0) = 0 then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  -- la geste nommée : seuls les ids qu'elle annonce pour CETTE clé
  if tg_op = 'UPDATE' then
    begin
      v_flag := nullif(current_setting('josan.eintraege_entfernen', true), '')::jsonb;
    exception when others then
      v_flag := null;
    end;
    if v_flag is not null and v_flag ->> 'schluessel' = old.key and jsonb_typeof(v_flag -> 'ids') = 'array' then
      v_erlaubt := array(select jsonb_array_elements_text(v_flag -> 'ids'));
      v_weg := array(select unnest(v_weg) except select unnest(v_erlaubt));
      if coalesce(array_length(v_weg, 1), 0) = 0 then return new; end if;
    end if;
  end if;
  raise exception 'schrumpfen_verboten: % Eintrag/Einträge fehlen in % (z. B. %) (Listen-Wache 28.10.2026)',
      array_length(v_weg, 1), old.key, v_weg[1]
    using errcode = 'P0001',
          hint = 'Neu laden; nichts wurde geschrieben. Entfernen nur über die Lösch-Geste (app_state_setzen_mit_entfernen).';
end
$function$;
revoke all on function public.app_state_listen_wache() from public, anon, authenticated;

drop trigger if exists trg_19_app_state_listen_wache on public.app_state;
create trigger trg_19_app_state_listen_wache
  before update or delete on public.app_state
  for each row
  when (old.key like 'state:%' or old.key like 'demo:state:%')
  execute function public.app_state_listen_wache();

create or replace function public.app_state_setzen_mit_entfernen(p_key text, p_wert text, p_version bigint, p_entfernen text[], p_grund text default null)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
declare
  v_ids text[];
  v_ver bigint;
  v_r   jsonb;
begin
  if p_key is null or not public.app_state_listen_bewacht(p_key) then
    raise exception 'app_state_setzen_mit_entfernen : clé non gardée (%)', p_key using errcode = '22023';
  end if;
  v_ids := array(select distinct x from unnest(coalesce(p_entfernen, '{}')) x where coalesce(x, '') <> '');
  if coalesce(array_length(v_ids, 1), 0) = 0 then
    raise exception 'app_state_setzen_mit_entfernen : aucun id nommé' using errcode = '22023';
  end if;
  if p_version is null then
    raise exception 'app_state_setzen_mit_entfernen : version attendue manquante' using errcode = '22023';
  end if;
  perform set_config('josan.eintraege_entfernen', json_build_object('schluessel', p_key, 'ids', to_json(v_ids))::text, true);
  if p_grund is not null then perform set_config('josan.papierkorb_grund', p_grund, true); end if;   -- sinon : celui de l'appelant
  update public.app_state a
     set value = p_wert, version = p_version + 1, updated_at = now()
   where a.key = p_key and a.version = p_version
  returning a.version into v_ver;
  if v_ver is null and not exists (select 1 from public.app_state a where a.key = p_key) then
    -- la ligne est cachée par la RLS (part du Mitarbeiter) : la porte de la part
    v_r := public.app_state_eigen_schreiben(p_key, p_wert, p_version);
    v_ver := nullif(v_r ->> 'version', '')::bigint;
  end if;
  perform set_config('josan.eintraege_entfernen', '', true);
  if p_grund is not null then perform set_config('josan.papierkorb_grund', '', true); end if;
  if v_ver is null then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
  return jsonb_build_object('ok', true, 'version', v_ver);
end;
$$;
revoke all on function public.app_state_setzen_mit_entfernen(text, text, bigint, text[], text) from public, anon;
grant execute on function public.app_state_setzen_mit_entfernen(text, text, bigint, text[], text) to authenticated, service_role;

-- ④ LA SONDE (R3.2 app_state_probe, 20261028020500, inchangée) AVEC LES RETRAITS ANNONCÉS :
--   la cascade de Baustelle juge ses écritures AVANT d'écrire ; ses retraits partent par la geste
--   (③), la sonde les juge donc avec la même annonce — sans elle, chaque retrait d'une clé
--   gardée serait « abgelehnt: schrumpfen_verboten ». SECURITY INVOKER, rien n'est écrit.
--   ROLLBACK : drop function if exists public.app_state_probe(text, text, text[]);
create or replace function public.app_state_probe(p_key text, p_wert text, p_entfernen text[])
returns text
language plpgsql
volatile
security invoker
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_ids text[];
  v_r   text;
begin
  v_ids := array(select distinct x from unnest(coalesce(p_entfernen, '{}')) x where coalesce(x, '') <> '');
  if coalesce(array_length(v_ids, 1), 0) > 0 then
    perform set_config('josan.eintraege_entfernen', json_build_object('schluessel', p_key, 'ids', to_json(v_ids))::text, true);
  end if;
  v_r := public.app_state_probe(p_key, p_wert);
  perform set_config('josan.eintraege_entfernen', '', true);
  return v_r;
end $function$;
revoke all on function public.app_state_probe(text, text, text[]) from public, anon;
grant execute on function public.app_state_probe(text, text, text[]) to authenticated, service_role;
