-- =============================================================================
-- HOTFIX 03.11.2026 (Server-Audit, nur lesend) — KRAFTSTOFF : ZWEI SCHLÜSSEL
-- OHNE ZEILE IN DEN MATRIZEN.
-- =============================================================================
-- BEFUND (Prod, nur lesend, 03.11.2026) :
--  ① state:tankbelegzuordnung (Tankbeleg → Baustellenkasten, mit Namen und
--    Notiz) und state:fuelwk (Kraftstoff-Zahlen je Woche : km, l, €) haben
--    KEINE Zeile in app_state_lesematrix. app_state_lesbar endet auf
--    « else true » : ein Mitarbeiter OHNE jedes Recht liest beide ganz, per
--    REST und über den Spiegel kraftstoff_kv_eintraege (Policy
--    app_state_lesbar(quelle)).
--  ② state:fuelwk hat KEINE Zeile in app_state_schreibmatrix : die Matrix
--    schweigt, jede Dispo-Rolle, die liest (Statistiker eingeschlossen),
--    schreibt die Wochenzahlen.
--  Gemessen im Client (03.11) : keine MA-Ansicht liest state:fuelwk (nur
--  Cockpit, PlanEdit-Kostenband, Kraftstoff, Finanzen, Statistik, GF-Cockpit ;
--  der Boot liest die Welle BOOT_ZUSTAND für alle — eine verborgene Zeile gibt
--  dort den Leerwert {}, wie state:finanzen). Der MA SCHREIBT
--  state:tankbelegzuordnung aber beim Beleg-Einreichen
--  (kraftstoff/repository.js belegEinreichen → zuordnungAendern : liest die
--  Karte, setzt seinen Beleg, schreibt zurück ; trg_15 « karte, tankbeleg »).
--  Er braucht also SEINE Part, wie bei state:fuelreq.
--
-- WAS (rejouierbar : on conflict do update, create or replace) :
--  · app_state_lesematrix, scharf :
--      state:tankbelegzuordnung  ln.select|kraftstoff.select|kraftstoff.daten_lesen
--    (kraftstoff.daten_lesen = jedes Dispo-Profil, nie der MA, wie state:fuelreq in
--    040300 : die Karte SCHREIBEN auch Rollen ohne ln.select/kraftstoff.select —
--    Einsatzleiter (Baustellen-Kaskade, schreiben.plan/dateien ; app_state_probe ist
--    SECURITY INVOKER und sähe die Zeile nicht → Kaskade gestoppt, Bank
--    r32-schreibprobe), Fuhrpark, Verwaltung (Baustellen-Postfach, schreiben.dateien).
--    Eine Lese-Lücke dort ließe ihre Schreibungen kollidieren.)
--      state:fuelwk              kraftstoff.select|kosten.select|schreiben.kraftstoff
--    (WER SCHREIBT, LIEST — Entscheid Koordinator 03.11 : in Prod hat der
--    Einsatzleiter schreiben.kraftstoff (+ sonder.plan_lohnschaetzung), aber weder
--    kraftstoff.select noch kosten.select. Ohne das dritte Glied schriebe er die
--    Wochenzahlen blind (KraftstoffView.calc / FinanzenView.computeFuel lesen
--    fuelwk und mischen) und verlöre den Betrag « · Kraftstoff » im Kostenband von
--    PlanEdit und den Cockpit-Trend. Der MA hat nie schreiben.kraftstoff. Ein
--    schreiben.*-Recht ist kein Sonderrecht : die Kennzeichnung C15 E21 misst nur
--    sonder.*, sie ändert sich nicht. Wer keines der drei hat (Statistiker ohne
--    kosten.select, Fuhrpark), liest nicht.)
--  · app_state_schreibmatrix : (state:fuelwk, kraftstoff) — schreiben.kraftstoff.
--    Der Client hat dieselbe Tür (KraftstoffView.calc, FinanzenView.computeFuel :
--    darfSchreiben("kraftstoff", …)).
--  · app_state_eigen_spec state:tankbelegzuordnung, nur die Part des MA
--    (die Dispo liest die Zeile, sie hat keine Part) :
--      MA     : « ma » → Projektor « tankbeleg » : nur die Einträge SEINER Belege
--               (fuelreq belege.transaktionId → transaktionen.anfrageId →
--               anfragen.maId), dieselbe Regel wie trg_15
--               (app_state_ma_tankbeleg_eigen) ; das Schreiben fließt über
--               app_state_ma_einblenden in den vollen Wert, trg_15 urteilt danach.
--    Client : kvEigen.js EIGEN_SCHLUESSEL + "state:tankbelegzuordnung".
--  · app_state_ma_projektion (Fassung 20261029180700) : + Art « tankbeleg ».
--  Der Spiegel kraftstoff_kv_eintraege folgt (app_state_lesbar(quelle)) : der MA
--  sieht dort keine Zeile von state:tankbelegzuordnung mehr.
--
-- NICHT GEÄNDERT : role_permissions (kein Recht neu oder entzogen, auch nicht
--  teamleiter/einsatzleiter), state:fuelreq, die Schreibmatrix von
--  state:tankbelegzuordnung, trg_15, die Spiegel-Funktionen, app_config.
--
-- ROLLBACK :
--   delete from public.app_state_lesematrix where grundschluessel in ('state:tankbelegzuordnung', 'state:fuelwk');
--   delete from public.app_state_schreibmatrix where grundschluessel = 'state:fuelwk' and bereich = 'kraftstoff';
--   delete from public.app_state_eigen_spec where grundschluessel = 'state:tankbelegzuordnung';
--   (app_state_ma_projektion / app_state_ma_tankbeleg_sicht bleiben harmlos : ohne Spec ruft sie niemand)
-- Bank : src/__tests__/hotfix-0311/kraftstoff-lesematrix-luecken-pglite.test.js
-- =============================================================================

