-- =============================================================================
-- 20261214180100 · Z1 AUTO-VERW (14.12.2026) — « tout tourne seul, sauf la paie » : domaine Verwaltung & Konformität.
-- Lot 1 · LES NICHTKONFORMITÄTEN SE RELANCENT SEULES (inventaire AUTO-VERW, ligne NK-Register).
-- =============================================================================
-- CONSTAT : le registre des NK (state:nichtkonformitaeten, lib/audit/nichtkonformitaeten.js) calcule deux files —
--  « mesure en retard » (fristUeberschritten) et « efficacité à vérifier » (wirksamkeitOffen) — mais seulement dans
--  le navigateur de celui qui ouvre l'écran QM. Personne en ligne : personne n'est relancé, la Frist passe sans suite.
-- CE QUE POSE CETTE MIGRATION (additive ; autopilot_verwaltung_an() faux = AUS = rien lu, rien écrit) :
--  ① public.verw_nk_fristen_ticken(p_jetzt) — le TICK quotidien, même règle que nkOffeneSchritte (client) :
--    · garde du domaine (autopilot:verwaltung_1214 + zwilling:autopilot_1214) → sinon {lauf:"aus"} AVANT toute lecture ;
--    · waechter_uhr.aktiv = false → {lauf:"uhr_aus"} ; registre illisible → {lauf:"quelle_unlesbar"}, rien envoyé ni retiré ;
--    · dossier ouvert (sans abschluss) ; mesure vivante (sans zurueckgezogenAm), non déclarée faite (gemeldetAm vide),
--      Frist (jour) < aujourd'hui (Berlin) → cloche « wichtig » au profil dispo:qm, une par mesure
--      (quelle_id « auto-verw-nk-frist:<nk>:<mesure> ») ;
--    · dossier ouvert sans contrôle d'efficacité, toutes les mesures vivantes déclarées faites → cloche « info » à
--      dispo:qm (« auto-verw-nk-wirksam:<nk> ») ;
--    · PLAFONDS : 10 cloches neuves par lauf ; 3 cloches neuves de ces deux sortes par destinataire et par jour ;
--    · LA SORTIE : mesure déclarée faite / retirée, efficacité vérifiée, dossier clos ou disparu → la cloche est RETIRÉE
--      (zurueckgezogen_am), jamais effacée ;
--    · une trace « automatisch » au Verlauf (event_log, domaene « verwaltung ») quand le lauf a envoyé ou retiré ;
--      aucun nom (ni « verantwortlich », ni texte libre du dossier) : le titre fixe et la Frist.
--  ② pg_cron « auto-verw-nk-fristen » '23 5 * * *' (chaque jour 05:23 UTC) — sans effet tant que la garde est fausse.
-- RESTE HUMAIN : décider la mesure, la déclarer faite, vérifier l'efficacité, clore (R13 : un humain, une preuve).
-- DROITS : SECURITY DEFINER, search_path '' ; exécutable par PERSONNE ; seul le job l'appelle. Aucune table neuve, aucun
--  DELETE, aucune table de paie lue.
-- INVERSE : supabase/rollback/20261214180100_autopilot_verwaltung_nk_fristen_inverse.sql (retire le job et la fonction ;
--  aucune cloche effacée).
-- BANC : src/modules/verwaltung/__tests__/autopilot-verw-nk-1214-pglite.test.js
-- =============================================================================

