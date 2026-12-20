-- =============================================================================
-- INVERSE de 20261214160200_geld_lexoffice_nie_automatisch.sql — rend les corps de 20261214160000 (copiés à l'identique).
-- ATTENTION : rejouer cet inverse RÉTABLIT l'envoi automatique au niveau 4 ET rend valables les annonces encore
--  présentes dans geld_lexoffice_hinweis (dont celles du 14.12 21:49Z). Ne le jouer qu'avec la clé autopilot:geld_1214
--  sur « aus », et seulement sur décision de la propriétaire. Aucun DELETE, aucune table touchée.
-- =============================================================================
create or replace function public.geld_lexoffice_gewarnt_am(b public.kraftstoff_lexoffice_belege)
returns timestamptz language sql stable security definer set search_path = '' as $$
  select h.gewarnt_am from public.geld_lexoffice_hinweis h
   where h.lexoffice_id = b.id and h.abdruck = public.geld_lexoffice_abdruck(b)
     and h.gewarnt_am >= public.geld_lexoffice_frist_ab(b)
$$;
revoke all on function public.geld_lexoffice_gewarnt_am(public.kraftstoff_lexoffice_belege) from public, anon, authenticated, service_role;

create or replace function public.geld_lexoffice_freigabe_um(b public.kraftstoff_lexoffice_belege, p_jetzt timestamptz default now())
returns timestamptz language sql stable security definer set search_path = '' as $$
  select coalesce(public.geld_lexoffice_gewarnt_am(b), p_jetzt) + make_interval(hours => public.geld_lexoffice_frist_stunden())
$$;
revoke all on function public.geld_lexoffice_freigabe_um(public.kraftstoff_lexoffice_belege, timestamptz) from public, anon, authenticated, service_role;

create or replace function public.geld_lexoffice_auto_freigeben(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_h int;
  v_tage int;
  v_tag date := (p_jetzt at time zone 'Europe/Berlin')::date;
  r public.kraftstoff_lexoffice_belege;
  v_neu bigint[];
  v_letzt bigint[];
  v_n int := 0;
  v_glocken int := 0;
  v_hinweis int := 0;
  v_schon boolean;
  v_text text;
begin
  if not public.geld_autopilot_an() then
    return jsonb_build_object('lauf', 'aus');
  end if;
  if not public.kraftstoff_lexoffice_an() then
    return jsonb_build_object('lauf', 'lexoffice_aus');
  end if;
  v_h := public.geld_lexoffice_frist_stunden();
  v_tage := greatest(1, v_h / 24);

  -- niveau < 4 : proposer seulement — une cloche par jour, rien ne part, aucune annonce posée ---------------------
  if not public.geld_autopilot_darf(4) then
    v_n := (select count(*)::int from public.kraftstoff_lexoffice_belege b
             where b.status = 'wartet_freigabe' and public.geld_lexoffice_auto_reif(b));
    if v_n > 0 then
      v_hinweis := public.geld_autopilot_glocke('geld_autopilot_lexoffice_bereit', 'geld-auto-lexoffice-bereit:' || v_tag::text,
                     'Tankbelege warten auf deine Freigabe an Lexoffice',
                     v_n || ' Tankbeleg(e) geprüft und bereit. Freigabe an Lexoffice im Kraftstoff-Leitstand.', p_jetzt);
    end if;
    return jsonb_build_object('lauf', 'gelaufen', 'modus', 'vorschlag', 'bereit', v_n, 'hinweis_glocken', v_hinweis, 'freigegeben', 0);
  end if;

  -- (a) + (b) : l'avertissement et le dernier préavis, dans UNE cloche du jour ---------------------------------------
  select coalesce(array_agg(b.id order by b.id), '{}') into v_neu from public.kraftstoff_lexoffice_belege b
   where b.status = 'wartet_freigabe' and public.geld_lexoffice_auto_reif(b) and public.geld_lexoffice_gewarnt_am(b) is null;
  select coalesce(array_agg(b.id order by b.id), '{}') into v_letzt from public.kraftstoff_lexoffice_belege b
    join public.geld_lexoffice_hinweis h on h.lexoffice_id = b.id
   where b.status = 'wartet_freigabe' and public.geld_lexoffice_auto_reif(b) and h.letzter_hinweis_am is null
     and public.geld_lexoffice_gewarnt_am(b) is not null
     and public.geld_lexoffice_freigabe_um(b, p_jetzt) <= p_jetzt + interval '24 hours';
  if cardinality(v_neu) + cardinality(v_letzt) > 0 then
    v_schon := exists (select 1 from public.notifications n where n.quelle_id = 'geld-auto-lexoffice-hinweis:' || v_tag::text);
    if not v_schon then
      v_text := case when cardinality(v_neu) > 0 then
                  'Neu in der Frist: ' || cardinality(v_neu) || ' Tankbeleg(e). Wird in ' || v_tage
                  || ' Tagen automatisch an Lexoffice freigegeben — Einspruch möglich.' else '' end
             || case when cardinality(v_letzt) > 0 then
                  case when cardinality(v_neu) > 0 then ' ' else '' end || 'Letzte Erinnerung: ' || cardinality(v_letzt)
                  || ' Tankbeleg(e) werden in 24 Std. automatisch an Lexoffice freigegeben — Einspruch möglich.' else '' end
             || ' Einspruch im Kraftstoff-Leitstand (Lexoffice).';
      v_hinweis := public.geld_autopilot_glocke('geld_autopilot_lexoffice_hinweis', 'geld-auto-lexoffice-hinweis:' || v_tag::text,
                     'Tankbelege: automatische Freigabe an Lexoffice', v_text, p_jetzt);
      -- annoncées seulement si la cloche est partie (ou s'il n'y a personne à prévenir)
      if v_hinweis > 0 or not exists (select 1 from public.glocke_empfaenger(public.geld_autopilot_empfaenger())) then
        insert into public.geld_lexoffice_hinweis (lexoffice_id, gewarnt_am, abdruck)
        select b.id, p_jetzt, public.geld_lexoffice_abdruck(b) from public.kraftstoff_lexoffice_belege b where b.id = any (v_neu)
        on conflict (lexoffice_id) do update set gewarnt_am = excluded.gewarnt_am, abdruck = excluded.abdruck, letzter_hinweis_am = null;
        update public.geld_lexoffice_hinweis set letzter_hinweis_am = p_jetzt where lexoffice_id = any (v_letzt);
      end if;
    end if;
  end if;

  -- (c) la Freigabe ---------------------------------------------------------------------------------------------
  for r in select b.* from public.kraftstoff_lexoffice_belege b
             join public.geld_lexoffice_hinweis h on h.lexoffice_id = b.id
            where b.status = 'wartet_freigabe'
              and public.geld_lexoffice_gewarnt_am(b) <= p_jetzt - make_interval(hours => v_h)
              and public.geld_lexoffice_auto_reif(b)
            order by b.eingereiht_am, b.id
            limit 25
            for update of b skip locked loop
    update public.kraftstoff_lexoffice_belege as x
       set status = 'wartet', betrag_gesendet = betrag_aktuell, freigegeben_von = null, freigegeben_am = now(),
           naechster_versuch = now(), aktualisiert_am = now()
     where x.id = r.id and x.status = 'wartet_freigabe'
       and not exists (select 1 from public.geld_lexoffice_einspruch e where e.lexoffice_id = r.id and e.aufgehoben_am is null)
       and exists (select 1 from public.geld_lexoffice_hinweis h where h.lexoffice_id = r.id and h.abdruck = public.geld_lexoffice_abdruck(x));
    if found then
      v_n := v_n + 1;
      insert into public.geld_autopilot_verlauf (art, ref, automatisch, grund, von)
      values ('lexoffice_freigabe', r.beleg_id || coalesce(':' || r.teil_id, ''), true,
              'Automatisch an Lexoffice freigegeben: Einspruchsfrist von ' || v_tage || ' Tagen (' || v_h
              || ' Std.) seit der Ankündigung nach der letzten Änderung ohne Einspruch abgelaufen.', null);
    end if;
  end loop;
  if v_n > 0 then
    v_glocken := public.geld_autopilot_glocke('geld_autopilot_lexoffice', 'geld-auto-lexoffice:' || v_tag::text,
                   'Tankbelege automatisch an Lexoffice freigegeben',
                   'Heute wurden Tankbelege nach Ablauf der Einspruchsfrist automatisch an Lexoffice freigegeben. Übersicht im Kraftstoff-Leitstand.',
                   p_jetzt);
  end if;
  return jsonb_build_object('lauf', 'gelaufen', 'modus', 'allein', 'frist_stunden', v_h, 'angekuendigt', cardinality(v_neu),
    'erinnert', cardinality(v_letzt), 'hinweis_glocken', v_hinweis, 'freigegeben', v_n, 'glocken', v_glocken);
end;
$$;
comment on function public.geld_lexoffice_auto_freigeben(timestamptz) is
  'AUTO-GELD (14.12.2026) : annonce (une cloche par jour), puis libère seule vers Lexoffice les Tankbelege en wartet_freigabe après 72 Std. sans Einspruch et au moins 24 Std. après l''annonce (clés autopilot:geld_1214 + zwilling:autopilot_1214). Job pg_cron geld-lexoffice-auto-freigabe.';
revoke all on function public.geld_lexoffice_auto_freigeben(timestamptz) from public, anon, authenticated, service_role;

create or replace function public.geld_autopilot_heute()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_ab timestamptz := ((now() at time zone 'Europe/Berlin')::date)::timestamp at time zone 'Europe/Berlin';
  v_allein boolean;
begin
  if not public.geld_autopilot_an() then
    return jsonb_build_object('an', false);
  end if;
  if auth.uid() is null or not (public.authorize('kraftstoff.bearbeiten') or public.authorize('sonder.vollzugriff')) then
    raise exception using errcode = '42501', message = 'Keine Berechtigung';
  end if;
  v_allein := public.geld_autopilot_darf(4);
  return jsonb_build_object(
    'an', true,
    'allein', v_allein,
    'frist_stunden', public.geld_lexoffice_frist_stunden(),
    'heute_automatisch', (select count(*)::int from public.geld_autopilot_verlauf v where v.automatisch and v.am >= v_ab),
    'wartet_auf_dich', (select count(*)::int from public.kraftstoff_lexoffice_belege b
                         where b.status = 'wartet_freigabe' and b.zurueckgezogen_am is null
                           and (b.pruefen_grund is not null or coalesce(b.name_abweichend, false) or coalesce(b.abgleich_treffer, false)
                                or exists (select 1 from public.geld_lexoffice_einspruch e where e.lexoffice_id = b.id and e.aufgehoben_am is null))),
    'demnaechst', (select count(*)::int from public.kraftstoff_lexoffice_belege b
                    where b.status = 'wartet_freigabe' and public.geld_lexoffice_auto_reif(b)),
    'liste', coalesce((select jsonb_agg(x.j order by x.um nulls last, x.id) from (
        select b.id, case when e.lexoffice_id is null and v_allein then public.geld_lexoffice_freigabe_um(b) end um,
               jsonb_build_object('beleg_id', b.beleg_id, 'teil_id', b.teil_id, 'voucher_nummer', b.voucher_nummer, 'beleg_datum', b.beleg_datum,
                 'freigabe_um', case when e.lexoffice_id is null and v_allein then public.geld_lexoffice_freigabe_um(b) end,
                 'einspruch', e.lexoffice_id is not null) j
          from public.kraftstoff_lexoffice_belege b
          left join public.geld_lexoffice_einspruch e on e.lexoffice_id = b.id and e.aufgehoben_am is null
         where b.status = 'wartet_freigabe' and (public.geld_lexoffice_auto_reif(b) or e.lexoffice_id is not null)
         order by 2 nulls last, b.id
         limit 50) x), '[]'::jsonb));
end;
$$;
revoke all on function public.geld_autopilot_heute() from public, anon, service_role;
grant execute on function public.geld_autopilot_heute() to authenticated;
