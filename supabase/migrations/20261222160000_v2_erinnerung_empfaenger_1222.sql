-- =============================================================================
-- 20261222160000 · C2-LUECKEN-A P1 (concept V2, §4.1, ligne « Terrain » : « Rattacher les rappels au même incident, vérifier le
-- destinataire et contrôler l'issue après transfert »). Clé concept:v2_erinnerung_empfaenger_1222 (AUS par défaut).
-- Fiche : docs/schalter/concept-v2-erinnerung-empfaenger-1222.md.
--
-- CONSTAT : le destinataire d'un rappel est choisi au moment de l'envoi, puis plus jamais vérifié :
--  ① Check-in / Feierabend (20261214140100) : la personne n'est plus sur la Schicht, ou la Schicht est annulée → son rappel, celui
--     du Sakra et celui de l'Einsatzleitung restent ouverts ;
--  ② le Sakra prévenu ne l'est plus sur cette Schicht → il garde l'alarme d'une équipe qui n'est plus la sienne ;
--  ③ « Anforderung noch offen » / « wird geschlossen » (20261214140000) partent à la personne qui a posé la demande, même absente
--     ou au compte désactivé : personne d'autre ne l'apprend, et l'Einspruch de 24 Std. passe sans lecteur ;
--  ④ une fois la demande réglée (plus aucun Empfänger offen, ou retirée), ces deux cloches restent, transfert compris.
-- CE QUE POSE CETTE MIGRATION (aucune table, aucun DELETE, aucune donnée de paie) :
--  · v2_erinnerung_empfaenger_an() ; v2_erinnerung_empfaenger_ersatz(uuid, date) : le compte présent du même profil, sinon celui de
--    la Vertretung réglée (zwilling_vertretung), sinon NULL (personne n'est inventé) ;
--  · v2_erinnerung_empfaenger_lauf(jetzt) : ①②④ retirent (zurueckgezogen_am), ③ transmet UNE cloche au bon compte, avec une ligne
--    au journal du domaine ; même quelle_id que l'original → la réponse les retire ensemble. Plafonds du Netz respectés ;
--  · autopilot_terrain_1214_takt() reposée : corps de 20261214140000, plus un bloc. Clé AUS → rien appelé, même valeur rendue.
--  Woche absente des tables du plan (« nicht gelesen ») ou référence coupée à 160 caractères → la cloche RESTE.
-- INVERSE : supabase/rollback/20261222160000_v2_erinnerung_empfaenger_1222_inverse.sql
-- BANC : src/modules/v2/propagation/__tests__/erinnerung-empfaenger-1222-pglite.test.js
-- =============================================================================

create or replace function public.v2_erinnerung_empfaenger_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select c.value ->> 'concept:v2_erinnerung_empfaenger_1222' from public.app_config c where c.key = 'read_from'), '') = 'an';
$$;
revoke all on function public.v2_erinnerung_empfaenger_an() from public, anon, authenticated;
grant execute on function public.v2_erinnerung_empfaenger_an() to service_role;

-- Qui reçoit à la place : NULL si le destinataire peut lire (compte actif, présent) OU si personne n'est réglé.
create or replace function public.v2_erinnerung_empfaenger_ersatz(p_uid uuid, p_tag date)
returns uuid language plpgsql stable security definer set search_path = '' as $$
declare
  v_profil text;
  v_aktiv boolean;
  v_id uuid;
begin
  select p.drole, coalesce(p.aktiv, false) into v_profil, v_aktiv from public.profiles p where p.id = p_uid and p.role = 'disposition';
  if v_profil is null or (v_aktiv and not public.zwilling_konto_abwesend(p_uid, p_tag)) then return null; end if;
  -- d'abord un collègue présent du même profil, puis la Vertretung réglée
  select k.id into v_id from unnest(public.zwilling_verteil_konten(v_profil)) k(id)
   where k.id <> p_uid and not public.zwilling_konto_abwesend(k.id, p_tag) order by k.id limit 1;
  if v_id is null then
    select k.id into v_id
      from public.zwilling_vertretung v cross join lateral unnest(public.zwilling_verteil_konten(v.vertretung)) k(id)
     where v.profil = v_profil and v.vertretung is not null and k.id <> p_uid
       and not public.zwilling_konto_abwesend(k.id, p_tag) order by k.id limit 1;
  end if;
  return v_id;
end;
$$;
revoke all on function public.v2_erinnerung_empfaenger_ersatz(uuid, date) from public, anon, authenticated;
grant execute on function public.v2_erinnerung_empfaenger_ersatz(uuid, date) to service_role;

create or replace function public.v2_erinnerung_empfaenger_lauf(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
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
  ), lage as (
    select g.id, g.art,
           (select s.id from public.plan_wochen w join public.schichten s on s.woche_id = w.id
              join public.schicht_zeilen z on z.schicht_id = s.id
              left join public.profiles p on p.role = 'mitarbeiter' and p.mitarbeiter_uuid = z.gemeldet_mitarbeiter_id
             where w.deleted_at is null and s.status::text not in ('storniert', 'ausfall_bezahlt', 'ausfall_unbezahlt')
               and g.zref in (w.tag || ':' || s.block_index || ':' || s.wochentag || ':' || z.gemeldet_kv_id,
                              w.tag || ':' || s.block_index || ':' || s.wochentag || ':' || p.mitarbeiter_id)
             limit 1) as schicht, g.empfaenger_id
      from glocke g
     where exists (select 1 from public.plan_wochen w join public.schichten s on s.woche_id = w.id   -- la semaine est lisible
                    where w.deleted_at is null and left(g.zref, length(w.tag) + 1) = w.tag || ':')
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
$$;
revoke all on function public.v2_erinnerung_empfaenger_lauf(timestamptz) from public, anon, authenticated;
grant execute on function public.v2_erinnerung_empfaenger_lauf(timestamptz) to service_role;

-- le Takt existant : corps de 20261214140000 à l'octet, plus le dernier bloc (clé AUS : non appelé, même valeur rendue)
create or replace function public.autopilot_terrain_1214_takt()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_out jsonb := '{}'::jsonb;
  j jsonb;
begin
  begin
    j := public.autopilot_terrain_1214_lauf(now());
    v_out := v_out || jsonb_build_object('lauf', j);
  exception when others then
    v_out := v_out || jsonb_build_object('lauf', 'fehler: ' || sqlerrm);
  end;
  if to_regprocedure('public.autopilot_terrain_1214_lauf_b(timestamp with time zone)') is not null then
    begin
      execute 'select public.autopilot_terrain_1214_lauf_b(now())' into j;
      v_out := v_out || jsonb_build_object('lauf_b', j);
    exception when others then
      v_out := v_out || jsonb_build_object('lauf_b', 'fehler: ' || sqlerrm);
    end;
  end if;
  if public.v2_erinnerung_empfaenger_an() then   -- 20261222160000 (concept 4.1)
    begin
      v_out := v_out || jsonb_build_object('empfaenger', public.v2_erinnerung_empfaenger_lauf(now()));
    exception when others then
      v_out := v_out || jsonb_build_object('empfaenger', 'fehler: ' || sqlerrm);
    end;
  end if;
  return v_out;
end;
$$;
revoke all on function public.autopilot_terrain_1214_takt() from public, anon, authenticated;
grant execute on function public.autopilot_terrain_1214_takt() to service_role;
