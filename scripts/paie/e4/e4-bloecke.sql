-- ============================================================
--  E4 v2 · LECTURE SEULE · pour sql-mondes : UNE requête SELECT par bloc, sans variable psql.
--  Auteur : M4.r-paie-39 (M4 …eenb point 6). Joué par M4 SEUL sur la prod.
--  Chaque contrôle a DEUX requêtes :
--    « COMPTE »  → code, paramètre, personnes_ou_cles, lignes : aucun nom, aucun montant → peut aller sur le bus ;
--    « DÉTAIL »  → ref, nom, mois, détail (taux) → reste PRIVÉ chez M4.
--  Le bloc Q00 donne les totaux, et le bloc TABLEAU donne la fiche par personne (privée), à poser à côté des Lohnnachweise.
--  Rien que des SELECT (WITH … SELECT) : aucune écriture, aucune fonction, aucune table temporaire.
--  Légende des codes et écran de réalignement : LOHN-PARAMETER-INVENTAIRE.md §E4.
--  Le réalignement se fait par les écrans, jamais par SQL.
-- ============================================================

-- ===== Q00 · COMPTE · totaux
with
kv as (
  select a.key,
         case when a.value is not null and left(ltrim(a.value), 1) in ('{', '[') then a.value::jsonb end as j
  from public.app_state a
  where a.key in ('app:stammdaten', 'state:lohnsaetze')
),
sd as (  -- la lecture de l'app : le blob, puis la clé de paie par-dessus (lohnsaetze.js, garde-fou ③)
  select coalesce((select j from kv where key = 'app:stammdaten'), '{}'::jsonb)
      || coalesce((select j from kv where key = 'state:lohnsaetze'), '{}'::jsonb) as j
),
ma as (
  select e->>'id' as ref, e->>'name' as name, coalesce(e->>'vertrag', '') as vertrag,
         e->'urlaubTage' as urlaub, nullif(btrim(coalesce(e->>'austritt', '')), '') as austritt,
         coalesce(e->>'archiviert', '') = 'true' as archiviert
  from sd, jsonb_array_elements(case when jsonb_typeof(sd.j->'mitarbeiter') = 'array' then sd.j->'mitarbeiter' else '[]'::jsonb end) e
  where nullif(e->>'id', '') is not null
),
aktiv as (
  select * from ma
  where not archiviert and (austritt is null or austritt !~ '^\d{4}-\d{2}-\d{2}' or left(austritt, 10) >= to_char(current_date, 'YYYY-MM-DD'))
),
monate as (  -- les 12 derniers mois : document déposé, Freigabe, abgerechnet
  select x.ref, x.monat,
         bool_or(x.q = 'doc') as doc, bool_or(x.q = 'frei') as frei, bool_or(x.q = 'abg') as abg
  from (
    select mitarbeiter_ref as ref, monat, 'doc' as q from public.lohn_abrechnungen
    union all select mitarbeiter_ref, monat, 'frei' from public.lohn_freigaben where status = 'freigegeben'
    union all select mitarbeiter_ref, monat, 'abg' from public.lohn_abrechnungsstand where abgerechnet
  ) x
  where x.monat >= to_char(current_date - interval '12 months', 'YYYY-MM')
  group by x.ref, x.monat
),
kv_fz as (  -- Funktionszusätze globaux de l'app (code → €)
  select k as code,
         case when v ~ '^\s*-?[0-9]+([.,][0-9]+)?\s*$' then replace(btrim(v), ',', '.')::numeric end as zusatz
  from sd, jsonb_each_text(case when jsonb_typeof(sd.j->'funktionsZusaetze') = 'object' then sd.j->'funktionsZusaetze' else '{}'::jsonb end) t(k, v)
),
kv_zr as (  -- règles de Zuschlag de l'app (dernière version de chaque id)
  select r->>'id' as regel, r->>'name' as name, r->>'proz' as proz, coalesce(r->>'aktiv', 'true') as aktiv,
         coalesce(r->>'gueltigAb', '') as ab
  from sd, jsonb_array_elements(case when jsonb_typeof(sd.j->'zuschlaege'->'regeln') = 'array' then sd.j->'zuschlaege'->'regeln' else '[]'::jsonb end) r
)
select (select count(*) from ma) as personnes_stammdaten, (select count(*) from aktiv) as personnes_actives,
       (select count(*) from monate) as mois_personne_12m, (select count(*) from kv_fz) as funktionszusaetze_kv,
       (select count(*) from kv_zr) as zuschlag_regeln_kv;

