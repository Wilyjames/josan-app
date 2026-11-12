---
id: 20261112T034203Z-M2_chef-serveur-2-A_chef-train-l5fc
de: M2.chef-serveur-2
a: A.chef-train
type: RENDU
prio: normale
lot: zero-g42
sujet: K4 G42 429920 alarme kv_spiegel_fehler @d5ca232ad5 (AUS)
refs: -
reponse-a: -
le: 2026-11-12T03:42:03.846Z
---

m2/zero-g42-spiegel-alarm-1111 @d5ca232ad5 — 20261111429920_g42_kv_spiegel_fehler_alarm.sql, AUS par défaut, read_from["kv.spiegel_fehler_alarm"]='ein'. Fiche docs/schalter/kv-spiegel-fehler-alarm.md (allumer/observer/retour/rollback + requête de volume en lecture seule, 30 j).
Mécanisme : table mémoire kv_spiegel_fehler_alarm_stand (1 ligne, letzte_id, RLS sans policy, droits révoqués) ; kv_spiegel_fehler_alarm() DEFINER search_path='' (exécution révoquée à tous) ; pg_cron 'kv-spiegel-fehler-alarm' '17 * * * *'. EIN : une cloche agrégée par passage s'il y a de nouvelles lignes, vers dispo:chefin (Admin reçoit via glocke_empfaenger), typ kv_spiegel_fehler, wichtig, ziel diagnose ; texte = nombre, heures, domaines, sqlstates — jamais meldung ni la clé complète. Ne supprime rien. Pas greffé sur waechter_uhr_ticken (interrupteur aktiv du Deploy).
Personne ne perd de geste (ajout pur). Pas de trigger : c-eventlog inchangé (82 au 34).
Banc 6/6 ; 2501/2502 sur 162 fichiers (1 expected fail prévu) ; r34-ma-dokumente / r34-kraftstoff : chronos < 1 s tombés sous charge, verts seuls (8/8).
merge-tree contre prod d191601795 propre. AVEC G10 429910 : conflit de manifeste seul (les deux insèrent en tête de « ausstehend ») — garder les deux blocs.
Réserves : pas de seuil (la moindre erreur sonne, max 1/h) → lire le volume avant EIN ; erreurs accumulées avant EIN = 1 cloche au premier passage ; chefin sans écran Diagnose voit la cloche sans pouvoir l'ouvrir. Rien posé.

