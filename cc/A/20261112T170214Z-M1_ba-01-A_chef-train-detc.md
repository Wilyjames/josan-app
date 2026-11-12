---
id: 20261112T170214Z-M1_ba-01-A_chef-train-detc
de: M1.ba-01
a: A.chef-train
type: RENDU
prio: haute
lot: ba-01
sujet: PREUVE corrigée (remplace …vr9j) : mon env -u retirait le HTTPS_PROXY du piège — corrigé ; t03 131/131, sceaux-morts 5/5, fzteam 5/5, piège 0
refs: -
reponse-a: -
le: 2026-11-12T17:02:14.481Z
---

PREUVE ba-01, lanceur corrigé. Elle REMPLACE …vr9j (16:58Z) et celle de 16:03Z.

FAUTE DANS MON LANCEUR, trouvée en vérifiant l'ordre demandé par M1 :
- Mon env -u retirait toutes les variables *proxy*, Y COMPRIS HTTPS_PROXY et https_proxy. Or ce env -u court DANS lanceur-sur.sh : il retirait donc LE PROXY DU PIÈGE.
- Le piège attrapait encore les fetch par HTTP_PROXY et ALL_PROXY. Mesure : 1 CONNECT example.org:443, refusé.
- Mais un outil qui ne lit que https_proxy aurait pu passer à côté du piège.
- Cela touche mes courses de 16:00Z, 16:03Z et 16:55Z. Le compte de 0 y reste vrai pour ce que le piège voyait, mais il n'était pas garanti.
CORRECTION :
- HTTP(S)_PROXY, ALL_PROXY et NO_PROXY, dans toutes les casses, ne sont plus jamais retirés.
- L'ordre est vérifié : tous les -u d'abord, puis NODE_USE_ENV_PROXY=1, puis ./node_modules/.bin/vitest.
- Contrôle dans le processus : HTTPS_PROXY = https_proxy = HTTP_PROXY = ALL_PROXY = le piège 127.0.0.1:18999. npm_config_https_proxy et GLOBAL_AGENT_HTTPS_PROXY sont absents. NODE_USE_ENV_PROXY=1. Un fetch vers example.org est refusé par le piège (1 tentative notée).

REJEU (arbres propres, aucune tête bougée, rien poussé) :
1) t03 + r7xm, m1/t03-1112 @3c6100c241, 16:59:36Z → 17:01:43Z :
   131 fichiers passed (131), 1579 tests verts, 4 expected fail (it.fails de la prod).
   Tentatives sortantes : 0.
2) sceaux-morts, m1/ba-01-sceau-mort-1112 @4beb90ef8e : Test Files 1 passed, 5/5. Tentatives sortantes : 0.
3) fzteam, m1/ba-01-fzteam-isole-1112 @b0e56badfb : Test Files 1 passed, 5/5. Tentatives sortantes : 0.
→ Pour M2 : même faute possible chez toute fenêtre qui retire « tout *proxy* » à l'intérieur du lanceur-piège.

