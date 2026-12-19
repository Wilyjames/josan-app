-- =============================================================================
-- 20261218540300 · CORRECTIF des ticks R10 et L2 (relecture du compte 2, lot F45, docs/plan-1217/audit/RELECTURE-MIGRATIONS-M.md
-- B1/B2 ; fenêtre DOSSIER, 18.12.2026) — UNE DATE IMPOSSIBLE NE FAIT PLUS TOMBER TOUT LE TICK.
-- CONSTAT : une date qui passe la regex ^\d{4}-\d{2}-\d{2} mais n'existe pas (« 2026-02-30 ») faisait échouer le cast (22008) :
--  · B1 · 20261218500000 l.66 (state:fuhrpark.ereignisse createdAt/datum) et l.110 (state:material.bewegungen ts) : TOUT le tick
--    R10 tombait — plus aucun fait panne, material_defekt, schicht_offen ni schicht_ende, toutes les 15 min ;
--  · B2 · 20261218525000 l.60 (jour du quelle_id « fahrt-fahrer-fehlt:<maId>:<jour> ») : TOUT le tick L2 tombait.
-- CE QUE POSE CETTE MIGRATION :
--  ① public.v2_ts_oder_null(text) / public.v2_datum_oder_null(text) : le cast, ou NULL s'il échoue (plpgsql, exception → null) ;
--    search_path '' ; exécution retirée à public, anon, authenticated (seul le serveur, dans ses ticks).
--  ② CREATE OR REPLACE de public.v2_ereignisse_r10_ticken et public.v2_befund_l2_ticken : corps de 500000 / 525000 À L'IDENTIQUE,
--    seuls les casts de ces trois lignes passent par les aides. Une ligne pourrie est ignorée (date NULL : ni ouverture datée
--    par elle, ni fenêtre de 7 jours) ; les autres lignes passent. Sortie inchangée pour toute donnée bien datée ; clés AUS :
--    {aus:true}, rien lu (inchangé).
-- Aucune table, aucune colonne, aucun DELETE, aucune lecture de paie.
-- INVERSE : supabase/rollback/20261218540300_v2_ticks_datum_sicher_inverse.sql (corps de 500000 / 525000 rendus, aides retirées).
-- =============================================================================

create or replace function public.v2_ts_oder_null(p text)
returns timestamptz language plpgsql stable set search_path = '' as $$
begin
  if p is null or btrim(p) = '' then return null; end if;
  return p::timestamptz;
exception when others then
  return null;
end;
$$;
revoke all on function public.v2_ts_oder_null(text) from public, anon, authenticated;
grant execute on function public.v2_ts_oder_null(text) to service_role;

create or replace function public.v2_datum_oder_null(p text)
returns date language plpgsql stable set search_path = '' as $$
begin
  if p is null or p !~ '^\d{4}-\d{2}-\d{2}$' then return null; end if;
  return p::date;
exception when others then
  return null;
end;
$$;
revoke all on function public.v2_datum_oder_null(text) from public, anon, authenticated;
grant execute on function public.v2_datum_oder_null(text) to service_role;

-- ② R10 : corps de 20261218500000, casts par les aides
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

  return jsonb_build_object('aus', false, 'gemeldet', n_auf, 'geschlossen', n_zu, 'schicht_ende', n_ende);
end;
$$;
revoke all on function public.v2_ereignisse_r10_ticken(timestamptz) from public, anon, authenticated;
grant execute on function public.v2_ereignisse_r10_ticken(timestamptz) to service_role;

