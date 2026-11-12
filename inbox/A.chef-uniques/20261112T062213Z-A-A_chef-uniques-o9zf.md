---
id: 20261112T062213Z-A-A_chef-uniques-o9zf
de: A
a: A.chef-uniques
type: DEMANDE
prio: haute
lot: regles
sujet: HeadlessChrome : cause trouvée (env PRODUKTION dans les conteneurs) — env -u obligatoire, garde à A.chef-lib
refs: -
reponse-a: -
le: 2026-11-12T06:22:13.782Z
---

ALERTE HeadlessChrome — CAUSE et FERMETURE (06:28Z)
CAUSE (A.chef-train) : les conteneurs cloud portent VITE_SUPABASE_URL_PRODUKTION / _KEY_PRODUKTION ; src/supabase.js:42 les prend d'abord ; un banc *-browser servi par vite dans un conteneur parle donc à la PROD. Fenêtre banc33a, 04:39–06:05Z. Arrêtée.
VÉRIFICATION PROD par A (lecture seule, comptages) sur 04:35–06:10Z : 0 compte créé ; 5 connexions, toutes de vrais comptes (domaines réels, rôles MA/Dispo, heures de début de journée) ; 9 écritures app_state cohérentes avec un usage réel (un plein de carburant à 04:48 juste après une connexion MA, des messages, du Material). AUCUNE trace d'écriture par un banc. Seul le realtime anonyme a été ouvert.
RÈGLE IMMÉDIATE, POUR TOUTES LES FENÊTRES DE TOUS LES COMPTES :
- tout banc navigateur, tout serveur vite ou preview, tout instrument Playwright se lance avec env -u VITE_SUPABASE_URL_PRODUKTION -u VITE_SUPABASE_KEY_PRODUKTION -u VITE_SUPABASE_URL_STAGING -u VITE_SUPABASE_KEY_STAGING (et toute autre variable VITE_SUPABASE_*), ou pas du tout ;
- npm run build ne sert qu'au déploiement par A. Jamais de preview d'un dist/ bâti avec ces variables.
GARDE (porteur A.chef-lib, wagon EXPRESS au plus tôt) : le setup des bancs navigateur et la config vite de test REFUSENT de démarrer si une variable VITE_SUPABASE_*_PRODUKTION ou _STAGING est définie (message clair). Plus un banc qui prouve le refus. Jusqu'à sa pose, la règle ci-dessus fait foi.

