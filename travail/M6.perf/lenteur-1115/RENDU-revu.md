RENDU M6.PERF · lenteur · proposition REVUE après le kit prod · aucun code

RETIRÉ : P1 (lies_zeile.* = aus). Q1 prod : 7/7 formes à jour, chat:konv 18/18 ⇒ la base peut servir ; couper la porte masquerait le défaut. Mon « ≥ 98 % ratés » venait du banc (formes absentes), pas de la prod.

CE QUE DIT LA TRACE PROD 05:46:01–05:46:51Z (q2, 325 lignes, sans durées) :
- 34 OPTIONS app_state (+ ~20 autres OPTIONS) : préflights CORS ≈ 17 % des requêtes.
- 59 kv_zeilen_lesen, 42 kv_tabellen_lesen, 34 _versioniert, 40 GET app_state, 16 kv_zeilen_setzen, 15 chat_faden_bilanz.
- Phase 1 (46:20–46:33) : 16 kv_zeilen_setzen ENTRELACÉS avec 15 chat_faden_bilanz ⇒ des écritures de fil pendant l'ouverture.
- Phase 2 (46:31–46:51, 20 s, écrans au repos) : une suite RÉGULIÈRE kv_zeilen_lesen → kv_tabellen_lesen, ≈ 2 paires/s, ≈ 40 paires, en série. C'est la lenteur visible.
- 21 sondes de version unitaires (GET app_state?select=version,updated_at&key=eq.X) : state:conf2 ×3, fuelreq ×3, verwaltung ×2, dokumente ×2.

DEUX DÉFAUTS CLIENT, prouvés dans le code :
 D1 — liesZeile.js l.124-132 (getViele) : la porte est ATTENDUE avant de lire le reste. Les clés non candidates (la majorité : state:*) attendent un aller pour rien ⇒ 2 allers en série même quand la porte SERT. Remède : partir la porte et le blob des non-candidates en même temps, puis le blob des seuls ratés. Gain : −1 RTT par getViele mêlé (banc : 6 sur la chaîne de 28 à l'ouverture), 0 requête en plus.
 D2 — chaque écriture de fil (kv_zeilen_setzen d'un chat:konv) vide l'étagère konvVorrat (chat/repository.js l.356 aufSchreiben) ⇒ la passe suivante relit les fils clé par clé (porte puis blob). 16 écritures en 13 s ⇒ l'étagère est toujours vide ⇒ phase 2. Remède : ne vider QUE la clé écrite (déjà noté (b) dans mon RENDU chaîne du 15.11 00:33Z), ou recharger par sGetViele groupé.
 Hypothèse à vérifier, pas prouvée : la porte rate pendant les écritures (forme en retard sur la version ⇒ grund 'form' ⇒ blob). Q3 la tranche.

PROPOSITION CHIFFRÉE (hotfix, derrière une clé AUS, rien avant le OUI de M4) :
 H1 = D1 (liesZeile.js, lignes égales) : −1 RTT par lecture groupée ; requêtes inchangées.
 H2 = D2 (chat/repository.js l.351-363, lignes égales) : phase 2 ≈ −40 paires / ouverture ⇒ ≈ −80 requêtes / min sur 325 (−25 %) et ≈ −20 s de réseau en série.
 H3 (plus tard) : les sondes de version unitaires (21) et les écritures de fil à l'ouverture (16).
 Banc : rouge sur 505f518d5d puis vert, à l'échelle de la trace (18 fils, 16 écritures, +300 ms).

À JOUER PAR M6 : travail/M6.perf/lenteur-1115/kit-M6-Q3.sql (SELECT seul) — quelles clés sont écrites à 05:46Z, et la forme suit-elle la version.
