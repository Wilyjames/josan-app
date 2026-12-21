-- =============================================================================
-- scripts/betrieb/netz-d2-releve.sql — RELEVÉ DES CLÉS D2 ENCORE AUS (M3, bus lsga / t29p, 29.11).
-- À JOUER PAR M3, en STAGING d'abord (psql, rôle postgres). RIEN N'EST GARDÉ : tout se passe dans UNE transaction
-- qui finit par ROLLBACK — les clés allumées le temps de la lecture, la ligne d'audit et les déclencheurs de
-- app_config sont annulés avec elle. Aucune proposition n'est écrite (seules les fonctions de LECTURE des faits sont
-- appelées ; ni lage, ni schreiben, ni ticken).
--
-- Ce qui sort : 1) les noms des clés netz déjà « an » ; 2) par type de fait : le nombre de faits aujourd'hui, et combien
-- n'ont pas encore de proposition (Anlass « <typ>:<objet> » absent de tagesbericht_netz_vorschlaege). NOMBRES ET TYPES
-- SEULEMENT : aucun objet, aucun id, aucun texte.
-- Banc : src/lib/zwilling/__tests__/netz-d2-releve-pglite.test.js (rien ne reste ; seules ces colonnes sortent).
-- =============================================================================
begin;
set local statement_timeout = '30s';

-- 1) les clés netz déjà allumées (noms seulement)
select k.key as schon_an
  from public.app_config c, jsonb_each_text(case when jsonb_typeof(c.value) = 'object' then c.value else '{}'::jsonb end) k
 where c.key = 'read_from' and k.key like 'tagesbericht:netz%' and k.value = 'an'
 order by 1;

-- 2) le temps de la lecture, toutes les clés D2 « an » (annulé par le ROLLBACK ci-dessous)
insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing;
update public.app_config set value = (case when jsonb_typeof(value) = 'object' then value else '{}'::jsonb end) || jsonb_build_object(
    'tagesbericht:netz_bussgeld', 'an', 'tagesbericht:netz_rechnung_ueberfaellig', 'an', 'tagesbericht:netz_rechnung_storno', 'an',
    'tagesbericht:netz_rechnung_bezahlt', 'an', 'tagesbericht:netz_projektierung_geprueft', 'an',
    'tagesbericht:netz_baustelle_abgeschlossen', 'an', 'tagesbericht:netz_austritt', 'an', 'tagesbericht:netz_rueckgabe_mangel', 'an')
 where key = 'read_from';

-- 3) le relevé : type, nombre, sans proposition (le réseau tagesbericht:netz doit être « an », sinon tout rend { aus })
with r(d) as (   -- les cinq fonctions de faits sont posées (900400–901100) ; une absente ferait échouer la requête, rien d'autre
  select public.tagesbericht_netz_ereignisse_fuhrpark() union all
  select public.tagesbericht_netz_ereignisse_rechnung() union all
  select public.tagesbericht_netz_ereignisse_verwaltung() union all
  select public.tagesbericht_netz_ereignisse_projektierung() union all
  select public.tagesbericht_netz_ereignisse_plan()
), f as (
  select e.v ->> 'typ' typ, e.v ->> 'objekt' objekt
    from r cross join lateral jsonb_array_elements(case when jsonb_typeof(r.d) = 'array' then r.d else '[]'::jsonb end) e(v)
)
select f.typ, count(*)::int as anzahl,
       count(*) filter (where not exists (select 1 from public.tagesbericht_netz_vorschlaege v where v.anlass = f.typ || ':' || f.objekt))::int as ohne_vorschlag
  from f
 group by f.typ
 order by f.typ;

rollback;
