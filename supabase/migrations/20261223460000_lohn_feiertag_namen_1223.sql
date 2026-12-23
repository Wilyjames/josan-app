-- =============================================================================
-- P7-LOHN · 23.12.2026 — LE LOHN PEUT ENREGISTRER LE NOM D'UN FEIERTAG.
-- FAUTE (banc src/modules/lohn/__tests__/p7-feiertag-namen-1223-pglite.test.js) : Lohn › Konditionen › Feiertage écrit la date
-- dans `zuschlaege` et le nom dans `feiertagNamen`, à la racine d'app:stammdaten. 20261111429600 (L21) a rangé sept de ces
-- champs dans la part du Lohn et a oublié celui-ci : nom ignoré sans un mot, ou 42501.
-- LE GESTE (additif, le même que L21) : `feiertagNamen` = groupe d'aujourd'hui + « lohn ». Aucun droit retiré ; aucun nouveau
-- droit : le Lohn tient déjà la liste des dates elle-même (`zuschlaege`). Ni fonction ni table.
-- REJOUABLE : oui. RETOUR : supabase/rollback/20261223460000_lohn_feiertag_namen_1223_inverse.sql
-- =============================================================================
do $p7$
declare
  v_form jsonb;
  v_r    jsonb;
  v_g    jsonb;
  v_gs   jsonb;
begin
  if to_regclass('public.app_state_feldprojektion') is null then raise notice 'p7 : projection absente, rien n est pose'; return; end if;
  select f.form into v_form from public.app_state_feldprojektion f where f.grundschluessel = 'app:stammdaten';
  if v_form is null or jsonb_typeof(v_form -> 'teile') is distinct from 'object' then raise notice 'p7 : sans forme objet, rien n est pose'; return; end if;
  v_r := v_form -> 'teile' -> 'feiertagNamen';
  if v_r is not null and (jsonb_typeof(v_r) <> 'object' or (v_r - 'g') <> '{}'::jsonb or v_r -> 'g' is null) then
    raise notice 'p7 : feiertagNamen a une regle non simple, laissee'; return;
  end if;
  v_g := coalesce(v_r -> 'g', v_form #> '{rest,g}', '"-"'::jsonb);
  v_gs := case when jsonb_typeof(v_g) = 'array' then v_g else jsonb_build_array(v_g) end;
  if v_gs ? 'lohn' then return; end if;
  v_gs := (select coalesce(jsonb_agg(x), '[]'::jsonb) from jsonb_array_elements(v_gs) x where x <> '"-"'::jsonb) || '["lohn"]'::jsonb;
  update public.app_state_feldprojektion set form = jsonb_set(v_form, '{teile,feiertagNamen}', jsonb_build_object('g', v_gs), true)
   where grundschluessel = 'app:stammdaten';
end
$p7$;
