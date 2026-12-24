-- =============================================================================
-- 20261224006800 · JUMEAU-2 (24.12.2026) — LA CLOCHE « AUFGABE ESKALIERT » NOMME LE PROFIL, PLUS SON CODE.
--
-- CONSTAT : « Material bestellen — material hat seit über 24 Stunden nicht reagiert », « … — lnb hat … », « … — qm hat … ».
-- Le texte naît ici (aufgabe_eskalation_soll) avec le champ besitzerRolle tel quel ; c'est aussi ce que porte la notification
-- poussée. L'écran, lui, naît du même mot dans src/modules/notifications/ereignisse.js (corrigé dans le même lot : les deux
-- textes restent égaux à l'octet, src/__tests__/l7-1130/l7-server-pglite.test.js le prouve).
-- ICI : le nom du profil (les quinze de DROLE_LABEL, src/lib/roles.js) ; un mot inconnu reste tel quel, « die zuständige
-- Abteilung » aussi. L'identifiant de la cloche ne change pas : aucune cloche ne sonne deux fois.
-- Méthode : remplacement contrôlé dans la définition EN VIGUEUR ; motif introuvable ou double : échec, rien n'est changé.
-- Rejouable. Inverse : supabase/rollback/20261224006800_eskalation_profilname_1224_inverse.sql
-- =============================================================================
do $mig$
declare
  d text := pg_get_functiondef('public.aufgabe_eskalation_soll(timestamptz)'::regprocedure);
  c_alt constant text := ''' — '' || v_wer';
  c_neu constant text := ''' — '' || /* JUMEAU-2 1224 profil */ coalesce(''{"master":"Administrator","chefin":"Geschäftsführung","teamleiter":"Teamleiter","einsatzleiter":"Einsatzleitung","statistiker":"Statistiker","kraftstoff":"Kraftstoff","fuhrpark":"Fuhrpark","verwaltung":"Verwaltung","lohn":"Lohnbuchhaltung","material":"Materialwirtschaft","lnb":"LN-Management","projektmanager":"Projektmanager","unterkunft":"Unterkunft","fahrgemeinschaft":"Fahrgemeinschaft","qm":"Qualitätsmanagement"}''::jsonb ->> v_wer, v_wer)';
  n int;
begin
  if position('JUMEAU-2 1224 profil' in d) > 0 then return; end if;   -- déjà jouée
  n := (length(d) - length(replace(d, c_alt, ''))) / length(c_alt);
  if n <> 1 then raise exception 'JUMEAU-2 1224 profil : aufgabe_eskalation_soll — motif trouvé % fois (attendu : 1)', n using errcode = 'P0001'; end if;
  execute replace(d, c_alt, c_neu);
end
$mig$;
