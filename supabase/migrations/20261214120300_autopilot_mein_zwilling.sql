-- =============================================================================
-- 20261214120300 · Z1 AUTO-1214 (14.12.2026) — MEIN DIGITALER ZWILLING : LES DEUX MANQUES (signalés par Z1).
-- =============================================================================
-- Sous la clé maîtresse zwilling:autopilot_1214 (20261214120000, autopilot_an('netz')) ; AUS = la réponse d'hier à l'octet.
-- Lecture servie par profil : zwilling_mein_zwilling_profil_lesen (20261213731000, clé zwilling:q2_konzept_1213 + la file).
-- CONSTAT : ① « Meine Signale » restait découpé PAR FONCTION (celles de tagesbericht_mein_zwilling_lesen) : un profil qui
--   reçoit les étapes d'une Funktion par la file ne voyait pas ses signaux ; ② une étape paie/geld servie à mon profil
--   était tue (continue when v_kl in ('paie','geld')) : la personne ne savait pas qu'une étape humaine l'attend.
-- CE QUE POSE CETTE MIGRATION (additive ; aucune table, aucune colonne, aucune RLS, aucun droit nouveau ; aucun DELETE) :
--  ① public.autopilot_mz_ergaenzen(jsonb, text[], text[], jsonb, jsonb) — AUS : rend la réponse telle quelle. AN :
--     · signale : celles d'hier, plus les signaux actifs dont la Funktion a pour profil (zwilling_hp_schritt_profil :
--       l'Abteilung de la Funktion) un de MES profils ou un profil que je couvre ; mêmes exclusions qu'hier (vorrat_ist_lohn,
--       classe paie/geld) ; chacun marqué profil + aus_schlange. Des profils, jamais une des Funktionen comme destinataire.
--     · schritte_nur_titel : les étapes paie/geld que la file sert à mes profils (même filtre que la lecture), en TITRE
--       SEUL : nom de l'Ablauf, n° de l'étape, titre de l'étape, classe. Ni aufgabe_id, ni Frist, ni Funktion, ni geste,
--       ni donnée de paie (aucune table de paie lue) : l'étape reste humaine, traitée dans son écran.
--     Les clés d'hier (schritte, auftraege, …) ne bougent pas : les écrans qui ne lisent pas schritte_nur_titel sont
--     inchangés.
--  ② public.zwilling_mein_zwilling_profil_lesen() — le corps de 20261213731000 à l'octet, sauf le retour, passé à ①.
-- Garde : SECURITY DEFINER, search_path '' ; ① sans droit pour authenticated (appelée seulement par ②, gardée).
-- INVERSE : supabase/rollback/20261214120300_autopilot_mein_zwilling_inverse.sql (le corps de 731000 ; ① reste, inerte).
-- =============================================================================

-- ① le complément de l'autopilote ------------------------------------------------------------------------------------
create or replace function public.autopilot_mz_ergaenzen(p jsonb, p_meine text[], p_vertr text[], p_ketten jsonb, p_tmap jsonb)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_alle text[] := coalesce(p_meine, '{}'::text[]) || coalesce(p_vertr, '{}'::text[]);
  v_typen text[];
  v_signale jsonb;
  v_titel jsonb := '[]'::jsonb;
  v_gesehen text[] := '{}';
  f record;
  v_kette text;
  v_nr int;
  v_d jsonb;
  v_s jsonb;
  v_t jsonb;
  v_modell text;
  v_kl text;
