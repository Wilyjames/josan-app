-- INVERSE de 20261213120000_zwilling_alle_sinne (Z1, fix 4). JAMAIS JOUÉ D'OFFICE. Le vrai retour est la clé
-- (zwilling:alle_sinne_1213 ≠ « an » : les trois corps redéfinis rendent exactement la réponse d'hier, le client n'appelle
-- rien). Ceci rend EN PLUS les trois corps d'hier à l'octet et ferme les portes appelables neuves.
-- RIEN N'EST EFFACÉ : la table zwilling_eine_hand_spur et les mesures déjà écrites restent (aucun DROP, aucun DELETE).

-- ① les portes neuves, fermées
revoke execute on function public.zwilling_eine_hand_lesen() from authenticated;
revoke execute on function public.zwilling_eine_hand_messen(text, text, text) from authenticated;

-- ② le filtre des faits d'hier (20261213050000), à l'octet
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

-- ③ netz_motor_stufe d'hier (20261204200310), à l'octet
create or replace function public.netz_motor_stufe(p_aktion text, p_ablauf text, p_nr int, p_signal text, p_simulation boolean default false)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  w jsonb := public.netz_motor_werte();
  v_null boolean;
  v_st int;
  v_gewollt int;
  v_schutz text;
  v_max int;
  v_standard boolean := false;   -- M9 (02.12) netz-echt-anwenden (F2) : niveau tiré du défaut global (hier : —)
  v_cache text := public.netz_schutz_cache(false);   -- M9 (02.12) netz-schutz-erweitert : read_from lu une fois par instruction (hier : —)
  v_alles boolean;   -- M9 (02.12) netz-echt-alles : la décision « tous les Abläufe » en vigueur, lue (cache de la transaction) pour un geste sous garde-fou seulement (hier : —)
  v_geld boolean;   -- lot T0 (04.12) netz:geld_stufe1_1204 : le geste touche l'argent (geld / kunde) — calculé sous la clé AN seulement (hier : —)
