-- =============================================================================
-- SERVEUR RAPIDE (10.11.2026) · 110700 — LA CLOCHE : LES DROITS UNE FOIS PAR
-- LECTURE, PLUS UNE FOIS PAR LIGNE.
-- =============================================================================
-- ÉTAT : écrite, NON posée (ni staging ni prod). À la pose : staging d'abord.
--
-- CONSTAT (staging, pg_stat_statements depuis le 30.10, lecture seule) :
--  · glocke_meldungen : 18 450 appels, 12,7 ms de moyenne, 1 189 pages par appel ;
--  · public.notifications (12 213 lignes, 12 Mo) : 17 648 balayages séquentiels,
--    194 MILLIONS de lignes lues — c'est cette lecture (un balayage par appel).
--  Le balayage lui-même est le bon plan (la cloche du bureau rend ~90 % des avis
--  vivants : l'index 20261109070200 n'est jamais choisi, idx_scan = 0). Le temps
--  est dans ce qui tourne PAR LIGNE dans le filtre :
--   a) glocke_ist_meine(n.an, n.empfaenger_id, ids) — SQL SECURITY DEFINER, donc
--      jamais fondue dans la requête : un appel de fonction par avis (12 000) pour
--      toute session hors bureau (G39, 20261109110400) ;
--   b) glocke_med_verdeckt(n.quelle_id, n.an) — plpgsql, deux expressions
--      régulières et med_stueck_verdeckt : un appel par avis de pièce, alors que
--      le résultat ne dépend que du couple (quelle_id, an) et qu'un même avis part
--      à plusieurs destinataires.
--
-- CE QUE ÇA CHANGE : le corps de glocke_meldungen, RIEN d'autre.
--  · a) la condition de glocke_ist_meine est écrite dans la requête, mot pour mot
--    (auth.uid() et glocke_meine_ids() lus une fois avant) ;
--  · b) glocke_med_verdeckt est appelée une fois par couple (quelle_id, an)
--    distinct parmi les avis de pièce retenus — la MÊME fonction, sur un
--    sous-ensemble des appels d'avant (elle est STABLE) ;
--  · le reste est identique : mêmes portes (28000 sans session ; rien si le bureau
--    ne lit pas state:notifv2), mêmes filtres, même DISTINCT ON et même ordre
--    (quelle_id, created_at desc, id), mêmes colonnes, même masque `daten` (m6).
--  · garde d'entrée ajoutée : au plus 500 types par appel (22023) — le client en
--    envoie une poignée (union des types demandés), ou null.
--
-- NE CHANGE PAS : signature, type de retour, STABLE, SECURITY DEFINER,
--  search_path = '', grants (authenticated, service_role ; ni public ni anon) ;
--  glocke_ist_meine, glocke_med_verdeckt, glocke_ist_stueck, glocke_buero,
--  glocke_meine_ids restent en place (d'autres lectures les appellent) ; aucune
--  table, aucun index, aucune policy, aucune donnée.
--
-- MESURE (PGlite, 7 413 avis vivants) :
--  · appels de fonction par lecture, COMPTÉS par Postgres (track_functions) :
--      session Mitarbeiter : glocke_ist_meine 7 413 → 0 ; glocke_med_verdeckt 327 → 122 ;
--      session bureau      : glocke_med_verdeckt 686 → 178 ;
--  · temps (indicatif, PAS un temps de prod — PGlite est plusieurs fois plus lent
--    que le staging ; machine chargée) : Mitarbeiter 140 à 170 ms → 25 à 34 ms (÷ 5) ;
--    bureau 46 à 70 ms → 38 à 52 ms.
-- PARITÉ : src/__tests__/serveur-rapide-1011/glocke-meldungen-paritaet-pglite.test.js
--  (l'ancien corps à côté du nouveau, 7 comptes × 5 listes de types, avis retirés,
--  sans `an`, de pièce masqués ou non : ligne pour ligne, dans l'ordre).
--
-- MONDES : le corps n'est remplacé que s'il est celui de prod/staging (empreinte du
--  manifeste de Production 7eff1b325a531d53618ee740fd0ebd67, espaces normalisés ;
--  md5(prosrc) = 709f1552227775aa9a46b6258ecb8c4f lu au staging le 10.11) ou déjà
--  celui-ci ; sinon NOTICE et rien ne bouge.
-- VERROU : aucun sur les tables (create or replace function).
-- ROLLBACK : rejouer 20261106140300 puis 20261109110400 (la greffe G39).
-- Rejouable.
-- =============================================================================

do $do$
declare
  v_src text := coalesce((select p.prosrc from pg_proc p where p.oid = to_regprocedure('public.glocke_meldungen(text[])')), '');
begin
  -- 7eff… : l'empreinte du manifeste de Production (supabase/baseline/manifest-produktion.json, espaces normalisés)
  if not (md5(regexp_replace(v_src, '\s+', ' ', 'g')) = '7eff1b325a531d53618ee740fd0ebd67'
          or md5(v_src) = '709f1552227775aa9a46b6258ecb8c4f' or position('SERVEUR-RAPIDE 110700' in v_src) > 0) then
    raise notice 'SERVEUR-RAPIDE 110700 : glocke_meldungen inchangée (ce monde ne porte pas le corps de prod)';
    return;
  end if;
  execute $fn$
create or replace function public.glocke_meldungen(p_typen text[] default null)
returns table (id uuid, quelle_id text, an text, typ text, prioritaet text, titel text, text text,
               ziel jsonb, deadline timestamptz, daten jsonb, created_at timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  -- SERVEUR-RAPIDE 110700 : les mêmes portes et les mêmes filtres ; les droits une fois par lecture.
  v_buero boolean;   -- m6 (140200) : seul un profil de bureau (Dispo) lit le Melder
  v_uid   uuid := auth.uid();
  v_alle  boolean;   -- G39 : le bureau lit toutes les cloches
  v_ids   text[];    -- G39 : les ids de la session hors bureau
begin
  if v_uid is null then
    raise exception 'Nicht angemeldet' using errcode = '28000';
  end if;
  if cardinality(p_typen) > 500 then
    raise exception 'glocke_meldungen : höchstens 500 Typen je Aufruf (%)', cardinality(p_typen) using errcode = '22023';
  end if;
  -- G39 : hors bureau, la cloche ne dépend plus de la copie KV (porte E16) : la session lit SES cloches.
  if not (public.app_state_lesbar('state:notifv2') or not (select public.glocke_buero())) then
    return;
  end if;
  select coalesce(p.role <> 'mitarbeiter', false) into v_buero
    from public.profiles p where p.id = v_uid and p.aktiv;
  v_buero := coalesce(v_buero, false);
  v_alle := coalesce(public.glocke_buero(), false);
  if not v_alle then v_ids := coalesce(public.glocke_meine_ids(), '{}'::text[]); end if;
  return query
    with k as materialized (
      select n.id, n.quelle_id, n.an, n.typ, n.prioritaet, n.titel, n.text, n.ziel, n.deadline, n.daten, n.created_at,
             public.glocke_ist_stueck(n.typ, n.quelle_id) as stueck
        from public.notifications n
       where n.quelle_id is not null
         and n.zurueckgezogen_am is null
         and n.typ <> 'push_probe'
         and (p_typen is null or n.typ = any (p_typen))
         -- G39 (Wilfrid 09.11.2026) : hors bureau, seulement les cloches à elle — la condition de
         -- glocke_ist_meine(n.an, n.empfaenger_id, ids), mot pour mot, sans un appel par ligne
         and (v_alle or (
                (n.empfaenger_id is not null and n.empfaenger_id = v_uid)
             or n.an = 'ma:*'
             or n.an = 'konto:' || v_uid::text
             or (n.an like 'ma:%' and substr(n.an, 4) = any (v_ids))))
    ), v as materialized (
      -- ⑩ (120500, droits-fuites B2) : glocke_med_verdeckt ne dépend que de (quelle_id, an) —
      -- une fois par couple distinct des avis de pièce, plus une fois par ligne
      select s.quelle_id, s.an, public.glocke_med_verdeckt(s.quelle_id, s.an) as verdeckt
        from (select distinct k.quelle_id, k.an from k where k.stueck) s
    )
    select distinct on (k.quelle_id)
           k.id, k.quelle_id, k.an, k.typ, k.prioritaet::text, k.titel, k.text,
           k.ziel, k.deadline,
           case when v_buero then k.daten
                else nullif(k.daten - 'anrufen' - 'anrufen_ma', '{}'::jsonb) end,
           k.created_at
      from k
      left join v on k.stueck and v.quelle_id = k.quelle_id and v.an is not distinct from k.an
     -- ⑩ : la cloche d'une pièce aux profils médicaux, à la porteuse, et pour une pièce connue non médicale — sinon masquée
     where not (k.stueck and v.verdeckt)
     order by k.quelle_id, k.created_at desc, k.id;
end;
$$
$fn$;
end
$do$;

revoke all on function public.glocke_meldungen(text[]) from public, anon;
grant execute on function public.glocke_meldungen(text[]) to authenticated, service_role;
