-- =============================================================================
-- 20261224015100 · Z1 (24.12.2026, compte 4, donné par COORD) : L'ESCALADE DU JOUR D'EXPIRATION — UNE CLOCHE AVEC LA LISTE, PAS UNE PAR PAPIER.
-- ÉCRITE SEULEMENT : COORD la pose, après 20261224013700, AVANT LE 31.12. Aucune clé.
--
-- CONSTAT : 292 papiers tombent le même jour (production, 24.12., compté par COORD2). Ce jour-là, erinnerungen_verarbeiten sonnerait une cloche par papier,
--   par compte et par rappel ouvert (30 jours et 7 jours) : la même avalanche qu'à minuit le 24.
-- CORRECTIF : les papiers d'un passage sont dits ensemble à la fin.
--   ① l'escalade : dès deux papiers, une cloche-liste au bureau (qui, combien, combien bloquent la personne) ; le deuxième rappel du même papier ne resonne pas.
--   ② « Unbeantwortet » à l'Einsatzplaner : une cloche, un nombre.   ③ un seul papier : les cloches d'hier, au caractère.
--   ④ signal_namen_1223 nomme les deux types neufs ; la liste d'escalade part, comme l'autre, quand tout est réglé.
-- CE QUI NE CHANGE PAS : les rappels d'une Schicht, d'un Tankbeleg, d'un LN ; les étapes, les dates et le journal des rappels ; droits, signatures.
-- MÉDICAL : la liste ne nomme aucun document ; un papier médical est seulement compté.
-- ROLLBACK : supabase/rollback/20261224015100_dok_eskalation_eine_glocke_1224_inverse.sql
-- BANC : src/__tests__/serveur-1224/dok-ablauf-eine-glocke-pglite.test.js
-- =============================================================================
do $plan$
begin
  if to_regclass('public.signale_v2_plan') is not null then
    insert into public.signale_v2_plan (typ, neu_typ, profile, kanal, ablauf, frist_std, frist_wt)
    select 'eskalation_dokument_ablauf_liste', p.neu_typ, p.profile, p.kanal, p.ablauf, p.frist_std, p.frist_wt
      from public.signale_v2_plan p where p.typ = 'eskalation_dokument_ablauf'
    on conflict (typ) do nothing;
  end if;
end
$plan$;

create or replace function public.dok_eskalation_sagen_1224(p_erst uuid[], p_esk jsonb)
returns void
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $sagen$
declare
  v_liste  text := 'dok-ablauf-eskalation:' || (now() at time zone 'Europe/Berlin')::date::text;
  v_intern text := coalesce(current_setting('josan.intern', true), '');
  v_n      int := (select count(distinct x) from unnest(p_erst) x);
  v_was    jsonb;
  v_neu    int;
  v_sperrt int;
  v_prio   public.notification_prioritaet;
  r        record;
