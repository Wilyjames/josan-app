-- =============================================================================
-- 20261213050000 · ZWILLING — UN SEUL ÉTAT (Z1, étape 2, 13.12.2026 ; clé zwilling:ein_zustand_1213).
-- Fiche : docs/schalter/zwilling-ein-zustand-1213.md. Concept ch. 7 (raccordements 1 et 2) et ch. 13.
--
-- La file de décisions du navigateur (Kompass) et le Netz du serveur deviennent UNE file, tenue ici :
--   · zwilling_fakten        — chaque fait ouvert ou fermé, identifiant DÉTERMINISTE (le même fait = la même ligne),
--                              relié à son objet (person, schicht, baustelle, lv_position, fahrzeug, unterkunft, ln, dokument)
--                              et à sa ligne du catalogue (étape 1) ; jamais un montant (les champs sont filtrés) ;
--   · zwilling_fakt_klingel  — un fait ne sonne qu'UNE fois par personne (première lecture) ;
--   · zwilling_fakten_melden — le navigateur publie ce qu'il a MESURÉ (Kompass) ou ce qu'un assistant a constaté ;
--                              un fait non redit par son dernier témoin se ferme ; non redit depuis 24 h, il ne s'affiche plus ;
--   · zwilling_ereignis_melden — un événement du ch. 13 (Krankmeldung, Planänderung, …) prévient d'un coup ses profils ;
--   · zwilling_fakten_lesen  — la file du poste : les étapes ouvertes du Netz y sont recopiées, puis chaque fait va à qui
--                              le catalogue nomme (et à la Vertretung du jour), un fait protégé seulement à ses titulaires.
-- ADDITIF : deux tables neuves (RLS, aucun accès direct), des fonctions neuves ; aucune table existante modifiée ; aucune
-- table de paie lue. Rien n'est jamais effacé : un fait se ferme (offen = false), il reste.
-- AUS (clé ≠ « an ») : toutes les portes répondent 55000 ; le client ne les appelle pas : l'app d'hier.
-- =============================================================================

create table if not exists public.zwilling_fakten (
  id             text primary key check (id ~ '^[a-z0-9_:.#|-]{3,200}$'),
  quelle         text not null check (quelle in ('kompass', 'netz', 'assistent', 'ereignis')),
  herkunft       text not null check (herkunft ~ '^[a-z0-9_]{2,60}$'),
  regel          text,
  katalog_id     text references public.zwilling_katalog (id),
  objekt_art     text check (objekt_art is null or objekt_art in ('person', 'schicht', 'baustelle', 'lv_position', 'fahrzeug', 'unterkunft', 'ln', 'dokument', 'projekt', 'ablauf')),
  objekt_ref     text check (objekt_ref is null or length(objekt_ref) <= 200),
  titel          text not null check (length(titel) between 1 and 300),
  daten          jsonb not null default '{}'::jsonb,
  frist          date,
  schwere        text not null default 'info' check (schwere in ('rot', 'orange', 'info')),
  inhaber        text[] not null default '{}',
  geschuetzt     boolean not null default false,
  melder         uuid[] not null default '{}',
  offen          boolean not null default true,
  erste_am       timestamptz not null default now(),
  letzte_am      timestamptz not null default now(),
  geschlossen_am timestamptz
);
comment on table public.zwilling_fakten is
  'Z1 (13.12.2026) : la file unique du Zwilling (Kompass + Netz + assistants + événements). Nur über RPC. Nie löschen.';
create index if not exists zwilling_fakten_offen_idx on public.zwilling_fakten (offen, quelle, herkunft);
alter table public.zwilling_fakten enable row level security;
revoke all on table public.zwilling_fakten from public, anon, authenticated;

create table if not exists public.zwilling_fakt_klingel (
  fakt_id   text not null references public.zwilling_fakten (id),
  profil_id uuid not null,
  am        timestamptz not null default now(),
  primary key (fakt_id, profil_id)
);
comment on table public.zwilling_fakt_klingel is 'Z1 (13.12.2026) : un fait ne sonne qu''une fois par personne. Nur über RPC.';
alter table public.zwilling_fakt_klingel enable row level security;
revoke all on table public.zwilling_fakt_klingel from public, anon, authenticated;