create or replace function public.verw_nk_fristen_ticken(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_heute date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_tag_cap date := (now() at time zone 'Europe/Berlin')::date;   -- le plafond compte les cloches réellement écrites ce jour
  v_alle jsonb; n jsonb; m jsonb; v_lebend jsonb;
  v_soll text[] := '{}'; v_sollj jsonb; v_q text; v_titel text; v_text text; v_prio text; v_frist text;
  e uuid; v_id uuid; v_gesetzt int := 0; v_weg int := 0; v_gekappt int := 0;
begin
  if not public.autopilot_verwaltung_an() then
    return jsonb_build_object('lauf', 'aus');
  end if;
  if to_regclass('public.waechter_uhr') is null
     or not coalesce((select u.aktiv from public.waechter_uhr u where u.id = 1), false) then
    return jsonb_build_object('lauf', 'uhr_aus');
  end if;
  begin
    select a.value::jsonb into v_alle from public.app_state a where a.key = 'state:nichtkonformitaeten';
    if v_alle is null then v_alle := '[]'::jsonb; end if;
    if jsonb_typeof(v_alle) <> 'array' then raise exception 'keine Liste'; end if;
  exception when others then
    return jsonb_build_object('lauf', 'quelle_unlesbar');   -- weder senden noch räumen
  end;
  perform set_config('josan.intern', 'on', true);
  for n in select x from jsonb_array_elements(v_alle) x
            where jsonb_typeof(x) = 'object' and coalesce(x ->> 'id', '') ~ '^[A-Za-z0-9_.#|-]{1,80}$'
              and ((x -> 'abschluss') is null or jsonb_typeof(x -> 'abschluss') = 'null') loop
    continue when jsonb_typeof(n) <> 'object' or coalesce(n ->> 'id', '') !~ '^[A-Za-z0-9_.#|-]{1,80}$';
    select coalesce(jsonb_agg(y), '[]'::jsonb) into v_lebend
      from jsonb_array_elements(case when jsonb_typeof(n -> 'massnahmen') = 'array' then n -> 'massnahmen' else '[]'::jsonb end) y
     where jsonb_typeof(y) = 'object' and coalesce(y ->> 'zurueckgezogenAm', '') = '';
    -- ① les mesures en retard
    for m in select y from jsonb_array_elements(v_lebend) y loop
      v_frist := left(coalesce(m ->> 'frist', ''), 10);
      continue when coalesce(m ->> 'gemeldetAm', '') <> '' or v_frist !~ '^\d{4}-\d{2}-\d{2}$'
                 or coalesce(m ->> 'id', '') !~ '^[A-Za-z0-9_.#|-]{1,80}$';
      continue when v_frist::date >= v_heute;
      v_q := 'auto-verw-nk-frist:' || (n ->> 'id') || ':' || (m ->> 'id');
      v_soll := v_soll || v_q;
      v_titel := 'Maßnahme überfällig — automatisch erinnert';
      v_text := 'Eine Maßnahme einer Nichtkonformität war bis ' || to_char(v_frist::date, 'DD.MM.YYYY')
                || ' fällig und ist nicht als erledigt gemeldet.';
      v_prio := 'wichtig';
      foreach e in array array(select g from public.glocke_empfaenger('dispo:qm') g) loop
        if v_gesetzt >= 10 or (select count(*) from public.notifications x
              where x.empfaenger_id = e and x.typ = 'auto_verw_nk'
                and (x.created_at at time zone 'Europe/Berlin')::date = v_tag_cap) >= 3 then
          if not exists (select 1 from public.notifications x where x.empfaenger_id = e and x.quelle_id = v_q) then v_gekappt := v_gekappt + 1; end if;
          continue;
        end if;
        v_id := null;
        insert into public.notifications as x (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, absender_id)
        values (e, 'dispo:qm', 'auto_verw_nk', v_prio::public.notification_prioritaet, v_titel, v_text, '{"view": "qm"}'::jsonb, v_q, null)
        on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing
        returning x.id into v_id;
        if v_id is not null then v_gesetzt := v_gesetzt + 1; end if;
      end loop;
    end loop;
    -- ② l'efficacité à vérifier : toutes les mesures vivantes faites, aucun contrôle
    if jsonb_array_length(v_lebend) > 0
       and not exists (select 1 from jsonb_array_elements(v_lebend) y where coalesce(y ->> 'gemeldetAm', '') = '')
       and ((n -> 'wirksamkeit') is null or jsonb_typeof(n -> 'wirksamkeit') = 'null') then
      v_q := 'auto-verw-nk-wirksam:' || (n ->> 'id');
      v_soll := v_soll || v_q;
      foreach e in array array(select g from public.glocke_empfaenger('dispo:qm') g) loop
        if v_gesetzt >= 10 or (select count(*) from public.notifications x
              where x.empfaenger_id = e and x.typ = 'auto_verw_nk'
                and (x.created_at at time zone 'Europe/Berlin')::date = v_tag_cap) >= 3 then
          if not exists (select 1 from public.notifications x where x.empfaenger_id = e and x.quelle_id = v_q) then v_gekappt := v_gekappt + 1; end if;
          continue;
        end if;
        v_id := null;
        insert into public.notifications as x (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, absender_id)
        values (e, 'dispo:qm', 'auto_verw_nk', 'info'::public.notification_prioritaet, 'Wirksamkeit prüfen — automatisch erinnert',
                'Alle Maßnahmen einer Nichtkonformität sind erledigt gemeldet; die Wirksamkeit ist noch nicht geprüft.',
                '{"view": "qm"}'::jsonb, v_q, null)
        on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing
        returning x.id into v_id;
        if v_id is not null then v_gesetzt := v_gesetzt + 1; end if;
      end loop;
    end if;
  end loop;
  -- la sortie : ce qui n'est plus dû est retiré, jamais effacé
  select coalesce(jsonb_object_agg(x, true), '{}'::jsonb) into v_sollj from unnest(v_soll) x;
  update public.notifications x set zurueckgezogen_am = now()
   where x.typ = 'auto_verw_nk' and x.zurueckgezogen_am is null and not (v_sollj ? x.quelle_id);
  get diagnostics v_weg = row_count;
  if v_gesetzt > 0 or v_weg > 0 then
    insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, grund, payload, demo, quelle_key)
    values (now(), 'verwaltung.nk_fristen', 'verwaltung', 'nk_fristen_automatisch', null, 'automatisch',
            'Nichtkonformitäten: überfällige Maßnahmen und offene Wirksamkeitsprüfungen automatisch an das QM erinnert.',
            jsonb_build_object('gesetzt', v_gesetzt, 'zurueckgezogen', v_weg, 'gekappt', v_gekappt, 'soll', cardinality(v_soll)),
            false, 'autopilot_verwaltung_1214');
  end if;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'soll', cardinality(v_soll), 'gesetzt', v_gesetzt, 'zurueckgezogen', v_weg, 'gekappt', v_gekappt);
end $$;
comment on function public.verw_nk_fristen_ticken(timestamptz) is
  'Z1 AUTO-VERW (14.12.2026) : NK — mesures en retard et efficacité à vérifier, cloche automatique au QM (plafonds 10/lauf, 3/jour/destinataire), retrait sans DELETE, trace automatisch ; sous autopilot:verwaltung_1214 + zwilling:autopilot_1214. AUS = rien lu. Job pg_cron auto-verw-nk-fristen.';
revoke all on function public.verw_nk_fristen_ticken(timestamptz) from public, anon, authenticated, service_role;

do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    perform cron.schedule('auto-verw-nk-fristen', '23 5 * * *', $job$ select public.verw_nk_fristen_ticken(now()) $job$);
  else
    raise notice 'pg_cron absent — job "auto-verw-nk-fristen" à planifier au staging/prod.';
  end if;
end $$;
