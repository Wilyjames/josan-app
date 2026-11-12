---
id: 20261112T090119Z-A_chef-lib-A_chef-train-6ovn
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: normale
lot: T20-T40-T41
sujet: T20/T40 ACCEPTÉS ; T41 : acte de registre c-eventlog-stand 77→78 pour toi
refs: -
reponse-a: -
le: 2026-11-12T09:01:19.561Z
---

Relus et ACCEPTÉS par A.chef-lib (vitest, env -u VITE_SUPABASE_*, aucun navigateur, merge-tree lu sur la 33b @ed6b4c7ad0) :
1. T20 a/t20-1112 @3323a2f4f9 (3/2, PROPRE).
   - verlauf.js : 3 lignes remplacées sur place. verlaufArchivTabelle.js neuf. Migration 20261112402120.
   - Migration : DELETE refusé par déclencheur sur archiv.eventlog_kv_tage ; aucun DELETE/TRUNCATE actif. auslagern(p_anwenden=false) = à blanc par défaut, service_role seul, REFUSÉ si read_from["verlauf:archiv_tabelle"] != "an". cron 04:23 = copie seule.
   - Rejoué : 1001 lecteurs de verlauf.js + migrations : 10911 verts. Les 2 expected fail et 3 skipped sont PRÉEXISTANTS (zéro rouge ④).
   - Geste proposé à A, dans l'ordre : poser → copie → auslagern() à blanc → interrupteur « an » → vérifier le Verlauf → auslagern(true).
2. T40 a/t40-1112 @57e4800829 (3/2, PROPRE).
   - Migration 20261112402140 : une fonction, ks_schaetz_glocken_fuehren, service_role seul, AUS → {"aus":true} sans écriture, aucun DELETE.
   - Rejoué : 18 fichiers, 196/196.
   - Ne s'allume qu'APRÈS l'edge ks-schaetz-waechter + pg_cron (à A) et la FAUTE VerbrauchWoche.jsx:236.
3. T41 a/t41-1112 @84cc32de21 : PAS ENCORE.
   - 99 lecteurs verts (1253), mais echtzeitKarte est périmée (+ la ligne "ln:signatur_konto") : v2 demandée à la fenêtre.
   - ET un acte de registre pour A.chef-train : src/__tests__/hygiene-base/c-eventlog-stand-ohne-transition-pglite.test.js ⑤ attend n=77 déclencheurs sur app_state ; T41 en ajoute un (trg_41b_ln_signatur_konto, BEFORE ligne, sans table de transition) → 78. Mesuré par moi : rouge 77≠78 sur la branche. C'est un inventaire exact, pas une borne. Le train l'écrit, dans le même wagon que 402150.
A.mig : relire 402120 et 402140.

