-- INVERSE de 20261224007600_ereignis_ausgang_1224 : la tâche et la fonction neuve partent, v2_ereignisse_r10_ticken reprend le corps de 20261224005500, mot pour mot. Aucune donnée touchée.
do $job$
begin
  if to_regclass('cron.job') is not null and to_regprocedure('cron.unschedule(text)') is not null and exists (select 1 from cron.job where jobname = 'zwilling-ereignis-ausgang') then
    perform cron.unschedule('zwilling-ereignis-ausgang');
  end if;
end
$job$;
drop function if exists public.zwilling_ereignis_ausgang_1224(timestamptz);
create or replace function public.v2_ereignisse_r10_ticken(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_fp jsonb;
  v_mat jsonb;
  v_zeit jsonb;   -- 24.12.2026 : state:ist, l'heure réelle que le bureau confirme
  v_defekt text[] := '{}';   -- 24.12.2026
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
         and exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_fp -> 'fahrzeuge') = 'array' then v_fp -> 'fahrzeuge' else '[]'::jsonb end) f
                      where jsonb_typeof(f) = 'object' and f ->> 'id' = e ->> 'fahrzeugId' and coalesce(f ->> 'status', '') <> 'stillgelegt')   -- 24.12.2026 : supprimé ou stillgelegt, il n'a plus besoin de remplaçant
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
                          and coalesce(e ->> 'deletedAt', '') = ''
                          and exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_fp -> 'fahrzeuge') = 'array' then v_fp -> 'fahrzeuge' else '[]'::jsonb end) f
                      where jsonb_typeof(f) = 'object' and f ->> 'id' = e ->> 'fahrzeugId' and coalesce(f ->> 'status', '') <> 'stillgelegt'));
    get diagnostics n_weg = row_count;
    n_zu := n_zu + n_weg;
  end if;

  -- ── MATERIAL DEFEKT / material ─────────────────────────────────────────────────────────────────────────────────────
  begin
    select nullif(a.value, '')::jsonb into v_mat from public.app_state a where a.key = 'state:material';
  exception when others then v_mat := null;
  end;
  if jsonb_typeof(v_mat) = 'object' and jsonb_typeof(v_mat -> 'bewegungen') = 'array' then
    -- 24.12.2026 : ce qui est ENCORE défectueux, la même somme que artikelStand (material/logic.js)
    select coalesce(array_agg(q.art), '{}') into v_defekt from (
      select b ->> 'artikelId' art
        from jsonb_array_elements(v_mat -> 'bewegungen') b
       where jsonb_typeof(b) = 'object' and coalesce(b ->> 'artikelId', '') <> '' and coalesce(b ->> 'deletedAt', '') = ''
       group by 1
      having sum(coalesce(public._mat_menge(b -> 'menge'), 0) * case
               when b ->> 'typ' = 'defekt_erledigt' then -1
               when b ->> 'typ' in ('rueckgabe', 'schaden') and b ->> 'zustand' = 'defekt' and not (b ->> 'typ' = 'rueckgabe' and coalesce(b ->> 'quelle', '') = 'transfer') then 1
               else 0 end) > 0) q;
    update public.zwilling_fakten z set offen = false, geschlossen_am = p_jetzt
     where z.quelle = 'ereignis' and z.herkunft = 'material_defekt' and z.objekt_art = 'material' and z.offen and z.daten ? 'r10'
       and not (z.objekt_ref = any (v_defekt));
    get diagnostics n_weg = row_count;
    n_zu := n_zu + n_weg;
    for r in
      select b ->> 'artikelId' art, max(public.v2_ts_oder_null(b ->> 'ts')) seit
        from jsonb_array_elements(v_mat -> 'bewegungen') b
       where jsonb_typeof(b) = 'object' and b ->> 'typ' in ('rueckgabe', 'schaden') and b ->> 'zustand' = 'defekt'
         and not (b ->> 'typ' = 'rueckgabe' and coalesce(b ->> 'quelle', '') = 'transfer')
         and coalesce(b ->> 'deletedAt', '') = ''
         and coalesce(b ->> 'artikelId', '') ~ '^[A-Za-z0-9_.-]{1,80}$'
         and coalesce(b ->> 'ts', '') ~ '^\d{4}-\d{2}-\d{2}T'
         and public.v2_ts_oder_null(b ->> 'ts') > p_jetzt - interval '7 days'
         and b ->> 'artikelId' = any (v_defekt)   -- 24.12.2026 : réparé ou mis au rebut, il n'y a plus de défaut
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
  begin
    select nullif(a.value, '')::jsonb into v_zeit from public.app_state a where a.key = 'state:ist';
  exception when others then v_zeit := null;
  end;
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
           public._schicht_ohne_ende_1224(s.sref, v_zeit) as ohne_ende   -- 24.12.2026 : sans ceux dont le bureau a déjà confirmé l'heure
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
     -- 24.12.2026 : plus personne sans fin (Feierabend, ou heure confirmée par le bureau), ou la Schicht a été stornée ou en Ausfall après coup
     and (public._schicht_ohne_ende_1224(z.objekt_ref, v_zeit) = 0
       or exists (select 1 from public.plan_wochen w join public.schichten s on s.woche_id = w.id
                   where w.deleted_at is null and w.tag || ':' || s.block_index || ':' || s.wochentag = z.objekt_ref and s.status::text in ('storniert', 'ausfall_bezahlt', 'ausfall_unbezahlt')));
  get diagnostics n_weg = row_count;
  n_zu := n_zu + n_weg;

  return jsonb_build_object('aus', false, 'gemeldet', n_auf, 'geschlossen', n_zu, 'schicht_ende', n_ende);
end;
$$;

create or replace function public.zwilling_medizin_geheim(p text)
returns boolean language sql immutable set search_path = '' as $$
  select public.zwilling_medizin_wort(p) or coalesce(p, '') !~* 'schein|unterweisung|lehrgang|ausbildung|schulung|erste.?hilfe|bef[äÄ]hig|qualifikation|f[üÜ]hrer|zertifikat|ausweis|einweisung|pr[üÜ]fung|nachweis|sakra|sipo|bahnerder|bediener|posten|ersthelfer|brandschutz|stapler|kran\y|aufenthalt|erlaubnis|reisepass|\ypass\y|visum|visa\y|f[üÜ]hrungszeugnis|steuer|sozialversicherung|geburts|heirat|meldebescheinigung|vertrag|quittung|\ypsa\y';
$$;
