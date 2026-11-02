-- =============================================================================
-- 20261031171400 · K1-UMZUG-U2 · EIGENE TÜR MARKIERT, akten nach Deploy-Review
-- zu 463a148bb (Befunde 5 und 6) und KERN v2 570335a56 ⑨. Ersetzt die
-- Funktionen von 20261031171100 (jene Datei bleibt unverändert).
-- =============================================================================
-- BEFUND 6 (LOW-MED). Durch die Anmeldung stand die generische Tür
-- kv_zeilen_setzen auch für dokumente und akten offen (Entfernen an
-- dokument_setzen / dokumente_entfernen vorbei ; akten ignoriert "id":"nummer"
-- → Doppel). JETZT :
--  · kv_zeilen_domaenen.tuer (text, null = die generische Tür des Kerns) —
--    `add column if not exists`, damit der KERN (U1, Spalte `tuer` angekündigt)
--    dieselbe Spalte setzen kann ; dokumente → 'dokumente_zeilen_setzen',
--    akten → 'akten_zeilen_setzen'. Die generische Tür lehnt Domänen mit
--    eigener Tür ab, sobald der KERN die Spalte liest (U1) — bis dahin ruft
--    der Client sie für diese Domänen nie (lib/zeilenListeTuer.js : rpc der Domäne).
--  · akten : das id-Feld kommt aus der Anmeldung (spec->0->>'id', Rückfall
--    nummer) — in der Tür, im Zählabgleich und im Rückfüllen.
-- BEFUND 5 (MED). akten_zeilen_setzen bucht den GESPEICHERTEN Text und gibt die
-- von einem Auslöser umgeschriebenen Einträge zurück (`umgeschrieben`).
-- KERN v2 ⑨ : die Tür öffnet die Buchung (josan.kv_zeilen_tuer = txid).
-- KEIN RECHT ÄNDERT SICH, kein Schalter wird gesetzt.
-- ROLLBACK : die Funktionen aus 20261031171100 wieder einspielen ;
--   update public.kv_zeilen_domaenen set tuer = null where domaene in ('dokumente', 'akten');
-- =============================================================================

alter table public.kv_zeilen_domaenen add column if not exists tuer text;
comment on column public.kv_zeilen_domaenen.tuer is
  'K1-UMZUG-U2 : die eigene Schreib-Tuer der Domaene (Funktionsname) ; null = die generische kv_zeilen_setzen des Kerns.';
update public.kv_zeilen_domaenen set tuer = 'dokumente_zeilen_setzen' where domaene = 'dokumente';
update public.kv_zeilen_domaenen set tuer = 'akten_zeilen_setzen' where domaene = 'akten';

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
  v_texte  text[] := '{}';
  v_zeilen jsonb;
  v_um     jsonb;
  v_idf    text;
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
  -- Befund 6 : das id-Feld aus der Anmeldung (spec->0->>'id'), sonst nummer
  v_idf := coalesce(nullif((public.kv_zeilen_domaene(p_key)).spec -> 0 ->> 'id', ''), 'nummer');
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
    if jsonb_typeof(v_nj) <> 'object' or coalesce(v_nj ->> v_idf, '') <> v_id then
      raise exception 'akten_zeilen_setzen : nummer des neuen Eintrags passt nicht' using errcode = '22023';
    end if;
    v_ist := null; v_pos := null;
    select e::text, o into v_ist, v_pos from json_array_elements(v_sub::json) with ordinality t(e, o)
     where json_typeof(e) = 'object' and e ->> v_idf = v_id order by o limit 1;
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
    v_ids := array_append(v_ids, v_id);
    v_texte := array_append(v_texte, v_nt);
  end loop;

  update public.app_state s
     set value = public.kv_eintrag_text(v_alt, 'objekt', 'eintraege', v_sub), version = v_db + 1, updated_at = now()
   where s.key = p_key and s.version = v_db
  returning s.version into v_ver;
  if v_ver is null then
    raise exception 'akten_zeilen_setzen : KV-Kopie nicht geschrieben' using errcode = '42501';
  end if;
  -- Befund 5 : der GESPEICHERTE Text jedes Eintrags (eine Lesung) — gebucht, die umgeschriebenen zurück
  select coalesce(jsonb_agg(jsonb_build_object('teil', '', 'id', g.id, 'daten', g.e) order by g.n), '[]'::jsonb),
         coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'text', g.txt) order by g.n)
                    filter (where g.e is distinct from g.gesendet), '[]'::jsonb)
    into v_zeilen, v_um
    from (select c.id, c.n, c.neu::jsonb as gesendet, s.e, s.txt
            from unnest(v_ids, v_texte) with ordinality c(id, neu, n)
            left join (select distinct on (t.e ->> v_idf) t.e ->> v_idf as id, t.e::jsonb as e, t.e::text as txt
                         from public.app_state a2,
                              json_array_elements(coalesce(a2.value::json -> 'eintraege', '[]'::json)) with ordinality t(e, o)
                        where a2.key = p_key and json_typeof(t.e) = 'object' and (t.e ->> v_idf) = any (v_ids)
                        order by t.e ->> v_idf, t.o) s on s.id = c.id) g;
  perform set_config('josan.kv_zeilen_tuer', txid_current()::text, true);   -- KERN v2 ⑨ : nur diese Tür bucht
  return jsonb_build_object('ok', true, 'version', v_ver, 'domaene', 'akten',
    'zeilen', public.kv_zeilen_buchen(p_key, 'akten', v_zeilen, v_ver), 'umgeschrieben', v_um);
