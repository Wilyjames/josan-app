-- ============================================================
--  TRAIN 42 · P2 A24 (décision D16, lecture (a) tranchée par M4 le 14.11.2026 21:15Z) :
--  compter les cellules du Wochenplan qui portent des clés HORS du schéma de la cellule.
--  LECTURE SEULE : des SELECT uniquement, à jouer en READ ONLY (kit outils/m4/kit-lecture-sql.mjs).
--  SORTIE : des COMPTES et des NOMS DE CLÉS techniques ; aucune valeur de cellule, aucun nom,
--  aucun montant. Une clé dont le nom n'a pas la forme d'un identifiant est masquée.
--
--  Le schéma vient du format STOCKÉ, écrit par packWeek (src/lib/woche.js), clé app_state 'plan:week:<tag>' :
--   · semaine      : objet {tag, monday, blocks, rf}
--   · Kasten       : objet {a, rn, t, d, p, m, n, e, zl, sp, sl}
--   · cellule-jour : TABLEAU d[0..17] (uhrzeit … sap, sid, z, marken, stand, gesendet)
--   · cellule-pers : TABLEAU p[j][0..7] (funktion, gemeldet, abgerechnet, auto, maId, abMaId, zweitfunktion, lnwBuchstabe)
--  Une cellule écrite en OBJET (forme non compactée) est lue contre les noms longs de leererTag et de perDay.
--  Le banc src/__tests__/a23-1114/a24-cles-parasites-pglite.test.js compare ces listes à packWeek.
--  Une requête par bloc ; une requête en erreur n'arrête pas les autres (le kit les joue une à une).
-- ============================================================

-- [1] inventaire : semaines lues, valeurs qui ne sont pas un objet JSON
select count(*) as semaines,
       count(*) filter (where value is null) as valeur_nulle,
       count(*) filter (where value is not null and value !~ '^\s*\{') as pas_un_objet
  from public.app_state
 where key like 'plan:week:%';

-- [2] clés hors schéma au niveau SEMAINE et KASTEN (nom de clé, nombre d'objets qui la portent)
with w as (
  select key, value::jsonb as j from public.app_state
   where key like 'plan:week:%' and value ~ '^\s*\{'
), semaine as (
  select k from w, jsonb_object_keys(w.j) k
   where k not in ('tag', 'monday', 'blocks', 'rf')
), kasten as (
  select k from w, jsonb_array_elements(case when jsonb_typeof(w.j -> 'blocks') = 'array' then w.j -> 'blocks' else '[]'::jsonb end) b,
         jsonb_object_keys(case when jsonb_typeof(b) = 'object' then b else '{}'::jsonb end) k
   where k not in ('a', 'rn', 't', 'd', 'p', 'm', 'n', 'e', 'zl', 'sp', 'sl')
)
select niveau, case when k ~ '^[A-Za-z_][A-Za-z0-9_]{0,40}$' then k else '<forme-non-technique>' end as cle, count(*) as nombre
  from (select 'semaine' as niveau, k from semaine union all select 'kasten', k from kasten) x
 group by 1, 2 order by 1, 3 desc, 2;

-- [3] cellules : total, tableaux, objets, autres ; tableaux trop longs (positions hors schéma)
with w as (
  select value::jsonb as j from public.app_state
   where key like 'plan:week:%' and value ~ '^\s*\{'
), b as (
  select bl from w, jsonb_array_elements(case when jsonb_typeof(w.j -> 'blocks') = 'array' then w.j -> 'blocks' else '[]'::jsonb end) bl
   where jsonb_typeof(bl) = 'object'
), jour as (
  select c from b, jsonb_array_elements(case when jsonb_typeof(b.bl -> 'd') = 'array' then b.bl -> 'd' else '[]'::jsonb end) c
), pers as (
  select c from b, jsonb_array_elements(case when jsonb_typeof(b.bl -> 'p') = 'array' then b.bl -> 'p' else '[]'::jsonb end) zeile,
         jsonb_array_elements(case when jsonb_typeof(zeile) = 'array' then zeile else '[]'::jsonb end) c
), alle as (
  select 'jour' as niveau, c, 18 as max_pos from jour union all select 'personne', c, 8 from pers
)
select niveau,
       count(*) as cellules,
       count(*) filter (where jsonb_typeof(c) = 'array') as tableaux,
       count(*) filter (where jsonb_typeof(c) = 'object') as objets,
       count(*) filter (where jsonb_typeof(c) not in ('array', 'object')) as autres,
       count(*) filter (where jsonb_typeof(c) = 'array' and jsonb_array_length(c) > max_pos) as tableaux_trop_longs
  from alle group by 1 order by 1;

-- [4] cellules écrites en OBJET : clés hors schéma (nom de clé, nombre de cellules qui la portent)
with w as (
  select value::jsonb as j from public.app_state
   where key like 'plan:week:%' and value ~ '^\s*\{'
), b as (
  select bl from w, jsonb_array_elements(case when jsonb_typeof(w.j -> 'blocks') = 'array' then w.j -> 'blocks' else '[]'::jsonb end) bl
   where jsonb_typeof(bl) = 'object'
), jour as (
  select k from b, jsonb_array_elements(case when jsonb_typeof(b.bl -> 'd') = 'array' then b.bl -> 'd' else '[]'::jsonb end) c,
         jsonb_object_keys(case when jsonb_typeof(c) = 'object' then c else '{}'::jsonb end) k
   where k not in ('uhrzeit', 'kunde', 'anr', 'ln', 'lo', 're', 'status', 'kritisch', 'tp', 'ap', 'pnr', 'shareId', 'sap',
                   'sid', 'z', 'marken', 'stand', 'gesendet')
), pers as (
  select k from b, jsonb_array_elements(case when jsonb_typeof(b.bl -> 'p') = 'array' then b.bl -> 'p' else '[]'::jsonb end) zeile,
         jsonb_array_elements(case when jsonb_typeof(zeile) = 'array' then zeile else '[]'::jsonb end) c,
         jsonb_object_keys(case when jsonb_typeof(c) = 'object' then c else '{}'::jsonb end) k
   where k not in ('funktion', 'gemeldet', 'abgerechnet', 'auto', 'maId', 'abMaId', 'zweitfunktion', 'lnwBuchstabe')
)
select niveau, case when k ~ '^[A-Za-z_][A-Za-z0-9_]{0,40}$' then k else '<forme-non-technique>' end as cle, count(*) as nombre
  from (select 'jour' as niveau, k from jour union all select 'personne', k from pers) x
 group by 1, 2 order by 1, 3 desc, 2;
