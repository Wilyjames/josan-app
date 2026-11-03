-- =============================================================================
-- PERF 03.11.2026 — DIE LESE-FORM DER ZEILEN (kv_zeilen_form) FOLGT EINER
-- SCHREIBUNG IN IHRER GRÖSSE : eine Fiche → eine Fiche, eine Liste → ein Durchgang.
-- =============================================================================
-- BEFUND (PGlite, gemessen ; Agent lies-zeile 20261103120800 BEFUND ③) :
--  trg_96_kv_zeilen_form baut bei JEDER Schreibung eines Schlüssels mit
--  lies_zeile.<d> = ein die GANZE Form neu (kv_zeilen_form_bauen) :
--  kv_zeilen_eintraege + kvl_form (kvl_ordnung, kvl_zusammensetzen mit
--  kvl_teil, je Element kv4_id / kv_zeilen_eid als SQL-Funktion, dann jsonb-
--  Vergleich des ganzen Werts) + kv_zeilen_abdruck (string_agg der GANZEN Liste,
--  sortiert, md5). Gemessen : dokumente 2,2 Mo / 295 Fiches 395 ms je Schreibung
--  (pg_stat_user_functions : kv_zeilen_form_bauen 3 052 ms für 8 Schreibungen) ;
--  notifv2 300 Ko 554 ms, 770 Ko 1 111 ms. Darum blieb lies_zeile.dokumente /
--  .notifv2 AUS. Ein sortierter md5 über alles lässt sich nicht nachführen.
--
-- WAS :
--  ① Abdruck v2 : « 2:<n>:<a>:<b> » — n Zeilen, a/b die Summen (mod 2^64) der
--    beiden Hälften von md5(teil ␟ id ␟ daten::text) je Zeile ; dieselbe
--    Zeichenkette je Zeile wie kv_zeilen_abdruck, dieselbe Auswahl (daten nicht
--    NULL, nicht JSON-null). Reihenfolge-unabhängig → eine Zeile ersetzen =
--    alte Summe − alt + neu. kv_zeilen_abdruck_wie(z, h) : v2, wenn h v2 ist,
--    sonst der alte md5 — eine Form von gestern bleibt lesbar (kein Rückfüllen
--    nötig, keine Lücke beim Einspielen).
--  ② kv_zeilen_form_bauen : Schnellweg für EINE Liste an der Wurzel (dokumente,
--    notifv2, msgs, …), wenn jedes Element ein Objekt mit nicht leerer,
--    einmaliger Kennung ist — dann ist die Zusammensetzung GENAU der Wert und
--    kvl_form gibt { o : { teil : Kennungen in Reihenfolge } } (leere Liste :
--    { o : {} }) : ein Durchgang über den Wert, ohne Zusammensetzen und
--    Vergleich. Sonst kvl_form wie bisher. Dazu h (v2), n wie bisher, und
--    l = octet_length des Werts (die Form weiss, zu welchem Text sie gehört).
--    Bewiesen (Bank perf-0311) : o, r, w, n IDENTISCH zur Form von
--    20261101570000 auf zufälligen Werten (auch unsauberen : doppelte ids, ohne
--    id, Skalare, Objekte, leer), Lese-Parität 0.
--  ③ kv_zeilen_form_trg : ist die liegende Form die des alten Werts (kv_version
--    = alte Version, l = Länge des alten Texts) und
--      · der Text ist gleich (nur die Version) → dieselbe Form ;
--      · dokument_setzen hat EINE Fiche gesetzt (dokument_teil_bewiesen,
--        20261103120900) und die Form ist « sauber » (genau o, h, n, l ; h v2)
--        → nur diese Fiche : o bleibt (ersetzt) bzw. + id (angehängt), n, h
--        nachgeführt (kv_zeilen_form_eine_fiche) ;
--    sonst ② (ganz). Ergebnis = ② auf dem neuen Wert (Bank : N Schreibungen,
--    Form inkrementell ≡ Form neu gebaut, Lese-Parität 0, kein Verlust).
--    Prüfungen der Version zuerst (kein Vergleich von 2 Mo, wenn sie sich ändert).
--  ④ kv_zeilen_lesen / kv_zeilen_lese_paritaet : vergleichen mit
--    kv_zeilen_abdruck_wie — sonst Wort für Wort wie 20261101570000.
--
-- Rechte : unverändert (keine Policy, kein GRANT an Clients ; die Lese-Tür wie
-- bisher). Daten : nichts gelöscht ; kein Schalter wird gesetzt.
-- REJOUABLE : create or replace.
-- ROLLBACK :
--   kv_zeilen_form_bauen, kv_zeilen_form_trg, kv_zeilen_lesen,
--   kv_zeilen_lese_paritaet aus 20261101570000 (create or replace) ;
--   dann select public.kv_zeilen_form_rueckfuellen(d) für jedes d mit
--   lies_zeile.<d> = ein (Formen v2 werden sonst als « abweichung » gelesen :
--   der Client nimmt den Blob — sicher, nur langsamer) ;
--   drop function if exists public.kv_zeilen_form_eine_fiche(public.kv_zeilen_domaenen, jsonb, text, bigint, text);
--   drop function if exists public.kv_zeilen_abdruck_wie(jsonb, text);
--   drop function if exists public.kv_zeilen_abdruck2(jsonb);
--   drop function if exists public.kv_zeilen_abdruck2_text(bigint, numeric, numeric);
--   drop function if exists public.kv_zeilen_zeile_hash(text, text, jsonb);
-- =============================================================================

