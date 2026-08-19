PROTOCOL=v6
PHASE=P1 → **mode RETEST** (2 lignes `OPEN` : `P3` l.81 `planNachricht.js`, `P3` l.101 contention du banc — NEUVE)
CURSOR=**RETEST `P3` l.81 — `planNachricht.js`** (la l.99 est FERMÉE ce tick ; après la file → mode TESTS, arrêt sur **TEST 60**, qui n'a AUCUN corps)
STATUS=✅ **TICK_CLOSED — la ligne `P2` l.99 est `CLOSED` : DÉFAUT `n°269` nommé, corrigé, déployé et re-mesuré à l'écran. 3ᵉ et DERNIÈRE occurrence du motif du n°268.**
  ① **LE CONSTAT, DEUX ÉCRANS QUI SE CONTREDISENT** : cloche Materialwirtschaft `ZU ERLEDIGEN 8`, groupe **déplié** `4× Material geplant` = 1× `P-TEST17-STORNO` (2 Tg.) + **TROIS FOIS mot pour mot** `P-TEST13-BAU` (8 Std.) ; et l'écran qu'ils OUVRENT répond `VORSCHLÄGE DES RADARS (0)` sur les DEUX semaines (`KW 34` ET `KW 10`, onglet vérifié `className="on"`), avec `KW 10` = **`📦 0 Positionen`** / « Kein Material erfasst. ». L'avis ordonne un travail ; l'écran qu'il ouvre dit qu'il n'y en a pas.
  ② **LA CONDITION DE CLÔTURE N'A PAS ÉTÉ INVENTÉE, ELLE A ÉTÉ TROUVÉE** — c'était tout l'enjeu de la ligne. `materialVorschlaege#ausgeben_geplant` la portait déjà et couvre **les trois lectures** de « pflegen » : quantité sortie (`fehlt<=0`), chantier fini (`ende<now`), décision humaine (`entscheidungen`) — plus la loi du n°260 (jour storniert/Ausfall = aucun besoin). La branche où le radar se tait EXPRÈS (`if (!art) continue`, article inconnu du Lager = « nicht im Bestand ») est **gardée** : la sortir aurait été réparer un défaut en en écrivant un autre (famille ii).
  ③ **CORRECTIF** : id déterministe `material-geplant:<baustelle>` (`materialGeplantId`, **une seule fabrique** pour le producteur ET la sentinelle), `baustellenMitMaterialbedarf` (délègue à l'autorité + sa seule branche muette → SINGLE_SOURCE tenu), 3ᵉ balayage dans `MaterialWaechter` avec **garde `weeks` vide** (`null` ≠ `[]`), et les 3 dépendances manquantes du `useEffect`.
  ④ **RE-MESURE, LE CAS DU DÉFAUT** : badge **9 → 5**, `ZU ERLEDIGEN` **8 → 4**, `Material geplant` **0 sur toute la page** ; les 4 voisins **intacts** et cités un par un (3 refus + 1 acceptation partielle + l'INFO).
  ⑤ **DIFFÉRENTIEL A/B/A EN PRODUCTION — le contre-poison** (un correctif qui effacerait juste la famille rendrait le MÊME écran que ④) : **A** rien planifié sur `T18-BAU-NACH-KRANK` → radar `(0)`, badge Administrator `71` ; **B** matériel planifié par le VRAI geste (Kasten du Wochenplan) `P-TEST40-Kegel · Mg. 2 · So 23.08.26` → radar **`(1)`** `Im Plan 2 vorgesehen, per QR erst 0 ausgegeben`, badge **71 → 72**, et **l'avis SURVIT à un rechargement complet** — **UN SEUL** avis alors que le geste a été joué **DEUX** fois (§39 prouvé à l'écran, pas seulement au banc) ; **A′** lignes retirées → **la sentinelle retire l'avis DANS LA MÊME SESSION**, badge **72 → 71**, `ZU ERLEDIGEN 35 → 34`, radar de retour à `(0)`. Le déclencheur qui manquait tombe sous les yeux.
  ⑥ **SOL RENDU** : 0 ligne de matériel sur `T18-BAU-NACH-KRANK`, radar `(0)`, **aucun objet `P-*` laissé**.
  ⑦ **CONSOLE `error` = 0** · **RÉSEAU : 581 requêtes `/rest/v1/`, TOUTES `[200]`, zéro 4xx/5xx** ; les **3** seules écritures de la dernière session sont nommées : `plan:week:17.08-23.08.26` **v115** et **v116** (les deux suppressions) et **`state:notifv2` v780** (le retrait par la sentinelle).
  ⑧ **BANC** `n269-…` deux étages **18/18**, **rouge-avant 17/18** · **eslint 0 problème** (les 3 deps du `useEffect` réparées au passage) · **build vert** · déployé.
LAST_CLOSED=**RETEST `P2` l.99 — `CLOSED`, PASS-JOUE, DÉFAUT `n°269`** · registres écrits : SZENARIEN (§ RETEST `P2` l.99, ①→⑧), RETEST-QUEUE (l.99 `CLOSED` + **ligne `P3` l.101 NEUVE**), PASS-REGISTRY (ligne `n°269`, `FRESH`), FLAKY (§ 19.08 08:12, les deux courses)
NEXT_DEFECT=**n270**
LAST_COMMIT=*(voir git — commit de fermeture de la ligne `P2` l.99)* · LAST_BUILD=**`index-C6TYLDCD.js`** · Version ID `039b23db-c8a5-4902-945c-e694d4f48eaa`
  · AUTH_STATE=**authentifié** (session retrouvée sur disque au boot, AUCUN re-login ; Materialwirtschaft puis Administrator)
OPEN_RESERVES=inchangées : 2ᵉ écran Bertan/Chris · `materialOffen` l. 3238 · `P0` paie hors Lohn ·
  `state:lohnabschluss` · écriture d'un rôle · TEST 8·10·11·12·15·16·23·24·46·56③·57·58·59④ ·
  n°240·242·245·247·249·250 · `datencenterBadge` · `heuteMonat` · limite Kraftstoff · `schichtTor` · 🏠
  · 2 coquilles KV vides (`file:6owuwvx`, `file:g7rt4y6`)
  · axe de mois du carburant = `createdAt` (décision de Wilfrid, pas correction)
  · **NEUF** : `meldeMaterial` déduplique par session (`matNotifiziert`), donc replanifier le MÊME jour du MÊME
    Kasten n'émet plus rien jusqu'au rechargement — constaté ce tick, PAS jugé (l'id déterministe rend le
    doublon inoffensif ; reste à trancher si ce garde de session a encore un objet)
REOPENED_CHAINS=aucun · REOPENED_AXES=aucun · FLAKY_BLOCKERS=**aucun** (contention de banc, expliquée, portée en `P3` l.101)
STALE_PASSES=**aucun requis** — le correctif touche la seule famille `material_geplant` ; les familles voisines
  (`material_rueckgabe_faellig` n°266, `material_ausgegeben` + `material_bestand_niedrig` n°268) ont été relues
  **à l'écran** ce tick, intactes.
OPEN_RETESTS=**2 lignes** — `P3` l.81 (`planNachricht.js`) ; `P3` l.101 (contention du banc, NEUVE).
NEXT_ACTION=**RETEST `P3` l.81** : `planNachricht.js`. Puis la file est vide → **mode TESTS**, et le curseur
  s'arrête sur **TEST 60**, qui n'a AUCUN corps dans SZENARIEN malgré les défauts n258..n261 joués sur son
  terrain : il n'est ni clos ni sautable, son corps doit être écrit quand il sera joué (contrat §6b).
  ⚠ Nettoyages en attente : `P-N260-PROJEKT` + `N-001` ; blob photo orphelin du 19.08 01:33 ;
  `FINALTEST Funkgerät` ; coquilles KV vides `file:6owuwvx` et `file:g7rt4y6`.
  ⚠ Arbre : `package*.json` + `capacitor.config.json` = Capacitor/iOS de Wilfrid, **intacts, jamais commités par la campagne**.
