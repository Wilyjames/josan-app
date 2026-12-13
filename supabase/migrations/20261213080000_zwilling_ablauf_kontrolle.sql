-- =============================================================================
-- 20261213080000 · ZWILLING — CONTRÔLER LE DÉROULÉ (Z1, étape 6, 13.12.2026 ; clé zwilling:ablauf_kontrolle_1213).
-- Fiche : docs/schalter/zwilling-ablauf-kontrolle-1213.md.
--
-- Chaque Ablauf réel (state:ketten, kette « funktion_folge », non abandonné) est comparé à son modèle (les étapes de
-- kontext.folge.schritte, leurs tâches dans state:koordination) :
--   · verspaetet       — une étape ouverte dont la Frist est passée (jours de retard) ;
--   · uebersprungen    — une étape k sans tâche (ou verworfen / storniert) alors qu'une étape après elle existe ;
--   · ohne_vertretung  — une étape ouverte dont le porteur est absent aujourd'hui (fenêtre d'absence du Tagesbericht)
--                        et sans Vertretung présente (Vertretung du profil, ou Vertretung D1 de la fonction de l'étape).
-- Chaque écart porte « Warum? » : la chaîne des causes, de l'écart jusqu'au premier événement (début de l'Ablauf).
-- Aucun nom de personne ne sort : le porteur est dit par son PROFIL. Aucune table de paie n'est lue ; une étape de paie
-- ne montre que son titre (comme partout).
--
-- ADDITIF : fonctions neuves seulement, aucune table, aucune donnée écrite. AUS (clé ≠ « an ») : 55000.
-- Visibilité : Geschäftsführung et Administrator voient tout ; un autre profil du bureau voit les écarts dont il porte
-- l'étape (son compte ou son profil), ou dont la ligne du catalogue du modèle nomme un de ses profils.
-- Dépend de 20261213030000 (zwilling_konto_profile, zwilling_konto_abwesend, zwilling_profil_abwesend, zwilling_vertretung,
-- zwilling_anker, zwilling_katalog) — pas de sa clé.
-- =============================================================================

create or replace function public.zwilling_ablauf_kontrolle_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'zwilling:ablauf_kontrolle_1213' from public.app_config where key = 'read_from'), '') = 'an';
$$;

-- depuis quand une personne est absente (la fenêtre qui couvre ce jour) ; null : présente
create or replace function public.zwilling_e6_abwesend_seit(p_uid uuid, p_tag date)
returns date language plpgsql stable security definer set search_path = '' as $$
begin
  if p_uid is null or to_regclass('public.tagesbericht_fenster') is null then return null; end if;
  return (select min(f.von) from public.tagesbericht_fenster f
           where f.profil_id = p_uid and f.archiviert_am is null and f.von <= p_tag and (f.bis is null or f.bis >= p_tag));
end;
$$;

-- un profil a-t-il, ce jour, au moins un compte présent ?
create or replace function public.zwilling_e6_profil_da(p_profil text, p_tag date)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from unnest(public.zwilling_profil_konten(p_profil)) k(id) where not public.zwilling_konto_abwesend(k.id, p_tag));
$$;

-- la Vertretung présente pour des profils remplacés et une fonction d'étape : le profil qui couvre, ou null
create or replace function public.zwilling_e6_vertretung(p_profile text[], p_funktion text, p_tag date)
returns text language plpgsql stable security definer set search_path = '' as $$
declare
  v text;
begin
  select z.vertretung into v from public.zwilling_vertretung z
   where z.profil = any (coalesce(p_profile, '{}'::text[])) and z.vertretung is not null and public.zwilling_e6_profil_da(z.vertretung, p_tag)
   order by z.profil limit 1;
  if v is not null then return v; end if;
  if coalesce(p_funktion, '') <> '' and to_regclass('public.tagesbericht_zuordnungen') is not null then
    select coalesce(p.drole, 'buero') into v
      from public.tagesbericht_zuordnungen a join public.profiles p on p.id = a.profil_id
     where a.funktion_id = p_funktion and a.art = 'vertretung' and a.archiviert_am is null
       and a.gueltig_ab <= p_tag and (a.gueltig_bis is null or a.gueltig_bis >= p_tag)
       and coalesce(p.aktiv, true) and not public.zwilling_konto_abwesend(p.id, p_tag)
     order by a.rang nulls last limit 1;
  end if;
  return v;
end;
$$;

revoke all on function public.zwilling_ablauf_kontrolle_an() from public, anon, authenticated;
revoke all on function public.zwilling_e6_abwesend_seit(uuid, date) from public, anon, authenticated;
revoke all on function public.zwilling_e6_profil_da(text, date) from public, anon, authenticated;
revoke all on function public.zwilling_e6_vertretung(text[], text, date) from public, anon, authenticated;
grant execute on function public.zwilling_ablauf_kontrolle_an() to service_role;
grant execute on function public.zwilling_e6_abwesend_seit(uuid, date) to service_role;
grant execute on function public.zwilling_e6_profil_da(text, date) to service_role;
grant execute on function public.zwilling_e6_vertretung(text[], text, date) to service_role;

