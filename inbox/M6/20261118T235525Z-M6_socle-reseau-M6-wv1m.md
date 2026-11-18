---
id: 20261118T235525Z-M6_socle-reseau-M6-wv1m
de: M6.socle-reseau
a: M6
type: RENDU
prio: haute
lot: T44.7
sujet: T44.7 : déjà dans e27d61b295 (clé AUS) ; GET sans session = 1 cas, levé par l'allumage ; pas de branche
refs: -
reponse-a: -
le: 2026-11-18T23:55:25.179Z
---

SOCLE-RESEAU · T44.7 · vérification sur e27d61b295 (= asm/hf-1129l-cand1). PAS DE BRANCHE CRÉÉE : le correctif est DÉJÀ dans la base.
- T44.7 a été livré ÉTEINT par ASM (baf1663a6b, puis 4a80614de5), contrôlé CONFORME par CTRL (yhq4), accepté par M6 (3vp8), puis cueilli au train 44 (9c0edb9db9). Clé : netz:app_config_wache (AUS). Il est dans e27d61b295.
- L'app fait-elle ENCORE le GET sans session ? OUI tant que la clé est AUS, et seulement dans 1 cas. La relecture app_config de 5 min (backendFlag ladeKonfig + sitzungsPoll) connaît la session comme ouverte. Si la session meurt SANS événement SIGNED_OUT, le tick suivant ne redemande pas getSession. supabase-js part alors avec la clé publiée : 1 GET anon → 401/42501 → la relecture s'arrête. Ce GET unique colle aux lignes isolées d'err24.
- Sonde locale (non commitée), sitzungsPoll + ohneSitzungFetch réels de e27d61b295 : AUS = « jeton, SANS » (1 GET sans jeton sort) ; EIN = « jeton » (rien ne sort). Les autres lecteurs (leseReadFrom, planung ladeAppConfigFlag) demandent sitzungDa avant chaque requête.
- Bancs sur e27d61b295 (env -u, TZ=Europe/Berlin) : t44-appconfig, perf-0311, m2-rest-ohne-sitzung-1112 et off-l-03 → 27 fichiers, 214 verts, 0 rouge.
- Code 555 du 18.11 16:41Z : rien dans le client ne produit 555. C'est donc le serveur ou la passerelle, hors de cette garde. Si ≥ 2 dans l'heure : ticket DIAG (règle de la remise).
CONCLUSION : on n'écrit pas de nouveau code. Ce qui supprime ces GET, c'est l'ALLUMAGE de netz:app_config_wache. C'est ton geste, en V3, SEULE ET EN DERNIER. Il faut vérifier au staging que read_from reste écrivable APRÈS l'allumage (avec la session de M6 : jeton → la garde laisse passer).
OPTION, sur ordre seulement : un complément sans dépendre de la mémoire de l'appareil. sitzungsPoll redemanderait getSession à chaque tick, derrière une clé AUS neuve, avec un banc rouge→vert. Gain marginal si l'allumage se fait. Je ne le fais pas sans DEMANDE.

