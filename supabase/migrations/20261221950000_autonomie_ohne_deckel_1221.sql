-- =============================================================================
-- 20261221950000 · fix:autonomie_ohne_deckel_1221 — REMIS DANS supabase/migrations (C2-VITESSE P2, 22.12.2026, ordre COORD2).
-- Corps = docs/plan-1217/compte2/besoins/20261221090000_autonomie_ohne_deckel.sql, déjà POSÉ À LA MAIN en prod le 21.12
-- (clé AN en prod). Seul changement : chaque « alter function … rename » est fait une seule fois (to_regprocedure), pour
-- que le fichier se rejoue sans erreur sur la prod où il est déjà posé. Inverse :
-- supabase/rollback/20261221950000_autonomie_ohne_deckel_1221_inverse.sql (même garde).
-- =============================================================================
-- ============================================================
--  fix:autonomie_ohne_deckel_1221 (C2-GARDES-RETRAIT-2, 21.12.2026, ordre du Chef) — À POSER PAR COORD2.
--  UNE clé, AUS par défaut. AUS : le serveur se comporte exactement comme avant (les corps d'avant sont gardés sous
--  le suffixe _mit_deckel_1221 et appelés tels quels). AN : plus de plafond par geste :
--    · Lohn : zwilling_autonomie_grenze ne plafonne plus la paie (ni lignes lohn, ni ancres paie, ni geld 3) ;
--      zwilling_selbststaendigkeit_setzen accepte le Bereich « lohn » ;
--    · Lexoffice : les 4 fonctions reprennent le corps d'avant 20261214160200 (annonce, Freigabe automatique, ⚠ argent
--      vers Lexoffice) ;
--    · Projekte : poser EN MÊME TEMPS supabase/rollback/20261218600000_projekte_deckel_inverse.sql (données).
--  Effets hors de l'app quand la clé est AN : paie, envoi de Tankbelege à Lexoffice, Tausch inscrit dans le vrai plan,
--  documents Projekte. Fiche : docs/plan-1217/compte2/besoins/FICHE-autonomie_ohne_deckel_1221.md (bus).
--  Inverse : supabase/rollback/20261221090000_autonomie_ohne_deckel_inverse.sql.
-- ============================================================
-- La clé n'est pas écrite ici : absente de app_config.read_from = AUS (COORD2 l'allume).

create or replace function public.autonomie_ohne_deckel_tx()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'fix:autonomie_ohne_deckel_1221' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.autonomie_ohne_deckel_tx() from public, anon, authenticated;

-- ① Lohn : plafond du catalogue
create or replace function public.zwilling_autonomie_grenze_mit_deckel_1221(p_id text)
returns int language sql stable security definer set search_path = '' as $$
  select case when public.zwilling_autopilot_tx() then   -- AUTO-1214 : sous la clé, plus de plafond Geld ; paie inchangée
    case
      when k.modul = 'lohn' then public.vernetzung_schutz_wert('V3.zeile.lohn', 1)
      when exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id and a.art = 'regel'
                    and a.element in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen')) then public.vernetzung_schutz_wert('V3.zeile.lohn_anker', 2)
      when public.zwilling_stufe5_tx() and public.zwilling_stufe5_schwelle(k.id) is not null then 5
      else 4 end
  else
    case
      when k.modul = 'lohn' then public.vernetzung_schutz_wert('V3.zeile.lohn', 1)
      when exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id and a.art = 'regel'
                    and a.element in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen')) then public.vernetzung_schutz_wert('V3.zeile.lohn_anker', 2)
      when k.domaene = 'geld' then public.vernetzung_schutz_wert('V3.zeile.geld', 3)
      when public.zwilling_stufe5_tx() and public.zwilling_stufe5_schwelle(k.id) is not null then 5
      else 4 end
  end
    from public.zwilling_katalog k where k.id = p_id;
$$;
revoke all on function public.zwilling_autonomie_grenze_mit_deckel_1221(text) from public, anon, authenticated;
create or replace function public.zwilling_autonomie_grenze(p_id text)
returns int language sql stable security definer set search_path = '' as $$
  select case when public.autonomie_ohne_deckel_tx() then
    (select case when public.zwilling_stufe5_tx() and public.zwilling_stufe5_schwelle(k.id) is not null then 5 else 4 end
       from public.zwilling_katalog k where k.id = p_id)
  else public.zwilling_autonomie_grenze_mit_deckel_1221(p_id) end;
