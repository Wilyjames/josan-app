-- =============================================================================
-- 20261201005010_kraftstoff_mehrere_belege_schnell.sql — M9, 01.12.2026 (HOTFIX « kraftstoff-mehrere-belege », suite revue M3)
-- REDÉFINIT public.kraftstoff_beleg_teile_pruefen() (posée par 20261201005000, déjà poussée — ce fichier ne la touche pas) :
--
--   ⓪ COÛT : 005000 relisait l'état ENTIER et cherchait chaque Beleg neuf dans l'ancien (boucle imbriquée) à CHAQUE
--      écriture de state:fuelreq, clé AUS comprise (500 Belege +122 ms, 5000 +6,6 s). Ici :
--        · sortie IMMÉDIATE quand le texte NEUF ne contient pas "teile" et que la clé est AUS (strpos sur app_state.value,
--          TEXT : aucun jsonb parsé, OLD jamais lu) — l'état livré ; clé AN : quand ni NEUF ni ANCIEN ne contient "teile"
--          (OLD lu en place sur un UPDATE) ; limite assumée sous AUS : un état neuf SANS AUCUN "teile" n'est pas comparé à
--          l'ancien (la revue M3 admet la sortie immédiate sous AUS) ;
--        · sinon, l'ancien est indexé UNE fois par id (jsonb_object_agg, Belege à Teile seulement) et les Teile d'un
--          Beleg une fois par id : aucune boucle imbriquée.
--   ① L'ARGENT SUIT LE BELEG UNIQUE D'AUJOURD'HUI (décision M3) : belegBetrag = Σ de ce qui COMPTE (Teil eingereicht :
--      sa saisie ; geprueft : betragGeprueft ; abgelehnt : 0) ; « geprueft » seulement sans Teil eingereicht. La dette
--      (verbuchtDifferenz, bewegungen) reste jugée par W-04 / L-D3, inchangées.
--   ② UN TEIL DÉCIDÉ SE CORRIGE (Kraftstoff-Verwaltung, Beleg eingereicht) ; un Teil ne disparaît que dans la trace :
--      `ersetzteTeile` (ersetzen / entfernen stellvertretend) ou `ablehnungen[*].teile` (Beleg abgelehnt en entier).
--   ③ CLÉ AUS : aucun Teil NEUF (55000) — sauf la pièce unique qui remplace des Teile archivés (ersetzen) ; les Teile
--      déjà posés restent décidables (Prüfung, Ablehnung, Teilannahme, clôture) : un Beleg n'est jamais gelé.
--   ④ SESSION MITARBEITER (app_state_ma_sitzung) : il n'ajoute que des Teile « eingereicht » sans champ de Prüfung, sur
--      un Beleg « eingereicht », ne change ni ne retire aucun Teil, ne change pas le statut d'un Beleg à Teile — 42501.
-- Trigger, sonde (dokumente_wache_probe) et masque einsatzleitung_ohne : ceux de 005000, inchangés.
-- AUCUNE donnée touchée. PAIE : aucune table ni fonction Lohn.
-- Banc : src/modules/kraftstoff/__tests__/mehrere-belege-pglite.test.js (dont la mesure de coût).
-- Inverse : supabase/rollback/20261201005010_kraftstoff_mehrere_belege_schnell_inverse.sql (55000 tant que la clé est "an").
-- Rejouable.
-- =============================================================================

create or replace function public.kraftstoff_beleg_teile_pruefen()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_alt_text text := null;
  neu jsonb; alt jsonb := null; v_altidx jsonb := '{}'::jsonb;
  nb jsonb; ob jsonb; nt jsonb; ot jsonb; t jsonb; v_otidx jsonb; v_ntidx jsonb; v_archiv jsonb;
  v_an boolean; v_ma boolean; v_summe numeric; v_bb numeric; v_wartet boolean;
  v_neu int; v_weg int;