-- ① DIE MA-SICHT : die Einträge der eigenen Belege ---------------------------
create or replace function public.app_state_ma_tankbeleg_sicht(p_praefix text, p_wert jsonb, p_id text)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_f    jsonb;
  v_anf  text[];
  v_tx   text[];
  v_bel  text[];
begin
  if jsonb_typeof(p_wert) is distinct from 'object' or p_id is null or btrim(p_id) = '' then
    return '{}'::jsonb;
  end if;
  select public.app_state_ma_json(s.value) into v_f
    from public.app_state s where s.key = coalesce(p_praefix, '') || 'state:fuelreq';
  v_anf := array(select a ->> 'id'
                   from jsonb_array_elements(case when jsonb_typeof(v_f -> 'anfragen') = 'array' then v_f -> 'anfragen' else '[]'::jsonb end) a
                  where jsonb_typeof(a) = 'object' and btrim(coalesce(a ->> 'maId', '')) = btrim(p_id)
                    and coalesce(a ->> 'id', '') <> '');
  v_tx := array(select t ->> 'id'
                  from jsonb_array_elements(case when jsonb_typeof(v_f -> 'transaktionen') = 'array' then v_f -> 'transaktionen' else '[]'::jsonb end) t
                 where jsonb_typeof(t) = 'object' and (t ->> 'anfrageId') = any (v_anf) and coalesce(t ->> 'id', '') <> '');
  v_bel := array(select b ->> 'id'
                   from jsonb_array_elements(case when jsonb_typeof(v_f -> 'belege') = 'array' then v_f -> 'belege' else '[]'::jsonb end) b
                  where jsonb_typeof(b) = 'object' and (b ->> 'transaktionId') = any (v_tx) and coalesce(b ->> 'id', '') <> '');
  return coalesce((select jsonb_object_agg(z.key, z.value) from jsonb_each(p_wert) z where z.key = any (v_bel)), '{}'::jsonb);
end;
$$;
revoke all on function public.app_state_ma_tankbeleg_sicht(text, jsonb, text) from public, anon, authenticated;

