-- =============================================================================
-- 20261218500000 · V2-TERRAIN LOT R10 (plan 1217, LISTE-RESTE-V2-1218 §E) — LES ÉVÉNEMENTS MANQUANTS, partie PANNE et FIN DE VACATION.
-- Clé concept:v2_ereignisse_r10_1218 (AUS par défaut). Fiche : docs/schalter/concept-v2-ereignisse-r10-1218.md.
--
-- CONSTAT (concept V2 §12.1, catalogue src/modules/v2/propagation/ereignisse.js) :
--  · « Panne ou indisponibilité véhicule » : la porte zwilling_ereignis_melden connaît « panne », AUCUN écran ne l'émet
--    (fuhrparkRepository.panneMelden écrit state:fuhrpark.ereignisse et sonne fz_panne, rien d'autre) ;
--  · « Matériel absent ou retour défectueux » : bewegungBuchen écrit state:material.bewegungen (rueckgabe | schaden, zustand
--    « defekt ») ; aucun événement ;
--  · « Fin de vacation » : ma_checkin_status (20261108208100) porte « vor Ort » et « Feierabend » (statut qui INFORME, aucune
--    heure) ; AUTO-TERRAIN A5 (20261214140100) rappelle le Feierabend au Mitarbeiter ; aucun fait du Zwilling.
--
-- CE QUE POSE CETTE MIGRATION (additive : aucune table, aucune colonne, aucune fonction existante redéfinie, aucun DELETE) :
--  ① v2_ereignisse_r10_an() : la clé ;
--  ② v2_ereignisse_r10_ticken(p_jetzt) : service_role seul. Clé AUS → {aus:true}, RIEN lu, RIEN écrit. Clé AN → il CONSTATE et
--     écrit SEULEMENT dans zwilling_fakten (quelle « ereignis », id `ereignis:<art>:<objet>:<ref>`, la forme de la porte) :
--       · panne           / fahrzeug : un véhicule avec une panne non « erledigt » (state:fuhrpark.ereignisse) → ouvert ;
--                                      plus aucune panne ouverte → fermé ; une panne déclarée après la fermeture → rouvert ;
--       · material_defekt / material : un retour ou un dommage « defekt » des 7 derniers jours (state:material.bewegungen,
--                                      `ts`) → ouvert ; jamais fermé ici (un humain constate la réparation) ; une nouvelle
--                                      pièce défectueuse après la fermeture → rouvert ;
--       · schicht_offen   / schicht  : Schicht du plan finie depuis 1 Std. (fenêtre 12 Std.), un « vor Ort » sans
--                                      « Feierabend » → ouvert ; tous les « vor Ort » ont dit « Feierabend » → fermé ;
--       · schicht_ende    / schicht  : Schicht finie (fenêtre 12 Std.), au moins un « vor Ort », tous ont dit « Feierabend »
--                                      → un CONSTAT, écrit fermé (journal de la fin de vacation, rien à faire).
--     Références : des ids d'objet seulement (Schicht = « <semaine>:<bloc>:<jour> », SANS maId ; véhicule, article). Aucun
--     nom, aucune description, aucune heure comptée. Lus : state:fuhrpark (ereignisse), state:material (bewegungen),
--     plan_wochen / schichten, ma_checkin_status. JAMAIS lus : state:ist, state:anwesen, zeitbefund, les tables de paie.
--  ③ le job pg_cron « v2-ereignisse-r10 » (*/15), idempotent (retiré puis reposé) ; clé AUS il ne fait rien.
-- INVERSE : supabase/rollback/20261218500000_v2_ereignisse_r10_inverse.sql (job retiré, deux fonctions retirées ; les faits
--  écrits restent : jamais de DELETE).
-- BANC : src/modules/v2/propagation/__tests__/ereignisse-r10-pglite.test.js
-- =============================================================================

create or replace function public.v2_ereignisse_r10_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select c.value ->> 'concept:v2_ereignisse_r10_1218' from public.app_config c where c.key = 'read_from'), '') = 'an';
$$;
revoke all on function public.v2_ereignisse_r10_an() from public, anon, authenticated;
grant execute on function public.v2_ereignisse_r10_an() to service_role;