-- ===== E4-01 · COMPTE · E4-01 : actif sans Grundlohn (ni daté, ni dans l'app, ni dans la table) → l'app paie 0
with
kv as (
  select a.key,
         case when a.value is not null and left(ltrim(a.value), 1) in ('{', '[') then a.value::jsonb end as j
  from public.app_state a
  where a.key in ('app:stammdaten', 'state:lohnsaetze', 'state:lohnkonditionen')
),
sd as (  -- la lecture de l'app : le blob, puis la clé de paie par-dessus (lohnsaetze.js, garde-fou ③)
  select coalesce((select j from kv where key = 'app:stammdaten'), '{}'::jsonb)
      || coalesce((select j from kv where key = 'state:lohnsaetze'), '{}'::jsonb) as j
),
ma as (
  select e->>'id' as ref, e->>'name' as name, coalesce(e->>'vertrag', '') as vertrag,
         e->'urlaubTage' as urlaub, nullif(btrim(coalesce(e->>'austritt', '')), '') as austritt,
         coalesce(e->>'archiviert', '') = 'true' as archiviert
  from sd, jsonb_array_elements(case when jsonb_typeof(sd.j->'mitarbeiter') = 'array' then sd.j->'mitarbeiter' else '[]'::jsonb end) e
  where nullif(e->>'id', '') is not null
),
aktiv as (
  select * from ma
  where not archiviert and (austritt is null or austritt !~ '^\d{4}-\d{2}-\d{2}' or left(austritt, 10) >= to_char(current_date, 'YYYY-MM-DD'))
),
kv_std as (
  select m.ref,
         case when (sd.j->'loehne'->m.ref->>'std') ~ '^\s*-?[0-9]+([.,][0-9]+)?\s*$'
              then replace(btrim(sd.j->'loehne'->m.ref->>'std'), ',', '.')::numeric end as std,
         case when jsonb_typeof(sd.j->'loehne'->m.ref->'zusaetze') = 'object'
              then (select count(*) from jsonb_object_keys(sd.j->'loehne'->m.ref->'zusaetze')) else 0 end as n_zusaetze
  from aktiv m, sd
),
tab_std as (
  select distinct on (s.mitarbeiter_ref) s.mitarbeiter_ref as ref, s.satz, s.gueltig_ab
  from public.lohn_stundensaetze s
  where s.art = 'grundlohn' and s.gueltig_ab <= current_date
  order by s.mitarbeiter_ref, s.gueltig_ab desc
),
kond as (  -- …2kzh : la version datée EN VIGUEUR (« Konditionen mit Gültig-ab », state:lohnkonditionen) passe avant
           -- le taux non daté, comme loehneAm : vivante (non reprise), art grundlohn, gültig ab atteint, la plus récente.
  select distinct on (x.e->>'mitarbeiterId') x.e->>'mitarbeiterId' as ref, replace(btrim(x.e->>'wert'), ',', '.')::numeric as wert
  from kv, jsonb_array_elements(case when jsonb_typeof(kv.j) = 'array' then kv.j else '[]'::jsonb end) with ordinality as x(e, n)
  where kv.key = 'state:lohnkonditionen' and x.e->>'art' = 'grundlohn' and nullif(x.e->>'mitarbeiterId', '') is not null
    and coalesce(x.e->>'zurueckgenommen', '') in ('', 'false', '0')
    and (x.e->>'wert') ~ '^\s*[0-9]+([.,][0-9]+)?\s*$'
    and (x.e->>'gueltigAb') ~ '^\d{4}-\d{2}-\d{2}' and left(x.e->>'gueltigAb', 10) <= to_char(current_date, 'YYYY-MM-DD')
  order by x.e->>'mitarbeiterId', left(x.e->>'gueltigAb', 10) desc, x.n
)
select code, parametre, count(distinct ref) as personnes_ou_cles, count(*) as lignes from (
select 'E4-01' as code, 'Grundlohn absent' as parametre, m.ref, m.name, null::text as monat, 'ni KV ni table' as detail
  from aktiv m left join kv_std k using (ref) left join tab_std t using (ref) left join kond kd using (ref)
  where coalesce(case when kd.ref is not null then kd.wert else k.std end, 0) <= 0 and t.satz is null
) e(code, parametre, ref, name, monat, detail) group by code, parametre;

-- ===== E4-01 · DÉTAIL (PRIVÉ)
with
kv as (
  select a.key,
         case when a.value is not null and left(ltrim(a.value), 1) in ('{', '[') then a.value::jsonb end as j
  from public.app_state a
  where a.key in ('app:stammdaten', 'state:lohnsaetze', 'state:lohnkonditionen')
),
sd as (  -- la lecture de l'app : le blob, puis la clé de paie par-dessus (lohnsaetze.js, garde-fou ③)
  select coalesce((select j from kv where key = 'app:stammdaten'), '{}'::jsonb)
      || coalesce((select j from kv where key = 'state:lohnsaetze'), '{}'::jsonb) as j
),
ma as (
  select e->>'id' as ref, e->>'name' as name, coalesce(e->>'vertrag', '') as vertrag,
         e->'urlaubTage' as urlaub, nullif(btrim(coalesce(e->>'austritt', '')), '') as austritt,
         coalesce(e->>'archiviert', '') = 'true' as archiviert
  from sd, jsonb_array_elements(case when jsonb_typeof(sd.j->'mitarbeiter') = 'array' then sd.j->'mitarbeiter' else '[]'::jsonb end) e
  where nullif(e->>'id', '') is not null
),
aktiv as (
  select * from ma
  where not archiviert and (austritt is null or austritt !~ '^\d{4}-\d{2}-\d{2}' or left(austritt, 10) >= to_char(current_date, 'YYYY-MM-DD'))
),
kv_std as (
  select m.ref,
         case when (sd.j->'loehne'->m.ref->>'std') ~ '^\s*-?[0-9]+([.,][0-9]+)?\s*$'
              then replace(btrim(sd.j->'loehne'->m.ref->>'std'), ',', '.')::numeric end as std,
         case when jsonb_typeof(sd.j->'loehne'->m.ref->'zusaetze') = 'object'
              then (select count(*) from jsonb_object_keys(sd.j->'loehne'->m.ref->'zusaetze')) else 0 end as n_zusaetze
  from aktiv m, sd
),
tab_std as (
  select distinct on (s.mitarbeiter_ref) s.mitarbeiter_ref as ref, s.satz, s.gueltig_ab
  from public.lohn_stundensaetze s
  where s.art = 'grundlohn' and s.gueltig_ab <= current_date
  order by s.mitarbeiter_ref, s.gueltig_ab desc
),
kond as (  -- …2kzh : la version datée EN VIGUEUR (« Konditionen mit Gültig-ab », state:lohnkonditionen) passe avant
           -- le taux non daté, comme loehneAm : vivante (non reprise), art grundlohn, gültig ab atteint, la plus récente.
  select distinct on (x.e->>'mitarbeiterId') x.e->>'mitarbeiterId' as ref, replace(btrim(x.e->>'wert'), ',', '.')::numeric as wert
  from kv, jsonb_array_elements(case when jsonb_typeof(kv.j) = 'array' then kv.j else '[]'::jsonb end) with ordinality as x(e, n)
  where kv.key = 'state:lohnkonditionen' and x.e->>'art' = 'grundlohn' and nullif(x.e->>'mitarbeiterId', '') is not null
    and coalesce(x.e->>'zurueckgenommen', '') in ('', 'false', '0')
    and (x.e->>'wert') ~ '^\s*[0-9]+([.,][0-9]+)?\s*$'
    and (x.e->>'gueltigAb') ~ '^\d{4}-\d{2}-\d{2}' and left(x.e->>'gueltigAb', 10) <= to_char(current_date, 'YYYY-MM-DD')
  order by x.e->>'mitarbeiterId', left(x.e->>'gueltigAb', 10) desc, x.n
)
select * from (
select 'E4-01' as code, 'Grundlohn absent' as parametre, m.ref, m.name, null::text as monat, 'ni KV ni table' as detail
  from aktiv m left join kv_std k using (ref) left join tab_std t using (ref) left join kond kd using (ref)
  where coalesce(case when kd.ref is not null then kd.wert else k.std end, 0) <= 0 and t.satz is null
) e(code, parametre, ref, name, monat, detail) order by ref, monat;

-- ===== E4-02 · COMPTE · E4-02 : Grundlohn de l'app ≠ Grundlohn de la table miroir (dernier gültig ab ≤ aujourd'hui)
with
kv as (
  select a.key,
         case when a.value is not null and left(ltrim(a.value), 1) in ('{', '[') then a.value::jsonb end as j
  from public.app_state a
  where a.key in ('app:stammdaten', 'state:lohnsaetze')
),
sd as (  -- la lecture de l'app : le blob, puis la clé de paie par-dessus (lohnsaetze.js, garde-fou ③)
  select coalesce((select j from kv where key = 'app:stammdaten'), '{}'::jsonb)
      || coalesce((select j from kv where key = 'state:lohnsaetze'), '{}'::jsonb) as j
),
ma as (
  select e->>'id' as ref, e->>'name' as name, coalesce(e->>'vertrag', '') as vertrag,
         e->'urlaubTage' as urlaub, nullif(btrim(coalesce(e->>'austritt', '')), '') as austritt,
         coalesce(e->>'archiviert', '') = 'true' as archiviert
  from sd, jsonb_array_elements(case when jsonb_typeof(sd.j->'mitarbeiter') = 'array' then sd.j->'mitarbeiter' else '[]'::jsonb end) e
  where nullif(e->>'id', '') is not null
),
aktiv as (
  select * from ma
  where not archiviert and (austritt is null or austritt !~ '^\d{4}-\d{2}-\d{2}' or left(austritt, 10) >= to_char(current_date, 'YYYY-MM-DD'))
),
kv_std as (
  select m.ref,
         case when (sd.j->'loehne'->m.ref->>'std') ~ '^\s*-?[0-9]+([.,][0-9]+)?\s*$'
              then replace(btrim(sd.j->'loehne'->m.ref->>'std'), ',', '.')::numeric end as std,
         case when jsonb_typeof(sd.j->'loehne'->m.ref->'zusaetze') = 'object'
              then (select count(*) from jsonb_object_keys(sd.j->'loehne'->m.ref->'zusaetze')) else 0 end as n_zusaetze
  from aktiv m, sd
),
tab_std as (
  select distinct on (s.mitarbeiter_ref) s.mitarbeiter_ref as ref, s.satz, s.gueltig_ab
  from public.lohn_stundensaetze s
  where s.art = 'grundlohn' and s.gueltig_ab <= current_date
  order by s.mitarbeiter_ref, s.gueltig_ab desc
)
select code, parametre, count(distinct ref) as personnes_ou_cles, count(*) as lignes from (
select 'E4-02', 'Grundlohn KV ≠ table', m.ref, m.name, null, 'KV ' || k.std || ' / table ' || t.satz || ' (ab ' || t.gueltig_ab || ')'
  from aktiv m join kv_std k using (ref) join tab_std t using (ref)
  where k.std is not null and abs(k.std - t.satz) > 0.005
) e(code, parametre, ref, name, monat, detail) group by code, parametre;

-- ===== E4-02 · DÉTAIL (PRIVÉ)
with
kv as (
  select a.key,
         case when a.value is not null and left(ltrim(a.value), 1) in ('{', '[') then a.value::jsonb end as j
  from public.app_state a
  where a.key in ('app:stammdaten', 'state:lohnsaetze')
),
sd as (  -- la lecture de l'app : le blob, puis la clé de paie par-dessus (lohnsaetze.js, garde-fou ③)
  select coalesce((select j from kv where key = 'app:stammdaten'), '{}'::jsonb)
      || coalesce((select j from kv where key = 'state:lohnsaetze'), '{}'::jsonb) as j
),
ma as (
  select e->>'id' as ref, e->>'name' as name, coalesce(e->>'vertrag', '') as vertrag,
         e->'urlaubTage' as urlaub, nullif(btrim(coalesce(e->>'austritt', '')), '') as austritt,
         coalesce(e->>'archiviert', '') = 'true' as archiviert
  from sd, jsonb_array_elements(case when jsonb_typeof(sd.j->'mitarbeiter') = 'array' then sd.j->'mitarbeiter' else '[]'::jsonb end) e
  where nullif(e->>'id', '') is not null
),
aktiv as (
  select * from ma
  where not archiviert and (austritt is null or austritt !~ '^\d{4}-\d{2}-\d{2}' or left(austritt, 10) >= to_char(current_date, 'YYYY-MM-DD'))
),
kv_std as (
  select m.ref,
         case when (sd.j->'loehne'->m.ref->>'std') ~ '^\s*-?[0-9]+([.,][0-9]+)?\s*$'
              then replace(btrim(sd.j->'loehne'->m.ref->>'std'), ',', '.')::numeric end as std,
         case when jsonb_typeof(sd.j->'loehne'->m.ref->'zusaetze') = 'object'
              then (select count(*) from jsonb_object_keys(sd.j->'loehne'->m.ref->'zusaetze')) else 0 end as n_zusaetze
  from aktiv m, sd
),
tab_std as (
  select distinct on (s.mitarbeiter_ref) s.mitarbeiter_ref as ref, s.satz, s.gueltig_ab
  from public.lohn_stundensaetze s
  where s.art = 'grundlohn' and s.gueltig_ab <= current_date
  order by s.mitarbeiter_ref, s.gueltig_ab desc
)
select * from (
select 'E4-02', 'Grundlohn KV ≠ table', m.ref, m.name, null, 'KV ' || k.std || ' / table ' || t.satz || ' (ab ' || t.gueltig_ab || ')'
  from aktiv m join kv_std k using (ref) join tab_std t using (ref)
  where k.std is not null and abs(k.std - t.satz) > 0.005
) e(code, parametre, ref, name, monat, detail) order by ref, monat;

