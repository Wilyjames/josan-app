RENDU M6.PERF · wochenplan-schnell · ÉTAPE 2 (retour au premier plan, filet) · 08:43Z
Branche @0f0243b5b9 (sur ① 38132c072f), base 95ba3e3d1e. E64 0, ESLint 0.

MESURÉ À LA BASE (navigateur, CPU ×4, +300 ms, scripts/perf/s2-retour.mjs) :
- Le 1er filet, 2 min après l'ouverture : 28 appels, dont 23 lectures de clés. Il relit les clés du démarrage « sans version connue » (app:demoglobal, app:ui, app:stammdaten, state:lohn*, state:dokumente, state:ketten…). C'est la salve de prod de 07:06:00Z (app:demoglobal + plan:index, 2 min après le démarrage de 07:04:11Z).
- Retour au premier plan : 8 appels. Ce sont les racines des TABLES (notifications, bestaetigung → conf2, kraftstoff → fuelreq, unterkunft…) que versionsTout invalide.

FAIT IMPORTANT : le canal temps réel des tables (tabellen_rt) n'est démarré NULLE PART. starteTabellenRealtime n'a aucun appelant hors des bancs, et au banc seuls app_state_rt et rechte_rt se joignent. Donc « pas d'invalidation si le temps réel est connecté » n'a pas d'objet pour ces racines : l'invalidation au retour est leur SEUL rafraîchissement. Je ne l'ai PAS retirée (ce serait perdre des données). Pour la retirer, il faut d'abord démarrer tabellen_rt : c'est un nouveau comportement, hors de cette étape, à décider par M4.

CORRECTIF, derrière la clé AUS read_from["versions_tout:gezielt"] = "an" (src/lib/versionsTout.js, non cité par ligne) :
- Au 1er filet, une clé du démarrage ABSENTE du relevé n'est plus relue : le relevé a une marge de 10 min qui couvre le démarrage, donc elle n'a pas bougé depuis sa lecture.
- Une lecture tombée, un relevé plein ou un relevé sans version déclenchent une relecture complète, comme avant. Clé éteinte : comme avant.
BANCS :
- s2-retour-premier-plan.test.js : 4/4 vert sur la branche, 1 rouge sur 95ba3e3d1e (① : les clés du démarrage relues ; ②③④ gardent le comportement d'avant).
- Les 6 fichiers qui touchent versionsTout, plus les 2 nouveaux : 46/46.
GAIN MESURÉ (1er filet, base → branche avec la clé « an ») : 28 → 13 appels (−54 %), lectures de clés 23 → 10. Une fois par démarrage, à T+2 min.
Retour au premier plan : inchangé (8 appels), pour la raison ci-dessus.
SUITE : étape 3, l'index en vol unique et les semaines en un seul plan_wochen_lesen, sans clé.
