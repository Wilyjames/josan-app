-- =============================================================================
-- INVERSE de 20261128412000 · LN — la cloche du dépôt MA rend josan.intern. Jamais joué d'office.
-- Remet ln_ma_eingang_glocke_trg() au corps de 20261128210000 À L'OCTET (mêmes droits) ; le déclencheur n'est pas
-- touché.
-- =============================================================================

create or replace function public.ln_ma_eingang_glocke_trg()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims  text := coalesce(current_setting('request.jwt.claims', true), '');
  v_alt     jsonb;
  v_neu     jsonb;
  v_k       text;
  v_a       jsonb;
  v_b       jsonb;
  v_gruppe  text;
  v_gesehen text[] := '{}';
  v_liste   jsonb := '[]'::jsonb;
  v_tag     text;
  v_bi      int;
  v_d       int;
  v_montag  date;
  v_datum   text;
  v_korr    boolean;
  v_runde   int;
  v_anzahl  int;
  v_intern  text;
begin
  if coalesce((select c.value ->> 'ln:ma_eingang_glocke_1128' from public.app_config c where c.key = 'read_from'), '') <> 'an' then
    return null;
  end if;
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return null; end if;
  if not public.app_state_ma_sitzung() then return null; end if;
  begin
    v_alt := case when tg_op = 'UPDATE' then public.app_state_ma_json(old.value) end;
    v_neu := public.app_state_ma_json(new.value);
    if jsonb_typeof(v_alt) is distinct from 'object' then v_alt := '{}'::jsonb; end if;
    if jsonb_typeof(v_neu) is distinct from 'object' then return null; end if;
    for v_k in select k from jsonb_object_keys(v_neu) k where k ~ '^[^|]+\|\d+\|\d+$' order by k loop
      v_b := case when jsonb_typeof(v_neu -> v_k) = 'object' then v_neu -> v_k end;
      continue when v_b is null;
      continue when coalesce(v_b ->> 'quelle', '') <> 'mitarbeiter';
      continue when coalesce(v_b ->> 'st', '') not in ('hochgeladen', 'digital');
      v_a := case when jsonb_typeof(v_alt -> v_k) = 'object' then v_alt -> v_k end;
      -- un dépôt NEUF : nouvel état, nouveau fichier ou nouvel horodatage
      continue when v_a is not null
        and (v_a ->> 'st') is not distinct from (v_b ->> 'st')
        and (v_a ->> 'fileId') is not distinct from (v_b ->> 'fileId')
        and (v_a ->> 'ts') is not distinct from (v_b ->> 'ts');
      v_tag := split_part(v_k, '|', 1);
      v_bi := split_part(v_k, '|', 2)::int;
      v_d := split_part(v_k, '|', 3)::int;
      -- les jours d'un même dépôt (même semaine, même Kasten, même fichier, même heure) : une cloche
      v_gruppe := v_tag || '|' || v_bi || '|' || coalesce(v_b ->> 'fileId', '') || '|' || coalesce(v_b ->> 'ts', '');
      continue when v_gruppe = any (v_gesehen);
      v_gesehen := v_gesehen || v_gruppe;
      v_montag := null;
      begin
        select ((public.app_state_ma_json(s.value) ->> 'monday')::timestamptz at time zone 'Europe/Berlin')::date
          into v_montag from public.app_state s where s.key = 'plan:week:' || v_tag;
      exception when others then v_montag := null;
      end;
      v_datum := case when v_montag is not null then to_char(v_montag + v_d, 'DD.MM.YYYY') end;
      v_korr := v_a is not null and coalesce(v_a ->> 'st', '') = 'abgelehnt';
      v_runde := coalesce(case when (v_a ->> 'anzahlAblehnungen') ~ '^\d+$' then (v_a ->> 'anzahlAblehnungen')::int end, 0) + 1;
      v_anzahl := case when jsonb_typeof(v_b -> 'dateien') = 'array' then jsonb_array_length(v_b -> 'dateien')
                       when coalesce(v_b ->> 'fileId', '') <> '' then 1 else 0 end;
      v_liste := v_liste || jsonb_build_array(jsonb_build_object(
        'id', 'ln-eingereicht:' || v_k,
        'an', 'dispo:lnb',
        'typ', case when v_korr then 'ln_korrigiert' else 'ln_eingereicht' end,
        'prioritaet', 'wichtig',
        'titel', case when v_korr then 'Leistungsnachweis korrigiert — ' || v_runde || '. Prüfung'
                      else 'Leistungsnachweis eingereicht' end,
        'text', array_to_string(array_remove(array[
                  coalesce(nullif(btrim(coalesce(v_b ->> 'baustelle', '')), ''), 'Baustelle'),
                  v_datum,
                  nullif(btrim(coalesce(v_b ->> 'wer', '')), ''),
                  case when v_b ->> 'st' = 'digital' then 'digital' when v_anzahl > 1 then v_anzahl || ' Dateien' end], null), ' · '),
        'ziel', jsonb_strip_nulls(jsonb_build_object('view', 'ln', 'weekTag', v_tag, 'bi', v_bi, 'tag', v_d, 'lnKey', v_k,
                  'eingereichtAm', v_b ->> 'ts'))));
    end loop;
    if jsonb_array_length(v_liste) = 0 then return null; end if;
    v_intern := current_setting('josan.intern', true);
    perform public.glocke_senden(v_liste);
    perform set_config('josan.intern', coalesce(v_intern, ''), true);
  exception when others then
    -- best-effort : le dépôt passe, la cloche se tait (comme le client, Wortlaut 2018)
    perform set_config('josan.intern', coalesce(v_intern, ''), true);
    raise warning '[ln] cloche du dépôt MA : %', sqlerrm;
  end;
  return null;
end $$;
revoke all on function public.ln_ma_eingang_glocke_trg() from public, anon, authenticated;
