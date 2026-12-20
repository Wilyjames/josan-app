-- =============================================================================
-- 20261214160200 · AUTO-GELD (14.12.2026, INCIDENT 21:49Z) — L'ENVOI À LEXOFFICE N'EST JAMAIS AUTOMATIQUE.
-- =============================================================================
-- DÉCISION DE LA PROPRIÉTAIRE (14.12, relayée par DOK : « hotfix, ce n'est pas normal ») : au niveau 4, l'autopilot Geld
--  avait annoncé (21:49Z) la Freigabe AUTOMATIQUE de 15 Tankbelege pour le 17.12, sans la feuille « Vor dem Senden
--  prüfen », dont 12 déjà « bereits_in_lexoffice » (risque de doublons comptables). DOK a coupé autopilot:geld_1214 à
--  22:13Z ; geld_autopilot_verlauf vide : rien n'est parti. RÈGLE NEUVE (rejoint le Netz : « Fragt dich vorher : alles
--  mit Lohn oder Geld ») : quel que soit le niveau, l'autopilot Geld PROPOSE pour Lexoffice (la cloche « bereit » du
--  niveau < 4) ; il ne pose AUCUNE annonce, AUCUNE Frist, AUCUNE Freigabe. Un humain ouvre la feuille et envoie.
-- CE QUE FAIT CETTE MIGRATION (redéfinitions seulement ; AUCUN DELETE, aucune table, aucun droit élargi) :
--  ① geld_lexoffice_auto_freigeben : la branche « niveau 4 » (annonce, rappel, Freigabe) n'existe plus ; toujours le
--     mode « vorschlag » : une cloche par jour « wartet auf deine Freigabe », rien ne part. Le job pg_cron
--     geld-lexoffice-auto-freigabe reste planifié (il ne fait plus que proposer).
--  ② geld_lexoffice_gewarnt_am → toujours NULL : AUCUNE annonce n'est plus valable, ni celles du 14.12 21:49Z (les
--     15 lignes de geld_lexoffice_hinweis restent, inertes, comme trace), ni une future ; même si la clé est rallumée.
--     geld_lexoffice_freigabe_um → toujours NULL : plus aucune heure de Freigabe automatique n'est calculée.
--  ③ geld_autopilot_heute : « allein » toujours faux, « freigabe_um » toujours null, « lexoffice_nie_automatisch » vrai ;
--     « demnaechst » = les Tankbelege prêts à envoyer (pour l'écran : « Bereit zum Senden — bitte prüfen »).
--  L'Einspruch (geld_lexoffice_einspruch_setzen) reste en place, sans objet (l'écran ne le montre plus).
--  Inverse : supabase/rollback/20261214160200_geld_lexoffice_nie_automatisch_inverse.sql (corps de 20261214160000).
-- =============================================================================

-- ② aucune annonce n'est valable --------------------------------------------------------------------------------
create or replace function public.geld_lexoffice_gewarnt_am(b public.kraftstoff_lexoffice_belege)
returns timestamptz language sql stable security definer set search_path = '' as $$
  select null::timestamptz   -- 20261214160200 : l'envoi à Lexoffice n'est jamais automatique ; une annonce ne vaut plus rien
$$;
revoke all on function public.geld_lexoffice_gewarnt_am(public.kraftstoff_lexoffice_belege) from public, anon, authenticated, service_role;

create or replace function public.geld_lexoffice_freigabe_um(b public.kraftstoff_lexoffice_belege, p_jetzt timestamptz default now())
returns timestamptz language sql stable security definer set search_path = '' as $$
  select null::timestamptz   -- 20261214160200 : aucune heure de Freigabe automatique
$$;
revoke all on function public.geld_lexoffice_freigabe_um(public.kraftstoff_lexoffice_belege, timestamptz) from public, anon, authenticated, service_role;

