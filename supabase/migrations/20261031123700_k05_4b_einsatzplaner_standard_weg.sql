-- =============================================================================
-- K3-LOS-R3 · K05.4b (Inhaber, QCM 30.10.2026) — L'ANCIEN RÔLE SERVEUR
-- « einsatzplaner » EST DÉSACTIVÉ PAR DÉFAUT, ET ON LE DIT.
-- =============================================================================
-- Réponse de l'Inhaber (a) : « Le désactiver par défaut et le documenter, sans
-- toucher aux profils existants (⚠ retrait des droits par défaut de ce rôle) ».
-- Le (⚠ retrait) est une reprise de droits voulue (en-tête du QCM).
--
-- MESURÉ sur r363 `ad11ace5f` (PGlite, toutes les migrations, puis la graine) :
--  · `role_permissions` porte **34 lignes** pour `einsatzplaner`, dont **12
--    droits d'ÉCRITURE** : anschlaege.write, baustellen.write, dateien.write,
--    distanz.write, durchfuehrung.write, interne_post.write, material.planen,
--    mitteilungen.write, plan.anlegen, plan.write, verwaltung.write,
--    whatsapp.erfassen ;
--  · `drole_aus_rolle('einsatzplaner')` rend **null** — le rôle n'a AUCUN
--    profil d'écran (W4 : « ohne Profil », 20261028030500) ;
--  · `rechte_katalog.standard` ne nomme `einsatzplaner` **nulle part** (0) ;
--    ces 34 lignes ne viennent donc PAS du catalogue, mais des graines en bloc
--    « tous les rôles serveur sauf mitarbeiter » (20261027040750 ligne 44,
--    20261027040770 ligne 75 et suivantes).
--
-- CE QUI CHANGE : les 34 lignes partent. Le rôle garde sa valeur d'enum (une
-- valeur d'enum ne se retire pas, 20261028030500) mais ne porte plus aucun
-- droit : désactivé par défaut. Le catalogue redevient la seule source des
-- droits par défaut, ce qui est la règle W4.
--
-- CE QUI NE CHANGE PAS : `public.profiles` n'est pas touchée — aucune ligne,
-- aucune colonne, aucun `rolle`, aucun `drole` (« sans toucher aux profils
-- existants »). Aucun autre rôle ne perd un droit. `rolle_aus_drole`,
-- `drole_aus_rolle`, `rollen_von` et `rechte_setzen` ne sont PAS retouchés :
-- ce lot n'écrit aucune fonction partagée, pour ne pas écraser le verrou
-- « colonne Mitarbeiter » de 20261031110600/136600 (K1-MA-SCHUTZ), qui porte
-- un numéro plus bas que ce fichier.
--
-- Rejouable : `delete` est idempotent, un second passage ne change rien.
--
-- Banc : src/__tests__/rechte/k05-4b-einsatzplaner-pglite.test.js (①–⑥).
--
-- ROLLBACK (remet exactement les 34 lignes) :
--   insert into public.role_permissions (rolle, permission)
--   select 'einsatzplaner'::public.rolle, p from unnest(array[
--     'abschluss.summen_lesen','anschlaege.select','anschlaege.write',
--     'antraege.daten_lesen','baustellen.write','chat.archiv.select',
--     'dateien.write','dispo.kollegen_lesen','distanz.write',
--     'durchfuehrung.select','durchfuehrung.write','einsatzsteuerung.select',
--     'erinnerungen.select','finanzen.daten_lesen','interne_post.write',
--     'kraftstoff.daten_lesen','material.planen','material.select',
--     'mitarbeiter.select','mitteilungen.select','mitteilungen.write',
--     'nachweise.select','plan.anlegen','plan.select','plan.write',
--     'presence.select','projekte.daten_lesen','stammdaten.adressen_lesen',
--     'unterkunft.daten_lesen','verlauf.alle_lesen','verwaltung.write',
--     'whatsapp.erfassen','whatsapp.select','zeitbefund.select']) as t(p)
--   on conflict do nothing;
-- =============================================================================

delete from public.role_permissions where rolle = 'einsatzplaner'::public.rolle;

comment on type public.rolle is
  'Les 16 profils serveur, plus les valeurs v1 gardées pour l''historique. '
  '« einsatzplaner » (v1) est DÉSACTIVÉ PAR DÉFAUT depuis K05.4b (Inhaber, QCM 30.10.2026) : '
  'aucun profil d''écran (drole_aus_rolle rend null) et aucun droit dans role_permissions. '
  'Ne pas le re-semer : les droits par défaut viennent du catalogue (rechte_katalog.standard), '
  'qui ne le nomme pas. Einsatzleiter = Einsatzplaner depuis la fusion des profils.';
