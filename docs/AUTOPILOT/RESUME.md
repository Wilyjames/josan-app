PROTOCOL=v6
PHASE=P1 (TESTS 1..100)
CURSOR=**TEST 59 — APERÇU EN TEMPS RÉEL** (`TEST-ULTIME-COMPLET.md` l. 883, § « X. MATÉRIEL »).
  ⚠ La file RETEST porte encore **1 ligne `OPEN`** (`P3` « `auslaufend` n'est lu par aucun
  écran ») : le mode au prochain boot est **RETEST**, pas TESTS.
STATUS=✅ **TICK_CLOSED — RETEST P2 joué et CLOS, sans nouveau défaut, sans une ligne de code.**
LAST_CLOSED=**RETEST P2 « revalidation après le n°255 » — le second seuil réglé pour de bon.**
  ① **LE GESTE** : `⚙ REGELN ▸ WARNUNG UNTERBELEGT UNTER` en quatre états —
  `50 %` (trouvé) → `20 %` → **`25 %`** → `50 %` (rendu). Seule maison observable en prod :
  `P-TEST51-TEILBELEGT`, **1/4 = 25 %** ; le sens qui discrimine est la **baisse**.
  ② **LES DEUX PANNEAUX NE SE QUITTENT PAS** : `💡 OPTIMIERUNG (7)↔(6)` et
  `⚠ KOSTET FÜR NICHTS (8)↔(7)`, la ligne `UNTERBELEGT · P-TEST51-TEILBELEGT` présente ou
  absente **des deux à la fois**. C'était l'unique occurrence de la famille du n°255 dont
  l'effet écran n'avait jamais été joué.
  ③ **LA MESURE QUI VAUT LE DÉPLACEMENT** : à seuil `25 %` sur une maison à `25 %`, les deux
  se taisent ⇒ même nombre **ET même `<` strict**. Pas seulement une valeur partagée : la
  même frontière.
  ④ **UNE PRÉMISSE DE LA FILE CORRIGÉE PAR LA MESURE** : les cartes de `🏠 Unterkünfte` ne
  lisent PAS `auslastungsScore` (elles lisent `belegungsAnzeige`) — jouées quand même,
  **identiques** en A et B. Témoin, pas consommateur ; arête retirée d'IMPACT-GRAPH.
  ⑤ **MONEY** : `MIETE GESAMT 2300,00 €` · `LEERSTAND 2300,00 €` · `BIS ZU 1000,00 €/MONAT`
  identiques aux 4 états. Immobiles aussi : 3× `ZUSAMMENLEGEN?`, 3× `KRITISCH LEER`,
  `VERTRAG ENDET … 28 Tagen (2026-09-15)`, `⏰ Vertragswarnung 60`.
  ⑥ **0 erreur console · 0 réponse 4xx/5xx sur `/rest/v1/`** (1 040 requêtes, toutes 200).
NEXT_DEFECT=n256 (nextN = 256)
LAST_COMMIT=`(ce tick)` — voir git log
LAST_BUILD=**index-DXCfsFb7.js** (relu en fin de tick) — aucun code changé, aucun déploiement
AUTH_STATE=**AUTHENTIFIÉ** — onglet retrouvé, aucun bootstrap. 3 timeouts Playwright et 1
  transport drop, **jamais consécutifs sur le même geste** (chaque action ayant abouti au
  contrôle DOM suivant) → pas de drapeau BROWSER-WEDGED.
  ✅ **MIGRATIONS — LA PORTE A CHANGÉ DE MAIN PENDANT CE TICK** (commit `f2a2ffc`, 15:16,
  Wilfrid) : ce n'est plus le worker qui franchit l'étape 10b — **le superviseur exécute
  `migration-supabase.ps1` avant chaque worker** et pose `localdir/MIGRATION-FRAICHE` sur
  `APPLIQUE`. Le devoir du worker : **si ce drapeau existe, la vérification écran+console
  est son PREMIER travail**, et il n'efface le drapeau qu'après preuve écrite dans RESUME.
  État à la clôture : **drapeau absent**, et le log superviseur ne porte pas encore de
  ligne « Migrations » — la mécanique neuve est arrivée **après** le lancement du worker 4
  (15:09). Rien à vérifier ce tick ; **plus rien à débloquer par Wilfrid**. Pour mémoire :
  les 9 refus précédents venaient bien du mur de permissions, dans les trois orthographes.
OPEN_RESERVES=TEST 8 · 10 · 11 · 12 · 15 · 16 (semis P-* à faire) · 23 · 24 · 46 · n°240
  · n°242 · TEST 56 porte ③ · n°245 · TEST 57 (a)(b) · n°247 (a)(b)(c) · TEST 58 (a)(b)
  · n°249 · n°250 `wiederherstellen` sans bouton à son nom · `datencenterBadge` lu par
  aucun écran · `heuteMonat` RESERVE(écran) · limite mensuelle Kraftstoff RESERVE(écran)
  · refus de `schichtTor` non observable · **NOUVEAU** `unterkunftImpakt` multi-jours
  RESERVE(écran) : `UnterkunftUebersicht` calcule `tag = heute()`, l'écran n'a **aucun**
  sélecteur de date — dimension couverte au banc seulement.
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**1 ligne** — `P3` **`unterkunftImpakt.auslaufend` n'est lu par AUCUN écran**
  (forme (ii) nommée, non traitée) : décision d'écran, **pas de banc** — soit un écran
  l'affiche, soit elle disparaît. Voisine de `datencenterBadge` et `heuteMonat`.
STALE_PASSES=aucun. Tick sans code : chunk inchangé, réglage rendu à sa valeur trouvée.
FLAKY_BLOCKERS=aucun.
NEXT_ACTION=**RETEST `P3` « `auslaufend` sans lecteur »** (trancher à l'écran), puis
  **TEST 59 — Aperçu en temps réel** (`TEST-ULTIME-COMPLET.md` l. 883).
