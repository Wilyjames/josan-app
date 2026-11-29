-- =============================================================================
-- scripts/betrieb/netz-tenue-releve.sql — TENUE DE ROUTE DU RÉSEAU (M3, bus t33p, 29.11) : un relevé en NOMBRES seulement.
-- À JOUER PAR M3 (psql), en prod comme en staging : la transaction est READ ONLY — Postgres refuse toute écriture.
--  1) l'âge des propositions OUVERTES, par tranche (< 1 j, 1–7 j, 7–14 j, 14–30 j, > 30 j), par sorte de source
--     (glocke, ereignis, kalender, schritt, ende) et par geste (starten, melden, beenden) — pour décider d'une péremption ;
--  2) les tailles réelles de ce que lisent la LAGE et les fonctions D2 (longueurs de listes, nombres de lignes) — pour
--     caler le banc de charge (netz-tenue-last-pglite, qui suppose « prod ×10 »).
-- Ce qui ne sort JAMAIS : un Anlass, un objet, un id, un texte, un nom.
-- Banc : src/lib/zwilling/__tests__/netz-tenue-releve-pglite.test.js.
-- =============================================================================
begin transaction read only;
set local statement_timeout = '30s';

-- 1) âge des propositions ouvertes
select split_part(v.quelle, ':', 1) as sorte, v.tun,
       count(*) filter (where v.erstellt_am >  now() - interval '1 day')::int as unter_1_tag,
       count(*) filter (where v.erstellt_am <= now() - interval '1 day'  and v.erstellt_am > now() - interval '7 days')::int as tage_1_7,
       count(*) filter (where v.erstellt_am <= now() - interval '7 days' and v.erstellt_am > now() - interval '14 days')::int as tage_7_14,
       count(*) filter (where v.erstellt_am <= now() - interval '14 days' and v.erstellt_am > now() - interval '30 days')::int as tage_14_30,
       count(*) filter (where v.erstellt_am <= now() - interval '30 days')::int as ueber_30_tage,
       count(*)::int as offen
  from public.tagesbericht_netz_vorschlaege v
 where v.stand = 'offen'
 group by 1, 2
 order by 1, 2;

-- 1b) les décisions déjà prises, pour comparaison (nombres)
select v.stand, count(*)::int as anzahl from public.tagesbericht_netz_vorschlaege v group by 1 order by 1;

-- 2) tailles (une ligne par mesure)
with st as (
  select a.key, case when a.value is null or a.value = '' then null else a.value::jsonb end v
    from public.app_state a
   where a.key in ('state:fuhrpark', 'state:rechnreg', 'state:kaskade_journal', 'state:projektierung_index', 'state:ketten')
), l as (
  select 'fuhrpark.fahrzeuge' mass, (select jsonb_array_length(v -> 'fahrzeuge') from st where key = 'state:fuhrpark' and jsonb_typeof(v -> 'fahrzeuge') = 'array') n
  union all select 'fuhrpark.ereignisse', (select jsonb_array_length(v -> 'ereignisse') from st where key = 'state:fuhrpark' and jsonb_typeof(v -> 'ereignisse') = 'array')
  union all select 'fuhrpark.versicherungen', (select jsonb_array_length(v -> 'versicherungen') from st where key = 'state:fuhrpark' and jsonb_typeof(v -> 'versicherungen') = 'array')
  union all select 'fuhrpark.protokolle', (select jsonb_array_length(v -> 'protokolle') from st where key = 'state:fuhrpark' and jsonb_typeof(v -> 'protokolle') = 'array')
  union all select 'rechnreg.rows', (select jsonb_array_length(v -> 'rows') from st where key = 'state:rechnreg' and jsonb_typeof(v -> 'rows') = 'array')
  union all select 'kaskade_journal', (select jsonb_array_length(v) from st where key = 'state:kaskade_journal' and jsonb_typeof(v) = 'array')
  union all select 'projektierung_index', (select jsonb_array_length(v) from st where key = 'state:projektierung_index' and jsonb_typeof(v) = 'array')
  union all select 'ketten', (select jsonb_array_length(v) from st where key = 'state:ketten' and jsonb_typeof(v) = 'array')
  union all select 'baustellen', (select count(*)::int from public.baustellen)
  union all select 'notifications', (select count(*)::int from public.notifications)
  union all select 'notifications_24h', (select count(*)::int from public.notifications where created_at > now() - interval '1 day')
  union all select 'fuhrpark_kb', (select (octet_length(a.value) / 1024)::int from public.app_state a where a.key = 'state:fuhrpark')
)
select mass, coalesce(n, 0)::int as anzahl from l order by mass;

rollback;
