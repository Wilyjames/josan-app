-- s-lib37 · mesure (b) — LECTURE SEULE, AGRÉGÉE : aucun id, aucun nom, aucun contenu ne sort.
-- « référencé » = l'id du file:* figure dans la valeur d'au moins une AUTRE clé app_state
-- (hors file:* et hors state:fileindex), comme le juge des fichiers le lit. Les références
-- tenues par des tables (ex. arbeitsunfaelle.foto_datei) ne sont pas comptées : colonne à part.
with f as (
  select substr(key, 6) as id, updated_at, coalesce(length(value), 0) as octets
    from public.app_state where key like 'file:%' and value is not null and value <> 'null'
), h as (
  select string_agg(value::text, E'\n') as t
    from public.app_state where key not like 'file:%' and key <> 'state:fileindex' and value is not null
), i as (
  select coalesce((select value::text from public.app_state where key = 'state:fileindex'), '') as t
), m as (
  select f.*, position(f.id in h.t) > 0 as ref, position(f.id in i.t) > 0 as im_index
    from f, h, i
)
select count(*)                                           as file_gesamt,
       count(*) filter (where not ref)                    as ohne_referenz,
       count(*) filter (where not ref and im_index)       as ohne_referenz_im_index,
       count(*) filter (where not ref and updated_at >= now() - interval '7 days')                                         as ohne_ref_0_7j,
       count(*) filter (where not ref and updated_at <  now() - interval '7 days'  and updated_at >= now() - interval '30 days') as ohne_ref_8_30j,
       count(*) filter (where not ref and updated_at <  now() - interval '30 days' and updated_at >= now() - interval '90 days') as ohne_ref_31_90j,
       count(*) filter (where not ref and updated_at <  now() - interval '90 days')                                        as ohne_ref_plus_90j,
       round(coalesce(sum(octets) filter (where not ref), 0) / 1048576.0, 1)                                               as ohne_ref_mo
  from m;