-- ===== E4-03 · COMPTE · E4-03 : Grundlohn d'un seul côté
with
kv as (
  select a.key,
         case when a.value is not null and left(ltrim(a.value), 1) in ('{', '[') then a.value::jsonb end as j
  from public.app_state a
  where a.key in ('app:stammdaten', 'state:lohnsaetze')
),
sd as (  -- la lecture de l'app : le blob, puis la clé de paie par-dessus (lohnsaetze.js, garde-fou ③)
  select coalesce((select j from kv where key = 'app:stammdaten'), '{}'::jsonb)
      || coalesce((select j from kv where key = 'state:lohnsaetze'), '{}'::jsonb) as j
),
ma as (
  select e->>'id' as ref, e->>'name' as name, coalesce(e->>'vertrag', '') as vertrag,
         e->'urlaubTage' as urlaub, nullif(btrim(coalesce(e->>'austritt', '')), '') as austritt,
         coalesce(e->>'archiviert', '') = 'true' as archiviert
  from sd, jsonb_array_elements(case when jsonb_typeof(sd.j->'mitarbeiter') = 'array' then sd.j->'mitarbeiter' else '[]'::jsonb end) e
  where nullif(e->>'id', '') is not null
),
aktiv as (
  select * from ma
  where not archiviert and (austritt is null or austritt !~ '^\d{4}-\d{2}-\d{2}' or left(austritt, 10) >= to_char(current_date, 'YYYY-MM-DD'))
),
kv_std as (
  select m.ref,
         case when (sd.j->'loehne'->m.ref->>'std') ~ '^\s*-?[0-9]+([.,][0-9]+)?\s*$'
              then replace(btrim(sd.j->'loehne'->m.ref->>'std'), ',', '.')::numeric end as std,
         case when jsonb_typeof(sd.j->'loehne'->m.ref->'zusaetze') = 'object'
              then (select count(*) from jsonb_object_keys(sd.j->'loehne'->m.ref->'zusaetze')) else 0 end as n_zusaetze
  from aktiv m, sd
),
tab_std as (
  select distinct on (s.mitarbeiter_ref) s.mitarbeiter_ref as ref, s.satz, s.gueltig_ab
  from public.lohn_stundensaetze s
  where s.art = 'grundlohn' and s.gueltig_ab <= current_date
  order by s.mitarbeiter_ref, s.gueltig_ab desc
)
select code, parametre, count(distinct ref) as personnes_ou_cles, count(*) as lignes from (
select 'E4-03', 'Grundlohn d''un seul côté', m.ref, m.name, null,
         case when t.satz is null then 'KV seulement' else 'table seulement' end
  from aktiv m left join kv_std k using (ref) left join tab_std t using (ref)
  where (coalesce(k.std, 0) > 0) <> (t.satz is not null)
) e(code, parametre, ref, name, monat, detail) group by code, parametre;

-- ===== E4-03 · DÉTAIL (PRIVÉ)
with
kv as (
  select a.key,
         case when a.value is not null and left(ltrim(a.value), 1) in ('{', '[') then a.value::jsonb end as j
  from public.app_state a
  where a.key in ('app:stammdaten', 'state:lohnsaetze')
),
sd as (  -- la lecture de l'app : le blob, puis la clé de paie par-dessus (lohnsaetze.js, garde-fou ③)
  select coalesce((select j from kv where key = 'app:stammdaten'), '{}'::jsonb)
      || coalesce((select j from kv where key = 'state:lohnsaetze'), '{}'::jsonb) as j
),
ma as (
  select e->>'id' as ref, e->>'name' as name, coalesce(e->>'vertrag', '') as vertrag,
         e->'urlaubTage' as urlaub, nullif(btrim(coalesce(e->>'austritt', '')), '') as austritt,
         coalesce(e->>'archiviert', '') = 'true' as archiviert
  from sd, jsonb_array_elements(case when jsonb_typeof(sd.j->'mitarbeiter') = 'array' then sd.j->'mitarbeiter' else '[]'::jsonb end) e
  where nullif(e->>'id', '') is not null
),
aktiv as (
  select * from ma
  where not archiviert and (austritt is null or austritt !~ '^\d{4}-\d{2}-\d{2}' or left(austritt, 10) >= to_char(current_date, 'YYYY-MM-DD'))
),
kv_std as (
  select m.ref,
         case when (sd.j->'loehne'->m.ref->>'std') ~ '^\s*-?[0-9]+([.,][0-9]+)?\s*$'
              then replace(btrim(sd.j->'loehne'->m.ref->>'std'), ',', '.')::numeric end as std,
         case when jsonb_typeof(sd.j->'loehne'->m.ref->'zusaetze') = 'object'
              then (select count(*) from jsonb_object_keys(sd.j->'loehne'->m.ref->'zusaetze')) else 0 end as n_zusaetze
  from aktiv m, sd
),
tab_std as (
  select distinct on (s.mitarbeiter_ref) s.mitarbeiter_ref as ref, s.satz, s.gueltig_ab
  from public.lohn_stundensaetze s
  where s.art = 'grundlohn' and s.gueltig_ab <= current_date
  order by s.mitarbeiter_ref, s.gueltig_ab desc
)
select * from (
select 'E4-03', 'Grundlohn d''un seul côté', m.ref, m.name, null,
         case when t.satz is null then 'KV seulement' else 'table seulement' end
  from aktiv m left join kv_std k using (ref) left join tab_std t using (ref)
  where (coalesce(k.std, 0) > 0) <> (t.satz is not null)
) e(code, parametre, ref, name, monat, detail) order by ref, monat;

-- ===== E4-04 · COMPTE · E4-04 : actif sans Vertragsart
with
kv as (
  select a.key,
         case when a.value is not null and left(ltrim(a.value), 1) in ('{', '[') then a.value::jsonb end as j
  from public.app_state a
  where a.key in ('app:stammdaten', 'state:lohnsaetze')
),
sd as (  -- la lecture de l'app : le blob, puis la clé de paie par-dessus (lohnsaetze.js, garde-fou ③)
  select coalesce((select j from kv where key = 'app:stammdaten'), '{}'::jsonb)
      || coalesce((select j from kv where key = 'state:lohnsaetze'), '{}'::jsonb) as j
),
ma as (
  select e->>'id' as ref, e->>'name' as name, coalesce(e->>'vertrag', '') as vertrag,
         e->'urlaubTage' as urlaub, nullif(btrim(coalesce(e->>'austritt', '')), '') as austritt,
         coalesce(e->>'archiviert', '') = 'true' as archiviert
  from sd, jsonb_array_elements(case when jsonb_typeof(sd.j->'mitarbeiter') = 'array' then sd.j->'mitarbeiter' else '[]'::jsonb end) e
  where nullif(e->>'id', '') is not null
),
aktiv as (
  select * from ma
  where not archiviert and (austritt is null or austritt !~ '^\d{4}-\d{2}-\d{2}' or left(austritt, 10) >= to_char(current_date, 'YYYY-MM-DD'))
)
select code, parametre, count(distinct ref) as personnes_ou_cles, count(*) as lignes from (
select 'E4-04', 'Vertragsart absente', m.ref, m.name, null, '' from aktiv m where btrim(m.vertrag) = ''
) e(code, parametre, ref, name, monat, detail) group by code, parametre;

-- ===== E4-04 · DÉTAIL (PRIVÉ)
with
kv as (
  select a.key,
         case when a.value is not null and left(ltrim(a.value), 1) in ('{', '[') then a.value::jsonb end as j
  from public.app_state a
  where a.key in ('app:stammdaten', 'state:lohnsaetze')
),
sd as (  -- la lecture de l'app : le blob, puis la clé de paie par-dessus (lohnsaetze.js, garde-fou ③)
  select coalesce((select j from kv where key = 'app:stammdaten'), '{}'::jsonb)
      || coalesce((select j from kv where key = 'state:lohnsaetze'), '{}'::jsonb) as j
),
ma as (
  select e->>'id' as ref, e->>'name' as name, coalesce(e->>'vertrag', '') as vertrag,
         e->'urlaubTage' as urlaub, nullif(btrim(coalesce(e->>'austritt', '')), '') as austritt,
         coalesce(e->>'archiviert', '') = 'true' as archiviert
  from sd, jsonb_array_elements(case when jsonb_typeof(sd.j->'mitarbeiter') = 'array' then sd.j->'mitarbeiter' else '[]'::jsonb end) e
  where nullif(e->>'id', '') is not null
),
aktiv as (
  select * from ma
  where not archiviert and (austritt is null or austritt !~ '^\d{4}-\d{2}-\d{2}' or left(austritt, 10) >= to_char(current_date, 'YYYY-MM-DD'))
)
select * from (
select 'E4-04', 'Vertragsart absente', m.ref, m.name, null, '' from aktiv m where btrim(m.vertrag) = ''
) e(code, parametre, ref, name, monat, detail) order by ref, monat;

