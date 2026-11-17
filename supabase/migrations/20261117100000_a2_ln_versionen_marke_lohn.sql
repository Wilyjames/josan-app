-- =============================================================================
-- LOHN 1117 · A2 (suite, mesure CTRL bus zjtu) · 17.11.2026 — LA LOHNBUCHHALTUNG
-- ÉCRIT LA MARQUE lnAbgleichRegeln DANS app:stammdaten.
-- =============================================================================
-- FAUTE (banc src/__tests__/lohn-1117/a2-marke-lohn-schreibt-pglite.test.js,
-- monde SANS cette migration) : sous la clé lohn:ln_versionen_marke_1117, supprimer
-- une version LN-ABGLEICH dans l'éditeur des Zuschläge pose `lnAbgleichRegeln` à la
-- RACINE d'app:stammdaten (src/modules/lohn/lnVersionenMarke.js). Cette clé n'a
-- AUCUNE règle dans la forme (20261028020400) : elle tombe dans « rest » = groupe
-- stamm. Une session Lohn seule ne tient que le groupe lohn : ajouter la clé →
-- still_ergaenzt → « ok », version +1, RIEN d'écrit ; la modifier → 42501.
-- La marque n'étant pas écrite, les versions supprimées reviennent : A2 ne tient pas
-- pour le profil qui fait justement ce geste.
--
-- LE GESTE (ADDITIF, même moule que L21, 20261111429600) : la clé reçoit la règle
-- {"g": [<groupe d'aujourd'hui>, "lohn"]}. Qui écrivait par stamm écrit toujours ;
-- le groupe lohn s'y ajoute. AUCUN droit retiré à personne. Pas de nouveau groupe,
-- pas de nouveau droit. AUCUN DELETE, aucune donnée touchée.
--
-- Une règle non simple déjà présente est laissée et signalée (notice) ; une règle
-- qui contient déjà « lohn » n'est pas touchée.
-- KEINE Funktion, KEINE Tabelle : le manifeste du schéma ne bouge pas.
-- REJOUABLE : oui (idempotent). Sans le moteur (bancs anciens) : se tait.
-- ROLLBACK (aujourd'hui cette clé n'a aucune règle) :
--   update public.app_state_feldprojektion
--      set form = form #- '{teile,lnAbgleichRegeln}'
--    where grundschluessel = 'app:stammdaten';
-- =============================================================================

do $a2$
declare
  v_form jsonb;
  v_f    text;
  v_r    jsonb;
  v_g    jsonb;
  v_gs   jsonb;
begin
  if to_regclass('public.app_state_feldprojektion') is null or to_regclass('public.app_state_feldgruppe') is null then
    raise notice 'a2 : projection des champs absente, rien n est pose';
    return;
  end if;
  select f.form into v_form from public.app_state_feldprojektion f where f.grundschluessel = 'app:stammdaten';
  if v_form is null or jsonb_typeof(v_form -> 'teile') <> 'object' then
    raise notice 'a2 : app:stammdaten sans forme objet, rien n est pose';
    return;
  end if;

  foreach v_f in array array['lnAbgleichRegeln']
  loop
    v_r := v_form -> 'teile' -> v_f;
    if v_r is not null and (jsonb_typeof(v_r) <> 'object' or (v_r - 'g') <> '{}'::jsonb or v_r -> 'g' is null) then
      raise notice 'a2 : % a une regle non simple (%), laissee', v_f, v_r;
      continue;
    end if;
    v_g := coalesce(v_r -> 'g', v_form #> '{rest,g}', '"-"'::jsonb);
    v_gs := case when jsonb_typeof(v_g) = 'array' then v_g else jsonb_build_array(v_g) end;
    if v_gs ? 'lohn' then continue; end if;
    v_gs := (select coalesce(jsonb_agg(x), '[]'::jsonb) from jsonb_array_elements(v_gs) x where x <> '"-"'::jsonb)
            || '["lohn"]'::jsonb;
    v_form := jsonb_set(v_form, array['teile', v_f], jsonb_build_object('g', v_gs), true);
  end loop;

  update public.app_state_feldprojektion set form = v_form
   where grundschluessel = 'app:stammdaten' and form is distinct from v_form;
end
$a2$;
