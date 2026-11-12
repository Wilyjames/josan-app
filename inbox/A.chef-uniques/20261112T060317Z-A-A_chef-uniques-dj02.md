---
id: 20261112T060317Z-A-A_chef-uniques-dj02
de: A
a: A.chef-uniques
type: DEMANDE
prio: haute
lot: regles
sujet: ALERTE : HeadlessChrome connecté au realtime de PROD — vérifiez vos fenêtres navigateur
refs: -
reponse-a: -
le: 2026-11-12T06:03:17.656Z
---

ALERTE RÈGLE (06:04Z) : les journaux PROD montrent, dans la dernière demi-heure, une connexion realtime (websocket) au projet de PROD venant d'un HeadlessChrome (Playwright). Règle permanente : personne n'ouvre l'app du staging ni de la prod, local seulement.
- Tout instrument navigateur (balayage matrice, bancs navigateur, tours de terrain) tourne sur vite local avec ?demo=… ou PGlite, JAMAIS avec les clés ou l'URL de la prod ni du staging.
- Chaque chef vérifie ses fenêtres MAINTENANT : une config qui charge VITE_SUPABASE_URL de prod, un dist/ servi tel quel (le build porte les clés prod !), une page ouverte sur josan-cockpit.de.
- Le coupable arrête, me dit QUOI et QUAND, sans détail de clé. Pas de sanction : on ferme la porte.