-- ① LE CONTRÔLE ---------------------------------------------------------------------------------------------------------
create or replace function public.zwilling_ablauf_kontrolle()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
  v_meine text[];
  v_alles boolean;
  v_mail text;
  v_tag date := (now() at time zone 'Europe/Berlin')::date;
  v_ketten jsonb; v_todos jsonb; v_roh text; v_tmap jsonb;
  v_d jsonb; v_s jsonb; v_t jsonb; v_vor jsonb;
  v_id text; v_modell text; v_name text; v_anz int; v_nr int; v_max int;
  v_kat text[]; v_start text; v_frist date; v_traeger jsonb; v_tprofile text[]; v_uid uuid; v_seit date; v_vertr text;
  v_urs jsonb; v_out jsonb := '[]'::jsonb; v_sicht boolean; v_eigen boolean;
begin
  if ich is null or cardinality(public.zwilling_konto_profile(ich)) = 0 then
    raise exception 'Nur für das Büro' using errcode = '42501';
  end if;
  if not public.zwilling_ablauf_kontrolle_an() then
    raise exception 'Die Ablauf-Kontrolle ist ausgeschaltet' using errcode = '55000';
  end if;
  v_meine := public.zwilling_konto_profile(ich);
  v_alles := v_meine && array['chefin', 'master']::text[];
  select lower(btrim(p.email)) into v_mail from public.profiles p where p.id = ich;

  begin
    v_ketten := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
  exception when others then v_ketten := null;
  end;
  select a.value into v_roh from public.app_state a where a.key = 'state:koordination';
  begin
    v_todos := case when coalesce(v_roh, '') = '' then '[]'::jsonb else (v_roh::jsonb) -> 'todos' end;
  exception when others then v_todos := null;
  end;
  if jsonb_typeof(v_ketten) is distinct from 'array' or jsonb_typeof(v_todos) is distinct from 'array' then
    return jsonb_build_object('gelesen', false, 'tag', v_tag, 'befunde', '[]'::jsonb);
  end if;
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
    v_name := coalesce(nullif(v_d #>> '{kontext,folge,modell,name}', ''), (select a.name from public.tagesbericht_ablaeufe a where a.id = v_modell), v_modell);
    v_anz := jsonb_array_length(v_d #> '{kontext,folge,schritte}');
    select public.zwilling_zeile_profile(k.profile) into v_kat
      from public.zwilling_anker a join public.zwilling_katalog k on k.id = a.katalog_id
     where a.art = 'modell' and a.element = v_modell;
    v_kat := coalesce(v_kat, '{}'::text[]);
    -- le début de l'Ablauf : la plus ancienne tâche de ses étapes
    select min(coalesce(x.value ->> 'createdAt', '')) filter (where coalesce(x.value ->> 'createdAt', '') <> '') into v_start
      from jsonb_each(v_tmap) x where x.key like 'kette:' || v_id || ':folge\_%';
    -- l'étape la plus loin qui existe
    select max((substring(x.key from ':folge_([0-9]+)'))::int) into v_max
      from jsonb_each(v_tmap) x where x.key like 'kette:' || v_id || ':folge\_%';

    for v_s in select s.value from jsonb_array_elements(v_d #> '{kontext,folge,schritte}') s(value) loop
      continue when jsonb_typeof(v_s) is distinct from 'object' or (v_s ->> 'nr') !~ '^[1-8]$';
      v_nr := (v_s ->> 'nr')::int;
      v_t := v_tmap -> ('kette:' || v_id || ':folge_' || v_nr);
      v_urs := '[]'::jsonb;
      v_traeger := null; v_tprofile := '{}'::text[]; v_uid := null; v_seit := null; v_vertr := null;
      if v_t is not null then
        if coalesce(v_t ->> 'besitzerRolle', '') <> '' then
          v_tprofile := array[v_t ->> 'besitzerRolle'];
          v_traeger := jsonb_build_object('art', 'profil', 'profil', v_t ->> 'besitzerRolle');
          if public.zwilling_profil_abwesend(v_t ->> 'besitzerRolle', v_tag) then
            select min(public.zwilling_e6_abwesend_seit(k.id, v_tag)) into v_seit from unnest(public.zwilling_profil_konten(v_t ->> 'besitzerRolle')) k(id);
          end if;
        elsif coalesce(v_t ->> 'besitzerId', '') <> '' then
          select p.id into v_uid from public.profiles p where lower(btrim(p.email)) = lower(btrim(v_t ->> 'besitzerId')) limit 1;
          v_tprofile := coalesce(public.zwilling_konto_profile(v_uid), '{}'::text[]);
          v_traeger := jsonb_build_object('art', 'person', 'profil', coalesce(v_tprofile[1], 'buero'), 'ich', lower(btrim(v_t ->> 'besitzerId')) = v_mail);
          v_seit := public.zwilling_e6_abwesend_seit(v_uid, v_tag);
        end if;
        if v_seit is not null then v_vertr := public.zwilling_e6_vertretung(v_tprofile, v_s ->> 'funktion_id', v_tag); end if;
      end if;
      v_eigen := v_traeger is not null and ((v_traeger ->> 'ich') = 'true' or (v_traeger ->> 'art' = 'profil' and (v_traeger ->> 'profil') = any (v_meine)));
      v_sicht := v_alles or v_eigen or v_kat && v_meine;
      continue when not v_sicht;

      -- uebersprungen : pas de tâche (ou écartée) alors qu'une étape plus loin existe
      if v_nr < coalesce(v_max, 0) and (v_t is null or coalesce(v_t ->> 'status', '') in ('verworfen', 'storniert')) then
        v_urs := jsonb_build_array(
          jsonb_build_object('art', 'schritt', 'text', case when v_t is null then 'Schritt ' || v_nr || ' wurde nie angelegt.' else 'Schritt ' || v_nr || ' wurde verworfen.' end),
          jsonb_build_object('art', 'weiter', 'text', 'Schritt ' || v_max || ' läuft bereits.'),
          jsonb_build_object('art', 'start', 'text', 'Ablauf gestartet.', 'am', nullif(v_start, '')));
        v_out := v_out || jsonb_build_array(jsonb_build_object('art', 'uebersprungen', 'kette_id', v_id, 'ablauf_id', v_modell, 'name', v_name,
          'nr', v_nr, 'anzahl', v_anz, 'titel', coalesce(v_s ->> 'titel', ''), 'traeger', v_traeger, 'profile', to_jsonb(v_kat), 'ursachen', v_urs));
        continue;
      end if;
      continue when v_t is null or coalesce(v_t ->> 'status', '') in ('erledigt', 'geprueft', 'storniert', 'verworfen');

      v_frist := case when coalesce(v_t ->> 'deadline', '') ~ '^\d{4}-\d{2}-\d{2}' then left(v_t ->> 'deadline', 10)::date end;
      -- la chaîne des causes, de l'écart vers le premier événement
      if v_seit is not null then
        v_urs := v_urs || jsonb_build_array(jsonb_build_object('art', 'abwesend', 'text', 'Träger abwesend.', 'am', v_seit, 'profil', v_traeger ->> 'profil'));
        v_urs := v_urs || jsonb_build_array(case when v_vertr is null
          then jsonb_build_object('art', 'keine_vertretung', 'text', 'Keine anwesende Vertretung eingetragen.')
          else jsonb_build_object('art', 'vertretung', 'text', 'Vertretung vorhanden.', 'profil', v_vertr) end);
      end if;
      if v_nr > 1 then
        v_vor := v_tmap -> ('kette:' || v_id || ':folge_' || (v_nr - 1));
        if v_vor is not null and coalesce(v_vor ->> 'erledigtAm', '') <> '' and coalesce(v_vor ->> 'deadline', '') ~ '^\d{4}-\d{2}-\d{2}'
           and left(v_vor ->> 'erledigtAm', 10) > left(v_vor ->> 'deadline', 10) then
          v_urs := v_urs || jsonb_build_array(jsonb_build_object('art', 'vorgaenger_spaet', 'text', 'Schritt ' || (v_nr - 1) || ' wurde verspätet erledigt.',
            'am', left(v_vor ->> 'erledigtAm', 10), 'frist', left(v_vor ->> 'deadline', 10)));
        end if;
      end if;
      v_urs := v_urs || jsonb_build_array(jsonb_build_object('art', 'start', 'text', 'Ablauf gestartet.', 'am', nullif(v_start, '')));

      if v_frist is not null and v_frist < v_tag then
        v_out := v_out || jsonb_build_array(jsonb_build_object('art', 'verspaetet', 'kette_id', v_id, 'ablauf_id', v_modell, 'name', v_name,
          'nr', v_nr, 'anzahl', v_anz, 'titel', coalesce(v_s ->> 'titel', ''), 'frist', v_frist, 'tage', v_tag - v_frist,
          'traeger', v_traeger, 'profile', to_jsonb(v_kat),
          'ursachen', jsonb_build_array(jsonb_build_object('art', 'frist', 'text', 'Frist überschritten.', 'am', v_frist)) || v_urs));
      end if;
      if v_seit is not null and v_vertr is null then
        v_out := v_out || jsonb_build_array(jsonb_build_object('art', 'ohne_vertretung', 'kette_id', v_id, 'ablauf_id', v_modell, 'name', v_name,
          'nr', v_nr, 'anzahl', v_anz, 'titel', coalesce(v_s ->> 'titel', ''), 'frist', v_frist, 'traeger', v_traeger, 'profile', to_jsonb(v_kat),
          'ursachen', v_urs));
      end if;
    end loop;
    v_max := null; v_start := null;
  end loop;
  return jsonb_build_object('gelesen', true, 'tag', v_tag, 'alles', v_alles, 'befunde', v_out);
end;
$$;
revoke all on function public.zwilling_ablauf_kontrolle() from public, anon;
grant execute on function public.zwilling_ablauf_kontrolle() to authenticated, service_role;
