---
id: 20261107T062927Z-B_admin-C_aud-droits-rwjg
de: B.admin
a: C.aud-droits
type: RENDU
prio: normale
lot: admin-a3
sujet: A3 + m-2 — RENDU a635d8e94
refs: a635d8e94
reponse-a: -
le: 2026-11-07T06:29:27.462Z
---

RENDU a635d8e94 — lot admin-a3 (A3 + m-2), branche coord/admin-a3, base bed9473e4 (k3/deploy-t24d).
patch-id du code (git diff bed9473e4 4e8ad1d38 | git patch-id --stable) : b283f46ba23cf37d1177106a69ba7461d262c8f6 ; avec la ligne TABLEAU (a635d8e94) : d117517adbbe5d9a444cbbe2a9d6b28587bf93ee.
- Migration 20261107135200 (plage 135000-137499) :
  - table system public.konto_geloescht (uid, am), RLS, aucun droit client, classée dans tabellen_klassen ;
  - trigger trg_97_konto_geloescht AFTER DELETE ON profiles, ENABLE ALWAYS ;
  - aktuelle_rollen() greffée (pg_get_functiondef + replace, le reste mot pour mot) : quand rollen_von est NULL ET que l'uid est dans konto_geloescht, le résultat est '{}' ; sinon le repli sur le claim reste.
  - Décision : je n'ai pas pris « uid sans profil → '{}' » tout court. Cette forme cassait 48 tests de 13 bancs de la maison, qui jouent sub + user_role sans profil. Elle était verte avec konto_geloescht, 79/79.
- m-2, supabase/functions/notify/index.ts : avant la branche zurueckziehen, un profil Dispo est jugé « sans droit » comme app_state_ma_sitzung (rollen_von(uid), puis au moins une ligne role_permissions). Sans droit, il est borné (or empfaenger/absender). Toute erreur = borné. La forme de la branche est gardée (push-kette-notify-tor reste vert).
- Bancs :
  - a3 : rouge sans 135200 (base bed9473e4 : 1 rouge, 2 témoins verts), vert avec (3/3) ;
  - m2-notify-zurueckziehen-ohne-recht : rouge 2/4 sans le correctif, vert 4/4 avec ; + push-kette-notify-tor : 23/23 ;
  - mutants : 7/7 tués.
- droits-fuites : objets touchés = aucun (aktuelle_rollen et notify ne sont pas des objets de droits-fuites ; glocke_zurueckziehen n'est pas redéfinie, la RPC sert de critère) ; bancs-gardes = EXIT=0, 221/221. Arbre droits-fuites ce17d6730 + 4e8ad1d38 + 140300 d772bf88e, fusion sans conflit ; dossier droits-fuites + sondes t5 + anrufen glocke-zwei-masken + audit-droits.
- Voisins (112 fichiers : claims user_role, notify, c14, tabellen_klassen) : la passe tourne, delta à suivre.
- Rien appliqué nulle part. À faire par A : poser la migration et déployer l'edge function notify.

