-- =============================================================================
--  24.12.2026 — EINE ABWESENHEIT GEHÖRT DER NUMMER, NICHT DEM NAMEN.
--
--  GEMESSEN (PGlite) : die App schreibt die Nummer der Person in `maId` ; bestaetigung_abwesenheiten las nur `mitarbeiterId`, fand nichts und nahm den
--  Namen. Zwei Personen mit demselben Namen : der Urlaub der einen sagt die bestätigte Schicht der anderen ab. Nach einem Namenswechsel : nichts passiert.
--  REGEL (deckung.js, 20261213640300) : haben beide Seiten eine Nummer, entscheidet sie ; sonst der Name. Eine Nummer ohne Akte zählt als unbekannt.
--  WER LIEST : abwesenheit_abgleich_konflikte (147000, unverändert) und bestaetigung_offen_anwesend (Erinnerungen ; eine Zelle ohne Nummer liest weiter den Namen).
--  SCHALTER : app_config.read_from ->> 'abwesenheit:nach_maid_1224' = 'an'. Fehlt er : dieselben Zeilen wie gestern (eine Zusage, die bleibt oder fällt, kann
--  bezahlte Stunden ändern). Fiche : docs/schalter/abwesenheit-nach-maid-1224.md.
--  Körper aus 20261106150200, sonst Wort für Wort ; Signatur, security definer, search_path und Rechte gleich. Keine Daten, wiederholbar.
--  ZURÜCK : supabase/rollback/20261224003500_abwesenheit_nach_maid_1224_inverse.sql. Bank : src/__tests__/c2-stufe4-1223/abwesenheit-nach-maid-1224-pglite.test.js.
--  Der Autor hat sie NICHT eingespielt.
-- =============================================================================
create or replace function public.bestaetigung_abwesenheiten(p_antraege jsonb, p_freigaben jsonb)
returns table (von text, bis text, aid text, nk text, gueltig boolean, antrag_id text)
language sql stable security definer set search_path = public, pg_temp as $$
  with neu as (   -- 20261224003500 : die Nummer im Feld maId (so schreibt die App jeden Antrag) nur unter dem Schalter
    select coalesce((select c.value ->> 'abwesenheit:nach_maid_1224' = 'an' from public.app_config c where c.key = 'read_from'), false) as an
  ), roh as (
    select a.v,
           left(public.bestaetigung_trim(a.v ->> 'von'), 10) as von_t,
           left(public.bestaetigung_trim(case when a.v -> 'bis' is null or a.v -> 'bis' in ('null'::jsonb, 'false'::jsonb, '""'::jsonb, '0'::jsonb)
                           then coalesce(a.v ->> 'von', '') else a.v ->> 'bis' end), 10) as bis_t,
           case when a.v -> 'id' is null or a.v -> 'id' in ('null'::jsonb, 'false'::jsonb, '""'::jsonb, '0'::jsonb)
                then null else a.v ->> 'id' end as id_t
      from jsonb_array_elements(case when jsonb_typeof(p_antraege) = 'array' then p_antraege else '[]'::jsonb end) a(v)
     where jsonb_typeof(a.v) = 'object'
       and a.v ->> 'typ' in ('urlaub', 'krank', 'abwesend')
       and a.v ->> 'status' = 'genehmigt'
       and (a.v -> 'deletedAt' is null or a.v -> 'deletedAt' in ('null'::jsonb, 'false'::jsonb, '""'::jsonb, '0'::jsonb))
  ), frei as (
    select r.*, case when r.id_t is null or p_freigaben is null or jsonb_typeof(p_freigaben) <> 'object' then null
                     else p_freigaben -> r.id_t end as f
      from roh r
  )
  select f.von_t, f.bis_t, case when coalesce(public.bestaetigung_trim(f.v ->> 'mitarbeiterId'), '') = '' and (select n.an from neu n)
                     and exists (select 1 from public.mitarbeiter m where m.source_key = public.bestaetigung_trim(f.v ->> 'maId') and m.source_key <> '')   -- eine unbekannte Nummer zählt nicht : dann der Name
                   then public.bestaetigung_trim(f.v ->> 'maId') else public.bestaetigung_trim(f.v ->> 'mitarbeiterId') end,
         public.bestaetigung_name_norm(f.v ->> 'name'),
         public.bestaetigung_iso_tag(f.von_t) is not null and public.bestaetigung_iso_tag(f.bis_t) is not null,
         f.id_t
    from frei f
   where f.von_t <> ''
     and (f.v ->> 'typ' <> 'urlaub'
          or (p_freigaben is not null
              and not (f.f is not null and f.f not in ('null'::jsonb, 'false'::jsonb, '""'::jsonb, '0'::jsonb)
                       and coalesce(case when jsonb_typeof(f.f) = 'object' then f.f ->> 'status' end, '') <> 'freigegeben')))
$$;
revoke all on function public.bestaetigung_abwesenheiten(jsonb, jsonb) from public, anon, authenticated;

create or replace function public.bestaetigung_offen_anwesend(p_jetzt timestamptz, p_wa jsonb, p_conf2 jsonb, p_conf jsonb,
  p_antraege jsonb, p_freigaben jsonb)
returns table (tag text, wk text, name text, ma_id text, beginn timestamp, gesendet timestamptz)
language sql stable security definer set search_path = public, pg_temp as $$
  with abw as materialized (
    -- Tour 7 (e) : auch ungültige Daten — Text gegen Text, wie deckung.js (gezählt im Lauf)
    select a.von, a.bis, a.aid, a.nk from public.bestaetigung_abwesenheiten(p_antraege, p_freigaben) a
  ), o as (
    select x.*, to_char(x.beginn, 'YYYY-MM-DD') as iso, public.bestaetigung_trim(x.ma_zelle) as zid,
           public.bestaetigung_name_norm(x.name) as zk
      from public.bestaetigung_offen(p_jetzt, p_wa, p_conf2, p_conf) x
  )
  select o.tag, o.wk, o.name, o.ma_id, o.beginn, public.kv_ts(p_wa ->> o.wk)
    from o
   -- Tour 8 (m3) : Text gegen Text in Code-Einheiten wie JS (`<`, `>`), unabhängig von der Datenbank-Kollation
   where not exists (select 1 from abw a where a.aid <> '' and a.aid = o.zid
                       and o.iso collate "C" >= a.von collate "C" and o.iso collate "C" <= a.bis collate "C")
     and not exists (select 1 from abw a where (a.aid = '' or (o.zid = '' and exists (select 1 from public.app_config c where c.key = 'read_from' and c.value ->> 'abwesenheit:nach_maid_1224' = 'an')))   -- 20261224003500 : die Zelle ohne Nummer liest sich weiter über den Namen
                       and a.nk <> '' and a.nk = o.zk
                       and o.iso collate "C" >= a.von collate "C" and o.iso collate "C" <= a.bis collate "C")
$$;
revoke all on function public.bestaetigung_offen_anwesend(timestamptz, jsonb, jsonb, jsonb, jsonb, jsonb) from public, anon, authenticated;
