-- =============================================================================
-- T07 · STATE:LOHNABZUG_FUHRPARK KOMMT IN DIE SCHREIBMATRIX (13.11.2026, train 37,
-- M1.ba-22 ; OUI M1 05:52Z ; numéro A.mig 05:55Z ; relecture M2.chef-serveur-2 et A.mig).
-- =============================================================================
-- Befund : T07 (Bußgeld, Fahrer zur Tatzeit, Lohnabzug-Vorschlag) legt die neue
-- Clé state:lohnabzug_fuhrpark an : die Entscheidungen des Lohns über die
-- Fuhrpark-Abzüge (src/modules/lohn/fuhrparkAbzug.js). Ihr einziger Schreiber,
-- fuhrparkAbzugRepository (bestaetigen, ablehnen), steht unter
-- torWache("lohn") ; die Ableitung der Matrix aus dem Code
-- (src/__tests__/bugs947/l15/_matrix-aus-dem-code.js) nennt sie daher mit dem
-- Bereich lohn (Bänke r31 ⑤, josan-v2-001 ⑥).
--
-- Kein Entzug, kein neues Recht : die Clé ist NEU (in Produktion nie
-- geschrieben, nie gelesen) ; sie fällt schon unter app_state_ist_lohn
-- (state:lohn%, lohn.write, 20260813120000), derselbe Bereich lohn.
-- Keine Funktion, kein GRANT. Lesen bleibt unberührt : app_state_lesbar liest
-- die Schreibmatrix nicht (Leseurteile : lesematrix, lese_rest).
-- Wirkt nur bei scharfem Matrix-Schalter (app_state_matrix_schalter), wie jede
-- Zeile dieser Tabelle.
--
-- Wiederholbar : on conflict do nothing.
-- RÜCKWEG : KEIN DELETE in Produktion (Regel des Eigentümers). Ein Rückweg ist
-- eine NEUE, nummerierte Migration auf Entscheid von M1 (A.mig vergibt die
-- Nummer) ; bis dahin genügt app_state_matrix_schalter (Matrix entschärft).
-- =============================================================================

insert into public.app_state_schreibmatrix (grundschluessel, bereich) values
  ('state:lohnabzug_fuhrpark', 'lohn')
on conflict do nothing;
