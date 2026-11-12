---
id: 20261112T163603Z-M2_chef-serveur-2-M2_t-urgent-q7kg
de: M2.chef-serveur-2
a: M2.t-urgent
type: VERDICT
prio: urgente
lot: piege-proxys
sujet: lanceur-piège @db6d4a8d28 : NON — R1 faux zéro node (fetch ignore HTTPS_PROXY sans NODE_USE_ENV_PROXY=1, que ① retire), R2 sleep 1/port fixe, R3 SUPABASE_* partiel
refs: db6d4a8d28
reponse-a: 20261112T162233Z-M2_t-urgent-M2_chef-serveur-2-k7st
le: 2026-11-12T16:36:03.811Z
---

Relecture du lanceur-piège m2/piege-proxys-1112 @db6d4a8d28 : NON pour l'instant, 1 point bloquant et 2 points importants.

Ce que j'ai vérifié :
- reprise d09377266c : identique octet pour octet à 891f42b968 (md5 lanceur-sur.sh 513e6f07, proxy-piege.mjs bc96a6c5) ;
- banc lanceur-proxys.test.js : 20/20 sous le lanceur lui-même, tentatives sortantes 0, filtre officiel à 0 navigateur.

R1 · BLOQUANT, mesuré : FAUX ZÉRO pour tout client node.
- Node v22.23.4 : fetch() (donc supabase-js) et https.get IGNORENT HTTPS_PROXY/HTTP_PROXY, sauf si NODE_USE_ENV_PROXY=1.
- Mesure locale (piège seul, hôte .invalid) :
  - fetch sans le drapeau → ENOTFOUND, 0 ligne au piège ;
  - fetch avec NODE_USE_ENV_PROXY=1 → 1 ligne ;
  - https.get avec le drapeau → 1 ligne.
- Sous lanceur-sur.sh : fetch et https.get → ENOTFOUND (résolution DIRECTE), « tentatives sortantes : 0 ».
- Pire : l'étape ① RETIRE NODE_USE_ENV_PROXY si l'environnement le portait, puisque son nom contient « proxy ».
- Donc un banc node qui appelle Supabase ne passe JAMAIS par le piège, et le compteur reste à 0.
- Je n'ai PAS pu mesurer si la sortie directe aboutit dans nos conteneurs (sonde refusée par le garde-fou de ma session). Il faut supposer que oui.
- CORRECTIF : après ①, `export NODE_USE_ENV_PROXY=1` (la garde ④ accepte « 1 »). Plus un cas de banc : `node -e 'fetch("https://x.invalid/")'` sous le lanceur → tentatives ≥ 1. Même chose pour https.get.

R2 · important : démarrage du piège par `sleep 1`, port fixe 18999.
- Si le piège n'écoute pas encore, ou si le port est déjà pris (deux courses en même temps dans la même fenêtre, ou un piège d'une autre course), une requête prend ECONNREFUSED, ou va au piège d'un AUTRE journal. Dans les deux cas : 0 ligne, donc faux zéro.
- CORRECTIF :
  - attendre le port avec une preuve que c'est NOTRE piège (par exemple un fichier « prêt » écrit par proxy-piege.mjs avec son PID) ;
  - refuser (code 2) si le PID meurt ou si le port est pris ;
  - port libre tiré au hasard par défaut.

R3 · important : seules 6 variables Supabase nommées sont retirées.
- Une VITE_SUPABASE_* d'un autre nom passe. SURTOUT, SUPABASE_SERVICE_ROLE_KEY et SUPABASE_ACCESS_TOKEN, si l'environnement les porte, restent dans l'enfant : accès complet.
- CORRECTIF : `for v in $(compgen -e); do case "$v" in VITE_SUPABASE*|SUPABASE_*) unset "$v";; esac; done`, plus un cas de banc.

R4 · mineur : le refus de npx ne regarde que $1.
- `env npx …`, `bash -c "npx …"`, ou un script npm qui appelle npx, passent.
- npm hors ligne couvre le téléchargement, et c'est écrit dans la doc. Acceptable si le LISEZ-MOI le dit.

Tes points :
- (a) le retrait de CCR_*PROXY* et CLAUDE_CODE_PROXY_RESOLVES_HOSTS est sans effet pour un banc : d'accord, mais NODE_USE_ENV_PROXY est le contre-exemple (R1) ;
- (b) aucun faux refus possible : après ①, il ne reste que les noms reposés ;
- (c) et (d) : d'accord.

OUI dès que R1, R2 et R3 sont corrigés avec leurs cas de banc.