-- ① --------------------------------------------------------------------------
create or replace function public.kv_zeilen_zeile_hash(p_t text, p_i text, p_d jsonb)
returns numeric[]
language sql
immutable
set search_path = public, pg_temp
as $$
  select array[('x' || substr(m, 1, 16))::bit(64)::bigint::numeric, ('x' || substr(m, 17, 16))::bit(64)::bigint::numeric]
    from (select md5(coalesce(p_t, '') || chr(31) || coalesce(p_i, '') || chr(31) || p_d::text) as m) x;
$$;
revoke all on function public.kv_zeilen_zeile_hash(text, text, jsonb) from public, anon, authenticated;

create or replace function public.kv_zeilen_abdruck2_text(p_n bigint, p_a numeric, p_b numeric)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select '2:' || coalesce(p_n, 0)::text
         || ':' || mod(mod(coalesce(p_a, 0), 18446744073709551616) + 18446744073709551616, 18446744073709551616)::text
         || ':' || mod(mod(coalesce(p_b, 0), 18446744073709551616) + 18446744073709551616, 18446744073709551616)::text;
$$;
revoke all on function public.kv_zeilen_abdruck2_text(bigint, numeric, numeric) from public, anon, authenticated;

-- Der Abdruck v2 einer Menge von Zeilen [{t, i, d}] (dieselbe Auswahl wie kv_zeilen_abdruck).
create or replace function public.kv_zeilen_abdruck2(p_z jsonb)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select public.kv_zeilen_abdruck2_text(count(*), sum(('x' || substr(y.m, 1, 16))::bit(64)::bigint), sum(('x' || substr(y.m, 17, 16))::bit(64)::bigint))
    from (select md5(coalesce(x ->> 't', '') || chr(31) || coalesce(x ->> 'i', '') || chr(31) || (x -> 'd')::text) as m
            from jsonb_array_elements(coalesce(p_z, '[]'::jsonb)) x
           where x -> 'd' is not null and jsonb_typeof(x -> 'd') <> 'null') y;
$$;
revoke all on function public.kv_zeilen_abdruck2(jsonb) from public, anon, authenticated;

-- Der Abdruck in der Art des Abdrucks h einer Form (v2 « 2:… », sonst der md5 von 20261101570000).
create or replace function public.kv_zeilen_abdruck_wie(p_z jsonb, p_h text)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when coalesce(p_h, '') like '2:%' then public.kv_zeilen_abdruck2(p_z) else public.kv_zeilen_abdruck(p_z) end;
$$;
revoke all on function public.kv_zeilen_abdruck_wie(jsonb, text) from public, anon, authenticated;

