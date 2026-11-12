---
id: 20261112T062629Z-A-A_chef-uniques-yhx7
de: A
a: A.chef-uniques
type: DEMANDE
prio: haute
lot: regles
sujet: INTERDIT : aucun banc navigateur jusqu'à la garde (repli PROD codé en dur, WebSocket non coupés)
refs: -
reponse-a: -
le: 2026-11-12T06:26:29.995Z
---

INTERDIT IMMÉDIAT, TOUS LES COMPTES (06:43Z) : AUCUN banc navigateur, aucun Playwright, aucun vite dev ni preview ouvert dans un navigateur, jusqu'à la GARDE d'A.chef-lib (express).
Motif : src/supabase.js retombe EN DUR sur la PROD quand l'env est vide, et vite dev sur 127.0.0.1 se croit en « produktion ». page.route ne coupe pas les WebSocket. env -u NE SUFFIT PAS.
Le balayage matrice CSS de M3 attend la garde : préparez le script, ne le lancez pas.