-- ===== E4-05 · COMPTE · E4-05 : Vertragsart inconnue du catalogue (vertrag.js:21-30)
with
kv as (
  select a.key,
         case when a.value is not null and left(ltrim(a.value), 1) in ('{', '[') then a.value::jsonb end as j
  from public.app_state a
  where a.key in ('app:stammdaten', 'state:lohnsaetze')
),
sd as (  -- la lecture de l'app : le blob, puis la clé de paie par-dessus (lohnsaetze.js, garde-fou ③)
  select coalesce((select j from kv where key = 'app:stammdaten'), '{}'::jsonb)
      || coalesce((select j from kv where key = 'state:lohnsaetze'), '{}'::jsonb) as j
),
ma as (
  select e->>'id' as ref, e->>'name' as name, coalesce(e->>'vertrag', '') as vertrag,
         e->'urlaubTage' as urlaub, nullif(btrim(coalesce(e->>'austritt', '')), '') as austritt,
         coalesce(e->>'archiviert', '') = 'true' as archiviert
  from sd, jsonb_array_elements(case when jsonb_typeof(sd.j->'mitarbeiter') = 'array' then sd.j->'mitarbeiter' else '[]'::jsonb end) e
  where nullif(e->>'id', '') is not null
),
aktiv as (
  select * from ma
  where not archiviert and (austritt is null or austritt !~ '^\d{4}-\d{2}-\d{2}' or left(austritt, 10) >= to_char(current_date, 'YYYY-MM-DD'))
),
vertraege as (select v.id from (values ('geringfuegig_36'), ('geringfuegig_40'), ('teilzeit_80'), ('teilzeit_80_oz'),
                         ('teilzeit_100'), ('teilzeit_100_oz'), ('werkstudent_80'), ('vollzeit_168')) v(id))
select code, parametre, count(distinct ref) as personnes_ou_cles, count(*) as lignes from (
select 'E4-05', 'Vertragsart inconnue', m.ref, m.name, null, m.vertrag
  from aktiv m where btrim(m.vertrag) <> '' and m.vertrag not in (select id from vertraege)
) e(code, parametre, ref, name, monat, detail) group by code, parametre;

-- ===== E4-05 · DÉTAIL (PRIVÉ)
with
kv as (
  select a.key,
         case when a.value is not null and left(ltrim(a.value), 1) in ('{', '[') then a.value::jsonb end as j
  from public.app_state a
  where a.key in ('app:stammdaten', 'state:lohnsaetze')
),
sd as (  -- la lecture de l'app : le blob, puis la clé de paie par-dessus (lohnsaetze.js, garde-fou ③)
  select coalesce((select j from kv where key = 'app:stammdaten'), '{}'::jsonb)
      || coalesce((select j from kv where key = 'state:lohnsaetze'), '{}'::jsonb) as j
),
ma as (
  select e->>'id' as ref, e->>'name' as name, coalesce(e->>'vertrag', '') as vertrag,
         e->'urlaubTage' as urlaub, nullif(btrim(coalesce(e->>'austritt', '')), '') as austritt,
         coalesce(e->>'archiviert', '') = 'true' as archiviert
  from sd, jsonb_array_elements(case when jsonb_typeof(sd.j->'mitarbeiter') = 'array' then sd.j->'mitarbeiter' else '[]'::jsonb end) e
  where nullif(e->>'id', '') is not null
),
aktiv as (
  select * from ma
  where not archiviert and (austritt is null or austritt !~ '^\d{4}-\d{2}-\d{2}' or left(austritt, 10) >= to_char(current_date, 'YYYY-MM-DD'))
),
vertraege as (select v.id from (values ('geringfuegig_36'), ('geringfuegig_40'), ('teilzeit_80'), ('teilzeit_80_oz'),
                         ('teilzeit_100'), ('teilzeit_100_oz'), ('werkstudent_80'), ('vollzeit_168')) v(id))
select * from (
select 'E4-05', 'Vertragsart inconnue', m.ref, m.name, null, m.vertrag
  from aktiv m where btrim(m.vertrag) <> '' and m.vertrag not in (select id from vertraege)
) e(code, parametre, ref, name, monat, detail) order by ref, monat;

