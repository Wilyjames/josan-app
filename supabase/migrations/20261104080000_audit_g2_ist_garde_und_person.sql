-- =============================================================================
-- AUDIT G2 (Business-Audit 04.11.2026, Lot g2-planung-antraege-durchfuehrung)
-- DIE IST-ZEIT DES MITARBEITERS : ER MELDET, ER GIBT NICHT FREI — UND DIE
-- PROJEKTION WEISS, WESSEN ZEIT ES IST.
-- =============================================================================
-- BEFUND.
--  · AUD-D07-G2-005 (S1) : saveIst (src/legacy/App.jsx, MA-Ansicht) schrieb
--    st:"ok" unter der Toleranz — der Mitarbeiter bestätigte seine eigene
--    Ist-Zeit für den Lohn. trg_15z_app_state_ist_pruefung (20261030260000)
--    prüfte für das Mitarbeiterkonto nur das Feld « geprueft ».
--  · AUD-D07-G2-006 (S2) : public.kvs_ist (20261027020000) projiziert
--    state:ist → ist_zeiten ohne mitarbeiter_id und ohne ma_name ; die Policy
--    « ist_zeiten_eigene » und jeder Leser nach Person fanden die Zeile nicht.
--
-- WAS GESETZT WIRD.
--  ① app_state_ist_pruefung_garde : für eine Mitarbeiter-Sitzung (Schalter
--    scharf, wie bisher) wird eine Case abgelehnt (42501), die « st = ok »
--    NEU setzt oder mit geänderten von/bis behält. Alles andere unverändert.
--  ② kvs_ist_person(eintrag, daten) : die Person der Case — maId/name aus der
--    Case selbst (der Client schreibt sie seit diesem Lot), sonst die Zelle
--    des Wochenplans (blocks[bi].p[pi][d] : abgerechnet vor gemeldet, wie
--    effektiveZelle in src/lib/woche.js). Unbekannt → null (der Zweifel
--    erfindet keinen Link, kv_mitarbeiter_id).
--  ③ kvs_ist schreibt mitarbeiter_id und ma_name ; ein späterer Lauf ohne
--    Person löscht eine bekannte Person nicht (coalesce).
--
-- NICHT GEÄNDERT : Schreibregeln (app_state_ma_schreibregel), « geprueft »,
--   Meldung-Regel, Trigger-Reihenfolge (trg_15z), kv_spiegel_quellen, Parität.
--
-- Bank : src/__tests__/audit-g2/g2-ist-garde-pglite.test.js (rot ohne diese
--   Datei).
--
-- ROLLBACK (rejouable) : die Funktionen aus 20261030260000 (③ dort) und
--   20261027020000 (kvs_ist dort) erneut ausführen ;
--   drop function if exists public.kvs_ist_person(text, jsonb);
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.app_state_ist_pruefung_garde()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_ma     boolean;
  v_alt    jsonb;
  v_neu    jsonb;
  v_k      text;
  v_a      jsonb;
  v_b      jsonb;
  v_neu_an boolean := false;