begin
  select bool_or(s.stufe = 0) into v_null from public.netz_motor_stufen s
   where s.aktion in (p_aktion, 'alle')
     and ((s.art = 'ablauf' and s.element = p_ablauf)
       or (s.art = 'schritt' and p_nr is not null and s.element = p_ablauf || '#' || p_nr::text)
       or (s.art = 'signal' and s.element = p_signal));
  if coalesce(v_null, false) then
    v_st := 0;
  else
    select s.stufe into v_st from public.netz_motor_stufen s
     where s.aktion in (p_aktion, 'alle')
       and ((s.art = 'ablauf' and s.element = p_ablauf)
         or (s.art = 'schritt' and p_nr is not null and s.element = p_ablauf || '#' || p_nr::text)
         or (s.art = 'signal' and s.element = p_signal))
     order by case s.art when 'signal' then 0 when 'schritt' then 1 else 2 end, (s.aktion = 'alle')
     limit 1;
    if v_st is null then
      v_st := case when jsonb_typeof(w #> array['stufen_standard', p_aktion]) = 'number'
                   then greatest(0, least(case when (w #>> array['stufen_standard', p_aktion])::numeric::int > 1 then case when public.netz_echt_frei_tx() then 3 else 1 end else 1 end, (w #>> array['stufen_standard', p_aktion])::numeric::int)) else 1 end;   -- M9 (02.12) netz-echt-anwenden R3 : la condition lue UNE fois par transaction (netz_echt_frei_tx, cache set_config local) (hier : netz_echt_standard_frei() à chaque élément)
      v_standard := true;   -- M9 (02.12) netz-echt-anwenden (F2) : la valeur vient du défaut global, pas d'une ligne (hier : —)
    end if;
  end if;
  v_gewollt := v_st;
  v_max := case when jsonb_typeof(w -> 'stufe_max') = 'number' then greatest(0, least(3, (w ->> 'stufe_max')::numeric::int)) else 1 end;
  v_st := least(v_st, v_max);
  -- la simulation (mode test) montre ce que les niveaux PROPOSÉS feraient : elle ne lit pas la clé ; le réel, si
  if not coalesce(p_simulation, false) and not (case when left(v_cache, 1) = 't' then substr(v_cache, 2, 1) = 't' else public.netz_motor_schalter('netz:stufen_1201') end) then   -- M9 (02.12) netz-schutz-erweitert : sous AN, la clé netz:stufen_1201 vient du cache de l'instruction (hier : netz_motor_schalter à chaque appel)
    v_st := least(v_st, 1);
  end if;
  v_schutz := public.netz_motor_schutz(p_ablauf, p_nr, p_signal);
  if v_schutz is not null then v_alles := public.netz_echt_alles_tx(); end if;   -- M9 (02.12) netz-echt-alles (hier : —)
  if v_schutz = 'paie' then
    v_st := case when v_alles then least(v_st, 1) else 0 end;   -- M9 (02.12) netz-echt-alles : sous la décision « tous les Abläufe », la paie au niveau 1 (le moteur propose, la Leitung décide) ; sinon 0 (M9 (01.12) R4) (hier : 0)
  elsif v_schutz is not null and (not v_alles or v_schutz = 'neu') then   -- M9 (02.12) netz-echt-alles : sous la décision, les autres garde-fous (et « extra ») ne plafonnent plus ; relecture M3 n° 6 (A) : « neu » (non classé) reste ≤ 1 (hier : « neu » sans plafond sous la décision)
    v_st := least(v_st, 1);
  end if;
  if v_schutz is distinct from 'paie' and public.netz_geld_stufe1_tx() then   -- lot T0 (04.12) : décision de la propriétaire « Argent ≤ niveau 1 », clé netz:geld_stufe1_1204 AN seulement ; la paie garde sa règle ci-dessus (hier : —)
    v_geld := coalesce(v_schutz in ('geld', 'kunde'), false) or (left(v_cache, 1) = 't' and public.netz_geld_stufe1_klasse(p_ablauf, p_nr, p_signal));   -- lot T0 : le juge rend geld / kunde, OU l'Einstufung (empreinte vivante) classe l'Ablauf, l'étape ou le signal geld / kunde
    if v_geld and public.netz_kunde_stufe3_tx() then v_geld := public.netz_kunde_stufe3_geld(p_ablauf, p_nr, p_signal, v_schutz); end if;   -- lot T14 (04.12) netz:kunde_stufe3_1204 : sous CETTE clé seulement, « kunde » seul (Rechnung, Angebot, Nachtrag, LN … sans mot ni classe d'argent) n'est plus plafonné par le lot T0 ; l'argent (juge geld, sujet classé geld, mot d'argent) reste ≤ 1 (hier : —)
    if v_geld then v_st := least(v_st, 1); end if;   -- lot T0 : ≤ 1, que netz:echt_alles_1202 soit en vigueur ou non
  end if;   -- lot T0
  if v_standard and v_st > 1 and not (left(v_cache, 1) = 't' and v_schutz is null) and not coalesce(v_alles, false) then   -- M9 (02.12) netz-echt-anwenden (F2, décision M3) : le défaut 3 de la décision ne vaut QUE pour un geste darf_3 (clé netz:schutz_erweitert_1202 AN, classé « frei », aucun mot §7) ; tout autre — non classé (« neu »), clé AUS — reste à 1, la paie à 0 (hier : —)
    v_st := least(v_st, 1);   -- M9 (02.12) netz-echt-alles : sous la décision « tous les Abläufe », le défaut 3 vaut pour tout élément (hier : darf_3 seul)
  end if;
  if v_geld and left(v_cache, 1) = 't' then   -- lot T0 : darf_3 faux pour l'argent (hier : —)
    return jsonb_build_object('stufe', v_st, 'gewollt', v_gewollt, 'schutz', v_schutz, 'darf_3', false);   -- lot T0
  end if;   -- lot T0
  if left(v_cache, 1) = 't' then   -- M9 (02.12) netz-schutz-erweitert : sous AN, darf_3 = classé « frei » et aucun mot §7 (hier : —)
    return jsonb_build_object('stufe', v_st, 'gewollt', v_gewollt, 'schutz', v_schutz, 'darf_3', v_schutz is null or (v_schutz not in ('paie', 'neu') and coalesce(v_alles, false)));   -- M9 (02.12) netz-echt-alles : sous la décision, tout sauf la paie peut monter à 3 (hier : v_schutz is null)
  end if;
  return jsonb_build_object('stufe', v_st, 'gewollt', v_gewollt, 'schutz', v_schutz);
end;
$$;
revoke all on function public.netz_motor_stufe(text, text, int, text, boolean) from public, anon, authenticated;
grant execute on function public.netz_motor_stufe(text, text, int, text, boolean) to service_role;

-- ④ zwilling_ablauf_kontrolle d'hier (20261213080000), à l'octet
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
