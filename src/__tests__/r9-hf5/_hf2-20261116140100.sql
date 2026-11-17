-- =============================================================================
--  HF2 · state:wa_ohne dans app_state_lese_rest (16.11.2026, décision M4 72y6)
--
--  CONSTAT (HF2.b, banc src/__tests__/hf2/hf2b-wa-ohne-lesbar-ohne-else-pglite.test.js) :
--   - sous mae:client, « Plan senden » écrit state:wa_ohne AVANT state:wa
--     (src/modules/einsatzsteuerung/planSenden.js:885) ; un refus donne le
--     toast « Versand unvollständig … Sendezeit nicht gespeichert » (l.905) ;
--   - en prod, read_from["app_state.lesbar_ohne_else"] = "ein" (AUS-06,
--     20261111429500) : une clé SANS ligne dans app_state_lese_rest est fermée
--     à la Dispo, en lecture ET en écriture (app_state_schreibbar →
--     app_state_dispo_schreib_urteil = droit ET app_state_lesbar) ;
--   - state:wa_ohne est née le 13.11 (20261113432940) : elle a reçu sa ligne
--     dans app_state_schreibmatrix_ergaenzung, PAS dans app_state_lese_rest
--     (liste du 11.11). state:wa, elle, y est (« * »).
--
--  CORRECTIF : une ligne, même audience que state:wa (« * » = tout profil
--  Dispo). Sans effet sous AUS-06 AUS (le juge lese_rest est alors muet).
--  Session MA : inchangée (le juge lese_rest est muet hors session Dispo ;
--  le masque MA de state:wa_ohne reste celui de 20261113433650 B7).
--  Aucune donnée réécrite, aucune clé AUS neuve : la ligne oubliée d'une table
--  de réglage. Rejouable.
--
--  RETOUR (SANS DELETE) : fermer la ligne en vidant sa permission. Une
--  permission vide n'ouvre aucun droit (app_state_lese_recht('') = false) :
--  c'est exactement l'état d'avant (clé sans ligne → false).
--    update public.app_state_lese_rest
--       set permission = '', notiz = 'HF2 RETOUR : fermée (permission vide)'
--     where muster = 'state:wa_ohne';
-- =============================================================================
do $do$
begin
  if to_regclass('public.app_state_lese_rest') is null then
    raise notice 'HF2 : app_state_lese_rest absente (AUS-06 non posée) — rien à faire';
    return;
  end if;
  insert into public.app_state_lese_rest (muster, permission, notiz) values
    ('state:wa_ohne', '*',
     'HF2 (16.11.2026) : née au 20261113432940 après la mesure AUS-06 ; même audience que state:wa ; MA : masque 20261113433650 B7.')
  on conflict (muster) do update set permission = excluded.permission, notiz = excluded.notiz;
end
$do$;
