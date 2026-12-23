-- =============================================================================
-- 20261223200000 · Z5-SERVER (23.12.2026, compte 4, ordre du Chef « Zwilling ») — LE SOCLE DES LECTURES D'ÉCRAN DU ZWILLING.
-- Clé read_from["zwilling:nach_planspiel_1223"] = "an" (AUS par défaut ; la clé des écrans, posée par Z0). ÉCRITE SEULEMENT : COORD2 seul pose.
--   ① zwilling_schirm_an()            la clé ;
--   ② zwilling_schirm_konto()         la porte des quatre écrans : clé AUS → 55000 ; pas un compte du bureau → 42501 (règle d'aujourd'hui) ;
--   ③ zwilling_schirm_weil(code)      pourquoi une partie manque : « kein_recht », « aus », « fehler » ; jamais un faux 0 ;
--   ④ tagesbericht_mein_zwilling_profil_schritte : 300 ms sur 320 de « Mein Zwilling » au grand volume (la classe de protection
--      jugée pour CHAQUE étape de CHAQUE chaîne, avant de savoir si l'étape est à moi). Clé AN : la même liste, dans le même ordre ;
--      AUS : le corps en vigueur (20261208034200, avec le filtre d'étape 1–8 ou 1–40 trouvé en base) + une ligne en tête ;
--   ⑤ trois index (ordres du jour, ordres de la semaine, faits de la semaine).
-- La liste de noms de jumeau_nr_filter_setzen reçoit nos deux fonctions qui filtrent le numéro d'étape. Aucune table, aucune RLS, aucun droit changé ; rien n'est écrit. RETOUR : supabase/rollback/20261223200000_zwilling_schirm_socle_inverse.sql
-- BANC : src/__tests__/zwilling-schirm-1223/zwilling-schirm-1223-pglite.test.js
-- =============================================================================

create or replace function public.zwilling_schirm_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'zwilling:nach_planspiel_1223' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.zwilling_schirm_an() from public, anon, authenticated;
grant execute on function public.zwilling_schirm_an() to service_role;

create or replace function public.zwilling_schirm_konto()
returns uuid language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
begin
  if ich is null or cardinality(public.zwilling_konto_profile(ich)) = 0 then
    raise exception 'Nur für das Büro' using errcode = '42501';
  end if;
  if not public.zwilling_schirm_an() then
    raise exception 'Die neuen Seiten des Zwillings sind ausgeschaltet' using errcode = '55000';
  end if;
  return ich;
end;
$$;
revoke all on function public.zwilling_schirm_konto() from public, anon, authenticated;
grant execute on function public.zwilling_schirm_konto() to service_role;

create or replace function public.zwilling_schirm_weil(p_teil text, p_code text)
returns jsonb language sql immutable security definer set search_path = '' as $$
  select jsonb_build_array(jsonb_build_object('teil', p_teil, 'code', p_code,
    'weil', case p_code when '42501' then 'kein_recht' when '55000' then 'aus' else 'fehler' end));
$$;
revoke all on function public.zwilling_schirm_weil(text, text) from public, anon, authenticated;
grant execute on function public.zwilling_schirm_weil(text, text) to service_role;

-- la paie d'un Ablauf : la règle du client (planspiel1215/host/plan1222/motor/_form.js, istLohnAblauf), jamais montrée par ces écrans
create or replace function public.zwilling_schirm_lohn(p_ablauf text)
returns boolean language sql immutable security definer set search_path = '' as $$
  select coalesce(p_ablauf, '') ~* '(^|[._])lohn';
$$;
revoke all on function public.zwilling_schirm_lohn(text) from public, anon, authenticated;
grant execute on function public.zwilling_schirm_lohn(text) to service_role;

-- ④ le corps en vigueur est celui de 20261208034200 (« profil actif »), tel quel ou passé à 1–40 (la production) : tout autre arrête la pose
do $z5$
declare
  v_m text := (select md5(p.prosrc) from pg_proc p where p.oid = to_regprocedure('public.tagesbericht_mein_zwilling_profil_schritte(uuid,text[])'));
  v_nr text;   -- le filtre du numéro d'étape en vigueur : '[1-8]' (corps du fichier) ou 1 à 40 (la production, où REPRISE a appelé jumeau_nr_filter_setzen(true) : md5 e6110b87…)
begin
  if v_m is null then raise notice '20261223200000 : fonction absente (20261208021500) — rien n''est posé ici'; return; end if;
  if v_m not in ('6ec1ff70f21a5d0a1c6b97bb345f7dba', 'd4bd435a9b899c99d3ed04c5a0523cdf', 'e6110b87e2e6c72e91826650ec095def', '12ae14c38ec98b5e0584956c35da6d6a') then
    raise exception '20261223200000 : tagesbericht_mein_zwilling_profil_schritte porte un corps inconnu (md5 %) — rien n''est écrit', v_m using errcode = '55000';
  end if;
  v_nr := case when v_m in ('e6110b87e2e6c72e91826650ec095def', '12ae14c38ec98b5e0584956c35da6d6a') then '([1-9]|[1-3][0-9]|40)' else '[1-8]' end;
  execute replace($ddl$
-- la version rapide : même corps, les lignes « Z5 1223 » en plus
create or replace function public.tagesbericht_mein_zwilling_profil_schritte_1223(p_ich uuid, p_meine text[])
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_ketten jsonb;
  v_todos jsonb;
  v_roh text;
  v_tmap jsonb;
  v_d jsonb;
  v_s jsonb;
  v_t jsonb;
  v_p jsonb;
  v_id text;
  v_modell text;
  v_nr int;
  v_f text;
  v_k int;
  v_anzahl int;
  v_next jsonb;
  v_kl text;
  v_teile jsonb;
  v_out jsonb := '[]'::jsonb;
  v_mich text[];   -- Z5 1223 : les profils qui comptent pour moi (membre ; sous mein_fokus : le profil actif seul), lus UNE fois
  v_empf boolean := public.netz_profil_empfang_an();   -- Z5 1223 : la clé de netz_profil_traegt, UNE fois
  v_teile_an boolean := public.netz_teile_an();   -- Z5 1223 : UNE fois
  v_memo jsonb := '{}'::jsonb;   -- Z5 1223 : paie ou geld ? jugé une fois par (modèle, étape)
  v_fokus boolean := coalesce((select (c.value::text)::jsonb ->> 'zwilling:mein_fokus_1208' from public.app_config c where c.key = 'read_from'), '') = 'an';   -- lot MZF : la clé (toute autre valeur = AUS)
  v_drole text := (select nullif(p.drole, '') from public.profiles p where p.id = p_ich);   -- lot MZF : mon profil ACTIF
begin
  if p_ich is null then return v_out; end if;
  select coalesce(array_agg(l.p), '{}') into v_mich from unnest(public.netz_profil_liste()) l(p)
   where p_ich = any (public.netz_profil_mitglieder(l.p)) and (not v_fokus or l.p is not distinct from v_drole);
  begin
    v_ketten := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
  exception when others then v_ketten := null;
  end;
  if jsonb_typeof(v_ketten) is distinct from 'array' then return v_out; end if;
  select a.value into v_roh from public.app_state a where a.key = 'state:koordination';
  begin
    v_todos := case when coalesce(v_roh, '') = '' then '[]'::jsonb else (v_roh::jsonb) -> 'todos' end;
  exception when others then v_todos := null;
  end;
  if jsonb_typeof(v_todos) is distinct from 'array' then return v_out; end if;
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
    continue when v_modell !~ '^[a-z0-9_]{2,40}$';
    v_anzahl := jsonb_array_length(v_d #> '{kontext,folge,schritte}');
    for v_s in select s.value from jsonb_array_elements(v_d #> '{kontext,folge,schritte}') s(value) loop
      continue when jsonb_typeof(v_s) is distinct from 'object' or jsonb_typeof(v_s -> 'nr') is distinct from 'number'
        or (v_s ->> 'nr') !~ '^[1-8]$';
      v_nr := (v_s ->> 'nr')::int;
      v_f := coalesce(v_s ->> 'funktion_id', '');
      continue when v_f = any (coalesce(p_meine, '{}'::text[]));   -- déjà listée par ma fonction (la lecture d'hier)
      v_teile := case when v_teile_an and jsonb_typeof(v_s -> 'teile') = 'array' then v_s -> 'teile' end;
      -- Z5 1223 : d'abord « est-ce à moi ? » et « y a-t-il une tâche ouverte ? », puis seulement la classe de protection (3 ms par étape)
      if v_teile is not null then
        continue when not exists (select 1 from jsonb_array_elements(v_teile) q where jsonb_typeof(q.value) = 'object' and jsonb_typeof(q.value -> 'profil') = 'string' and q.value ->> 'profil' = any (v_mich));
      else
        continue when not coalesce(v_empf and jsonb_typeof(v_s -> 'profil') = 'string' and v_s ->> 'profil' = any (v_mich), false);
        v_t := v_tmap -> ('kette:' || v_id || ':folge_' || v_nr);
        continue when v_t is null or coalesce(v_t ->> 'status', '') in ('erledigt', 'geprueft', 'storniert', 'verworfen');
      end if;
      if not (v_memo ? (v_modell || '#' || v_nr)) then
        v_kl := coalesce(public.netz_schutz_klasse_von(v_modell, v_nr, null), 'neu');
        v_memo := v_memo || jsonb_build_object(v_modell || '#' || v_nr, v_kl in ('paie', 'geld')
          or exists (select 1 from public.netz_schutz_klassen k where k.kategorie in ('paie', 'geld')
                       and ((k.art = 'ablauf' and k.element = v_modell) or (k.art = 'schritt' and k.element = v_modell || '#' || v_nr))));
      end if;
      continue when (v_memo -> (v_modell || '#' || v_nr))::boolean;
      select n.value into v_next from jsonb_array_elements(v_d #> '{kontext,folge,schritte}') n(value)
       where jsonb_typeof(n.value -> 'nr') = 'number' and (n.value ->> 'nr') = (v_nr + 1)::text limit 1;
      if v_teile is not null then
        for v_p, v_k in select q.t, q.o from jsonb_array_elements(v_teile) with ordinality q(t, o) loop
          continue when jsonb_typeof(v_p) is distinct from 'object' or jsonb_typeof(v_p -> 'profil') is distinct from 'string'
            or not (v_p ->> 'profil' = any (v_mich));
          continue when v_fokus and (v_p ->> 'profil') is distinct from v_drole;   -- lot MZF : une partie d'un profil SECONDAIRE (droles) ne compte plus
          v_t := v_tmap -> ('kette:' || v_id || ':folge_' || v_nr || ':teil_' || v_k);
          continue when v_t is null or coalesce(v_t ->> 'status', '') in ('erledigt', 'geprueft', 'storniert', 'verworfen');
          v_out := v_out || jsonb_build_array(jsonb_build_object(
            'kette_id', v_id, 'aufgabe_id', v_t ->> 'id', 'ablauf_id', v_modell,
            'name', coalesce(nullif(v_d #>> '{kontext,folge,modell,name}', ''), (select a.name from public.tagesbericht_ablaeufe a where a.id = v_modell), v_modell),
            'nr', v_nr, 'anzahl', v_anzahl, 'titel', coalesce(nullif(v_p ->> 'titel', ''), v_s ->> 'titel', ''),
            'funktion_id', v_f, 'funktion', (select f.name from public.tagesbericht_funktionen f where f.id = v_f),
            'frist', case when coalesce(v_t ->> 'deadline', '') ~ '^\d{4}-\d{2}-\d{2}' then left(v_t ->> 'deadline', 10) end,
            'naechster', null, 'via', 'teil', 'profil', v_p ->> 'profil', 'teil', v_k, 'teile_anzahl', jsonb_array_length(v_teile)));
        end loop;
      elsif v_empf and v_s ->> 'profil' = any (v_mich) then
        v_t := v_tmap -> ('kette:' || v_id || ':folge_' || v_nr);
        if v_fokus and (v_s ->> 'profil') is distinct from v_drole then v_t := null; end if;   -- lot MZF : un profil SECONDAIRE (droles) ne compte plus
        if v_t is not null and coalesce(v_t ->> 'status', '') not in ('erledigt', 'geprueft', 'storniert', 'verworfen') then
          v_out := v_out || jsonb_build_array(jsonb_build_object(
            'kette_id', v_id, 'aufgabe_id', v_t ->> 'id', 'ablauf_id', v_modell,
            'name', coalesce(nullif(v_d #>> '{kontext,folge,modell,name}', ''), (select a.name from public.tagesbericht_ablaeufe a where a.id = v_modell), v_modell),
            'nr', v_nr, 'anzahl', v_anzahl, 'titel', coalesce(v_s ->> 'titel', ''),
            'funktion_id', v_f, 'funktion', (select f.name from public.tagesbericht_funktionen f where f.id = v_f),
            'frist', case when coalesce(v_t ->> 'deadline', '') ~ '^\d{4}-\d{2}-\d{2}' then left(v_t ->> 'deadline', 10) end,
            'naechster', case when v_next is null then null else jsonb_build_object(
                           'nr', v_nr + 1, 'funktion_id', v_next ->> 'funktion_id',
                           'name', (select f.name from public.tagesbericht_funktionen f where f.id = v_next ->> 'funktion_id')) end,
            'via', 'profil', 'profil', v_s ->> 'profil'));
        end if;
      end if;
      v_next := null;
    end loop;
  end loop;
  return v_out;
end;
$$;
revoke all on function public.tagesbericht_mein_zwilling_profil_schritte_1223(uuid, text[]) from public, anon, authenticated;
grant execute on function public.tagesbericht_mein_zwilling_profil_schritte_1223(uuid, text[]) to service_role;

-- le corps en vigueur + UNE ligne en tête
create or replace function public.tagesbericht_mein_zwilling_profil_schritte(p_ich uuid, p_meine text[])
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_ketten jsonb;
  v_todos jsonb;
  v_roh text;
  v_tmap jsonb;
  v_d jsonb;
  v_s jsonb;
  v_t jsonb;
  v_p jsonb;
  v_id text;
  v_modell text;
  v_nr int;
  v_f text;
  v_k int;
  v_anzahl int;
  v_next jsonb;
  v_kl text;
  v_teile jsonb;
  v_out jsonb := '[]'::jsonb;
  v_fokus boolean := coalesce((select (c.value::text)::jsonb ->> 'zwilling:mein_fokus_1208' from public.app_config c where c.key = 'read_from'), '') = 'an';   -- lot MZF : la clé (toute autre valeur = AUS)
  v_drole text := (select nullif(p.drole, '') from public.profiles p where p.id = p_ich);   -- lot MZF : mon profil ACTIF
begin
  if public.zwilling_schirm_an() then return public.tagesbericht_mein_zwilling_profil_schritte_1223(p_ich, p_meine); end if;   -- Z5 1223 : clé AN → la même liste, jugée une fois par étape (AUS : le corps d'hier, ci-dessous)
  if p_ich is null then return v_out; end if;
  begin
    v_ketten := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
  exception when others then v_ketten := null;
  end;
  if jsonb_typeof(v_ketten) is distinct from 'array' then return v_out; end if;
  select a.value into v_roh from public.app_state a where a.key = 'state:koordination';
  begin
    v_todos := case when coalesce(v_roh, '') = '' then '[]'::jsonb else (v_roh::jsonb) -> 'todos' end;
  exception when others then v_todos := null;
  end;
  if jsonb_typeof(v_todos) is distinct from 'array' then return v_out; end if;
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
    continue when v_modell !~ '^[a-z0-9_]{2,40}$';
    v_anzahl := jsonb_array_length(v_d #> '{kontext,folge,schritte}');
    for v_s in select s.value from jsonb_array_elements(v_d #> '{kontext,folge,schritte}') s(value) loop
      continue when jsonb_typeof(v_s) is distinct from 'object' or jsonb_typeof(v_s -> 'nr') is distinct from 'number'
        or (v_s ->> 'nr') !~ '^[1-8]$';
      v_nr := (v_s ->> 'nr')::int;
      v_f := coalesce(v_s ->> 'funktion_id', '');
      continue when v_f = any (coalesce(p_meine, '{}'::text[]));   -- déjà listée par ma fonction (la lecture d'hier)
      v_kl := coalesce(public.netz_schutz_klasse_von(v_modell, v_nr, null), 'neu');
      continue when v_kl in ('paie', 'geld')
        or exists (select 1 from public.netz_schutz_klassen k where k.kategorie in ('paie', 'geld')
                     and ((k.art = 'ablauf' and k.element = v_modell) or (k.art = 'schritt' and k.element = v_modell || '#' || v_nr)));
      select n.value into v_next from jsonb_array_elements(v_d #> '{kontext,folge,schritte}') n(value)
       where jsonb_typeof(n.value -> 'nr') = 'number' and (n.value ->> 'nr') = (v_nr + 1)::text limit 1;
      v_teile := case when public.netz_teile_an() and jsonb_typeof(v_s -> 'teile') = 'array' then v_s -> 'teile' end;
      if v_teile is not null then
        for v_p, v_k in select q.t, q.o from jsonb_array_elements(v_teile) with ordinality q(t, o) loop
          continue when jsonb_typeof(v_p) is distinct from 'object' or jsonb_typeof(v_p -> 'profil') is distinct from 'string'
            or not (p_ich = any (public.netz_profil_mitglieder(v_p ->> 'profil')));
          continue when v_fokus and (v_p ->> 'profil') is distinct from v_drole;   -- lot MZF : une partie d'un profil SECONDAIRE (droles) ne compte plus
          v_t := v_tmap -> ('kette:' || v_id || ':folge_' || v_nr || ':teil_' || v_k);
          continue when v_t is null or coalesce(v_t ->> 'status', '') in ('erledigt', 'geprueft', 'storniert', 'verworfen');
          v_out := v_out || jsonb_build_array(jsonb_build_object(
            'kette_id', v_id, 'aufgabe_id', v_t ->> 'id', 'ablauf_id', v_modell,
            'name', coalesce(nullif(v_d #>> '{kontext,folge,modell,name}', ''), (select a.name from public.tagesbericht_ablaeufe a where a.id = v_modell), v_modell),
            'nr', v_nr, 'anzahl', v_anzahl, 'titel', coalesce(nullif(v_p ->> 'titel', ''), v_s ->> 'titel', ''),
            'funktion_id', v_f, 'funktion', (select f.name from public.tagesbericht_funktionen f where f.id = v_f),
            'frist', case when coalesce(v_t ->> 'deadline', '') ~ '^\d{4}-\d{2}-\d{2}' then left(v_t ->> 'deadline', 10) end,
            'naechster', null, 'via', 'teil', 'profil', v_p ->> 'profil', 'teil', v_k, 'teile_anzahl', jsonb_array_length(v_teile)));
        end loop;
      elsif public.netz_profil_traegt(v_s, p_ich) then
        v_t := v_tmap -> ('kette:' || v_id || ':folge_' || v_nr);
        if v_fokus and (v_s ->> 'profil') is distinct from v_drole then v_t := null; end if;   -- lot MZF : un profil SECONDAIRE (droles) ne compte plus
        if v_t is not null and coalesce(v_t ->> 'status', '') not in ('erledigt', 'geprueft', 'storniert', 'verworfen') then
          v_out := v_out || jsonb_build_array(jsonb_build_object(
            'kette_id', v_id, 'aufgabe_id', v_t ->> 'id', 'ablauf_id', v_modell,
            'name', coalesce(nullif(v_d #>> '{kontext,folge,modell,name}', ''), (select a.name from public.tagesbericht_ablaeufe a where a.id = v_modell), v_modell),
            'nr', v_nr, 'anzahl', v_anzahl, 'titel', coalesce(v_s ->> 'titel', ''),
            'funktion_id', v_f, 'funktion', (select f.name from public.tagesbericht_funktionen f where f.id = v_f),
            'frist', case when coalesce(v_t ->> 'deadline', '') ~ '^\d{4}-\d{2}-\d{2}' then left(v_t ->> 'deadline', 10) end,
            'naechster', case when v_next is null then null else jsonb_build_object(
                           'nr', v_nr + 1, 'funktion_id', v_next ->> 'funktion_id',
                           'name', (select f.name from public.tagesbericht_funktionen f where f.id = v_next ->> 'funktion_id')) end,
            'via', 'profil', 'profil', v_s ->> 'profil'));
        end if;
      end if;
      v_next := null;
    end loop;
  end loop;
  return v_out;
end;
$$;
revoke all on function public.tagesbericht_mein_zwilling_profil_schritte(uuid, text[]) from public, anon, authenticated;
grant execute on function public.tagesbericht_mein_zwilling_profil_schritte(uuid, text[]) to service_role;
$ddl$, '[1-8]', v_nr);
end
$z5$;

-- jumeau_nr_filter_setzen (20261217200700, 201100) passe les filtres « [1-8] » à 1–40 fonction par fonction, d'après une liste de noms : nos deux fonctions
-- qui portent ce filtre y entrent, sinon un prochain appel changerait la lecture d'hier sans la nôtre. Une fonction absente est sautée. Rejouable.
do $z5$
declare
  v_f regprocedure := to_regprocedure('public.jumeau_nr_filter_setzen(boolean)');
  v_d text := pg_get_functiondef(v_f);
begin
  if v_d is null or position('profil_schritte_1223' in v_d) > 0 then return; end if;
  if position('''tagesbericht_mein_zwilling_profil_schritte'', ' in v_d) = 0 then raise exception '20261223200000 : la liste de jumeau_nr_filter_setzen est inconnue — rien n''est écrit' using errcode = '55000'; end if;
  execute replace(v_d, '''tagesbericht_mein_zwilling_profil_schritte'', ', '''tagesbericht_mein_zwilling_profil_schritte'', ''tagesbericht_mein_zwilling_profil_schritte_1223'', ''zwilling_schirm_ziele'', ');
end
$z5$;

create index if not exists zwilling_auftraege_ausgefuehrt_1223_idx on public.zwilling_auftraege (ausgefuehrt_am) where ausgefuehrt_am is not null;
create index if not exists zwilling_auftraege_erstellt_1223_idx on public.zwilling_auftraege (erstellt_am);
create index if not exists zwilling_fakten_erste_1223_idx on public.zwilling_fakten (erste_am);
