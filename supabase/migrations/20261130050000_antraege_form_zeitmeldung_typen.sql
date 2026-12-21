-- =============================================================================
-- 20261130050000 (30.11.2026, m3/istzeit-lohn-ma, décision de la coordination) — LA GARDE DE FORME DE
-- state:antraege CONNAÎT LES DEUX TYPS DE T05 : « nachmeldung » et « reklamation ».
--
-- CONSTAT (banc src/__tests__/ist-lohn-1130/zeitmeldung-antrag-form-pglite.test.js, droits de production) :
-- read_from["zeit:nachmeldung_reklamation"] = "an" et read_from["zeit:ist_bestreiten_1121"] = "an" en production
-- (relevé lecture seule du 30.11), et read_from["antraege.form_check"] = "ein". La garde de forme
-- (20261111429850, trg_17_app_state_antraege_form) borne le typ d'une entrée NEUVE à urlaub, krank, gespraech,
-- sonstige, sonst, tausch, vorschuss ; T05 (12.11, modules/zeitMeldung) est venu APRÈS sans l'étendre. « Tag
-- nachmelden », « Reklamieren » et « Zeiten bestreiten » du Mitarbeiter sont donc refusés 23514 (« unbekannter
-- Typ ») : l'Antrag n'arrive jamais au Lohn ni à la Disposition.
--
-- LE GESTE, ET SEULEMENT LUI : `create or replace public.antraege_form_verstoesse` — le corps de 20261111429850
-- (seule migration qui la définit), MOT POUR MOT, sauf la liste de `typ_bekannt`, qui gagne 'nachmeldung' et
-- 'reklamation'. Aucune autre règle ne change : la charge exacte de zeitMeldung/logic.js (nachmeldungPayload,
-- reklamationPayload, art ist_bestreiten) passe déjà id_pflicht, id_eindeutig, name_pflicht et status_bekannt ;
-- von_datum, bis_datum et bis_vor_von ne jugent que urlaub/krank (banc ③). Mêmes attributs (sql, immutable,
-- search_path), même revoke. La garde, son interrupteur et son déclencheur ne sont pas touchés.
-- PROVENANCE DU CORPS : le dépôt (20261111429850) — le corps PROD n'a PAS été relu (lecture de production bornée à
-- app_config.read_from pour ce lot). md5(prosrc), base reconstruite (banc ③) : AVANT 6c780fba7f8b818da596e2802f848483,
-- APRÈS 9f22ca8496c916bc70e59ff07f54908f. À COMPARER EN PRODUCTION AVANT LA POSE (doit rendre la valeur AVANT) :
--   select md5(prosrc) from pg_proc where oid = 'public.antraege_form_verstoesse(jsonb, jsonb)'::regprocedure;
-- REJOUABLE (create or replace). Aucune donnée touchée.
-- ROLLBACK : rejouer le bloc `create or replace function public.antraege_form_verstoesse` de 20261111429850.
-- =============================================================================

