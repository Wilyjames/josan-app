-- =============================================================================
-- EXT-21 · 28.10.2026 — 3.5.4 · LE PAPIERKORB, STUFE 2 : LES LISTES DE LA LISTEN-WACHE.
-- =============================================================================
-- Inhaber-Entscheid 28.10 14:5xZ (Koordinator #20 6472256730, point 1) :
-- « Papierkorb Stufe 2 für dieselben Schlüssel (trg_93-Muster, Ansicht zeigt
-- Domäne), Wiederherstellen master/chefin ». Mêmes clés que la Listen-Wache
-- d'EXT-19 (20261030290000, #28 6472448062) : state:ln, state:zeitbefunde,
-- state:dokumentregister, state:dokumentregister_zeiger, state:akten,
-- state:lnanfragen, state:antraege, state:sonstige_antraege (antraege, checkins).
--
-- 20261030270000 (Stufe 1, state:dokumente) est en Prod et n'est PAS rejouée ;
-- ce qui en change ici est dit et nommé.
--
-- ① LA DOMAINE : papierkorb_domaene admet les domaines des clés gardées
--   (le nom de la clé de base sans « state: ») ; colonne `teil` (le teil de la
--   configuration : sonstige_antraege a deux listes).
-- ② LA DÉPOSE : trg_93_app_state_listen_papierkorb, APRÈS UPDATE OR DELETE,
--   même clause WHEN que trg_19_app_state_listen_wache. La configuration est
--   CELLE de la Wache (app_state_listen_wache : pfad, form, id_feld) — aucune
--   seconde liste. Chaque entrée perdue est déposée avec son TEXTE à l'octet
--   (lu en json, jamais en jsonb), avant trg_95 (93 < 95).
--   quelle : eintraege_entfernen (la geste d'EXT-19 a posé
--   josan.eintraege_entfernen pour CETTE clé) | dienst | zeile_geloescht |
--   schreiben. Une écriture client sans la geste ne peut rien perdre (la
--   Wache, BEFORE, refuse) : elle ne paie rien ici.
-- ③ RESTAURER : papierkorb_wiederherstellen(id) — dokumente : le corps de
--   20261030270000, inchangé ; les autres domaines : master/chefin
--   (sonder.vollzugriff), l'entrée revient à la fin de sa liste (liste) ou
--   sous sa clé (objekt), son texte à l'octet ; les autres membres gardent le
--   leur. L'écriture passe par app_state avec les claims de l'appelant :
--   trg_16 (Teilrecht) et la Wache jugent. Une entrée du même id déjà là
--   n'est jamais écrasée.
-- LIRE : papierkorb_darf_lesen (270000) inchangée — hors dokumente, seul
--   sonder.vollzugriff (Admin, GF) lit.
--
-- Rejouable : alter … if exists / add column if not exists / create or replace /
-- drop trigger if exists.
-- ROLLBACK :
--   drop trigger if exists trg_93_app_state_listen_papierkorb on public.app_state;
--   drop function if exists public.app_state_listen_papierkorb(), public.papierkorb_listen_zurueck(text, text, text, text, text);
--   rejouer papierkorb_wiederherstellen de 20261030270000 ;
--   (la colonne teil et la contrainte élargie peuvent rester : elles ne retirent rien)
-- =============================================================================

alter table public.papierkorb add column if not exists teil text;
alter table public.papierkorb drop constraint if exists papierkorb_domaene;
alter table public.papierkorb add constraint papierkorb_domaene check (domaene in
  ('dokumente', 'ln', 'zeitbefunde', 'dokumentregister', 'dokumentregister_zeiger',
   'akten', 'lnanfragen', 'antraege', 'sonstige_antraege'));

-- ② LA DÉPOSE ----------------------------------------------------------------
create or replace function public.app_state_listen_papierkorb()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_gk     text;
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_rolle  text;
  v_flag   jsonb;
  v_ids    text[];
  v_quelle text;
  v_alt    json;
  v_neu    jsonb;
  v_r      record;
  v_weg    text[];
  v_rollen text[];
begin
  if tg_op = 'UPDATE' and new.value is not distinct from old.value then return null; end if;
  if to_regclass('public.app_state_listen_wache') is null then return null; end if;
  v_gk := public.app_state_grundschluessel(old.key);
  if not exists (select 1 from public.app_state_listen_wache w where w.grundschluessel = v_gk) then return null; end if;

  begin
    v_flag := nullif(current_setting('josan.eintraege_entfernen', true), '')::jsonb;
  exception when others then
    v_flag := null;
  end;
  if tg_op = 'UPDATE' and v_flag is not null and v_flag ->> 'schluessel' = old.key
     and jsonb_typeof(v_flag -> 'ids') = 'array' then
    v_ids := array(select jsonb_array_elements_text(v_flag -> 'ids'));
    v_quelle := 'eintraege_entfernen';
  else
    v_rolle := case when v_claims = '' then '' else coalesce(v_claims::jsonb ->> 'role', '') end;
    v_quelle := case when tg_op = 'DELETE' then 'zeile_geloescht'
                     when v_rolle in ('authenticated', 'anon') then 'schreiben'
                     else 'dienst' end;
    -- un client sans la geste ne perd rien sous une Wache armée : rien à lire
    if v_quelle = 'schreiben' and not exists (select 1 from public.app_state_listen_wache w
                                               where w.grundschluessel = v_gk and not w.scharf) then
      return null;
    end if;
  end if;

  begin
    v_alt := old.value::json;
    if tg_op = 'UPDATE' then v_neu := new.value::jsonb; end if;
  exception when others then
    return null;   -- une ancienne valeur illisible n'a pas d'entrées à déposer
  end;

  v_rollen := case when v_claims = '' then null else public.aktuelle_rollen() end;
  for v_r in select w.teil, w.pfad, w.form, w.id_feld from public.app_state_listen_wache w
              where w.grundschluessel = v_gk order by w.teil loop
    v_weg := array(
      select public.app_state_listen_ids(v_alt::jsonb, v_r.pfad, v_r.form, v_r.id_feld)
      except
      select public.app_state_listen_ids(coalesce(v_neu, 'null'::jsonb), v_r.pfad, v_r.form, v_r.id_feld));
    if v_ids is not null then
      v_weg := array(select unnest(v_weg) intersect select unnest(v_ids));
    end if;
    continue when coalesce(array_length(v_weg, 1), 0) = 0;

    insert into public.papierkorb (domaene, schluessel, teil, eintrag_id, daten, daten_text,
                                   entfernt_von, rolle, grund, quelle, kv_version_vorher)
    select regexp_replace(v_gk, '^state:', ''), old.key, nullif(v_r.teil, ''), x.i, x.roh::jsonb, x.roh,
           auth.uid(), coalesce(array_to_string(v_rollen, ','), 'service'),
           nullif(current_setting('josan.papierkorb_grund', true), ''), v_quelle, old.version
      from (
        select k as i, (v_alt #> v_r.pfad -> k)::text as roh
          from unnest(v_weg) k
         where v_r.form = 'objekt' and json_typeof(v_alt #> v_r.pfad) = 'object'
        union all
        select e ->> v_r.id_feld, e::text
          from json_array_elements(case when v_r.form = 'liste' and json_typeof(v_alt #> v_r.pfad) = 'array'
                                        then v_alt #> v_r.pfad else '[]'::json end) e
         where json_typeof(e) = 'object' and (e ->> v_r.id_feld) = any (v_weg)
      ) x
     where x.roh is not null
    on conflict do nothing;
  end loop;
  return null;
end;
$$;
revoke all on function public.app_state_listen_papierkorb() from public, anon, authenticated;

drop trigger if exists trg_93_app_state_listen_papierkorb on public.app_state;
create trigger trg_93_app_state_listen_papierkorb
  after update or delete on public.app_state
  for each row
  when (old.key like 'state:%' or old.key like 'demo:state:%')
  execute function public.app_state_listen_papierkorb();

-- ③ RESTAURER ----------------------------------------------------------------
-- La valeur avec l'entrée ajoutée, en TEXTE : la liste (ou l'objet) au chemin
-- reçoit l'entrée à la fin ; tout autre membre garde son texte. pfad a au plus
-- un niveau (la configuration d'EXT-19). Rend NULL si l'id y est déjà.
create or replace function public.papierkorb_listen_zurueck(p_wert text, p_pfad text, p_form text, p_id_feld text, p_id text, p_roh text)
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  v_teil json;
  v_txt  text;
  v_neu  text;
begin
  v_teil := case when p_pfad is null then p_wert::json else p_wert::json -> p_pfad end;
  if p_form = 'objekt' then
    if v_teil is not null and json_typeof(v_teil) = 'object' then
      if exists (select 1 from json_object_keys(v_teil) k where k = p_id) then return null; end if;
      v_txt := rtrim(v_teil::text);
      v_neu := left(v_txt, length(v_txt) - 1)
               || case when exists (select 1 from json_object_keys(v_teil)) then ',' else '' end
               || to_json(p_id)::text || ':' || p_roh || '}';
    else
      v_neu := '{' || to_json(p_id)::text || ':' || p_roh || '}';
    end if;
  else
    if v_teil is not null and json_typeof(v_teil) = 'array' then
      if exists (select 1 from json_array_elements(v_teil) e
                  where json_typeof(e) = 'object' and e ->> p_id_feld = p_id) then return null; end if;
      v_txt := rtrim(v_teil::text);
      v_neu := left(v_txt, length(v_txt) - 1)
               || case when json_array_length(v_teil) > 0 then ',' else '' end || p_roh || ']';
    else
      v_neu := '[' || p_roh || ']';
    end if;
  end if;
  if p_pfad is null then return v_neu; end if;
  -- un niveau : l'objet racine recousu membre par membre (texte d'origine)
  if json_typeof(p_wert::json) <> 'object' then
    return json_build_object(p_pfad, v_neu::json)::text;
  end if;
  return '{' || coalesce((select string_agg(to_json(m.key)::text || ':' ||
                                  case when m.key = p_pfad then v_neu else m.value::text end, ',' order by m.o)
                            from json_each(p_wert::json) with ordinality m(key, value, o)), '')
             || case when exists (select 1 from json_object_keys(p_wert::json) k where k = p_pfad) then ''
                     when exists (select 1 from json_object_keys(p_wert::json)) then ',' || to_json(p_pfad)::text || ':' || v_neu
                     else to_json(p_pfad)::text || ':' || v_neu end
             || '}';
end;
$$;
revoke all on function public.papierkorb_listen_zurueck(text, text, text, text, text, text) from public, anon, authenticated;

create or replace function public.papierkorb_wiederherstellen(p_id uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  p      public.papierkorb%rowtype;
  v_ver  bigint;
  v_val  text;
  v_neu  text;
  w      record;
  r      jsonb;
  i      int;
begin
  select * into p from public.papierkorb where id = p_id;
  if found and p.domaene <> 'dokumente' then
    -- STUFE 2 : les listes de la Listen-Wache — master/chefin
    if not public.authorize('sonder.vollzugriff') then
      raise exception 'Papierkorb: Wiederherstellen nur für Administrator/Geschäftsführung'
        using errcode = '42501';
    end if;
    select * into p from public.papierkorb where id = p_id for update;
    if p.wiederhergestellt_am is not null then
      return jsonb_build_object('ok', false, 'grund', 'schon_wiederhergestellt');
    end if;
    if p.eintrag_id is null then
      return jsonb_build_object('ok', false, 'grund', 'ohne_id');
    end if;
    select lw.pfad, lw.form, lw.id_feld into w from public.app_state_listen_wache lw
     where lw.grundschluessel = public.app_state_grundschluessel(p.schluessel) and lw.teil = coalesce(p.teil, '');
    if not found then
      return jsonb_build_object('ok', false, 'grund', 'unbekannt');
    end if;
    for i in 1..3 loop
      select a.version, a.value into v_ver, v_val from public.app_state a where a.key = p.schluessel;
      if not found then
        v_neu := public.papierkorb_listen_zurueck(case when cardinality(w.pfad) = 0 and w.form = 'liste' then '[]' else '{}' end,
                   w.pfad[1], w.form, w.id_feld, p.eintrag_id, p.daten_text);
        insert into public.app_state (key, value, version) values (p.schluessel, v_neu, 1)
        on conflict (key) do nothing
        returning version into v_ver;
        exit when v_ver is not null;
        continue;
      end if;
      v_neu := public.papierkorb_listen_zurueck(coalesce(v_val, 'null'), w.pfad[1], w.form, w.id_feld, p.eintrag_id, p.daten_text);
      if v_neu is null then
        return jsonb_build_object('ok', false, 'grund', 'id_vorhanden');
      end if;
      update public.app_state a set value = v_neu, version = v_ver + 1, updated_at = now()
       where a.key = p.schluessel and a.version = v_ver
      returning a.version into v_ver;
      exit when v_ver is not null;
    end loop;
    if v_ver is null then
      return jsonb_build_object('ok', false, 'grund', 'kollision');
    end if;
    update public.papierkorb
       set wiederhergestellt_am = now(), wiederhergestellt_von = auth.uid(), wiederhergestellt_version = v_ver
     where id = p_id;
    return jsonb_build_object('ok', true, 'version', v_ver, 'id', p.eintrag_id);
  end if;

  -- STUFE 1 (dokumente) : le corps de 20261030270000, inchangé
  if not (public.authorize('sonder.vollzugriff') and public.authorize('schreiben.dateien')) then
    raise exception 'Papierkorb: Wiederherstellen nur für Administrator/Geschäftsführung mit Recht schreiben.dateien'
      using errcode = '42501';
  end if;
  select * into p from public.papierkorb where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'grund', 'unbekannt'); end if;
  if p.wiederhergestellt_am is not null then
    return jsonb_build_object('ok', false, 'grund', 'schon_wiederhergestellt');
  end if;
  if p.eintrag_id is null then
    return jsonb_build_object('ok', false, 'grund', 'ohne_id');
  end if;
  for i in 1..3 loop
    select a.version, a.value into v_ver, v_val from public.app_state a where a.key = p.schluessel;
    if not found then
      insert into public.app_state (key, value, version) values (p.schluessel, '[]', 1) on conflict (key) do nothing;
      continue;
    end if;
    if left(ltrim(left(coalesce(v_val, ''), 64)), 1) = '['
       and exists (select 1 from json_array_elements(v_val::json) e
                    where json_typeof(e) = 'object' and e ->> 'id' = p.eintrag_id) then
      return jsonb_build_object('ok', false, 'grund', 'id_vorhanden');
    end if;
    r := public.dokument_setzen(p.schluessel, p.daten_text, v_ver);
    exit when coalesce((r ->> 'ok')::boolean, false);
  end loop;
  if not coalesce((r ->> 'ok')::boolean, false) then
    return jsonb_build_object('ok', false, 'grund', coalesce(r ->> 'grund', 'kollision'));
  end if;
  update public.papierkorb
     set wiederhergestellt_am = now(), wiederhergestellt_von = auth.uid(),
         wiederhergestellt_version = (r ->> 'version')::bigint
   where id = p_id;
  return jsonb_build_object('ok', true, 'version', (r ->> 'version')::bigint, 'id', p.eintrag_id);
end;
$$;
revoke all on function public.papierkorb_wiederherstellen(uuid) from public, anon;
grant execute on function public.papierkorb_wiederherstellen(uuid) to authenticated, service_role;
