-- =============================================================================
-- EXT-06 · 28.10.2026 — app:stammdaten : LA DATEV-PERSONALNUMMER EST UNE DONNÉE
-- DE PAIE (feldgruppe « lohn », lohn.write), comme steuerklasse et vertrag.
-- =============================================================================
-- Koordinator (PR #20, 28.10 09:42Z), Befund EXT-15 : `mitarbeiter[].datevPersonalnr`
-- (EXT-06b, f61e9227 — le seul numéro que lisent les trois portes DATEV du Lohn)
-- tombait dans le `rest` de l'élément Mitarbeiter, donc dans la feldgruppe
-- « mitarbeiter » (plan/verwaltung ∪ mitarbeiter.write). La Lohnbuchhaltung se
-- voyait offrir la colonne « DATEV-PNr. » des Stundenlöhne, le serveur la
-- refusait (42501) ; à l'inverse la Verwaltung et le Teamleiter pouvaient la
-- changer. ENTSCHEID : groupe « lohn ».
--
-- Même mécanique que la ligne `steuerklasse` de 20261028020400 : la part
-- `element.teile.datevPersonalnr` et la clé de `neu_streng` (une fiche NEUVE
-- qui porte déjà un numéro le doit aussi au groupe lohn). Le groupe « lohn »
-- `oeffnet` la clé : la Lohnbuchhaltung, qui n'a pas app:stammdaten dans la
-- matrice, l'écrit — bornée à sa part. Rien d'autre ne bouge.
--
-- Rejouable. ROLLBACK :
--   update public.app_state_feldprojektion
--      set form = form #- '{teile,mitarbeiter,element,teile,datevPersonalnr}'
--                      #- '{teile,mitarbeiter,neu_streng,datevPersonalnr}'
--    where grundschluessel = 'app:stammdaten';
-- =============================================================================

do $ext06$
begin
  if to_regclass('public.app_state_feldprojektion') is null then
    raise notice 'ext06 app:stammdaten : moteur de la Feldprojektion absent (20261028020000), rien n est pose';
    return;
  end if;

  update public.app_state_feldprojektion
     set form = jsonb_set(form, '{teile,mitarbeiter,element,teile,datevPersonalnr}', '{"g":"lohn"}'::jsonb, true)
   where grundschluessel = 'app:stammdaten'
     and jsonb_typeof(form #> '{teile,mitarbeiter,element,teile}') = 'object'
     and (form #> '{teile,mitarbeiter,element,teile,datevPersonalnr}') is distinct from '{"g":"lohn"}'::jsonb;

  update public.app_state_feldprojektion
     set form = jsonb_set(form, '{teile,mitarbeiter,neu_streng,datevPersonalnr}', '"lohn"'::jsonb, true)
   where grundschluessel = 'app:stammdaten'
     and jsonb_typeof(form #> '{teile,mitarbeiter,neu_streng}') = 'object'
     and (form #> '{teile,mitarbeiter,neu_streng,datevPersonalnr}') is distinct from '"lohn"'::jsonb;
end
$ext06$;
