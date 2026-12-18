-- =============================================================================
-- 20261218200000_v2_ueberwachung (plan 1217, V2-TERRAIN LOT R8, 18.12.2026) — SURVEILLANCE SANS NAVIGATEUR OUVERT (concept 13.3, 14.7 ;
-- étude V2-2 E2-073, R23). Clé concept:v2_ueberwachung_1218 (app_config.read_from), AUS par défaut.
--  ① zwilling_fakten.ende (additif) : 'nicht_mehr_gemeldet' (plus aucun témoin ne redit le fait) distinct de 'geschlossen' (fermé par une
--    personne). Clé AUS : la colonne n'est jamais écrite — la file se comporte comme hier (offen / geschlossen_am inchangés).
--  ② zwilling_melde_puls : le dernier passage de chaque groupe mesuré (même sans fait), pour dire « Nicht überwacht seit … ».
--  ③ zwilling_fakten_melden et zwilling_fakt_schliessen : corps recopiés À L'IDENTIQUE de 20261213730000 / 20261213050000 ; seules les
--    lignes marquées « V2-TERRAIN R8 » sont ajoutées.
--  ④ zwilling_ueberwachung_stand() : lecture pour la Geschäftsführung (tagesbericht_ablauf_konto() = 'leitung') — par source et groupe :
--    dernier passage, faits ouverts, « nicht mehr gemeldet », « geschlossen » ; les jobs pg_cron (nom, horaire, actif, dernière exécution
--    et son statut si cron.job_run_details est lisible). Faits protégés (paie, absence) exclus des comptes. AUS : 55000.
-- Aucune paie lue, aucun envoi, aucune donnée effacée. Inverse : supabase/rollback/20261218200000_v2_ueberwachung_inverse.sql.
-- =============================================================================

create or replace function public.v2_ueberwachung_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'concept:v2_ueberwachung_1218' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.v2_ueberwachung_an() from public, anon, authenticated;
grant execute on function public.v2_ueberwachung_an() to service_role;

-- ① la fin d'un fait, distincte selon sa cause -----------------------------------------------------------------------------------
alter table public.zwilling_fakten add column if not exists ende text;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'zwilling_fakten_ende_check') then
    alter table public.zwilling_fakten add constraint zwilling_fakten_ende_check check (ende is null or ende in ('geschlossen', 'nicht_mehr_gemeldet'));
  end if;
end $$;

-- ② le pouls des producteurs -----------------------------------------------------------------------------------------------------
create table if not exists public.zwilling_melde_puls (
  quelle text not null,
  herkunft text not null,
  zuletzt timestamptz not null default now(),
  primary key (quelle, herkunft)
);
alter table public.zwilling_melde_puls enable row level security;   -- aucune politique : seules les fonctions security definer y touchent
revoke all on table public.zwilling_melde_puls from public, anon, authenticated;