begin
  -- ⓪ la sortie immédiate. NEW sans "teile" :
  --   · clé AUS → sortie sans lire OLD (la revue M3 admet la sortie immédiate sous AUS ; ici, sous AUS, un état NEUF qui
  --     porte des Teile est encore jugé en entier : aucun Teil neuf, les Teile posés restent décidables) ;
  --   · clé AN → OLD aussi sans "teile" (UPDATE : OLD lu en place, sans copie — chaque copie de plusieurs Mo se paie).
  if coalesce(strpos(new.value, '"teile"'), 0) = 0 then
    if not public.kraftstoff_mehrere_belege_an() then return new; end if;
    if tg_op = 'UPDATE' then
      if coalesce(strpos(old.value, '"teile"'), 0) = 0 then return new; end if;
    else
      if not exists (select 1 from public.app_state s where s.key = new.key and strpos(s.value, '"teile"') > 0) then return new; end if;
    end if;
  end if;
  if tg_op = 'UPDATE' then v_alt_text := old.value;
  else
    begin select s.value into v_alt_text from public.app_state s where s.key = new.key;
    exception when others then v_alt_text := null; end;
  end if;

  begin neu := new.value::jsonb; exception when others then return new; end;
  if neu is null or jsonb_typeof(neu) <> 'object' or jsonb_typeof(neu -> 'belege') is distinct from 'array' then return new; end if;
  if coalesce(strpos(v_alt_text, '"teile"'), 0) > 0 then
    begin alt := v_alt_text::jsonb; exception when others then alt := null; end;
    if alt is not null and jsonb_typeof(alt) = 'object' and jsonb_typeof(alt -> 'belege') = 'array' then
      select coalesce(jsonb_object_agg(y ->> 'id', y), '{}'::jsonb) into v_altidx
        from jsonb_array_elements(alt -> 'belege') y
       where jsonb_typeof(y) = 'object' and jsonb_typeof(y -> 'teile') = 'array' and jsonb_array_length(y -> 'teile') > 0 and y ? 'id';
    end if;
  end if;
  v_an := public.kraftstoff_mehrere_belege_an();
  v_ma := public.app_state_ma_sitzung();

  for nb in select x from jsonb_array_elements(neu -> 'belege') x
             where jsonb_typeof(x) = 'object'
               and ((jsonb_typeof(x -> 'teile') = 'array' and jsonb_array_length(x -> 'teile') > 0) or v_altidx ? coalesce(x ->> 'id', '')) loop
    ob := v_altidx -> (nb ->> 'id');
    nt := case when jsonb_typeof(nb -> 'teile') = 'array' then nb -> 'teile' else '[]'::jsonb end;
    ot := case when ob is not null then ob -> 'teile' else '[]'::jsonb end;

    if nt is distinct from ot then
      select coalesce(jsonb_object_agg(z ->> 'id', z), '{}'::jsonb) into v_otidx from jsonb_array_elements(ot) z where jsonb_typeof(z) = 'object';
      select coalesce(jsonb_object_agg(z ->> 'id', z), '{}'::jsonb) into v_ntidx from jsonb_array_elements(nt) z where jsonb_typeof(z) = 'object';
      -- ② un Teil ne disparaît que dans la trace
      select coalesce(jsonb_object_agg(z ->> 'id', true), '{}'::jsonb) into v_archiv from (
        select z from jsonb_array_elements(case when jsonb_typeof(nb -> 'ersetzteTeile') = 'array' then nb -> 'ersetzteTeile' else '[]'::jsonb end) z
        union all
        select z from jsonb_array_elements(case when jsonb_typeof(nb -> 'ablehnungen') = 'array' then nb -> 'ablehnungen' else '[]'::jsonb end) e,
                      jsonb_array_elements(case when jsonb_typeof(e -> 'teile') = 'array' then e -> 'teile' else '[]'::jsonb end) z
      ) q where jsonb_typeof(z) = 'object' and z ? 'id';
      select count(*) into v_weg from jsonb_object_keys(v_otidx) k where not v_ntidx ? k;
      if exists (select 1 from jsonb_object_keys(v_otidx) k where not v_ntidx ? k and not v_archiv ? k) then
        raise exception using errcode = 'check_violation', message = 'Teilbelege eines Tankbelegs werden nie entfernt', detail = coalesce(nb ->> 'id', '?');
      end if;
      select count(*) into v_neu from jsonb_object_keys(v_ntidx) k where not v_otidx ? k;
      -- ③ clé AUS : aucun Teil neuf (sauf la pièce unique qui remplace des Teile archivés)
      if v_neu > 0 and not v_an and not (v_neu = 1 and jsonb_array_length(nt) = 1 and v_weg > 0 and v_weg = (select count(*) from jsonb_object_keys(v_otidx))) then
        raise exception using errcode = '55000', message = 'Mehrere Tankbelege je Anfrage sind nicht eingeschaltet', detail = coalesce(nb ->> 'id', '?');
      end if;
      -- ④ le Mitarbeiter ajoute, il ne décide pas
      if v_ma then
        if coalesce(nb ->> 'status', '') <> 'eingereicht' then
          raise exception using errcode = '42501', message = 'Keine Berechtigung — Teilbelege nur zu einem eingereichten Tankbeleg', detail = coalesce(nb ->> 'id', '?');
        end if;
        if v_weg > 0 or exists (select 1 from jsonb_each(v_otidx) o where (v_ntidx -> o.key) is distinct from o.value) then
          raise exception using errcode = '42501', message = 'Keine Berechtigung — einen eingereichten Teilbeleg ändert nur die Kraftstoff-Verwaltung', detail = coalesce(nb ->> 'id', '?');
        end if;
        if exists (select 1 from jsonb_each(v_ntidx) n where not v_otidx ? n.key
                     and (jsonb_typeof(n.value) is distinct from 'object' or coalesce(n.value ->> 'status', '') <> 'eingereicht'
                          or coalesce(n.value ->> 'betragGeprueft', '') <> '' or coalesce(n.value ->> 'geprueftAm', '') <> ''
                          or coalesce(n.value ->> 'geprueftVon', '') <> '' or (n.value ? 'ablehnung' and jsonb_typeof(n.value -> 'ablehnung') <> 'null'))) then
          raise exception using errcode = '42501', message = 'Keine Berechtigung — die Prüfung eines Teilbelegs setzt nur die Kraftstoff-Verwaltung', detail = coalesce(nb ->> 'id', '?');
        end if;
      end if;
    end if;

    -- ④ suite : le statut d'un Beleg à Teile ne bouge pas par le Mitarbeiter
    if v_ma and ob is not null and (nb -> 'status') is distinct from (ob -> 'status') then
      raise exception using errcode = '42501', message = 'Keine Berechtigung — den Status eines Tankbelegs mit Teilbelegen setzt nur die Kraftstoff-Verwaltung', detail = coalesce(nb ->> 'id', '?');
    end if;

    -- ① l'invariant d'argent
    if jsonb_array_length(nt) > 0
       and (nt is distinct from ot or ob is null
            or (nb -> 'belegBetrag') is distinct from (ob -> 'belegBetrag')
            or (nb -> 'status') is distinct from (ob -> 'status')) then
      select coalesce(sum(case when x ->> 'status' = 'geprueft' then coalesce(public.tankbeleg_doppel_zahl(x -> 'betragGeprueft'), 0)
                               when x ->> 'status' = 'abgelehnt' then 0
                               else coalesce(public.tankbeleg_doppel_zahl(x -> 'betrag'), 0) end), 0),
             coalesce(bool_or(coalesce(x ->> 'status', 'eingereicht') = 'eingereicht'), false)
        into v_summe, v_wartet
        from jsonb_array_elements(nt) x where jsonb_typeof(x) = 'object';
      v_bb := coalesce(public.tankbeleg_doppel_zahl(nb -> 'belegBetrag'), 0);
      if abs(v_bb - round(v_summe, 2)) > 0.005 or (coalesce(nb ->> 'status', '') = 'geprueft' and v_wartet) then
        raise exception using errcode = 'check_violation',
          message = 'Tankbeleg mit Teilbelegen: der Betrag ist die Summe der Teilbelege (abgelehnte zählen nicht) — geprüft erst, wenn keiner mehr wartet',
          detail = coalesce(nb ->> 'id', '?');
      end if;
    end if;
  end loop;
  return new;
end
$$;
revoke all on function public.kraftstoff_beleg_teile_pruefen() from public, anon, authenticated;

-- la sonde de dokumente_wache_probe suit les déclencheurs BEFORE d'app_state (comme 20261201005000)
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
