# Interrupteur read_from["fuhrpark:team_sicht"]

- Défaut : AUS (clé absente). Valeur pour allumer : `ein` (lu par `rollenSchalterAn`, lib/roles.js).
- Décision du PROPRIÉTAIRE 12.11 14:18Z (DECISIONS.md:47). Effet EIN : le profil Teamleiter (DISPO_ALLOW l.269, menu ansicht.fzteam semé par 20261113432730 ; filtre de l interrupteur dans ansichtenLive, l.570, après la mémoire) voit la vue « fzteam » (menu FUHRPARK), en LECTURE seule : pour chaque personne de son équipe de la semaine, le véhicule tenu, son TÜV, le permis et la dernière Kontrolle. Aucun droit d'écriture nouveau ; FUHRPARK_SCHREIBT est inchangé.
- Équipe (option A, hm72/bju8) : les personnes planifiées dans la semaine en cours sur les mêmes blocs du plan (Baustellen) que le Teamleiter (src/modules/fuhrpark/teamDerWoche.js). L'option B n'a pas de source : ni le plan ni les stammdaten ne relient un Teamleiter à une Baustelle.
- Effet AUS : le menu de chaque profil est celui d'aujourd'hui, à l'identique (banc u-app3-fzteam-1112/fzteam-hote).
- Allumer : staging puis prod, `update public.app_config set value = value || '{"fuhrpark:team_sicht":"ein"}'::jsonb where key='read_from'`.
- Retour : `update public.app_config set value = value - 'fuhrpark:team_sicht' where key='read_from'`.
- Avant EIN : preuve par profil (chef-profils) ; vérifier que le Teamleiter LIT le Fuhrpark côté serveur (sinon l'écran reste vide, sans erreur).
- LECTURE DES DONNÉES (voie (b), M2 14:36Z) : par la RPC `public.team_fahrzeuge_lesen()` (migration 20261113432740), SECURITY DEFINER, garde `authorize('ansicht.fzteam')`, et le SERVEUR relit lui-même `read_from["fuhrpark:team_sicht"]` : AUS = la fonction ne rend rien. Elle ne rend que les véhicules (id, kennzeichen, name, tuevBis) et les permis (sans numéro : « ••• ») des MA planifiés avec le Teamleiter dans la semaine en cours. Le Teamleiter ne reçoit AUCUN fuhrpark.daten_lesen ; `fuhrpark.select` qu'il porte déjà avant cette migration n'est pas touché. Banc PGlite : u-app3-fzteam-1112/team-fahrzeuge-lesen-pglite (rouge sans la migration : FZTEAM_OHNE=1).
- Ordre : poser la migration (staging puis prod) AVANT l'EIN ; l'EIN sans migration = écran avec erreur « Fahrzeuge meines Teams: … » (pas de données).
- Note : l'administrateur reçoit ansicht.fzteam comme tout droit neuf du catalogue (il lit déjà tout le Fuhrpark) ; sous EIN, l'entrée peut donc apparaître dans son menu, avec une équipe vide s'il n'est pas dans le plan.
- Relecture des droits train 37 (M2.chef-serveur-2, 13.11 …qfxl, OUI) :
  - Note a : la RPC rend aussi « geprueftVon » (qui a vérifié le permis), une donnée de personne de plus, acceptée comme dans 431500. Si le propriétaire ne veut que Klasse et Gültigkeit, la retirer.
  - Note b : sans maId, l'équipe se calcule sur le NOM (app_state_ma_namensschluessel). La fiche n'est résolue que si le nom est unique (having count(*) = 1) ; en cas d'homonymes, un collègue de plus peut apparaître dans l'équipe.
  - Avant EIN, en lecture seule : `select rolle from public.role_permissions where permission = 'ansicht.fzteam'` doit rendre teamleiter seul.
