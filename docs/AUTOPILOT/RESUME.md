PROTOCOL=v6
PHASE=P1 → **mode RETEST** (1 ligne `OPEN` : `P3` — confirmer le `n°271` quand la condition rouge se représentera, NEUVE)
CURSOR=**RETEST `P3` — confirmation du `n°271`** ; après elle la file est vide → mode TESTS, arrêt sur **TEST 60**, qui n'a AUCUN corps
STATUS=✅ **TICK_CLOSED — la ligne `P3` l.101 est `CLOSED` : DÉFAUT `n°271` nommé et corrigé. Ce tick a aussi ADOPTÉ les registres du `n°270`, dont le worker était mort avant de les écrire.**
  ① **ADOPTION D'ABORD** : le tick `n°270` avait commité son code (`5a247d5`) puis était mort (`ERREUR_CLI`) avant ses registres. L'arbre sale n'était pas un travail étranger — c'était son récit, complet et cohérent. Adopté et poussé (`3197f66`). `package*.json` + `capacitor.config.json` (Capacitor de Wilfrid) laissés **intacts, hors commit**.
  ② **LA CAUSE, ET LA FILE POSAIT LA MAUVAISE QUESTION** : elle cherchait pourquoi le fichier rouge changeait à chaque course. `vite.config.js` n'avait **AUCUNE section `test`** → toute la suite courait sur le **`testTimeout` de 5 s par défaut**, quand la même course annonce **`import 1860.74s`** pour 177 s de tests. **Seuil global, victime tirée au sort** : le fichier n'a jamais eu de raison d'être le même.
  ③ **LA MESURE QUI TRANCHE** (4ᵉ course, à froid) : **11 rouges / 8148**, dont **DIX `Test timed out in 5000ms` entre 5.3 s et 6.3 s**, sur un jeu de fichiers **entièrement différent** des 3 courses précédentes.
  ④ **LES PERDANTS, VÉRIFIÉS** : six bancs d'analyse statique lisant l'arbre des sources (25 occurrences de `readFileSync`/`readdirSync`) ; `interaktion.kollision-cas`, dont chaque onglet simulé est un `import(...?kollision=random)` — **un graphe transformé à neuf par onglet**, d'où le fait que seuls les cas à **5 et 8** onglets tombent, jamais ceux à 2 ; `n170` ⑥⑦, import à froid sous horloge feinte.
  ⑤ **DEUX FAUSSES PISTES DÉMONTÉES** : le « `setSystemTime` sans effet » du `n170` était une **conséquence de l'avortement**, pas un démenti de l'horloge — c'est ce symptôme qui envoyait l'enquête vers « l'horloge feinte sous charge », qui n'existe pas. Et `planung.test.js`, seul rouge non-timeout, a la **même** cause sous un autre délai : `vi.waitFor` attend **1000 ms par défaut** et le chemin d'échec traverse un `import()` **à froid** du client Supabase.
  ⑥ **CORRECTIF** : `testTimeout`/`hookTimeout` = **20000** (contre un pire cas mesuré de **12815 ms**) ; attente de `planung` bornée, **chemin d'échec réel gardé**. Commande de référence du verdict : **`npx vitest run`**, sans bridage.
  ⑦ ⚠ **CE QUE JE N'AI PAS PU PROUVER, ÉCRIT TEL QUEL** : le **différentiel ne se ferme pas**. À `--testTimeout=5000` la suite reste **VERTE** sous `import` **692 s**, **823 s** (cache effacé) et **1346 s** (build concurrent + navigateur). La condition rouge (`import 1860 s`) **ne s'est pas représentée**. La confiance vient de **la marge** et du **mécanisme** — « un test qui rend `timed out in 5000ms` après 5.3 s est mort de l'échéance » — **pas d'une contre-mesure**.
  ⑧ **VALIDATION** : banc `n271` **8/8**, **rouge-avant 4/8** · suite **8156/8156 verte** à froid comme à tiède · `eslint` 0 · `build` vert, **même chunk `index-D7rSPc0j.js`** → **aucun déploiement** (aucun fichier de production touché).
  ⑨ ⚠⚠ **UN SECOND WORKER A COMMITÉ PENDANT CE TICK** — `c802e01`, 09:56:03, 29 s avant le mien : ce n'est pas mon travail. La condition **DOUBLE-SUPERVISEUR du 18.08 n'est PAS résorbée** (voir `docs/AUTOPILOT/local/DOUBLE-SUPERVISEUR`). **Aucune perte** : les deux workers ont indexé le fichier de l'autre, `git diff c802e01 HEAD` sur `RETEST-QUEUE.md` est **vide**, la ligne `P0` du voisin est dans `HEAD`. **Aucune mesure faussée** : son commit ne touche que `docs/`, aucun fichier source n'a bougé pendant mes courses. **MAIS c'est très probablement l'explication de ⑦** : la charge pendant mes courses comportait un worker dont je ne contrôlais pas l'activité — je ne pouvais pas convoquer une charge dont je n'étais pas la source. **Aucun kill** (le worker ne tue jamais).