begin
  -- « Unbeantwortet » : à l'Einsatzplaner
  if v_n = 1 then
    perform public.benachrichtige_rolle('einsatzplaner', 'erinnerung_offen', 'wichtig', 'Unbeantwortet: Dokument läuft ab', 'Erinnerung verschickt — Eskalation bei weiterer Nichtreaktion.', 'ma_dokumente', p_erst[1]);
  elsif v_n > 1 then
    perform public.benachrichtige_rolle('einsatzplaner', 'erinnerung_offen', 'wichtig', format('Unbeantwortet: %s Dokumente laufen ab', v_n), 'Erinnerung verschickt — Eskalation bei weiterer Nichtreaktion.');
  end if;
  v_n := (select count(distinct e ->> 'dok') from jsonb_array_elements(p_esk) e);
  if v_n = 0 then return; end if;
  if v_n = 1 and not exists (select 1 from public.dok_ablauf_gesagt_1224 s where s.liste = v_liste) then
    for r in select distinct (e ->> 'dok')::uuid as ref_id, e ->> 'rolle' as rolle from jsonb_array_elements(p_esk) e loop
      perform public.benachrichtige_rolle(r.rolle::public.rolle, 'eskalation_dokument_ablauf', (case when public.dokument_ablauf_sperrt(r.ref_id) then 'kritisch' else 'wichtig' end)::public.notification_prioritaet,
        'Eskalation: Dokument läuft ab',
        case when public.dokument_ablauf_sperrt(r.ref_id) then 'Nach dem Ablauf gesperrt, weil die Sperre für dieses Dokument eingeschaltet ist — bitte erneuern lassen.'
             else 'Bitte erneuern lassen. Erinnerung, kein Sperrgrund.' end, 'ma_dokumente', r.ref_id);
    end loop;
    return;
  end if;
  insert into public.dok_ablauf_gesagt_1224 (quelle_id, dok, liste)
  select distinct 'dok-ablauf-esk:' || z.kv || ':' || coalesce(z.ablauf_am::text, '') || ':0', z.kv, v_liste
    from (select coalesce(nullif(d.source_key, ''), d.id::text) as kv, d.ablauf_am from public.ma_dokumente d
           where d.id in (select (e ->> 'dok')::uuid from jsonb_array_elements(p_esk) e) and d.deleted_at is null and not public.dokument_ablauf_erledigt(d.id)) z
  on conflict (quelle_id) do nothing;
  get diagnostics v_neu = row_count;
  if v_neu = 0 then return; end if;                                   -- le deuxième rappel des mêmes papiers, ou tout est déjà réglé
  select count(*) filter (where public.dokument_ablauf_sperrt(d.id)) into v_sperrt
    from public.dok_ablauf_gesagt_1224 s join public.ma_dokumente d on coalesce(nullif(d.source_key, ''), d.id::text) = s.dok where s.liste = v_liste;
  v_prio := case when v_sperrt > 0 then 'kritisch' else 'wichtig' end;
  v_was  := public.dok_ablauf_liste_text_1224(v_liste);
  v_was  := v_was || jsonb_build_object('titel', 'Eskalation: ' || (v_was ->> 'titel'), 'text', left(concat_ws(' · ', 'Bitte erneuern lassen',
              case when v_sperrt > 0 then v_sperrt || ' davon sperren die Person nach dem Ablauf' else 'kein Sperrgrund' end, v_was ->> 'text'), 2000));
  if public.signale_v2_an() then
    perform set_config('josan.intern', 'on', true);
    insert into public.notifications as n (empfaenger_id, an, typ, prioritaet, titel, text, ziel, daten, quelle_id, push_gesendet_am, push_ergebnis)
    select e, 'dispo:verwaltung', 'eskalation_dokument_ablauf_liste', v_prio, v_was ->> 'titel', v_was ->> 'text', '{"view":"dokumente"}'::jsonb, v_was -> 'daten', v_liste, now(), 'nur_glocke'
      from (select distinct g as e from public.glocke_empfaenger('dispo:verwaltung') g) z
    on conflict (empfaenger_id, quelle_id) where quelle_id is not null do update
       set prioritaet = excluded.prioritaet, titel = excluded.titel, text = excluded.text, daten = coalesce(n.daten, '{}'::jsonb) || excluded.daten, created_at = now(),
           gelesen_am = null, bestaetigt_am = null, abgelehnt_am = null, ablehnung_grund = null, zurueckgezogen_am = null;
    perform set_config('josan.intern', v_intern, true);
  else                                                                 -- sans signale_v2 : au rôle du rappel, un nombre, aucun nom
    for r in select distinct e ->> 'rolle' as rolle from jsonb_array_elements(p_esk) e loop
      perform public.benachrichtige_rolle(r.rolle::public.rolle, 'eskalation_dokument_ablauf_liste', v_prio, v_was ->> 'titel',
        case when v_sperrt > 0 then 'Bitte erneuern lassen. ' || v_sperrt || ' davon sperren die Person nach dem Ablauf.' else 'Bitte erneuern lassen. Erinnerung, kein Sperrgrund.' end);
    end loop;
  end if;
end
$sagen$;
revoke all on function public.dok_eskalation_sagen_1224(uuid[], jsonb) from public, anon, authenticated;

do $z1$
declare
  r     record;
  v_def text;
