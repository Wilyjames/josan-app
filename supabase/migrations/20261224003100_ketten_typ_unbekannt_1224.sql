-- =============================================================================
-- 20261224003100 · KETTEN : EIN UNBEKANNTER DOKUMENTTYP BEHÄLT SEINEN NAMEN NICHT (Auftrag COORD4, 24.12.2026, gefunden von ABNAHME-3)
-- VORHER (20261224000400, schon in beiden Datenbanken) : kennt die Stammdaten den Typ nicht, entscheidet das Wort ; ein harmloser Name (« Ersthelfer ») blieb stehen,
--   ein unbekanntes Wort wurde « Pflichtnachweis » ohne Datum.
-- NACHHER : unbekannter Typ = « Dokument » mit seinem Datum ; mit einem medizinischen Wort wie bisher « Pflichtnachweis » ohne Datum. Ein bekannter Typ : unverändert.
--   Vier Funktionen werden ersetzt (gleiche Namen, gleiche Rechte) ; keine Zeile wird angefasst. Bestehende Ketten folgen beim nächsten Schreiben von state:ketten ;
--   der alte Name steht dann 30 Tage in ketten_medizin_kopie_1224, wie bei 000400.
-- ZURÜCK : supabase/rollback/20261224003100_ketten_typ_unbekannt_1224_inverse.sql (die vier Funktionen von 000400, Wort für Wort).
-- BANK : src/__tests__/ketten-medizin-1224/ketten-medizin-pglite.test.js · NUR GESCHRIEBEN : COORD2 setzt sie. Zweimal spielbar.
-- =============================================================================

create or replace function public.ketten_medizin_geheim(p text)
returns boolean language sql immutable set search_path = '' as $$
  select coalesce(p, '') ~* 'untersuch|arzt|[äÄ]rzt|medizin|psych|tauglich|eignung|attest|krank|gesund|impf|befund|sehtest|h[öÖ]rtest|drogen|alkohol|blut|schwanger|behinder|reha\y|\yG\s?\d{2}\y|\yAU\y';
$$;

