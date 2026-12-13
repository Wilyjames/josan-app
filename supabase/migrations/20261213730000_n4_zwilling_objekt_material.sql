-- =============================================================================
-- 20261213730000 · ZWILLING — LE MATÉRIEL DEVIENT UN OBJET DU JOURNAL (N4, 13.12.2026)
-- Ligne 189 du tableau final (M4.2 « journal d'événements relié aux objets »), part matériel, autorisée par Z1.
-- Clé zwilling:material_objekt_1213 (AUS par défaut). Fiche : docs/schalter/zwilling-material-objekt-1213.md.
--
--   ① zwilling_fakten.objekt_art : la liste admise gagne « material » (contrainte remplacée, même nom). Aucune ligne
--      n'est touchée : toutes les valeurs d'hier restent admises.
--   ② zwilling_material_objekt_an() — NEUVE : lit la clé dans app_config.read_from.
--   ③ zwilling_fakten_melden — REDÉFINIE à partir de son corps le plus récent (20261213050000), à une seule différence :
--      objekt_art « material » est gardé quand la clé est AN ; AUS, il devient null, comme hier.
--   ④ zwilling_ereignis_melden — REDÉFINIE à partir de son corps le plus récent (20261213110500), à une seule différence :
--      objekt_art « material » est admis quand la clé est AN ; AUS, refusé (22023), comme hier.
--
-- ADDITIF : aucune table créée, aucune ligne écrite ni effacée, aucune table de paie lue. Mêmes signatures, mêmes droits.
-- Inverse : supabase/rollback/20261213730000_n4_zwilling_objekt_material_inverse.sql (remet les corps d'hier, n'efface rien).
-- =============================================================================

-- ① la liste des objets ------------------------------------------------------------------------------------------------
alter table public.zwilling_fakten drop constraint if exists zwilling_fakten_objekt_art_check;
alter table public.zwilling_fakten add constraint zwilling_fakten_objekt_art_check
  check (objekt_art is null or objekt_art in ('person', 'schicht', 'baustelle', 'lv_position', 'fahrzeug', 'unterkunft', 'ln', 'dokument', 'projekt', 'ablauf', 'material'));

-- ② la clé ------------------------------------------------------------------------------------------------------------
create or replace function public.zwilling_material_objekt_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'zwilling:material_objekt_1213' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.zwilling_material_objekt_an() from public, anon, authenticated;
grant execute on function public.zwilling_material_objekt_an() to service_role;

-- ③ publier ce qui a été mesuré (corps de 20261213050000 ; différences : « material » sous la clé, et les profils du témoin
--    par zwilling_verteil_profile — règle « profil principal seulement », HF2 121300 ; correction Z1 · HF1 avant pose) --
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
          offen = true, geschlossen_am = null, letzte_am = now()
    returning (xmax = 0) into v_neu;
    if v_neu then n_neu := n_neu + 1; else n_alt := n_alt + 1; end if;
    ids := ids || v_id;
  end loop;
  -- ce témoin ne redit plus ces faits : il cesse d'en être témoin ; sans témoin, le fait se ferme (il reste, fermé)
  update public.zwilling_fakten z set melder = array_remove(z.melder, ich)
   where z.quelle = p_quelle and z.herkunft = any (coalesce(p_herkunft, '{}'::text[])) and z.offen and ich = any (z.melder) and not (z.id = any (ids));
  with zu as (
    update public.zwilling_fakten z set offen = false, geschlossen_am = now()
     where z.quelle = p_quelle and z.herkunft = any (coalesce(p_herkunft, '{}'::text[])) and z.offen and cardinality(z.melder) = 0
    returning 1)
  select count(*) into n_zu from zu;
  return jsonb_build_object('neu', n_neu, 'bestaetigt', n_alt, 'geschlossen', n_zu);
end;
$$;
revoke all on function public.zwilling_fakten_melden(text, text[], jsonb) from public, anon;
grant execute on function public.zwilling_fakten_melden(text, text[], jsonb) to authenticated, service_role;

-- ④ un événement du ch. 13 (corps de 20261213110500 ; seule différence : « material » sous la clé) -----------------------
create or replace function public.zwilling_ereignis_melden(p_art text, p_objekt_art text, p_objekt_ref text, p_titel text, p_frist date default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_prof text[];
  v_id text;
  v_titel text;
begin
  ich := public.zwilling_zustand_garde();
  if p_art in ('krankmeldung', 'arbeitsunfall', 'ausfall') then
    -- santé : jamais par cette porte (ni type, ni motif) ; une Schicht découverte passe par zwilling_ausfall_melden
    raise exception 'Dieses Ereignis läuft über die Ausfallmeldung' using errcode = '42501';
  end if;
  v_prof := public.zwilling_ereignis_profile(p_art);
  v_titel := public.zwilling_ereignis_titel(p_art, p_frist);
  if v_prof is null or v_titel is null then raise exception 'Unbekanntes Ereignis' using errcode = '22023'; end if;
  if coalesce(p_objekt_ref, '') !~ '^[A-Za-z0-9_:.#|-]{1,120}$'
     or (p_objekt_art not in ('person', 'schicht', 'baustelle', 'lv_position', 'fahrzeug', 'unterkunft', 'ln', 'dokument', 'projekt')
         and not (p_objekt_art = 'material' and public.zwilling_material_objekt_an())) then
    raise exception 'Ungültiges Ereignis' using errcode = '22023';
  end if;
  v_id := lower('ereignis:' || p_art || ':' || p_objekt_art || ':' || p_objekt_ref);
  if v_id !~ '^[a-z0-9_:.#|-]{3,200}$' then raise exception 'Ungültiges Ereignis' using errcode = '22023'; end if;
  insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, frist, schwere, inhaber, geschuetzt, melder)
  values (v_id, 'ereignis', p_art, p_art, p_objekt_art, p_objekt_ref, v_titel, p_frist, 'orange', v_prof, false, array[ich])
  on conflict (id) do update
    set titel = excluded.titel, frist = excluded.frist, letzte_am = now(),
        offen = z.offen or excluded.frist is distinct from z.frist,
        geschlossen_am = case when z.offen or excluded.frist is distinct from z.frist then null else z.geschlossen_am end;
  return jsonb_build_object('id', v_id, 'profile', to_jsonb(v_prof));
end;
$$;
revoke all on function public.zwilling_ereignis_melden(text, text, text, text, date) from public, anon;
grant execute on function public.zwilling_ereignis_melden(text, text, text, text, date) to authenticated, service_role;
