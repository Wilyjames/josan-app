# SIM5 — ligne de correction PERF (optimisation, point 15)

**Ordre** : le propriétaire, 23.10 04 h 43 (réel), `CONSIGNES-SIM5.md` §0 bis,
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

## Premier correctif : ABW-PERF-APP-STATE-LIKE-01 (point 15)

La coordination principale a nommé la requête avant même que ce banc ne
reçoive sa première commande (`pg_stat_statements` du staging, lecture
seule faite par elle, jamais par cette ligne) : `select key,value from
app_state where key like $1 order by key asc` (`getPraefix`,
`src/supabase.js:267-271`) — 213 appels, 274 ms moy, 737 ms max. Seul index
avant correctif : la clé primaire, inutile à ce `LIKE` sous une collation
non-`C`.

- **Migration** : `supabase/migrations/20261023030000_sim5_app_state_key_pattern_idx.sql`
  — `create index if not exists app_state_key_prefix_idx on
  public.app_state (key text_pattern_ops)`. `IF NOT EXISTS` la rend
  rejouable deux fois.
  **Correction (relecture lot C, `f9eb3bd32`, 05 h 17)** : la première
  version posait `CONCURRENTLY` — le SEUL de tout `supabase/migrations` ;
  PGlite le laisse passer (vérifié), mais un lanceur qui enveloppe les
  fichiers dans `BEGIN`/`COMMIT` échouerait. Redescendu en index ordinaire
  (`app_state` : 1 085 lignes, verrou de quelques ms) et renommé
  `app_state_key_prefix_idx` (nom demandé par la revue). En production, le
  terminal de le propriétaire peut toujours la rejouer en `concurrently` hors
  transaction si besoin — commit `fe3e2874a`.
- **Banc** : `src/__tests__/sim5-korrektur-perf/app-state-key-pattern-idx-pglite.test.js`,
  10/10 vert. **Trouvaille en écrivant ce banc, vérifiée avant d'écrire le
  test (pas supposée)** : la base PGlite est en collation `C`
  (`pg_database.datcollate = 'C'`) — sous `C`, Postgres sait déjà réécrire
  ce `LIKE` en plage sur N'IMPORTE QUEL btree, y compris la clé primaire de
  `app_state` *dans PGlite*. Un banc qui comparerait juste « avec / sans
  l'index » sur `app_state` telle quelle n'aurait donc rien prouvé (la clé
  primaire aurait suffi, par un hasard de ce moteur, pas par une qualité du
  correctif). Le banc prouve donc la vraie cause — la collation — sur une
  table jumelle déclarée `collate "en_US"` (une collation réellement
  non-`C`, reconnue par PGlite) : forcée (`enable_seqscan`/
  `enable_bitmapscan` à off, pour lire ce qu'un Index Scan PEUT faire, pas
  ce que le coût estimé choisirait), la clé primaire seule rend un Index
  Scan SANS plage (`Filter`, pas `Index Cond` — équivalent à tout
  parcourir, le trou mesuré) ; avec l'index `text_pattern_ops`, le même
  Index Scan porte une vraie plage (`~>=~`/`~<~`). Et, sur la vraie
  `app_state` (collation `C`) : la migration rejoue deux fois sans erreur,
  l'index existe avec la bonne opclass — mais PGlite ne le choisit jamais
  de lui-même ici (biais de coût d'un moteur en mémoire), documenté comme
  tel, pas caché.

**Portée exacte de cette ligne pour ce point** : la migration SQL
(ci-dessus) seulement. La lecture bornée (`gte`/`lte` au lieu de `LIKE`
pour ne relire que la plage de jours affichée) dans `src/lib/verlauf.js`
et `src/supabase.js` est à O4 (extension écrite, décision du coordinateur
23.10 04 h 52, `b2e69a5d7`) — hors de mon périmètre, je n'y touche pas.

## Deuxième commande : point (11), « lecture de notifications < 10 ms » — mesure seule, aucun correctif

Le coordinateur a demandé une mesure, pas un correctif (« O4 tient ce
point »). Avant de mesurer quoi que ce soit, lecture du dépôt : ce défaut
exact a déjà sa migration ET son banc dédié depuis le 21.10 —
`supabase/migrations/20261021235000_cpu_2110_notifications_eine_policy.sql`
(les deux policies SELECT de `notifications` fondues en une, la fonction
`eigene_meldungs_kanaele()` enveloppée dans un sous-select non corrélé au
lieu d'être appelée nue — cause du coût par ligne) et
`src/__tests__/sim5-abw-notifications-rls-je-zeile-pglite.test.js` (9/9
vert sur l'état actuel). La migration porte sa propre preuve de STAGING
RÉEL dans son en-tête : « AVANT 40,616 ms → APRÈS 0,831 ms » — déjà sous
10 ms, mesuré en vrai par son auteur, pas par moi.

**Ce que j'ai ajouté** : une mesure fraîche sur cet état exact du dépôt,
`src/__tests__/sim5-korrektur-perf/notifications-lecture-dauer-pglite.test.js`
(4/4 vert), sous le rôle `authenticated` (RLS réellement active — PGlite se
connecte par défaut en superutilisateur `postgres`, `rolbypassrls=true`,
qui ne mesurerait rien ; vérifié avant de mesurer), avec la vraie forme de
requête du client (`repository.js#list`, l.1112-1117), un destinataire
portant ~2000 avis parmi 20 000 au total. **Résultat (PGlite, indicatif
seulement — voir la doctrine d'honnêteté du fichier) : 5,379 ms.** Sous
10 ms, et le plan ne montre plus `eigene_meldungs_kanaele()` comme un
`Filter` évalué ligne par ligne (test ③) ; la policy installée reste la
forme fondue de `cpu_2110`, aucune régression depuis (test ④).

**Réponse au coordinateur** : « Essai cloud : notifications mesurées
5,379 ms (PGlite, indicatif) — déjà corrigé le 21.10 par
20261021235000_cpu_2110_notifications_eine_policy.sql, qui porte sa propre
preuve de staging réel (0,831 ms) dans son en-tête ; aucune régression
détectée, aucun correctif écrit. » Envoyée par `COORDINATION.md` (même
blocage `send_message` que d'habitude).

## Prochaine étape

En attente de la requête suivante (s'il y en a une autre) passée par la
coordination.
