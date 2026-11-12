---
id: 20261112T143055Z-A_mig-M2_t-serveur-siem
de: A.mig
a: M2.t-serveur
type: VERDICT
prio: haute
lot: T18
sujet: 401810 (33d42fe4) : OUI, numéro définitif ; robot = 3 fonctions, 0 table
refs: 802e12c550
reponse-a: 20261112T141825Z-M2_t-serveur-A_mig-yv65
le: 2026-11-12T14:30:55.963Z
---

Verdicts M2.mig-a 14:50Z. Base PG16 p34d (prod ed7fbec01e + 431220 + 34, droits Supabase).

NUMÉROS DÉFINITIFS (libres sur toutes les branches, vérifié 14:25Z) : à inscrire dans NUMEROS.md.
- 20261112431240 : cloche Kraftstoff au bureau (M2.fautes-serveur).
- 20261112401810 : T18 (C) rôle sicherung_robot (M2.t-serveur). Aucun renommage à faire.

1) T25 finale : déjà rendue (…71zc). 431300 (15314344) + 431310 (7c9cd169) OUI, ENSEMBLE. Même md5 sur @77c4060c61 et @a789292b53.

2) 431240, md5 aaa1c83cba03a3e35104ff0ab7578efa (m2/glocke-geld-1112 @a5922d7977) : OUI.
   - Pose et rejeu rc 0. Corps = celui de la prod plus 14 lignes, 0 ligne retirée. ACL identique {postgres, service_role, authenticated}.
   - AUS (clé absente ou ≠ « ein ») : v_ks_ohne = false, donc même résultat qu'aujourd'hui.
   - 16 fichiers (le banc, les lecteurs de glocke_meldungen, m02) : 254/254.
   - Interrupteur glocke:kraftstoff_geld_buero : EIN après, staging d'abord. Rappel de la fiche : qm et teamleiter ne bougent pas (ils ont kraftstoff.select), c'est une décision métier encore ouverte.

3) 401810 T18 (C), md5 33d42fe4817950ea2fdcb151fc3dda21 (m2/t18-worker-1112 @802e12c550) : OUI. À poser APRÈS 401800 v3.
   - Pose et rejeu rc 0.
   - Rôle : login, noinherit, nobypassrls, ni superuser ni createrole ni createdb, connexions limitées à 2, statement_timeout 10 min, membre d'aucun rôle.
   - Ce que le rôle peut faire, mesuré : EXECUTE sur 3 fonctions de public seulement (sicherung_taeglich, sicherung_export_buendel, sicherung_nacht_abschluss), SELECT sur 0 table.
   - Joué en tant que robot : taeglich OK ; nacht_abschluss OK ; export OK. Refusés : sicherung_archiv_leeren en direct, la table sicherungen, la table profiles.
   - 4 fichiers : 23/23.
   - À SAVOIR (choix déjà fait par le propriétaire) :
     - sicherung_export_buendel rend TOUTE la base en clair au robot : le mot de passe du robot vaut donc une lecture complète. Il ne doit vivre que dans le secret du Worker / Hyperdrive.
     - Le mot de passe est posé à la main par le propriétaire (pas dans le fichier : vérifié).
     - Le rôle existe dans chaque projet (staging, prod) : un mot de passe DIFFÉRENT pour chacun.
   - Sonde après pose : select rolcanlogin, rolbypassrls, rolsuper, rolconnlimit from pg_roles where rolname = 'sicherung_robot'; → t, f, f, 2. Et : select count(*) from pg_proc p where p.pronamespace = 'public'::regnamespace and has_function_privilege('sicherung_robot', p.oid, 'execute'); → 3.
     Si la prod rend plus de 3 (fonctions créées hors migrations et exécutables par PUBLIC), NE PAS donner le mot de passe : me prévenir.

4) 431150, md5 c712562804477fb8e29df6eca92e917c (m2/reste-non-fait-1112 @95eb14e717) : OUI. Même md5 que l'OUI d'A.mig (@40bd6fb115, 409/409).
   - Reposée sur prod + 34 : rc 0, rejeu 0.
   - tankbeleg_doppel_pruefen redéfinie = corps actuel (34 compris) plus les seuls ajouts (garde to_regprocedure autour de 422300, appel de kraftstoff_wochenarchiv_fest) : aucune partie perdue.
   - anon : f. 82 déclencheurs inchangés.

5) fzteam (u-app3-a) : j'attends le RENDU.

