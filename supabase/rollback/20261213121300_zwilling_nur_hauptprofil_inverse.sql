-- =============================================================================
-- INVERSE de 20261213121300_zwilling_nur_hauptprofil (Z1 HOTFIX 2, 13.12.2026). N'efface rien.
-- Le vrai retour est la clé (fix:nur_hauptprofil_1213 ≠ « an » : chaque fonction rend ce qu'elle rendait hier).
-- Cet inverse remet en plus, À L'OCTET, les corps d'hier des sept fonctions re-posées (copiés de 20261213030000,
-- 20261213050000, 20261213080000, 20261213100000) et ferme les deux portes neuves. Les tables zwilling_profil_traeger et
-- zwilling_profil_traeger_verlauf et leurs lignes restent (plus rien ne les lit).
-- =============================================================================

create or replace function public.zwilling_profil_abwesend(p_profil text, p_tag date)
returns boolean language sql stable security definer set search_path = '' as $$
  select cardinality(public.zwilling_profil_konten(p_profil)) > 0
     and not exists (select 1 from unnest(public.zwilling_profil_konten(p_profil)) k(id)
                      where not public.zwilling_konto_abwesend(k.id, p_tag));
$$;

create or replace function public.zwilling_vertreten_von(p_uid uuid, p_tag date)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('profil', v.profil, 'durch', v.vertretung) order by v.profil), '[]'::jsonb)
    from public.zwilling_vertretung v
   where v.vertretung is not null
     and v.vertretung = any (public.zwilling_konto_profile(p_uid))
     and not (v.profil = any (public.zwilling_konto_profile(p_uid)))
     and public.zwilling_profil_abwesend(v.profil, p_tag);
$$;

create or replace function public.zwilling_e6_profil_da(p_profil text, p_tag date)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from unnest(public.zwilling_profil_konten(p_profil)) k(id) where not public.zwilling_konto_abwesend(k.id, p_tag));
$$;