-- ② DER VERTEILER : die Fassung von 20261029180700, um « tankbeleg » erweitert --
create or replace function public.app_state_ma_projektion(p_art text, p_key text, p_wert jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_akte record;
  v_pf   text := case when p_key like 'demo:%' then 'demo:' else '' end;
begin
  select a.ma_id, a.ma_name into v_akte from public.app_state_ma_akte() a;
  return case p_art
    when 'plan_woche'  then public.app_state_ma_plan_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'msgs'        then case when jsonb_typeof(p_wert) = 'array'
                                 then coalesce((select jsonb_agg(m.e order by m.n) from jsonb_array_elements(p_wert) with ordinality m(e, n)
                                                 where public.app_state_ma_ich(m.e, array['maId'], null, v_akte.ma_id, v_akte.ma_name)), '[]'::jsonb)
                                 else p_wert end
    when 'anwesen'     then public.app_state_ma_schicht_karte(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name, array['st', 'grund'])
    when 'psaq'        then public.app_state_ma_schicht_karte(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name, null)
    when 'ln'          then public.app_state_ma_ln_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'antraege'    then public.app_state_ma_antraege_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'stammdaten'  then public.app_state_ma_stammdaten_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'material'    then public.app_state_ma_material_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'fahrgem'     then public.app_state_ma_fahrgem_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'fahrt'       then public.app_state_ma_fahrt_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'fg_vorschlaege' then case when jsonb_typeof(p_wert) = 'object'
                                    then jsonb_build_object('vorschlaege', '[]'::jsonb) else p_wert end
    when 'fg_probleme' then public.app_state_ma_fg_probleme_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    -- 03.11.2026 (20261103160000) : die Tankbeleg-Zuordnungen der eigenen Belege.
    when 'tankbeleg'   then public.app_state_ma_tankbeleg_sicht(v_pf, p_wert, v_akte.ma_id)
    else null end;
end;
$$;
revoke all on function public.app_state_ma_projektion(text, text, jsonb) from public, anon, authenticated;

-- ③ DIE PART (Dispo : ganz mit kraftstoff.daten_lesen ; MA : seine Belege) ----
insert into public.app_state_eigen_spec (grundschluessel, spec, notiz) values
  ('state:tankbelegzuordnung', '{"ma": {"projektor": "tankbeleg"}}',
   'HOTFIX 03.11.2026 (20261103160000) : die Dispo liest die Zeile (Lesematrix) ; der MA die Eintraege seiner Belege, Schreiben ueber app_state_eigen_schreiben (trg_15 urteilt).')
on conflict (grundschluessel) do update set spec = excluded.spec, notiz = excluded.notiz;

-- ④ DIE LESEMATRIX (scharf) ---------------------------------------------------
insert into public.app_state_lesematrix (grundschluessel, permission, scharf, notiz) values
  ('state:tankbelegzuordnung', 'ln.select|kraftstoff.select|kraftstoff.daten_lesen', true,
   'HOTFIX 03.11.2026 (20261103160000) : Tankbeleg -> Baustellenkasten. LN, Kraftstoff und jedes Dispo-Profil (Kaskade, Baustellen-Postfach schreiben die Karte) ; der MA nur seine Belege (app_state_eigen_lesen).'),
  ('state:fuelwk', 'kraftstoff.select|kosten.select|schreiben.kraftstoff', true,
   'HOTFIX 03.11.2026 (20261103160000) : Kraftstoff-Zahlen je Woche. Kraftstoff, Kosten (Statistik, Finanzen, GF, Teamleitung) und wer sie schreibt (schreiben.kraftstoff : kein blindes Schreiben). Keine MA-Ansicht liest sie.')
on conflict (grundschluessel) do update
  set permission = excluded.permission, scharf = excluded.scharf, notiz = excluded.notiz;

-- ⑤ DIE SCHREIBMATRIX ---------------------------------------------------------
insert into public.app_state_schreibmatrix (grundschluessel, bereich) values
  ('state:fuelwk', 'kraftstoff')
on conflict (grundschluessel, bereich) do nothing;
