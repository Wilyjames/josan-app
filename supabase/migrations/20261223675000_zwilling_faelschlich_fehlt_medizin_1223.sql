-- =============================================================================
-- 20261223675000 · FALSCHE FAKTEN « Nachweis fehlt » ZU MEDIZINISCHEN TYPEN SCHLIESSEN (Auftrag COORD4, 24.12.2026 ; gemessen von ABNAHME-3)
-- VORHER : wer medizinische Dokumente nicht lesen darf, sah die Pflicht, aber nicht das Dokument ; sein Gerät meldete « fehlt » in die gemeinsame Bank.
--   Die App von Z0 meldet das nicht mehr. Was schon da steht, schließt erst, wenn derselbe Melder die App wieder öffnet.
-- NACHHER : ein offener Fakt « fehlt » (pflicht_vor_einsatz, oder nachweis_laeuft_ab mit Stand « fehlt » : so meldet ihn die App, wenn keine Sperre greift) schließt sich,
--   wenn ALLES zutrifft ; « läuft ab » und « unbekannt » bleiben :
--   · sein Name nennt eine Person und einen Typ, der medizinisch ist (oder ohne Kategorie, dieselbe Regel wie 20261106120500) ;
--   · die Person hat dafür ein Dokument, das geprüft ist und am Tag des Bedarfs noch gilt (die Rechnung von planbar_medizinisch) ;
--   · kein Melder hat dokumente.medizinisch.select : wer das Dokument lesen darf, dem glaubt die Datei.
-- NICHTS WIRD GELÖSCHT : der Fakt bleibt, geschlossen ; id und Melder stehen in zwilling_fakt_bereinigt_675, damit die Umkehr genau diese wieder öffnet.
-- ERST NACH DER APP VON Z0 EINSPIELEN, sonst meldet das nächste Gerät sie neu. Zweimal spielbar. Zahl vorher und nachher : NOTICE.
-- ZURÜCK : supabase/rollback/20261223675000_zwilling_faelschlich_fehlt_medizin_1223_inverse.sql
-- BANK : src/__tests__/zwilling-medizin-filter-1223/falsch-fehlt-pglite.test.js · NUR GESCHRIEBEN : COORD2 setzt sie.
-- =============================================================================
create table if not exists public.zwilling_fakt_bereinigt_675 (
  fakt_id text primary key,   -- wie zwilling_fakten.id ; ohne Fremdschlüssel, wie zwilling_rueckzug
  melder  uuid[] not null,
  am      timestamptz not null default now()
);
comment on table public.zwilling_fakt_bereinigt_675 is '24.12.2026 : von 20261223675000 geschlossene Fakten, für die Umkehr. Nur über Migration.';
alter table public.zwilling_fakt_bereinigt_675 enable row level security;
revoke all on table public.zwilling_fakt_bereinigt_675 from public, anon, authenticated;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('zwilling_fakt_bereinigt_675', 'betrieb', '24.12. : welche Fakten 675000 geschlossen hat; nur für die Umkehr.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;

do $do$
declare v_vw jsonb; v_heute date := (now() at time zone 'Europe/Berlin')::date; v_vor int; v_zu int; v_ids text[];
  v_p046 boolean := coalesce((select c.value ->> 'verwaltung:pruefung_nach_aenderung' = 'an' from public.app_config c where c.key = 'read_from' and jsonb_typeof(c.value) = 'object'), false);
begin
  begin select a.value::jsonb into v_vw from public.app_state a where a.key = 'state:verwaltung'; exception when others then v_vw := null; end;
  select count(*) into v_vor from public.zwilling_fakten where offen and quelle = 'kompass'
     and (regel = 'pflicht_vor_einsatz' or regel = 'nachweis_laeuft_ab' and daten ->> 'stand' = 'fehlt');
  with doku as (
    select 'dokument:person-' || lower(d.e ->> 'mitarbeiterId') || ':' || lower(d.e ->> 'typId') as id,
           case when public.app_state_js_wahr(d.e -> 'ablaufAm') then public.app_state_js_tag(d.e -> 'ablaufAm') else 'infinity'::date end as bis
      from jsonb_array_elements(case when jsonb_typeof(v_vw -> 'maDokumente') = 'array' then v_vw -> 'maDokumente' else '[]'::jsonb end) d(e)
     where jsonb_typeof(d.e) = 'object' and coalesce(d.e ->> 'mitarbeiterId', '') <> '' and not public.app_state_js_wahr(d.e -> 'deletedAt')
       and exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_vw -> 'dokumentTypen') = 'array' then v_vw -> 'dokumentTypen' else '[]'::jsonb end) t(e)
                    where jsonb_typeof(t.e) = 'object' and coalesce(t.e ->> 'id', '') <> '' and t.e ->> 'id' = d.e ->> 'typId'
                      and coalesce(nullif(t.e ->> 'kategorie', ''), 'medizinisch') = 'medizinisch')
       and case when public.app_state_js_wahr(d.e -> 'pruefung') and (d.e -> 'pruefung' ->> 'status') in ('geprueft', 'unklar', 'ungueltig') then d.e -> 'pruefung' ->> 'status' = 'geprueft'
                when v_p046 and public.app_state_js_wahr(d.e -> 'pruefungOffenSeit') then false
                else left(case when public.app_state_js_wahr(d.e -> 'createdAt') then d.e ->> 'createdAt' else '' end, 10) collate "C" < '2026-08-04' collate "C" end
  )
  select coalesce(array_agg(z.id order by z.id), '{}') into v_ids
    from public.zwilling_fakten z
   where z.offen and z.quelle = 'kompass' and (z.regel = 'pflicht_vor_einsatz' or z.regel = 'nachweis_laeuft_ab' and z.daten ->> 'stand' = 'fehlt')
     and exists (select 1 from doku where 'kompass:' || z.regel || ':' || doku.id = z.id
                  and doku.bis >= greatest(v_heute, case when coalesce(z.daten ->> 'tag', '') ~ '^\d{4}-\d{2}-\d{2}' then public.app_state_js_tag(z.daten -> 'tag') end, z.frist))   -- ein unlesbares Datum schließt nichts
     and not exists (select 1 from unnest(z.melder) m where public.hat_recht_fuer(m, 'dokumente.medizinisch.select'));
  insert into public.zwilling_fakt_bereinigt_675 (fakt_id, melder) select z.id, z.melder from public.zwilling_fakten z where z.id = any (v_ids)
    on conflict (fakt_id) do update set melder = excluded.melder, am = now();
  update public.zwilling_fakten z set offen = false, geschlossen_am = now(), melder = '{}', ende = 'nicht_mehr_gemeldet' where z.id = any (v_ids);
  get diagnostics v_zu = row_count;
  raise notice '675000 : % offen (Nachweis fehlt vor einer geplanten Schicht), % geschlossen, % bleiben offen', v_vor, v_zu, v_vor - v_zu;
end
$do$;