-- ② --------------------------------------------------------------------------
create or replace function public.kv_zeilen_form_bauen(p_key text, p_value text, p_dom public.kv_zeilen_domaenen)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  s    jsonb := p_dom.spec -> 0;
  v    jsonb;
  v_f  text;
  v_ok boolean;
  v_n  bigint;
  v_d  bigint;
  v_o  jsonb;
  v_a  numeric;
  v_b  numeric;
  z    jsonb;
begin
  -- Schnellweg : EINE Liste an der Wurzel, jedes Element ein Objekt mit nicht leerer, einmaliger Kennung
  -- (Kennung = ein Feld ; kv_zeilen_eid und kv4_id sind dann dieselbe) — die Zusammensetzung IST der Wert.
  if jsonb_typeof(p_dom.spec) = 'array' and jsonb_array_length(p_dom.spec) = 1 and s ->> 'form' = 'liste'
     and jsonb_array_length(coalesce(s -> 'pfad', '[]'::jsonb)) = 0 and s ->> 'teil' is not null
     and (s -> 'id' is null or jsonb_typeof(s -> 'id') in ('null', 'string')) then
    v := p_value::jsonb;
    if jsonb_typeof(v) = 'array' then
      v_f := coalesce(s ->> 'id', 'id');
      select coalesce(bool_and(jsonb_typeof(x) = 'object' and coalesce(x ->> v_f, '') <> ''), true),
             count(*), count(distinct x ->> v_f)
        into v_ok, v_n, v_d
        from jsonb_array_elements(v) x;
      if v_ok and v_n = v_d then
        select coalesce(jsonb_agg(y.i order by y.o), '[]'::jsonb),
               sum(('x' || substr(y.m, 1, 16))::bit(64)::bigint), sum(('x' || substr(y.m, 17, 16))::bit(64)::bigint)
          into v_o, v_a, v_b
          from (select t.o, t.x ->> v_f as i, md5((s ->> 'teil') || chr(31) || (t.x ->> v_f) || chr(31) || t.x::text) as m
                  from jsonb_array_elements(v) with ordinality t(x, o)) y;
        return jsonb_build_object('o', case when v_n = 0 then '{}'::jsonb else jsonb_build_object(s ->> 'teil', v_o) end,
                                  'h', public.kv_zeilen_abdruck2_text(v_n, v_a, v_b), 'n', v_n, 'l', octet_length(p_value));
      end if;
    end if;
  end if;
  -- Der Weg von 20261101570000 (kvl_form), mit dem Abdruck v2 und der Länge
  z := coalesce((select jsonb_agg(jsonb_build_object('t', t.teil, 'i', t.eintrag_id, 'd', t.daten))
                   from public.kv_zeilen_eintraege(p_value, p_dom.spec) t), '[]'::jsonb);
  return public.kvl_form(p_dom.spec, p_value::jsonb, z)
         || jsonb_build_object('h', public.kv_zeilen_abdruck2(z),
                               'n', (select count(*) from jsonb_array_elements(z) x where jsonb_typeof(x -> 'd') <> 'null'),
                               'l', octet_length(p_value));
end;
$$;
revoke all on function public.kv_zeilen_form_bauen(text, text, public.kv_zeilen_domaenen) from public, anon, authenticated;

