-- INVERSE de 20261214120300_autopilot_mein_zwilling.sql — zwilling_mein_zwilling_profil_lesen de 20261213731000 à l'octet.
-- autopilot_mz_ergaenzen reste (inerte : plus aucun corps ne l'appelle). Aucune ligne effacée.
create or replace function public.zwilling_mein_zwilling_profil_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
  v_tag date;
  meine text[];
  vertr text[];
  v_basis jsonb;
  v_ketten jsonb;
  v_todos jsonb;
  v_roh text;
  v_tmap jsonb := '{}'::jsonb;
  v_ok boolean := true;
  f record;
  v_kette text;
  v_nr int;
  v_d jsonb;
  v_s jsonb;
  v_t jsonb;
  v_next jsonb;
  v_modell text;
  v_kl text;
  v_prof text;
  v_ids text[] := '{}';
  v_schritte jsonb := '[]'::jsonb;
  v_auftraege jsonb := '[]'::jsonb;
  v_aids text[] := '{}';
  v_als text;
  v_ich_vertrete jsonb := '[]'::jsonb;
  v_mich_vertreten jsonb := '[]'::jsonb;
  z jsonb;
begin
  -- les gardes d'hier d'abord (module Tagesbericht : 42501 ; clé mein_zwilling : 55000), puis la file, puis la clé
  v_basis := public.tagesbericht_mein_zwilling_lesen();
  ich := public.zwilling_zustand_garde();
  if not public.zwilling_q2_mz_an() then
    raise exception 'Mein Zwilling aus der Schlange ist ausgeschaltet' using errcode = '55000';
  end if;
  v_tag := public.tagesbericht_heute();
  meine := public.zwilling_verteil_profile(ich);
  vertr := coalesce((select array_agg(e ->> 'profil') from jsonb_array_elements(public.zwilling_vertreten_von(ich, v_tag)) e), '{}'::text[]);
  -- INV (13.12, décision Z1) : la lecture est PURE (stable). Le miroir de la file (zwilling_netz_spiegeln,
  -- zwilling_mz_auftraege_spiegeln) n'est pas idempotent (letzte_am = now() à chaque passage, faits rouverts/fermés) :
  -- il vit dans zwilling_mein_zwilling_spiegeln(), même garde, que le client appelle juste avant cette lecture.

  -- l'état des chaînes et des tâches (comme hier)
  begin
    v_ketten := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
  exception when others then v_ketten := null;
  end;
  if jsonb_typeof(v_ketten) is distinct from 'array' then v_ketten := '[]'::jsonb; v_ok := false; end if;
  select a.value into v_roh from public.app_state a where a.key = 'state:koordination';
  begin
    v_todos := case when coalesce(v_roh, '') = '' then '[]'::jsonb else (v_roh::jsonb) -> 'todos' end;
  exception when others then v_todos := null;
  end;
  if jsonb_typeof(v_todos) is distinct from 'array' then v_todos := '[]'::jsonb; v_ok := false; end if;
  select coalesce(jsonb_object_agg(t.value ->> 'id', t.value), '{}'::jsonb) into v_tmap
    from (select distinct on (e.value ->> 'id') e.value from jsonb_array_elements(v_todos) e(value)
           where jsonb_typeof(e.value) = 'object' and coalesce(e.value ->> 'id', '') like 'kette:%'
           order by e.value ->> 'id') t;

  -- les faits que la file me sert (le filtre de zwilling_fakten_lesen, 121300), Schritte et Aufträge seulement
  for f in
    with sicht as (
      select x.*, (select k.profile from public.zwilling_katalog k where k.id = x.katalog_id) kp
        from public.zwilling_fakten x
       where x.offen and ((x.quelle = 'netz' and x.regel = 'kette_schritt_wartet')
                          or (x.quelle = 'ereignis' and x.herkunft = 'tagesbericht_auftrag' and x.regel = 'auftrag_offen'))
    )
    select s.*,
           (select p from unnest(s.inhaber || coalesce(public.zwilling_zeile_profile(s.kp), '{}'::text[])) p
             where p = any (meine) limit 1) als_mein,
           (select p from unnest(s.inhaber || coalesce(public.zwilling_zeile_profile(s.kp), '{}'::text[])) p
             where p = any (vertr) limit 1) als_vertr
      from sicht s
     where (s.inhaber && meine)
        or (not s.geschuetzt and s.inhaber && vertr)
        or (not s.geschuetzt and s.kp is not null and public.zwilling_zeile_profile(s.kp) && (meine || vertr))
     order by s.frist nulls last, s.erste_am, s.id
  loop
    v_prof := coalesce(f.als_mein, f.als_vertr);
    if f.quelle = 'netz' then
      continue when lower(f.id) !~ '^netz:funktion_folge:.+#[1-8]$';
      v_kette := substring(lower(f.id) from '^netz:(funktion_folge:.+)#[1-8]$');
      v_nr := substring(f.id from '#([1-8])$')::int;
      select e.value into v_d from jsonb_array_elements(v_ketten) e(value)
       where jsonb_typeof(e.value) = 'object' and lower(e.value ->> 'id') = v_kette limit 1;
      continue when v_d is null or jsonb_typeof(v_d #> '{kontext,folge,schritte}') is distinct from 'array'
        or ((v_d -> 'abgebrochen') is not null and jsonb_typeof(v_d -> 'abgebrochen') <> 'null');
      v_modell := coalesce(nullif(v_d #>> '{kontext,folge,modell,id}', ''), split_part(v_d ->> 'id', ':', 2));
      select s.value into v_s from jsonb_array_elements(v_d #> '{kontext,folge,schritte}') s(value)
       where jsonb_typeof(s.value) = 'object' and jsonb_typeof(s.value -> 'nr') = 'number' and (s.value ->> 'nr') = v_nr::text limit 1;
      continue when v_s is null;
      v_t := v_tmap -> ('kette:' || (v_d ->> 'id') || ':folge_' || v_nr);
      continue when v_t is null or coalesce(v_t ->> 'status', '') in ('erledigt', 'geprueft', 'storniert', 'verworfen');
      v_kl := coalesce(public.netz_schutz_klasse_von(v_modell, v_nr, null), 'neu');
      continue when v_kl in ('paie', 'geld')
        or exists (select 1 from public.netz_schutz_klassen k where k.kategorie in ('paie', 'geld')
                     and ((k.art = 'ablauf' and k.element = v_modell) or (k.art = 'schritt' and k.element = v_modell || '#' || v_nr)));
      continue when (v_t ->> 'id') = any (v_ids);
      select n.value into v_next from jsonb_array_elements(v_d #> '{kontext,folge,schritte}') n(value)
       where jsonb_typeof(n.value -> 'nr') = 'number' and (n.value ->> 'nr') = (v_nr + 1)::text limit 1;
      v_ids := v_ids || (v_t ->> 'id');
      v_schritte := v_schritte || jsonb_build_array(jsonb_build_object(
        'kette_id', v_d ->> 'id', 'aufgabe_id', v_t ->> 'id', 'ablauf_id', v_modell,
        'name', coalesce(nullif(v_d #>> '{kontext,folge,modell,name}', ''),
                         (select a.name from public.tagesbericht_ablaeufe a where a.id = v_modell), v_modell),
        'nr', v_nr, 'anzahl', jsonb_array_length(v_d #> '{kontext,folge,schritte}'), 'titel', coalesce(v_s ->> 'titel', ''),
        'funktion_id', v_s ->> 'funktion_id',
        'funktion', (select tf.name from public.tagesbericht_funktionen tf where tf.id = v_s ->> 'funktion_id'),
        'frist', case when coalesce(v_t ->> 'deadline', '') ~ '^\d{4}-\d{2}-\d{2}' then left(v_t ->> 'deadline', 10) end,
        'naechster', case when v_next is null then null else jsonb_build_object(
                       'nr', v_nr + 1, 'funktion_id', v_next ->> 'funktion_id',
                       'name', (select tf.name from public.tagesbericht_funktionen tf where tf.id = v_next ->> 'funktion_id')) end,
        'profil', v_prof, 'vertretung', f.als_mein is null, 'aus_schlange', true));
      v_next := null; v_d := null; v_s := null;
    else
      select a.id into v_kette from public.tagesbericht_auftraege a where left(md5(a.id), 16) = f.objekt_ref limit 1;
      continue when v_kette is null or v_kette = any (v_aids);
      select x.als into v_als from public.tagesbericht_auftrag_sicht(ich, v_tag) x where x.auftrag_id = v_kette;
      v_aids := v_aids || v_kette;
      v_auftraege := v_auftraege || jsonb_build_array(
        public.tagesbericht_auftrag_json(v_kette, coalesce(v_als, case when f.als_mein is null then 'vertretung' else 'haupt' end), ich)
        || jsonb_build_object('titel', coalesce((select e.value ->> 'titel' from jsonb_array_elements(v_todos) e(value)
                                                  where jsonb_typeof(e.value) = 'object' and e.value ->> 'id' = v_kette limit 1), ''),
                              'profil', v_prof, 'aus_schlange', true, 'nur_traeger', v_als is null));
      v_als := null; v_kette := null;
    end if;
  end loop;
  if public.netz_frist_mindest_an() and jsonb_array_length(v_schritte) > 0 then
    v_schritte := public.tagesbericht_mein_zwilling_fristen(v_schritte);
  end if;

  -- aucun geste retiré : ce que la RPC d'hier me donne par ma Funktion et que la file ne me sert pas, après, marqué
  for z in select e.value from jsonb_array_elements(coalesce(v_basis -> 'schritte', '[]'::jsonb)) e(value) loop
    continue when (z ->> 'aufgabe_id') = any (v_ids);
    v_schritte := v_schritte || jsonb_build_array(z || jsonb_build_object('ueber_funktion', true));
  end loop;
  for z in select e.value from jsonb_array_elements(coalesce(v_basis -> 'auftraege', '[]'::jsonb)) e(value) loop
    continue when (z ->> 'id') = any (v_aids);
    v_auftraege := v_auftraege || jsonb_build_array(z || jsonb_build_object('ueber_funktion', true));
  end loop;

  -- la Vertretung de la file : des profils, jamais une personne
  select coalesce(jsonb_agg(jsonb_build_object('profil', e ->> 'profil', 'durch', e ->> 'durch', 'datum', v_tag)
                            order by e ->> 'profil'), '[]'::jsonb)
    into v_ich_vertrete from jsonb_array_elements(public.zwilling_vertreten_von(ich, v_tag)) e;
  select coalesce(jsonb_agg(jsonb_build_object('profil', v.profil, 'durch', v.vertretung,
                                               'heute', public.zwilling_profil_abwesend(v.profil, v_tag))
                            order by v.profil), '[]'::jsonb)
    into v_mich_vertreten from public.zwilling_vertretung v
   where v.profil = any (meine) and v.vertretung is not null;

  return v_basis || jsonb_build_object(
    'schritte', v_schritte,
    'schritte_gelesen', coalesce((v_basis ->> 'schritte_gelesen')::boolean, true) and v_ok,
    'auftraege', v_auftraege,
    'vertretung', jsonb_build_object('ich_vertrete', v_ich_vertrete, 'mich_vertreten', v_mich_vertreten, 'art', 'profil'),
    'schlange', jsonb_build_object('ich', to_jsonb(meine), 'vertreten', to_jsonb(vertr), 'gelesen_am', now()));
end;
$$;
revoke all on function public.zwilling_mein_zwilling_profil_lesen() from public, anon;
grant execute on function public.zwilling_mein_zwilling_profil_lesen() to authenticated, service_role;
