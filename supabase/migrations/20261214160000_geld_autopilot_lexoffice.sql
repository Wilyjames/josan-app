-- =============================================================================
-- 20261214160000 · AUTO-GELD (Z1, 14.12.2026) — AUTOPILOT GELD, LOT 1 : LA FREIGABE LEXOFFICE DES TANKBELEGE PART SEULE.
-- =============================================================================
-- ORDRE : travail/Z1/AUTO-SYSTEME-1214.md (« tout le système tourne seul, sauf la paie »), domaine AUTO-GELD.
-- LE CONSTAT : un Tankbeleg geprüft entre dans kraftstoff_lexoffice_belege en « wartet_freigabe » (20261201005100) et
--  N'EN SORT QUE par un clic (kraftstoff_lexoffice_freigeben : « An Lexoffice freigeben »). Personne au poste → la file
--  attend. La pièce part chez un tiers (Lexware Office) : c'est irréversible côté Lexware.
-- CE QUE POSE CETTE MIGRATION (objets NEUFS seulement ; aucune fonction existante redéfinie, aucun droit existant touché) :
--  ① public.geld_autopilot_an() : vrai SEULEMENT si read_from["autopilot:geld_1214"] = "an" ET la clé maîtresse
--     read_from["zwilling:autopilot_1214"] = "an" (posée par AUTO). Les deux AUS (ou l'une) = l'app d'aujourd'hui.
--  ② public.geld_autopilot_verlauf : la trace « automatisch » (et les Einsprüche), une ligne par geste, jamais effacée.
--     RLS ; LECTURE pour kraftstoff.bearbeiten / sonder.vollzugriff ; aucune écriture client ; rien pour anon.
--  ③ public.geld_lexoffice_einspruch : une ligne par unité Lexoffice arrêtée par un humain pendant le délai
--     (aufgehoben_am = l'Einspruch levé ; jamais de DELETE). RLS ; même lecture ; aucune écriture client.
--  ④ public.geld_lexoffice_auto_freigeben(p_jetzt) — le passage serveur (job pg_cron, propriétaire seul) :
--     clé AUS → {lauf:"aus"} AVANT toute autre lecture ; Lexoffice AUS (kraftstoff:lexoffice_1201) → {lauf:"lexoffice_aus"}.
--     Une unité « wartet_freigabe » part en « wartet » (exactement ce que fait la Freigabe humaine : betrag_gesendet =
--     betrag_aktuell, freigegeben_am, naechster_versuch ; freigegeben_von reste NULL = « automatisch ») quand :
--       · elle attend depuis le délai d'Einspruch du Netz (netz_motor_werte().einspruch_stunden, 24 Std. par défaut,
--         borné 1…168) — délai d'opposition, comme l'ordre le veut pour ce qui part chez un tiers ;
--       · aucun Einspruch ouvert ; pas retirée (zurueckgezogen_am) ; aucun « pruefen_grund », nom non divergent ;
--       · si la vérification d'avance est allumée (kraftstoff:lexoffice_schon_da_1208), elle a été faite depuis la
--         dernière modification et n'a rien trouvé (abgleich_am ≥ aktualisiert_am, abgleich_treffer non vrai) :
--         jamais un doublon chez Lexware.
--     Plafond : 25 unités par passage (le plafond d'actions du Netz). Une trace « automatisch » au Verlauf par unité,
--     avec la raison. UNE cloche par jour (Berlin) au profil dispo:kraftstoff seulement (quelle_id unique, rien en masse,
--     aucun nom, aucun montant) : « Tankbelege automatisch an Lexoffice freigegeben ».
--  ⑤ public.geld_lexoffice_einspruch_setzen(beleg, teil, aufheben) — l'Einspruch humain pendant le délai
--     (Kraftstoff-Manager, GF, Admin : la porte kraftstoff_lexoffice_tor, 42501 sinon) ; clé AUS → 55000 ; seulement
--     une unité encore « wartet_freigabe » (sinon 55000 « schon freigegeben ») ; idempotent ; trace au Verlauf.
--     L'Einspruch rend la main : la Freigabe redevient le clic d'hier.
--  ⑥ public.geld_autopilot_heute() — la carte du domaine : clé AUS → {an:false} ; sinon des NOMBRES seulement
--     (heute automatisch erledigt, wartet auf dich = Einspruch ouvert ou à vérifier, demnaechst = en délai).
--  ⑦ job pg_cron « geld-lexoffice-auto-freigabe », toutes les 15 min.
-- PAIE : rien lu, rien changé (aucune table ni fonction lohn ; Lohnabzug, Aufrechnung, Rückzahlung restent humains).
-- Aucun DELETE. Aucune clé allumée.
-- INVERSE : supabase/rollback/20261214160000_geld_autopilot_lexoffice_inverse.sql (retire le job et les fonctions ;
--  les deux tables et leurs lignes restent — aucun effacement).
-- BANC : src/__tests__/auto-geld-1214/geld-autopilot-lexoffice-pglite.test.js
-- =============================================================================

-- ① -------------------------------------------------------------------------------------------------------------
create or replace function public.geld_autopilot_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select c.value ->> 'zwilling:autopilot_1214' = 'an' from public.app_config c where c.key = 'read_from'), false)
     and coalesce((select c.value ->> 'autopilot:geld_1214' = 'an' from public.app_config c where c.key = 'read_from'), false)
