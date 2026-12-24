-- =============================================================================
-- 20261224000400 · KETTEN : EIN MEDIZINISCHER NACHWEIS HEISST « PFLICHTNACHWEIS » (Auftrag COORD4, 24.12.2026, gefunden von ABNAHME-3)
-- VORHER : « Erneuerung als Kette vorbereiten » schrieb in state:ketten den Namen der Untersuchung und die Person ; der Server gibt die ganze Zeile jedem Büroprofil
--   (auch der Einsatzleitung, ohne dokumente.medizinisch.select). Die Kennung der Kette endete auf den Typ (« …:dt-g25 »).
-- NACHHER, gleich mit dieser Datei : jedes Schreiben von state:ketten (auch einer alten App) legt « Pflichtnachweis » ohne Frist ab, nie den Namen. Ebenso im Spiegel
--   planung_kv_eintraege. Die Person bleibt. Ein Name, den niemand als harmlos kennt, gilt als medizinisch (dieselbe Liste wie 672000 und nachweisName.js).
-- NACHHER, NUR AUF AUFRUF : public.ketten_medizin_bereinigen() ZÄHLT (nichts geschrieben) ; public.ketten_medizin_bereinigen(true) räumt den Bestand auf : Namen und
--   Kennungen, in den Ketten und in den Aufgaben und Glocken, die auf sie zeigen. Die neue Kennung ist dieselbe, die die App rechnet (erneuerung.js, kurzHash) :
--   die offene Kette bleibt offen und wird wiedergefunden ; wer das Recht hat, liest den echten Namen weiter im Dossier der Person.
-- WARUM KEIN FILTER BEIM LESEN wie 672000 : die App liest state:ketten als ganze Zeile und schreibt sie ganz zurück. Ein beim Lesen verdeckter Name käme beim
--   nächsten Schreiben als echter Wert zurück. Was dort nie steht, kann niemand lesen, auch nicht im Spiegel, in der Sicherung oder über Realtime.
-- NICHT GEDECKT : das Verlaufsbuch (state:eventlog…) wird nie umgeschrieben ; es trägt alte Kennungen (keine Namen). Die Antwort des Aufräumens zählt sie.
--   Die Kennung ist ein kurzer Abdruck, kein Schloss : wer Person und alle Typen kennt, kann ihn durchprobieren.
-- REIHENFOLGE : erst die App (c4/h98-kette-medizin-1224) ausliefern, dann aufräumen ; eine alte App fände eine umbenannte offene Kette nicht wieder.
-- ZURÜCK : supabase/rollback/20261224000400_ketten_medizin_1224_inverse.sql (Namen, die schon ersetzt sind, kommen nicht zurück).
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