create or replace function public.kette_ohne_medizin(p jsonb, p_typen jsonb)
returns jsonb language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(p) is distinct from 'object' or p #>> '{kontext,quelle}' is distinct from 'nachweisLaeuftAb' or p #>> '{kontext,name}' = 'Pflichtnachweis' or e.g = false then p
              when e.g or public.ketten_medizin_geheim(p #>> '{kontext,name}') then jsonb_set(p, '{kontext}', (p -> 'kontext') || '{"name": "Pflichtnachweis", "frist": null}'::jsonb)
              else jsonb_set(p, '{kontext,name}', '"Dokument"'::jsonb) end
    from (select coalesce((p_typen ->> ('id:' || w.w))::boolean, (p_typen ->> ('dok:' || w.w))::boolean, (p_typen ->> ('name:' || lower(btrim(p #>> '{kontext,name}'))))::boolean) g
            from (select lower(btrim(coalesce(substring(p #>> '{kontext,objektId}' from '[^:|]*$'), ''))) w) w) e;
$$;

create or replace function public.ketten_medizin_bereinigen(p_schreiben boolean default false)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_wert text; v_neu text; v_l jsonb; v_t jsonb; r record; s record; w text;
  v_alt text[] := '{}'; v_ab text[] := '{}';   -- alte und neue Zeichenfolge, als JSON-Text
  v_namen integer := 0; v_kenn integer := 0; v_zeilen integer := 0; v_spiegel integer := 0; v_rest jsonb := '{}'::jsonb;
begin
  if p_schreiben then select a.value into v_wert from public.app_state a where a.key = 'state:ketten' for update;
  else select a.value into v_wert from public.app_state a where a.key = 'state:ketten'; end if;
  v_l := coalesce(nullif(v_wert, ''), '[]')::jsonb;
  if jsonb_typeof(v_l) <> 'array' then raise exception 'state:ketten ist keine Liste' using errcode = '22023'; end if;
  v_t := public.ketten_medizin_typen(v_l);
  for r in select x.k ->> 'id' id, x.k #> '{kontext,frist}' f, x.k #>> '{kontext,name}' n, x.k #>> '{kontext,objektId}' o from jsonb_array_elements(v_l) x(k)
            where jsonb_typeof(x.k) = 'object' and x.k #>> '{kontext,quelle}' = 'nachweisLaeuftAb'
              and (x.k #>> '{kontext,name}' in ('Pflichtnachweis', 'Dokument') or public.kette_ohne_medizin(x.k, v_t) is distinct from x.k)
            order by length(x.k ->> 'id') desc loop
    if coalesce(r.n, '') not in ('Pflichtnachweis', 'Dokument') then
      v_namen := v_namen + 1;
      if p_schreiben and r.id is not null then
        insert into public.ketten_medizin_kopie_1224 (alte_id, name, frist) values (r.id, r.n, r.f)
          on conflict (alte_id) do update set name = excluded.name, frist = excluded.frist, am = now();
      end if;
    end if;
    if r.id !~ '^[a-z_]+:nachweislaeuftab:.' or r.id ~ '^[a-z_]+:nachweislaeuftab:pflicht-' then continue; end if;
    v_kenn := v_kenn + 1;
    w := 'pflicht-' || public.ketten_kurz_hash(substring(r.id from '^[a-z_]+:nachweislaeuftab:(.+)$'));
    if p_schreiben then
      insert into public.ketten_medizin_kopie_1224 (alte_id, neue_id, alt_objekt, neu_objekt)
        values (r.id, split_part(r.id, ':', 1) || ':nachweislaeuftab:' || w, r.o, 'nachweisLaeuftAb:' || w)
        on conflict (alte_id) do update set neue_id = excluded.neue_id, alt_objekt = excluded.alt_objekt, neu_objekt = excluded.neu_objekt, am = now();
    end if;
    -- begrenzt durch « " » oder « : » : « dt-g2 » trifft nie « dt-g25 »
    v_alt := v_alt || btrim(to_jsonb(r.id)::text, '"'); v_ab := v_ab || (split_part(r.id, ':', 1) || ':nachweislaeuftab:' || w);
    if r.o is not null and r.o !~ '^nachweisLaeuftAb:pflicht-' then v_alt := v_alt || btrim(to_jsonb(r.o)::text, '"'); v_ab := v_ab || ('nachweisLaeuftAb:' || w); end if;
  end loop;

  -- « ->> 'id' » eines Spiegels ist seine Zeile : zuerst weg, dann neu, damit keine zwei stehen
  if to_regclass('public.planung_kv_eintraege') is not null then
    for s in select e.quelle, e.teil, e.eintrag_id, e.daten from public.planung_kv_eintraege e where e.quelle = 'state:ketten' loop
      v_neu := public.kette_ohne_medizin(s.daten, public.ketten_medizin_typen(jsonb_build_array(s.daten)))::text; w := s.eintrag_id;
      for i in 1 .. cardinality(v_alt) loop
        v_neu := replace(replace(v_neu, v_alt[i] || '"', v_ab[i] || '"'), v_alt[i] || ':', v_ab[i] || ':');
        if to_jsonb(w)::text = '"' || v_alt[i] || '"' then w := v_ab[i]; end if;
      end loop;
      if v_neu::jsonb is distinct from s.daten or w <> s.eintrag_id then
        v_spiegel := v_spiegel + 1;
        if p_schreiben then
          if w <> s.eintrag_id then delete from public.planung_kv_eintraege e where e.quelle = s.quelle and e.teil = s.teil and e.eintrag_id = w; end if;
          update public.planung_kv_eintraege e set eintrag_id = w, daten = v_neu::jsonb, updated_at = now() where e.quelle = s.quelle and e.teil = s.teil and e.eintrag_id = s.eintrag_id;
        end if;
      end if;
    end loop;
  end if;

  for s in select a.key, a.value from public.app_state a where a.key in ('state:ketten', 'state:koordination', 'state:notifv2') order by a.key loop
    if s.value is null then continue; end if;
    v_neu := s.value;
    if s.key = 'state:ketten' and v_namen > 0 then
      select jsonb_agg(public.kette_ohne_medizin(x.k, v_t) order by x.o)::text into v_neu from jsonb_array_elements(v_l) with ordinality x(k, o);
    end if;
    for i in 1 .. cardinality(v_alt) loop v_neu := replace(replace(v_neu, v_alt[i] || '"', v_ab[i] || '"'), v_alt[i] || ':', v_ab[i] || ':'); end loop;
    if v_neu = s.value then continue; end if;
    v_zeilen := v_zeilen + 1;
    if p_schreiben then
      perform v_neu::jsonb;   -- bleibt JSON, sonst bricht alles ab
      update public.app_state a set value = v_neu, version = coalesce(a.version, 0) + 1, updated_at = now() where a.key = s.key and a.value = s.value;
      if not found then raise exception 'Ein anderes Gerät war schneller — bitte noch einmal' using errcode = 'PT409'; end if;
    end if;
  end loop;

  -- wo eine alte Kennung noch steht (nur Schlüssel und Zahl)
  if cardinality(v_alt) > 0 then
    select coalesce(jsonb_object_agg(t.g, t.n), '{}'::jsonb) into v_rest from (
      select case when a.key like '%eventlog%' then 'verlauf' else a.key end g, count(*) n from public.app_state a
       where exists (select 1 from unnest(v_alt) u where position(u in a.value) > 0) group by 1) t;
  end if;
  return jsonb_build_object('geschrieben', p_schreiben, 'namen', v_namen, 'kennungen', v_kenn, 'zeilen', v_zeilen, 'spiegel', v_spiegel, 'alte_kennung_in', v_rest);
end;
$$;

create or replace function public.ketten_medizin_zuruecksetzen(p_schreiben boolean default false)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare s record; c record; k jsonb; l jsonb; v text; w text; a text; b text; v_namen integer := 0; v_kenn integer := 0; v_zeilen integer := 0; v_spiegel integer := 0;
begin
  if p_schreiben then
    perform set_config('ketten.medizin_zurueck', 'ja', true);
    perform 1 from public.app_state x where x.key in ('state:ketten', 'state:koordination', 'state:notifv2') order by x.key for update;
  end if;
  for s in select 1 o, x.key kv, null::text teil, null::text eid, x.value w from public.app_state x where x.key in ('state:ketten', 'state:koordination', 'state:notifv2') and x.value is not null
           union all select 2, e.quelle, e.teil, e.eintrag_id, e.daten::text from public.planung_kv_eintraege e where e.quelle = 'state:ketten' loop
    v := s.w; w := s.eid;
    for c in select * from public.ketten_medizin_kopie_1224 x where x.neue_id is not null loop
      if s.o = 1 and s.kv = 'state:ketten' and position(btrim(to_jsonb(c.neue_id)::text, '"') || '"' in v) > 0 then v_kenn := v_kenn + 1; end if;
      foreach a in array array['"', ':'] loop
        v := replace(v, c.neue_id || a, btrim(to_jsonb(c.alte_id)::text, '"') || a);
      end loop;
      if w = c.neue_id then w := c.alte_id; end if;
    end loop;
    if s.kv = 'state:ketten' and jsonb_typeof(v::jsonb) in ('array', 'object') then
      l := '[]'::jsonb;
      for k in select x.e from jsonb_array_elements(case when s.o = 1 then v::jsonb else jsonb_build_array(v::jsonb) end) with ordinality x(e, n) order by x.n loop
        select * into c from public.ketten_medizin_kopie_1224 x where x.alte_id = k ->> 'id';
        if found and k #>> '{kontext,quelle}' = 'nachweisLaeuftAb' then
          if c.alt_objekt is not null and k #>> '{kontext,objektId}' = c.neu_objekt then k := jsonb_set(k, '{kontext,objektId}', to_jsonb(c.alt_objekt)); end if;
          if c.name is not null and k #>> '{kontext,name}' in ('Pflichtnachweis', 'Dokument') then
            k := jsonb_set(k, '{kontext}', (k -> 'kontext') || jsonb_build_object('name', c.name, 'frist', c.frist)); if s.o = 1 then v_namen := v_namen + 1; end if;
          end if;
        end if;
        l := l || jsonb_build_array(k);
      end loop;
      if l is distinct from (case when s.o = 1 then v::jsonb else jsonb_build_array(v::jsonb) end) then v := (case when s.o = 1 then l else l -> 0 end)::text; end if;
    end if;
    if v = s.w and w is not distinct from s.eid then continue; end if;
    if s.o = 1 then
      v_zeilen := v_zeilen + 1;
      if p_schreiben then perform v::jsonb; update public.app_state x set value = v, version = coalesce(x.version, 0) + 1, updated_at = now() where x.key = s.kv; end if;
    else
      v_spiegel := v_spiegel + 1;
      if p_schreiben then
        if w <> s.eid then delete from public.planung_kv_eintraege e where e.quelle = s.kv and e.teil = s.teil and e.eintrag_id = w; end if;
        update public.planung_kv_eintraege e set eintrag_id = w, daten = v::jsonb, updated_at = now() where e.quelle = s.kv and e.teil = s.teil and e.eintrag_id = s.eid;
      end if;
    end if;
  end loop;
  if p_schreiben then perform set_config('ketten.medizin_zurueck', '', true); end if;
  return jsonb_build_object('geschrieben', p_schreiben, 'namen', v_namen, 'kennungen', v_kenn, 'zeilen', v_zeilen, 'spiegel', v_spiegel);
end;
$$;
