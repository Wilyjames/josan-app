-- =============================================================================
-- 20261223500000 · FALSCHE FAKTEN « LN fehlt » SCHLIESSEN, WENN DER LN DA IST (A1-WOCHENPLAN, 24.12.2026 ; Auftrag COORD4 ; gemessen von ABNAHME-3)
-- VORHER : wer das LN-Postfach öffnete, schrieb je Kasten « LN fehlt », auch für einen LN, der schon da war und nur noch geprüft wird.
--   Die App von heute (Zeile mit daten.nr) schreibt das nicht mehr und zeigt die alten Zeilen nicht mehr ; in der Bank bleiben sie offen, bis derselbe Melder das Postfach öffnet.
-- NACHHER : eine offene alte Zeile (Herkunft ln_postfach_radar, Regel ln_fehlt, OHNE daten.nr) schließt sich nur, wenn ALLES zutrifft :
--   · ihr Kasten (Woche und Platz, dieselbe Kennung wie in der App) steht im Plan, und ihre Frist liegt in dieser Woche ;
--   · JEDE Schicht dieses Kastens bis heute, die nicht storniert ist, hat ihren LN : abgegeben mit Datei, oder geprüft, oder ein unterschriebenes Dokument dieser Schicht ;
--   · der LN eines Tages ist nicht abgelehnt. Mindestens eine solche Schicht muss es geben.
--   Im Zweifel bleibt die Zeile offen. Eine Schicht von morgen zählt nicht : ihr LN kann noch nicht fehlen.
-- NICHTS WIRD GELÖSCHT : der Fakt bleibt, geschlossen ; id und Melder stehen in zwilling_fakt_bereinigt_500, damit die Umkehr genau diese wieder öffnet.
-- ERST NACH DER APP EINSPIELEN (c289cf04a39), sonst schreibt das nächste alte Gerät sie neu. Zweimal spielbar. Zahl vorher und nachher : NOTICE.
-- ZURÜCK : supabase/rollback/20261223500000_ln_fehlt_falsche_schliessen_1224_inverse.sql
-- BANK : src/__tests__/a1-ln-fehlt-1224/falsche-schliessen-pglite.test.js · NUR GESCHRIEBEN : COORD2 setzt sie.
-- =============================================================================
create table if not exists public.zwilling_fakt_bereinigt_500 (
  fakt_id text primary key,   -- wie zwilling_fakten.id ; ohne Fremdschlüssel, wie zwilling_fakt_bereinigt_675
  melder  uuid[] not null,
  am      timestamptz not null default now()
);
comment on table public.zwilling_fakt_bereinigt_500 is '24.12.2026 : von 20261223500000 geschlossene Fakten « LN fehlt », für die Umkehr. Nur über Migration.';
alter table public.zwilling_fakt_bereinigt_500 enable row level security;
revoke all on table public.zwilling_fakt_bereinigt_500 from public, anon, authenticated;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('zwilling_fakt_bereinigt_500', 'betrieb', '24.12. : welche Fakten « LN fehlt » 500000 geschlossen hat; nur für die Umkehr.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;

do $do$
declare
  v_heute date := (now() at time zone 'Europe/Berlin')::date;
  v_docs jsonb; v_vor int; v_zu int; v_ids text[] := '{}'; v_treffer text[];
  k record; i int; h1 bigint; h2 bigint; c int; v_ref text;
begin
  begin select a.value::jsonb into v_docs from public.app_state a where a.key = 'state:dokumente'; exception when others then v_docs := null; end;
  if jsonb_typeof(v_docs) is distinct from 'array' then v_docs := '[]'::jsonb; end if;
  select count(*) into v_vor from public.zwilling_fakten z
   where z.offen and z.quelle = 'assistent' and z.herkunft = 'ln_postfach_radar' and z.regel = 'ln_fehlt' and not (z.daten ? 'nr');

  for k in
    with ln as materialized (   -- was wirklich abgegeben ist : nur ein Tag (0 bis 6), nie die Bestätigung « box »
      select n.eintrag_id, substring(n.eintrag_id from '^(.*)\|[0-6]$') as kasten, n.st, n.daten,
             (n.st = 'geprueft' or n.st in ('hochgeladen', 'digital', 'whatsapp', 'excel')
                and (coalesce(btrim(n.file_id), '') <> '' or jsonb_typeof(n.daten -> 'dateien') = 'array' and jsonb_array_length(n.daten -> 'dateien') > 0)) as da
        from public.ln_kv_nachweise n
       where n.quelle = 'state:ln' and n.eintrag_id ~ '\|\d+\|[0-6]$'
    ), doku as materialized (   -- ein unterschriebenes Dokument, Schicht für Schicht
      select distinct x.sid from jsonb_array_elements(v_docs) d(e),
             lateral jsonb_array_elements_text(case when jsonb_typeof(d.e -> 'sids') = 'array' then d.e -> 'sids' else '[]'::jsonb end) x(sid)
       where jsonb_typeof(d.e) = 'object' and d.e ->> 'zustand' in ('unterschrieben', 'zurück erhalten') and not public.netz_plan_js_wahr(d.e -> 'deletedAt') and x.sid <> ''
         and d.e ->> 'vorlage' like 'LNW-%'
    ), tag as (
      select w.kopf ->> 'tag' || '|' || b.block_index as kasten, w.monday, s.wochentag as d, w.monday + s.wochentag as datum,
             public.netz_plan_sid(to_jsonb(s.sid), w.kopf ->> 'tag', b.block_index, s.wochentag) as sid
        from public.plan_wochen w
        join public.plan_bloecke b on b.woche_id = w.id
        join public.schichten s on s.block_id = b.id
       where w.deleted_at is null and coalesce(w.kopf ->> 'tag', '') <> '' and s.wochentag between 0 and 6 and w.monday + s.wochentag <= v_heute
         and jsonb_typeof(s.roh) = 'array'
         and (public.netz_plan_js_wahr(s.roh -> 0) or public.netz_plan_js_wahr(s.roh -> 1) or public.netz_plan_js_wahr(s.roh -> 2)
              or jsonb_typeof(b.kasten -> 't') = 'array' and public.netz_plan_js_wahr(b.kasten -> 't' -> s.wochentag))
         and lower(btrim(coalesce(s.roh ->> 6, ''))) <> 'storniert'
    ), urteil as (
      select t.kasten, t.monday,
             not exists (select 1 from ln where ln.eintrag_id = t.kasten || '|' || t.d and ln.st = 'abgelehnt')
             and (exists (select 1 from ln where ln.eintrag_id = t.kasten || '|' || t.d and ln.da)
               or exists (select 1 from ln where ln.kasten = t.kasten and ln.da and jsonb_typeof(ln.daten -> 'zeitraum') = 'object'
                            and to_char(t.datum, 'YYYY-MM-DD') between ln.daten -> 'zeitraum' ->> 'von' and ln.daten -> 'zeitraum' ->> 'bis')
               or exists (select 1 from doku where doku.sid = t.sid)) as da
        from tag t
    )
    select u.kasten, min(u.monday) as montag from urteil u group by u.kasten having bool_and(u.da) and count(distinct u.monday) = 1
  loop
    -- die Kennung der App : kurzHash (FNV-1a, 32 Bit, zwei Durchgänge) über « Woche|Platz »
    h1 := 2166136261; h2 := 374761393;
    for i in 1 .. length(k.kasten) loop
      c := ascii(substr(k.kasten, i, 1));
      h1 := ((h1 # c) * 16777619) & 4294967295; h2 := ((h2 # c) * 16777619) & 4294967295;
    end loop;
    v_ref := lpad(to_hex(h1), 8, '0') || lpad(to_hex(h2), 8, '0');
    select array_agg(z.id) into v_treffer from public.zwilling_fakten z
     where z.offen and z.quelle = 'assistent' and z.herkunft = 'ln_postfach_radar' and z.regel = 'ln_fehlt' and not (z.daten ? 'nr')
       and z.objekt_art = 'baustelle' and z.objekt_ref = v_ref and z.frist between k.montag and k.montag + 6;
    v_ids := v_ids || coalesce(v_treffer, '{}');
  end loop;

  insert into public.zwilling_fakt_bereinigt_500 (fakt_id, melder) select z.id, z.melder from public.zwilling_fakten z where z.id = any (v_ids)
    on conflict (fakt_id) do update set melder = excluded.melder, am = now();
  update public.zwilling_fakten z set offen = false, geschlossen_am = now(), melder = '{}', ende = 'nicht_mehr_gemeldet' where z.id = any (v_ids);
  get diagnostics v_zu = row_count;
  raise notice '500000 : % alte Zeilen « LN fehlt » offen, % geschlossen (der LN ist da), % bleiben offen', v_vor, v_zu, v_vor - v_zu;
end
$do$;