create or replace function public.v2_ereignisse_r10_ticken(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_fp jsonb;
  v_mat jsonb;
  r record;
  v_id text;
  n_auf int := 0;
  n_zu int := 0;
  n_ende int := 0;
  n_weg int := 0;
begin
  if not public.v2_ereignisse_r10_an() then
    return jsonb_build_object('aus', true);
  end if;

  -- ── PANNE / fahrzeug ───────────────────────────────────────────────────────────────────────────────────────────────
  begin
    select nullif(a.value, '')::jsonb into v_fp from public.app_state a where a.key = 'state:fuhrpark';
  exception when others then v_fp := null;
  end;
  if jsonb_typeof(v_fp) = 'object' and jsonb_typeof(v_fp -> 'ereignisse') = 'array' then
    for r in
      select e ->> 'fahrzeugId' fz,
             max(case when coalesce(e ->> 'createdAt', e ->> 'datum', '') ~ '^\d{4}-\d{2}-\d{2}' then coalesce(e ->> 'createdAt', e ->> 'datum')::timestamptz end) seit
        from jsonb_array_elements(v_fp -> 'ereignisse') e
       where jsonb_typeof(e) = 'object' and e ->> 'typ' = 'panne'
         and coalesce(e ->> 'panneStatus', '') <> 'erledigt' and coalesce(e ->> 'status', '') <> 'erledigt'
         and coalesce(e ->> 'deletedAt', '') = ''
         and coalesce(e ->> 'fahrzeugId', '') ~ '^[A-Za-z0-9_.-]{1,80}$'
       group by 1
    loop
      v_id := lower('ereignis:panne:fahrzeug:' || r.fz);
      insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, schwere, inhaber, daten)
      values (v_id, 'ereignis', 'panne', 'panne', 'fahrzeug', r.fz, 'Panne am Fahrzeug — Ersatz und Fahrt prüfen', 'orange',
              array['fuhrpark', 'einsatzleiter', 'fahrgemeinschaft'], jsonb_build_object('r10', true))
      on conflict (id) do update
        set letzte_am = p_jetzt,
            offen = z.offen or (z.geschlossen_am is not null and r.seit > z.geschlossen_am),
            geschlossen_am = case when z.offen or (z.geschlossen_am is not null and r.seit > z.geschlossen_am) then null else z.geschlossen_am end;
      n_auf := n_auf + 1;
    end loop;
    -- plus aucune panne ouverte pour ce véhicule → le fait se ferme (constaté : « erledigt »)
    update public.zwilling_fakten z set offen = false, geschlossen_am = p_jetzt
     where z.quelle = 'ereignis' and z.herkunft = 'panne' and z.objekt_art = 'fahrzeug' and z.offen
       and z.daten ? 'r10'
       and not exists (select 1 from jsonb_array_elements(v_fp -> 'ereignisse') e
                        where jsonb_typeof(e) = 'object' and e ->> 'typ' = 'panne' and e ->> 'fahrzeugId' = z.objekt_ref
                          and coalesce(e ->> 'panneStatus', '') <> 'erledigt' and coalesce(e ->> 'status', '') <> 'erledigt'
                          and coalesce(e ->> 'deletedAt', '') = '');
    get diagnostics n_weg = row_count;
    n_zu := n_zu + n_weg;
  end if;

  -- ── MATERIAL DEFEKT / material ─────────────────────────────────────────────────────────────────────────────────────
  begin
    select nullif(a.value, '')::jsonb into v_mat from public.app_state a where a.key = 'state:material';
  exception when others then v_mat := null;
  end;
  if jsonb_typeof(v_mat) = 'object' and jsonb_typeof(v_mat -> 'bewegungen') = 'array' then
    for r in
      select b ->> 'artikelId' art, max(b ->> 'ts') seit
        from jsonb_array_elements(v_mat -> 'bewegungen') b
       where jsonb_typeof(b) = 'object' and b ->> 'typ' in ('rueckgabe', 'schaden') and b ->> 'zustand' = 'defekt'
         and not (b ->> 'typ' = 'rueckgabe' and coalesce(b ->> 'quelle', '') = 'transfer')
         and coalesce(b ->> 'deletedAt', '') = ''
         and coalesce(b ->> 'artikelId', '') ~ '^[A-Za-z0-9_.-]{1,80}$'
         and coalesce(b ->> 'ts', '') ~ '^\d{4}-\d{2}-\d{2}T'
         and (b ->> 'ts')::timestamptz > p_jetzt - interval '7 days'
       group by 1
    loop
      v_id := lower('ereignis:material_defekt:material:' || r.art);
      insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, schwere, inhaber, daten)
      values (v_id, 'ereignis', 'material_defekt', 'material_defekt', 'material', r.art,
              'Material zurück · defekt — Bestand und Einsätze prüfen', 'orange', array['material', 'einsatzleiter'], jsonb_build_object('r10', true))
      on conflict (id) do update
        set letzte_am = p_jetzt,
            offen = z.offen or (z.geschlossen_am is not null and r.seit::timestamptz > z.geschlossen_am),
            geschlossen_am = case when z.offen or (z.geschlossen_am is not null and r.seit::timestamptz > z.geschlossen_am) then null else z.geschlossen_am end;
      n_auf := n_auf + 1;
    end loop;
  end if;

  -- ── FIN DE VACATION / schicht ──────────────────────────────────────────────────────────────────────────────────────
  for r in
    with s as (
      select w.tag || ':' || s.block_index || ':' || s.wochentag as sref,
             (s.datum + s.bis + case when s.bis <= s.von then interval '1 day' else interval '0' end) at time zone 'Europe/Berlin' as ende
        from public.plan_wochen w
        join public.schichten s on s.woche_id = w.id
       where w.deleted_at is null and s.von is not null and s.bis is not null
         and s.datum between (p_jetzt at time zone 'Europe/Berlin')::date - 1 and (p_jetzt at time zone 'Europe/Berlin')::date
         and s.status::text not in ('storniert', 'ausfall_bezahlt', 'ausfall_unbezahlt')
    )
    select s.sref, s.ende,
           count(*) filter (where t.vor_ort_am is not null) as vor_ort,
           count(*) filter (where t.vor_ort_am is not null and t.feierabend_am is null) as ohne_ende
      from s
      join public.ma_checkin_status t on left(t.zuweisung_ref, length(s.sref) + 1) = s.sref || ':'
     where s.ende <= p_jetzt and s.ende > p_jetzt - interval '12 hours'
       and s.sref ~ '^[A-Za-z0-9_.:-]{1,120}$'
     group by s.sref, s.ende
  loop
    continue when r.vor_ort = 0;
    if r.ohne_ende > 0 then
      continue when r.ende > p_jetzt - interval '1 hour';
      v_id := lower('ereignis:schicht_offen:schicht:' || r.sref);
      insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, frist, schwere, inhaber, daten)
      values (v_id, 'ereignis', 'schicht_offen', 'schicht_offen', 'schicht', r.sref,
              'Schicht nicht beendet — „Feierabend“ fehlt', (r.ende at time zone 'Europe/Berlin')::date, 'orange',
              array['einsatzleiter', 'lnb'], jsonb_build_object('r10', true, 'ohne_feierabend', r.ohne_ende))
      on conflict (id) do update set letzte_am = p_jetzt, daten = z.daten || jsonb_build_object('ohne_feierabend', r.ohne_ende);
      n_auf := n_auf + 1;
    else
      update public.zwilling_fakten z set offen = false, geschlossen_am = p_jetzt
       where z.id = lower('ereignis:schicht_offen:schicht:' || r.sref) and z.offen;
      if found then n_zu := n_zu + 1; end if;
      v_id := lower('ereignis:schicht_ende:schicht:' || r.sref);
      insert into public.zwilling_fakten (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, frist, schwere, inhaber, daten, offen, geschlossen_am)
      values (v_id, 'ereignis', 'schicht_ende', 'schicht_ende', 'schicht', r.sref,
              'Schicht beendet — Abweichungen klären', (r.ende at time zone 'Europe/Berlin')::date, 'info',
              array['einsatzleiter', 'lnb'], jsonb_build_object('r10', true, 'feierabend', r.vor_ort), false, p_jetzt)
      on conflict (id) do nothing;
      if found then n_ende := n_ende + 1; end if;
    end if;
  end loop;

  return jsonb_build_object('aus', false, 'gemeldet', n_auf, 'geschlossen', n_zu, 'schicht_ende', n_ende);