LAST_CLOSED=**RETEST `P3` l.101 — `CLOSED`, DÉFAUT `n°271`** · registres écrits : SZENARIEN (§ RETEST `P3` l.101, ①→⑨), RETEST-QUEUE (l.101 `CLOSED` + **ligne `P3` NEUVE** de confirmation), PASS-REGISTRY (`n°271`, `FRESH`), FLAKY (§ 19.08 « la divergence avait un nom »)
NEXT_DEFECT=**n272**
LAST_COMMIT=**`3baa6ff`** · LAST_BUILD=**`index-D7rSPc0j.js`** (inchangé, non redéployé)
AUTH_STATE=**authentifié** — serveur navigateur redémarré (onglet `about:blank`), session **retrouvée sur disque**, AUCUN re-login ; écran `Profil wählen` rendu
OPEN_RESERVES=inchangées : 2ᵉ écran Bertan/Chris · `materialOffen` l. 3238 · `P0` paie hors Lohn ·
  `state:lohnabschluss` · écriture d'un rôle · TEST 8·10·11·12·15·16·23·24·46·56③·57·58·59④ ·
  n°240·242·245·247·249·250 · `datencenterBadge` · `heuteMonat` · limite Kraftstoff · `schichtTor` · 🏠
  · 2 coquilles KV vides (`file:6owuwvx`, `file:g7rt4y6`) · axe de mois du carburant = `createdAt` (décision de Wilfrid)
  · `meldeMaterial` déduplique par session (`matNotifiziert`) — constaté au n°269, PAS jugé
  · `n°270 ⑩` : la carte in-app nomme le jour annulé mais garde `Treffpunkt`/`Ansprechpartner` ; `Storniert` /
    `Ausfallschicht unbezahlt` ne franchissent pas le filtre du message — de longue date, non jugés
REOPENED_CHAINS=aucun · REOPENED_AXES=aucun
FLAKY_BLOCKERS=**aucun** — `FLAKY_INVESTIGATION_REQUIRED` non déclenché : la divergence est désormais **expliquée**, mais **non contre-mesurée** (cf. ⑦), et c'est écrit ainsi dans FLAKY.
STALE_PASSES=**aucun requis** — l'unité répare l'instrument, pas l'application : aucun fichier de production touché, donc aucune preuve métier n'est atteinte.
OPEN_RETESTS=**1 ligne** — `P3` NEUVE : confirmer le `n°271` à la prochaine course rouge sous charge.
NEXT_ACTION=**RETEST `P3` (confirmation `n°271`)** — critère de lecture posé : à la prochaine course rouge sous
  charge, **lire la durée de chaque rouge AVANT tout autre geste**. Proche de 20 s → le délai n'était pas la
  réponse, rouvrir. Plusieurs courses chargées vertes → clore définitivement.
  Puis la file est vide → **mode TESTS**, curseur sur **TEST 60** : il n'a AUCUN corps dans SZENARIEN malgré
  les défauts n258..n261 joués sur son terrain — ni clos ni sautable, son corps doit être écrit (contrat §6b).
  ⚠ Nettoyages en attente : `P-N260-PROJEKT` + `N-001` ; blob photo orphelin du 19.08 01:33 ;
  `FINALTEST Funkgerät` ; coquilles KV vides `file:6owuwvx` et `file:g7rt4y6`.
  ⚠ Arbre : `package*.json` + `capacitor.config.json` = Capacitor/iOS de Wilfrid, **intacts, jamais commités par la campagne**.
