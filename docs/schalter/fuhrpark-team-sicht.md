# Interrupteur read_from["fuhrpark:team_sicht"]

- Défaut : AUS (clé absente). Valeur pour allumer : `ein` (lu par `rollenSchalterAn`, lib/roles.js).
- Effet EIN : le profil Teamleiter (FZ_TEAM_ROLLEN, lib/roles.js l.570 ; la vue est ajoutée par ansichtenVon, HORS de DISPO_ALLOW : aucun droit ansicht.* neuf, aucune migration) voit la vue « fzteam » (menu FUHRPARK), en LECTURE seule : pour chaque personne de son équipe de la semaine, le véhicule tenu, son TÜV, le permis et la dernière Kontrolle. Aucun droit d'écriture nouveau ; FUHRPARK_SCHREIBT est inchangé.
- Équipe (option A, hm72/bju8) : les personnes planifiées dans la semaine en cours sur les mêmes blocs du plan (Baustellen) que le Teamleiter (src/modules/fuhrpark/teamDerWoche.js). L'option B n'a pas de source : ni le plan ni les stammdaten ne relient un Teamleiter à une Baustelle.
- Effet AUS : le menu de chaque profil est celui d'aujourd'hui, à l'identique (banc u-app3-fzteam-1112/fzteam-hote).
- Allumer : staging puis prod, `update public.app_config set value = value || '{"fuhrpark:team_sicht":"ein"}'::jsonb where key='read_from'`.
- Retour : `update public.app_config set value = value - 'fuhrpark:team_sicht' where key='read_from'`.
- Avant EIN : preuve par profil (chef-profils) ; vérifier que le Teamleiter LIT le Fuhrpark côté serveur (sinon l'écran reste vide, sans erreur).
