-- =============================================================================
-- 20261224000400 · KETTEN : EIN MEDIZINISCHER NACHWEIS HEISST « PFLICHTNACHWEIS » (Auftrag COORD4, 24.12.2026, gefunden von ABNAHME-3)
-- VORHER : « Erneuerung als Kette vorbereiten » schrieb in state:ketten den Namen der Untersuchung und die Person ; der Server gibt die ganze Zeile jedem Büroprofil
--   (auch der Einsatzleitung, ohne dokumente.medizinisch.select). Die Kennung der Kette endete auf den Typ (« …:dt-g25 »).
-- NACHHER, gleich mit dieser Datei : jedes Schreiben von state:ketten (auch einer alten App) legt « Pflichtnachweis » ohne Frist ab, nie den Namen. Ebenso im Spiegel
--   planung_kv_eintraege. Die Person bleibt. Es entscheidet die Kategorie des Typs in den Stammdaten ; nur bei unbekanntem Typ das Wort.
-- NACHHER, NUR AUF AUFRUF : public.ketten_medizin_bereinigen() ZÄHLT (nichts geschrieben) ; public.ketten_medizin_bereinigen(true) räumt den Bestand auf : Namen und
--   Kennungen, in den Ketten und in den Aufgaben und Glocken, die auf sie zeigen. Die neue Kennung ist dieselbe, die die App rechnet (erneuerung.js, kurzHash) :
--   die offene Kette bleibt offen und wird wiedergefunden ; wer das Recht hat, liest den echten Namen weiter im Dossier der Person.
-- WARUM KEIN FILTER BEIM LESEN wie 672000 : die App liest state:ketten als ganze Zeile und schreibt sie ganz zurück. Ein beim Lesen verdeckter Name käme beim
--   nächsten Schreiben als echter Wert zurück. Was dort nie steht, kann niemand lesen, auch nicht im Spiegel, in der Sicherung oder über Realtime.
-- KOPIE : bevor ein Name ersetzt wird (Wache oder Aufräumen), steht er mit der alten Kennung in ketten_medizin_kopie_1224, geschlossen für alle Konten, nur für den Server.
--   public.ketten_medizin_zuruecksetzen() zählt, (true) stellt Namen, Fristen und Kennungen in den HEUTIGEN Zeilen wieder her ; was seither dazukam, bleibt.
--   Solange die Wache steht, ersetzt das nächste Schreiben die Namen wieder. Für ein dauerhaftes Zurück : erst die Umkehr, dann zurücksetzen.
--   Der Lauf « ketten-medizin-kopie-weg » löscht jede Kopie nach 30 Tagen (täglich 01:37 UTC).
-- NICHT GEDECKT : das Verlaufsbuch (state:eventlog…) wird nie umgeschrieben ; es trägt alte Kennungen (keine Namen). Die Antwort des Aufräumens zählt sie.
--   Die Kennung ist ein kurzer Abdruck, kein Schloss : wer Person und alle Typen kennt, kann ihn durchprobieren.
-- REIHENFOLGE : erst die App (c4/h98-kette-medizin-1224) ausliefern, dann aufräumen ; eine alte App fände eine umbenannte offene Kette nicht wieder.
-- ZURÜCK : supabase/rollback/20261224000400_ketten_medizin_1224_inverse.sql (die Kopie bleibt, solange sie Zeilen hat).
-- ZÄHLEN OHNE DIESE DATEI : docs/plan-1217/compte4/kette-medizin-1224-zaehlen.sql
-- BANK : src/__tests__/ketten-medizin-1224/ketten-medizin-pglite.test.js · NUR GESCHRIEBEN : COORD2 setzt sie. Zweimal spielbar.
-- =============================================================================

