# A.t40 — passation (12.11 ~08:22Z)

## Rôle
Fenêtre A.t40, chef A.chef-lib, ligne T40 « Alerte carburant par le serveur ». Branche a/t40-1112 (base 33a @bcf6e6d236).
Seul auteur de : supabase/migrations/20261112402140_t40_ks_schaetzung_glocke_server.sql, src/__tests__/t40/**, RAPPORT-a-t40-1112.md.

## FAIT
- Tranché : la règle JS (verbrauchSchaetzung.js#wochenVerbrauch → verbrauchAlarmGlocken) n'est pas recopiée en SQL (Wortlaut l.6093). Validé par A.chef-lib (yufm).
- Migration 20261112402140 : RPC public.ks_schaetz_glocken_fuehren(p jsonb), service_role seul. Elle pose la cloche une fois par dépassement et retire hors soll (jamais de DELETE). AUS par read_from["kraftstoff:alarm_server"].
- Banc PGlite src/__tests__/t40/ks-schaetz-glocke-server-pglite.test.js nourri par le vrai JS : 7 verts. T40_OHNE=1 : 6 rouges. Mutants « une fois » et « AUS » tués.
- Voisins statiques (46 lecteurs de migrations + 3 bancs kraftstoff Schätzung) : 49 fichiers, 672 verts.
- @530c6dd62c poussé ; vs @ed6b4c7ad0 : 1 devant / 3 derrière, merge-tree propre (ec03132ec5).

## EN COURS
Voisins PGlite (187 fichiers, catalogue pg_proc et rejeu complet) en fond.

## À FAIRE
RENDU (tête, devant/derrière, merge-tree, bancs), RAPPORT POINT D'ARRÊT « fini ».

## J'ATTENDS
Rien pour moi. Edge ks-schaetz-waechter + pg_cron → A (ligne de FILE). FAUTE VerbrauchWoche.jsx:236 → propriétaire kraftstoff via A.

## Pièges
- La RPC n'a pas d'exécutant tant que l'edge n'existe pas : l'allumer seule ne fait rien.
- À n'allumer que dans le monde où les cloches vivent en table (sinon on aurait un jumeau de state:notifv2).
- Tant que la garde de VerbrauchWoche.jsx manque, le navigateur renvoie encore sa cloche à chaque changement de montant.

## Règles
- Aucun navigateur lancé aujourd'hui. Vitest seulement, sous env -u VITE_SUPABASE_*, liste explicite, sans *-browser ni parcours-*.
- Pas de staging/prod, pas de build, pas de PR ni de force-push, pas de DELETE.
