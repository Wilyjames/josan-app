-- =============================================================================
-- 20261217201100 · C8 pose 1217-d (REPRISE, 17.12.2026) — jumeau_nr_filter_setzen (20261217200700) suit le corps que C14 a
-- RENOMMÉ. 20261217410100 (C14 ②, sicherheit:krank_datum_1217) renomme le corps en vigueur de zwilling_ablauf_kontrolle() en
-- zwilling_ablauf_kontrolle_c14roh() et pose sous l'ancien nom un filtre de sortie (sans littéral « [1-8] »). Sans ce correctif,
-- setzen(true) ne trouverait plus le littéral de ce corps (le pas 9–40 y resterait filtré) et, si setzen(true) a été appelé
-- AVANT 410100, setzen(false) ne le rendrait plus : la liste reçoit le nom neuf. Une fonction absente est sautée (comme hier) :
-- avant 410100, rien ne change ; après, le littéral est trouvé sous son nouveau nom.
-- La fonction seule est réécrite (corps de 200700 + un nom) ; aucun corps des 34 n'est touché ici ; aucune donnée.
-- Inverse : supabase/rollback/20261217201100_jumeau_nr_filter_c14_inverse.sql (le corps de 200700 ; à jouer après setzen(false)).
-- =============================================================================

create or replace function public.jumeau_nr_filter_setzen(p_an boolean)
returns jsonb language plpgsql volatile security definer set search_path = public, pg_temp as $f$
declare
  c_alt constant text := '[1-8]';
  c_neu constant text := '([1-9]|[1-3][0-9]|40)';
  c_namen constant text[] := array['autopilot_mz_ergaenzen', 'frist_eine_1216_ins_modell', 'n3_engpass_traeger', 'netz_cockpit_teil',
    'netz_dossier_stand', 'netz_eskalation_ketten', 'netz_eskalation_lesen', 'netz_eskalation_schutz', 'netz_frist_mindest_aufgabe_roh',
    'netz_geld_stufe1_verlauf', 'netz_leitstand', 'netz_motor_dossiers', 'netz_motor_einstellungen_setzen', 'netz_motor_fakt_da',
    'netz_motor_schutz_element', 'netz_paie_schritt_klassen', 'netz_schritt_ende_ketten', 'netz_schritt_steuerung_kern',
    'netz_schritt_steuerung_lage', 'netz_stufe3_grund', 'netz_stufe3_vorschlag_plan', 'netz_verantwortung_erlaubt',
    'netz_zwilling_verlauf_roh', 'tagesbericht_mein_zwilling_lesen', 'tagesbericht_mein_zwilling_profil_schritte', 'tagesbericht_netz_lage',
    'zwilling_ablauf_kontrolle', 'zwilling_ablauf_kontrolle_c14roh', 'zwilling_frist_setzen', 'zwilling_frist_wert', 'zwilling_hp_schritt_empfaenger',
    'zwilling_mein_zwilling_profil_lesen', 'zwilling_netz_spiegeln', 'zwilling_schritt_aufgaben', 'zwilling_szenario_rechnen'];
  v_von text := case when p_an then c_alt else c_neu end;
  v_nach text := case when p_an then c_neu else c_alt end;
  v_name text;
  v_oids oid[];
  d text;
  neu text;
  n int;
  v_out jsonb := '{}'::jsonb;
  r record;
begin
  if p_an is null then raise exception 'jumeau_nr_filter_setzen : an oder aus?' using errcode = '22023'; end if;
  if p_an and not public.jumeau_ablaeufe_an() then
    raise exception 'jumeau_nr_filter_setzen : Schlüssel concept:jumeau_ablaeufe_1216 ist aus' using errcode = '55000';
  end if;
  foreach v_name in array c_namen loop
    v_oids := array(select p.oid from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = v_name);
    if cardinality(v_oids) = 0 then continue; end if;   -- absente (monde de banc partiel)
    if cardinality(v_oids) > 1 then
      raise exception 'jumeau_nr_filter_setzen : % — % définitions', v_name, cardinality(v_oids) using errcode = 'P0001';
    end if;
    d := pg_get_functiondef(v_oids[1]);
    neu := d;
    n := 0;
    loop   -- un littéral à la fois (un littéral peut en porter plusieurs)
      exit when position(v_von in neu) = 0;
      d := regexp_replace(neu, '(''[^'']*)' || regexp_replace(v_von, '([\[\]\(\)\|])', '\\\1', 'g') || '([^'']*'')', '\1' || v_nach || '\2');
      exit when d = neu;
      neu := d;
      n := n + 1;
    end loop;
    if n > 0 then execute neu; end if;
    v_out := v_out || jsonb_build_object(v_name, n);
  end loop;
  if to_regclass('public.netz_schritt_steuerung_versionen') is not null then
    for r in select c.conname, pg_get_constraintdef(c.oid) as def from pg_constraint c
              where c.conrelid = 'public.netz_schritt_steuerung_versionen'::regclass and c.contype = 'c'
                and position(v_von in pg_get_constraintdef(c.oid)) > 0 loop
      execute format('alter table public.netz_schritt_steuerung_versionen drop constraint %I', r.conname);
      execute format('alter table public.netz_schritt_steuerung_versionen add constraint %I %s', r.conname, replace(r.def, v_von, v_nach));
      v_out := v_out || jsonb_build_object('constraint:' || r.conname, 1);
    end loop;
  end if;
  return jsonb_build_object('an', p_an, 'ersetzt', v_out);
end $f$;
comment on function public.jumeau_nr_filter_setzen(boolean) is
  'C8 17.12 (ADAPT-JUMEAU-2 ; pose 1217-d : + zwilling_ablauf_kontrolle_c14roh) : les 34 filtres « [1-8] » passent à 1–40 (true, clé concept:jumeau_ablaeufe_1216 AN) ou reviennent à hier (false). service_role.';
revoke all on function public.jumeau_nr_filter_setzen(boolean) from public, anon, authenticated;
grant execute on function public.jumeau_nr_filter_setzen(boolean) to service_role;