-- MED und HARMLOS aus nachweisName.js, eigene Kopie : die Umkehr von 672000 darf diese Wache nicht brechen.
create or replace function public.ketten_medizin_geheim(p text)
returns boolean language sql immutable set search_path = '' as $$
  select coalesce(p, '') ~* 'untersuch|arzt|[äÄ]rzt|medizin|psych|tauglich|eignung|attest|krank|gesund|impf|befund|sehtest|h[öÖ]rtest|drogen|alkohol|blut|schwanger|behinder|reha\y|\yG\s?\d{2}\y|\yAU\y'
      or coalesce(p, '') !~* 'schein|unterweisung|lehrgang|ausbildung|schulung|erste.?hilfe|bef[äÄ]hig|qualifikation|f[üÜ]hrer|zertifikat|ausweis|einweisung|pr[üÜ]fung|nachweis|sakra|sipo|bahnerder|bediener|posten|ersthelfer|brandschutz|stapler|kran\y|aufenthalt|erlaubnis|reisepass|\ypass\y|visum|visa\y|f[üÜ]hrungszeugnis|steuer|sozialversicherung|geburts|heirat|meldebescheinigung|vertrag|quittung|\ypsa\y';
$$;

-- kurzHash (src/modules/zwillingZustand/kurzHash.js) : FNV-1a, zweimal 32 Bit.
create or replace function public.ketten_kurz_hash(p text)
returns text language plpgsql immutable set search_path = '' as $$
declare h1 bigint := 2166136261; h2 bigint := 374761393; c integer; i integer;
begin
  for i in 1 .. length(p) loop
    c := ascii(substr(p, i, 1));
    h1 := ((h1 # c) * 16777619) & 4294967295; h2 := ((h2 # c) * 16777619) & 4294967295;
  end loop;
  return lpad(to_hex(h1), 8, '0') || lpad(to_hex(h2), 8, '0');
end;
$$;

-- DIE KATEGORIE DES TYPS ENTSCHEIDET, nicht das Wort (ABNAHME-3, 24.12.) : medizinisch oder ohne Kategorie = geheim (wie app_state_verwaltung_med_ids).
-- Der Typ : das Ende der Kennung (Typ, oder Dokument → sein Typ), sonst der Name. Nur wenn kein Typ passt, entscheidet das Wort.
-- Rendert { « id:… » | « dok:… » | « name:… » : geheim ? } für die gefragten Ketten ; state:verwaltung wird nur gelesen, wenn ein Name zu beurteilen ist.
drop function if exists public.kette_ohne_medizin(jsonb);
create or replace function public.ketten_medizin_typen(p_ketten jsonb)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare e text[]; v jsonb; r jsonb;
begin
  select array_agg(distinct lower(btrim(w))) into e from jsonb_array_elements(case when jsonb_typeof(p_ketten) = 'array' then p_ketten else '[]'::jsonb end) x(k),
    lateral (values (substring(x.k #>> '{kontext,objektId}' from '[^:|]*$')), (x.k #>> '{kontext,name}')) y(w)
   where x.k #>> '{kontext,quelle}' = 'nachweisLaeuftAb' and x.k #>> '{kontext,name}' is distinct from 'Pflichtnachweis' and btrim(coalesce(w, '')) <> '';
  if e is null then return '{}'::jsonb; end if;
  begin select a.value::jsonb into v from public.app_state a where a.key = 'state:verwaltung'; exception when others then v := null; end;
  if v is null or jsonb_typeof(v) <> 'object' then return '{}'::jsonb; end if;
  with t as (
    select lower(btrim(x.t ->> 'id')) id, lower(btrim(x.t ->> 'name')) n, coalesce(btrim(x.t ->> 'kategorie'), '') in ('', 'medizinisch') g
      from jsonb_array_elements(case when jsonb_typeof(v -> 'dokumentTypen') = 'array' then v -> 'dokumentTypen' else '[]'::jsonb end
                             || case when jsonb_typeof(v -> 'dokumentTypenPapierkorb') = 'array' then v -> 'dokumentTypenPapierkorb' else '[]'::jsonb end) x(t) where jsonb_typeof(x.t) = 'object'
  ), z as (
    select 'id:' || t.id s, t.g from t where t.id = any (e)
    union all select 'name:' || t.n, t.g from t where t.n = any (e)
    union all select 'dok:' || lower(d.d ->> 'id'), t.g from jsonb_array_elements(case when jsonb_typeof(v -> 'maDokumente') = 'array' then v -> 'maDokumente' else '[]'::jsonb end) d(d)
      join t on t.id = lower(btrim(d.d ->> 'typId')) where jsonb_typeof(d.d) = 'object' and lower(d.d ->> 'id') = any (e)
  ) select jsonb_object_agg(q.s, q.g) into r from (select z.s, bool_or(z.g) g from z where z.s is not null group by z.s) q;
  return coalesce(r, '{}'::jsonb);
end;
$$;

-- EINE KETTE, wie sie abgelegt werden darf. Alles andere kommt unverändert zurück.
create or replace function public.kette_ohne_medizin(p jsonb, p_typen jsonb)
returns jsonb language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(p) = 'object' and p #>> '{kontext,quelle}' = 'nachweisLaeuftAb' and p #>> '{kontext,name}' is distinct from 'Pflichtnachweis'
                   and coalesce((p_typen ->> ('id:' || e.w))::boolean, (p_typen ->> ('dok:' || e.w))::boolean, (p_typen ->> ('name:' || lower(btrim(p #>> '{kontext,name}'))))::boolean,
                                public.ketten_medizin_geheim(p #>> '{kontext,name}'))
              then jsonb_set(p, '{kontext}', (p -> 'kontext') || '{"name": "Pflichtnachweis", "frist": null}'::jsonb) else p end
    from (select lower(btrim(coalesce(substring(p #>> '{kontext,objektId}' from '[^:|]*$'), ''))) w) e;
$$;

create table if not exists public.ketten_medizin_kopie_1224 (
  alte_id text primary key, neue_id text, name text, frist jsonb, alt_objekt text, neu_objekt text, am timestamptz not null default now()
);
alter table public.ketten_medizin_kopie_1224 enable row level security;   -- keine Regel : kein Konto liest
revoke all on public.ketten_medizin_kopie_1224 from public, anon, authenticated;
grant select, insert, update, delete on public.ketten_medizin_kopie_1224 to service_role;
comment on table public.ketten_medizin_kopie_1224 is '20261224000400 : ersetzte Namen medizinischer Nachweise in state:ketten, für ein Zurück. Nur der Server ; nach 30 Tagen gelöscht.';
do $do$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('ketten_medizin_kopie_1224', 'betrieb', 'Z0 (24.12) : Kopie ersetzter Namen in state:ketten, 30 Tage, nur der Server.', null, 0) on conflict (tabelle) do nothing;
  end if;
end
$do$;

create or replace function public.ketten_medizin_wache()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v jsonb; n jsonb; t jsonb;
begin
  if coalesce(current_setting('ketten.medizin_zurueck', true), '') = 'ja' then return new; end if;   -- nur ketten_medizin_zuruecksetzen setzt das, für seine Transaktion
  if tg_table_name = 'planung_kv_eintraege' then new.daten := public.kette_ohne_medizin(new.daten, public.ketten_medizin_typen(jsonb_build_array(new.daten))); return new; end if;
  if new.value is null or position('nachweisLaeuftAb' in new.value) = 0 then return new; end if;
  begin v := new.value::jsonb; exception when others then return new; end;   -- kein JSON : nicht unsere Sache
  if jsonb_typeof(v) <> 'array' then return new; end if;
  t := public.ketten_medizin_typen(v);
  select jsonb_agg(public.kette_ohne_medizin(x.k, t) order by x.o) into n from jsonb_array_elements(v) with ordinality x(k, o);
  if n is distinct from v then
    new.value := n::text;
    if new.key = 'state:ketten' then
      insert into public.ketten_medizin_kopie_1224 (alte_id, name, frist)
        select distinct on (x.k ->> 'id') x.k ->> 'id', x.k #>> '{kontext,name}', x.k #> '{kontext,frist}' from jsonb_array_elements(v) x(k)
         where x.k ->> 'id' is not null and public.kette_ohne_medizin(x.k, t) is distinct from x.k on conflict (alte_id) do nothing;
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists trg_12_ketten_medizin on public.app_state;
create trigger trg_12_ketten_medizin before insert or update of value on public.app_state
  for each row when (new.key in ('state:ketten', 'demo:state:ketten')) execute function public.ketten_medizin_wache();
-- Die Probe (dokumente_wache_probe) folgt den BEFORE-UPDATE-Auslösern von app_state, wie nach 20261113432980.
do $do$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$do$;
do $do$
begin
  if to_regclass('public.planung_kv_eintraege') is null then return; end if;
  drop trigger if exists trg_12_ketten_medizin on public.planung_kv_eintraege;
  create trigger trg_12_ketten_medizin before insert or update of daten on public.planung_kv_eintraege
    for each row when (new.quelle in ('state:ketten', 'demo:state:ketten')) execute function public.ketten_medizin_wache();
end
$do$;

-- DER BESTAND. Ohne Argument : nur zählen. Keine Namen in der Antwort.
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
              and (x.k #>> '{kontext,name}' = 'Pflichtnachweis' or public.kette_ohne_medizin(x.k, v_t) is distinct from x.k)
            order by length(x.k ->> 'id') desc loop
    if r.n is distinct from 'Pflichtnachweis' then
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
comment on function public.ketten_medizin_bereinigen(boolean) is '20261224000400 : ohne true nur zählen ; mit true Namen und Kennungen medizinischer Nachweise in Ketten, Aufgaben und Glocken ersetzen. Antwort ohne Namen.';

-- ZURÜCK, aus der Kopie. Hängt an keinem Helfer oben : läuft auch nach der Umkehr.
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
          if c.name is not null and k #>> '{kontext,name}' = 'Pflichtnachweis' then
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

create or replace function public.ketten_medizin_kopie_weg(p_jetzt timestamptz default now())
returns integer language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  delete from public.ketten_medizin_kopie_1224 where am < p_jetzt - interval '30 days'; get diagnostics n = row_count; return n;
end;
$$;
do $job$
begin
  if to_regprocedure('cron.schedule(text,text,text)') is not null then
    perform cron.schedule('ketten-medizin-kopie-weg', '37 1 * * *', $c$ select public.ketten_medizin_kopie_weg() $c$);
  else
    raise notice 'pg_cron fehlt — Lauf « ketten-medizin-kopie-weg » von Hand einplanen, sonst bleibt die Kopie länger als 30 Tage.';
  end if;
end
$job$;

revoke all on function public.ketten_medizin_zuruecksetzen(boolean) from public, anon, authenticated;
revoke all on function public.ketten_medizin_kopie_weg(timestamptz) from public, anon, authenticated;
grant execute on function public.ketten_medizin_zuruecksetzen(boolean), public.ketten_medizin_kopie_weg(timestamptz) to service_role;
revoke all on function public.ketten_medizin_geheim(text) from public, anon, authenticated;
revoke all on function public.ketten_kurz_hash(text) from public, anon, authenticated;
revoke all on function public.ketten_medizin_typen(jsonb) from public, anon, authenticated;
revoke all on function public.kette_ohne_medizin(jsonb, jsonb) from public, anon, authenticated;
revoke all on function public.ketten_medizin_wache() from public, anon, authenticated;
revoke all on function public.ketten_medizin_bereinigen(boolean) from public, anon, authenticated;
grant execute on function public.ketten_medizin_bereinigen(boolean) to service_role;