begin
  if public.app_state_grundschluessel(new.key) <> 'state:ist' then return new; end if;
  -- hors session client (semis, service_role) : rien à juger
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  v_ma := public.app_state_ma_sitzung();
  if v_ma and not coalesce((select s.scharf from public.app_state_ma_schalter s limit 1), false) then return new; end if;
  begin
    v_alt := public.app_state_ma_json(case when tg_op = 'UPDATE' then old.value
                                           else (select s.value from public.app_state s where s.key = new.key) end);
    v_neu := public.app_state_ma_json(new.value);
  exception when others then return new;   -- trg_15 juge déjà la forme
  end;
  if jsonb_typeof(v_alt) is distinct from 'object' then v_alt := '{}'::jsonb; end if;
  if jsonb_typeof(v_neu) is distinct from 'object' then v_neu := '{}'::jsonb; end if;
  for v_k in select k from (select jsonb_object_keys(v_alt) k union select jsonb_object_keys(v_neu)) x loop
    v_a := case when jsonb_typeof(v_alt -> v_k) = 'object' then v_alt -> v_k end;
    v_b := case when jsonb_typeof(v_neu -> v_k) = 'object' then v_neu -> v_k end;
    continue when v_a is not distinct from v_b;
    if v_ma then
      if v_a is not null and jsonb_typeof(v_a -> 'geprueft') = 'object' then
        raise exception 'Keine Berechtigung — vom Lohn-Manager geprüfte Ist-Zeit ist für das Mitarbeiterkonto nur lesend (%)', v_k
          using errcode = '42501';
      end if;
      if v_b is not null and v_b ? 'geprueft' then
        raise exception 'Keine Berechtigung — die Prüfung setzt nur der Lohn-Manager (%)', v_k
          using errcode = '42501';
      end if;
      -- AUD-D07-G2-005 (04.11.2026) : le salarié DÉCLARE son Ist, il ne le
      -- libère pas. « ok » (= payé sur l'Ist) ne naît, ni ne survit à un
      -- changement d'heures, sous une session Mitarbeiter (R3.3 · F5 :
      -- seulement un profil sonder.ist_freigabe). Une case « ok » posée par
      -- la Dispo et laissée telle quelle (mêmes von/bis) reste lisible et
      -- réécrivable à l'identique.
      if v_b is not null and coalesce(v_b ->> 'st', '') = 'ok'
         and (v_a is null or coalesce(v_a ->> 'st', '') <> 'ok'
              or (v_a -> 'von') is distinct from (v_b -> 'von')
              or (v_a -> 'bis') is distinct from (v_b -> 'bis')) then
        raise exception 'Keine Berechtigung — Ist-Zeiten bestätigt nur die Einsatzleitung, nicht das Mitarbeiterkonto (%)', v_k
          using errcode = '42501';
      end if;
    else
      if v_b is not null and jsonb_typeof(v_b -> 'geprueft') = 'object'
         and (v_b -> 'geprueft') is distinct from (v_a -> 'geprueft')
         and not public.hat_recht('sonder.zeit_abrechnen') then
        raise exception 'Keine Berechtigung — die Prüfung der Ist-Zeit setzt nur, wer Zeiten abrechnet (%)', v_k
          using errcode = '42501';
      end if;
      -- La Meldung du Sakra/de l'équipe reste à côté de la correction : un
      -- profil ne l'écrit ni ne la change ; un écrivain qui l'omet la garde.
      if v_b is not null and (v_b -> 'meldung') is distinct from (v_a -> 'meldung') then
        if v_b ? 'meldung' then
          raise exception 'Keine Berechtigung — die Meldung von Sakra/Team bleibt, korrigiert wird daneben (%)', v_k
            using errcode = '42501';
        end if;
        v_neu := jsonb_set(v_neu, array[v_k], v_b || jsonb_build_object('meldung', v_a -> 'meldung'));
        v_neu_an := true;
      end if;
    end if;
  end loop;
  if v_neu_an then new.value := v_neu::text; end if;
  return new;
end $function$;
revoke all on function public.app_state_ist_pruefung_garde() from public, anon, authenticated;

-- ② ---------------------------------------------------------------------------
create or replace function public.kvs_ist_person(p_eintrag text, p_e jsonb, out mid uuid, out mname text)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_m    text[] := regexp_match(coalesce(p_eintrag, ''), '^(.*)_(\d+)_(\d+)_(\d+)$');
  v_w    jsonb;
  v_z    jsonb;
  v_id   text := nullif(btrim(coalesce(p_e ->> 'maId', '')), '');
  v_name text := nullif(btrim(coalesce(p_e ->> 'name', '')), '');
begin
  if (v_id is null or v_name is null) and v_m is not null then
    begin
      select public.app_state_ma_json(s.value) into v_w from public.app_state s where s.key = 'plan:week:' || v_m[1];
      v_z := v_w -> 'blocks' -> (v_m[2]::int) -> 'p' -> (v_m[4]::int) -> (v_m[3]::int);
      if jsonb_typeof(v_z) = 'array' then
        if nullif(btrim(coalesce(v_z ->> 2, '')), '') is not null then
          v_name := coalesce(v_name, btrim(v_z ->> 2));
          v_id := coalesce(v_id, nullif(btrim(coalesce(v_z ->> 5, '')), ''));
        else
          v_name := coalesce(v_name, nullif(btrim(coalesce(v_z ->> 1, '')), ''));
          v_id := coalesce(v_id, nullif(btrim(coalesce(v_z ->> 4, '')), ''));
        end if;
      end if;
    exception when others then null;   -- le doute ne fabrique pas de lien
    end;
  end if;
  mid := case when v_id is not null then public.kv_mitarbeiter_id(v_id) end;
  mname := v_name;