-- EINE KETTE, wie sie abgelegt werden darf. Alles andere kommt unverändert zurück.
create or replace function public.kette_ohne_medizin(p jsonb)
returns jsonb language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(p) = 'object' and p #>> '{kontext,quelle}' = 'nachweisLaeuftAb' and p #>> '{kontext,name}' is distinct from 'Pflichtnachweis'
                   and public.ketten_medizin_geheim(p #>> '{kontext,name}')
              then jsonb_set(p, '{kontext}', (p -> 'kontext') || '{"name": "Pflichtnachweis", "frist": null}'::jsonb) else p end;
$$;

create or replace function public.ketten_medizin_wache()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v jsonb; n jsonb;
begin
  if tg_table_name = 'planung_kv_eintraege' then new.daten := public.kette_ohne_medizin(new.daten); return new; end if;
  if new.value is null or position('nachweisLaeuftAb' in new.value) = 0 then return new; end if;
  begin v := new.value::jsonb; exception when others then return new; end;   -- kein JSON : nicht unsere Sache
  if jsonb_typeof(v) <> 'array' then return new; end if;
  select jsonb_agg(public.kette_ohne_medizin(x.k) order by x.o) into n from jsonb_array_elements(v) with ordinality x(k, o);
  if n is distinct from v then new.value := n::text; end if;
  return new;
end;
$$;
drop trigger if exists trg_12_ketten_medizin on public.app_state;
create trigger trg_12_ketten_medizin before insert or update of value on public.app_state
  for each row when (new.key in ('state:ketten', 'demo:state:ketten')) execute function public.ketten_medizin_wache();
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
  v_wert text; v_neu text; v_l jsonb; r record; s record; w text;
  v_alt text[] := '{}'; v_ab text[] := '{}';   -- alte und neue Zeichenfolge, als JSON-Text
  v_namen integer := 0; v_kenn integer := 0; v_zeilen integer := 0; v_spiegel integer := 0; v_rest jsonb := '{}'::jsonb;
begin
  if p_schreiben then select a.value into v_wert from public.app_state a where a.key = 'state:ketten' for update;
  else select a.value into v_wert from public.app_state a where a.key = 'state:ketten'; end if;
  v_l := coalesce(nullif(v_wert, ''), '[]')::jsonb;
  if jsonb_typeof(v_l) <> 'array' then raise exception 'state:ketten ist keine Liste' using errcode = '22023'; end if;
  for r in select x.k ->> 'id' id, x.k #>> '{kontext,name}' n, x.k #>> '{kontext,objektId}' o from jsonb_array_elements(v_l) x(k)
            where jsonb_typeof(x.k) = 'object' and x.k #>> '{kontext,quelle}' = 'nachweisLaeuftAb'
              and (x.k #>> '{kontext,name}' = 'Pflichtnachweis' or public.ketten_medizin_geheim(x.k #>> '{kontext,name}'))
            order by length(x.k ->> 'id') desc loop
    if r.n is distinct from 'Pflichtnachweis' then v_namen := v_namen + 1; end if;
    if r.id !~ '^[a-z_]+:nachweislaeuftab:.' or r.id ~ '^[a-z_]+:nachweislaeuftab:pflicht-' then continue; end if;
    v_kenn := v_kenn + 1;
    w := 'pflicht-' || public.ketten_kurz_hash(substring(r.id from '^[a-z_]+:nachweislaeuftab:(.+)$'));
    -- begrenzt durch « " » oder « : » : « dt-g2 » trifft nie « dt-g25 »
    v_alt := v_alt || btrim(to_jsonb(r.id)::text, '"'); v_ab := v_ab || (split_part(r.id, ':', 1) || ':nachweislaeuftab:' || w);
    if r.o is not null and r.o !~ '^nachweisLaeuftAb:pflicht-' then v_alt := v_alt || btrim(to_jsonb(r.o)::text, '"'); v_ab := v_ab || ('nachweisLaeuftAb:' || w); end if;
  end loop;

  -- « ->> 'id' » eines Spiegels ist seine Zeile : zuerst weg, dann neu, damit keine zwei stehen
  if to_regclass('public.planung_kv_eintraege') is not null then
    for s in select e.quelle, e.teil, e.eintrag_id, e.daten from public.planung_kv_eintraege e where e.quelle = 'state:ketten' loop
      v_neu := public.kette_ohne_medizin(s.daten)::text; w := s.eintrag_id;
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
      select jsonb_agg(public.kette_ohne_medizin(x.k) order by x.o)::text into v_neu from jsonb_array_elements(v_l) with ordinality x(k, o);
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

revoke all on function public.ketten_medizin_geheim(text) from public, anon, authenticated;
revoke all on function public.ketten_kurz_hash(text) from public, anon, authenticated;
revoke all on function public.kette_ohne_medizin(jsonb) from public, anon, authenticated;
revoke all on function public.ketten_medizin_wache() from public, anon, authenticated;
revoke all on function public.ketten_medizin_bereinigen(boolean) from public, anon, authenticated;
grant execute on function public.ketten_medizin_bereinigen(boolean) to service_role;