end;
$$;
revoke all on function public.akten_zeilen_setzen(text, jsonb) from public, anon;
grant execute on function public.akten_zeilen_setzen(text, jsonb) to authenticated, service_role;
comment on function public.akten_zeilen_setzen(text, jsonb) is
  'K1-UMZUG-U2 : state:akten Akte je Zeile (Kern kv_zeilen, CAS je Zeile ueber das id-Feld der Anmeldung (nummer)), Schluessel gesperrt, KV-Kopie mit den Rechten des Aufrufers ; Schalter schreib_zeile.akten (20261031171400).';


create or replace function public.akten_zeilen_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with f as (select coalesce(nullif(d.spec -> 0 ->> 'id', ''), 'nummer') idf, coalesce(d.spec -> 0 -> 'pfad' ->> 0, 'eintraege') pfad
               from public.kv_zeilen_domaenen d where d.domaene = 'akten'),
  kv as (
    select e ->> f.idf as id, e as daten
      from f, public.app_state a, jsonb_array_elements(case when jsonb_typeof(a.value::jsonb -> f.pfad) = 'array'
                                                            then a.value::jsonb -> f.pfad else '[]'::jsonb end) e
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
  v_gel int; v_neu int; v_idf text; v_pfad text;
begin
  select coalesce(nullif(d.spec -> 0 ->> 'id', ''), 'nummer'), coalesce(d.spec -> 0 -> 'pfad' ->> 0, 'eintraege')
    into v_idf, v_pfad from public.kv_zeilen_domaenen d where d.domaene = 'akten';
  v_idf := coalesce(v_idf, 'nummer'); v_pfad := coalesce(v_pfad, 'eintraege');
  select count(*), count(*) filter (where not exists (select 1 from public.kv_zeilen k
           where k.schluessel = 'state:akten' and k.teil = '' and k.eintrag_id = e ->> v_idf))
    into v_gel, v_neu
    from public.app_state a, jsonb_array_elements(case when jsonb_typeof(a.value::jsonb -> v_pfad) = 'array'
                                                       then a.value::jsonb -> v_pfad else '[]'::jsonb end) e
   where a.key = 'state:akten' and coalesce(e ->> v_idf, '') <> '';
  if p_anwenden then
    insert into public.kv_zeilen (schluessel, teil, eintrag_id, domaene, daten)
    select 'state:akten', '', e ->> v_idf, 'akten', e
      from public.app_state a, jsonb_array_elements(case when jsonb_typeof(a.value::jsonb -> v_pfad) = 'array'
                                                         then a.value::jsonb -> v_pfad else '[]'::jsonb end) e
     where a.key = 'state:akten' and coalesce(e ->> v_idf, '') <> ''
    on conflict do nothing;
  end if;
  return jsonb_build_object('domaene', 'akten', 'angewendet', p_anwenden, 'gelesen', v_gel, 'neu', v_neu, 'bereits', v_gel - v_neu);
end;
$$;
revoke all on function public.akten_zeilen_rueckfuellen(boolean) from public, anon, authenticated, service_role;
