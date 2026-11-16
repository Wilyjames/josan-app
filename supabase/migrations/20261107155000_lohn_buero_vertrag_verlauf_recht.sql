-- =============================================================================
-- 06.11.2026 · LAUF 4, lot lohn-buero (B.lohn) — AUDIT L-B4 / L-M9 (AS-1, AS-1b)
-- LA VERTRAGSART DATÉE S'ÉCRIT AVEC LE MÊME DROIT QUE LA VERTRAGSART.
-- =============================================================================
-- Le client écrit désormais, au changement de contrat, `mitarbeiter[].vertragVerlauf`
-- ([{bis, vertrag}], lib/vertrag.js#vertragWechsel) à côté de `mitarbeiter[].vertrag`.
-- Sans cette migration, la projection par champ (20261028020400, 20261030150000) range ce
-- champ dans le « rest » de la fiche (groupe mitarbeiter) : le profil lohn, qui écrit
-- `vertrag` (E1 : lohn.write), verrait son Verlauf écarté — le contrat changerait sans date,
-- exactement le défaut AS-1.
-- CE QUE FAIT LA MIGRATION : partout où la forme de app:stammdaten donne une règle à
-- `vertrag` (élément, branches falls/dann/andernfalls, neu_streng), elle donne LA MÊME règle
-- à `vertragVerlauf`. Rien d'autre. Idempotente. Aucune donnée touchée. Vue MA inchangée
-- (liste blanche id/name/tel/funktionen pour les autres : le Verlauf ne sort pas).
--
-- ROLLBACK :
--   update public.app_state_feldprojektion set form = form
--     #- '{teile,mitarbeiter,element,teile,vertragVerlauf}'
--     #- '{teile,mitarbeiter,element,dann,teile,vertragVerlauf}'
--     #- '{teile,mitarbeiter,element,andernfalls,teile,vertragVerlauf}'
--     #- '{teile,mitarbeiter,neu_streng,vertragVerlauf}'
--    where grundschluessel = 'app:stammdaten';
-- =============================================================================
do $lohnbuero$
declare
  v_form jsonb;
  v_pfad text[];
  v_text text;
begin
  if to_regclass('public.app_state_feldprojektion') is null then
    raise notice 'lohn-buero : projection des champs absente, rien n est pose';
    return;
  end if;
  select f.form into v_form from public.app_state_feldprojektion f where f.grundschluessel = 'app:stammdaten';
  if v_form is null then
    raise notice 'lohn-buero : app:stammdaten sans forme, rien n est pose';
    return;
  end if;
  foreach v_text in array array[
    'teile,mitarbeiter,element,teile',
    'teile,mitarbeiter,element,dann,teile',
    'teile,mitarbeiter,element,andernfalls,teile',
    'teile,mitarbeiter,neu_streng']
  loop
    v_pfad := string_to_array(v_text, ',');
    if v_form #> (v_pfad || array['vertrag']) is not null then
      v_form := jsonb_set(v_form, v_pfad || array['vertragVerlauf'], v_form #> (v_pfad || array['vertrag']), true);
    end if;
  end loop;
  update public.app_state_feldprojektion set form = v_form where grundschluessel = 'app:stammdaten';
end
$lohnbuero$;