-- ③ publier (corps de 20261213730000 + lignes R8) ---------------------------------------------------------------------------------
create or replace function public.zwilling_fakten_melden(p_quelle text, p_herkunft text[], p_fakten jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  meine text[];
  f jsonb;
  ids text[] := '{}';
  n_neu int := 0;
  n_alt int := 0;
  n_zu int := 0;
  v_id text;
  v_her text;
  v_regel text;
  v_kat text;
  v_frist date;
  v_inh text[];
  v_schutz boolean;
  v_neu boolean;
begin
  ich := public.zwilling_zustand_garde();
  meine := public.zwilling_verteil_profile(ich);   -- règle « profil principal seulement » (HF2 121300) : AUS = zwilling_konto_profile, comme hier ; AN = profil principal
  if p_quelle not in ('kompass', 'assistent') then raise exception 'Unbekannte Quelle' using errcode = '22023'; end if;
  if jsonb_typeof(p_fakten) is distinct from 'array' or jsonb_array_length(p_fakten) > 2000 then
    raise exception 'Ungültige Meldung' using errcode = '22023';
  end if;
  if exists (select 1 from unnest(coalesce(p_herkunft, '{}'::text[])) h where h !~ '^[a-z0-9_]{2,60}$') then
    raise exception 'Ungültige Herkunft' using errcode = '22023';
  end if;
  for f in select x from jsonb_array_elements(p_fakten) x loop
    v_id := f ->> 'id';
    v_her := f ->> 'herkunft';
    if v_id is null or v_id !~ '^[a-z0-9_:.#|-]{3,200}$' or v_her is null or not (v_her = any (coalesce(p_herkunft, '{}'::text[])))
       or coalesce(f ->> 'titel', '') = '' then
      raise exception 'Ungültiger Fakt' using errcode = '22023';
    end if;
    v_id := p_quelle || ':' || v_id;
    v_regel := nullif(f ->> 'regel', '');
    v_kat := case when (f ->> 'katalog_id') ~ '^[0-9a-f]{10}$' and exists (select 1 from public.zwilling_katalog k where k.id = f ->> 'katalog_id') then f ->> 'katalog_id' end;
    v_frist := case when coalesce(f ->> 'frist', '') ~ '^\d{4}-\d{2}-\d{2}' then left(f ->> 'frist', 10)::date end;
    v_schutz := public.zwilling_geschuetzt(v_regel);
    -- titulaires : des profils du bureau ; pour un fait protégé, un témoin ne peut ajouter QUE ses propres profils
    select coalesce(array_agg(distinct x order by x), '{}'::text[]) into v_inh
      from jsonb_array_elements_text(case when jsonb_typeof(f -> 'inhaber') = 'array' then f -> 'inhaber' else '[]'::jsonb end) x
     where x = any (public.zwilling_buero_profile()) and (not v_schutz or x = any (meine));
    if v_schutz and cardinality(v_inh) = 0 then continue; end if;   -- un fait protégé que le témoin ne porte pas : refusé en silence
    insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, katalog_id, objekt_art, objekt_ref, titel, daten, frist, schwere, inhaber, geschuetzt, melder)
    values (v_id, p_quelle, v_her, v_regel, v_kat,
            case when f ->> 'objekt_art' in ('person', 'schicht', 'baustelle', 'lv_position', 'fahrzeug', 'unterkunft', 'ln', 'dokument', 'projekt', 'ablauf')
                   or (f ->> 'objekt_art' = 'material' and public.zwilling_material_objekt_an()) then f ->> 'objekt_art' end,
            left(nullif(f ->> 'objekt_ref', ''), 200), left(f ->> 'titel', 300), public.zwilling_daten_filtern(f -> 'daten'), v_frist,
            case when f ->> 'schwere' in ('rot', 'orange', 'info') then f ->> 'schwere' else 'info' end, v_inh, v_schutz, array[ich])
    on conflict (id) do update
      set titel = excluded.titel, daten = excluded.daten, frist = excluded.frist, schwere = excluded.schwere,
          katalog_id = coalesce(excluded.katalog_id, z.katalog_id),
          inhaber = (select coalesce(array_agg(distinct y order by y), '{}'::text[]) from unnest(z.inhaber || excluded.inhaber) y),
          melder = case when ich = any (z.melder) then z.melder else z.melder || ich end,
          offen = true, geschlossen_am = null, letzte_am = now(), ende = null   -- V2-TERRAIN R8 : redit → plus de fin
    returning (xmax = 0) into v_neu;
    if v_neu then n_neu := n_neu + 1; else n_alt := n_alt + 1; end if;
    ids := ids || v_id;
  end loop;
  -- ce témoin ne redit plus ces faits : il cesse d'en être témoin ; sans témoin, le fait se ferme (il reste, fermé)
  update public.zwilling_fakten z set melder = array_remove(z.melder, ich)
   where z.quelle = p_quelle and z.herkunft = any (coalesce(p_herkunft, '{}'::text[])) and z.offen and ich = any (z.melder) and not (z.id = any (ids));
  with zu as (
    update public.zwilling_fakten z set offen = false, geschlossen_am = now(),
           ende = case when public.v2_ueberwachung_an() then 'nicht_mehr_gemeldet' else z.ende end   -- V2-TERRAIN R8 : plus redit ≠ résolu (13.3, R23)
     where z.quelle = p_quelle and z.herkunft = any (coalesce(p_herkunft, '{}'::text[])) and z.offen and cardinality(z.melder) = 0
    returning 1)
  select count(*) into n_zu from zu;
  if public.v2_ueberwachung_an() then   -- V2-TERRAIN R8 : le pouls de chaque groupe mesuré (même vide), pour « Nicht überwacht seit … »
    insert into public.zwilling_melde_puls as p (quelle, herkunft, zuletzt)
      select p_quelle, h, now() from unnest(coalesce(p_herkunft, '{}'::text[])) h
    on conflict (quelle, herkunft) do update set zuletzt = excluded.zuletzt;
  end if;
  return jsonb_build_object('neu', n_neu, 'bestaetigt', n_alt, 'geschlossen', n_zu);