create or replace function public.zwilling_verteilung(p_katalog_id text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_tag date;
  v_z public.zwilling_katalog%rowtype;
  v_out jsonb := '[]'::jsonb;
  v_p text;
  v_v text;
  v_abw boolean;
begin
  perform public.zwilling_buero_garde();
  v_tag := (now() at time zone 'Europe/Berlin')::date;
  select * into v_z from public.zwilling_katalog where id = p_katalog_id;
  if not found then raise exception 'Unbekannte Katalogzeile' using errcode = '22023'; end if;
  foreach v_p in array public.zwilling_zeile_profile(v_z.profile) loop
    if v_p in ('mitarbeiter', 'sakra') then
      v_out := v_out || jsonb_build_array(jsonb_build_object('profil', v_p, 'konten', '[]'::jsonb, 'betroffene_person', true));
      continue;
    end if;
    v_abw := public.zwilling_profil_abwesend(v_p, v_tag);
    select z.vertretung into v_v from public.zwilling_vertretung z where z.profil = v_p;
    v_out := v_out || jsonb_build_array(jsonb_build_object(
      'profil', v_p,
      'konten', to_jsonb(public.zwilling_profil_konten(v_p)),
      'abwesend', v_abw,
      'vertretung', case when v_abw and v_v is not null then jsonb_build_object('profil', v_v, 'konten', to_jsonb(public.zwilling_profil_konten(v_v))) end,
      'ohne_vertretung', v_abw and v_v is null));
    v_v := null;
  end loop;
  return jsonb_build_object('id', v_z.id, 'art', v_z.art, 'tag', v_tag, 'empfang', v_out);
end;
$$;
revoke all on function public.zwilling_verteilung(text) from public, anon;
grant execute on function public.zwilling_verteilung(text) to authenticated, service_role;

create or replace function public.zwilling_meine_ablaeufe()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
  v_tag date;
  v_meine text[];
  v_vertr jsonb;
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
  v_kat text[];
  v_treffer text;
  v_out jsonb := '[]'::jsonb;
begin
  ich := public.zwilling_buero_garde();
  v_tag := (now() at time zone 'Europe/Berlin')::date;
  v_vertr := public.zwilling_vertreten_von(ich, v_tag);
  v_meine := public.zwilling_konto_profile(ich)
          || coalesce((select array_agg(e ->> 'profil') from jsonb_array_elements(v_vertr) e), '{}'::text[]);
  begin
    v_ketten := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
  exception when others then v_ketten := null;
  end;
  if jsonb_typeof(v_ketten) is distinct from 'array' then return jsonb_build_object('gelesen', false, 'schritte', '[]'::jsonb); end if;
  select a.value into v_roh from public.app_state a where a.key = 'state:koordination';
  begin
    v_todos := case when coalesce(v_roh, '') = '' then '[]'::jsonb else (v_roh::jsonb) -> 'todos' end;
  exception when others then v_todos := null;
  end;
  if jsonb_typeof(v_todos) is distinct from 'array' then return jsonb_build_object('gelesen', false, 'schritte', '[]'::jsonb); end if;
  select coalesce(jsonb_object_agg(t.value ->> 'id', t.value), '{}'::jsonb) into v_tmap
    from (select distinct on (e.value ->> 'id') e.value from jsonb_array_elements(v_todos) e(value)
           where jsonb_typeof(e.value) = 'object' and coalesce(e.value ->> 'id', '') like 'kette:funktion\_folge:%'
           order by e.value ->> 'id') t;
  for v_d in select e.value from jsonb_array_elements(v_ketten) e(value) loop
    continue when jsonb_typeof(v_d) is distinct from 'object' or v_d ->> 'kette' is distinct from 'funktion_folge'
      or coalesce(v_d ->> 'id', '') !~ '^funktion_folge:[a-z0-9_]{2,40}:' or jsonb_typeof(v_d #> '{kontext,folge,schritte}') is distinct from 'array';
    continue when (v_d -> 'abgebrochen') is not null and jsonb_typeof(v_d -> 'abgebrochen') <> 'null';
    v_id := v_d ->> 'id';
    v_modell := coalesce(nullif(v_d #>> '{kontext,folge,modell,id}', ''), split_part(v_id, ':', 2));
    select public.zwilling_zeile_profile(k.profile) into v_kat
      from public.zwilling_anker a join public.zwilling_katalog k on k.id = a.katalog_id
     where a.art = 'modell' and a.element = v_modell;
    continue when v_kat is null;
    select x into v_treffer from unnest(v_kat) x where x = any (v_meine) limit 1;
    continue when v_treffer is null;
    for v_s in select s.value from jsonb_array_elements(v_d #> '{kontext,folge,schritte}') s(value) loop
      continue when jsonb_typeof(v_s) is distinct from 'object' or jsonb_typeof(v_s -> 'nr') is distinct from 'number'
        or (v_s ->> 'nr') !~ '^[1-8]$';
      v_nr := (v_s ->> 'nr')::int;
      v_t := v_tmap -> ('kette:' || v_id || ':folge_' || v_nr);
      continue when v_t is null or coalesce(v_t ->> 'status', '') in ('erledigt', 'geprueft', 'storniert', 'verworfen');
      v_out := v_out || jsonb_build_array(jsonb_build_object(
        'kette_id', v_id, 'aufgabe_id', v_t ->> 'id', 'ablauf_id', v_modell,
        'name', coalesce(nullif(v_d #>> '{kontext,folge,modell,name}', ''), (select a.name from public.tagesbericht_ablaeufe a where a.id = v_modell), v_modell),
        'nr', v_nr, 'anzahl', jsonb_array_length(v_d #> '{kontext,folge,schritte}'), 'titel', coalesce(v_s ->> 'titel', ''),
        'funktion', (select f.name from public.tagesbericht_funktionen f where f.id = v_s ->> 'funktion_id'),
        'frist', case when coalesce(v_t ->> 'deadline', '') ~ '^\d{4}-\d{2}-\d{2}' then left(v_t ->> 'deadline', 10) end,
        'via', 'katalog', 'profil', v_treffer,
        'vertretung', exists (select 1 from jsonb_array_elements(v_vertr) e where e ->> 'profil' = v_treffer)));
    end loop;
    v_treffer := null;
  end loop;
  return jsonb_build_object('gelesen', true, 'schritte', v_out, 'vertreten', v_vertr);
end;
$$;
revoke all on function public.zwilling_meine_ablaeufe() from public, anon;
grant execute on function public.zwilling_meine_ablaeufe() to authenticated, service_role;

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

create or replace function public.zwilling_darf_schliessen(p_kette_id text, p_nr int)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
  v_tag date;
  v_ketten jsonb;
  v_d jsonb;
  v_modell text;
  v_kl text;
  v_meine text[];
  v_vertr jsonb;
  v_kat text[];
  v_treffer text;
begin
  ich := public.zwilling_buero_garde();   -- bureau actif, et la clé du catalogue (étape 1) allumée
  if coalesce((select value ->> 'zwilling:schliessen_katalog_1213' from public.app_config where key = 'read_from'), '') <> 'an' then
    raise exception 'Schließen nach Katalog ist ausgeschaltet' using errcode = '55000';
  end if;
  if coalesce(p_kette_id, '') !~ '^funktion_folge:[a-z0-9_]{2,40}:' or p_nr is null or p_nr < 1 or p_nr > 8 then
    raise exception 'Unbekannter Schritt' using errcode = '22023';
  end if;
  v_tag := (now() at time zone 'Europe/Berlin')::date;
  begin
    v_ketten := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
  exception when others then v_ketten := null;
  end;
  if jsonb_typeof(v_ketten) is distinct from 'array' then return jsonb_build_object('darf', false, 'grund', 'nicht_gelesen'); end if;
  select e.value into v_d from jsonb_array_elements(v_ketten) e(value)
   where jsonb_typeof(e.value) = 'object' and e.value ->> 'id' = p_kette_id limit 1;
  if v_d is null then return jsonb_build_object('darf', false, 'grund', 'unbekannt'); end if;
  if (v_d -> 'abgebrochen') is not null and jsonb_typeof(v_d -> 'abgebrochen') <> 'null' then
    return jsonb_build_object('darf', false, 'grund', 'abgebrochen');
  end if;
  v_modell := coalesce(nullif(v_d #>> '{kontext,folge,modell,id}', ''), split_part(p_kette_id, ':', 2));
  -- paie et geld : jamais par le catalogue (la classe la plus stricte connue du Netz)
  if to_regprocedure('public.netz_schutz_klasse_von(text,integer,text)') is not null then
    execute 'select public.netz_schutz_klasse_von($1, $2, null)' into v_kl using v_modell, p_nr;
    if v_kl in ('paie', 'geld') then return jsonb_build_object('darf', false, 'grund', 'geschuetzt', 'klasse', v_kl); end if;
  end if;
  select public.zwilling_zeile_profile(k.profile) into v_kat
    from public.zwilling_anker a join public.zwilling_katalog k on k.id = a.katalog_id
   where a.art = 'modell' and a.element = v_modell;
  if v_kat is null then return jsonb_build_object('darf', false, 'grund', 'ohne_zeile'); end if;
  v_vertr := public.zwilling_vertreten_von(ich, v_tag);
  v_meine := public.zwilling_konto_profile(ich);
  select x into v_treffer from unnest(v_kat) x where x = any (v_meine) limit 1;
  if v_treffer is not null then return jsonb_build_object('darf', true, 'via', 'katalog', 'profil', v_treffer); end if;
  select x into v_treffer from unnest(v_kat) x
   where exists (select 1 from jsonb_array_elements(v_vertr) e where e ->> 'profil' = x) limit 1;
  if v_treffer is not null then return jsonb_build_object('darf', true, 'via', 'vertretung', 'profil', v_treffer); end if;
  return jsonb_build_object('darf', false, 'grund', 'nicht_im_katalog');
end;
$$;
revoke all on function public.zwilling_darf_schliessen(text, int) from public, anon;
grant execute on function public.zwilling_darf_schliessen(text, int) to authenticated, service_role;

revoke execute on function public.zwilling_traeger_lesen() from authenticated;
revoke execute on function public.zwilling_profil_traeger_setzen(text, uuid[]) from authenticated;
