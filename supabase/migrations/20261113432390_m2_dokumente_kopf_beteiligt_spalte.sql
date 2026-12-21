-- =============================================================================
-- M2.fautes-serveur · 12.11.2026 — P1 koepfe (plan accepté par M2, bus …pe9k) : ① LA COLONNE.
-- Numéro : réserve M2, à confirmer par A.mig. Posée SEULEMENT si pg_stat_statements montre encore
-- dokumente_ma_koepfe_lesen > 150 ms en moyenne 30 min après la bascule du filtre 431340 (ordre M2).
-- =============================================================================
-- POURQUOI (banc m2-koepfe-mesure-1112) : dokumente_ma_beteiligt, appelée pour chacune des 638 têtes
-- à chaque lecture MA, normalise chaque nom (app_state_ma_namensschluessel = regexp_replace) de
-- umlauf, unterschriften et sammelverantwortlicher : 76 ms sur 141, et le coût suit le nombre
-- d'éléments par tête. Ici, les clés sont calculées UNE fois, à l'écriture de la tête.
-- CE QUE CETTE MIGRATION POSE :
--  ① public.dokumente_kopf_beteiligt_schluessel(jsonb) — IMMUTABLE, sans lecture de table ni de
--    réglage de session, search_path vide (tout qualifié). Les clés sont EXACTEMENT les
--    comparaisons de dokumente_ma_beteiligt (20261101566100) :
--      'i:' || btrim(coalesce(maId, ''))  pour chaque objet de umlauf, de unterschriften, et pour
--                                         sammelverantwortlicher (objet) ;
--      'i:' || <chaîne>                   pour chaque élément CHAÎNE de umlauf[].an (l'opérateur ?
--                                         d'aujourd'hui compare exact, sans btrim) ;
--      'n:' || namensschluessel(nom)      pour umlauf[].von, unterschriften[].name,
--                                         sammelverantwortlicher.name, quand non null.
--    Une tête qui n'est pas un objet : aucune clé. Clés dédupliquées, triées en collation "C" (octets) :
--    le contenu stocké ne dépend donc pas du lc_collate de la base.
--  ② dokumente_kopf_zeile.beteiligt text[] GENERATED ALWAYS AS (①) STORED.
--    · REMPLISSAGE des têtes existantes : par l'ALTER lui-même (réécriture de la table), SANS
--      UPDATE ni DELETE ; aucun déclencheur ne part (trg_dokumente_kopf_zeile_zug / _weg) ; seit,
--      ord_seit, kopf_t ne bougent pas : aucun delta de têtes n'est émis.
--    · TENUE À JOUR : Postgres la recalcule à chaque insert / update de la ligne, quel que soit
--      l'écrivain (dokumente_kopf_stand_setzen, dokumente_kopf_zeile_setzen…) : le lot B ne change pas.
--    · VERROU : ACCESS EXCLUSIVE sur dokumente_kopf_zeile le temps de la réécriture (mesuré en
--      PGlite, voir la fiche) : à poser en heure creuse.
--    · PAS d'index GIN : la lecture parcourt de toute façon toutes les têtes (cellules et périodes
--      se jugent par tête) ; un index ne servirait pas et coûterait à chaque écriture.
-- Rien n'est lu par cette colonne tant que 20261112431390 n'est pas posée ET basculée.
-- AUCUN droit neuf (fonction : revoke public, anon, authenticated), aucune donnée réécrite.
-- RETOUR : l'interrupteur de 431390 suffit (la colonne n'est alors plus lue). Retirer la colonne
-- est une DÉCISION À PART (ordre M2), jamais dans la procédure de retour.
-- SONDE de cohérence (lecture seule) : doit rendre 0 —
--   select count(*) from public.dokumente_kopf_zeile where beteiligt is distinct from public.dokumente_kopf_beteiligt_schluessel(kopf);
-- Fiche : docs/schalter/dokumente-ma-beteiligt-schluessel.md.
-- =============================================================================