$$;
revoke all on function public.geld_autopilot_an() from public, anon, authenticated, service_role;

-- ② -------------------------------------------------------------------------------------------------------------
create table if not exists public.geld_autopilot_verlauf (
  id          bigint generated always as identity primary key,
  art         text not null check (art in ('lexoffice_freigabe', 'einspruch', 'einspruch_aufgehoben')),
  ref         text not null check (char_length(ref) between 1 and 420),
  automatisch boolean not null,
  grund       text not null check (char_length(grund) between 1 and 300),
  von         uuid,
  am          timestamptz not null default now()
);
create index if not exists geld_autopilot_verlauf_am on public.geld_autopilot_verlauf (am);
alter table public.geld_autopilot_verlauf enable row level security;
revoke all on table public.geld_autopilot_verlauf from public, anon, authenticated;
grant select on table public.geld_autopilot_verlauf to authenticated;
drop policy if exists geld_autopilot_verlauf_lesen on public.geld_autopilot_verlauf;
create policy geld_autopilot_verlauf_lesen on public.geld_autopilot_verlauf for select to authenticated
  using (public.authorize('kraftstoff.bearbeiten') or public.authorize('sonder.vollzugriff'));
comment on table public.geld_autopilot_verlauf is
  'AUTO-GELD (14.12.2026) : Spur jeder automatischen Geste des Geld-Autopiloten (und jedes Einspruchs), nie gelöscht.';

-- ③ -------------------------------------------------------------------------------------------------------------
create table if not exists public.geld_lexoffice_einspruch (
  lexoffice_id  bigint primary key references public.kraftstoff_lexoffice_belege (id),
  von           uuid not null,
  am            timestamptz not null default now(),
  aufgehoben_am timestamptz,
  aufgehoben_von uuid
);
alter table public.geld_lexoffice_einspruch enable row level security;
revoke all on table public.geld_lexoffice_einspruch from public, anon, authenticated;
grant select on table public.geld_lexoffice_einspruch to authenticated;
drop policy if exists geld_lexoffice_einspruch_lesen on public.geld_lexoffice_einspruch;
create policy geld_lexoffice_einspruch_lesen on public.geld_lexoffice_einspruch for select to authenticated
  using (public.authorize('kraftstoff.bearbeiten') or public.authorize('sonder.vollzugriff'));
