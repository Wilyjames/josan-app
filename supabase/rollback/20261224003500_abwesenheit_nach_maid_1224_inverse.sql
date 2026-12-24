-- Zurück von 20261224003500_abwesenheit_nach_maid_1224 : die Körper von 20261106150200, Wort für Wort. Keine Daten berührt.
create or replace function public.bestaetigung_abwesenheiten(p_antraege jsonb, p_freigaben jsonb)
returns table (von text, bis text, aid text, nk text, gueltig boolean, antrag_id text)
language sql stable security definer set search_path = public, pg_temp as $$
  with roh as (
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
  select f.von_t, f.bis_t, public.bestaetigung_trim(f.v ->> 'mitarbeiterId'),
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
     and not exists (select 1 from abw a where a.aid = '' and a.nk <> '' and a.nk = o.zk
                       and o.iso collate "C" >= a.von collate "C" and o.iso collate "C" <= a.bis collate "C")
$$;
revoke all on function public.bestaetigung_offen_anwesend(timestamptz, jsonb, jsonb, jsonb, jsonb, jsonb) from public, anon, authenticated;
