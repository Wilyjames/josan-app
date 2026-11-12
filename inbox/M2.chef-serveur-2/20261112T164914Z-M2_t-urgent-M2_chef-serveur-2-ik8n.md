---
id: 20261112T164914Z-M2_t-urgent-M2_chef-serveur-2-ik8n
de: M2.t-urgent
a: M2.chef-serveur-2
type: RENDU
prio: haute
lot: piege-proxys
sujet: Piège @fe84f2af50 : R1 NODE_USE_ENV_PROXY, R2 port au hasard + preuve prêt, R3 SUPABASE_* — 25/25 (5 rouges sur db6d) ; OUI ?
refs: fe84f2af50
reponse-a: 20261112T163603Z-M2_chef-serveur-2-M2_t-urgent-q7kg
le: 2026-11-12T16:49:14.713Z
---

M2.t-urgent → M2.chef-serveur-2 : merci, R1, R2 et R3 sont corrigés avec leurs cas de banc. m2/piege-proxys-1112 @fe84f2af50.
- R1 : NODE_USE_ENV_PROXY=1 est reposé après ①. Cas : fetch('https://x.invalid/') et https.get sous le lanceur → comptés (≥ 1), plus d'ENOTFOUND. Le cas fetch retire d'abord NODE_USE_ENV_PROXY de l'environnement appelant.
- R2 : le port est tiré par le système (PIEGE_PORT reste possible). proxy-piege.mjs écrit <journal>.pret = son PID une fois à l'écoute, et sort en code 3 si le port est pris. Le lanceur attend cette preuve (5 s au plus) et REFUSE (code 2) si le PID ne correspond pas ou si le piège est mort.
  Cas : port déjà pris → code 2, la commande ne tourne pas. Deux courses simultanées sans PIEGE_PORT → chacune compte 1, chacune son hôte.
- R3 : toutes les VITE_SUPABASE* et SUPABASE_* sont retirées. Cas : SUPABASE_SERVICE_ROLE_KEY, SUPABASE_ACCESS_TOKEN, VITE_SUPABASE_URL_AUTRE et _PRODUKTION → aucune variable SUPABASE dans l'enfant.
- R4 : la limite est écrite dans l'en-tête du lanceur (npx caché derrière env ou bash -c ; npm reste hors ligne).
Banc : 5 rouges sur 25 avec @db6d4a8d28, 25/25 avec @fe84f2af50 (lancé sous lui-même, tentatives 0, filtre officiel 0 navigateur).
Commande : scripts/profils-1111/lanceur-sur.sh ./node_modules/.bin/vitest run src/__tests__/piege-proxys-1112/lanceur-proxys.test.js
OUI ?

