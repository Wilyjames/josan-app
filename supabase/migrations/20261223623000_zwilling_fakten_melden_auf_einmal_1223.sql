-- =============================================================================
-- 20261223623000 · SRV2-SCHNELL (23.12.2026, compte 4, ordre du Chef C.2) — zwilling_fakten_melden : TOUS LES FAITS EN UNE INSTRUCTION.
-- ÉCRITE SEULEMENT : COORD2 la pose.
--
-- CONSTAT (production, 23.12. : 141 appels, 937 ms au milieu, 3,5 s au pire ; PostgreSQL 17.6 au banc, 150 faits : 260 ms) : un INSERT …
--   ON CONFLICT par fait. Chacun réveille les six déclencheurs de la table (300 passages), qui relisent la carte des clés, et chaque ligne
--   déjà écrite reste verrouillée jusqu'à la fin : le navigateur suivant, qui signale les mêmes faits, attend.
-- CORRECTIF : les mêmes colonnes, les mêmes règles, le même ordre d'écriture, en une instruction ; les lignes sont d'abord verrouillées dans
--   l'ordre des ids (deux navigateurs ne peuvent plus se bloquer l'un l'autre en croix). Un fait mal formé, une date impossible ou un id en double : la boucle d'hier, mot pour mot.
-- CE QUI NE CHANGE PAS : la réponse {neu, bestaetigt, geschlossen}, chaque ligne écrite, les erreurs, la garde, les faits protégés, droits.
--   Le signal « geaendert » part une fois par passage, comme hier avec zwilling:echo_still_1216 allumée (la production) ; clé éteinte : deux
--   signaux vides au lieu de 2 × N.
-- GARDE : posée seulement sur le corps attendu (md5 5b1a697cf2589d9c47f577598d2ee7f7) ; sinon il est laissé tel quel, avec un avertissement.
-- ROLLBACK : supabase/rollback/20261223623000_zwilling_fakten_melden_auf_einmal_1223_inverse.sql
-- BANC : src/__tests__/srv2-schnell-1223/fakten-melden-auf-einmal-pglite.test.js
-- =============================================================================
do $srv2$
declare v text := (select p.prosrc from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.zwilling_fakten_melden(text,text[],jsonb)'));
begin
  if v is null or (md5(replace(v, E'\r', '')) <> '5b1a697cf2589d9c47f577598d2ee7f7' and position('SRV2 20261223623000' in v) = 0) then
    raise warning 'SRV2 20261223623000 : zwilling_fakten_melden n''est pas le corps attendu (md5 %), laissée telle quelle', md5(v);
    return;
  end if;
  execute $def$
CREATE OR REPLACE FUNCTION public.zwilling_fakten_melden(p_quelle text, p_herkunft text[], p_fakten jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
  v_ein boolean;   -- SRV2 20261223623000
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
  -- SRV2 20261223623000 : UNE instruction pour tous les faits (avant : une par fait, donc les six déclencheurs et leurs lectures de clés
  -- 2 × N fois, et les lignes verrouillées tout ce temps pour les autres navigateurs). Seulement si chaque fait est ordinaire : forme
  -- valable, date lisible, aucun id en double. Sinon la boucle d'hier, mot pour mot : mêmes erreurs, dans le même ordre.
  select not exists (select 1 from jsonb_array_elements(p_fakten) x(f)
                      where x.f ->> 'id' is null or x.f ->> 'id' !~ '^[a-z0-9_:.#|-]{3,200}$' or x.f ->> 'herkunft' is null
                         or not (x.f ->> 'herkunft' = any (coalesce(p_herkunft, '{}'::text[]))) or coalesce(x.f ->> 'titel', '') = ''
                         or (coalesce(x.f ->> 'frist', '') ~ '^\d{4}-\d{2}-\d{2}' and not pg_input_is_valid(left(x.f ->> 'frist', 10), 'date')))
         and (select count(*) = count(distinct x.f ->> 'id') from jsonb_array_elements(p_fakten) x(f))
    into v_ein;
  if v_ein is true then
    perform 1 from public.zwilling_fakten z where z.id in (select p_quelle || ':' || (x.f ->> 'id') from jsonb_array_elements(p_fakten) x(f))
      order by z.id for no key update;   -- toujours le même ordre de verrouillage : deux navigateurs s'attendent, ils ne se croisent plus
    with roh as (
      select p_quelle || ':' || (x.f ->> 'id') as id, x.f, x.nr, nullif(x.f ->> 'regel', '') as regel, i.inh, g.schutz
        from jsonb_array_elements(p_fakten) with ordinality x(f, nr)
       cross join lateral (select public.zwilling_geschuetzt(nullif(x.f ->> 'regel', '')) as schutz offset 0) g
       cross join lateral (select coalesce(array_agg(distinct y order by y), '{}'::text[]) as inh
                             from jsonb_array_elements_text(case when jsonb_typeof(x.f -> 'inhaber') = 'array' then x.f -> 'inhaber' else '[]'::jsonb end) y
                            where y = any ((select public.zwilling_buero_profile())::text[]) and (not g.schutz or y = any (meine))) i
    ), ein as (
      insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, katalog_id, objekt_art, objekt_ref, titel, daten, frist, schwere, inhaber, geschuetzt, melder)
      select r.id, p_quelle, r.f ->> 'herkunft', r.regel,
             case when (r.f ->> 'katalog_id') ~ '^[0-9a-f]{10}$' and exists (select 1 from public.zwilling_katalog k where k.id = r.f ->> 'katalog_id') then r.f ->> 'katalog_id' end,
             case when r.f ->> 'objekt_art' in ('person', 'schicht', 'baustelle', 'lv_position', 'fahrzeug', 'unterkunft', 'ln', 'dokument', 'projekt', 'ablauf')
                    or (r.f ->> 'objekt_art' = 'material' and (select public.zwilling_material_objekt_an())) then r.f ->> 'objekt_art' end,
             left(nullif(r.f ->> 'objekt_ref', ''), 200), left(r.f ->> 'titel', 300), public.zwilling_daten_filtern(r.f -> 'daten'),
             case when coalesce(r.f ->> 'frist', '') ~ '^\d{4}-\d{2}-\d{2}' then left(r.f ->> 'frist', 10)::date end,
             case when r.f ->> 'schwere' in ('rot', 'orange', 'info') then r.f ->> 'schwere' else 'info' end, r.inh, r.schutz, array[ich]
        from roh r
       where not (r.schutz and cardinality(r.inh) = 0)   -- un fait protégé que le témoin ne porte pas : refusé en silence
       order by r.nr   -- l'ordre reçu, comme hier
      on conflict (id) do update
        set titel = excluded.titel, daten = excluded.daten, frist = excluded.frist, schwere = excluded.schwere,
            katalog_id = coalesce(excluded.katalog_id, z.katalog_id),
            inhaber = (select coalesce(array_agg(distinct y order by y), '{}'::text[]) from unnest(z.inhaber || excluded.inhaber) y),
            melder = case when ich = any (z.melder) then z.melder else z.melder || ich end,
            offen = true, geschlossen_am = null, letzte_am = now()
      returning z.id, (xmax = 0) as neu
    )
    select coalesce(array_agg(e.id), '{}'::text[]), count(*) filter (where e.neu), count(*) filter (where not e.neu) into ids, n_neu, n_alt from ein e;
  else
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
            offen = true, geschlossen_am = null, letzte_am = now()
      returning (xmax = 0) into v_neu;
      if v_neu then n_neu := n_neu + 1; else n_alt := n_alt + 1; end if;
      ids := ids || v_id;
    end loop;
  end if;
  -- ce témoin ne redit plus ces faits : il cesse d'en être témoin ; sans témoin, le fait se ferme (il reste, fermé)
  update public.zwilling_fakten z set melder = array_remove(z.melder, ich)
   where z.quelle = p_quelle and z.herkunft = any (coalesce(p_herkunft, '{}'::text[])) and z.offen and ich = any (z.melder) and z.id <> all (ids);   -- SRV2 : le même refus, par table de hachage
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
$function$
$def$;
end
$srv2$;
