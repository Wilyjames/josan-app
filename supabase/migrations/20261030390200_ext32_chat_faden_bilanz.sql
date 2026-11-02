-- =============================================================================
-- EXT-32 · 28.10.2026 · Audit 26.10 P10 (boîte des Abteilungen) et P11 (badge
-- de non-lus) — LE BILAN D'UN FIL CALCULÉ AU SERVEUR, SANS SON CONTENU.
--
-- POURQUOI. Les fils de chat vivent au KV (`chat:konv:<id>`, un blob par fil).
--   P10 : la boîte de la direction lit les fils candidats ENTIERS (W2 : par
--         lots de 60) pour n'en garder que le compte, le non-lu et la dernière
--         ligne ;
--   P11 : le badge de chaque Schicht relit le fil entier (et ses fragments de
--         chantier) pour un nombre.
--
-- CE QUE FAIT chat_faden_bilanz(p_gruppen, p_mich) : `p_gruppen` est une liste
-- de GROUPES de clés (un groupe = un fil vu par l'écran : la clé du fil, plus
-- ses fragments de chantier, dans l'ordre du client). 200 groupes et 200 clés
-- par groupe au plus. Pour chaque groupe qui a au moins une clé lisible, elle
-- rend :
--   gruppe         l'index du groupe (0…) ;
--   versionen      { clé: version } des clés trouvées ;
--   anzahl         les messages du groupe, valeurs « fausses » écartées ;
--                  p_dedup (défaut vrai) : dédoublonnés par id, le premier
--                  gagne, comme `zusammenLegen` (badge, P11) ; faux : tels quels,
--                  comme la boîte (`abteilungPosteingang`, P10) ;
--   ungelesen      la règle de `chatBilanz` (chat/logic.js) : un message de
--                  p_mich n'est jamais non-lu ; sinon non-lu si p_mich n'est
--                  pas dans gelesenVon (sans p_mich : tout compte) ;
--   letzte         le dernier message du PREMIER fil du groupe, dans l'ordre
--                  du tableau (ts, text tronqué à 2000, vonName, vonRolle) ;
--   von_ma         jusqu'à 5 derniers messages du premier fil sans vonRolle et
--                  avec un vonName (vonName, vonId) : le client y choisit le nom
--                  comme avant (`clean`) ;
--   archiviert_am / archiviert_von : du premier fil.
-- Le serveur lit les blobs ; le réseau ne porte que ces quelques champs.
--
-- LES DROITS NE BOUGENT PAS. SECURITY INVOKER : le SELECT sur app_state passe
-- par la RLS de la table (app_state_lesbar), exactement comme un GET des mêmes
-- clés. Une clé que l'appelant ne lit pas compte comme absente, comme dans la
-- lecture groupée d'aujourd'hui. Aucune écriture (la réparation de l'index
-- reste au client, inchangée).
--
-- Le client ne l'appelle que si `app_config.read_from["chat:bilanz"]` vaut
-- "server" (défaut : éteint) ; sinon, et si elle manque, la lecture groupée de
-- W2. Rejouable.
--
-- ROLLBACK :
--   drop function if exists public.chat_faden_bilanz(jsonb, text, boolean);
-- =============================================================================

create or replace function public.chat_faden_bilanz(p_gruppen jsonb, p_mich text default null, p_dedup boolean default true)
returns table (gruppe integer, versionen jsonb, anzahl integer, ungelesen integer,
               letzte jsonb, von_ma jsonb, archiviert_am jsonb, archiviert_von jsonb)
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  with g as (
    select (gi - 1)::int as gruppe, (ki - 1)::int as pos, k #>> '{}' as key
      from jsonb_array_elements(case when jsonb_typeof(p_gruppen) = 'array' then p_gruppen else '[]'::jsonb end)
           with ordinality as gg(arr, gi)
     cross join lateral jsonb_array_elements(case when jsonb_typeof(gg.arr) = 'array' then gg.arr else '[]'::jsonb end)
           with ordinality as kk(k, ki)
     where gi <= 200 and ki <= 200 and jsonb_typeof(kk.k) = 'string'
  ), s as (
    select g.gruppe, g.pos, a.key, a.version, a.value::jsonb as w
      from g join public.app_state a on a.key = g.key
     where a.key like 'chat:konv:%' and a.value is not null
  ), m as (
    select s.gruppe, s.pos, e.i, e.m,
           case when e.m -> 'id' is null or e.m -> 'id' in ('null', 'false', '0', '""') then null
                else e.m ->> 'id' end as mid
      from s
     cross join lateral jsonb_array_elements(case when jsonb_typeof(s.w -> 'messages') = 'array'
                                                  then s.w -> 'messages' else '[]'::jsonb end)
           with ordinality as e(m, i)
     where e.m not in ('null', 'false', '0', '""')
  ), md as (
    select distinct on (m.gruppe, case when p_dedup and m.mid is not null then 'i:' || m.mid
                                       else 'p:' || m.pos::text || ':' || m.i::text end) m.*
      from m
     order by m.gruppe, case when p_dedup and m.mid is not null then 'i:' || m.mid
                             else 'p:' || m.pos::text || ':' || m.i::text end, m.pos, m.i
  ), erste as (
    select distinct on (s.gruppe) s.gruppe, s.pos, s.w from s order by s.gruppe, s.pos
  )
  select e.gruppe,
         (select jsonb_object_agg(s.key, s.version) from s where s.gruppe = e.gruppe),
         (select count(*) from md where md.gruppe = e.gruppe)::int,
         (select count(*) from md
           where md.gruppe = e.gruppe
             and not (p_mich is not null and md.m -> 'vonId' = to_jsonb(p_mich))
             and (p_mich is null or not (
                   case jsonb_typeof(md.m -> 'gelesenVon')
                     when 'array'  then (md.m -> 'gelesenVon') @> jsonb_build_array(p_mich)
                     when 'string' then strpos(md.m ->> 'gelesenVon', p_mich) > 0
                     else false end)))::int,
         (select jsonb_build_object('ts', m.m -> 'ts',
                                    'text', case when jsonb_typeof(m.m -> 'text') = 'string'
                                                 then to_jsonb(left(m.m ->> 'text', 2000)) else m.m -> 'text' end,
                                    'vonName', m.m -> 'vonName', 'vonRolle', m.m -> 'vonRolle')
            from m where m.gruppe = e.gruppe and m.pos = e.pos order by m.i desc limit 1),
         (select coalesce(jsonb_agg(x.o order by x.i desc), '[]'::jsonb) from (
            select m.i, jsonb_build_object('vonName', m.m -> 'vonName', 'vonId', m.m -> 'vonId') as o
              from m where m.gruppe = e.gruppe and m.pos = e.pos
               and (m.m -> 'vonRolle' is null or m.m -> 'vonRolle' in ('null', 'false', '0', '""'))
               and jsonb_typeof(m.m -> 'vonName') = 'string' and m.m ->> 'vonName' <> '—'
               and btrim(m.m ->> 'vonName') <> ''
             order by m.i desc limit 5) x),
         e.w -> 'archiviertAm',
         e.w -> 'archiviertVon'
    from erste e
   order by e.gruppe;
$$;

comment on function public.chat_faden_bilanz(jsonb, text, boolean) is
  'EXT-32 (28.10.2026, audit P10/P11) : bilan de fils chat:konv:% par groupe (compte, non-lus selon chatBilanz, derniere ligne, '
  'archive) sans le contenu. SECURITY INVOKER : la RLS de app_state decide, comme pour un GET. 200 groupes x 200 cles au plus.';

revoke all on function public.chat_faden_bilanz(jsonb, text, boolean) from public, anon;
grant execute on function public.chat_faden_bilanz(jsonb, text, boolean) to authenticated, service_role;
