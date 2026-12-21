-- =============================================================================
-- T40 · A.t40 · 12.11.2026 — ALERTE CARBURANT PAR LE SERVEUR : la cloche du
-- dépassement de la Wochenschätzung, posée UNE fois par dépassement.
-- Interrupteur : app_config.read_from ->> 'kraftstoff:alarm_server' = 'an'.
-- Éteint par défaut : AUS = l'app d'aujourd'hui à l'identique (rien n'est écrit).
-- =============================================================================
-- LE TROU (33a @bcf6e6d236, VerbrauchWoche.jsx:245) : la cloche
--  « Kraftstoff über der Wochenschätzung » ne part que du navigateur qui monte
--  VerbrauchAlarm ; personne à l'écran, aucune cloche. Et chaque changement de
--  montant la renvoie (glocke_senden repart sur un texte changé).
--
-- LA RÈGLE N'EST PAS RECOPIÉE ICI (tranché par A.t40, Wortlaut l.6093 « Une
--  seule source, aucun second calcul ») : elle vit dans
--  kraftstoff/verbrauchSchaetzung.js (wochenVerbrauch → verbrauchAlarmGlocken)
--  et lit le plan, la Durchführung, la Bestätigung, l'Unterkunft, le Fuhrpark,
--  la matrice et state:fuelreq. Cette migration reçoit la SORTIE EXACTE de
--  verbrauchAlarmGlocken ({ lot, jeWoche }) et ne décide que de l'écriture.
--
-- CE QU'ELLE FAIT :
--  ① public.ks_schaetz_glocken_fuehren(p jsonb) :
--    · interrupteur AUS → {"aus": true}, aucune ligne lue ni écrite ;
--    · chaque cloche du lot (id « ks-schaetzung:… », typ
--      kraftstoff_ueber_schaetzung) est posée chez chaque profil de
--      glocke_empfaenger(an). UNE FOIS : une cloche vivante n'est JAMAIS
--      réécrite (ni texte, ni created_at, ni push) — deux passages = une
--      cloche. Elle ne repart que si elle avait été retirée (nouveau
--      dépassement après un retour sous le seuil) ;
--    · balayage : dans le préfixe de CHAQUE semaine lue (jeWoche), une cloche
--      vivante hors soll est retirée (zurueckgezogen_am, jamais de DELETE),
--      comme raeumeAuf du navigateur ;
--    · rend {gesetzt, zurueckgezogen, verworfen}.
--  ② personne d'autre que service_role ne l'exécute (l'exécutant serveur).
--
-- CE QU'ELLE NE FAIT PAS : elle ne planifie aucune tâche cron — l'exécutant
--  qui fait tourner le MÊME JS sans navigateur n'est pas dans le périmètre de
--  T40 (DEMANDE 20261112T080759Z-A_t40-A_chef-lib-w8xl). Elle ne touche ni
--  waechter_uhr, ni glocke_senden, ni aucun droit, ni aucune table.
-- ROLLBACK : drop function if exists public.ks_schaetz_glocken_fuehren(jsonb);
-- Banc : src/__tests__/t40/ks-schaetz-glocke-server-pglite.test.js
-- =============================================================================

create or replace function public.ks_schaetz_glocken_fuehren(p jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  g        jsonb;
  w        jsonb;
  e        uuid;
  v_id     uuid;
  v_an     text;
  v_q      text;
  v_pf     text;
  v_prio   text;
  v_emp    uuid[] := '{}';
  v_qs     text[] := '{}';
  v_gesetzt int := 0;
  v_weg    int := 0;
  v_n      int;
  v_verw   int := 0;
begin
  if not coalesce((select c.value ->> 'kraftstoff:alarm_server' = 'an'
                     from public.app_config c where c.key = 'read_from'), false) then
    return pg_catalog.jsonb_build_object('aus', true);
  end if;
  if p is null or pg_catalog.jsonb_typeof(p) <> 'object'
     or pg_catalog.jsonb_typeof(p -> 'jeWoche') <> 'array' then
    return pg_catalog.jsonb_build_object('fehler', 'jeWoche fehlt');
  end if;
  perform pg_catalog.set_config('josan.intern', 'on', true);

  for g in select x from pg_catalog.jsonb_array_elements(
             case when pg_catalog.jsonb_typeof(p -> 'lot') = 'array' then p -> 'lot' else '[]'::jsonb end) x
  loop
    v_q  := pg_catalog.btrim(coalesce(g ->> 'id', ''));
    v_an := pg_catalog.btrim(coalesce(g ->> 'an', ''));
    if v_q not like 'ks-schaetzung:%' or v_an = ''
       or coalesce(g ->> 'typ', '') <> 'kraftstoff_ueber_schaetzung' then
      v_verw := v_verw + 1;
      continue;
    end if;
    -- même lecture de la priorité que glocke_senden (« warnung » → info)
    v_prio := case pg_catalog.lower(pg_catalog.btrim(coalesce(g ->> 'prioritaet', '')))
                when 'kritisch' then 'kritisch' when 'wichtig' then 'wichtig'
                when 'hoch' then 'wichtig' else 'info' end;
    for e in select * from public.glocke_empfaenger(v_an) loop
      v_emp := v_emp || e; v_qs := v_qs || v_q;
      insert into public.notifications as n
        (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, absender_id)
      values (e, v_an, 'kraftstoff_ueber_schaetzung', v_prio::public.notification_prioritaet,
              left(coalesce(nullif(pg_catalog.btrim(coalesce(g ->> 'titel', '')), ''), 'Benachrichtigung'), 200),
              nullif(left(coalesce(g ->> 'text', ''), 2000), ''),
              case when pg_catalog.jsonb_typeof(g -> 'ziel') = 'object' then g -> 'ziel' end,
              left(v_q, 160), null)
      on conflict (empfaenger_id, quelle_id) where quelle_id is not null
      do update set
        an = excluded.an, typ = excluded.typ, prioritaet = excluded.prioritaet,
        titel = excluded.titel, text = excluded.text, ziel = excluded.ziel,
        created_at = now(), gelesen_am = null, bestaetigt_am = null,
        abgelehnt_am = null, ablehnung_grund = null, zurueckgezogen_am = null,
        push_gesendet_am = null, push_ergebnis = null, push_versuche = 0,
        push_naechster_versuch = null, push_beansprucht_bis = null, push_rest = null
      -- UNE FOIS PAR DÉPASSEMENT : seule une cloche RETIRÉE repart.
      where n.zurueckgezogen_am is not null
      returning n.id into v_id;
      if v_id is not null then v_gesetzt := v_gesetzt + 1; end if;
      v_id := null;
    end loop;
  end loop;

  for w in select x from pg_catalog.jsonb_array_elements(p -> 'jeWoche') x loop
    v_pf := coalesce(w ->> 'praefix', '');
    if v_pf not like 'ks-schaetzung:%:' then
      v_verw := v_verw + 1;
      continue;
    end if;
    update public.notifications n
       set zurueckgezogen_am = now()
     where n.typ = 'kraftstoff_ueber_schaetzung'
       and left(n.quelle_id, length(v_pf)) = v_pf
       and n.zurueckgezogen_am is null
       and not exists (select 1 from unnest(v_emp, v_qs) s(empfaenger, quelle)
                        where s.empfaenger = n.empfaenger_id and s.quelle = n.quelle_id);
    get diagnostics v_n = row_count;
    v_weg := v_weg + v_n;
  end loop;

  return pg_catalog.jsonb_build_object('gesetzt', v_gesetzt, 'zurueckgezogen', v_weg, 'verworfen', v_verw);
end $$;

comment on function public.ks_schaetz_glocken_fuehren(jsonb) is
  'T40 : pose la cloche du dépassement de la Wochenschätzung UNE fois par dépassement, à partir de la sortie exacte de verbrauchSchaetzung.js#verbrauchAlarmGlocken ({lot, jeWoche}) ; retire hors soll dans le préfixe de chaque semaine lue (jamais de DELETE). Interrupteur read_from kraftstoff:alarm_server = an ; sinon {"aus": true} et rien n''est écrit.';
revoke execute on function public.ks_schaetz_glocken_fuehren(jsonb) from public, anon, authenticated;
grant execute on function public.ks_schaetz_glocken_fuehren(jsonb) to service_role;
