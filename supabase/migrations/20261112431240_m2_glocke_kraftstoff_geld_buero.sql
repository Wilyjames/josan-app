-- =============================================================================
-- M2.fautes-serveur · LOT « CLOCHE » (12.11.2026) — glocke_meldungen ne rend plus
-- les cloches Kraftstoff des autres (et leurs euros) au bureau sans la vue des montants.
-- =============================================================================
-- FAUTE (20261111423100, l.23/41/47/64-66) : SECURITY DEFINER, porte
--  app_state_lesbar('state:notifv2'), v_alle := glocke_buero(), « (v_alle or …) » : TOUT
--  profil de bureau recevait TOUTES les lignes de public.notifications. L'Einsatzleitung,
--  la Verwaltung, l'Unterkunft… lisaient ainsi « Kraftstoff-Freigabe: <betrag> »,
--  « Lohnabzug <betrag> », « … ausgezahlt » (kraftstoff/repository.js:390-393, 812-817,
--  1354-1355, 1498-1503 ; verbrauchSchaetzung.js:495-497), adressées à dispo:kraftstoff,
--  dispo:lohn ou ma:*. Ni la RLS de notifications (ses lignes), ni celle des tables
--  Kraftstoff (kraftstoff.select) ne leur ouvrent ces montants. Indépendant du masque 422100.
-- QUOI : même fonction, même signature, même corps que 20261111423100, plus UNE variable
--  (v_ks_ohne) et UNE condition dans k. Sous l'interrupteur EIN, une session de bureau
--  SANS la vue des montants — ni authorize('kraftstoff.select'), ni profil actif
--  (app_state_drole) parmi master, chefin, statistiker, lohn, kraftstoff, fuhrpark,
--  le miroir de postfachBetraegeSichtbar (src/modules/dateien/postfachGeld.js) — ne reçoit
--  plus les cloches Kraftstoff (typ kraftstoff_* / tankbeleg_*, ou quelle_id ks-*) dont elle
--  n'est pas la destinataire (empfaenger_id). Sa propre cloche reste ; toutes les autres
--  familles restent. Aujourd'hui (ed7fbec01e) cela touche : einsatzleiter, verwaltung,
--  unterkunft, fahrgemeinschaft, projektmanager, material. Ne bougent PAS : master, chefin,
--  teamleiter, qm, lnb, statistiker, lohn, kraftstoff, fuhrpark (décision métier sur qm et
--  teamleiter non prise : ils portent kraftstoff.select), ni le Mitarbeiter (G39).
-- INTERRUPTEUR (un retrait de lecture) : app_config.read_from ->> 'glocke:kraftstoff_geld_buero'.
--  absent / toute valeur ≠ "ein" : AUS, le résultat est celui de 20261111423100 pour chaque
--  profil (banc ⑤ : absent, « an », « true », « EIN »). "ein" : EIN.
--  Fiche : docs/schalter/glocke-kraftstoff-geld-buero.md. Rien n'est basculé ici.
-- DROITS : aucun ajouté ni retiré ; aucune table, aucune politique, aucune donnée.
-- ROLLBACK : immédiat : update public.app_config set value = value - 'glocke:kraftstoff_geld_buero' where key = 'read_from';
--            complet  : rejouer le bloc glocke_meldungen de 20261111423100.
-- Banc : src/__tests__/m2-glocke-geld-1112/glocke-kraftstoff-geld-buero-pglite.test.js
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
  v_ks_ohne boolean := false;   -- lot cloche (M2, 12.11.2026) : bureau SANS la vue des montants, interrupteur EIN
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
  -- lot cloche (M2, 12.11.2026) : sous read_from["glocke:kraftstoff_geld_buero"] = "ein", un profil de bureau
  -- qui n'a NI kraftstoff.select NI la vue des montants du client (postfachBetraegeSichtbar : master, chefin,
  -- statistiker, lohn, kraftstoff, fuhrpark) ne reçoit plus les cloches Kraftstoff des autres. AUS : false.
  if v_alle then
    v_ks_ohne := coalesce((select c.value ->> 'glocke:kraftstoff_geld_buero' = 'ein'
                             from public.app_config c where c.key = 'read_from'), false)
                 and not coalesce(public.authorize('kraftstoff.select'), false)
                 and coalesce(public.app_state_drole(), '') not in ('master', 'chefin', 'statistiker', 'lohn', 'kraftstoff', 'fuhrpark');
  end if;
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
         -- lot cloche : la cloche Kraftstoff d'un autre (ses euros) ne part plus vers ce bureau ; la sienne reste
         and not (v_ks_ohne
                  and (n.typ ~ '^(kraftstoff|tankbeleg)_' or n.quelle_id like 'ks-%')
                  and n.empfaenger_id is distinct from v_uid)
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
