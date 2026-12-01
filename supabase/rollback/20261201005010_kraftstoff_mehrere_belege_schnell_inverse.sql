-- =============================================================================
-- INVERSE de 20261201005010_kraftstoff_mehrere_belege_schnell.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que read_from["kraftstoff:mehrere_belege_1201"] = "an" : éteindre D'ABORD.
-- Rend à public.kraftstoff_beleg_teile_pruefen() le corps posé par 20261201005000 (recopié à l'identique ci-dessous) ;
-- trigger, sonde et masque inchangés. Aucune donnée touchée. Ensuite seulement, l'inverse de 005000 si voulu.
-- =============================================================================
do $inv$
begin
  if coalesce((select c.value ->> 'kraftstoff:mehrere_belege_1201' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    raise exception 'Inverse 20261201005010 refusé : kraftstoff:mehrere_belege_1201 ist an' using errcode = '55000';
  end if;
end
$inv$;

create or replace function public.kraftstoff_beleg_teile_pruefen()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  neu jsonb; alt jsonb := null;
  nb jsonb; ob jsonb; nt jsonb; ot jsonb; t jsonb;
  i int; v_an boolean; v_ma boolean;
  v_summe numeric; v_bb numeric; v_wartet boolean;
  v_geaendert boolean;
begin
  begin neu := new.value::jsonb; exception when others then return new; end;
  if neu is null or jsonb_typeof(neu) <> 'object' or jsonb_typeof(neu -> 'belege') is distinct from 'array' then return new; end if;
  begin select s.value::jsonb into alt from public.app_state s where s.key = new.key;
  exception when others then alt := null; end;
  v_an := public.kraftstoff_mehrere_belege_an();
  v_ma := public.app_state_ma_sitzung();

  for nb in select x from jsonb_array_elements(neu -> 'belege') x where jsonb_typeof(x) = 'object' loop
    ob := null;
    if alt is not null and jsonb_typeof(alt) = 'object' and jsonb_typeof(alt -> 'belege') = 'array' then
      select y into ob from jsonb_array_elements(alt -> 'belege') y
       where jsonb_typeof(y) = 'object' and y ->> 'id' = nb ->> 'id' limit 1;
    end if;
    nt := case when jsonb_typeof(nb -> 'teile') = 'array' then nb -> 'teile' else '[]'::jsonb end;
    ot := case when ob is not null and jsonb_typeof(ob -> 'teile') = 'array' then ob -> 'teile' else '[]'::jsonb end;
    v_geaendert := (nb -> 'teile') is distinct from (ob -> 'teile');

    if v_geaendert then
      -- (a) AUS : rien ne pose ni ne change des Teile
      if not v_an then
        raise exception using errcode = '55000', message = 'Mehrere Tankbelege je Anfrage sind nicht eingeschaltet', detail = coalesce(nb ->> 'id', '?');
      end if;
      -- (b) un Teil ne disparaît jamais
      if jsonb_typeof(nb -> 'teile') is distinct from 'array' or jsonb_array_length(nt) < jsonb_array_length(ot) then
        raise exception using errcode = 'check_violation', message = 'Teilbelege eines Tankbelegs werden nie entfernt', detail = coalesce(nb ->> 'id', '?');
      end if;
      for i in 0 .. jsonb_array_length(ot) - 1 loop
        if (nt -> i ->> 'id') is distinct from (ot -> i ->> 'id') then
          raise exception using errcode = 'check_violation', message = 'Teilbelege eines Tankbelegs werden nie entfernt', detail = coalesce(nb ->> 'id', '?');
        end if;
      end loop;
      -- (c) le Mitarbeiter ajoute, il ne décide pas
      if v_ma then
        if coalesce(nb ->> 'status', '') <> 'eingereicht' then
          raise exception using errcode = '42501', message = 'Keine Berechtigung — Teilbelege nur zu einem eingereichten Tankbeleg', detail = coalesce(nb ->> 'id', '?');
        end if;
        for i in 0 .. jsonb_array_length(ot) - 1 loop
          if (nt -> i) is distinct from (ot -> i) then
            raise exception using errcode = '42501', message = 'Keine Berechtigung — einen eingereichten Teilbeleg ändert nur die Kraftstoff-Verwaltung', detail = coalesce(nb ->> 'id', '?');
          end if;
        end loop;
        for i in jsonb_array_length(ot) .. jsonb_array_length(nt) - 1 loop
          t := nt -> i;
          if jsonb_typeof(t) is distinct from 'object' or coalesce(t ->> 'status', '') <> 'eingereicht'
             or coalesce(t ->> 'betragGeprueft', '') <> '' or coalesce(t ->> 'geprueftAm', '') <> '' or coalesce(t ->> 'geprueftVon', '') <> ''
             or (t ? 'ablehnung' and jsonb_typeof(t -> 'ablehnung') <> 'null') then
            raise exception using errcode = '42501', message = 'Keine Berechtigung — die Prüfung eines Teilbelegs setzt nur die Kraftstoff-Verwaltung', detail = coalesce(nb ->> 'id', '?');
          end if;
        end loop;
        if ob is null or coalesce(ob ->> 'status', 'fehlt') = 'fehlt' then
          if abs(coalesce(public.tankbeleg_doppel_zahl(nb -> 'belegBetrag'), 0)) > 0.005
             or abs(coalesce(public.tankbeleg_doppel_zahl(nb -> 'verbuchtDifferenz'), 0)) > 0.005 then
            raise exception using errcode = '42501', message = 'Keine Berechtigung — ein Tankbeleg mit Teilbelegen beginnt ohne geprüften Betrag', detail = coalesce(nb ->> 'id', '?');
          end if;
        end if;
      end if;
    end if;

    -- (c) suite : sur un Beleg à Teile, le Mitarbeiter ne touche à aucun champ d'argent ni au statut
    if v_ma and ob is not null and jsonb_array_length(ot) > 0
       and ((nb -> 'belegBetrag') is distinct from (ob -> 'belegBetrag')
            or (nb -> 'verbuchtDifferenz') is distinct from (ob -> 'verbuchtDifferenz')
            or (nb -> 'status') is distinct from (ob -> 'status')) then
      raise exception using errcode = '42501', message = 'Keine Berechtigung — Betrag und Status eines Tankbelegs mit Teilbelegen setzt nur die Kraftstoff-Verwaltung', detail = coalesce(nb ->> 'id', '?');
    end if;

    -- (d) l'invariant d'argent
    if jsonb_array_length(nt) > 0
       and (v_geaendert or ob is null
            or (nb -> 'belegBetrag') is distinct from (ob -> 'belegBetrag')
            or (nb -> 'status') is distinct from (ob -> 'status')) then
      select coalesce(sum(coalesce(public.tankbeleg_doppel_zahl(x -> 'betragGeprueft'), 0)) filter (where x ->> 'status' = 'geprueft'), 0),
             coalesce(bool_or(x ->> 'status' = 'eingereicht'), false)
        into v_summe, v_wartet
        from jsonb_array_elements(nt) x where jsonb_typeof(x) = 'object';
      v_bb := coalesce(public.tankbeleg_doppel_zahl(nb -> 'belegBetrag'), 0);
      if abs(v_bb - round(v_summe, 2)) > 0.005 or (coalesce(nb ->> 'status', '') = 'geprueft' and v_wartet) then
        raise exception using errcode = 'check_violation',
          message = 'Tankbeleg mit Teilbelegen: der Betrag ist die Summe der geprüften Teilbelege — Prüfung nur über „Beleg abschließen“',
          detail = coalesce(nb ->> 'id', '?');
      end if;
    end if;
  end loop;
  return new;
end
$$;
revoke all on function public.kraftstoff_beleg_teile_pruefen() from public, anon, authenticated;

do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
