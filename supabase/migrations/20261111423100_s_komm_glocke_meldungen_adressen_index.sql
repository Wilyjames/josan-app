-- =============================================================================
-- M2.s-komm · S-KOMM-07 (11.11.2026) — glocke_meldungen hors bureau : la lecture
-- des cloches d'un Mitarbeiter passe par les index, plus par un parcours entier.
-- =============================================================================
-- CONSTAT (20261110110700_serveur_rapide_glocke_meldungen.sql:112-116) : hors
--  bureau, le filtre « (n.an like 'ma:%' and substr(n.an, 4) = any (v_ids)) »
--  interdit l'index notifications_an_idx : chaque ouverture de cloche d'un
--  Mitarbeiter parcourt TOUTE la table notifications (Seq Scan).
-- QUOI : même fonction, même signature, mêmes portes, MÊME résultat. Le tableau
--  des adresses de la session est construit une fois avant la requête
--  (v_adr = 'ma:*', 'konto:<uid>', 'ma:<id>' pour chaque id de glocke_meine_ids),
--  et le filtre devient « n.an = any (v_adr) » : strictement la même condition
--  (n.an like 'ma:%' and substr(n.an, 4) = x  ⇔  n.an = 'ma:' || x).
--  Le chemin bureau (v_alle) ne change pas d'un octet.
-- DROITS : inchangés. Aucune table touchée.
-- ROLLBACK : rejouer le bloc glocke_meldungen de 20261110110700.
-- Banc : src/__tests__/m2-s-komm/lot2-glocke-pglite.test.js (S-KOMM-07)
-- =============================================================================

CREATE OR REPLACE FUNCTION public.glocke_meldungen(p_typen text[] DEFAULT NULL::text[])
 RETURNS TABLE(id uuid, quelle_id text, an text, typ text, prioritaet text, titel text, text text, ziel jsonb, deadline timestamp with time zone, daten jsonb, created_at timestamp with time zone)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  -- SERVEUR-RAPIDE 110700 : les mêmes portes et les mêmes filtres ; les droits une fois par lecture.
  v_buero boolean;   -- m6 (140200) : seul un profil de bureau (Dispo) lit le Melder
  v_uid   uuid := auth.uid();
  v_alle  boolean;   -- G39 : le bureau lit toutes les cloches
  v_ids   text[];    -- G39 : les ids de la session hors bureau
  v_adr   text[];    -- S-KOMM-07 : les adresses entières de la session hors bureau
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
  if not v_alle then
    v_adr := array['ma:*', 'konto:' || v_uid::text]
             || coalesce(array(select 'ma:' || x from unnest(v_ids) x where x is not null), '{}'::text[]);
  end if;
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
         -- S-KOMM-07 : la même condition, écrite en adresses ENTIÈRES (v_adr) pour que
         -- notifications_an_idx la serve (substr(n.an, 4) l'en empêchait)
         and (v_alle or (
                (n.empfaenger_id is not null and n.empfaenger_id = v_uid)
             or n.an = any (v_adr)))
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
$function$;