-- ① proposer seulement, à tout niveau ----------------------------------------------------------------------------
create or replace function public.geld_lexoffice_auto_freigeben(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_tag date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_n int := 0;
  v_hinweis int := 0;
begin
  if not public.geld_autopilot_an() then
    return jsonb_build_object('lauf', 'aus');
  end if;
  if not public.kraftstoff_lexoffice_an() then
    return jsonb_build_object('lauf', 'lexoffice_aus');
  end if;
  -- à TOUT niveau (20261214160200) : proposer seulement — une cloche par jour, rien ne part, aucune annonce posée
  v_n := (select count(*)::int from public.kraftstoff_lexoffice_belege b
           where b.status = 'wartet_freigabe' and public.geld_lexoffice_auto_reif(b));
  if v_n > 0 then
    v_hinweis := public.geld_autopilot_glocke('geld_autopilot_lexoffice_bereit', 'geld-auto-lexoffice-bereit:' || v_tag::text,
                   'Tankbelege warten auf deine Freigabe an Lexoffice',
                   v_n || ' Tankbeleg(e) geprüft und bereit. Freigabe an Lexoffice im Kraftstoff-Leitstand.', p_jetzt);
  end if;
  return jsonb_build_object('lauf', 'gelaufen', 'modus', 'vorschlag', 'bereit', v_n, 'hinweis_glocken', v_hinweis, 'freigegeben', 0);
end;
$$;
comment on function public.geld_lexoffice_auto_freigeben(timestamptz) is
  'AUTO-GELD (14.12.2026, 20261214160200) : propose seulement — une cloche par jour « wartet auf deine Freigabe » quand des Tankbelege sont prêts ; l''envoi à Lexoffice n''est JAMAIS automatique, à aucun niveau (décision de la propriétaire après l''incident du 14.12 21:49Z). Job pg_cron geld-lexoffice-auto-freigabe.';
revoke all on function public.geld_lexoffice_auto_freigeben(timestamptz) from public, anon, authenticated, service_role;

-- ③ la carte : jamais « automatique » pour Lexoffice ---------------------------------------------------------------
create or replace function public.geld_autopilot_heute()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_ab timestamptz := ((now() at time zone 'Europe/Berlin')::date)::timestamp at time zone 'Europe/Berlin';
begin
  if not public.geld_autopilot_an() then
    return jsonb_build_object('an', false);
  end if;
  if auth.uid() is null or not (public.authorize('kraftstoff.bearbeiten') or public.authorize('sonder.vollzugriff')) then
    raise exception using errcode = '42501', message = 'Keine Berechtigung';
  end if;
  return jsonb_build_object(
    'an', true,
    'allein', false,
    'lexoffice_nie_automatisch', true,
    'frist_stunden', public.geld_lexoffice_frist_stunden(),
    'heute_automatisch', (select count(*)::int from public.geld_autopilot_verlauf v where v.automatisch and v.am >= v_ab),
    'wartet_auf_dich', (select count(*)::int from public.kraftstoff_lexoffice_belege b
                         where b.status = 'wartet_freigabe' and b.zurueckgezogen_am is null
                           and (b.pruefen_grund is not null or coalesce(b.name_abweichend, false) or coalesce(b.abgleich_treffer, false)
                                or exists (select 1 from public.geld_lexoffice_einspruch e where e.lexoffice_id = b.id and e.aufgehoben_am is null))),
    'demnaechst', (select count(*)::int from public.kraftstoff_lexoffice_belege b
                    where b.status = 'wartet_freigabe' and public.geld_lexoffice_auto_reif(b)),
    'liste', coalesce((select jsonb_agg(x.j order by x.id) from (
        select b.id,
               jsonb_build_object('beleg_id', b.beleg_id, 'teil_id', b.teil_id, 'voucher_nummer', b.voucher_nummer, 'beleg_datum', b.beleg_datum,
                 'freigabe_um', null, 'einspruch', false) j
          from public.kraftstoff_lexoffice_belege b
         where b.status = 'wartet_freigabe' and public.geld_lexoffice_auto_reif(b)
         order by b.id
         limit 50) x), '[]'::jsonb));
end;
$$;
revoke all on function public.geld_autopilot_heute() from public, anon, service_role;
grant execute on function public.geld_autopilot_heute() to authenticated;
