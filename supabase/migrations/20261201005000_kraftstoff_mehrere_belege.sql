-- =============================================================================
-- 20261201005000_kraftstoff_mehrere_belege.sql — M9, 01.12.2026 (HOTFIX « kraftstoff-mehrere-belege »)
-- PLUSIEURS TANKBELEGE (« Teilbelege ») SUR UNE MÊME Tankanfrage freigegeben : une transaction, UN Beleg, qui
-- porte `teile[]` — chaque ticket part séparément en Prüfung ; le dépassement ne bloque jamais (drapeau
-- `ueberzogen`). Client : src/modules/kraftstoff/mehrereBelege.js ; portes : repository.js (fin de fichier).
--
-- UNE CLÉ read_from NEUVE, AUS (absente) : kraftstoff:mehrere_belege_1201. Garde canonique :
--   coalesce((select value->>'kraftstoff:mehrere_belege_1201' from public.app_config where key='read_from'),'') = 'an'
--
-- CE QUE POSE CE FICHIER (objets NEUFS ; aucune fonction existante redéfinie, aucune table, aucune colonne) :
--   ① public.kraftstoff_mehrere_belege_an() — la clé (service_role seul) ;
--   ② public.kraftstoff_beleg_teile_pruefen() + trigger trg_13_fuelreq_beleg_teile (BEFORE INSERT/UPDATE de
--      state:fuelreq et demo:state:fuelreq) :
--      (a) AUS : toute écriture qui CHANGE `teile` d'un Beleg est refusée (55000) — l'app d'aujourd'hui ; un Beleg
--          à Teile déjà posé reste lisible et se clôt (la clôture ne touche pas `teile`) ;
--      (b) un Teil ne disparaît jamais (ids d'avant, dans l'ordre, en tête de la liste neuve) — check_violation ;
--      (c) SESSION MITARBEITER (app_state_ma_sitzung) : il n'ajoute que des Teile « eingereicht » sans aucun champ
--          de Prüfung (betragGeprueft, geprueftAm, geprueftVon, ablehnung), ne touche aucun Teil d'avant, sur un Beleg
--          « eingereicht » ; sur un Beleg à Teile il ne change ni belegBetrag ni verbuchtDifferenz ni status (le Beleg
--          naît à 0 / 0) — 42501, comme la garde W-04 ;
--      (d) INVARIANT D'ARGENT (toute session, dès qu'un Beleg porte des Teile et que teile / belegBetrag / status
--          bougent) : belegBetrag = Σ betragGeprueft des Teile « geprueft » ; « geprueft » seulement sans Teil
--          « eingereicht ». Une Prüfung directe ou une Teilannahme sur un Beleg à Teile qui violerait cela est
--          refusée (check_violation) — jamais deux écritures d'argent.
--   ③ app_state_eigen_spec['state:fuelreq'].einsatzleitung_ohne (règle 1, 20261111422100) : les montants des Teile
--      (betrag, betragGeprueft, ocrBetrag, ocrTickets[*].betrag) masqués à l'Einsatzleitung comme belegBetrag
--      (inertes sans Teile ; garde @>, rejouable).
-- AUCUNE donnée touchée. PAIE : aucune table ni fonction Lohn, Urlaub, Abwesenheit, Zeitbefund, Stundenzettel ;
-- la règle de dette (tankbeleg_differenz) et les gardes W-04 / L-D3 / trg_13 ne changent pas.
-- Banc : src/modules/kraftstoff/__tests__/mehrere-belege-pglite.test.js
-- Inverse : supabase/rollback/20261201005000_kraftstoff_mehrere_belege_inverse.sql (55000 tant que la clé est "an").
-- Fiche : docs/schalter/kraftstoff-mehrere-belege-1201.md
-- Rejouable.
-- =============================================================================

-- ① ---------------------------------------------------------------------------------
create or replace function public.kraftstoff_mehrere_belege_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select value->>'kraftstoff:mehrere_belege_1201' from public.app_config where key='read_from'),'') = 'an';
$$;
revoke all on function public.kraftstoff_mehrere_belege_an() from public, anon, authenticated;
grant execute on function public.kraftstoff_mehrere_belege_an() to service_role;

-- ② ---------------------------------------------------------------------------------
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

drop trigger if exists trg_13_fuelreq_beleg_teile on public.app_state;
create trigger trg_13_fuelreq_beleg_teile
  before insert or update on public.app_state
  for each row when (new.key in ('state:fuelreq', 'demo:state:fuelreq'))
  execute function public.kraftstoff_beleg_teile_pruefen();

-- la sonde de dokumente_wache_probe suit les déclencheurs BEFORE d'app_state (comme 20261128180000)
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;

-- ③ ---------------------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from public.app_state_eigen_spec
                  where grundschluessel = 'state:fuelreq'
                    and jsonb_typeof(spec #> '{einsatzleitung_ohne,0,pfade}') = 'array') then
    raise notice '20261201005000 : la règle 1 de einsatzleitung_ohne (20261111422100) est absente — rien à étendre';
  end if;
end $$;

update public.app_state_eigen_spec s
   set spec = jsonb_set(s.spec, '{einsatzleitung_ohne,0,pfade}', (s.spec #> '{einsatzleitung_ohne,0,pfade}') || (
         select jsonb_agg(p order by o) from (values
           ('["belege","*","teile","*","betrag"]'::jsonb, 1),
           ('["belege","*","teile","*","betragGeprueft"]'::jsonb, 2),
           ('["belege","*","teile","*","ocrBetrag"]'::jsonb, 3),
           ('["belege","*","teile","*","ocrTickets","*","betrag"]'::jsonb, 4)) v(p, o))),
       notiz = coalesce(s.notiz || ' · ', '')
               || '01.12.2026 (20261201005000) : einsatzleitung_ohne couvre belege[*].teile[*] (betrag, betragGeprueft, ocrBetrag, ocrTickets[*].betrag).'
 where s.grundschluessel = 'state:fuelreq'
   and jsonb_typeof(s.spec #> '{einsatzleitung_ohne,0,pfade}') = 'array'
   and not (s.spec #> '{einsatzleitung_ohne,0,pfade}') @> '[["belege","*","teile","*","betrag"]]'::jsonb;