end;
$$;
revoke all on function public.zwilling_fakten_melden(text, text[], jsonb) from public, anon;
grant execute on function public.zwilling_fakten_melden(text, text[], jsonb) to authenticated, service_role;

-- ③ bis · fermer à la main (corps de 20261213050000 + lignes R8) ----------------------------------------------------------------
create or replace function public.zwilling_fakt_schliessen(p_id text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v public.zwilling_fakten%rowtype;
begin
  ich := public.zwilling_zustand_garde();
  select * into v from public.zwilling_fakten where id = p_id for update;
  if not found or v.quelle <> 'ereignis' then raise exception 'Unbekannter Fakt' using errcode = '22023'; end if;
  if not (public.zwilling_konto_profile(ich) && (v.inhaber || array['chefin', 'master']::text[])) then
    raise exception 'Nur die Empfänger' using errcode = '42501';
  end if;
  update public.zwilling_fakten set offen = false, geschlossen_am = now(),
         ende = case when public.v2_ueberwachung_an() then 'geschlossen' else ende end   -- V2-TERRAIN R8 : fermé par une personne
   where id = p_id;
  return jsonb_build_object('id', p_id, 'offen', false);
end;
$$;
revoke all on function public.zwilling_fakt_schliessen(text) from public, anon;
grant execute on function public.zwilling_fakt_schliessen(text) to authenticated, service_role;

-- ④ la surveillance, pour la Geschäftsführung ------------------------------------------------------------------------------------
create or replace function public.zwilling_ueberwachung_stand()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_quellen jsonb;
  v_jobs jsonb := null;
begin
  if not public.v2_ueberwachung_an() then raise exception 'Überwachung ist aus' using errcode = '55000'; end if;
  if to_regprocedure('public.tagesbericht_ablauf_konto()') is null or public.tagesbericht_ablauf_konto() is distinct from 'leitung' then
    raise exception 'Keine Berechtigung — die Überwachung liest die Geschäftsführung' using errcode = '42501';
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('quelle', g.quelle, 'herkunft', g.herkunft, 'zuletzt', p.zuletzt,
           'zuletzt_fakt', g.zuletzt_fakt, 'offen', g.offen, 'nicht_mehr_gemeldet', g.nmg, 'geschlossen', g.zu, 'ohne_grund', g.alt)
           order by g.quelle, g.herkunft), '[]'::jsonb)
    into v_quellen
    from (select z.quelle, z.herkunft, max(z.letzte_am) as zuletzt_fakt,
                 count(*) filter (where z.offen)::int as offen,
                 count(*) filter (where not z.offen and z.ende = 'nicht_mehr_gemeldet')::int as nmg,
                 count(*) filter (where not z.offen and z.ende = 'geschlossen')::int as zu,
                 count(*) filter (where not z.offen and z.ende is null)::int as alt
            from public.zwilling_fakten z
           where not z.geschuetzt
           group by z.quelle, z.herkunft) g
    left join public.zwilling_melde_puls p on p.quelle = g.quelle and p.herkunft = g.herkunft;
  -- les jobs serveur : lus seulement si le schéma cron existe (pg_cron) ; sinon « nicht gelesen » côté écran
  if to_regclass('cron.job') is not null then
    begin
      execute $q$
        select coalesce(jsonb_agg(jsonb_build_object('name', j.jobname, 'zeitplan', j.schedule, 'aktiv', j.active,
                 'zuletzt', r.start_time, 'status', r.status) order by j.jobname), '[]'::jsonb)
          from cron.job j
          left join lateral (select d.start_time, d.status from cron.job_run_details d where d.jobid = j.jobid order by d.start_time desc limit 1) r on true
      $q$ into v_jobs;
    exception when others then v_jobs := null;
    end;
  end if;
  return jsonb_build_object('quellen', v_quellen, 'jobs', v_jobs, 'stand', now());
end;
$$;
revoke all on function public.zwilling_ueberwachung_stand() from public, anon;
grant execute on function public.zwilling_ueberwachung_stand() to authenticated, service_role;
