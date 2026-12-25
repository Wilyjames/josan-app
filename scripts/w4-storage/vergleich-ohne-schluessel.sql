-- 25.12.2026 (K7) · NUR LESEN, ohne Schlüssel, auch VOR der Migration 20261224016800.
-- Liegt jede Datei aus app_state gleich im Bucket ? Verglichen werden Grösse und md5 : Storage schreibt beim Ablegen
-- eTag = md5 der Bytes nach storage.objects.metadata. Ein eTag anderer Form (Teile-Upload, "…-3") beweist nichts : etag_unklar.
-- Ausgabe : nur Zahlen. objekt_fehlt, groesse_anders, inhalt_anders, stand_anders sollen 0 sein ; bereit_mb ist der Gewinn.
-- Grenze : das ist, was Storage beim Ablegen gemessen hat. Das Zurücklesen des Objekts selbst macht erst auslagern.mjs.
with d as materialized (
  select a.key, octet_length(a.value) bytes, md5(convert_to(a.value, 'UTF8')) md5, encode(sha256(convert_to(a.value, 'UTF8')), 'hex') sha
    from public.app_state a where a.key like 'file:%' and a.value is not null and left(a.value, 13) <> '{"kvDatei":1,'),
v as (
  select d.*, s.sha256 stand_sha, o.name is not null da, (o.metadata ->> 'size')::bigint groesse, lower(btrim(o.metadata ->> 'eTag', '"')) etag
    from d left join public.kv_dateien_stand s on s.key = d.key
           left join storage.objects o on o.bucket_id = 'kv-dateien' and o.name = d.key),
u as (
  select *, case when bytes < 4096 then 'klein_bleibt' when stand_sha is distinct from sha then 'stand_anders' when not da then 'objekt_fehlt'
                 when groesse is distinct from bytes then 'groesse_anders' when coalesce(etag, '') !~ '^[0-9a-f]{32}$' then 'etag_unklar'
                 when etag <> md5 then 'inhalt_anders' else 'bereit' end urteil from v)
select urteil, count(*) as dateien, round(sum(bytes) / 1048576.0, 2) as mb from u group by 1 order by 3 desc;
