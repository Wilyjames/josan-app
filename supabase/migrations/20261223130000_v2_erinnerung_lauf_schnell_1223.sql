-- =============================================================================
-- 20261223130000 · C2-VITESSE-SERVEUR (23.12.2026) — la régression de team_anforderung_auto_erinnern (0,15 s → 15,7 s, toutes les heures).
-- CAUSE : v2_erinnerung_empfaenger_lauf (20261222160000, clé concept:v2_erinnerung_empfaenger_1222, allumée le 22.12.) comparait
--   CHAQUE cloche de rappel ouverte à TOUTES les lignes de TOUTES les semaines du plan (cloches x lignes), et le nombre de cloches monte.
-- ICI : la référence désigne d'abord sa semaine, puis sa Schicht (index schichten_woche_idx), puis seulement les lignes de cette Schicht
--   (index schicht_zeilen_schicht_idx). Mêmes cloches retirées, même valeur rendue. Le reste du corps est inchangé, à l'octet.
--   Aucune table, aucun index, aucun droit, aucune tâche modifiés ; security definer et search_path vide comme avant.
-- INVERSE : supabase/rollback/20261223130000_v2_erinnerung_lauf_schnell_1223_inverse.sql (le corps d'avant)
-- BANC : src/modules/v2/propagation/__tests__/erinnerung-lauf-schnell-1223-pglite.test.js
-- =============================================================================

CREATE OR REPLACE FUNCTION public.v2_erinnerung_empfaenger_lauf(p_jetzt timestamp with time zone DEFAULT now())
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_alt text := current_setting('josan.intern', true);
  v_tag date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_tag_von timestamptz := ((p_jetzt at time zone 'Europe/Berlin')::date)::timestamp at time zone 'Europe/Berlin';
  v_glocken_lauf int; v_glocken_tag int;
  v_schicht int := 0; v_sakra int := 0; v_erledigt int := 0; v_weiter int := 0; v_gekappt int := 0; v_ohne int := 0;
  v_neu uuid; v_id text;
  r record;
begin
  if not public.v2_erinnerung_empfaenger_an() then return jsonb_build_object('aus', true); end if;
  perform set_config('josan.intern', 'on', true);

  -- ① + ② les rappels d'une Schicht : l'incident est « <Woche>:<Kasten>:<Tag>:<Mitarbeiter> » (zuweisung_ref)
  with glocke as (
    select n.id, n.empfaenger_id, substring(n.quelle_id from '^auto-terrain:([a-z-]+):') as art,
           regexp_replace(n.quelle_id, '^auto-terrain:[a-z-]+:', '') as zref
      from public.notifications n
     where n.zurueckgezogen_am is null and length(n.quelle_id) < 160
       and n.typ in ('ma_checkin_erinnerung', 'ma_checkin_fehlt', 'ma_feierabend_erinnerung')
       and n.quelle_id ~ '^auto-terrain:(checkin-ma|checkin-sakra|checkin-einsatzleitung|feierabend-ma):'
  ), kandidat as materialized (   -- la semaine est lisible (sinon la cloche reste)
    select g.id, g.zref, w.id as woche_id, w.tag
      from glocke g join public.plan_wochen w on w.deleted_at is null and left(g.zref, length(w.tag) + 1) = w.tag || ':'
  ), kasten as materialized (   -- d'abord les Schichten que la référence désigne, ensuite seulement leurs lignes
    select k.id, k.zref, s.id as schicht_id, k.tag || ':' || s.block_index || ':' || s.wochentag || ':' as kopf
      from kandidat k join public.schichten s on s.woche_id = k.woche_id
     where s.status::text not in ('storniert', 'ausfall_bezahlt', 'ausfall_unbezahlt')
       and left(k.zref, length(k.tag || ':' || s.block_index || ':' || s.wochentag || ':')) = k.tag || ':' || s.block_index || ':' || s.wochentag || ':'
  ), treffer as (
    select distinct on (k.id) k.id, k.schicht_id as schicht
      from kasten k join public.schicht_zeilen z on z.schicht_id = k.schicht_id
      left join public.profiles p on p.role = 'mitarbeiter' and p.mitarbeiter_uuid = z.gemeldet_mitarbeiter_id
     where k.zref in (k.kopf || z.gemeldet_kv_id, k.kopf || p.mitarbeiter_id)
     order by k.id, k.schicht_id
  ), lage as (
    select g.id, g.art, t.schicht, g.empfaenger_id
      from glocke g left join treffer t on t.id = g.id
     where exists (select 1 from kandidat k where k.id = g.id)
  ), falsch as (
    select l.id, l.schicht is null as weg from lage l
     where l.schicht is null
        or (l.art = 'checkin-sakra' and not exists (
              select 1 from public.schicht_zeilen z join public.profiles sp on sp.role = 'mitarbeiter'
                 and (sp.mitarbeiter_uuid = z.gemeldet_mitarbeiter_id or sp.mitarbeiter_id = z.gemeldet_kv_id)
               where z.schicht_id = l.schicht and public.ist_sakra_funktion(z.funktion) and sp.id = l.empfaenger_id))
  ), zu as (
    update public.notifications n set zurueckgezogen_am = p_jetzt from falsch f where n.id = f.id returning f.weg
  )
  select count(*) filter (where weg), count(*) filter (where not weg) into v_schicht, v_sakra from zu;

  -- ④ la demande est réglée ou retirée : ses deux cloches partent, chez l'original comme chez le remplaçant
  update public.notifications n set zurueckgezogen_am = p_jetzt
    from public.team_anforderung a
   where n.zurueckgezogen_am is null and n.typ = 'team_anforderung'
     and n.quelle_id in ('auto-terrain:anf-absender:' || a.id, 'auto-terrain:anf-schliessen:' || a.id)
     and (a.zurueckgezogen_am is not null
          or not exists (select 1 from public.team_anforderung_empfaenger e where e.anforderung_id = a.id and e.status = 'offen'));
  get diagnostics v_erledigt = row_count;

  -- ③ le destinataire est absent ou son compte est désactivé → UNE cloche au bon compte (seulement sous l'Autopilot Terrain)
  if public.autopilot_terrain_1214_an() then
    v_glocken_lauf := public.autopilot_terrain_1214_grenze('glocken_pro_lauf', 10);
    v_glocken_tag := public.autopilot_terrain_1214_grenze('glocken_pro_empfaenger_tag', 3);
    for r in
      select n.id, n.empfaenger_id, n.quelle_id, n.titel, n.text, n.ziel, n.prioritaet, a.id as anf,
             n.quelle_id like 'auto-terrain:anf-schliessen:%' as schliessen
        from public.notifications n
        join public.team_anforderung a on n.quelle_id in ('auto-terrain:anf-absender:' || a.id, 'auto-terrain:anf-schliessen:' || a.id)
       where n.zurueckgezogen_am is null and n.gelesen_am is null and n.typ = 'team_anforderung' and n.empfaenger_id = a.von
         and not exists (select 1 from public.notifications x where x.quelle_id = n.quelle_id and x.empfaenger_id <> n.empfaenger_id)
       order by n.created_at, n.id
    loop
      v_neu := public.v2_erinnerung_empfaenger_ersatz(r.empfaenger_id, v_tag);
      if v_neu is null then
        if public.zwilling_konto_abwesend(r.empfaenger_id, v_tag) or not exists (select 1 from public.profiles p where p.id = r.empfaenger_id and coalesce(p.aktiv, false))
          then v_ohne := v_ohne + 1; end if;   -- absent, et personne n'est réglé : compté, jamais deviné
        continue;
      end if;
      if v_weiter >= v_glocken_lauf
         or (select count(*) from public.autopilot_terrain_1214_journal j where j.empfaenger = v_neu and j.am >= v_tag_von) >= v_glocken_tag then
        v_gekappt := v_gekappt + 1;
        continue;   -- nächster Lauf
      end if;
      perform public.notification_upsert(v_neu, 'team_anforderung', r.prioritaet, r.titel,
        left('In Vertretung · ' || coalesce(r.text, ''), 500), r.ziel, r.quelle_id, null);
      v_id := left(r.anf, 140) || '@' || v_neu::text;
      if r.schliessen then   -- l'Einspruch suit le destinataire : sinon personne ne peut arrêter le geste
        update public.autopilot_terrain_1214_journal j set empfaenger = v_neu
         where j.art = 'anforderung_schliessen' and j.ref = r.anf and j.stand = 'einspruch';
        v_id := v_id || '@schliessen';
      end if;
      insert into public.autopilot_terrain_1214_journal (art, ref, empfaenger, grund, stand, am, erledigt_am)
      values ('anforderung_absender', v_id, v_neu, 'Wer angefordert hat, ist nicht da — die Erinnerung ging an die Vertretung', 'erledigt', p_jetzt, p_jetzt)
      on conflict (art, ref) do nothing;
      v_weiter := v_weiter + 1;
    end loop;
  end if;

  perform set_config('josan.intern', coalesce(v_alt, ''), true);
  return jsonb_build_object('aus', false, 'schicht_weg', v_schicht, 'sakra_gewechselt', v_sakra, 'erledigt', v_erledigt,
                            'weitergeleitet', v_weiter, 'gekappt', v_gekappt, 'ohne_vertretung', v_ohne);
end;
$function$;
