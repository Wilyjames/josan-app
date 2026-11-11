-- =============================================================================
-- 20261111309000 · REVUE 33 notation (a/rev-notation-1111) — W1, tranché par le
-- coordinateur (ordre de Wilfrid du 11.11.2026).
-- =============================================================================
-- CONSTAT
--   Un poste qui tient le barème ne propose plus rien quand le check-in vaut
--   0 point (tolérance, ponctualité désactivée : rev-notation 3). Le compte
--   Mitarbeiter n'a pas le barème (20261107132500 ③) : son téléphone dépose
--   toujours la proposition, et notation_ma_vorschlag_barem pose le delta.
--   Quand ce delta vaut 0, la proposition reste — une décision à trancher qui
--   ne peut rien changer à la note.
-- LA RÈGLE
--   notation_ma_vorschlag_barem, redéfinie depuis sa dernière définition
--   (20261107132500, seule définition) : une proposition AJOUTÉE par une
--   session Mitarbeiter dont le serveur calcule delta = 0 n'entre pas dans
--   state:notation ; l'écriture, elle, passe (le check-in n'échoue pas). Les
--   contrôles d'avant restent devant : sans check-in à lui, ou second dépôt
--   pour le même check-in, c'est toujours 42501.
-- INTERRUPTEUR — STANDARD AUS : rien ne change tant que
--   app_config read_from ->> 'notation:vorschlag_null_weglassen' n'est pas 'an'.
--   Allumer :  update public.app_config set value = value || '{"notation:vorschlag_null_weglassen":"an"}'::jsonb where key = 'read_from';
--   Éteindre : update public.app_config set value = value - 'notation:vorschlag_null_weglassen' where key = 'read_from';
--   Le client lit le même interrupteur (notation/repository.js
--   puenktlichkeitBuchen) : allumé, il ne trace ni ne sonne pour une
--   proposition que le serveur n'a pas gardée.
-- Deux lignes ajoutées à la fonction, marquées « REV33 W1 » ; le reste est la
-- définition de 20261107132500, à l'identique. Ni table, ni droit, ni donnée.
-- Banc : src/__tests__/rev-notation-1111/rev-notation-1111-w1-pglite.test.js
-- ROLLBACK : rejouer « create or replace function public.notation_ma_vorschlag_barem »
--   de 20261107132500 (ou éteindre l'interrupteur : même effet).
-- =============================================================================

create or replace function public.notation_ma_vorschlag_barem()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_alt    jsonb;
  v_neu    jsonb;
  v_pf     text := case when new.key like 'demo:%' then 'demo:' else '' end;
  v_ids    text[];
  v_akte   record;
  v_sonst  jsonb;
  v_altids text[];
  v_altref text[];
  v_liste  jsonb := '[]'::jsonb;
  e        jsonb;
  c        jsonb;
  v_min    numeric;
  v_delta  numeric;
  v_ref    text;
  v_gesehen text[] := '{}';
  v_null_weg boolean := false;   -- REV33 W1 : interrupteur, standard AUS
begin
  if not public.app_state_ma_sitzung() then return new; end if;
  begin
    v_neu := new.value::jsonb;
    v_alt := case when tg_op = 'UPDATE' then old.value::jsonb
                  else (select s.value::jsonb from public.app_state s where s.key = new.key) end;
  exception when others then
    return new;   -- illisible : trg_15 refuse (« der Speicher ist nicht lesbar »)
  end;
  if jsonb_typeof(v_neu) <> 'object' or jsonb_typeof(v_neu -> 'notenVorschlaege') <> 'array' then return new; end if;
  select coalesce(array_agg(x ->> 'id'), '{}'), coalesce(array_agg(x ->> 'refId') filter (where coalesce(x ->> 'refId', '') <> ''), '{}')
    into v_altids, v_altref
    from jsonb_array_elements(case when jsonb_typeof(v_alt -> 'notenVorschlaege') = 'array'
                                   then v_alt -> 'notenVorschlaege' else '[]'::jsonb end) x;
  if not exists (select 1 from jsonb_array_elements(v_neu -> 'notenVorschlaege') x
                  where jsonb_typeof(x) <> 'object' or not ((x ->> 'id') = any (v_altids))) then
    return new;   -- aucune proposition ajoutée : trg_15 juge le reste
  end if;
  v_null_weg := coalesce((select c.value ->> 'notation:vorschlag_null_weglassen' from public.app_config c where c.key = 'read_from'), 'aus') = 'an';   -- REV33 W1
  select a.ma_id, a.ma_name into v_akte from public.app_state_ma_akte() a;
  v_ids := array_remove(array[v_akte.ma_id], null) || coalesce(public.app_state_eigene_ids(), '{}'::text[]);
  begin
    select s.value::jsonb into v_sonst from public.app_state s where s.key = v_pf || 'state:sonstige_antraege';
  exception when others then v_sonst := null;
  end;
  for e in select x from jsonb_array_elements(v_neu -> 'notenVorschlaege') with ordinality y(x, o) order by o loop
    if jsonb_typeof(e) = 'object' and (e ->> 'id') = any (v_altids) then
      v_liste := v_liste || jsonb_build_array(e);
      continue;
    end if;
    v_ref := nullif(btrim(coalesce(e ->> 'refId', '')), '');
    if jsonb_typeof(e) <> 'object' or coalesce(e ->> 'id', '') = '' or v_ref is null then
      raise exception 'Keine Berechtigung — ein Notenvorschlag des Mitarbeiterkontos braucht seinen Check-in'
        using errcode = '42501';
    end if;
    if v_ref = any (v_altref) or v_ref = any (v_gesehen) then
      raise exception 'Keine Berechtigung — für diesen Check-in liegt schon ein Notenvorschlag vor'
        using errcode = '42501';
    end if;
    c := null;
    select x into c
      from jsonb_array_elements(case when jsonb_typeof(v_sonst -> 'checkins') = 'array' then v_sonst -> 'checkins' else '[]'::jsonb end) x
     where jsonb_typeof(x) = 'object' and x ->> 'id' = v_ref
       and btrim(coalesce(x ->> 'mitarbeiterId', '')) = any (v_ids)
     limit 1;
    if c is null or coalesce(c ->> 'stufe', '') in ('zu_frueh', 'andere_schicht') then
      raise exception 'Keine Berechtigung — der Notenvorschlag nennt keinen eigenen Check-in'
        using errcode = '42501';
    end if;
    v_min := case when jsonb_typeof(c -> 'minuten') = 'number' then (c ->> 'minuten')::numeric else 0 end;
    v_delta := public.notation_puenktlichkeit_delta(v_min, v_alt -> 'regeln');
    v_gesehen := v_gesehen || v_ref;
    if v_null_weg and v_delta = 0 then continue; end if;   -- REV33 W1 : 0 point = rien à trancher, la proposition n'entre pas
    v_liste := v_liste || jsonb_build_array(e || jsonb_build_object(
      'mitarbeiterId', c -> 'mitarbeiterId', 'quelle', 'puenktlichkeit', 'status', 'vorgeschlagen',
      'delta', to_jsonb(v_delta), 'minutenVerspaetung', to_jsonb(v_min), 'refTabelle', 'checkins',
      'notiz', 'Check-in: ' || case when v_min <= 0 then 'pünktlich' else v_min::text || ' Min. später' end,
      'entschiedenAm', null, 'entschiedenVon', null, 'begruendung', null, 'ereignisId', null));
  end loop;
  new.value := jsonb_set(v_neu, '{notenVorschlaege}', v_liste)::text;
  return new;
end;
$$;
revoke all on function public.notation_ma_vorschlag_barem() from public, anon, authenticated;
