-- =============================================================================
-- 20261218595100_v2_r10_schicht_offen_schliessen (compte 2, C2-PATCHS-SQL, 19.12.2026) — CORRECTIF F40 S2.
-- Relecture : docs/plan-1217/audit/RELECTURE-C1-POSE-M.md S2 (banc PGlite S2, branche reprise/c2-relecture-c1-pose-m-1219).
-- Bug : 20261218500000:126-158 — un fait « schicht_offen » (« Schicht nicht beendet ») n'est refermé que si la Schicht est encore
--   dans la fenêtre de 12 Std. Un « Feierabend » saisi plus tard (le lendemain matin) laisse le fait OUVERT POUR TOUJOURS.
-- Correctif : CREATE OR REPLACE de public.v2_ereignisse_r10_ticken, corps de 20261218540300 (F45, casts sûrs) À L'IDENTIQUE, plus
--   une seconde passe après la boucle : chaque fait schicht_offen ouvert né ici (daten ? 'r10') se ferme quand ma_checkin_status
--   ne porte plus, pour cette Schicht (zuweisung_ref « <sref>:… »), aucun « vor Ort » sans « Feierabend » — sans fenêtre de temps.
--   Le constat « schicht_ende » reste écrit seulement dans la fenêtre (inchangé). Clé AUS : {aus:true}, rien lu (inchangé).
-- PRÉREQUIS : 20261218540300_v2_ticks_datum_sicher.sql (fenêtre DOSSIER) appliquée avant — ce corps la contient.
-- Signature, droits, job pg_cron inchangés. Aucune table, aucune colonne, aucun DELETE, aucune porte de droits, aucune lecture de
-- paie. Inverse : supabase/rollback/20261218595100_v2_r10_schicht_offen_schliessen_inverse.sql (le corps de 20261218540300).
-- =============================================================================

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
             max(case when coalesce(e ->> 'createdAt', e ->> 'datum', '') ~ '^\d{4}-\d{2}-\d{2}' then public.v2_ts_oder_null(coalesce(e ->> 'createdAt', e ->> 'datum')) end) seit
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
      select b ->> 'artikelId' art, max(public.v2_ts_oder_null(b ->> 'ts')) seit
        from jsonb_array_elements(v_mat -> 'bewegungen') b
       where jsonb_typeof(b) = 'object' and b ->> 'typ' in ('rueckgabe', 'schaden') and b ->> 'zustand' = 'defekt'
         and not (b ->> 'typ' = 'rueckgabe' and coalesce(b ->> 'quelle', '') = 'transfer')
         and coalesce(b ->> 'deletedAt', '') = ''
         and coalesce(b ->> 'artikelId', '') ~ '^[A-Za-z0-9_.-]{1,80}$'
         and coalesce(b ->> 'ts', '') ~ '^\d{4}-\d{2}-\d{2}T'
         and public.v2_ts_oder_null(b ->> 'ts') > p_jetzt - interval '7 days'
       group by 1
    loop
      v_id := lower('ereignis:material_defekt:material:' || r.art);
      insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, schwere, inhaber, daten)
      values (v_id, 'ereignis', 'material_defekt', 'material_defekt', 'material', r.art,
              'Material zurück · defekt — Bestand und Einsätze prüfen', 'orange', array['material', 'einsatzleiter'], jsonb_build_object('r10', true))
      on conflict (id) do update
        set letzte_am = p_jetzt,
            offen = z.offen or (z.geschlossen_am is not null and r.seit > z.geschlossen_am),
            geschlossen_am = case when z.offen or (z.geschlossen_am is not null and r.seit > z.geschlossen_am) then null else z.geschlossen_am end;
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

  -- S2 (correctif 20261218595100) : seconde passe SANS fenêtre de temps — un « Schicht nicht beendet » ouvert se ferme dès qu'il
  -- ne reste, pour cette Schicht, aucun « vor Ort » sans « Feierabend » (même si le Feierabend vient plus de 12 Std. après la fin).
  update public.zwilling_fakten z set offen = false, geschlossen_am = p_jetzt
   where z.quelle = 'ereignis' and z.herkunft = 'schicht_offen' and z.objekt_art = 'schicht' and z.offen and z.daten ? 'r10'
     and not exists (select 1 from public.ma_checkin_status t
                      where left(t.zuweisung_ref, length(z.objekt_ref) + 1) = z.objekt_ref || ':'
                        and t.vor_ort_am is not null and t.feierabend_am is null);
  get diagnostics n_weg = row_count;
  n_zu := n_zu + n_weg;

  return jsonb_build_object('aus', false, 'gemeldet', n_auf, 'geschlossen', n_zu, 'schicht_ende', n_ende);
end;
$$;
revoke all on function public.v2_ereignisse_r10_ticken(timestamptz) from public, anon, authenticated;
grant execute on function public.v2_ereignisse_r10_ticken(timestamptz) to service_role;