create or replace function public.antraege_form_verstoesse(p_neu jsonb, p_alt jsonb)
returns table (regel text, eintrag_id text, wert text)
language sql
immutable
set search_path = public, pg_temp
as $$
  with
  alt_alle as (
    select x e, coalesce(case when jsonb_typeof(x) = 'object' then x ->> 'id' end, '') k
      from jsonb_array_elements(case when jsonb_typeof(p_alt) = 'array' then p_alt else '[]'::jsonb end) x
  ),
  alt as (
    select distinct on (k) k id, e from alt_alle where k <> '' order by k
  ),
  neu as (
    select x e, o ord, coalesce(case when jsonb_typeof(x) = 'object' then x ->> 'id' end, '') k
      from jsonb_array_elements(case when jsonb_typeof(p_neu) = 'array' then p_neu else '[]'::jsonb end)
           with ordinality t(x, o)
  ),
  -- changées ou neuves : aucune entrée ancienne identique (même clé, même contenu)
  g as (
    select n.e, n.ord, n.k, a.e a
      from neu n left join alt a on a.id = n.k and n.k <> ''
     where not exists (select 1 from alt_alle y where y.k = n.k and y.e = n.e)
  ),
  ob as (select * from g where jsonb_typeof(e) = 'object'),
  v as (
    select 'liste'::text regel, ''::text eintrag_id, left(p_neu::text, 60) wert, 0::bigint ord
     where jsonb_typeof(p_neu) is distinct from 'array'
    union all
    select 'eintrag_objekt', '#' || ord, left(e::text, 60), ord from g where jsonb_typeof(e) <> 'object'
    union all
    select 'id_pflicht', '#' || ord, coalesce(e ->> 'id', ''), ord from ob
     where a is null and (jsonb_typeof(e -> 'id') is null
                          or jsonb_typeof(e -> 'id') not in ('string', 'number')
                          or btrim(e ->> 'id') = '')
    union all
    select 'id_eindeutig', n.k, n.k, min(n.ord) from neu n
     where n.k <> ''
     group by n.k
    having count(*) > 1
       and count(*) > (select count(*) from alt_alle y where y.k = n.k)
    union all
    select 'name_pflicht', k, coalesce(e ->> 'name', ''), ord from ob
     where (a is null or (a -> 'name') is distinct from (e -> 'name'))
       and (jsonb_typeof(e -> 'name') is distinct from 'string' or btrim(e ->> 'name') = '')
    union all
    select 'typ_bekannt', k, coalesce(e ->> 'typ', ''), ord from ob
     where (a is null or (a -> 'typ') is distinct from (e -> 'typ'))
       and coalesce(e ->> 'typ', '') not in ('urlaub', 'krank', 'gespraech', 'sonstige', 'sonst', 'tausch', 'vorschuss',
                                             'nachmeldung', 'reklamation')   -- 20261130050000 : T05 (zeitMeldung)
    union all
    select 'status_bekannt', k, coalesce(e ->> 'status', ''), ord from ob
     where (a is null or (a -> 'status') is distinct from (e -> 'status'))
       and coalesce(e ->> 'status', '') not in ('eingereicht', 'in_pruefung', 'pruefung', 'beantragt', 'kollege',
             'rueckfrage', 'genehmigt', 'abgelehnt', 'storniert', 'abgezogen', 'umgesetzt', 'entfallen', 'zurueckgezogen')
    union all
    select 'von_datum', k, coalesce(e ->> 'von', ''), ord from ob
     where e ->> 'typ' in ('urlaub', 'krank')
       and (a is null or (a -> 'typ') is distinct from (e -> 'typ') or (a -> 'von') is distinct from (e -> 'von'))
       and not public.antraege_form_tag_ok(e ->> 'von')
    union all
    select 'bis_datum', k, coalesce(e ->> 'bis', ''), ord from ob
     where e ->> 'typ' in ('urlaub', 'krank')
       and (a is null or (a -> 'typ') is distinct from (e -> 'typ') or (a -> 'bis') is distinct from (e -> 'bis'))
       and coalesce(btrim(e ->> 'bis'), '') <> ''
       and not public.antraege_form_tag_ok(e ->> 'bis')
    union all
    select 'bis_vor_von', k, (e ->> 'von') || ' > ' || (e ->> 'bis'), ord from ob
     where e ->> 'typ' in ('urlaub', 'krank')
       and (a is null or (a -> 'typ') is distinct from (e -> 'typ') or (a -> 'von') is distinct from (e -> 'von')
            or (a -> 'bis') is distinct from (e -> 'bis'))
       and public.antraege_form_tag_ok(e ->> 'von') and public.antraege_form_tag_ok(e ->> 'bis')
       and btrim(e ->> 'bis') < btrim(e ->> 'von')
  )
  select regel, eintrag_id, wert from v order by ord, regel;
$$;
revoke all on function public.antraege_form_verstoesse(jsonb, jsonb) from public, anon, authenticated;