-- ===== E4-06 · COMPTE · E4-06 : pas de droit Urlaub propre → défaut du contrat (Vollzeit 24, Teilzeit 12, autres aucun)
with
kv as (
  select a.key,
         case when a.value is not null and left(ltrim(a.value), 1) in ('{', '[') then a.value::jsonb end as j
  from public.app_state a
  where a.key in ('app:stammdaten', 'state:lohnsaetze')
),
sd as (  -- la lecture de l'app : le blob, puis la clé de paie par-dessus (lohnsaetze.js, garde-fou ③)
  select coalesce((select j from kv where key = 'app:stammdaten'), '{}'::jsonb)
      || coalesce((select j from kv where key = 'state:lohnsaetze'), '{}'::jsonb) as j
),
ma as (
  select e->>'id' as ref, e->>'name' as name, coalesce(e->>'vertrag', '') as vertrag,
         e->'urlaubTage' as urlaub, nullif(btrim(coalesce(e->>'austritt', '')), '') as austritt,
         coalesce(e->>'archiviert', '') = 'true' as archiviert
  from sd, jsonb_array_elements(case when jsonb_typeof(sd.j->'mitarbeiter') = 'array' then sd.j->'mitarbeiter' else '[]'::jsonb end) e
  where nullif(e->>'id', '') is not null
),
aktiv as (
  select * from ma
  where not archiviert and (austritt is null or austritt !~ '^\d{4}-\d{2}-\d{2}' or left(austritt, 10) >= to_char(current_date, 'YYYY-MM-DD'))
)
select code, parametre, count(distinct ref) as personnes_ou_cles, count(*) as lignes from (
select 'E4-06', 'Urlaubstage = défaut du contrat', m.ref, m.name, null, m.vertrag
  from aktiv m where m.urlaub is null or jsonb_typeof(m.urlaub) = 'null' or btrim(m.urlaub #>> '{}') = ''
) e(code, parametre, ref, name, monat, detail) group by code, parametre;

-- ===== E4-06 · DÉTAIL (PRIVÉ)
with
kv as (
  select a.key,
         case when a.value is not null and left(ltrim(a.value), 1) in ('{', '[') then a.value::jsonb end as j
  from public.app_state a
  where a.key in ('app:stammdaten', 'state:lohnsaetze')
),
sd as (  -- la lecture de l'app : le blob, puis la clé de paie par-dessus (lohnsaetze.js, garde-fou ③)
  select coalesce((select j from kv where key = 'app:stammdaten'), '{}'::jsonb)
      || coalesce((select j from kv where key = 'state:lohnsaetze'), '{}'::jsonb) as j
),
ma as (
  select e->>'id' as ref, e->>'name' as name, coalesce(e->>'vertrag', '') as vertrag,
         e->'urlaubTage' as urlaub, nullif(btrim(coalesce(e->>'austritt', '')), '') as austritt,
         coalesce(e->>'archiviert', '') = 'true' as archiviert
  from sd, jsonb_array_elements(case when jsonb_typeof(sd.j->'mitarbeiter') = 'array' then sd.j->'mitarbeiter' else '[]'::jsonb end) e
  where nullif(e->>'id', '') is not null
),
aktiv as (
  select * from ma
  where not archiviert and (austritt is null or austritt !~ '^\d{4}-\d{2}-\d{2}' or left(austritt, 10) >= to_char(current_date, 'YYYY-MM-DD'))
)
select * from (
select 'E4-06', 'Urlaubstage = défaut du contrat', m.ref, m.name, null, m.vertrag
  from aktiv m where m.urlaub is null or jsonb_typeof(m.urlaub) = 'null' or btrim(m.urlaub #>> '{}') = ''
) e(code, parametre, ref, name, monat, detail) order by ref, monat;

-- ===== E4-07 · COMPTE · E4-07 : Krank NON payé par le défaut (non Vollzeit, aucune case absenzRegeln[vertrag].krank)
with
kv as (
  select a.key,
         case when a.value is not null and left(ltrim(a.value), 1) in ('{', '[') then a.value::jsonb end as j
  from public.app_state a
  where a.key in ('app:stammdaten', 'state:lohnsaetze')
),
sd as (  -- la lecture de l'app : le blob, puis la clé de paie par-dessus (lohnsaetze.js, garde-fou ③)
  select coalesce((select j from kv where key = 'app:stammdaten'), '{}'::jsonb)
      || coalesce((select j from kv where key = 'state:lohnsaetze'), '{}'::jsonb) as j
),
ma as (
  select e->>'id' as ref, e->>'name' as name, coalesce(e->>'vertrag', '') as vertrag,
         e->'urlaubTage' as urlaub, nullif(btrim(coalesce(e->>'austritt', '')), '') as austritt,
         coalesce(e->>'archiviert', '') = 'true' as archiviert
  from sd, jsonb_array_elements(case when jsonb_typeof(sd.j->'mitarbeiter') = 'array' then sd.j->'mitarbeiter' else '[]'::jsonb end) e
  where nullif(e->>'id', '') is not null
),
aktiv as (
  select * from ma
  where not archiviert and (austritt is null or austritt !~ '^\d{4}-\d{2}-\d{2}' or left(austritt, 10) >= to_char(current_date, 'YYYY-MM-DD'))
)
select code, parametre, count(distinct ref) as personnes_ou_cles, count(*) as lignes from (
select 'E4-07', 'Krank non payé (défaut)', m.ref, m.name, null, m.vertrag
  from aktiv m, sd
  where m.vertrag not like 'vollzeit%' and (sd.j->'absenzRegeln'->m.vertrag->'krank') is null
) e(code, parametre, ref, name, monat, detail) group by code, parametre;

-- ===== E4-07 · DÉTAIL (PRIVÉ)
with
kv as (
  select a.key,
         case when a.value is not null and left(ltrim(a.value), 1) in ('{', '[') then a.value::jsonb end as j
  from public.app_state a
  where a.key in ('app:stammdaten', 'state:lohnsaetze')
),
sd as (  -- la lecture de l'app : le blob, puis la clé de paie par-dessus (lohnsaetze.js, garde-fou ③)
  select coalesce((select j from kv where key = 'app:stammdaten'), '{}'::jsonb)
      || coalesce((select j from kv where key = 'state:lohnsaetze'), '{}'::jsonb) as j
),
ma as (
  select e->>'id' as ref, e->>'name' as name, coalesce(e->>'vertrag', '') as vertrag,
         e->'urlaubTage' as urlaub, nullif(btrim(coalesce(e->>'austritt', '')), '') as austritt,
         coalesce(e->>'archiviert', '') = 'true' as archiviert
  from sd, jsonb_array_elements(case when jsonb_typeof(sd.j->'mitarbeiter') = 'array' then sd.j->'mitarbeiter' else '[]'::jsonb end) e
  where nullif(e->>'id', '') is not null
),
aktiv as (
  select * from ma
  where not archiviert and (austritt is null or austritt !~ '^\d{4}-\d{2}-\d{2}' or left(austritt, 10) >= to_char(current_date, 'YYYY-MM-DD'))
)
select * from (
select 'E4-07', 'Krank non payé (défaut)', m.ref, m.name, null, m.vertrag
  from aktiv m, sd
  where m.vertrag not like 'vollzeit%' and (sd.j->'absenzRegeln'->m.vertrag->'krank') is null
) e(code, parametre, ref, name, monat, detail) order by ref, monat;

-- ===== E4-08 · COMPTE · E4-08 : contrat « ohne Zuschläge »
with
kv as (
  select a.key,
         case when a.value is not null and left(ltrim(a.value), 1) in ('{', '[') then a.value::jsonb end as j
  from public.app_state a
  where a.key in ('app:stammdaten', 'state:lohnsaetze')
),
sd as (  -- la lecture de l'app : le blob, puis la clé de paie par-dessus (lohnsaetze.js, garde-fou ③)
  select coalesce((select j from kv where key = 'app:stammdaten'), '{}'::jsonb)
      || coalesce((select j from kv where key = 'state:lohnsaetze'), '{}'::jsonb) as j
),
ma as (
  select e->>'id' as ref, e->>'name' as name, coalesce(e->>'vertrag', '') as vertrag,
         e->'urlaubTage' as urlaub, nullif(btrim(coalesce(e->>'austritt', '')), '') as austritt,
         coalesce(e->>'archiviert', '') = 'true' as archiviert
  from sd, jsonb_array_elements(case when jsonb_typeof(sd.j->'mitarbeiter') = 'array' then sd.j->'mitarbeiter' else '[]'::jsonb end) e
  where nullif(e->>'id', '') is not null
),
aktiv as (
  select * from ma
  where not archiviert and (austritt is null or austritt !~ '^\d{4}-\d{2}-\d{2}' or left(austritt, 10) >= to_char(current_date, 'YYYY-MM-DD'))
)
select code, parametre, count(distinct ref) as personnes_ou_cles, count(*) as lignes from (
select 'E4-08', 'Contrat ohne Zuschläge', m.ref, m.name, null, m.vertrag from aktiv m where m.vertrag like '%\_oz'
) e(code, parametre, ref, name, monat, detail) group by code, parametre;

-- ===== E4-08 · DÉTAIL (PRIVÉ)
with
kv as (
  select a.key,
         case when a.value is not null and left(ltrim(a.value), 1) in ('{', '[') then a.value::jsonb end as j
  from public.app_state a
  where a.key in ('app:stammdaten', 'state:lohnsaetze')
),
sd as (  -- la lecture de l'app : le blob, puis la clé de paie par-dessus (lohnsaetze.js, garde-fou ③)
  select coalesce((select j from kv where key = 'app:stammdaten'), '{}'::jsonb)
      || coalesce((select j from kv where key = 'state:lohnsaetze'), '{}'::jsonb) as j
),
ma as (
  select e->>'id' as ref, e->>'name' as name, coalesce(e->>'vertrag', '') as vertrag,
         e->'urlaubTage' as urlaub, nullif(btrim(coalesce(e->>'austritt', '')), '') as austritt,
         coalesce(e->>'archiviert', '') = 'true' as archiviert
  from sd, jsonb_array_elements(case when jsonb_typeof(sd.j->'mitarbeiter') = 'array' then sd.j->'mitarbeiter' else '[]'::jsonb end) e
  where nullif(e->>'id', '') is not null
),
aktiv as (
  select * from ma
  where not archiviert and (austritt is null or austritt !~ '^\d{4}-\d{2}-\d{2}' or left(austritt, 10) >= to_char(current_date, 'YYYY-MM-DD'))
)
select * from (
select 'E4-08', 'Contrat ohne Zuschläge', m.ref, m.name, null, m.vertrag from aktiv m where m.vertrag like '%\_oz'
) e(code, parametre, ref, name, monat, detail) order by ref, monat;

-- ===== E4-09 · COMPTE · E4-09 : mois avec document de paie déposé mais sans Freigabe
with
kv as (
  select a.key,
         case when a.value is not null and left(ltrim(a.value), 1) in ('{', '[') then a.value::jsonb end as j
  from public.app_state a
  where a.key in ('app:stammdaten', 'state:lohnsaetze')
),
sd as (  -- la lecture de l'app : le blob, puis la clé de paie par-dessus (lohnsaetze.js, garde-fou ③)
  select coalesce((select j from kv where key = 'app:stammdaten'), '{}'::jsonb)
      || coalesce((select j from kv where key = 'state:lohnsaetze'), '{}'::jsonb) as j
),
ma as (
  select e->>'id' as ref, e->>'name' as name, coalesce(e->>'vertrag', '') as vertrag,
         e->'urlaubTage' as urlaub, nullif(btrim(coalesce(e->>'austritt', '')), '') as austritt,
         coalesce(e->>'archiviert', '') = 'true' as archiviert
  from sd, jsonb_array_elements(case when jsonb_typeof(sd.j->'mitarbeiter') = 'array' then sd.j->'mitarbeiter' else '[]'::jsonb end) e
  where nullif(e->>'id', '') is not null
),
monate as (  -- les 12 derniers mois : document déposé, Freigabe, abgerechnet
  select x.ref, x.monat,
         bool_or(x.q = 'doc') as doc, bool_or(x.q = 'frei') as frei, bool_or(x.q = 'abg') as abg
  from (
    select mitarbeiter_ref as ref, monat, 'doc' as q from public.lohn_abrechnungen
    union all select mitarbeiter_ref, monat, 'frei' from public.lohn_freigaben where status = 'freigegeben'
    union all select mitarbeiter_ref, monat, 'abg' from public.lohn_abrechnungsstand where abgerechnet
  ) x
  where x.monat >= to_char(current_date - interval '12 months', 'YYYY-MM')
  group by x.ref, x.monat
)
select code, parametre, count(distinct ref) as personnes_ou_cles, count(*) as lignes from (
select 'E4-09', 'Document sans Freigabe', mo.ref, m.name, mo.monat, ''
  from monate mo left join ma m using (ref) where mo.doc and not mo.frei
) e(code, parametre, ref, name, monat, detail) group by code, parametre;

-- ===== E4-09 · DÉTAIL (PRIVÉ)
with
kv as (
  select a.key,
         case when a.value is not null and left(ltrim(a.value), 1) in ('{', '[') then a.value::jsonb end as j
  from public.app_state a
  where a.key in ('app:stammdaten', 'state:lohnsaetze')
),
sd as (  -- la lecture de l'app : le blob, puis la clé de paie par-dessus (lohnsaetze.js, garde-fou ③)
  select coalesce((select j from kv where key = 'app:stammdaten'), '{}'::jsonb)
      || coalesce((select j from kv where key = 'state:lohnsaetze'), '{}'::jsonb) as j
),
ma as (
  select e->>'id' as ref, e->>'name' as name, coalesce(e->>'vertrag', '') as vertrag,
         e->'urlaubTage' as urlaub, nullif(btrim(coalesce(e->>'austritt', '')), '') as austritt,
         coalesce(e->>'archiviert', '') = 'true' as archiviert
  from sd, jsonb_array_elements(case when jsonb_typeof(sd.j->'mitarbeiter') = 'array' then sd.j->'mitarbeiter' else '[]'::jsonb end) e
  where nullif(e->>'id', '') is not null
),
monate as (  -- les 12 derniers mois : document déposé, Freigabe, abgerechnet
  select x.ref, x.monat,
         bool_or(x.q = 'doc') as doc, bool_or(x.q = 'frei') as frei, bool_or(x.q = 'abg') as abg
  from (
    select mitarbeiter_ref as ref, monat, 'doc' as q from public.lohn_abrechnungen
    union all select mitarbeiter_ref, monat, 'frei' from public.lohn_freigaben where status = 'freigegeben'
    union all select mitarbeiter_ref, monat, 'abg' from public.lohn_abrechnungsstand where abgerechnet
  ) x
  where x.monat >= to_char(current_date - interval '12 months', 'YYYY-MM')
  group by x.ref, x.monat
)
select * from (
select 'E4-09', 'Document sans Freigabe', mo.ref, m.name, mo.monat, ''
  from monate mo left join ma m using (ref) where mo.doc and not mo.frei
) e(code, parametre, ref, name, monat, detail) order by ref, monat;

-- ===== E4-10 · COMPTE · E4-10 : mois freigegeben sans document déposé
with
kv as (
  select a.key,
         case when a.value is not null and left(ltrim(a.value), 1) in ('{', '[') then a.value::jsonb end as j
  from public.app_state a
  where a.key in ('app:stammdaten', 'state:lohnsaetze')
),
sd as (  -- la lecture de l'app : le blob, puis la clé de paie par-dessus (lohnsaetze.js, garde-fou ③)
  select coalesce((select j from kv where key = 'app:stammdaten'), '{}'::jsonb)
      || coalesce((select j from kv where key = 'state:lohnsaetze'), '{}'::jsonb) as j
),
ma as (
  select e->>'id' as ref, e->>'name' as name, coalesce(e->>'vertrag', '') as vertrag,
         e->'urlaubTage' as urlaub, nullif(btrim(coalesce(e->>'austritt', '')), '') as austritt,
         coalesce(e->>'archiviert', '') = 'true' as archiviert
  from sd, jsonb_array_elements(case when jsonb_typeof(sd.j->'mitarbeiter') = 'array' then sd.j->'mitarbeiter' else '[]'::jsonb end) e
  where nullif(e->>'id', '') is not null
),
monate as (  -- les 12 derniers mois : document déposé, Freigabe, abgerechnet
  select x.ref, x.monat,
         bool_or(x.q = 'doc') as doc, bool_or(x.q = 'frei') as frei, bool_or(x.q = 'abg') as abg
  from (
    select mitarbeiter_ref as ref, monat, 'doc' as q from public.lohn_abrechnungen
    union all select mitarbeiter_ref, monat, 'frei' from public.lohn_freigaben where status = 'freigegeben'
    union all select mitarbeiter_ref, monat, 'abg' from public.lohn_abrechnungsstand where abgerechnet
  ) x
  where x.monat >= to_char(current_date - interval '12 months', 'YYYY-MM')
  group by x.ref, x.monat
)
select code, parametre, count(distinct ref) as personnes_ou_cles, count(*) as lignes from (
select 'E4-10', 'Freigabe sans document', mo.ref, m.name, mo.monat, ''
  from monate mo left join ma m using (ref) where mo.frei and not mo.doc
) e(code, parametre, ref, name, monat, detail) group by code, parametre;

-- ===== E4-10 · DÉTAIL (PRIVÉ)
with
kv as (
  select a.key,
         case when a.value is not null and left(ltrim(a.value), 1) in ('{', '[') then a.value::jsonb end as j
  from public.app_state a
  where a.key in ('app:stammdaten', 'state:lohnsaetze')
),
sd as (  -- la lecture de l'app : le blob, puis la clé de paie par-dessus (lohnsaetze.js, garde-fou ③)
  select coalesce((select j from kv where key = 'app:stammdaten'), '{}'::jsonb)
      || coalesce((select j from kv where key = 'state:lohnsaetze'), '{}'::jsonb) as j
),
ma as (
  select e->>'id' as ref, e->>'name' as name, coalesce(e->>'vertrag', '') as vertrag,
         e->'urlaubTage' as urlaub, nullif(btrim(coalesce(e->>'austritt', '')), '') as austritt,
         coalesce(e->>'archiviert', '') = 'true' as archiviert
  from sd, jsonb_array_elements(case when jsonb_typeof(sd.j->'mitarbeiter') = 'array' then sd.j->'mitarbeiter' else '[]'::jsonb end) e
  where nullif(e->>'id', '') is not null
),
monate as (  -- les 12 derniers mois : document déposé, Freigabe, abgerechnet
  select x.ref, x.monat,
         bool_or(x.q = 'doc') as doc, bool_or(x.q = 'frei') as frei, bool_or(x.q = 'abg') as abg
  from (
    select mitarbeiter_ref as ref, monat, 'doc' as q from public.lohn_abrechnungen
    union all select mitarbeiter_ref, monat, 'frei' from public.lohn_freigaben where status = 'freigegeben'
    union all select mitarbeiter_ref, monat, 'abg' from public.lohn_abrechnungsstand where abgerechnet
  ) x
  where x.monat >= to_char(current_date - interval '12 months', 'YYYY-MM')
  group by x.ref, x.monat
)
select * from (
select 'E4-10', 'Freigabe sans document', mo.ref, m.name, mo.monat, ''
  from monate mo left join ma m using (ref) where mo.frei and not mo.doc
) e(code, parametre, ref, name, monat, detail) order by ref, monat;

-- ===== E4-11 · COMPTE · E4-11 : mois abgerechnet sans Freigabe
with
kv as (
  select a.key,
         case when a.value is not null and left(ltrim(a.value), 1) in ('{', '[') then a.value::jsonb end as j
  from public.app_state a
  where a.key in ('app:stammdaten', 'state:lohnsaetze')
),
sd as (  -- la lecture de l'app : le blob, puis la clé de paie par-dessus (lohnsaetze.js, garde-fou ③)
  select coalesce((select j from kv where key = 'app:stammdaten'), '{}'::jsonb)
      || coalesce((select j from kv where key = 'state:lohnsaetze'), '{}'::jsonb) as j
),
ma as (
  select e->>'id' as ref, e->>'name' as name, coalesce(e->>'vertrag', '') as vertrag,
         e->'urlaubTage' as urlaub, nullif(btrim(coalesce(e->>'austritt', '')), '') as austritt,
         coalesce(e->>'archiviert', '') = 'true' as archiviert
  from sd, jsonb_array_elements(case when jsonb_typeof(sd.j->'mitarbeiter') = 'array' then sd.j->'mitarbeiter' else '[]'::jsonb end) e
  where nullif(e->>'id', '') is not null
),
monate as (  -- les 12 derniers mois : document déposé, Freigabe, abgerechnet
  select x.ref, x.monat,
         bool_or(x.q = 'doc') as doc, bool_or(x.q = 'frei') as frei, bool_or(x.q = 'abg') as abg
  from (
    select mitarbeiter_ref as ref, monat, 'doc' as q from public.lohn_abrechnungen
    union all select mitarbeiter_ref, monat, 'frei' from public.lohn_freigaben where status = 'freigegeben'
    union all select mitarbeiter_ref, monat, 'abg' from public.lohn_abrechnungsstand where abgerechnet
  ) x
  where x.monat >= to_char(current_date - interval '12 months', 'YYYY-MM')
  group by x.ref, x.monat
)
select code, parametre, count(distinct ref) as personnes_ou_cles, count(*) as lignes from (
select 'E4-11', 'Abgerechnet sans Freigabe', mo.ref, m.name, mo.monat, ''
  from monate mo left join ma m using (ref) where mo.abg and not mo.frei
) e(code, parametre, ref, name, monat, detail) group by code, parametre;

-- ===== E4-11 · DÉTAIL (PRIVÉ)
with
kv as (
  select a.key,
         case when a.value is not null and left(ltrim(a.value), 1) in ('{', '[') then a.value::jsonb end as j
  from public.app_state a
  where a.key in ('app:stammdaten', 'state:lohnsaetze')
),
sd as (  -- la lecture de l'app : le blob, puis la clé de paie par-dessus (lohnsaetze.js, garde-fou ③)
  select coalesce((select j from kv where key = 'app:stammdaten'), '{}'::jsonb)
      || coalesce((select j from kv where key = 'state:lohnsaetze'), '{}'::jsonb) as j
),
ma as (
  select e->>'id' as ref, e->>'name' as name, coalesce(e->>'vertrag', '') as vertrag,
         e->'urlaubTage' as urlaub, nullif(btrim(coalesce(e->>'austritt', '')), '') as austritt,
         coalesce(e->>'archiviert', '') = 'true' as archiviert
  from sd, jsonb_array_elements(case when jsonb_typeof(sd.j->'mitarbeiter') = 'array' then sd.j->'mitarbeiter' else '[]'::jsonb end) e
  where nullif(e->>'id', '') is not null
),
monate as (  -- les 12 derniers mois : document déposé, Freigabe, abgerechnet
  select x.ref, x.monat,
         bool_or(x.q = 'doc') as doc, bool_or(x.q = 'frei') as frei, bool_or(x.q = 'abg') as abg
  from (
    select mitarbeiter_ref as ref, monat, 'doc' as q from public.lohn_abrechnungen
    union all select mitarbeiter_ref, monat, 'frei' from public.lohn_freigaben where status = 'freigegeben'
    union all select mitarbeiter_ref, monat, 'abg' from public.lohn_abrechnungsstand where abgerechnet
  ) x
  where x.monat >= to_char(current_date - interval '12 months', 'YYYY-MM')
  group by x.ref, x.monat
)
select * from (
select 'E4-11', 'Abgerechnet sans Freigabe', mo.ref, m.name, mo.monat, ''
  from monate mo left join ma m using (ref) where mo.abg and not mo.frei
) e(code, parametre, ref, name, monat, detail) order by ref, monat;

-- ===== E4-12 · COMPTE · E4-12 : Funktionszusatz global : app ≠ table (par code de fonction)
with
kv as (
  select a.key,
         case when a.value is not null and left(ltrim(a.value), 1) in ('{', '[') then a.value::jsonb end as j
  from public.app_state a
  where a.key in ('app:stammdaten', 'state:lohnsaetze')
),
sd as (  -- la lecture de l'app : le blob, puis la clé de paie par-dessus (lohnsaetze.js, garde-fou ③)
  select coalesce((select j from kv where key = 'app:stammdaten'), '{}'::jsonb)
      || coalesce((select j from kv where key = 'state:lohnsaetze'), '{}'::jsonb) as j
),
kv_fz as (  -- Funktionszusätze globaux de l'app (code → €)
  select k as code,
         case when v ~ '^\s*-?[0-9]+([.,][0-9]+)?\s*$' then replace(btrim(v), ',', '.')::numeric end as zusatz
  from sd, jsonb_each_text(case when jsonb_typeof(sd.j->'funktionsZusaetze') = 'object' then sd.j->'funktionsZusaetze' else '{}'::jsonb end) t(k, v)
),
tab_fz as (
  select distinct on (funktion) funktion as code, zusatz
  from public.lohn_funktionszusaetze where gueltig_ab <= current_date
  order by funktion, gueltig_ab desc
)
select code, parametre, count(distinct ref) as personnes_ou_cles, count(*) as lignes from (
select 'E4-12', 'Funktionszusatz KV ≠ table', coalesce(k.code, t.code), null, null,
         'KV ' || coalesce(k.zusatz::text, '—') || ' / table ' || coalesce(t.zusatz::text, '—')
  from kv_fz k full join tab_fz t using (code)
  where k.zusatz is distinct from t.zusatz
) e(code, parametre, ref, name, monat, detail) group by code, parametre;

-- ===== E4-12 · DÉTAIL (PRIVÉ)
with
kv as (
  select a.key,
         case when a.value is not null and left(ltrim(a.value), 1) in ('{', '[') then a.value::jsonb end as j
  from public.app_state a
  where a.key in ('app:stammdaten', 'state:lohnsaetze')
),
sd as (  -- la lecture de l'app : le blob, puis la clé de paie par-dessus (lohnsaetze.js, garde-fou ③)
  select coalesce((select j from kv where key = 'app:stammdaten'), '{}'::jsonb)
      || coalesce((select j from kv where key = 'state:lohnsaetze'), '{}'::jsonb) as j
),
kv_fz as (  -- Funktionszusätze globaux de l'app (code → €)
  select k as code,
         case when v ~ '^\s*-?[0-9]+([.,][0-9]+)?\s*$' then replace(btrim(v), ',', '.')::numeric end as zusatz
  from sd, jsonb_each_text(case when jsonb_typeof(sd.j->'funktionsZusaetze') = 'object' then sd.j->'funktionsZusaetze' else '{}'::jsonb end) t(k, v)
),
tab_fz as (
  select distinct on (funktion) funktion as code, zusatz
  from public.lohn_funktionszusaetze where gueltig_ab <= current_date
  order by funktion, gueltig_ab desc
)
select * from (
select 'E4-12', 'Funktionszusatz KV ≠ table', coalesce(k.code, t.code), null, null,
         'KV ' || coalesce(k.zusatz::text, '—') || ' / table ' || coalesce(t.zusatz::text, '—')
  from kv_fz k full join tab_fz t using (code)
  where k.zusatz is distinct from t.zusatz
) e(code, parametre, ref, name, monat, detail) order by ref, monat;

-- ===== E4-13 · COMPTE · E4-13 : règle de Zuschlag : app ≠ table (id, proz, aktiv, gültig ab)
with
kv as (
  select a.key,
         case when a.value is not null and left(ltrim(a.value), 1) in ('{', '[') then a.value::jsonb end as j
  from public.app_state a
  where a.key in ('app:stammdaten', 'state:lohnsaetze')
),
sd as (  -- la lecture de l'app : le blob, puis la clé de paie par-dessus (lohnsaetze.js, garde-fou ③)
  select coalesce((select j from kv where key = 'app:stammdaten'), '{}'::jsonb)
      || coalesce((select j from kv where key = 'state:lohnsaetze'), '{}'::jsonb) as j
),
ma as (
  select e->>'id' as ref, e->>'name' as name, coalesce(e->>'vertrag', '') as vertrag,
         e->'urlaubTage' as urlaub, nullif(btrim(coalesce(e->>'austritt', '')), '') as austritt,
         coalesce(e->>'archiviert', '') = 'true' as archiviert
  from sd, jsonb_array_elements(case when jsonb_typeof(sd.j->'mitarbeiter') = 'array' then sd.j->'mitarbeiter' else '[]'::jsonb end) e
  where nullif(e->>'id', '') is not null
),
aktiv as (
  select * from ma
  where not archiviert and (austritt is null or austritt !~ '^\d{4}-\d{2}-\d{2}' or left(austritt, 10) >= to_char(current_date, 'YYYY-MM-DD'))
),
kv_zr as (  -- règles de Zuschlag de l'app (dernière version de chaque id)
  select r->>'id' as regel, r->>'name' as name, r->>'proz' as proz, coalesce(r->>'aktiv', 'true') as aktiv,
         coalesce(r->>'gueltigAb', '') as ab
  from sd, jsonb_array_elements(case when jsonb_typeof(sd.j->'zuschlaege'->'regeln') = 'array' then sd.j->'zuschlaege'->'regeln' else '[]'::jsonb end) r
),
tab_zr as (
  select regel_ref as regel, name, proz::text as proz, aktiv::text as aktiv, coalesce(gueltig_ab::text, '') as ab
  from public.lohn_zuschlagsregeln
)
select code, parametre, count(distinct ref) as personnes_ou_cles, count(*) as lignes from (
select 'E4-13', 'Zuschlag-Regel KV ≠ table', coalesce(k.regel, t.regel), coalesce(k.name, t.name), null,
         'KV ' || coalesce(k.proz || '% ' || k.aktiv || ' ab ' || k.ab, '—') || ' / table ' || coalesce(t.proz || '% ' || t.aktiv || ' ab ' || t.ab, '—')
  from kv_zr k full join tab_zr t on t.regel = k.regel and t.ab = k.ab
  where k.regel is null or t.regel is null
     or (case when k.proz ~ '^-?[0-9]+([.][0-9]+)?$' then k.proz::numeric end) is distinct from (case when t.proz ~ '^-?[0-9]+([.][0-9]+)?$' then t.proz::numeric end)
     or k.aktiv <> t.aktiv
) e(code, parametre, ref, name, monat, detail) group by code, parametre;

-- ===== E4-13 · DÉTAIL (PRIVÉ)
with
kv as (
  select a.key,
         case when a.value is not null and left(ltrim(a.value), 1) in ('{', '[') then a.value::jsonb end as j
  from public.app_state a
  where a.key in ('app:stammdaten', 'state:lohnsaetze')
),
sd as (  -- la lecture de l'app : le blob, puis la clé de paie par-dessus (lohnsaetze.js, garde-fou ③)
  select coalesce((select j from kv where key = 'app:stammdaten'), '{}'::jsonb)
      || coalesce((select j from kv where key = 'state:lohnsaetze'), '{}'::jsonb) as j
),
ma as (
  select e->>'id' as ref, e->>'name' as name, coalesce(e->>'vertrag', '') as vertrag,
         e->'urlaubTage' as urlaub, nullif(btrim(coalesce(e->>'austritt', '')), '') as austritt,
         coalesce(e->>'archiviert', '') = 'true' as archiviert
  from sd, jsonb_array_elements(case when jsonb_typeof(sd.j->'mitarbeiter') = 'array' then sd.j->'mitarbeiter' else '[]'::jsonb end) e
  where nullif(e->>'id', '') is not null
),
aktiv as (
  select * from ma
  where not archiviert and (austritt is null or austritt !~ '^\d{4}-\d{2}-\d{2}' or left(austritt, 10) >= to_char(current_date, 'YYYY-MM-DD'))
),
kv_zr as (  -- règles de Zuschlag de l'app (dernière version de chaque id)
  select r->>'id' as regel, r->>'name' as name, r->>'proz' as proz, coalesce(r->>'aktiv', 'true') as aktiv,
         coalesce(r->>'gueltigAb', '') as ab
  from sd, jsonb_array_elements(case when jsonb_typeof(sd.j->'zuschlaege'->'regeln') = 'array' then sd.j->'zuschlaege'->'regeln' else '[]'::jsonb end) r
),
tab_zr as (
  select regel_ref as regel, name, proz::text as proz, aktiv::text as aktiv, coalesce(gueltig_ab::text, '') as ab
  from public.lohn_zuschlagsregeln
)
select * from (
select 'E4-13', 'Zuschlag-Regel KV ≠ table', coalesce(k.regel, t.regel), coalesce(k.name, t.name), null,
         'KV ' || coalesce(k.proz || '% ' || k.aktiv || ' ab ' || k.ab, '—') || ' / table ' || coalesce(t.proz || '% ' || t.aktiv || ' ab ' || t.ab, '—')
  from kv_zr k full join tab_zr t on t.regel = k.regel and t.ab = k.ab
  where k.regel is null or t.regel is null
     or (case when k.proz ~ '^-?[0-9]+([.][0-9]+)?$' then k.proz::numeric end) is distinct from (case when t.proz ~ '^-?[0-9]+([.][0-9]+)?$' then t.proz::numeric end)
     or k.aktiv <> t.aktiv
) e(code, parametre, ref, name, monat, detail) order by ref, monat;

-- ===== E4-14 · COMPTE · E4-14 : Stichtage posés dans les Stammdaten (sd.*Ab), sans écran (inventaire §2)
with
kv as (
  select a.key,
         case when a.value is not null and left(ltrim(a.value), 1) in ('{', '[') then a.value::jsonb end as j
  from public.app_state a
  where a.key in ('app:stammdaten', 'state:lohnsaetze')
),
sd as (  -- la lecture de l'app : le blob, puis la clé de paie par-dessus (lohnsaetze.js, garde-fou ③)
  select coalesce((select j from kv where key = 'app:stammdaten'), '{}'::jsonb)
      || coalesce((select j from kv where key = 'state:lohnsaetze'), '{}'::jsonb) as j
)
select code, parametre, count(distinct ref) as personnes_ou_cles, count(*) as lignes from (
select 'E4-14', 'Stichtag posé (sd.*Ab)', k, null, null, v
  from sd, jsonb_each_text(sd.j) t(k, v) where k ~ 'Ab$'
) e(code, parametre, ref, name, monat, detail) group by code, parametre;

-- ===== E4-14 · DÉTAIL (PRIVÉ)
with
kv as (
  select a.key,
         case when a.value is not null and left(ltrim(a.value), 1) in ('{', '[') then a.value::jsonb end as j
  from public.app_state a
  where a.key in ('app:stammdaten', 'state:lohnsaetze')
),
sd as (  -- la lecture de l'app : le blob, puis la clé de paie par-dessus (lohnsaetze.js, garde-fou ③)
  select coalesce((select j from kv where key = 'app:stammdaten'), '{}'::jsonb)
      || coalesce((select j from kv where key = 'state:lohnsaetze'), '{}'::jsonb) as j
)
select * from (
select 'E4-14', 'Stichtag posé (sd.*Ab)', k, null, null, v
  from sd, jsonb_each_text(sd.j) t(k, v) where k ~ 'Ab$'
) e(code, parametre, ref, name, monat, detail) order by ref, monat;

-- ===== E4-15 · COMPTE · E4-15 : Minijob-Grenze réglée à la main (défaut du code 603)
with
kv as (
  select a.key,
         case when a.value is not null and left(ltrim(a.value), 1) in ('{', '[') then a.value::jsonb end as j
  from public.app_state a
  where a.key in ('app:stammdaten', 'state:lohnsaetze')
),
sd as (  -- la lecture de l'app : le blob, puis la clé de paie par-dessus (lohnsaetze.js, garde-fou ③)
  select coalesce((select j from kv where key = 'app:stammdaten'), '{}'::jsonb)
      || coalesce((select j from kv where key = 'state:lohnsaetze'), '{}'::jsonb) as j
)
select code, parametre, count(distinct ref) as personnes_ou_cles, count(*) as lignes from (
select 'E4-15', 'minijobGrenze réglée', 'minijobGrenze', null, null, sd.j->>'minijobGrenze'
  from sd where sd.j ? 'minijobGrenze'
) e(code, parametre, ref, name, monat, detail) group by code, parametre;

-- ===== E4-15 · DÉTAIL (PRIVÉ)
with
kv as (
  select a.key,
         case when a.value is not null and left(ltrim(a.value), 1) in ('{', '[') then a.value::jsonb end as j
  from public.app_state a
  where a.key in ('app:stammdaten', 'state:lohnsaetze')
),
sd as (  -- la lecture de l'app : le blob, puis la clé de paie par-dessus (lohnsaetze.js, garde-fou ③)
  select coalesce((select j from kv where key = 'app:stammdaten'), '{}'::jsonb)
      || coalesce((select j from kv where key = 'state:lohnsaetze'), '{}'::jsonb) as j
)
select * from (
select 'E4-15', 'minijobGrenze réglée', 'minijobGrenze', null, null, sd.j->>'minijobGrenze'
  from sd where sd.j ? 'minijobGrenze'
) e(code, parametre, ref, name, monat, detail) order by ref, monat;

-- ===== TABLEAU · DÉTAIL (PRIVÉ) · une ligne par personne active
with
kv as (
  select a.key,
         case when a.value is not null and left(ltrim(a.value), 1) in ('{', '[') then a.value::jsonb end as j
  from public.app_state a
  where a.key in ('app:stammdaten', 'state:lohnsaetze')
),
sd as (  -- la lecture de l'app : le blob, puis la clé de paie par-dessus (lohnsaetze.js, garde-fou ③)
  select coalesce((select j from kv where key = 'app:stammdaten'), '{}'::jsonb)
      || coalesce((select j from kv where key = 'state:lohnsaetze'), '{}'::jsonb) as j
),
ma as (
  select e->>'id' as ref, e->>'name' as name, coalesce(e->>'vertrag', '') as vertrag,
         e->'urlaubTage' as urlaub, nullif(btrim(coalesce(e->>'austritt', '')), '') as austritt,
         coalesce(e->>'archiviert', '') = 'true' as archiviert
  from sd, jsonb_array_elements(case when jsonb_typeof(sd.j->'mitarbeiter') = 'array' then sd.j->'mitarbeiter' else '[]'::jsonb end) e
  where nullif(e->>'id', '') is not null
),
aktiv as (
  select * from ma
  where not archiviert and (austritt is null or austritt !~ '^\d{4}-\d{2}-\d{2}' or left(austritt, 10) >= to_char(current_date, 'YYYY-MM-DD'))
),
kv_std as (
  select m.ref,
         case when (sd.j->'loehne'->m.ref->>'std') ~ '^\s*-?[0-9]+([.,][0-9]+)?\s*$'
              then replace(btrim(sd.j->'loehne'->m.ref->>'std'), ',', '.')::numeric end as std,
         case when jsonb_typeof(sd.j->'loehne'->m.ref->'zusaetze') = 'object'
              then (select count(*) from jsonb_object_keys(sd.j->'loehne'->m.ref->'zusaetze')) else 0 end as n_zusaetze
  from aktiv m, sd
),
tab_std as (
  select distinct on (s.mitarbeiter_ref) s.mitarbeiter_ref as ref, s.satz, s.gueltig_ab
  from public.lohn_stundensaetze s
  where s.art = 'grundlohn' and s.gueltig_ab <= current_date
  order by s.mitarbeiter_ref, s.gueltig_ab desc
),
monate as (  -- les 12 derniers mois : document déposé, Freigabe, abgerechnet
  select x.ref, x.monat,
         bool_or(x.q = 'doc') as doc, bool_or(x.q = 'frei') as frei, bool_or(x.q = 'abg') as abg
  from (
    select mitarbeiter_ref as ref, monat, 'doc' as q from public.lohn_abrechnungen
    union all select mitarbeiter_ref, monat, 'frei' from public.lohn_freigaben where status = 'freigegeben'
    union all select mitarbeiter_ref, monat, 'abg' from public.lohn_abrechnungsstand where abgerechnet
  ) x
  where x.monat >= to_char(current_date - interval '12 months', 'YYYY-MM')
  group by x.ref, x.monat
)
  select m.ref, m.name, m.vertrag, coalesce(m.urlaub #>> '{}', '(défaut)') as urlaub_tage,
         k.std as grundlohn_kv, t.satz as grundlohn_table, t.gueltig_ab as table_ab, k.n_zusaetze as eigene_zusaetze,
         (select count(*) from monate mo where mo.ref = m.ref and mo.doc) as mois_doc,
         (select count(*) from monate mo where mo.ref = m.ref and mo.frei) as mois_freigabe,
         (select count(*) from monate mo where mo.ref = m.ref and mo.abg) as mois_abgerechnet
  from aktiv m left join kv_std k using (ref) left join tab_std t using (ref)
order by m.vertrag, m.ref;
