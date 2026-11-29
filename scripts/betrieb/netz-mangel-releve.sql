-- =============================================================================
-- scripts/betrieb/netz-mangel-releve.sql — « RÜCKGABE MIT MANGEL » AU PREMIER ALLUMAGE (M3, bus d2fn, 29.11) : en NOMBRES.
-- À JOUER PAR M3 (psql), en prod : la transaction est READ ONLY — Postgres refuse toute écriture.
-- Du point de vue du NOYAU : les faits que tagesbericht_netz_ereignisse_fuhrpark() rend AUJOURD'HUI pour
--  fuhrpark:rueckgabe_mangel (la fonction elle-même, aucune copie de sa règle), et les propositions du réseau
--  (ereignis:fuhrpark:rueckgabe_mangel), ouvertes ou décidées. Pour chaque groupe :
--   l'âge du protocole (son jour, contre tagesbericht_heute()) : heute, 1–7 j, 8–14 j, 15–30 j, > 30 j, sans protocole
--   lisible ; « aelter_als_7 » = 8–14 + 15–30 + > 30 (la question de M3 : plus de 2 sur 5 → fenêtre trop large ?) ;
--   la branche : formulaire Josan (les cases) ou texte libre ; le protocole est-il le PREMIER du véhicule (aucun
--   précédent : rien à comparer, tout Mangel compte comme neuf), et l'art du précédent (Übernahme / Rückgabe).
-- Ce qui ne sort JAMAIS : un id (protocole, véhicule, proposition), un texte de Mangel, un nom — des nombres.
-- Banc : src/lib/zwilling/__tests__/netz-mangel-releve-pglite.test.js.
-- =============================================================================
begin transaction read only;
set local statement_timeout = '30s';

with heute as (select public.tagesbericht_heute() d),
fp as (
  select case when a.value is null or a.value = '' then null else a.value::jsonb end v
    from public.app_state a where a.key = 'state:fuhrpark'
),
p as (   -- les protocoles non révoqués, dans l'ordre de la fonction (ts, id) par véhicule
  select x.id, x.tag, x.josan, x.art,
         row_number() over (partition by x.fz order by x.ts, x.id) nr,
         lag(x.art) over (partition by x.fz order by x.ts, x.id) vorher_art
    from (
      select e.v ->> 'id' id, e.v ->> 'fahrzeugId' fz, e.v ->> 'art' art, coalesce(e.v ->> 'ts', '') ts,
             coalesce(jsonb_typeof(e.v -> 'formular') = 'object', false) josan,
             case when left(coalesce(e.v ->> 'ts', ''), 10) ~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$'
                  then left(e.v ->> 'ts', 10)::date end tag
        from fp cross join lateral jsonb_array_elements(case when jsonb_typeof(fp.v -> 'protokolle') = 'array' then fp.v -> 'protokolle' else '[]'::jsonb end) e(v)
       where jsonb_typeof(e.v) = 'object' and coalesce(e.v ->> 'widerrufen', 'false') <> 'true'
    ) x
),
r as (select public.tagesbericht_netz_ereignisse_fuhrpark() r),
fakten as (
  select 'fakten_heute'::text gruppe, f ->> 'objekt' id
    from r cross join lateral jsonb_array_elements(case when jsonb_typeof(r.r) = 'array' then r.r else '[]'::jsonb end) f
   where f ->> 'typ' = 'fuhrpark:rueckgabe_mangel'
),
vorschlaege as (
  select case when v.stand = 'offen' then 'vorschlaege_offen' else 'vorschlaege_entschieden' end gruppe,
         substr(v.anlass, length('fuhrpark:rueckgabe_mangel:') + 1) id
    from public.tagesbericht_netz_vorschlaege v
   where v.quelle = 'ereignis:fuhrpark:rueckgabe_mangel'
),
alle as (select * from fakten union all select * from vorschlaege),
z as (
  select a.gruppe, p.id pid, (heute.d - p.tag) alter_tage, p.josan, p.nr, p.vorher_art
    from alle a cross join heute left join p on p.id = a.id
),
g(gruppe, o) as (values ('fakten_heute', 1), ('vorschlaege_offen', 2), ('vorschlaege_entschieden', 3))
select g.gruppe,
       count(z.gruppe)::int as anzahl,
       count(*) filter (where z.alter_tage = 0)::int as heute,
       count(*) filter (where z.alter_tage between 1 and 7)::int as tage_1_7,
       count(*) filter (where z.alter_tage between 8 and 14)::int as tage_8_14,
       count(*) filter (where z.alter_tage between 15 and 30)::int as tage_15_30,
       count(*) filter (where z.alter_tage > 30)::int as ueber_30,
       count(*) filter (where z.gruppe is not null and (z.pid is null or z.alter_tage is null or z.alter_tage < 0))::int as ohne_protokolltag,
       count(*) filter (where z.alter_tage > 7)::int as aelter_als_7,
       count(*) filter (where z.josan)::int as josan_formular,
       count(*) filter (where z.pid is not null and not z.josan)::int as freitext,
       count(*) filter (where z.nr = 1)::int as erstes_protokoll,
       count(*) filter (where z.vorher_art = 'uebernahme')::int as vorher_uebernahme,
       count(*) filter (where z.vorher_art = 'rueckgabe')::int as vorher_rueckgabe
  from g left join z on z.gruppe = g.gruppe
 group by g.gruppe, g.o
 order by g.o;

rollback;
