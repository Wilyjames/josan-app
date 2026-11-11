-- ============================================================
--  20261111418410 · BA-05 (M1.ba-05) · BLOQUANT TERRAIN W-03 (M2.audit-flotte)
--  « Second Tankbeleg libéré par le Leitstand » : le Mitarbeiter ne pouvait
--  jamais le déposer.
--
--  La règle d'ÉCRITURE du MA (app_state_ma_schreibregel, 20261027120000) le
--  prévoit déjà : il CONSOMME la libération de SA transaction
--  (doppelFreigaben : verbrauchtVon / verbrauchtAm seulement) et garde la
--  trace de SON refus (doppelVersuche : nouveau seulement). Mais sa VUE
--  (app_state_eigen_spec state:fuelreq, 20261027040100) ne nommait pas ces deux
--  parties : il ne les lisait pas (doppelTor ne trouvait jamais la libération,
--  refus 23514 à chaque essai) et ce qu'il y écrivait était écarté en silence.
--
--  Changement UNIQUE : deux « teile » de plus dans la vue MA de state:fuelreq,
--  limitées à SES transactions (même verweis que `belege`). La règle
--  d'écriture (trg_15) reste la seule juge de ce qu'il change. Rien n'est
--  retiré à personne, aucune paie : pas d'interrupteur. Idempotent (une partie
--  déjà nommée n'est pas ajoutée deux fois). Aucune donnée réécrite.
--
--  ROLLBACK :
--    update public.app_state_eigen_spec
--       set spec = jsonb_set(spec, '{teile}', (select coalesce(jsonb_agg(t), '[]'::jsonb)
--             from jsonb_array_elements(spec -> 'teile') t
--            where t ->> 'feld' not in ('doppelFreigaben', 'doppelVersuche')))
--     where grundschluessel = 'state:fuelreq';
-- ============================================================
do $ba05$
declare
  v_neu jsonb := '[
    {"feld": "doppelFreigaben", "eigen": {"verweis": [{"feld": "transaktionId", "teil": "transaktionen"}]}, "schreiben": "eigen"},
    {"feld": "doppelVersuche", "eigen": {"verweis": [{"feld": "transaktionId", "teil": "transaktionen"}]}, "schreiben": "anhaengen"}]'::jsonb;
  t jsonb;
begin
  if to_regclass('public.app_state_eigen_spec') is null then return; end if;
  for t in select * from jsonb_array_elements(v_neu) loop
    update public.app_state_eigen_spec
       set spec = jsonb_set(spec, '{teile}', coalesce(spec -> 'teile', '[]'::jsonb) || jsonb_build_array(t)),
           notiz = notiz || ' BA-05 11.11.2026 (418410) : ' || (t ->> 'feld') || ' de SES transactions (W-03).'
     where grundschluessel = 'state:fuelreq'
       and not exists (select 1 from jsonb_array_elements(coalesce(spec -> 'teile', '[]'::jsonb)) x where x ->> 'feld' = t ->> 'feld');
  end loop;
end
$ba05$;
