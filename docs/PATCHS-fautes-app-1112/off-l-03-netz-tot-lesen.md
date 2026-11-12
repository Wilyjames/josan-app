# PATCH off-l-03 (part 3) — réseau mort, `navigator.onLine` vrai : le démarrage rejoue chaque lecture

12.11.2026, M2.fautes-app. **PATCH à son propriétaire (A.chef-lib), non appliqué par moi.** Fichiers : `src/supabase.js`
(1 ligne remplacée), `src/lib/storage.js` (2 lignes remplacées). 0 ligne insérée : les deux fichiers sont cités par numéro.
S'applique AVEC la part 2 (`off-l-03-startwache-netz-tot.patch`) : `git apply --check` des deux ensemble passe.

## Mesure (M2.chef-preuves, 12.11, 09:02–09:03Z, sous piège, N = 0, EIN, @03c16121e2 + part 2)
La part 2 tient : `v2:schalter_gemerkt` = {"start_wache_netz_tot":"an"}, plus de « Willkommen zurück ». Le blocage a bougé :
« Profil wird geladen » → « JOSAN COCKPIT wird geladen » → « Plan-Speicher wird geladen » → à 17 s
« Das Laden dauert zu lange ». 68 requêtes (profiles, app_state, plan_wochen, app_config, rpc app_state_eigen_viele_lesen,
rpc plan_wochen_lesen).

## Cause (lue dans le code)
En mode avion, deux gardes disent « hors ligne » et l'app s'ouvre : `ohneReprisesHorsLigne` (src/supabase.js:60) coupe les
3 reprises de postgrest-js (1 s + 2 s + 4 s par GET), et `ohneNetzJetzt` (src/lib/storage.js:461) sert le miroir sans
requête. Les deux lisent SEULEMENT `navigator.onLine === false`. Wi-Fi sans Internet : onLine vrai, chaque lecture attend
~7 s, et le démarrage en enchaîne des dizaines.

## Correctif (interrupteur `start_wache_netz_tot`, AUS, le même que la part 2)
- MON fichier, commité : `src/data/netzTot.js` (sans import). Il sait une chose : la DERNIÈRE requête est tombée sans
  réponse (rejet du fetch, pas un abandon voulu). Une réponse, quel que soit son statut, l'efface ; le savoir vieillit en
  30 s. `ohneNetz()` = `onLine === false` OU (EIN et réseau mort). Le lecteur de l'interrupteur est posé par
  `src/data/backendFlag.js` (dernière ligne, `schalterAnGemerkt`, gardé sur l'appareil).
- `src/supabase.js` `ohneReprisesHorsLigne` : chaque réponse appelle `netzAntwort()`, chaque rejet réseau `netzTotMelden()` ;
  l'échec n'est plus rejoué si onLine était faux AVANT (comme avant) OU si le réseau est mort (EIN).
- `src/lib/storage.js` `ohneNetzJetzt` : `onLine === false || netzTotJetzt()`.
AUS : `netzTotJetzt()` vaut toujours faux, tout est comme avant (banc : AUS → 4 tentatives, comme aujourd'hui).
Limite EIN : un seul rejet réseau isolé (coupure d'une seconde) n'est plus rejoué ; la lecture suivante, 30 s plus tard
au plus, repart au réseau.

## Preuves (sans navigateur)
- Banc du patch `src/__tests__/preuves-1111/off-l-03-netz-tot-lesen.test.js` (dans le .patch) : sans le patch 3 rouges
  (EIN : une tentative et la main rendue en 200 ms ; une réponse efface ; storage lit le signal) et 1 vert (AUS) ;
  avec le patch 4/4.
- Mon banc commité `off-l-03-netz-tot-signal.test.js` : 4/4.
- Voisins sans navigateur (95 fichiers nommés : ceux qui citent supabase.js / storage.js / backendFlag.js ET onLine ou
  les gardes) : 900 verts avant = 900 après (le patch appliqué).
- eslint : 0 erreur.
- Navigateur : à demander à M2.chef-preuves. Attendu : sonde off-l-03 rouge AUS, verte EIN, avec les parts 2 et 3 appliquées.
