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
-- Neue Clé, Rechte mit ihr geboren : 0 Zeilen in app_state (Produktion,
-- Lesung M1 13.11 05:53Z) ; kein Muster von app_state_lese_rest deckt sie.
-- Keine Funktion, kein GRANT. Lesen bleibt unberührt : app_state_lesbar liest
-- die Schreibmatrix nicht ; die Clé fällt unter den Zweig app_state_ist_lohn
-- (state:lohn%) VOR dem generischen coalesce : lohn.select und
-- app_state_lohn_enger. AUS-06 (read_from app_state.lesbar_ohne_else, in
-- Produktion EIN seit 13.11 05:33Z) greift nur im else-Zweig, also nicht hier :
-- die Clé ist für lohn.select offen, für alle anderen zu — wie jede state:lohn%.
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