create or replace function public.dokumente_kopf_beteiligt_schluessel(p_kopf jsonb)
returns text[]
language sql
immutable
parallel safe
set search_path to ''
as $function$
  select case when jsonb_typeof(p_kopf) is distinct from 'object' then '{}'::text[] else coalesce((
    select array_agg(distinct (t.s collate "C") order by (t.s collate "C"))
      from (
        -- umlauf : maId, an[] (chaînes), von
        select 'i:' || pg_catalog.btrim(coalesce(e.v ->> 'maId', '')) as s
          from jsonb_array_elements(case when jsonb_typeof(p_kopf -> 'umlauf') = 'array' then p_kopf -> 'umlauf' else '[]'::jsonb end) e(v)
         where jsonb_typeof(e.v) = 'object'
        union all
        select 'i:' || (a.v #>> '{}')
          from jsonb_array_elements(case when jsonb_typeof(p_kopf -> 'umlauf') = 'array' then p_kopf -> 'umlauf' else '[]'::jsonb end) e(v)
         cross join lateral jsonb_array_elements(case when jsonb_typeof(e.v) = 'object' and jsonb_typeof(e.v -> 'an') = 'array' then e.v -> 'an' else '[]'::jsonb end) a(v)
         where jsonb_typeof(a.v) = 'string'
        union all
        select 'n:' || public.app_state_ma_namensschluessel(e.v ->> 'von')
          from jsonb_array_elements(case when jsonb_typeof(p_kopf -> 'umlauf') = 'array' then p_kopf -> 'umlauf' else '[]'::jsonb end) e(v)
         where jsonb_typeof(e.v) = 'object'
        union all
        -- unterschriften : maId, name
        select 'i:' || pg_catalog.btrim(coalesce(u.v ->> 'maId', ''))
          from jsonb_array_elements(case when jsonb_typeof(p_kopf -> 'unterschriften') = 'array' then p_kopf -> 'unterschriften' else '[]'::jsonb end) u(v)
         where jsonb_typeof(u.v) = 'object'
        union all
        select 'n:' || public.app_state_ma_namensschluessel(u.v ->> 'name')
          from jsonb_array_elements(case when jsonb_typeof(p_kopf -> 'unterschriften') = 'array' then p_kopf -> 'unterschriften' else '[]'::jsonb end) u(v)
         where jsonb_typeof(u.v) = 'object'
        union all
        -- sammelverantwortlicher : maId, name
        select 'i:' || pg_catalog.btrim(coalesce(p_kopf #>> '{sammelverantwortlicher,maId}', ''))
         where jsonb_typeof(p_kopf -> 'sammelverantwortlicher') = 'object'
        union all
        select 'n:' || public.app_state_ma_namensschluessel(p_kopf #>> '{sammelverantwortlicher,name}')
         where jsonb_typeof(p_kopf -> 'sammelverantwortlicher') = 'object'
      ) t
     where t.s is not null), '{}'::text[]) end
$function$;
revoke all on function public.dokumente_kopf_beteiligt_schluessel(jsonb) from public, anon, authenticated;
comment on function public.dokumente_kopf_beteiligt_schluessel(jsonb) is
  'P1 koepfe (12.11.2026) : les clés de dokumente_ma_beteiligt d''une tête (i:<maId>, i:<an[]>, n:<namensschluessel>), pour la colonne générée dokumente_kopf_zeile.beteiligt. IMMUTABLE : jsonb pur.';

alter table public.dokumente_kopf_zeile
  add column if not exists beteiligt text[] generated always as (public.dokumente_kopf_beteiligt_schluessel(kopf)) stored;
comment on column public.dokumente_kopf_zeile.beteiligt is
  'P1 koepfe (12.11.2026) : dokumente_kopf_beteiligt_schluessel(kopf), recalculée par Postgres à chaque écriture de la ligne. Lue seulement sous read_from["dokumente:ma_beteiligt_schluessel"] = "ein" (20261112431390).';
