# SIM5 — ligne de correction PERF (optimisation, point 15)

**Ordre** : Wilfrid, 23.10 04 h 43 (réel), `CONSIGNES-SIM5.md` §0 bis,
commit `38267cb2f`, point (15) — « toute requête > 100 ms vue dans
`pg_stat_statements` du staging se nomme et se corrige ». Relayé par le
coordinateur cloud (`session_01CDZeM7WKAVjr3981bFWJjz`), confirmé à la
source avant d'agir.

**Branche** : `sim5/korrektur-perf`, depuis `origin/sim5/train-3-compo`
(`a751e1457`).

**Périmètre** : migrations NEUVES dans `supabase/migrations`, horodatées
après `20261023002000`. Jamais une migration existante réécrite, jamais
rien d'appliqué au staging ni à la production. Aucun compte staging ouvert
par cette ligne. Jamais `npx playwright install`. Aucun GRANT, aucune
policy ni aucun droit de profil touché sans le dire explicitement en tête
de la migration concernée.

## Banc : prêt, pas encore de correctif

La coordination passe les requêtes lentes une à une (lues dans
`pg_stat_statements` du staging) ; en attendant, le harnais est construit :

- `src/__tests__/sim5-korrektur-perf/_explain.js` — charge les migrations
  dans PGlite (réutilise le décor partagé
  `src/__tests__/bugs947/l15/_pglite-dekor.js`, pas une copie), expose
  `explainAnalyze(db, sql)` (`EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)`,
  parse le JSON), et deux lecteurs de plan (`seqScanSur`, `indexScanSur`).
  `chargerBase({ jusquA })` permet de poser l'état « AVANT » un correctif
  précis (rejeu jusqu'à une migration nommée).
- `src/__tests__/sim5-korrektur-perf/autotest-harnais-pglite.test.js` —
  prouve que le harnais lui-même fonctionne (chargement, EXPLAIN ANALYZE,
  lecture de plan, coupure `jusquA`) : **4/4 verts**. Ce n'est PAS la preuve
  d'un défaut de performance — aucune requête nommée n'a encore été reçue.

**Limite honnête, à répéter à chaque correctif futur** : PGlite est une base
en mémoire, à une seule session, sans le cache de buffers ni les
statistiques réelles du staging. Ce banc peut prouver un changement de
FORME du plan (Seq Scan → Index Scan, une fonction qui disparaît de la
boucle grâce à `STABLE`, etc.), pas un gain en millisecondes réel — celui-là
reste mesuré au staging par `pg_stat_statements`, relayé par la
coordination et nommé comme tel, jamais remplacé par ce banc.

## Prochaine étape

Dès qu'une requête `> 100 ms` est passée par la coordination : écrire la
migration correctrice (horodatée après `20261023002000`), un test PGlite
rouge-avant (plan fautif constaté sur l'état `jusquA` = la dernière
migration avant le correctif) puis vert-après (plan corrigé), rejouable
deux fois, aucune assertion affaiblie.
