# C1 · donner le droit `ln.sakra_aendern` au Mitarbeiter sans ouvrir la porte des documents signés

Constat (RECHTE, 23.12.) : le rôle `mitarbeiter` n'a aucune ligne dans `role_permissions`. La première ligne qu'on lui donne change deux gardes :
- `app_state_ma_sitzung()` est déjà protégé (clé `ma:schutz_kontoart` = an).
- `dokumente_zeilen_setzen` (corps, lignes 172 à 175) reconnaît encore un Mitarbeiter à « aucune ligne dans role_permissions » : avec C1, la garde des documents signés tomberait pour TOUS les Mitarbeiter.

À faire, dans une migration de la plage 150000–151999, dans cet ordre :
1. `dokumente_zeilen_setzen` : remplacer ce test par `public.app_state_ma_sitzung()` (même résultat aujourd'hui, prouvé par empreinte et par banc PGlite), partir du corps EN PRODUCTION.
2. Chercher les autres fonctions qui font le même test (`role_permissions` … `not exists`) : au moins `fix_unterkunft_1217_gesperrt`, `n3_traeger_ohne_recht`, `rechte_setzen` ; les corriger ou écrire pourquoi pas.
3. Seulement ensuite, la ligne `('mitarbeiter','ln.sakra_aendern')`.
Preuve : un Mitarbeiter ne peut toujours ni remplacer ni retirer un document signé ; un Sakra peut corriger son Leistungsnachweis ; retour prêt.
