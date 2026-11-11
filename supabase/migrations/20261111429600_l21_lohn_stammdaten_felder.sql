-- =============================================================================
-- M2 · ZÉRO L21 (AUDIT-1111 Lohn, BLOQUANTE) · 11.11.2026 — LA LOHNBUCHHALTUNG
-- ÉCRIT SES RÉGLAGES DE PAIE DANS app:stammdaten.
-- =============================================================================
-- FAUTE (banc src/modules/lohn/__tests__/audit-1111/l21-lohn-stammdaten-still.test.js,
-- monde SANS cette migration) : le Lohn pose azkModus / azkAuszahlung /
-- urlaubsentgelt / upRegelAb / vmaAussendienstEur / aussendienst à la RACINE
-- d'app:stammdaten (AzkModusJeMa.jsx:25, azkAuszahlungRegel.js:203,
-- LohnBereich.jsx:2056 et 2602, VmaAussendienstFeld, AussendienstKnopf).
-- Ces clés n'ont AUCUNE règle dans la forme (20261028020400:91-125) : elles
-- tombent dans « rest » = groupe stamm (bereiche plan, verwaltung,
-- stammdaten_import ; rechte aucun). Le Lohn ne tient que le groupe lohn :
-- ajouter la clé → projection = ancien → still_ergaenzt (20261028020000:489) →
-- « ok », version +1, RIEN d'écrit ; la modifier → 42501.
--
-- LE GESTE (ADDITIF, sans interrupteur — décision M2 « express ») : chacune de
-- ces clés reçoit la règle {"g": [<groupe d'aujourd'hui>, "lohn"]}. Le moteur
-- (app_state_feld_gehalten, 20261028020000:111) tient une liste de groupes pour
-- « l'un d'eux » : qui écrivait par stamm écrit toujours (y compris l'effet de
-- l'interrupteur stammdaten.schreiben_ohne_plan, qui agit sur le groupe stamm),
-- et le groupe lohn (lohn.write, oeffnet) s'y ajoute. AUCUN droit retiré à
-- personne. Pas de nouveau groupe, pas de nouveau droit.
-- lohngruppeAbrechnung (décision F, pas encore écrite par le client) : rangée de
-- même à la racine, d'avance.
--
-- Une clé qui aurait déjà une règle non simple (sous-forme) est laissée et
-- signalée (notice) ; une clé qui contient déjà « lohn » n'est pas touchée.
-- KEINE Funktion, KEINE Tabelle : le manifeste du schéma ne bouge pas.
-- REJOUABLE : oui (idempotent). Sans le moteur (bancs anciens) : se tait.
-- ROLLBACK (aujourd'hui aucune de ces clés n'avait de règle) :
--   update public.app_state_feldprojektion
--      set form = form #- '{teile,azkModus}' #- '{teile,azkAuszahlung}' #- '{teile,urlaubsentgelt}'
--                      #- '{teile,upRegelAb}' #- '{teile,vmaAussendienstEur}' #- '{teile,aussendienst}'
--                      #- '{teile,lohngruppeAbrechnung}'
--    where grundschluessel = 'app:stammdaten';
-- =============================================================================

do $l21$
declare
  v_form jsonb;
  v_f    text;
  v_r    jsonb;
  v_g    jsonb;
  v_gs   jsonb;
begin
  if to_regclass('public.app_state_feldprojektion') is null or to_regclass('public.app_state_feldgruppe') is null then
    raise notice 'l21 : projection des champs absente, rien n est pose';
    return;
  end if;
  select f.form into v_form from public.app_state_feldprojektion f where f.grundschluessel = 'app:stammdaten';
  if v_form is null or jsonb_typeof(v_form -> 'teile') <> 'object' then
    raise notice 'l21 : app:stammdaten sans forme objet, rien n est pose';
    return;
  end if;

  foreach v_f in array array['azkModus', 'azkAuszahlung', 'urlaubsentgelt', 'upRegelAb',
                             'vmaAussendienstEur', 'aussendienst', 'lohngruppeAbrechnung']
  loop
    v_r := v_form -> 'teile' -> v_f;
    if v_r is not null and (jsonb_typeof(v_r) <> 'object' or (v_r - 'g') <> '{}'::jsonb or v_r -> 'g' is null) then
      raise notice 'l21 : % a une regle non simple (%), laissee', v_f, v_r;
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
$l21$;