comment on table public.geld_lexoffice_einspruch is
  'AUTO-GELD (14.12.2026) : Einspruch gegen die automatische Lexoffice-Freigabe einer Einheit (aufgehoben_am statt Löschen).';

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('geld_autopilot_verlauf', 'betrieb', 'AUTO-GELD (14.12) : Spur jeder automatischen Geste des Geld-Autopiloten und jedes Einspruchs, nie gelöscht.', null, 0),
      ('geld_lexoffice_einspruch', 'betrieb', 'AUTO-GELD (14.12) : Einspruch gegen die automatische Lexoffice-Freigabe, folgt kraftstoff_lexoffice_belege.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;

-- le délai d'Einspruch du Netz (une seule source : netz_motor_werte), borné comme le moteur ------------------------
create or replace function public.geld_autopilot_einspruch_stunden()
returns int language plpgsql stable security definer set search_path = '' as $$
declare
  w jsonb := '{}'::jsonb;
begin
  if to_regprocedure('public.netz_motor_werte()') is not null then
    w := coalesce(public.netz_motor_werte(), '{}'::jsonb);
  end if;
  return case when jsonb_typeof(w -> 'einspruch_stunden') = 'number'
              then greatest(1, least(168, (w ->> 'einspruch_stunden')::numeric::int)) else 24 end;
end;
$$;
revoke all on function public.geld_autopilot_einspruch_stunden() from public, anon, authenticated, service_role;

-- les unités que le passage peut libérer (une seule règle pour le passage et pour la carte) ----------------------
create or replace function public.geld_lexoffice_auto_reif(b public.kraftstoff_lexoffice_belege)
returns boolean language sql stable security definer set search_path = '' as $$
  select b.status = 'wartet_freigabe' and b.zurueckgezogen_am is null and b.lexoffice_voucher_id is null
     and b.pruefen_grund is null and not coalesce(b.name_abweichend, false)
     and not exists (select 1 from public.geld_lexoffice_einspruch e where e.lexoffice_id = b.id and e.aufgehoben_am is null)
     and (not coalesce((select c.value ->> 'kraftstoff:lexoffice_schon_da_1208' = 'an' from public.app_config c where c.key = 'read_from'), false)
          or (b.abgleich_am is not null and b.abgleich_am >= b.aktualisiert_am and not coalesce(b.abgleich_treffer, false)))
$$;
revoke all on function public.geld_lexoffice_auto_reif(public.kraftstoff_lexoffice_belege) from public, anon, authenticated, service_role;

-- ④ -------------------------------------------------------------------------------------------------------------
create or replace function public.geld_lexoffice_auto_freigeben(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_h int;
  v_tag date := (p_jetzt at time zone 'Europe/Berlin')::date;
  r public.kraftstoff_lexoffice_belege;
  v_n int := 0;
  v_glocken int := 0;
  e uuid;
  v_id uuid;
begin
  if not public.geld_autopilot_an() then
    return jsonb_build_object('lauf', 'aus');
  end if;
  if not public.kraftstoff_lexoffice_an() then
    return jsonb_build_object('lauf', 'lexoffice_aus');
  end if;
  v_h := public.geld_autopilot_einspruch_stunden();
  for r in select b.* from public.kraftstoff_lexoffice_belege b
            where b.status = 'wartet_freigabe' and b.eingereiht_am <= p_jetzt - make_interval(hours => v_h)
              and public.geld_lexoffice_auto_reif(b)
            order by b.eingereiht_am, b.id
            limit 25
            for update skip locked loop
    update public.kraftstoff_lexoffice_belege
       set status = 'wartet', betrag_gesendet = betrag_aktuell, freigegeben_von = null, freigegeben_am = now(),
           naechster_versuch = now(), aktualisiert_am = now()
     where id = r.id and status = 'wartet_freigabe';
    if found then
      v_n := v_n + 1;
      insert into public.geld_autopilot_verlauf (art, ref, automatisch, grund, von)
      values ('lexoffice_freigabe', r.beleg_id || coalesce(':' || r.teil_id, ''), true,
              'Automatisch an Lexoffice freigegeben: Einspruchsfrist von ' || v_h || ' Std. ohne Einspruch abgelaufen.', null);
    end if;
  end loop;
  if v_n > 0 then
    perform set_config('josan.intern', 'on', true);
    foreach e in array array(select g from public.glocke_empfaenger('dispo:kraftstoff') g) loop
      v_id := null;
      insert into public.notifications as n (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, absender_id)
      values (e, 'dispo:kraftstoff', 'geld_autopilot_lexoffice', 'info'::public.notification_prioritaet,
              'Tankbelege automatisch an Lexoffice freigegeben',
              'Heute wurden Tankbelege nach Ablauf der Einspruchsfrist automatisch an Lexoffice freigegeben. Übersicht im Kraftstoff-Leitstand.',
              '{"view": "kraftstoff"}'::jsonb, 'geld-auto-lexoffice:' || v_tag::text, null)
      on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing
      returning n.id into v_id;
      if v_id is not null then v_glocken := v_glocken + 1; end if;
    end loop;
    perform set_config('josan.intern', '', true);
  end if;
  return jsonb_build_object('lauf', 'gelaufen', 'einspruch_stunden', v_h, 'freigegeben', v_n, 'glocken', v_glocken);
end;
$$;
comment on function public.geld_lexoffice_auto_freigeben(timestamptz) is
  'AUTO-GELD (14.12.2026) : libère seule vers Lexoffice les Tankbelege en wartet_freigabe dont le délai d''Einspruch du Netz est passé sans Einspruch (clés autopilot:geld_1214 + zwilling:autopilot_1214). Job pg_cron geld-lexoffice-auto-freigabe.';
revoke all on function public.geld_lexoffice_auto_freigeben(timestamptz) from public, anon, authenticated, service_role;

-- ⑤ -------------------------------------------------------------------------------------------------------------
create or replace function public.geld_lexoffice_einspruch_setzen(p_beleg_id text, p_teil_id text default null, p_aufheben boolean default false)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_id bigint;
  r public.kraftstoff_lexoffice_belege;
  v_offen boolean;
begin
  if not public.geld_autopilot_an() then
    raise exception using errcode = '55000', message = 'Der Geld-Autopilot ist nicht eingeschaltet';
  end if;
  v_id := public.kraftstoff_lexoffice_tor(p_beleg_id, p_teil_id);   -- Lexoffice AN, angemeldet, Kraftstoff-Manager/Leitung
  select * into r from public.kraftstoff_lexoffice_belege b where b.id = v_id for update;
  v_offen := exists (select 1 from public.geld_lexoffice_einspruch e where e.lexoffice_id = v_id and e.aufgehoben_am is null);
  if coalesce(p_aufheben, false) then
    if not v_offen then
      return jsonb_build_object('beleg_id', r.beleg_id, 'teil_id', r.teil_id, 'einspruch', false, 'schon', true);
    end if;
    update public.geld_lexoffice_einspruch set aufgehoben_am = now(), aufgehoben_von = auth.uid() where lexoffice_id = v_id;
    insert into public.geld_autopilot_verlauf (art, ref, automatisch, grund, von)
    values ('einspruch_aufgehoben', r.beleg_id || coalesce(':' || r.teil_id, ''), false,
            'Einspruch aufgehoben: die automatische Freigabe läuft wieder.', auth.uid());
    return jsonb_build_object('beleg_id', r.beleg_id, 'teil_id', r.teil_id, 'einspruch', false, 'schon', false);
  end if;
  if v_offen then
    return jsonb_build_object('beleg_id', r.beleg_id, 'teil_id', r.teil_id, 'einspruch', true, 'schon', true);
  end if;
  if r.status <> 'wartet_freigabe' then
    raise exception using errcode = '55000', message = 'Dieser Tankbeleg ist schon freigegeben — ein Einspruch ist nicht mehr möglich';
  end if;
  insert into public.geld_lexoffice_einspruch as x (lexoffice_id, von, am, aufgehoben_am, aufgehoben_von)
  values (v_id, auth.uid(), now(), null, null)
  on conflict (lexoffice_id) do update set von = excluded.von, am = excluded.am, aufgehoben_am = null, aufgehoben_von = null;
  insert into public.geld_autopilot_verlauf (art, ref, automatisch, grund, von)
  values ('einspruch', r.beleg_id || coalesce(':' || r.teil_id, ''), false,
          'Einspruch: dieser Tankbeleg wird nicht automatisch freigegeben, die Freigabe bleibt von Hand.', auth.uid());
  return jsonb_build_object('beleg_id', r.beleg_id, 'teil_id', r.teil_id, 'einspruch', true, 'schon', false);
end;
$$;
revoke all on function public.geld_lexoffice_einspruch_setzen(text, text, boolean) from public, anon, service_role;
grant execute on function public.geld_lexoffice_einspruch_setzen(text, text, boolean) to authenticated;

-- ⑥ -------------------------------------------------------------------------------------------------------------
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
    'einspruch_stunden', public.geld_autopilot_einspruch_stunden(),
    'heute_automatisch', (select count(*)::int from public.geld_autopilot_verlauf v where v.automatisch and v.am >= v_ab),
    'wartet_auf_dich', (select count(*)::int from public.kraftstoff_lexoffice_belege b
                         where b.status = 'wartet_freigabe' and b.zurueckgezogen_am is null
                           and (b.pruefen_grund is not null or coalesce(b.name_abweichend, false) or coalesce(b.abgleich_treffer, false)
                                or exists (select 1 from public.geld_lexoffice_einspruch e where e.lexoffice_id = b.id and e.aufgehoben_am is null))),
    'demnaechst', (select count(*)::int from public.kraftstoff_lexoffice_belege b
                    where b.status = 'wartet_freigabe' and public.geld_lexoffice_auto_reif(b)));
end;
$$;
revoke all on function public.geld_autopilot_heute() from public, anon, service_role;
grant execute on function public.geld_autopilot_heute() to authenticated;

-- ⑦ -------------------------------------------------------------------------------------------------------------
do $job$
begin
  if to_regprocedure('cron.schedule(text,text,text)') is not null then
    perform cron.schedule('geld-lexoffice-auto-freigabe', '4,19,34,49 * * * *', $c$ select public.geld_lexoffice_auto_freigeben(now()) $c$);
  else
    raise notice 'pg_cron absent — job "geld-lexoffice-auto-freigabe" à planifier au staging/prod.';
  end if;
end
$job$;
