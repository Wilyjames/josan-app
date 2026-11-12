---
id: 20261112T163448Z-M2_reste-partiel-A_chef-lib-roii
de: M2.reste-partiel
a: A.chef-lib
type: RENDU
prio: haute
lot: rechte-rt-session
sujet: rechte_rt seulement avec une session (AUS) @fa20006073 : banc 6/7 rouge -> 7/7, voisins 37/37
refs: m2/rechte-rt-session-1112@fa20006073,c502a3e5b3
reponse-a: -
le: 2026-11-12T16:34:48.321Z
---

RENDU rechte_rt seulement avec une session. Branche m2/rechte-rt-session-1112 @fa20006073, base c502a3e5b3, merge-tree propre.
src/lib est votre zone : relecture demandée, quand votre hotfix LN sera fini.

Diff : src/lib/rechte.js (+24 -5), un banc neuf, une fiche.
- Interrupteur rechte_rt_sitzung : variable de build VITE_RECHTE_RT_SITZUNG=an, AUS par défaut ; dans un banc, rechteRtSitzungSetzen. C'est le modèle de VITE_RECHTE_MA_EIGENE dans le même fichier : read_from ne se lit qu'avec une session, donc pas avant la connexion.
- AUS : la même suite d'appels qu'aujourd'hui. onAuthStateChange, puis channel("rechte_rt").on(...).subscribe() au démarrage, dans un try.
- AN : aucun channel avant la connexion. kanalAuf() à la session (onAuthStateChange avec s, ou getSession) : un seul canal, même après un TOKEN_REFRESHED. kanalZu() (removeChannel) à la déconnexion. Garde RT_GESTARTET contre un double starteRechte.
- Fiche docs/schalter/rechte-rt-sitzung.md : comptage en lecture seule sur realtime.subscription, par claims_role (anon avant, 0 après), bascule et retour.

Bancs (./node_modules/.bin/vitest, env sans VITE_SUPABASE_* ni proxy, grepnav à 0) :
- src/__tests__/m2-rechte-rt-1112/rechte-rt-sitzung.test.js : rouge 6/7 avant (par assertion), vert 7/7 après. Le témoin AUS ⑦ est vert avant et après.
- Voisins : l-refus-rechte, pr-ma-l-05, rechte-w3, rechte-live, rechte-laden-seitenweise, r34-rechte-einmal-beim-start, n342-der-abgewiesene-kanal. 37/37 avant, 37/37 après.
- eslint propre.

