-- =============================================================================
-- Z1 Q7b-3 (13.12.2026) : « tout doit être mesuré » — la semaine close de la Kette ne doit plus manquer EN SILENCE.
-- Décision de Z1 (voie C) : le serveur ne mesure rien ; chaque matin de semaine (lundi d'abord), si la semaine close
-- d'avant n'est pas dans zwilling_kette_woche, une cloche à la Geschäftsführung (dispo:chefin) et à l'Administrator
-- (dispo:master) : « Kettenwoche nicht gesichert — Leitstand öffnen ». Dès que la semaine est écrite (ouverture du
-- Leitstand par la Leitung, ou correction tracée), la cloche est retirée au passage suivant. La voie A (une Edge
-- Function qui calcule la semaine) sera un lot à part.
--
--   · public.zwilling_kette_woche_mahnen(p_jetzt) : SECURITY DEFINER, search_path vide, exécutable par PERSONNE
--     d'autre que le propriétaire (le job pg_cron) ;
--       - clé zwilling:leitstand_voll_1213 ≠ « an » → {lauf: "aus"} avant toute autre lecture (l'historique n'existe que
--         sous cette clé) ; horloge des gardiens (waechter_uhr.aktiv) éteinte → {lauf: "uhr_aus"}, comme les autres
--         gardiens serveur ;
--       - une cloche par destinataire et par semaine (quelle_id « kette-woche:<lundi>:<profil> », unique) ; aucun
--         chiffre, aucun nom : la date de la semaine seule ;
--       - retrait sans DELETE (zurueckgezogen_am) de toute cloche de ce type dont la semaine est écrite ou trop vieille ;
--   · job pg_cron « zwilling-kette-woche-mahnen », lundi–vendredi 06:23 UTC (07:23 / 08:23 à Berlin) : la cloche part le
--     lundi matin ; les jours suivants ne font que la retirer si la semaine a été écrite (la clé unique empêche un doublon).
-- Aucune donnée de paie ni de santé lue. Aucune clé allumée. Rien d'effacé.
-- ROLLBACK : supabase/rollback/20261213650300_zwilling_kette_woche_mahnen_inverse.sql (retire le job ; les cloches
-- posées restent ; aucun DELETE).
-- BANC : src/__tests__/q7-securite-1213/q7b-kette-woche-mahnen-pglite.test.js
-- =============================================================================
create or replace function public.zwilling_kette_woche_mahnen(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_heute date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_vor date;
  v_da boolean;
  v_an text;
  v_q text;
  v_soll jsonb := '{}'::jsonb;
  e uuid;
  v_id uuid;
  v_gesetzt int := 0;
  v_weg int := 0;
begin
  if not coalesce((select c.value ->> 'zwilling:leitstand_voll_1213' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return jsonb_build_object('lauf', 'aus');
  end if;
  if to_regclass('public.waechter_uhr') is null
     or not coalesce((select u.aktiv from public.waechter_uhr u where u.id = 1), false) then
    return jsonb_build_object('lauf', 'uhr_aus');
  end if;
  v_vor := v_heute - (extract(isodow from v_heute)::int - 1) - 7;     -- le lundi de la semaine close d'avant (Berlin)
  v_da := exists (select 1 from public.zwilling_kette_woche w where w.montag = v_vor);
  perform set_config('josan.intern', 'on', true);
  if not v_da then
    foreach v_an in array array['dispo:chefin', 'dispo:master'] loop
      v_q := 'kette-woche:' || v_vor::text || ':' || split_part(v_an, ':', 2);
      v_soll := v_soll || jsonb_build_object(v_q, true);
      foreach e in array array(select g from public.glocke_empfaenger(v_an) g) loop
        v_id := null;
        insert into public.notifications as n (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, absender_id)
        values (e, v_an, 'zwilling_kette_woche_fehlt', 'wichtig'::public.notification_prioritaet,
                'Kettenwoche nicht gesichert',
                'Die Woche vom ' || to_char(v_vor, 'DD.MM.YYYY') || ' ist im Leitstand noch nicht gesichert — bitte den Leitstand öffnen.',
                '{"view": "lage"}'::jsonb, v_q, null)
        on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing
        returning n.id into v_id;
        if v_id is not null then v_gesetzt := v_gesetzt + 1; end if;
      end loop;
    end loop;
  end if;
  update public.notifications n set zurueckgezogen_am = now()
   where n.typ = 'zwilling_kette_woche_fehlt' and n.quelle_id like 'kette-woche:%' and n.zurueckgezogen_am is null
     and not (v_soll ? n.quelle_id);
  get diagnostics v_weg = row_count;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'montag', v_vor, 'gesichert', v_da, 'gesetzt', v_gesetzt, 'zurueckgezogen', v_weg);
end;
$$;
comment on function public.zwilling_kette_woche_mahnen(timestamptz) is
  'Z1 Q7b-3 (13.12.2026) : cloche à chefin et master quand la semaine close de la Kette manque dans zwilling_kette_woche (rien n''est mesuré par le serveur) ; retrait sans DELETE dès qu''elle est écrite. Clé zwilling:leitstand_voll_1213, horloge des gardiens. Job pg_cron zwilling-kette-woche-mahnen, lundi–vendredi.';
revoke all on function public.zwilling_kette_woche_mahnen(timestamptz) from public, anon, authenticated, service_role;

do $job$
begin
  if to_regprocedure('cron.schedule(text,text,text)') is not null then
    perform cron.schedule('zwilling-kette-woche-mahnen', '23 6 * * 1-5', $c$ select public.zwilling_kette_woche_mahnen(now()) $c$);
  else
    raise notice 'pg_cron absent — job "zwilling-kette-woche-mahnen" à planifier au staging/prod.';
  end if;
end
$job$;
