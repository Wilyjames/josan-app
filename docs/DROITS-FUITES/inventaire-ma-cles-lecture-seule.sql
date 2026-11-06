-- =============================================================================
-- DROITS-FUITES · relecture B1 ⑦ / tour 3 (06.11.2026) — INVENTAIRE, LECTURE SEULE, COMPTES SEULEMENT.
-- Pour chaque clé que la session Mitarbeiter lit encore ENTIÈRE : combien d'objets portent une
-- référence à une personne, et combien de personnes DISTINCTES y sont nommées (ids, noms, comptes).
-- Aucune valeur, aucun nom n'est rendu : des nombres. Une clé à 0 ou 1 personne distincte ne porte
-- rien d'un collègue ; à 2 ou plus, la MA y lit des entrées d'autres personnes.
-- À jouer par le coordinateur (prod, rôle lecture). N'écrit rien.
-- =============================================================================
with schluessel(key) as (values
  ('state:unterkunft'), ('state:notifv2'), ('state:notifstatus'), ('state:dokumente'), ('state:lnanfragen'),
  ('state:lnklaerung'), ('state:nichtkonformitaeten'), ('state:hinweise'), ('state:anschlaege'), ('state:sakrakanal'),
  ('state:brett'), ('state:chatindex'), ('state:fileindex'), ('state:dokumentregister'), ('state:dokumentregister_zeiger'),
  ('plan:index')),
zeile as (
  select s.key, a.value::jsonb as v, length(a.value) as bytes
    from schluessel s left join public.app_state a on a.key = s.key
),
objekte as (   -- tous les objets imbriqués de la valeur
  select z.key, o
    from zeile z, lateral jsonb_path_query(coalesce(z.v, 'null'::jsonb), 'strict $.**') o
   where jsonb_typeof(o) = 'object'
),
ref as (       -- les références à une personne (id, nom ou compte), champ par champ
  select o.key, md5(o::text) as obj,
         case when f in ('maId', 'mitarbeiterId', 'mitarbeiter_id', 'ma_id', 'empfaenger_id', 'absender_id', 'akteur', 'profilId', 'konto')
              then 'id:' || lower(btrim(o ->> f))
              else 'n:' || lower(regexp_replace(btrim(o ->> f), '\s+', ' ', 'g')) end as person
    from objekte o,
         unnest(array['maId', 'mitarbeiterId', 'mitarbeiter_id', 'ma_id', 'empfaenger_id', 'absender_id', 'akteur', 'profilId', 'konto',
                      'name', 'maName', 'mitarbeiter', 'person', 'wer', 'an', 'empfaenger', 'absender', 'von', 'fahrer', 'autor',
                      'gemeldetVon', 'betroffener']) f
   where jsonb_typeof(o -> f) = 'string' and btrim(o ->> f) <> ''
  union all    -- les listes de membres / participants
  select o.key, md5(o::text), 'n:' || lower(btrim(m))
    from objekte o, unnest(array['mitglieder', 'teilnehmer', 'bewohner', 'empfaengerListe']) f,
         lateral jsonb_array_elements_text(case when jsonb_typeof(o -> f) = 'array' then o -> f else '[]' end) m
   where btrim(m) <> ''
)
select z.key,
       coalesce(jsonb_typeof(z.v), 'absent') as typ,
       coalesce(z.bytes, 0) as bytes,
       case jsonb_typeof(z.v) when 'array' then jsonb_array_length(z.v)
                              when 'object' then (select count(*) from jsonb_object_keys(z.v)) else 0 end as eintraege_oben,
       (select count(*) from objekte o where o.key = z.key) as objekte,
       (select count(distinct r.obj) from ref r where r.key = z.key) as objekte_mit_person,
       (select count(distinct r.person) from ref r where r.key = z.key and r.person like 'id:%') as personen_ids_distinct,
       (select count(distinct r.person) from ref r where r.key = z.key and r.person like 'n:%') as personen_namen_distinct
  from zeile z
 order by z.key;
