-- INVERSE de 20261213730000_n4_zwilling_objekt_material (N4, 13.12.2026). N'efface rien : aucune ligne, aucune table.
-- Remet le corps d'hier de zwilling_fakten_melden (20261213050000) et celui de zwilling_ereignis_melden posé par 20261213661000
-- (N3 A5, qui précède 730000 dans l'ordre de pose ; INV 13.12, décision Z1 — hier : le corps de 110500, sans le départ
-- d'Ablauf de N3 : un inverse infidèle), tels quels ; REFUSE (55000) si 730700 est posée par-dessus (jouer son inverse d'abord) ; et retire la fonction de clé.
-- La contrainte objekt_art reste ÉLARGIE à dessein : la resserrer exigerait de changer
-- ou d'effacer les faits déjà rattachés à un article. Une fois les corps d'hier remis, plus aucun fait neuf ne reçoit
-- « material » (le client AUS envoie null, la porte le ramène à null).

do $inv$
begin
  -- INV (13.12, décision Z1) : un inverse n'efface jamais en silence un corps plus récent. Chacun des deux corps que cet
  -- inverse réécrit doit être celui que 20261213730000 a posé (md5 « posé »), ou déjà celui qu'il va écrire (md5 « cible ») ;
  -- sinon une migration posée par-dessus l'a redéfini (20261213730700 pour zwilling_ereignis_melden) : jouer d'abord SON
  -- inverse, puis celui-ci.
  if exists (select 1 from (values
        ('public.zwilling_fakten_melden(text, text[], jsonb)', '9d7b8854668abee72fd35baedde5c160', '01479da438f81814af01de84e45645a9'),
        ('public.zwilling_ereignis_melden(text, text, text, text, date)', '36b14048ea6db3d3212b78f62257e781', '0d48ec9c167bb57f0fc43baa28b6e9d0')) v(f, gesetzt, ziel)
      join pg_catalog.pg_proc p on p.oid = to_regprocedure(v.f)
     where md5(p.prosrc) not in (v.gesetzt, v.ziel)) then
    raise exception 'Inverse 20261213730000 refusé : un corps posé par 20261213730000 a été redéfini par une migration plus récente (20261213730700 ?) — jouer d''abord son inverse' using errcode = '55000';
  end if;
end
$inv$;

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
  meine := public.zwilling_konto_profile(ich);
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
            case when f ->> 'objekt_art' in ('person', 'schicht', 'baustelle', 'lv_position', 'fahrzeug', 'unterkunft', 'ln', 'dokument', 'projekt', 'ablauf') then f ->> 'objekt_art' end,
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

-- zwilling_ereignis_melden : le corps de 20261213661000 (N3 A5), qui PRÉCÈDE 730000 dans l'ordre de pose — à l'octet,
-- avec sa ligne « perform public.n3_ereignis_start(v_id) » (INV 13.12, décision Z1 : un inverse est fidèle).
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
     or p_objekt_art not in ('person', 'schicht', 'baustelle', 'lv_position', 'fahrzeug', 'unterkunft', 'ln', 'dokument', 'projekt') then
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
  perform public.n3_ereignis_start(v_id);   -- N3 A5 : clé n3:q2_reste_1213 AN — l'événement démarre l'Ablauf qui lui correspond (AUS : rien)
  return jsonb_build_object('id', v_id, 'profile', to_jsonb(v_prof));
end;
$$;
revoke all on function public.zwilling_ereignis_melden(text, text, text, text, date) from public, anon;
grant execute on function public.zwilling_ereignis_melden(text, text, text, text, date) to authenticated, service_role;

drop function if exists public.zwilling_material_objekt_an();