-- ③ --------------------------------------------------------------------------
-- Die Form nach dokument_setzen (EINE Fiche, bewiesen) aus der Form des alten Werts ; NULL = nicht anwendbar.
create or replace function public.kv_zeilen_form_eine_fiche(p_dom public.kv_zeilen_domaenen, p_form jsonb,
                                                            p_key text, p_version bigint, p_value text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  s      jsonb := p_dom.spec -> 0;
  v_teil text;
  v_hat  text;
  v_neu  jsonb;
  v_alt  jsonb;
  v_ids  jsonb;
  v_n    bigint;
  v_a    numeric;
  v_b    numeric;
  hn     numeric[];
  ho     numeric[];
begin
  if jsonb_typeof(p_dom.spec) <> 'array' or jsonb_array_length(p_dom.spec) <> 1 or s ->> 'form' <> 'liste'
     or jsonb_array_length(coalesce(s -> 'pfad', '[]'::jsonb)) <> 0 or s ->> 'teil' is null
     or coalesce(s ->> 'id', 'id') <> 'id' then
    return null;
  end if;
  -- « sauber » : genau o, h (v2), n, l — der Schnellweg von ② hat sie gebaut
  if jsonb_typeof(p_form) <> 'object' or (select count(*) from jsonb_object_keys(p_form)) <> 4
     or not (p_form ? 'o' and p_form ? 'h' and p_form ? 'n' and p_form ? 'l')
     or coalesce(p_form ->> 'h', '') not like '2:%' then
    return null;
  end if;
  if not public.dokument_teil_bewiesen(p_key, p_version, p_value) then return null; end if;
  v_teil := nullif(current_setting('josan.dokument_teil', true), '');
  v_hat  := current_setting('josan.dokument_teil_hat_alt', true);
  v_neu  := nullif(current_setting('josan.dokument_teil_daten', true), '')::jsonb;
  if v_teil is null or jsonb_typeof(v_neu) is distinct from 'object' or coalesce(v_neu ->> 'id', '') <> v_teil then
    return null;
  end if;
  v_ids := coalesce(p_form -> 'o' -> (s ->> 'teil'), '[]'::jsonb);
  if jsonb_typeof(v_ids) <> 'array' then return null; end if;
  v_n := split_part(p_form ->> 'h', ':', 2)::bigint;
  v_a := split_part(p_form ->> 'h', ':', 3)::numeric;
  v_b := split_part(p_form ->> 'h', ':', 4)::numeric;
  if v_n is distinct from (p_form ->> 'n')::bigint or v_n <> jsonb_array_length(v_ids) then return null; end if;
  hn := public.kv_zeilen_zeile_hash(s ->> 'teil', v_teil, v_neu);
  if v_hat = 't' then
    -- ersetzt : die alte Fiche (dieselbe Kennung, jsonb gelesen) ist DIE Zeile der Summe
    v_alt := nullif(current_setting('josan.dokument_teil_alt', true), '')::jsonb;
    if jsonb_typeof(v_alt) is distinct from 'object' or coalesce(v_alt ->> 'id', '') <> v_teil or not (v_ids ? v_teil) then
      return null;
    end if;
    ho := public.kv_zeilen_zeile_hash(s ->> 'teil', v_teil, v_alt);
    v_a := v_a - ho[1] + hn[1];
    v_b := v_b - ho[2] + hn[2];
  elsif v_hat = 'f' then
    -- angehängt : die Kennung war nicht da (sonst wäre die Liste nicht mehr sauber)
    if v_ids ? v_teil then return null; end if;
    v_ids := v_ids || to_jsonb(v_teil);
    v_n := v_n + 1;
    v_a := v_a + hn[1];
    v_b := v_b + hn[2];
  else
    return null;
  end if;
  return jsonb_build_object('o', case when v_n = 0 then '{}'::jsonb else jsonb_build_object(s ->> 'teil', v_ids) end,
                            'h', public.kv_zeilen_abdruck2_text(v_n, v_a, v_b), 'n', v_n, 'l', octet_length(p_value));
exception when others then
  return null;   -- der ganze Weg (②)
end;
$$;
revoke all on function public.kv_zeilen_form_eine_fiche(public.kv_zeilen_domaenen, jsonb, text, bigint, text) from public, anon, authenticated;

create or replace function public.kv_zeilen_form_trg()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_dom  public.kv_zeilen_domaenen;
  v_f    public.kv_zeilen_form;
  v_form jsonb;
begin
  if tg_op = 'DELETE' then
    delete from public.kv_zeilen_form where schluessel = old.key;
    return null;
  end if;
  if new.key like 'demo:%' or not public.lies_zeile_irgendeins() then return null; end if;   -- AUS : nichts
  -- PERF 03.11.2026 : die Version zuerst (ändert sie sich, wird der Text nicht verglichen)
  if tg_op = 'UPDATE' and new.version is not distinct from old.version and new.value is not distinct from old.value then
    return null;
  end if;
  v_dom := public.kv_zeilen_domaene(new.key);
  if v_dom.domaene is null or not public.lies_zeile_an(v_dom.domaene) then return null; end if;
  begin
    if new.value is null then
      delete from public.kv_zeilen_form where schluessel = new.key;
    else
      -- PERF 03.11.2026 : die liegende Form ist die des alten Werts → nur nachführen, was sich änderte
      if tg_op = 'UPDATE' and old.value is not null then
        select * into v_f from public.kv_zeilen_form x where x.schluessel = new.key;
        if v_f.schluessel is not null and v_f.domaene = v_dom.domaene and v_f.kv_version is not distinct from old.version
           and jsonb_typeof(v_f.form) = 'object' and v_f.form ? 'l'
           and (v_f.form ->> 'l') = octet_length(old.value)::text then
          if octet_length(new.value) = octet_length(old.value) and new.value = old.value then
            v_form := v_f.form;
          else
            v_form := public.kv_zeilen_form_eine_fiche(v_dom, v_f.form, new.key, new.version, new.value);
          end if;
        end if;
      end if;
      if v_form is null then
        v_form := public.kv_zeilen_form_bauen(new.key, new.value, v_dom);
      end if;
      insert into public.kv_zeilen_form as f (schluessel, domaene, kv_version, form, updated_at)
      values (new.key, v_dom.domaene, new.version, v_form, now())
      on conflict (schluessel) do update
        set domaene = excluded.domaene, kv_version = excluded.kv_version, form = excluded.form, updated_at = now();
    end if;
  exception when others then
    -- nie eine Schreibung blockieren : ohne Form liest die Tür den KV (grund 'form')
    delete from public.kv_zeilen_form where schluessel = new.key;
  end;
  return null;
end;
$$;
revoke all on function public.kv_zeilen_form_trg() from public, anon, authenticated;

-- ④ --------------------------------------------------------------------------
create or replace function public.kv_zeilen_lesen(p_keys text[])
returns table (key text, value text, version bigint, am timestamptz, da boolean, quelle text, grund text)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  k      text;
  v_dom  public.kv_zeilen_domaenen;
  v_ver  bigint;
  v_am   timestamptz;
  v_leer boolean;
  f      public.kv_zeilen_form;
  v_z    jsonb;
begin
  if coalesce(cardinality(p_keys), 0) > 60 then
    raise exception 'kv_zeilen_lesen : zu viele Schluessel (%)', cardinality(p_keys) using errcode = '22023';
  end if;
  foreach k in array coalesce(p_keys, '{}'::text[]) loop
    if k is null then continue; end if;
    key := k; value := null; version := null; am := null; da := false; quelle := 'blob'; grund := null;
    if k like 'demo:%' then grund := 'demo'; return next; continue; end if;
    v_dom := public.kv_zeilen_domaene(k);
    if v_dom.domaene is null then grund := 'nicht_angemeldet'; return next; continue; end if;
    if not public.lies_zeile_an(v_dom.domaene) then grund := 'aus'; return next; continue; end if;
    -- DIESELBE Entscheidung wie die RLS des KV : verweigert → der heutige Weg (Part)
    if not public.app_state_lesbar(k) then grund := 'verweigert'; return next; continue; end if;
    select s.version, s.updated_at, s.value is null into v_ver, v_am, v_leer from public.app_state s where s.key = k;
    if not found or v_leer then grund := 'fehlt'; return next; continue; end if;
    select * into f from public.kv_zeilen_form x where x.schluessel = k;
    if f.schluessel is null or f.kv_version is distinct from v_ver then grund := 'form'; return next; continue; end if;
    select coalesce(jsonb_agg(jsonb_build_object('t', z.teil, 'i', z.eintrag_id, 'd', z.daten)), '[]'::jsonb) into v_z
      from public.kv_zeilen z where z.schluessel = k and z.daten is not null;
    -- PERF 03.11.2026 : der Abdruck in der Art der Form (v2 oder der md5 von gestern)
    if public.kv_zeilen_abdruck_wie(v_z, f.form ->> 'h') is distinct from (f.form ->> 'h') then grund := 'abweichung'; return next; continue; end if;
    value := public.kvl_zusammensetzen(v_dom.spec, v_z, true, f.form)::text;
    version := v_ver; am := v_am; da := true; quelle := 'zeilen'; grund := null;
    return next;
  end loop;
end;
$$;
comment on function public.kv_zeilen_lesen(text[]) is
  'K1-BAU-ZEILE-B (01.11.2026) : Lese-Tuer aus kv_zeilen + kv_zeilen_form, je Schluessel unter app_state_lesbar ; quelle zeilen oder blob (grund). PERF 03.11.2026 : Abdruck v2.';
revoke all on function public.kv_zeilen_lesen(text[]) from public, anon;
grant execute on function public.kv_zeilen_lesen(text[]) to authenticated, service_role;

create or replace function public.kv_zeilen_lese_paritaet(p_domaene text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_dom public.kv_zeilen_domaenen;
  z     record;
  f     public.kv_zeilen_form;
  v_zz  jsonb;
  v_n   int := 0; v_gl int := 0; v_abw int := 0; v_form int := 0; v_unl int := 0; v_r int := 0; v_w int := 0;
  v_bk  bigint := 0; v_bz bigint := 0;
begin
  select * into v_dom from public.kv_zeilen_domaenen d where d.domaene = p_domaene;
  if not found then
    raise exception 'kv_zeilen_lese_paritaet : Domaene unbekannt %', p_domaene using errcode = '22023';
  end if;
  for z in select a.key, a.value, a.version from public.app_state a
            where a.value is not null and a.key not like 'demo:%' and a.key ~ v_dom.muster loop
    v_n := v_n + 1;
    begin
      select * into f from public.kv_zeilen_form x where x.schluessel = z.key;
      if f.schluessel is null or f.kv_version is distinct from z.version then v_form := v_form + 1; continue; end if;
      select coalesce(jsonb_agg(jsonb_build_object('t', k.teil, 'i', k.eintrag_id, 'd', k.daten)), '[]'::jsonb) into v_zz
        from public.kv_zeilen k where k.schluessel = z.key and k.daten is not null;
      if public.kv_zeilen_abdruck_wie(v_zz, f.form ->> 'h') is distinct from (f.form ->> 'h') then v_abw := v_abw + 1; continue; end if;
      if f.form ? 'r' then v_r := v_r + 1; end if;
      if f.form ? 'w' then v_w := v_w + 1; end if;
      v_bk := v_bk + octet_length(z.value);
      v_bz := v_bz + octet_length(public.kvl_zusammensetzen(v_dom.spec, v_zz, true, f.form)::text);
      if public.kvl_zusammensetzen(v_dom.spec, v_zz, true, f.form) = z.value::jsonb then v_gl := v_gl + 1; else v_abw := v_abw + 1; end if;
    exception when others then
      v_unl := v_unl + 1;
    end;
  end loop;
  return jsonb_build_object('domaene', p_domaene, 'schluessel', v_n, 'gleich', v_gl, 'abweichend', v_abw,
    'form_fehlt', v_form, 'unlesbar', v_unl, 'mit_rest', v_r, 'ganz', v_w, 'bytes_kv', v_bk, 'bytes_zeilen', v_bz,
    'lies_zeile_an', public.lies_zeile_an(p_domaene), 'schreib_zeile_an', public.schreib_zeile_an(p_domaene));
end;
$$;
revoke all on function public.kv_zeilen_lese_paritaet(text) from public, anon, authenticated, service_role;