end $$;
revoke all on function public.kvs_ist_person(text, jsonb) from public, anon, authenticated;

-- ③ ---------------------------------------------------------------------------
create or replace function public.kvs_ist(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  c_spec   constant jsonb := '[{"teil": "", "pfad": [], "form": "objekt"}]';
  r        record;
  e        jsonb;
  v_schr   int := 0;
  v_weg    int := 0;
  v_fehler int := 0;
begin
  for r in
    with a as materialized (select * from public.kv4_teile(p_alt, c_spec)),
         n as materialized (select * from public.kv4_teile(p_neu, c_spec))
    select n.eintrag_id, n.daten, false as weg
      from n left join a on a.eintrag_id = n.eintrag_id
     where a.daten is distinct from n.daten
    union all
    select a.eintrag_id, null::jsonb, true
      from a where not exists (select 1 from n where n.eintrag_id = a.eintrag_id)
  loop
    if r.weg then
      delete from public.ist_zeiten
       where source_key = 'state:ist|' || r.eintrag_id and daten is not null
         and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    e := r.daten;
    begin
      insert into public.ist_zeiten as t
        (woche_tag, block_idx, tag_idx, pos_idx, mitarbeiter_id, ma_name, von, bis, status, motiv, plan_minuten, gemeldet_am, schicht_id, kv_rest, source_key, daten, kv_version)
      values
        ((regexp_match(r.eintrag_id, '^(.*)_(\d+)_(\d+)_(\d+)$'))[1], (regexp_match(r.eintrag_id, '^(.*)_(\d+)_(\d+)_(\d+)$'))[2]::int, (regexp_match(r.eintrag_id, '^(.*)_(\d+)_(\d+)_(\d+)$'))[3]::int, (regexp_match(r.eintrag_id, '^(.*)_(\d+)_(\d+)_(\d+)$'))[4]::int,
         (public.kvs_ist_person(r.eintrag_id, e)).mid, (public.kvs_ist_person(r.eintrag_id, e)).mname,
         nullif(e ->> 'von', ''), nullif(e ->> 'bis', ''),
         coalesce(nullif(e ->> 'st', ''), 'offen')::public.ist_status, nullif(e ->> 'motiv', ''),
         case when (e ->> 'plan') ~ '^-?[0-9]+$' then (e ->> 'plan')::int end,
         coalesce(public.kv_ts(e ->> 'ts'), now()),
         (select s.id from public.schichten s
           where s.source_key = 'plan:' || (regexp_match(r.eintrag_id, '^(.*)_(\d+)_(\d+)_(\d+)$'))[1] || ':b' || (regexp_match(r.eintrag_id, '^(.*)_(\d+)_(\d+)_(\d+)$'))[2] || ':t' || (regexp_match(r.eintrag_id, '^(.*)_(\d+)_(\d+)_(\d+)$'))[3]),
         case when jsonb_typeof(e) = 'object' then e - array['von','bis','st','motiv','plan','ts'] else '{}'::jsonb end, 'state:ist|' || r.eintrag_id, e, p_version)
      on conflict (woche_tag, block_idx, tag_idx, pos_idx) do update set
        von = excluded.von, bis = excluded.bis, status = excluded.status, motiv = excluded.motiv,
        mitarbeiter_id = coalesce(excluded.mitarbeiter_id, t.mitarbeiter_id), ma_name = coalesce(excluded.ma_name, t.ma_name),
        plan_minuten = excluded.plan_minuten, gemeldet_am = excluded.gemeldet_am,
        schicht_id = excluded.schicht_id, kv_rest = excluded.kv_rest, updated_at = now(), source_key = excluded.source_key, daten = excluded.daten, kv_version = excluded.kv_version
      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and t.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('ist', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;
  if p_neu is null or p_alt is null then
    delete from public.ist_zeiten t
     where left(t.source_key, 10) = 'state:ist|' and t.daten is not null
       and coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kv4_teile(p_neu, c_spec) n where 'state:ist|' || n.eintrag_id = t.source_key);
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_ist(text, text, bigint, text) from public, anon, authenticated;
