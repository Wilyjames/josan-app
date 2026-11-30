-- =============================================================================
-- AUDIT L6 · VAGUE 2 (30.11.2026) — DEUX CORRECTIONS DE LA PORTE DU PV (20261130160000), À POSER
-- AVANT D'ALLUMER fuhrpark:fs_sperre_server_1130 ; ET LE MA NE VOIT PLUS QUI A TRAITÉ SA DÉCLARATION.
-- =============================================================================
-- (relecture de m3/lot-l6 @467730b66a)
--  ① Le chemin upsert (insert … on conflict do update — repli de supabase.js#set quand la version
--    est inconnue) déclenche le BEFORE INSERT avec un OLD vide : tous les PV et tous les véhicules y
--    étaient « neufs ». Un PV ancien non signé refusait alors TOUTE écriture voisine (règle toujours
--    active), et sous AN un conducteur au permis expiré déjà en place la refusait aussi. Correctif :
--    quand tg_op = 'INSERT', la ligne en place (même key) est relue et sert d'OLD.
--  ② Le Widerruf d'une Rückgabe rend le véhicule au conducteur d'avant (repository.js#protokollWiderrufen,
--    mitarbeiterId ← zurueckAn) : sous AN, un permis expiré le refusait en 42501, contre la règle
--    « une révocation passe toujours ». Correctif : un véhicule dont un protocole CONNU passe
--    « widerrufen » dans cette écriture n'est pas rejugé (une Übernahme neuve, elle, l'est toujours).
--  ③ public.arbeitsunfaelle_eigene() rendait `bearbeitet_von` (l'uuid du compte qui a traité la
--    déclaration, 160200) au Mitarbeiter : la colonne est masquée ; le reste, octet pour octet
--    (corps de production, md5 5702911b780225d3d42adf61161eff2b, + « - 'bearbeitet_von' »).
-- Correctifs purs : aucun interrupteur nouveau. Aucun DELETE, aucun droit changé (revoke/grant
-- réémis à l'identique). Rejouable : create or replace.
-- ROLLBACK : supabase/rollback/20261130161400_fuhrpark_pflicht_upsert_widerruf_inverse.sql
-- Bancs : src/__tests__/audit-l6/l6-v2-pflicht-upsert-widerruf-pglite.test.js
-- =============================================================================

-- ① ② -------------------------------------------------------------------------
create or replace function public.fuhrpark_protokoll_pflicht()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_neu    jsonb;
  v_alt    jsonb;
  v_vroh   text;
  v_v      jsonb;
  v_heute  date := (now() at time zone 'Europe/Berlin')::date;
  v_bis    date;
  r        record;
  v_wer    text[] := '{}';
  v_ma     text;
  v_gb     text;
  v_zurueck text[] := '{}';
begin
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  if public.app_state_grundschluessel(new.key) <> 'state:fuhrpark' then return new; end if;
  begin
    v_neu := new.value::jsonb;
    v_alt := case when tg_op = 'UPDATE' then old.value::jsonb else '{}'::jsonb end;
    -- 161400 ① : le chemin upsert (insert … on conflict do update, supabase.js) passe par le BEFORE
    -- INSERT avec un OLD vide — la ligne en place est le vrai OLD ; une clé vraiment neuve : {}.
    if tg_op = 'INSERT' then
      select s.value::jsonb into v_alt from public.app_state s where s.key = new.key;
    end if;
  exception when others then return new;   -- illisible : d'autres gardiens jugent
  end;
  if jsonb_typeof(v_neu) <> 'object' then return new; end if;
  if v_alt is null or jsonb_typeof(v_alt) <> 'object' then v_alt := '{}'::jsonb; end if;

  -- les protocoles NEUFS (id présent, inconnu de l'ancienne valeur)
  for r in
    select x e
      from jsonb_array_elements(case when jsonb_typeof(v_neu -> 'protokolle') = 'array' then v_neu -> 'protokolle' else '[]'::jsonb end) x
     where jsonb_typeof(x) = 'object'
       and nullif(btrim(coalesce(x ->> 'id', '')), '') is not null
       and not exists (select 1
                         from jsonb_array_elements(case when jsonb_typeof(v_alt -> 'protokolle') = 'array' then v_alt -> 'protokolle' else '[]'::jsonb end) y
                        where jsonb_typeof(y) = 'object' and y ->> 'id' = x ->> 'id')
  loop
    if nullif(btrim(coalesce(r.e ->> 'unterschriftId', '')), '') is null then
      raise exception 'Unterschrift auf dem Telefon ist Pflicht' using errcode = '42501';
    end if;
    if r.e ->> 'art' = 'uebernahme'
       and coalesce(r.e -> 'widerrufen', 'null'::jsonb) in ('null'::jsonb, 'false'::jsonb)
       and nullif(btrim(coalesce(r.e ->> 'maId', '')), '') is not null then
      v_wer := v_wer || (r.e ->> 'maId');
    end if;
  end loop;

  if not coalesce((select c.value ->> 'fuhrpark:fs_sperre_server_1130' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return new;
  end if;

  -- 161400 ② : un Widerruf rend le véhicule à la main d'avant — une révocation passe toujours.
  -- Les véhicules dont un protocole connu passe « widerrufen » dans CETTE écriture ne sont pas rejugés.
  select coalesce(array_agg(distinct x ->> 'fahrzeugId'), '{}') into v_zurueck
    from jsonb_array_elements(case when jsonb_typeof(v_neu -> 'protokolle') = 'array' then v_neu -> 'protokolle' else '[]'::jsonb end) x
   where jsonb_typeof(x) = 'object'
     and coalesce(x -> 'widerrufen', 'null'::jsonb) not in ('null'::jsonb, 'false'::jsonb)
     and nullif(x ->> 'fahrzeugId', '') is not null
     and exists (select 1
                   from jsonb_array_elements(case when jsonb_typeof(v_alt -> 'protokolle') = 'array' then v_alt -> 'protokolle' else '[]'::jsonb end) y
                  where jsonb_typeof(y) = 'object' and y ->> 'id' = x ->> 'id'
                    and coalesce(y -> 'widerrufen', 'null'::jsonb) in ('null'::jsonb, 'false'::jsonb));

  -- un véhicule qui change de main (vers un autre homme, pas vers personne)
  for r in
    select x ->> 'mitarbeiterId' ma
      from jsonb_array_elements(case when jsonb_typeof(v_neu -> 'fahrzeuge') = 'array' then v_neu -> 'fahrzeuge' else '[]'::jsonb end) x
     where jsonb_typeof(x) = 'object'
       and nullif(btrim(coalesce(x ->> 'mitarbeiterId', '')), '') is not null
       and not ((x ->> 'id') = any (v_zurueck))
       and (x ->> 'mitarbeiterId') is distinct from (
             select y ->> 'mitarbeiterId'
               from jsonb_array_elements(case when jsonb_typeof(v_alt -> 'fahrzeuge') = 'array' then v_alt -> 'fahrzeuge' else '[]'::jsonb end) y
              where jsonb_typeof(y) = 'object' and y -> 'id' = x -> 'id'
              limit 1)
  loop
    v_wer := v_wer || r.ma;
  end loop;
  if cardinality(v_wer) = 0 then return new; end if;

  select s.value::text into v_vroh from public.app_state s
   where s.key = replace(new.key, 'state:fuhrpark', 'state:verwaltung');
  begin
    v_v := case when v_vroh is null or btrim(v_vroh) = '' then '{}'::jsonb else v_vroh::jsonb end;
  exception when others then v_v := '{}'::jsonb;
  end;
  if jsonb_typeof(v_v) <> 'object' then v_v := '{}'::jsonb; end if;

  foreach v_ma in array v_wer loop
    select k.gueltig_bis into v_gb from public._fz_fs_karte(v_neu, v_v) k where k.ma_id = v_ma limit 1;
    continue when v_gb is null or v_gb !~ '^\d{4}-\d{2}-\d{2}$';
    begin v_bis := v_gb::date; exception when others then v_bis := null; end;
    if v_bis is not null and v_bis < v_heute then
      raise exception 'Führerschein abgelaufen seit % — Fahren ist nicht erlaubt — erst den neuen Führerschein eintragen.',
        to_char(v_bis, 'DD.MM.YYYY') using errcode = '42501';
    end if;
  end loop;
  return new;
end;
$$;
comment on function public.fuhrpark_protokoll_pflicht() is
  'Audit L6 (30.11.2026, corrigé 161400) : un PV neuf sans Unterschrift est refusé ; sous read_from["fuhrpark:fs_sperre_server_1130"] = "an", une Übernahme ou une Zuordnung vers un homme au permis expiré aussi. Le chemin upsert relit la ligne en place ; un Widerruf passe toujours.';
revoke all on function public.fuhrpark_protokoll_pflicht() from public, anon, authenticated;

-- ③ ---------------------------------------------------------------------------
create or replace function public.arbeitsunfaelle_eigene()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me record;
begin
  select * into me from public.arbeitsunfall_ich();
  return coalesce((select jsonb_agg(to_jsonb(a) - 'bearbeitet_von' order by a.unfall_am desc)
                     from public.arbeitsunfaelle a where a.profil = me.profil and a.archiviert_am is null), '[]'::jsonb);
end;
$$;
revoke execute on function public.arbeitsunfaelle_eigene() from public, anon;
grant execute on function public.arbeitsunfaelle_eigene() to authenticated, service_role;