end;
$$;
revoke all on function public.v2_ereignisse_r10_ticken(timestamptz) from public, anon, authenticated;
grant execute on function public.v2_ereignisse_r10_ticken(timestamptz) to service_role;
comment on function public.v2_ereignisse_r10_ticken(timestamptz) is
  'V2 R10 (18.12.2026) : constate panne (Fahrzeug), material_defekt, schicht_offen, schicht_ende dans zwilling_fakten (quelle ereignis). Clé concept:v2_ereignisse_r10_1218 ; AUS : {aus:true}, rien lu. Aucune heure comptée, aucune donnée de paie. Job pg_cron v2-ereignisse-r10.';

do $job$
begin
  if to_regprocedure('cron.schedule(text,text,text)') is not null then
    if to_regclass('cron.job') is not null and to_regprocedure('cron.unschedule(text)') is not null
       and exists (select 1 from cron.job where jobname = 'v2-ereignisse-r10') then
      perform cron.unschedule('v2-ereignisse-r10');
    end if;
    perform cron.schedule('v2-ereignisse-r10', '*/15 * * * *', $c$ select public.v2_ereignisse_r10_ticken(now()) $c$);
  else
    raise notice 'pg_cron absent — job "v2-ereignisse-r10" à planifier au staging/prod.';
  end if;
end
$job$;
