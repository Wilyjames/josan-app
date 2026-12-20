# `netz:app_config_wache` — Interrupteur `netz:app_config_wache` — T44.7 APPCONFIG-SANS-SESSION (M6.ASM-41-42, 16.11.2026, ordre M6 fx9r)

Code : `src/lib/ohneSitzungWache.js` (`APPCONFIG_WACHE_SCHALTER`, `appConfigWacheAn`, `istBewacht`, `ohneSitzungFetch`) ; `src/data/backendFlag.js` (`GEMERKTE_SCHALTER`).
Banc : `src/__tests__/t44-appconfig/app-config-ohne-sitzung.test.js` (EIN : 401 local sans session, 200 avec session ; AUS : comme avant).
Aucune migration. Côté client seulement.

## Ce que c'est
err24 prod (16.11 08:43Z) : 2 GET `/rest/v1/app_config` partis d'un navigateur SANS session, refusés par le serveur (« permission denied for table app_config », 42501). La garde fetch retient déjà toute requête `/rest/v1/` sans jeton d'utilisateur, SAUF `app_config` (décision du 12.11 : la relecture périodique a sa propre règle, `sitzungsPoll`). Un lecteur qui demande `getSession()` puis part avec une session déjà morte, ou un chemin non gardé, laissait passer ces requêtes.

## AUS (défaut)
La règle d'avant, mot pour mot : `app_config` est hors de la garde, la requête part et le serveur décide. Le banc `m2-rest-ohne-sitzung-1112` ⓪ reste vrai.

## EIN
- Toute requête `/rest/v1/app_config` (lecture ou écriture) SANS jeton d'utilisateur (clé publiée, ou JWT sans `sub`) reçoit localement le même 401 que les autres tables (`PGRST301`) ; RIEN ne sort de l'appareil. Le reste de l'app lit ce 401 comme aujourd'hui (`istSitzungTot`).
- Avec un jeton d'utilisateur : inchangé, la requête part.

## Où se lit l'interrupteur
Dans la mémoire des interrupteurs de l'appareil (`localStorage v2:schalter_gemerkt`), que `schalterMerken` réécrit à chaque carte lue au serveur. La garde décide donc AVANT toute session et sans requête. Conséquence : après l'allumage, un appareil applique la garde dès sa prochaine lecture réussie de la carte (connecté) ; un appareil jamais reconnecté depuis reste sur AUS.

## Qui perd quoi
Personne : sans session, le serveur refusait déjà ces requêtes. On retire seulement le bruit réseau et les lignes d'err24.

## Basculer
`… value || '{"netz:app_config_wache":"an"}'::jsonb …` dans `read_from` ; retour : `value - 'netz:app_config_wache'` (la mémoire de l'appareil s'efface à la lecture suivante).