-- ② L2 : corps de 20261218525000, cast par l'aide
create or replace function public.v2_befund_l2_ticken(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  r record;
  v_heute date;
  v_auf int := 0;
  v_zu int := 0;
  v_n int := 0;
  v_ist jsonb;
begin
  if not public.v2_befund_l2_an() then
    return jsonb_build_object('aus', true);
  end if;
  v_heute := (p_jetzt at time zone 'Europe/Berlin')::date;

  -- la liste du tick : chaque constat de la source, maintenant → [{ art, objekt_art, ref, frist, titel, inhaber }]
  select coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) into v_ist from (
    -- ① Fahrer fällt aus : la cloche non retirée (une ligne par destinataire → une par id)
    select 'fahrer_fehlt' art, 'fahrzeug' objekt_art, 'fg-' || left(md5(n.quelle_id), 16) ref,
           case when split_part(n.quelle_id, ':', 3) ~ '^\d{4}-\d{2}-\d{2}$' then public.v2_datum_oder_null(split_part(n.quelle_id, ':', 3)) end frist,
           'Fahrer fällt aus — Mitfahrer und Rückfahrt prüfen' titel, array['fahrgemeinschaft', 'fuhrpark', 'einsatzleiter'] inhaber
      from public.notifications n
     where n.typ = 'fahrgemeinschaft_fahrer_fehlt' and n.zurueckgezogen_am is null and n.quelle_id like 'fahrt-fahrer-fehlt:%'
     group by n.quelle_id
    union all
    -- ② Unterkunft fehlt : la DERNIÈRE version de la cloche du séjour dit « Aufenthalt entfernt », non retirée
    select 'unterkunft_weg', 'unterkunft', x.aid, null::date, 'Unterkunft fehlt — Nächte und Ersatz prüfen', array['unterkunft', 'einsatzleiter', 'fahrgemeinschaft']
      from (select distinct on (n.quelle_id) n.quelle_id, split_part(n.quelle_id, ':', 3) aid, n.titel, n.zurueckgezogen_am
              from public.notifications n
             where n.quelle_id like 'uk-belegt:%'
             order by n.quelle_id, n.created_at desc) x
     where x.titel = 'Aufenthalt entfernt' and x.zurueckgezogen_am is null and x.aid ~ '^[A-Za-z0-9_.-]{1,80}$'
    union all
    -- ③ LV-Menge knapp : une cloche serveur ouverte par position (projet + Los)
    select 'lv_knapp', 'lv_position', split_part(n.quelle_id, ':', 2) || ':' || split_part(n.quelle_id, ':', 3), null::date,
           'LV-Menge knapp — Restmenge und Nachtrag prüfen', array['projektmanager', 'lnb']
      from public.notifications n
     where n.quelle_id like 'lv-verbrauch:%' and n.zurueckgezogen_am is null
       and split_part(n.quelle_id, ':', 2) ~ '^[A-Za-z0-9_.-]{1,60}$' and split_part(n.quelle_id, ':', 3) ~ '^[A-Za-z0-9_.-]{1,60}$'
     group by 3
    union all
    -- ④ Funktion ungedeckt : la règle du serveur, aujourd'hui (Berlin), jour ouvré, fonction en vigueur
    select 'verantwortlich_fehlt', 'funktion', f.id, v_heute, 'Funktion ungedeckt — Vertretung oder Übergabe klären', array['teamleiter', 'chefin']
      from public.tagesbericht_funktionen f
      cross join lateral (select public.tagesbericht_traeger_am(f.id, v_heute) t) x
     where f.archiviert_am is null
       and x.t ->> 'art' = 'ungedeckt' and coalesce((x.t ->> 'werktag')::boolean, false) and coalesce((x.t ->> 'in_kraft')::boolean, false)
  ) q;

  -- ouvrir / rouvrir ce que la source dit
  for r in select distinct on (i.art, i.ref) i.* from jsonb_to_recordset(v_ist) i(art text, objekt_art text, ref text, frist date, titel text, inhaber text[]) order by i.art, i.ref loop
    insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, frist, schwere, inhaber, daten)
    values (lower('ereignis:' || r.art || ':' || r.objekt_art || ':' || r.ref), 'ereignis', r.art, r.art, r.objekt_art, r.ref, r.titel, r.frist,
            'orange', r.inhaber, jsonb_build_object('l2', true))
    on conflict (id) do update
      set letzte_am = p_jetzt, frist = excluded.frist, offen = true, geschlossen_am = null
    where z.daten ? 'l2';
    v_auf := v_auf + 1;
  end loop;

  -- fermer ce que la source ne dit plus (seulement les faits nés ici)
  update public.zwilling_fakten z set offen = false, geschlossen_am = p_jetzt
   where z.quelle = 'ereignis' and z.offen and z.daten ? 'l2'
     and z.herkunft in ('fahrer_fehlt', 'unterkunft_weg', 'lv_knapp', 'verantwortlich_fehlt')
     and not exists (select 1 from jsonb_to_recordset(v_ist) i(art text, ref text) where i.art = z.herkunft and lower(i.ref) = lower(z.objekt_ref));
  get diagnostics v_n = row_count;
  v_zu := v_n;

  return jsonb_build_object('aus', false, 'gemeldet', v_auf, 'geschlossen', v_zu);
end;
$$;
revoke all on function public.v2_befund_l2_ticken(timestamptz) from public, anon, authenticated;
grant execute on function public.v2_befund_l2_ticken(timestamptz) to service_role;
