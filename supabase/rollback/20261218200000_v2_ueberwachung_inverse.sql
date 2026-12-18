-- =============================================================================
-- INVERSE de 20261218200000_v2_ueberwachung (V2-TERRAIN LOT R8, 18.12.2026) : remet zwilling_fakten_melden (20261213730000) et
-- zwilling_fakt_schliessen (20261213050000) tels quels (corps recopiés à l'identique), retire la lecture, la clé serveur, le pouls et
-- la colonne `ende`. Les faits restent : seule l'information « pourquoi fermé » de la colonne ajoutée disparaît.
-- =============================================================================
do $inv$
begin
  -- comme les autres inverses de la file : n'efface jamais en silence un corps plus récent. Chacun des deux corps réécrits ici doit
  -- être celui que 20261218200000 a posé (md5 « posé ») ou déjà celui d'avant (md5 « cible ») ; sinon jouer d'abord l'inverse de la
  -- migration posée par-dessus.
  if exists (select 1 from (values
        ('public.zwilling_fakten_melden(text, text[], jsonb)', '84644f3d2e4c22430848c2d864920930', '9d7b8854668abee72fd35baedde5c160'),
        ('public.zwilling_fakt_schliessen(text)', 'be6e94368a2018b6dbe49e4ca43dd476', '2d6d1803c2239818713d50f1914537e5')) v(f, gesetzt, ziel)
      join pg_catalog.pg_proc p on p.oid = to_regprocedure(v.f)
     where md5(p.prosrc) not in (v.gesetzt, v.ziel)) then
    raise exception 'Inverse 20261218200000 refusé : un corps posé par 20261218200000 a été redéfini par une migration plus récente — jouer d''abord son inverse' using errcode = '55000';
  end if;
end
$inv$;

drop function if exists public.zwilling_ueberwachung_stand();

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
  update public.zwilling_fakten set offen = false, geschlossen_am = now() where id = p_id;
  return jsonb_build_object('id', p_id, 'offen', false);
end;
$$;
revoke all on function public.zwilling_fakt_schliessen(text) from public, anon;
grant execute on function public.zwilling_fakt_schliessen(text) to authenticated, service_role;

drop table if exists public.zwilling_melde_puls;
alter table public.zwilling_fakten drop constraint if exists zwilling_fakten_ende_check;
alter table public.zwilling_fakten drop column if exists ende;
drop function if exists public.v2_ueberwachung_an();