$$;

-- ② Lohn : Bereich réglable (AUS : refus inchangé « Lohn bleibt immer Stufe 1 » ; 'lohn' n'est accepté que sous la clé)
create or replace function public.zwilling_selbststaendigkeit_setzen(p_stufe int, p_domaene text default null, p_grund text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_b text := coalesce(nullif(btrim(coalesce(p_domaene, '')), ''), 'global');
  v_alt int;
  v_v int;
begin
  ich := public.zwilling_regler_garde();
  if not public.zwilling_selbst_darf(ich) then   -- 650000 D1 : AUS = leitung 'chefin' ; AN = droit sonder.zwilling_selbst_einstellen
    raise exception 'Nur die Geschäftsführung stellt die Selbstständigkeit ein' using errcode = '42501';
  end if;
  if not public.zwilling_autopilot_an() then
    raise exception 'Die Selbstständigkeit ist ausgeschaltet' using errcode = '55000';
  end if;
  if v_b in ('lohn', 'paie') and not public.autonomie_ohne_deckel_tx() then raise exception 'Lohn bleibt immer Stufe 1' using errcode = '22023'; end if;
  if v_b = 'paie' then v_b := 'lohn'; end if;
  if v_b not in ('lohn', 'global', 'ablaeufe', 'geld', 'kommunikation', 'konformitaet', 'leistung', 'planung', 'ressourcen', 'terrain', 'zentral', 'projekte')
     or (p_stufe is not null and (p_stufe < 1 or p_stufe > 5)) or (v_b = 'global' and p_stufe is null) then
    raise exception 'Ungültige Stufe' using errcode = '22023';
  end if;
  v_alt := public.zwilling_selbst_wert(v_b);
  select coalesce(max(s.version), 0) + 1 into v_v from public.zwilling_selbststaendigkeit s where s.bereich = v_b;
  insert into public.zwilling_selbststaendigkeit (bereich, stufe, version, grund, von)
  values (v_b, p_stufe, v_v, left(nullif(btrim(coalesce(p_grund, '')), ''), 300), ich);
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
  values ('autonomie', 'bereich:' || v_b, jsonb_build_object('stufe', v_alt), jsonb_build_object('stufe', p_stufe, 'version', v_v),
          nullif(btrim(coalesce(p_grund, '')), ''), ich, 'chefin');
  return jsonb_build_object('bereich', v_b, 'stufe', p_stufe, 'vorher', v_alt, 'version', v_v);
end;
$$;

-- ③ Lexoffice : corps d'avant 20261214160200 sous la clé ; AUS = corps actuel

do $od$ begin   -- idempotent (C2-VITESSE P2) : renommé une seule fois
  if to_regprocedure('public.geld_lexoffice_gewarnt_am_mit_deckel_1221(public.kraftstoff_lexoffice_belege)') is null then alter function public.geld_lexoffice_gewarnt_am(public.kraftstoff_lexoffice_belege) rename to geld_lexoffice_gewarnt_am_mit_deckel_1221; end if;
end $od$;

create or replace function public.geld_lexoffice_gewarnt_am_ohne_deckel_1221(b public.kraftstoff_lexoffice_belege)
returns timestamptz language sql stable security definer set search_path = '' as $$
  select h.gewarnt_am from public.geld_lexoffice_hinweis h
   where h.lexoffice_id = b.id and h.abdruck = public.geld_lexoffice_abdruck(b)
     and h.gewarnt_am >= public.geld_lexoffice_frist_ab(b)
$$;
revoke all on function public.geld_lexoffice_gewarnt_am_ohne_deckel_1221(public.kraftstoff_lexoffice_belege) from public, anon, authenticated;

create or replace function public.geld_lexoffice_gewarnt_am(b public.kraftstoff_lexoffice_belege)
returns timestamptz language sql stable security definer set search_path = '' as $$
  select case when public.autonomie_ohne_deckel_tx() then public.geld_lexoffice_gewarnt_am_ohne_deckel_1221(b) else public.geld_lexoffice_gewarnt_am_mit_deckel_1221(b) end;
$$;

do $od$ begin   -- idempotent (C2-VITESSE P2) : renommé une seule fois
  if to_regprocedure('public.geld_lexoffice_freigabe_um_mit_deckel_1221(public.kraftstoff_lexoffice_belege, timestamptz)') is null then alter function public.geld_lexoffice_freigabe_um(public.kraftstoff_lexoffice_belege, timestamptz) rename to geld_lexoffice_freigabe_um_mit_deckel_1221; end if;
end $od$;

create or replace function public.geld_lexoffice_freigabe_um_ohne_deckel_1221(b public.kraftstoff_lexoffice_belege, p_jetzt timestamptz default now())
returns timestamptz language sql stable security definer set search_path = '' as $$
  select coalesce(public.geld_lexoffice_gewarnt_am(b), p_jetzt) + make_interval(hours => public.geld_lexoffice_frist_stunden())
$$;
revoke all on function public.geld_lexoffice_freigabe_um_ohne_deckel_1221(public.kraftstoff_lexoffice_belege, timestamptz) from public, anon, authenticated;

create or replace function public.geld_lexoffice_freigabe_um(b public.kraftstoff_lexoffice_belege, p_jetzt timestamptz default now())
returns timestamptz language sql stable security definer set search_path = '' as $$
  select case when public.autonomie_ohne_deckel_tx() then public.geld_lexoffice_freigabe_um_ohne_deckel_1221(b, p_jetzt) else public.geld_lexoffice_freigabe_um_mit_deckel_1221(b, p_jetzt) end;
$$;

do $od$ begin   -- idempotent (C2-VITESSE P2) : renommé une seule fois
  if to_regprocedure('public.geld_lexoffice_auto_freigeben_mit_deckel_1221(timestamptz)') is null then alter function public.geld_lexoffice_auto_freigeben(timestamptz) rename to geld_lexoffice_auto_freigeben_mit_deckel_1221; end if;
end $od$;

create or replace function public.geld_lexoffice_auto_freigeben_ohne_deckel_1221(p_jetzt timestamptz default now())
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
revoke all on function public.geld_lexoffice_auto_freigeben_ohne_deckel_1221(timestamptz) from public, anon, authenticated;

create or replace function public.geld_lexoffice_auto_freigeben(p_jetzt timestamptz default now())
returns jsonb language sql volatile security definer set search_path = '' as $$
  select case when public.autonomie_ohne_deckel_tx() then public.geld_lexoffice_auto_freigeben_ohne_deckel_1221(p_jetzt) else public.geld_lexoffice_auto_freigeben_mit_deckel_1221(p_jetzt) end;
$$;

do $od$ begin   -- idempotent (C2-VITESSE P2) : renommé une seule fois
  if to_regprocedure('public.geld_autopilot_heute_mit_deckel_1221()') is null then alter function public.geld_autopilot_heute() rename to geld_autopilot_heute_mit_deckel_1221; end if;
end $od$;

create or replace function public.geld_autopilot_heute_ohne_deckel_1221()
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
revoke all on function public.geld_autopilot_heute_ohne_deckel_1221() from public, anon, authenticated;

create or replace function public.geld_autopilot_heute()
returns jsonb language sql stable security definer set search_path = '' as $$
  select case when public.autonomie_ohne_deckel_tx() then public.geld_autopilot_heute_ohne_deckel_1221() else public.geld_autopilot_heute_mit_deckel_1221() end;
$$;

revoke all on function public.geld_lexoffice_gewarnt_am(public.kraftstoff_lexoffice_belege) from public, anon, authenticated;
revoke all on function public.geld_lexoffice_freigabe_um(public.kraftstoff_lexoffice_belege, timestamptz) from public, anon, authenticated;
revoke all on function public.geld_lexoffice_auto_freigeben(timestamptz) from public, anon, authenticated, service_role;
revoke all on function public.geld_autopilot_heute() from public, anon, service_role;
grant execute on function public.geld_autopilot_heute() to authenticated;
grant execute on function public.geld_autopilot_heute_mit_deckel_1221() to authenticated;
grant execute on function public.geld_autopilot_heute_ohne_deckel_1221() to authenticated;