begin
  if p is null or jsonb_typeof(p) <> 'object' or not public.autopilot_an('netz') then return p; end if;

  -- ① les signaux par profil (en plus de ceux d'hier, par Funktion)
  v_signale := case when jsonb_typeof(p -> 'signale') = 'array' then p -> 'signale' else '[]'::jsonb end;
  select coalesce(array_agg(e ->> 'typ'), '{}'::text[]) into v_typen from jsonb_array_elements(v_signale) e;
  if cardinality(v_alle) > 0 then
    select v_signale || coalesce(jsonb_agg(jsonb_build_object('typ', x.typ, 'funktion_id', x.funktion_id, 'funktion', x.name,
                                                              'profil', x.profil, 'aus_schlange', true)
                                           order by x.name, x.typ), '[]'::jsonb)
      into v_signale
      from (select g.typ, g.funktion_id, fu.name, public.zwilling_hp_schritt_profil(g.funktion_id, null::jsonb) profil
              from public.tagesbericht_signale g
              join public.tagesbericht_funktionen fu on fu.id = g.funktion_id and fu.archiviert_am is null
             where g.aktiv and not (g.typ = any (v_typen))
               and not public.tagesbericht_vorrat_ist_lohn(g.typ)
               and coalesce(public.netz_schutz_klasse_von(null, null, g.typ), 'neu') not in ('paie', 'geld')
               and not exists (select 1 from public.netz_schutz_klassen k where k.art = 'signal' and k.element = g.typ
                                 and k.kategorie in ('paie', 'geld'))) x
     where x.profil = any (v_alle);
  end if;

  -- ② les étapes paie/geld servies à mes profils : en titre seul
  if cardinality(v_alle) > 0 and jsonb_typeof(p_ketten) = 'array' then
    for f in
      with sicht as (
        select x.*, (select k.profile from public.zwilling_katalog k where k.id = x.katalog_id) kp
          from public.zwilling_fakten x
         where x.offen and x.quelle = 'netz' and x.regel = 'kette_schritt_wartet'
      )
      select s.id from sicht s
       where (s.inhaber && p_meine)
          or (not s.geschuetzt and s.inhaber && p_vertr)
          or (not s.geschuetzt and s.kp is not null and public.zwilling_zeile_profile(s.kp) && v_alle)
       order by s.frist nulls last, s.erste_am, s.id
    loop
      continue when lower(f.id) !~ '^netz:funktion_folge:.+#[1-8]$';
      v_kette := substring(lower(f.id) from '^netz:(funktion_folge:.+)#[1-8]$');
      v_nr := substring(f.id from '#([1-8])$')::int;
      select e.value into v_d from jsonb_array_elements(p_ketten) e(value)
       where jsonb_typeof(e.value) = 'object' and lower(e.value ->> 'id') = v_kette limit 1;
      continue when v_d is null or jsonb_typeof(v_d #> '{kontext,folge,schritte}') is distinct from 'array'
        or ((v_d -> 'abgebrochen') is not null and jsonb_typeof(v_d -> 'abgebrochen') <> 'null');
      v_modell := coalesce(nullif(v_d #>> '{kontext,folge,modell,id}', ''), split_part(v_d ->> 'id', ':', 2));
      select s.value into v_s from jsonb_array_elements(v_d #> '{kontext,folge,schritte}') s(value)
       where jsonb_typeof(s.value) = 'object' and jsonb_typeof(s.value -> 'nr') = 'number' and (s.value ->> 'nr') = v_nr::text limit 1;
      continue when v_s is null;
      v_t := coalesce(p_tmap, '{}'::jsonb) -> ('kette:' || (v_d ->> 'id') || ':folge_' || v_nr);
      continue when v_t is null or coalesce(v_t ->> 'status', '') in ('erledigt', 'geprueft', 'storniert', 'verworfen');
      v_kl := coalesce(public.netz_schutz_klasse_von(v_modell, v_nr, null), 'neu');
      if v_kl not in ('paie', 'geld') then
        select k.kategorie into v_kl from public.netz_schutz_klassen k
         where k.kategorie in ('paie', 'geld')
           and ((k.art = 'ablauf' and k.element = v_modell) or (k.art = 'schritt' and k.element = v_modell || '#' || v_nr))
         order by k.kategorie desc limit 1;
      end if;
      continue when v_kl is null or v_kl not in ('paie', 'geld');
      continue when ((v_d ->> 'id') || '#' || v_nr) = any (v_gesehen);
      v_gesehen := v_gesehen || ((v_d ->> 'id') || '#' || v_nr);
      v_titel := v_titel || jsonb_build_array(jsonb_build_object(
        'schluessel', left(md5((v_d ->> 'id') || '#' || v_nr), 16),
        'name', coalesce(nullif(v_d #>> '{kontext,folge,modell,name}', ''),
                         (select a.name from public.tagesbericht_ablaeufe a where a.id = v_modell), v_modell),
        'nr', v_nr, 'anzahl', jsonb_array_length(v_d #> '{kontext,folge,schritte}'),
        'titel', coalesce(v_s ->> 'titel', ''), 'klasse', v_kl));
      v_d := null; v_s := null; v_t := null; v_kl := null;
    end loop;
  end if;

  return p || jsonb_build_object('signale', v_signale, 'schritte_nur_titel', v_titel, 'autopilot', true);
end;
$$;
revoke all on function public.autopilot_mz_ergaenzen(jsonb, text[], text[], jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.autopilot_mz_ergaenzen(jsonb, text[], text[], jsonb, jsonb) to service_role;

-- ② Mein Zwilling servi par la file : le corps de 20261213731000, le retour passé à ① ----------------------------------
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

  return public.autopilot_mz_ergaenzen(v_basis || jsonb_build_object(
    'schritte', v_schritte,
    'schritte_gelesen', coalesce((v_basis ->> 'schritte_gelesen')::boolean, true) and v_ok,
    'auftraege', v_auftraege,
    'vertretung', jsonb_build_object('ich_vertrete', v_ich_vertrete, 'mich_vertreten', v_mich_vertreten, 'art', 'profil'),
    'schlange', jsonb_build_object('ich', to_jsonb(meine), 'vertreten', to_jsonb(vertr), 'gelesen_am', now())),
    meine, vertr, v_ketten, v_tmap);
end;
$$;
revoke all on function public.zwilling_mein_zwilling_profil_lesen() from public, anon;
grant execute on function public.zwilling_mein_zwilling_profil_lesen() to authenticated, service_role;
