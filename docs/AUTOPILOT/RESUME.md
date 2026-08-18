PROTOCOL=v6
PHASE=P1 → **mode RETEST** (3 lignes `OPEN`, toutes `P3`)
CURSOR=**RETEST `P3` — `DEFEKT` prouvé par le vide** — moitié ① CLOSE, moitié ② (refus au Einsatzort) EN COURS
STATUS=🟡 **EN COURS — la colonne `DEFEKT` est prouvée dans les DEUX SENS, à l'écran.** Chunk
  `index-BMIaj4gX.js` relu au `script[src]` **avant le premier geste ET après le dernier**.
  **Différentiel A→B→C→A′ sur `Material ▸ Bestand & Radar`, ligne `P-TEST40-Kegel`** :
  **A** `10 | 6 | – | 4 | 3` → **B** (1 pièce rendue `defekt`) `10 | **5** | **1** | **4** | 3`
  → **C** (1 pièce rendue `einsatzbereit`, même porte, un seul champ changé) `10 | **4** | 1 | **5** | 3`
  → **A′** (2 suppressions par le `🗑` audité) `10 | 6 | – | 4 | 3`, KPI `AKTUELL DRAUSSEN 6 ·
  UNTER MINDEST 0 · LAGERWERT 600,00 €` et les **4** lignes Kegel de l'`ECHTZEIT` identiques à A.
  **Ce que la contre-épreuve prouve** : `einsatzbereit` **augmente** `VERFÜGBAR` (4→5), `defekt` **ne
  l'augmente pas** (4→4) — la règle du 09.08 « ce qui est cassé n'est pas disponible » tient à l'écran,
  pas seulement par un vide. Le formulaire **porte** la question : `ZUSTAND BEI RÜCKGABE *`, 5 options
  lues aux valeurs du `<select>`, bouton né `disabled: true`.
  ⚠ **La file prédisait `VERFÜGBAR 3` — c'était une erreur d'arithmétique de la ligne** (pièce comptée
  dehors ET cassée) ; l'invariant MATERIAL impose `4`, et les 4 états somment `10` au centime.
  Sonde `prompt`/`confirm` armée AVANT les suppressions, restée **VIDE**, **retirée dans le même tick**.
  Console **0** · réseau **1 605× `/rest/v1/` toutes `200`** (1 599 `GET` + **6 `PATCH`** = les 4
  écritures voulues + 2 notifs), zéro 4xx/5xx, zéro `POST`/`PUT`/`DELETE`. **Aucun code touché.**
LAST_CLOSED=**RETEST `P2` bundle `index-BMIaj4gX.js`** (tick précédent) · le RETEST `P3` en cours n'est
  fermé qu'à moitié — voir CURSOR
NEXT_DEFECT=**n264** (`n263` est NOMMÉ et en file, non corrigé — une unité atomique = un défaut)
LAST_COMMIT=voir `git log` · LAST_BUILD=**`index-BMIaj4gX.js`** · Version ID
  `c65eb804-3aa1-48d9-94f4-15ec46a4a278` · AUTH_STATE=**authentifié** (session disque, Administrator)
OPEN_RESERVES=inchangées (`materialOffen` l. 3238 · `P0` paie sous compte non-Lohn · `RESERVE (donnée)`
  `state:lohnabschluss` · `RESERVE(compte)` écriture d'un rôle · TEST 8·10·11·12·15·16·23·24·46·56③·57·58 ·
  n°240·242·245·247·249·250 · `datencenterBadge` · `heuteMonat` · limite Kraftstoff · `schichtTor` · colonne 🏠) · REOPENED_CHAINS/AXES=aucun
OPEN_RETESTS=**4**, toutes `P3` : `DEFEKT` (moitié ② seule) · **`n°263` l'`ECHTZEIT-ÜBERSICHT` nomme
  « DEFEKT » les pièces saines et perd la cassée** (famille (ii), décision d'écran) · « par Mitarbeiter »
  (un seul porteur en base) · `planNachricht`. STALE_PASSES=**aucune** · FLAKY_BLOCKERS=**aucun**
NEXT_ACTION=Finir la **moitié ②** de la ligne `DEFEKT` : `MITARBEITER-ANSICHT ▸ Alex Nguefack ▸ Material`
  ne rend AUCUNE section `ÜBERGABE AM EINSATZORT BESTÄTIGEN` (la seule Depot-Ausgabe en attente a été
  stornée au n°258) — donc **semer** une Depot-Ausgabe `P-*` (1 pièce, photo obligatoire) vers Alex
  Nguefack, la REFUSER avec `Zustand = Defekt` + `Mängel` (Pflicht), vérifier que la Rückgabe
  compensatoire porte `defekt` au Journal ET que `Bestand & Radar` dit `DEFEKT 1`, puis effacer les deux
  mouvements par le `🗑` audité et re-mesurer `10 | 6 | – | 4`.
  ⚠ À nettoyer en fin de campagne : `P-N260-PROJEKT` + son `N-001` ; rien du tick 19.08 (sol rendu).
  ⚠ Arbre : `package.json`, `package-lock.json`, `capacitor.config.json` = Capacitor/iOS de Wilfrid — jamais touchés.
