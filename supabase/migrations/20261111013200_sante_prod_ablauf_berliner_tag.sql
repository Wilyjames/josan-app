-- =============================================================================
-- 20261111013200_sante_prod_ablauf_berliner_tag.sql — LOT H · décision n°32 du 11.11.2026 (ordre de Wilfrid)
-- NON POSÉE. Staging d'abord, puis prod, par la fenêtre qui pose (jamais par le lot).
--
-- CONSTAT (banc src/__tests__/sante-prod/s1-waechter-uhr-ticken-t23-pglite.test.js, rouge de 00h à 01h à Berlin,
--  mesuré le 11.11.2026 à 00:35) : dokumente_ablauf_pruefen() compte « J-30 / J-7 » par `current_date`. La session
--  du cron est en UTC : de 00:00 à 01:00 à Berlin (02:00 l'été) c'est encore la veille. Le reste du tick
--  (waechter_uhr_ticken : v_heute = (now() at time zone 'Europe/Berlin')::date ; dok_ablauf_ma_glocken) compte au jour
--  de Berlin. Dans cette heure, la pièce du porteur est à J-7 et celle du bureau à J-8 : la cloche du bureau et
--  l'escalade partent une à deux heures après minuit au lieu de minuit.
--
-- GESTE (et rien d'autre) : UNE expression — `current_date` devient `(now() at time zone 'Europe/Berlin')::date` dans
--  le calcul de v_tage. Le texte PART de la dernière définition (20261108120000, elle-même partie de 20261106120510 ①)
--  et en garde tout, à l'octet : signature, SECURITY DEFINER, search_path, le repère « DROITS-FUITES Ma-2 » (lu par
--  la garde trg_df_waechter_ma2_garde), la cloche du bureau sous la clé du navigateur, le texte neutre de
--  l'Einsatzleiter, les erinnerungen, le statut, le planbar, les droits (revoke public / grant service_role).
--  Aucune donnée touchée, aucun droit changé. Rejouable (create or replace).
--
-- CE QUI NE CHANGE PAS : dokument_status_wert() (20260718400000) compte toujours par current_date — le statut
--  « abgelaufen » bascule donc encore à minuit UTC. Hors de la décision n°32 ; noté dans
--  docs/LOT-H-FAUTES-HORS-PERIMETRE.md (F-H1, reste).
--
-- AVANT / APRÈS LA POSE : aucun code client ne dépend de cette heure ; la clé de la cloche
--  (dok-ablauf:<id KV>:<ablaufAm>:<palier>) et celle du journal (dokument_warnung:<id>:<palier>) ne portent pas le
--  jour courant : une alerte déjà partie ne repart pas, aucune n'est perdue.
-- PAS D'INTERRUPTEUR : le changement ne déplace qu'une alerte d'une à deux heures vers minuit de Berlin, et la tâche
--  entière est déjà derrière waechter_uhr.aktiv (AUS en prod à ce jour).
-- ROLLBACK : rejouer dokumente_ablauf_pruefen de 20261108120000 (revoke public / grant service_role).
-- =============================================================================

create or replace function public.dokumente_ablauf_pruefen()
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  r        record;
  v_tage   int;
  w        int;
  v_alerts int := 0;
  v_ev     bigint;
begin
  -- DROITS-FUITES Ma-2 (06.11.2026), T4 Ma-6 : le texte de l'Einsatzleiter ne nomme JAMAIS le type.
  -- SANTE-PROD S1 (d) (06.11.2026) : la cloche du bureau ne double plus celle du navigateur.
  for r in
    select d.id, d.mitarbeiter_id, d.ablauf_am, d.typ_id, t.warnung_tage, t.name as typ_name,
           coalesce(nullif(d.source_key, ''), d.id::text) as kv_id,          -- SANTE-PROD S1 (d) : l'id du KV
           case when jsonb_typeof(d.daten -> 'ablaufAm') = 'string' then d.daten ->> 'ablaufAm' end as kv_ablauf
    from public.ma_dokumente d
    join public.dokument_typen t on t.id = d.typ_id
    where d.deleted_at is null
  loop
    -- 1) Rafraîchir le snapshot du status (le temps a pu passer).
    update public.ma_dokumente
      set status = public.dokument_status_wert(r.ablauf_am, r.warnung_tage)
      where id = r.id
        and status is distinct from public.dokument_status_wert(r.ablauf_am, r.warnung_tage);

    if r.ablauf_am is null then
      continue;
    end if;
    v_tage := r.ablauf_am - (now() at time zone 'Europe/Berlin')::date;   -- décision n°32 (11.11.2026) : le jour de BERLIN, comme le reste du tick

    -- 2) Alertes J-30 / J-7 (chaque palier une seule fois par document).
    for w in select unnest(r.warnung_tage) loop
      if v_tage = w then
        v_ev := public.log_event('dokument.ablauf_warnung', 'ma_dokumente', r.id,
          jsonb_build_object('tage', w, 'ablauf_am', r.ablauf_am),
          'dokument_warnung:' || r.id::text || ':' || w::text);
        if v_ev is not null then   -- pas déjà émis
          insert into public.erinnerungen (typ, ref_tabelle, ref_id, naechste_am, stufe, eskalation_rolle)
          values ('dokument_ablauf', 'ma_dokumente', r.id, r.ablauf_am::timestamptz,
                  case when w >= 30 then 1 else 2 end, 'teamleiter');
          -- SANTE-PROD S1 (d) : le bureau, sous la clé de SA cloche (dok-ablauf:<id KV>:<ablaufAm>:<palier>,
          -- verwaltung/repository.js:2658), et seulement si elle n'est pas déjà posée — jamais un jumeau.
          perform set_config('josan.intern', 'on', true);
          insert into public.notifications as n
            (empfaenger_id, an, typ, prioritaet, titel, text, ziel, ref_tabelle, ref_id, quelle_id, absender_id)
          select e, 'dispo:verwaltung', 'dokument_ablauf', 'wichtig'::public.notification_prioritaet,
                 'Dokument läuft ab', r.typ_name || ' läuft in ' || w || ' Tagen ab.',   -- le texte de 120510 ①, inchangé
                 '{"view":"dokumente"}'::jsonb, 'ma_dokumente', r.id,
                 left('dok-ablauf:' || r.kv_id || ':' || coalesce(nullif(r.kv_ablauf, ''), r.ablauf_am::text) || ':' || w::text, 160),
                 null
            from public.glocke_empfaenger('dispo:verwaltung') e
          on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing;
          perform set_config('josan.intern', '', true);
          perform public.benachrichtige_rolle('einsatzleiter', 'dokument_ablauf', 'wichtig',
            'Dokument läuft ab', 'Ein Nachweis läuft in ' || w || ' Tagen ab.',
            'ma_dokumente', r.id);
          v_alerts := v_alerts + 1;
        end if;
      end if;
    end loop;

    -- 3) Réévaluer le planbar (couvre le cas « expiré par écoulement du temps »).
    perform public.mitarbeiter_planbar_setzen(r.mitarbeiter_id);
  end loop;

  return jsonb_build_object('alerts', v_alerts);
end $$;
revoke execute on function public.dokumente_ablauf_pruefen() from public;
grant execute on function public.dokumente_ablauf_pruefen() to service_role;

comment on function public.dokumente_ablauf_pruefen() is
  'J-30/J-7 des pièces (P5) : statut, erinnerungen, planbar ; cloche neutre à l''Einsatzleiter (DROITS-FUITES Ma-2) ; cloche du bureau sous la clé du navigateur dok-ablauf:<id KV>:<ablaufAm>:<palier>, jamais un jumeau (SANTE-PROD S1, 20261108120000).';
