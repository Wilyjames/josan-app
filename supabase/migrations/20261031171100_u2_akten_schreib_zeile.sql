-- =============================================================================
-- 20261031171100 · K1-UMZUG-U2 · state:akten — JEDE AKTE IHRE ZEILE,
-- auf dem KERN 20261031160000 (K1-UMZUG-U1, #43 6542012254).
-- =============================================================================
-- WARUM. state:akten = { eintraege: [ {nummer, …} ] } ; der einzige Schreiber
-- (projekte/repository.js#aktenRegisterSchreiben) schreibt den GANZEN Wert mit
-- dem CAS des Schlüssels (Deploy-Klassifikation : A ; Prod 7T 3/0/0). Die
-- Einträge tragen kein `id`, sondern `nummer` (AKTE-JJJJ-NNNN, Zähler getrennt
-- in dokumentation_nummernkreise) : die generische Tür des Kerns
-- (kv_zeilen_setzen, Einträge über `id`) passt nicht — diese Tür ist ihr
-- Zwilling für das Feld `nummer` unter dem Pfad `eintraege`.
--
-- WAS (auf dem Kern) :
--  ① Anmeldung in kv_zeilen_domaenen ; spec mit "id": "nummer" (Form wie
--     kv_lese_quellen 20261027060000).
--  ② akten_zeilen_setzen(p_key, p_aenderungen) — SECURITY INVOKER, Schalter
--     schreib_zeile.akten (Kern) ; Zeile gesperrt ; CAS je Zeile NUR über `alt`
--     (Deploy-Prüfung des Kerns ⑥) ; alles oder nichts ; Entfernen (neu null)
--     → {grund:'aus'} (der Rückzug bleibt bei seiner Geste, app_state_setzen_
--     mit_entfernen) ; die KV-Kopie wird mit den Rechten des Aufrufers
--     geschrieben (RLS, Wachen, Spiegel kvs_akten wie heute), die übrigen
--     Felder und Einträge zeichengenau ; Buchung kv_zeilen_buchen.
--  ③ akten_zeilen_paritaet() / akten_zeilen_rueckfuellen(p_anwenden) — der
--     Zählabgleich und das Rückfüllen KV → kv_zeilen über `nummer` (die des
--     Kerns lesen `id`). Nur Eigentümer bzw. service_role (Deploy).
--
-- KEIN RECHT ÄNDERT SICH. Kein Schalter wird gesetzt (Standard AUS).
-- ROLLBACK :
--   drop function if exists public.akten_zeilen_rueckfuellen(boolean);
--   drop function if exists public.akten_zeilen_paritaet();
--   drop function if exists public.akten_zeilen_setzen(text, jsonb);
--   delete from public.kv_zeilen_domaenen where domaene = 'akten';
-- =============================================================================

insert into public.kv_zeilen_domaenen (domaene, muster, spec, los)
values ('akten', '^state:akten$', '[{"teil": "", "pfad": ["eintraege"], "form": "liste", "id": "nummer"}]'::jsonb, 'U2')
on conflict (domaene) do update set muster = excluded.muster, spec = excluded.spec, los = excluded.los;

create or replace function public.akten_zeilen_setzen(p_key text, p_aenderungen jsonb)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
declare
  v_alt    text;
  v_db     bigint;
  v_sub    text;
  v_ver    bigint;
  a        jsonb;
  v_id     text;
  v_nt     text;
  v_nj     jsonb;
  v_ist    text;
  v_pos    bigint;
  v_ids    text[] := '{}';
  v_zeilen jsonb := '[]'::jsonb;
begin
  if p_key is distinct from 'state:akten' then
    raise exception 'akten_zeilen_setzen : Schlüssel nicht zugelassen (%)', p_key using errcode = '22023';
  end if;
  if not public.schreib_zeile_an('akten') then
    return jsonb_build_object('ok', false, 'grund', 'aus', 'domaene', 'akten');
  end if;
  if p_aenderungen is null or jsonb_typeof(p_aenderungen) <> 'array' or jsonb_array_length(p_aenderungen) = 0
     or jsonb_array_length(p_aenderungen) > 200 then
    raise exception 'akten_zeilen_setzen : 1 bis 200 Änderungen erwartet' using errcode = '22023';
  end if;
  select s.value, s.version into v_alt, v_db from public.app_state s where s.key = p_key for update;
  if not found or v_db is null then
    return jsonb_build_object('ok', false, 'grund', 'aus', 'domaene', 'akten', 'warum', 'kein_wert');
  end if;
  v_alt := coalesce(v_alt, '{}');
  if json_typeof(v_alt::json) <> 'object' then
    raise exception 'akten_zeilen_setzen : der Wert ist kein Objekt' using errcode = '22023';
  end if;
  select w::text into v_sub from json_each(v_alt::json) t(k, w) where k = 'eintraege' limit 1;
  v_sub := coalesce(v_sub, '[]');
  if json_typeof(v_sub::json) <> 'array' then
    raise exception 'akten_zeilen_setzen : eintraege ist keine Liste' using errcode = '22023';
  end if;

  for a in select * from jsonb_array_elements(p_aenderungen) loop
    v_id := coalesce(a ->> 'id', '');
    if coalesce(a ->> 'teil', '') <> '' or v_id = '' or v_id = any (v_ids) then
      raise exception 'akten_zeilen_setzen : teil leer, nummer gesetzt und einmalig erwartet' using errcode = '22023';
    end if;
    if jsonb_typeof(a -> 'neu') is distinct from 'string' then
      return jsonb_build_object('ok', false, 'grund', 'aus', 'domaene', 'akten', 'warum', 'entfernen', 'id', v_id);
    end if;
    v_nt := a ->> 'neu';
    v_nj := v_nt::jsonb;
    if jsonb_typeof(v_nj) <> 'object' or coalesce(v_nj ->> 'nummer', '') <> v_id then
      raise exception 'akten_zeilen_setzen : nummer des neuen Eintrags passt nicht' using errcode = '22023';
    end if;
    v_ist := null; v_pos := null;
    select e::text, o into v_ist, v_pos from json_array_elements(v_sub::json) with ordinality t(e, o)
     where json_typeof(e) = 'object' and e ->> 'nummer' = v_id order by o limit 1;
    if (v_ist is null) is distinct from (a -> 'alt' is null or jsonb_typeof(a -> 'alt') = 'null')
       or (v_ist is not null and v_ist::jsonb is distinct from (a -> 'alt')) then
      return jsonb_build_object('ok', false, 'grund', 'konflikt', 'teil', '', 'id', v_id);
    end if;
    -- die Liste zeichengenau neu nähen : die Stelle ersetzen, sonst anhängen
    select '[' || coalesce(string_agg(x.t, ',' order by x.o), '') || ']' into v_sub
      from (select case when o = v_pos then v_nt else e::text end as t, o
              from json_array_elements(v_sub::json) with ordinality t(e, o)
            union all
            select v_nt, 9223372036854775807 where v_pos is null) x;
    v_ids := v_ids || v_id;
    v_zeilen := v_zeilen || jsonb_build_array(jsonb_build_object('teil', '', 'id', v_id, 'daten', v_nj));
  end loop;

  update public.app_state s
     set value = public.kv_eintrag_text(v_alt, 'objekt', 'eintraege', v_sub), version = v_db + 1, updated_at = now()
   where s.key = p_key and s.version = v_db
  returning s.version into v_ver;
  if v_ver is null then
    raise exception 'akten_zeilen_setzen : KV-Kopie nicht geschrieben' using errcode = '42501';
  end if;
  return jsonb_build_object('ok', true, 'version', v_ver, 'domaene', 'akten',
    'zeilen', public.kv_zeilen_buchen(p_key, 'akten', v_zeilen, v_ver));
end;
$$;
revoke all on function public.akten_zeilen_setzen(text, jsonb) from public, anon;
grant execute on function public.akten_zeilen_setzen(text, jsonb) to authenticated, service_role;
comment on function public.akten_zeilen_setzen(text, jsonb) is
  'K1-UMZUG-U2 : state:akten Akte je Zeile (Kern kv_zeilen, CAS je Zeile ueber nummer), Schluessel gesperrt, KV-Kopie mit den Rechten des Aufrufers ; Schalter schreib_zeile.akten (20261031171100).';

create or replace function public.akten_zeilen_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with kv as (
    select e ->> 'nummer' as id, e as daten
      from public.app_state a, jsonb_array_elements(case when jsonb_typeof(a.value::jsonb -> 'eintraege') = 'array'
                                                         then a.value::jsonb -> 'eintraege' else '[]'::jsonb end) e
     where a.key = 'state:akten'),
  z as (select eintrag_id as id, daten from public.kv_zeilen where schluessel = 'state:akten' and daten is not null)
  select jsonb_build_object('domaene', 'akten',
    'kv_eintraege', (select count(*) from kv),
    'gleich', (select count(*) from kv join z using (id) where kv.daten = z.daten),
    'abweichend', (select count(*) from kv join z using (id) where kv.daten is distinct from z.daten),
    'fehlen_in_zeilen', (select count(*) from kv where not exists (select 1 from z where z.id = kv.id)),
    'zeilen', (select count(*) from z),
    'schalter', public.schreib_zeile_an('akten'))
$$;
revoke all on function public.akten_zeilen_paritaet() from public, anon, authenticated;
grant execute on function public.akten_zeilen_paritaet() to service_role;

create or replace function public.akten_zeilen_rueckfuellen(p_anwenden boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_gel int; v_neu int;
begin
  select count(*), count(*) filter (where not exists (select 1 from public.kv_zeilen k
           where k.schluessel = 'state:akten' and k.teil = '' and k.eintrag_id = e ->> 'nummer'))
    into v_gel, v_neu
    from public.app_state a, jsonb_array_elements(case when jsonb_typeof(a.value::jsonb -> 'eintraege') = 'array'
                                                       then a.value::jsonb -> 'eintraege' else '[]'::jsonb end) e
   where a.key = 'state:akten' and coalesce(e ->> 'nummer', '') <> '';
  if p_anwenden then
    insert into public.kv_zeilen (schluessel, teil, eintrag_id, domaene, daten)
    select 'state:akten', '', e ->> 'nummer', 'akten', e
      from public.app_state a, jsonb_array_elements(case when jsonb_typeof(a.value::jsonb -> 'eintraege') = 'array'
                                                         then a.value::jsonb -> 'eintraege' else '[]'::jsonb end) e
     where a.key = 'state:akten' and coalesce(e ->> 'nummer', '') <> ''
    on conflict do nothing;
  end if;
  return jsonb_build_object('domaene', 'akten', 'angewendet', p_anwenden, 'gelesen', v_gel, 'neu', v_neu, 'bereits', v_gel - v_neu);
end;
$$;
revoke all on function public.akten_zeilen_rueckfuellen(boolean) from public, anon, authenticated, service_role;
