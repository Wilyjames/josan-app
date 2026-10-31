-- =============================================================================
-- 20261031171000 · K1-UMZUG-U2 · state:dokumente — JEDE FICHE IHRE ZEILE,
-- auf dem KERN 20261031160000 (K1-UMZUG-U1, #43 6542012254).
-- =============================================================================
-- WARUM. Prod 7 Tage (Deploy #43 6541757205) : dokumente 542 zusammengeführt /
-- 300 Abbrüche « kollision » auf 4 Konten. dokument_setzen schreibt EINE Fiche,
-- aber mit dem CAS der GANZEN Zeile (app_state.version) ; die Ausnahme CAS je
-- Fiche (EXT-28 D2, read_from["dokumente:cas"]="fiche", in Prod nicht gesetzt)
-- lässt Geburten, Ketten und jede Schreibung der ganzen Liste beim Schlüssel.
--
-- WAS (auf dem Kern, nicht daneben ; mit dokument_setzen verzahnt) :
--  ① Anmeldung der Domäne in kv_zeilen_domaenen (eine Zeile).
--  ② dokumente_zeilen_setzen(p_key, p_aenderungen) — SECURITY INVOKER. Je
--     Änderung {teil:'', id, alt, neu} :
--       · Schalter schreib_zeile.dokumente (Kern, schreib_zeile_an) AUS → {ok:false,
--         grund:'aus'} : der Client bleibt beim heutigen Weg, nichts geschrieben ;
--       · die Zeile des Schlüssels wird gesperrt (for update) : zwei Geräte
--         reihen sich, sie kollidieren nicht ;
--       · CAS JE ZEILE : die Fiche der KV-Kopie (erste ihrer id) = `alt`
--         (jsonb-gleich ; null = neu geboren, keine Fiche dieser id), oder —
--         wenn gesendet — `version` = Version der Zeile in kv_zeilen. Weicht
--         eine ab → {ok:false, grund:'konflikt', id} und NICHTS geschrieben ;
--       · `neu` = null (Entfernen) geht NICHT hier durch ({grund:'aus'}) : der
--         Rückzug hat seine Geste (dokumente_entfernen, Notbremse trg_19) ;
--       · jede Fiche geht durch dokument_setzen auf der AKTUELLEN Version :
--         dieselben Wachen (trg_15/16/19), dieselbe RLS, derselbe Spiegel-Teil
--         (josan.dokument_teil → kvs_dokumente nimmt nur diese Fiche) ;
--       · die Zeilen werden in kv_zeilen gebucht (kv_zeilen_buchen, Kern).
--     Antwort {ok, version, domaene, zeilen:[{teil,id,version}]}.
--
-- KEIN RECHT ÄNDERT SICH : INVOKER, die KV-Kopie schreibt dokument_setzen mit
-- den Rechten des Aufrufers. role_permissions, rechte_katalog, Policies :
-- unberührt. Kein Schalter wird gesetzt (Standard AUS).
-- REJOUABLE : on conflict do update, create or replace.
-- ROLLBACK :
--   drop function if exists public.dokumente_zeilen_setzen(text, jsonb);
--   delete from public.kv_zeilen_domaenen where domaene = 'dokumente';
-- =============================================================================

insert into public.kv_zeilen_domaenen (domaene, muster, spec, los)
values ('dokumente', '^state:dokumente$', '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb, 'U2')
on conflict (domaene) do update set muster = excluded.muster, spec = excluded.spec, los = excluded.los;

create or replace function public.dokumente_zeilen_setzen(p_key text, p_aenderungen jsonb)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
declare
  v_alt    text;
  v_cur    bigint;
  a        jsonb;
  v_id     text;
  v_nt     text;
  v_nj     jsonb;
  v_ist    text;
  v_zver   bigint;
  v_ids    text[] := '{}';
  v_texte  text[] := '{}';
  v_zeilen jsonb := '[]'::jsonb;
  v_res    jsonb;
  v_i      int;
begin
  if p_key is distinct from 'state:dokumente' then
    raise exception 'dokumente_zeilen_setzen : clé non admise (%)', p_key using errcode = '22023';
  end if;
  if not public.schreib_zeile_an('dokumente') then
    return jsonb_build_object('ok', false, 'grund', 'aus', 'domaene', 'dokumente');
  end if;
  if p_aenderungen is null or jsonb_typeof(p_aenderungen) <> 'array' or jsonb_array_length(p_aenderungen) = 0
     or jsonb_array_length(p_aenderungen) > 200 then
    raise exception 'dokumente_zeilen_setzen : 1 bis 200 Änderungen erwartet' using errcode = '22023';
  end if;

  -- Sperre auf die KV-Kopie, mit den Rechten des Aufrufers : die Geräte reihen sich am Server.
  select s.value, s.version into v_alt, v_cur from public.app_state s where s.key = p_key for update;
  if not found or v_cur is null then
    return jsonb_build_object('ok', false, 'grund', 'aus', 'domaene', 'dokumente', 'warum', 'kein_wert');
  end if;
  v_alt := coalesce(v_alt, '[]');
  if json_typeof(v_alt::json) <> 'array' then
    raise exception 'dokumente_zeilen_setzen : la clé ne porte pas une liste' using errcode = '22023';
  end if;

  -- Erst ALLE prüfen : eine im Konflikt → nichts geschrieben.
  for a in select * from jsonb_array_elements(p_aenderungen) loop
    v_id := coalesce(a ->> 'id', '');
    if coalesce(a ->> 'teil', '') <> '' or v_id = '' or v_id = any (v_ids) then
      raise exception 'dokumente_zeilen_setzen : teil leer, id gesetzt und einmalig erwartet' using errcode = '22023';
    end if;
    if jsonb_typeof(a -> 'neu') is distinct from 'string' then
      return jsonb_build_object('ok', false, 'grund', 'aus', 'domaene', 'dokumente', 'warum', 'entfernen', 'id', v_id);
    end if;
    v_nt := a ->> 'neu';
    v_nj := v_nt::jsonb;
    if jsonb_typeof(v_nj) <> 'object' or coalesce(v_nj ->> 'id', '') <> v_id then
      raise exception 'dokumente_zeilen_setzen : id des neuen Eintrags passt nicht' using errcode = '22023';
    end if;
    v_ist := null;
    select e::text into v_ist from json_array_elements(v_alt::json) with ordinality t(e, o)
     where json_typeof(e) = 'object' and e ->> 'id' = v_id order by o limit 1;
    if a ? 'version' and jsonb_typeof(a -> 'version') = 'number' then
      v_zver := public.kv_zeilen_basis(p_key, '', v_id);
      if v_zver is distinct from (a ->> 'version')::bigint then
        return jsonb_build_object('ok', false, 'grund', 'konflikt', 'teil', '', 'id', v_id, 'version', v_zver);
      end if;
    elsif (v_ist is null) is distinct from (a -> 'alt' is null or jsonb_typeof(a -> 'alt') = 'null')
       or (v_ist is not null and v_ist::jsonb is distinct from (a -> 'alt')) then
      return jsonb_build_object('ok', false, 'grund', 'konflikt', 'teil', '', 'id', v_id);
    end if;
    v_ids := v_ids || v_id;
    v_texte := v_texte || v_nt;
    v_zeilen := v_zeilen || jsonb_build_array(jsonb_build_object('teil', '', 'id', v_id, 'daten', v_nj));
  end loop;

  -- Dann jede Fiche durch die Tür von heute, auf der AKTUELLEN Version (Wachen, RLS, Spiegel-Teil).
  begin
    for v_i in 1 .. array_length(v_ids, 1) loop
      v_res := public.dokument_setzen(p_key, v_texte[v_i], v_cur);
      if not coalesce((v_res ->> 'ok')::boolean, false) then
        raise exception 'dokumente_zeilen_setzen : refusé' using errcode = 'U2K01';
      end if;
      v_cur := (v_res ->> 'version')::bigint;
    end loop;
  exception when sqlstate 'U2K01' then
    -- la RLS cache la ligne : le point de reprise annule les fiches déjà posées
    return jsonb_build_object('ok', false, 'grund', 'kollision', 'domaene', 'dokumente');
  end;

  return jsonb_build_object('ok', true, 'version', v_cur, 'domaene', 'dokumente',
    'zeilen', public.kv_zeilen_buchen(p_key, 'dokumente', v_zeilen, v_cur));
end;
$$;
revoke all on function public.dokumente_zeilen_setzen(text, jsonb) from public, anon;
grant execute on function public.dokumente_zeilen_setzen(text, jsonb) to authenticated, service_role;
comment on function public.dokumente_zeilen_setzen(text, jsonb) is
  'K1-UMZUG-U2 : state:dokumente Fiche je Zeile (Kern kv_zeilen, CAS je Zeile alt/version), Schluessel gesperrt, KV-Kopie ueber dokument_setzen auf der aktuellen Version (RLS/Wachen des Aufrufers) ; Schalter schreib_zeile.dokumente (20261031171000).';
