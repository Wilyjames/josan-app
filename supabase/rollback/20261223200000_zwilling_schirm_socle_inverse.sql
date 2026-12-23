-- Retour de 20261223200000 (jamais joué d'office) : après les retours de 204000, 203000, 202000 et 201000. Rend le corps de 20261208034200 au caractère (md5 6ec1ff70f21a5d0a1c6b97bb345f7dba ; en production, filtre 1–40 : e6110b87e2e6c72e91826650ec095def) ; n'efface aucune ligne.
do $z5$
declare
  v_m text := (select md5(p.prosrc) from pg_proc p where p.oid = to_regprocedure('public.tagesbericht_mein_zwilling_profil_schritte(uuid,text[])'));
  v_nr text;   -- le filtre du numéro d'étape en vigueur : '[1-8]' (corps du fichier) ou 1 à 40 (la production, où REPRISE a appelé jumeau_nr_filter_setzen(true) : md5 e6110b87…)
begin
  if v_m is null then return; end if;
  if v_m not in ('6ec1ff70f21a5d0a1c6b97bb345f7dba', 'd4bd435a9b899c99d3ed04c5a0523cdf', 'e6110b87e2e6c72e91826650ec095def', '12ae14c38ec98b5e0584956c35da6d6a') then
    raise exception 'inverse 20261223200000 : tagesbericht_mein_zwilling_profil_schritte porte un corps inconnu (md5 %) — rien n''est écrit', v_m using errcode = '55000';
  end if;
  v_nr := case when v_m in ('e6110b87e2e6c72e91826650ec095def', '12ae14c38ec98b5e0584956c35da6d6a') then '([1-9]|[1-3][0-9]|40)' else '[1-8]' end;
  execute replace($ddl$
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

do $z5$
declare v_d text := pg_get_functiondef(to_regprocedure('public.jumeau_nr_filter_setzen(boolean)'));
begin
  if v_d is not null and position('profil_schritte_1223' in v_d) > 0 then
    execute replace(v_d, '''tagesbericht_mein_zwilling_profil_schritte_1223'', ''zwilling_schirm_ziele'', ', '');
  end if;
end
$z5$;

drop index if exists public.zwilling_auftraege_ausgefuehrt_1223_idx;
drop index if exists public.zwilling_auftraege_erstellt_1223_idx;
drop index if exists public.zwilling_fakten_erste_1223_idx;
drop function if exists public.tagesbericht_mein_zwilling_profil_schritte_1223(uuid, text[]);
drop function if exists public.zwilling_schirm_traeger(text[]);
drop function if exists public.zwilling_schirm_lohn(text);
drop function if exists public.zwilling_schirm_ablauf_id(text);
drop function if exists public.zwilling_schirm_weil(text, text);
drop function if exists public.zwilling_schirm_konto();
drop function if exists public.zwilling_schirm_an();
