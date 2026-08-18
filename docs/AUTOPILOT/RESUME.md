PROTOCOL=v6
PHASE=P1 → **mode RETEST** (3 lignes `OPEN`, toutes `P3`)
CURSOR=**RETEST `P3` — `n°263` : l'`ECHTZEIT-ÜBERSICHT` nomme « DEFEKT » les pièces saines** (1re `OPEN`)
STATUS=✅ **TICK_CLOSED — la ligne `DEFEKT` est fermée EN ENTIER : la colonne s'allume, et le refus porte
  l'état.** Chunk `index-BMIaj4gX.js` relu au `script[src]` **avant le premier geste ET après le dernier**.
  ① **DIFFÉRENTIEL A→B→C→A′** sur `Material ▸ Bestand & Radar`, ligne `P-TEST40-Kegel` :
  **A** `10 | 6 | – | 4 | 3` → **B** (1 rendue `defekt`) `10 | 5 | 1 | 4 | 3` → **C** (1 rendue
  `einsatzbereit`, même porte, un seul champ changé) `10 | 4 | 1 | 5 | 3` → **A′** `10 | 6 | – | 4 | 3`.
  `einsatzbereit` **augmente** `VERFÜGBAR` (4→5), `defekt` **ne l'augmente pas** (4→4) : la règle du 09.08
  « ce qui est cassé n'est pas disponible » tient à l'écran, plus seulement par un vide.
  ⚠ La file prédisait `VERFÜGBAR 3` — **erreur d'arithmétique de la ligne** (pièce comptée dehors ET
  cassée) ; la conservation impose `4`, et les 4 états somment `10`.
  ② **LE SOUPÇON DE LA 2e MOITIÉ EST RÉFUTÉ PAR LA MESURE** : il fallut **semer** (aucune remise en
  attente depuis le storno du n°258). Le formulaire de refus **porte** un `<select>` d'état à 5 options,
  et `defekt` fait apparaître `Mängel beschreiben (Pflicht)`. Charnière aux deux bouts, même objet :
  AMONT `MEIN VERLAUF` de l'homme = `Zustand: defekt` (la remise d'origine disant `einsatzbereit` juste
  au-dessus, sans s'écraser) ; AVAL Journal du Lager = `defekt` ; AVAL `Bestand & Radar` =
  **`10 | 6 | 1 | 3 | 3`**. La pièce refusée pour casse **ne revient PAS dans le disponible**. Les trois
  lignes du 14.08 disent `einsatzbereit` parce que le `<select>` est resté par défaut pendant que le motif
  libre disait « Material defekt » : **saisie de campagne, pas défaut**.
  Sondes `prompt`/`confirm` armées AVANT chaque geste destructif, restées **VIDES**, **retirées** dans le
  tick. Sol rendu deux fois par le `🗑` audité. Console **0** · réseau **2 668 requêtes `/rest/v1/`,
  zéro 4xx/5xx** (15 `PATCH` + 1 `POST 201`, tous nommés). **Aucun code touché.**
LAST_CLOSED=**RETEST `P3` « `DEFEKT` n'est prouvé que par le vide »** — les DEUX moitiés · `PASS-JOUE` · `FRESH`
NEXT_DEFECT=**n264** (`n263` est NOMMÉ et en file, non corrigé — une unité atomique = un défaut)
LAST_COMMIT=voir `git log` · LAST_BUILD=**`index-BMIaj4gX.js`** · Version ID
  `c65eb804-3aa1-48d9-94f4-15ec46a4a278` · AUTH_STATE=**authentifié** (session disque, Administrator)
OPEN_RESERVES=inchangées (`materialOffen` l. 3238 · `P0` paie sous compte non-Lohn · `RESERVE (donnée)`
  `state:lohnabschluss` · `RESERVE(compte)` écriture d'un rôle · TEST 8·10·11·12·15·16·23·24·46·56③·57·58 ·
  n°240·242·245·247·249·250 · `datencenterBadge` · `heuteMonat` · limite Kraftstoff · `schichtTor` · colonne 🏠) · REOPENED_CHAINS/AXES=aucun
OPEN_RETESTS=**3**, toutes `P3` : **`n°263`** l'`ECHTZEIT-ÜBERSICHT` pousse `menge: st.imLager` (quantité
  qui EXCLUT le défectueux) sous un statut tiré du DERNIER mouvement — à l'état B elle nommait `DEFEKT`
  les 4 pièces saines et perdait la cassée ; famille (ii), `st.defekt` existe et n'est pas lu · « par
  Mitarbeiter » (un seul porteur en base) · `planNachricht`. STALE_PASSES=**aucune** · FLAKY_BLOCKERS=**aucun**
NEXT_ACTION=Traiter **`n°263`** : c'est une **décision d'écran** (comme le n°256), pas un banc — soit la
  ligne LAGER se dédouble (une ligne `verfügbar`, une ligne `defekt` portant `st.defekt`), soit son statut
  cesse de parler du dernier mouvement. Rejouer ensuite le filtre `defekt` du sélecteur de statut.
  ⚠ À nettoyer en fin de campagne : `P-N260-PROJEKT` + son `N-001` ; **le blob photo orphelin du 19.08
  01:33** (`state:fileindex` v21→22 — son mouvement porteur a été supprimé).
  ⚠ Arbre : `package.json`, `package-lock.json`, `capacitor.config.json` = Capacitor/iOS de Wilfrid — jamais touchés.