begin
  for r in select * from (values
    ('public.erinnerungen_verarbeiten()',
     $a$  v_titel text;
$a$,
     $b$  v_titel text;
  v_erst  uuid[] := '{}';   -- 20261224015100 : les papiers de ce passage, dits ensemble à la fin
  v_esk   jsonb := '[]'::jsonb;
$b$),
    ('public.erinnerungen_verarbeiten()',
     $a$      perform public.benachrichtige_rolle(
        'einsatzplaner', 'erinnerung_offen', 'wichtig',
        format('Unbeantwortet: %s', v_titel),
        'Erinnerung verschickt — Eskalation bei weiterer Nichtreaktion.',
        r.ref_tabelle, r.ref_id
      );
$a$,
     $b$      if r.typ = 'dokument_ablauf' then v_erst := v_erst || r.ref_id; else   -- 20261224015100
      perform public.benachrichtige_rolle(
        'einsatzplaner', 'erinnerung_offen', 'wichtig',
        format('Unbeantwortet: %s', v_titel),
        'Erinnerung verschickt — Eskalation bei weiterer Nichtreaktion.',
        r.ref_tabelle, r.ref_id
      );
      end if;
$b$),
    ('public.erinnerungen_verarbeiten()',
     $a$      perform public.benachrichtige_rolle(
        r.eskalation_rolle, 'eskalation_' || r.typ, (case when r.typ = 'dokument_ablauf' and not public.dokument_ablauf_sperrt(r.ref_id) then 'wichtig' else 'kritisch' end)::public.notification_prioritaet,
        format('Eskalation: %s', v_titel),
        case when r.typ <> 'dokument_ablauf' then 'Keine Reaktion trotz Erinnerung — bitte übernehmen.'
             when public.dokument_ablauf_sperrt(r.ref_id) then 'Nach dem Ablauf gesperrt, weil die Sperre für dieses Dokument eingeschaltet ist — bitte erneuern lassen.'
             else 'Bitte erneuern lassen. Erinnerung, kein Sperrgrund.' end,
        r.ref_tabelle, r.ref_id
      );
$a$,
     $b$      if r.typ = 'dokument_ablauf' then v_esk := v_esk || jsonb_build_object('dok', r.ref_id, 'rolle', r.eskalation_rolle); else   -- 20261224015100
      perform public.benachrichtige_rolle(
        r.eskalation_rolle, 'eskalation_' || r.typ, (case when r.typ = 'dokument_ablauf' and not public.dokument_ablauf_sperrt(r.ref_id) then 'wichtig' else 'kritisch' end)::public.notification_prioritaet,
        format('Eskalation: %s', v_titel),
        case when r.typ <> 'dokument_ablauf' then 'Keine Reaktion trotz Erinnerung — bitte übernehmen.'
             when public.dokument_ablauf_sperrt(r.ref_id) then 'Nach dem Ablauf gesperrt, weil die Sperre für dieses Dokument eingeschaltet ist — bitte erneuern lassen.'
             else 'Bitte erneuern lassen. Erinnerung, kein Sperrgrund.' end,
        r.ref_tabelle, r.ref_id
      );
      end if;
$b$),
    ('public.erinnerungen_verarbeiten()',
     $a$    v_n := v_n + 1;
  end loop;
$a$,
     $b$    v_n := v_n + 1;
  end loop;
  if cardinality(v_erst) > 0 or jsonb_array_length(v_esk) > 0 then perform public.dok_eskalation_sagen_1224(v_erst, v_esk); end if;   -- 20261224015100
$b$),
    ('public.signal_namen_1223()',
     $a$    ('dokument_angefordert', 'Dokument angefordert', false),
$a$,
     $b$    ('dokument_ablauf_liste', 'Nachweise laufen ab', false),
    ('dokument_angefordert', 'Dokument angefordert', false),
$b$),
    ('public.signal_namen_1223()',
     $a$    ('eskalation_dokument_ablauf', 'Nachweis läuft ab', false),
$a$,
     $b$    ('eskalation_dokument_ablauf', 'Nachweis läuft ab', false),
    ('eskalation_dokument_ablauf_liste', 'Nachweise nicht erneuert', false),
$b$),
    ('public.dok_ablauf_listen_geregelt_1224(timestamptz)',
     $a$where x.typ = 'dokument_ablauf_liste' and x.zurueckgezogen_am is null and x.quelle_id is not null$a$,
     $b$where x.typ in ('dokument_ablauf_liste', 'eskalation_dokument_ablauf_liste') and x.zurueckgezogen_am is null and x.quelle_id is not null$b$),
    ('public.dok_ablauf_listen_geregelt_1224(timestamptz)',
     $a$where x.typ = 'dokument_ablauf_liste' and x.quelle_id = any (v_weg)$a$,
     $b$where x.typ in ('dokument_ablauf_liste', 'eskalation_dokument_ablauf_liste') and x.quelle_id = any (v_weg)$b$)
  ) x(fn, alt, neu)
  loop
    if to_regprocedure(r.fn) is null then raise warning '20261224015100 : % fehlt', r.fn; continue; end if;
    v_def := pg_get_functiondef(to_regprocedure(r.fn));
    if position(r.neu in v_def) > 0 then continue; end if;
    if length(v_def) - length(replace(v_def, r.alt, '')) <> length(r.alt) then
      raise warning '20261224015100 : Anker in % nicht genau einmal', r.fn; continue;
    end if;
    execute replace(v_def, r.alt, r.neu);
  end loop;
end
$z1$;