-- l'interrupteur et le garde ------------------------------------------------------------------------------------------
create or replace function public.zwilling_zustand_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'zwilling:ein_zustand_1213' from public.app_config where key = 'read_from'), '') = 'an';
$$;

create or replace function public.zwilling_zustand_garde()
returns uuid language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
begin
  if ich is null or cardinality(public.zwilling_konto_profile(ich)) = 0 then
    raise exception 'Nur für das Büro' using errcode = '42501';
  end if;
  if not public.zwilling_zustand_an() then
    raise exception 'Der gemeinsame Zustand ist ausgeschaltet' using errcode = '55000';
  end if;
  return ich;
end;
$$;

-- les faits de paie et d'absence : jamais au-delà de leurs titulaires (même liste que le client, ZWILLING_GESCHUETZT)
create or replace function public.zwilling_geschuetzt(p_regel text)
returns boolean language sql immutable security definer set search_path = '' as $$
  select coalesce(p_regel, '') in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen',
                                    'lohn_pruefung', 'krankmeldung');
$$;

-- les seuls champs d'affichage qu'un fait garde (aucun montant ne passe : la liste est fermée, chaque texte borné)
create or replace function public.zwilling_daten_filtern(p jsonb)
returns jsonb language sql immutable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(k, case when jsonb_typeof(v) = 'string' then to_jsonb(left(v #>> '{}', 300))
                                           when jsonb_typeof(v) = 'array' then (select coalesce(jsonb_agg(to_jsonb(left(x #>> '{}', 120))), '[]'::jsonb)
                                                                                  from (select x from jsonb_array_elements(v) x where jsonb_typeof(x) = 'string' limit 12) s)
                                           when jsonb_typeof(v) = 'number' and k = 'anzahl' then v
                                           when jsonb_typeof(v) = 'boolean' then v
                                           else null end), '{}'::jsonb)
    from jsonb_each(case when jsonb_typeof(p) = 'object' then p else '{}'::jsonb end) e(k, v)
   where k in ('ic', 'text', 'ursache', 'baustelle', 'sid', 'tag', 'wochentag', 'beginn', 'ziel', 'anker', 'anzahl', 'objekte',
               'person', 'stand', 'rolle', 'typ', 'modul', 'funktion', 'name', 'nr', 'vertretung')
     and jsonb_typeof(v) in ('string', 'array', 'number', 'boolean');
$$;

revoke all on function public.zwilling_zustand_an() from public, anon, authenticated;
revoke all on function public.zwilling_zustand_garde() from public, anon, authenticated;
revoke all on function public.zwilling_geschuetzt(text) from public, anon, authenticated;
revoke all on function public.zwilling_daten_filtern(jsonb) from public, anon, authenticated;
grant execute on function public.zwilling_zustand_an() to service_role;
grant execute on function public.zwilling_zustand_garde() to service_role;
grant execute on function public.zwilling_geschuetzt(text) to service_role;
grant execute on function public.zwilling_daten_filtern(jsonb) to service_role;

-- ① publier ce qui a été mesuré -----------------------------------------------------------------------------------------
--   p_quelle 'kompass' | 'assistent' ; p_herkunft : les groupes MESURÉS dans ce passage (règles, ou nom de l'assistant) ;
--   p_fakten : [{ id, herkunft, regel?, katalog_id?, objekt_art?, objekt_ref?, titel, daten?, frist?, schwere?, inhaber? }].
--   Un fait d'un groupe mesuré que ce témoin ne redit pas : il n'en est plus témoin ; sans témoin, le fait se ferme.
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

-- ② un événement du ch. 13 prévient d'un coup tous ses profils ---------------------------------------------------------
create or replace function public.zwilling_ereignis_profile(p_art text)
returns text[] language sql immutable security definer set search_path = '' as $$
  select case p_art
    when 'krankmeldung'      then array['einsatzleiter', 'lohn', 'fahrgemeinschaft', 'unterkunft', 'lnb']
    when 'planaenderung'     then array['unterkunft', 'material', 'fahrgemeinschaft', 'fuhrpark', 'projektmanager']
    when 'neuer_auftrag'     then array['projektmanager', 'einsatzleiter', 'material', 'unterkunft']
    when 'baustellenende'    then array['material', 'unterkunft', 'lnb', 'projektmanager']
    when 'aufnahme'          then array['verwaltung', 'material', 'qm', 'lohn']
    when 'nachweis_ablauf'   then array['verwaltung', 'fuhrpark', 'einsatzleiter']
    when 'ln_abgelehnt'      then array['lnb', 'qm', 'projektmanager']
    when 'arbeitsunfall'     then array['chefin', 'fuhrpark', 'verwaltung', 'einsatzleiter', 'qm']
  end::text[];
$$;
revoke all on function public.zwilling_ereignis_profile(text) from public, anon, authenticated;
grant execute on function public.zwilling_ereignis_profile(text) to service_role;

create or replace function public.zwilling_ereignis_melden(p_art text, p_objekt_art text, p_objekt_ref text, p_titel text, p_frist date default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_prof text[];
  v_id text;
begin
  ich := public.zwilling_zustand_garde();
  v_prof := public.zwilling_ereignis_profile(p_art);
  if v_prof is null then raise exception 'Unbekanntes Ereignis' using errcode = '22023'; end if;
  if coalesce(btrim(p_titel), '') = '' or coalesce(p_objekt_ref, '') !~ '^[A-Za-z0-9_:.#|-]{1,120}$'
     or p_objekt_art not in ('person', 'schicht', 'baustelle', 'lv_position', 'fahrzeug', 'unterkunft', 'ln', 'dokument', 'projekt') then
    raise exception 'Ungültiges Ereignis' using errcode = '22023';
  end if;
  v_id := lower('ereignis:' || p_art || ':' || p_objekt_art || ':' || p_objekt_ref);
  if v_id !~ '^[a-z0-9_:.#|-]{3,200}$' then raise exception 'Ungültiges Ereignis' using errcode = '22023'; end if;
  insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, frist, schwere, inhaber, geschuetzt, melder)
  values (v_id, 'ereignis', p_art, p_art, p_objekt_art, p_objekt_ref, left(btrim(p_titel), 300), p_frist,
          case when p_art in ('arbeitsunfall', 'krankmeldung') then 'rot' else 'orange' end, v_prof, public.zwilling_geschuetzt(p_art), array[ich])
  on conflict (id) do update set titel = excluded.titel, frist = excluded.frist, offen = true, geschlossen_am = null, letzte_am = now();
  return jsonb_build_object('id', v_id, 'profile', to_jsonb(v_prof));
end;
$$;
revoke all on function public.zwilling_ereignis_melden(text, text, text, text, date) from public, anon;
grant execute on function public.zwilling_ereignis_melden(text, text, text, text, date) to authenticated, service_role;

-- fermer un événement traité (seulement un de ses titulaires, ou la Leitung)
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

-- ③ le Netz dans la même file : les étapes ouvertes des Abläufe (titres seuls) ----------------------------------------
create or replace function public.zwilling_netz_spiegeln()
returns int language plpgsql volatile security definer set search_path = '' as $$
declare
  v_ketten jsonb;
  v_todos jsonb;
  v_roh text;
  v_tmap jsonb;
  v_d jsonb;
  v_s jsonb;
  v_t jsonb;
  v_id text;
  v_modell text;
  v_nr int;
  v_kat text;
  v_code text;
  v_eintrag text;
  v_ref text;
  ids text[] := '{}';
  n int := 0;
begin
  begin
    v_ketten := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
    select a.value into v_roh from public.app_state a where a.key = 'state:koordination';
    v_todos := case when coalesce(v_roh, '') = '' then '[]'::jsonb else (v_roh::jsonb) -> 'todos' end;
  exception when others then return -1;
  end;
  if jsonb_typeof(v_ketten) is distinct from 'array' or jsonb_typeof(v_todos) is distinct from 'array' then return -1; end if;
  select coalesce(jsonb_object_agg(t.value ->> 'id', t.value), '{}'::jsonb) into v_tmap
    from (select distinct on (e.value ->> 'id') e.value from jsonb_array_elements(v_todos) e(value)
           where jsonb_typeof(e.value) = 'object' and coalesce(e.value ->> 'id', '') like 'kette:funktion\_folge:%' order by e.value ->> 'id') t;
  for v_d in select e.value from jsonb_array_elements(v_ketten) e(value) loop
    continue when jsonb_typeof(v_d) is distinct from 'object' or v_d ->> 'kette' is distinct from 'funktion_folge'
      or coalesce(v_d ->> 'id', '') !~ '^funktion_folge:[a-z0-9_]{2,40}:[A-Za-z0-9_.-]{1,80}$' or jsonb_typeof(v_d #> '{kontext,folge,schritte}') is distinct from 'array';
    continue when (v_d -> 'abgebrochen') is not null and jsonb_typeof(v_d -> 'abgebrochen') <> 'null';
    v_modell := coalesce(nullif(v_d #>> '{kontext,folge,modell,id}', ''), split_part(v_d ->> 'id', ':', 2));
    continue when v_modell !~ '^[a-z0-9_]{2,40}$';
    select a.katalog_id into v_kat from public.zwilling_anker a where a.art = 'modell' and a.element = v_modell;
    for v_s in select s.value from jsonb_array_elements(v_d #> '{kontext,folge,schritte}') s(value) loop
      continue when jsonb_typeof(v_s) is distinct from 'object' or (v_s ->> 'nr') !~ '^[1-8]$';
      v_nr := (v_s ->> 'nr')::int;
      v_t := v_tmap -> ('kette:' || (v_d ->> 'id') || ':folge_' || v_nr);
      continue when v_t is null or coalesce(v_t ->> 'status', '') in ('erledigt', 'geprueft', 'storniert', 'verworfen');
      v_id := lower('netz:' || (v_d ->> 'id') || '#' || v_nr);
      continue when v_id !~ '^[a-z0-9_:.#|-]{3,200}$';
      insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, katalog_id, objekt_art, objekt_ref, titel, daten, frist, schwere)
      values (v_id, 'netz', v_modell, 'kette_schritt_wartet', v_kat, 'ablauf', left(v_d ->> 'id', 200),
              left(coalesce(nullif(v_s ->> 'titel', ''), v_modell), 300),
              jsonb_build_object('name', left(coalesce(nullif(v_d #>> '{kontext,folge,modell,name}', ''), v_modell), 120), 'nr', v_nr::text,
                                 'anzahl', jsonb_array_length(v_d #> '{kontext,folge,schritte}')),
              case when coalesce(v_t ->> 'deadline', '') ~ '^\d{4}-\d{2}-\d{2}' then left(v_t ->> 'deadline', 10)::date end, 'info')
      on conflict (id) do update set titel = excluded.titel, frist = excluded.frist, katalog_id = coalesce(excluded.katalog_id, z.katalog_id),
        offen = true, geschlossen_am = null, letzte_am = now();
      ids := ids || v_id;
      n := n + 1;
    end loop;
  end loop;
  -- ③b (étape 2b) les AUTRES chaînes dans la même file : de chaque dossier ouvert, l'étape qui attend (la première non
  --     faite). L'identifiant du dossier est HACHÉ (un dossier « aufnahme » peut porter un nom) ; le titre est la ligne du
  --     catalogue de cette étape (ancre `kette` <code>#<nr>), jamais le contexte du dossier.
  for v_d in select e.value from jsonb_array_elements(v_ketten) e(value) loop
    continue when jsonb_typeof(v_d) is distinct from 'object'
      or coalesce(v_d ->> 'kette', '') not in ('abwesenheit', 'baustellenende', 'neuer_auftrag', 'aufnahme', 'audit_probe', 'erneuerung_nachweis',
                                               'erneuerung_tuev', 'erneuerung_fuehrerschein', 'erneuerung_material', 'ersatz_schichten')
      or coalesce(v_d ->> 'id', '') = '' or jsonb_typeof(v_d -> 'schritte') is distinct from 'array';
    continue when (v_d -> 'abgebrochen') is not null and jsonb_typeof(v_d -> 'abgebrochen') <> 'null';
    v_code := v_d ->> 'kette';
    select s.ord::int, s.value into v_nr, v_s
      from jsonb_array_elements(v_d -> 'schritte') with ordinality s(value, ord)
     where jsonb_typeof(s.value) = 'object' and coalesce(s.value ->> 'stand', 'offen') <> 'erledigt'
     order by s.ord limit 1;
    continue when not found;
    select a.katalog_id, k.eintrag into v_kat, v_eintrag
      from public.zwilling_anker a left join public.zwilling_katalog k on k.id = a.katalog_id
     where a.art = 'kette' and a.element = v_code || '#' || v_nr;
    v_ref := md5(v_d ->> 'id');
    v_id := 'netz:kette:' || v_code || ':' || v_ref || '#' || v_nr;
    insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, katalog_id, objekt_art, objekt_ref, titel, daten, frist, schwere)
    values (v_id, 'netz', v_code, 'kette_schritt_wartet', v_kat, 'ablauf', v_ref,
            left(coalesce(nullif(btrim(v_eintrag), ''), 'Schritt ' || v_nr), 300),
            jsonb_build_object('kette', v_code, 'nr', v_nr::text, 'anzahl', jsonb_array_length(v_d -> 'schritte'),
                               'stand', left(coalesce(v_s ->> 'stand', 'offen'), 20)),
            null, case when v_s ->> 'stand' in ('fehlgeschlagen', 'blockiert') then 'orange' else 'info' end)
    on conflict (id) do update set titel = excluded.titel, daten = excluded.daten, schwere = excluded.schwere,
      katalog_id = coalesce(excluded.katalog_id, z.katalog_id), offen = true, geschlossen_am = null, letzte_am = now();
    ids := ids || v_id;
    n := n + 1;
  end loop;
  update public.zwilling_fakten set offen = false, geschlossen_am = now() where quelle = 'netz' and offen and not (id = any (ids));
  return n;
end;
$$;
revoke all on function public.zwilling_netz_spiegeln() from public, anon, authenticated;
grant execute on function public.zwilling_netz_spiegeln() to service_role;

-- ③c (étape 2b) les événements du ch. 13 que le serveur VOIT déjà : on les miroite, sans attendre un geste du client.
--     Idempotent ; un événement miroité se referme quand son objet est fini ; un événement fermé À LA MAIN (traité) ne se
--     rouvre pas tant que son objet reste le même. Santé : aucun nom, aucun diagnostic, aucune partie du corps, aucun lieu.
create or replace function public.zwilling_ereignisse_spiegeln()
returns int language plpgsql volatile security definer set search_path = '' as $$
declare
  v_ketten jsonb;
  v_d jsonb;
  v_k text;
  v_e jsonb := '[]'::jsonb;
  ids text[];
  n int := 0;
begin
  -- a) les chaînes ouvertes : neuer_auftrag, baustellenende, aufnahme ; les renouvellements = nachweis_ablauf
  begin
    v_ketten := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
  exception when others then v_ketten := '[]'::jsonb;
  end;
  if jsonb_typeof(v_ketten) = 'array' then
    for v_d in select e.value from jsonb_array_elements(v_ketten) e(value) loop
      continue when jsonb_typeof(v_d) is distinct from 'object' or coalesce(v_d ->> 'id', '') = '' or jsonb_typeof(v_d -> 'schritte') is distinct from 'array';
      continue when (v_d -> 'abgebrochen') is not null and jsonb_typeof(v_d -> 'abgebrochen') <> 'null';
      v_k := v_d ->> 'kette';
      continue when coalesce(v_k, '') not in ('neuer_auftrag', 'baustellenende', 'aufnahme', 'erneuerung_nachweis', 'erneuerung_tuev', 'erneuerung_fuehrerschein');
      continue when not exists (select 1 from jsonb_array_elements(v_d -> 'schritte') s(value)
                                 where jsonb_typeof(s.value) = 'object' and coalesce(s.value ->> 'stand', 'offen') <> 'erledigt');
      v_e := v_e || jsonb_build_object(
        'art', case v_k when 'neuer_auftrag' then 'neuer_auftrag' when 'baustellenende' then 'baustellenende' when 'aufnahme' then 'aufnahme'
                        else 'nachweis_ablauf' end,
        'oa', case v_k when 'neuer_auftrag' then 'projekt' when 'baustellenende' then 'baustelle' when 'aufnahme' then 'person'
                       when 'erneuerung_tuev' then 'fahrzeug' else 'dokument' end,
        'ref', md5(v_d ->> 'id'),
        'titel', case v_k when 'neuer_auftrag' then 'Neuer Auftrag — Baustelle vorbereiten'
                          when 'baustellenende' then 'Baustellenende — Abschluss vorbereiten'
                          when 'aufnahme' then 'Aufnahme — Einstieg vorbereiten'
                          when 'erneuerung_tuev' then 'TÜV läuft ab — Erneuerung vorbereiten'
                          when 'erneuerung_fuehrerschein' then 'Führerscheinkontrolle fällig'
                          else 'Nachweis läuft ab — Erneuerung vorbereiten' end,
        'frist', null);
    end loop;
  end if;
  -- b) Krankmeldung : une demande « krank » encore ouverte (seulement la période ; protégée : ses seuls profils la voient)
  --    Z1 (13.12, décision prudente) : NON recopié — l'existence d'un arrêt maladie est une donnée de santé ; la propriétaire a
  --    refusé rechte:gesundheit_lesen_katalog_1122. Reste réservé à son écran d'origine tant qu'elle n'a pas décidé autrement.
  if false and to_regclass('public.antraege_kv_eintraege') is not null then
    select v_e || coalesce(jsonb_agg(jsonb_build_object(
             'art', 'krankmeldung', 'oa', 'person', 'ref', md5(a.quelle || '|' || a.teil || '|' || a.eintrag_id),
             'titel', 'Ausfall gemeldet' || case when coalesce(a.daten ->> 'von', '') ~ '^\d{4}-\d{2}-\d{2}' then
                        ' · ' || to_char(left(a.daten ->> 'von', 10)::date, 'DD.MM.')
                        || case when coalesce(a.daten ->> 'bis', '') ~ '^\d{4}-\d{2}-\d{2}' and left(a.daten ->> 'bis', 10) <> left(a.daten ->> 'von', 10)
                                then '–' || to_char(left(a.daten ->> 'bis', 10)::date, 'DD.MM.') else '' end else '' end,
             'frist', case when coalesce(a.daten ->> 'von', '') ~ '^\d{4}-\d{2}-\d{2}' then left(a.daten ->> 'von', 10) end)), '[]'::jsonb)
      into v_e
      from public.antraege_kv_eintraege a
     where a.typ = 'krank' and coalesce(a.status, 'offen') in ('offen', 'eingereicht');
  end if;
  -- c) Arbeitsunfall : gemeldet, ni traité ni archivé (seulement la date)
  --    Z1 (13.12, décision prudente) : NON recopié — la table des accidents n'est lue que par son déclarant ; idem santé.
  if false and to_regclass('public.arbeitsunfaelle') is not null then
    select v_e || coalesce(jsonb_agg(jsonb_build_object(
             'art', 'arbeitsunfall', 'oa', 'person', 'ref', md5(u.id::text),
             'titel', 'Arbeitsunfall gemeldet · ' || to_char(u.unfall_am at time zone 'Europe/Berlin', 'DD.MM.YYYY'),
             'frist', null)), '[]'::jsonb)
      into v_e
      from public.arbeitsunfaelle u
     where u.archiviert_am is null and (to_jsonb(u) ->> 'bearbeitet_am') is null;
  end if;
  with q as (
    select distinct on (x.id) x.* from (
      select lower('ereignis:' || (e ->> 'art') || ':' || (e ->> 'oa') || ':' || (e ->> 'ref')) id, e ->> 'art' art, e ->> 'oa' oa,
             e ->> 'ref' ref, left(e ->> 'titel', 300) titel, nullif(e ->> 'frist', '')::date frist
        from jsonb_array_elements(v_e) e) x
     order by x.id
  ), ein as (
    insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, daten, frist, schwere, inhaber, geschuetzt)
    select q.id, 'ereignis', q.art, q.art, q.oa, q.ref, q.titel, jsonb_build_object('spiegel', '1'), q.frist,
           case when q.art in ('arbeitsunfall', 'krankmeldung') then 'rot' else 'orange' end,
           public.zwilling_ereignis_profile(q.art), public.zwilling_geschuetzt(q.art)
      from q
    on conflict (id) do update
      set titel = excluded.titel, frist = excluded.frist, letzte_am = now(),
          daten = (z.daten - 'zu') || jsonb_build_object('spiegel', '1'),
          offen = (z.offen or coalesce(z.daten ->> 'zu', '') = 'spiegel'),
          geschlossen_am = case when z.offen or coalesce(z.daten ->> 'zu', '') = 'spiegel' then null else z.geschlossen_am end
    returning z.id)
  select coalesce(array_agg(ein.id), '{}'::text[]), count(*) into ids, n from ein;
  update public.zwilling_fakten set offen = false, geschlossen_am = now(), daten = daten || jsonb_build_object('zu', 'spiegel')
   where quelle = 'ereignis' and daten ->> 'spiegel' = '1' and offen and not (id = any (ids));
  return n;
end;
$$;
revoke all on function public.zwilling_ereignisse_spiegeln() from public, anon, authenticated;
grant execute on function public.zwilling_ereignisse_spiegeln() to service_role;

-- ④ la file du poste ----------------------------------------------------------------------------------------------------
create or replace function public.zwilling_fakten_lesen()
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_tag date;
  meine text[];
  vertr text[];
  v_netz int;
  v_out jsonb;
begin
  ich := public.zwilling_zustand_garde();
  v_tag := (now() at time zone 'Europe/Berlin')::date;
  meine := public.zwilling_konto_profile(ich);
  vertr := coalesce((select array_agg(e ->> 'profil') from jsonb_array_elements(public.zwilling_vertreten_von(ich, v_tag)) e), '{}'::text[]);
  v_netz := public.zwilling_netz_spiegeln();
  perform public.zwilling_ereignisse_spiegeln();
  with sicht as (
    select z.*, (select k.profile from public.zwilling_katalog k where k.id = z.katalog_id) kp
      from public.zwilling_fakten z
     where z.offen and (z.quelle in ('netz', 'ereignis') or z.letzte_am > now() - interval '24 hours')
  ), meins as (
    select s.* from sicht s
     where (s.inhaber && meine)
        or (not s.geschuetzt and s.inhaber && vertr)
        or (not s.geschuetzt and s.kp is not null and public.zwilling_zeile_profile(s.kp) && (meine || vertr))
  ), neu as (
    insert into public.zwilling_fakt_klingel (fakt_id, profil_id) select m.id, ich from meins m
    on conflict do nothing returning fakt_id
  )
  select coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'quelle', m.quelle, 'herkunft', m.herkunft, 'regel', m.regel, 'katalog_id', m.katalog_id,
           'objekt_art', m.objekt_art, 'objekt_ref', m.objekt_ref, 'titel', m.titel, 'daten', m.daten, 'frist', m.frist, 'schwere', m.schwere,
           'erste_am', m.erste_am, 'neu', m.id in (select fakt_id from neu)) order by m.frist nulls last, m.erste_am), '[]'::jsonb)
    into v_out from meins m;
  return jsonb_build_object('fakten', v_out, 'ich', to_jsonb(meine), 'vertreten', to_jsonb(vertr), 'netz_gelesen', v_netz >= 0, 'gelesen_am', now());
end;
$$;
revoke all on function public.zwilling_fakten_lesen() from public, anon;
grant execute on function public.zwilling_fakten_lesen() to authenticated, service_role;
