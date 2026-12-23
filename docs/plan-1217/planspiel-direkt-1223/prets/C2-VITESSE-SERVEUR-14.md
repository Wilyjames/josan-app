# C2-VITESSE-SERVEUR, lot 14 : une fonction éteinte rend « aus » en 200

**`c2/frist-wirkung-aus-1223` @ 7e76dac2c77** · CONTROLE-OK · indépendant · aucune clé, aucun fichier de l'app.

**`20261223655000_frist_wirkung_aus_200_1223`** · `zwilling_frist_wirkung` levait 55000 quand `planspiel:plan_konzept_1222` est éteinte ; l'API en fait une erreur 500 (247 en production le 23.12.). Elle rend maintenant `{ fehler: true, code: "55000", aus: true }` en 200 : la forme que l'app se donne déjà elle-même quand la clé est éteinte, donc rien à changer à l'écran.

- Un profil sans droit reste refusé (42501), une mauvaise saisie aussi (22023). Clé allumée : le calcul d'avant.
- Banc de la fonction et de l'écran : 25 verts, UTC et Berlin.
- Contrôle avant (« true ») : `select md5(replace(prosrc, E'\r', '')) = '5cfa88871585d45429380bedc00a0fb4' from pg_proc where proname = 'zwilling_frist_wirkung';`
- Contrôle après (1) : `select count(*) from pg_proc where prosrc like '%20261223655000%';`
- Retour : `supabase/rollback/20261223655000_frist_wirkung_aus_200_1223_inverse.sql`.

**Les autres fonctions éteintes** gardent leur 55000 : l'app s'en sert pour afficher « ausgeschaltet ». Elles ne sont plus demandées d'avance quand leur clé est éteinte (`arbeiter/vorratTor.js`, h97a).
