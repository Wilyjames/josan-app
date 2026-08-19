PROTOCOL=v6
PHASE=P1 → **mode RETEST** (3 lignes `OPEN` : une `P2` neuve, deux `P3`)
CURSOR=**RETEST `P2` — le bundle neuf `index-43JwmQQ0.js` doit rendre ce qui passait** (1re `OPEN` par priorité)
STATUS=✅ **TICK_CLOSED — défaut `n°263` CORRIGÉ, DÉPLOYÉ ET RE-JOUÉ À L'ÉCRAN.** Chunk
  `index-43JwmQQ0.js` (Version `1bfbc438-9184-4a18-b8f2-78302f6cf768`) relu au `script[src]` AVANT le
  premier geste ET après le dernier.
  ① **DÉCISION : la ligne LAGER se DÉDOUBLE** — motif : `defekt` est déjà un état à lui seul partout
  ailleurs (colonne `DEFEKT` de `lagerInventar`, un des neuf états de `bestandsLage`) ; l'aperçu était
  le seul lecteur à le replier dans le libellé du disponible. 2e branche prise AUSSI : chaque ligne
  date de SON propre dernier mouvement (un retour cassé ne change pas `imLager`).
  ② **DIFFÉRENTIEL A→B→C→A′** : **B** (1 rendue `defekt`) → `1 defekt (19.08)` **+** `4 zurück im
  Lager (18.08)` + `5 zugewiesen` = **10** (avant : UNE ligne `4 … DEFEKT`, somme **9**) ; **le filtre
  `defekt` rend UNE seule ligne, à `1`** — la conséquence que la file nommait ; **C** (1 rendue
  `einsatzbereit`) → `5 zurück im Lager` **et la ligne `1 defekt` TIENT** (avant, le mot disparaissait
  avec le dernier mouvement) ; **A′** sol rendu par le `🗑` audité (cible nommée, motif obligatoire).
  ③ **AUTORITÉ UNIQUE aux deux états** : `Bestand & Radar` `10|5|1|4|3` puis `10|4|1|5|3` = les lignes.
  ④ **FAMILLE (ii) balayée** : 11 autres lecteurs d'`artikelStand` relus un par un, tous affichent
  `imLager` sous le libellé littéral « im Lager » ; `materialPlanStatus` et `materialDokumentVerlauf`
  dérivent d'UN mouvement mais leur ligne EST ce mouvement (hors famille). **Une occurrence, corrigée.**
  Banc `n263` **11/11 à deux étages** (rouge-avant **10/11**), `eslint` 0, suite **521 fichiers / 8 038
  verts** (2e passage, au calme). Console **0** · réseau **1 315× `/rest/v1/` toutes `2xx`**, **6
  écritures nommées**. Témoins immobiles : `25 · 6 · 0 · 600,00 €`, `ECHTZEIT (29)`, KPI `1 · 1 · 6 · 0`.
LAST_CLOSED=**`n°263`** · `PASS-JOUE` · `FRESH` — et la ligne `DEFEKT` du 19.08 01:36, restée `OPEN`
  par inadvertance dans sa cellule d'état, est remise à `CLOSED` · NEXT_DEFECT=**n264**
LAST_COMMIT=voir `git log` · LAST_BUILD=**`index-43JwmQQ0.js`** · Version ID
  `1bfbc438-9184-4a18-b8f2-78302f6cf768` · AUTH_STATE=**authentifié** (session disque, Administrator)
OPEN_RESERVES=inchangées (`materialOffen` l. 3238 · `P0` paie sous compte non-Lohn · `RESERVE (donnée)`
  `state:lohnabschluss` · `RESERVE(compte)` écriture d'un rôle · TEST 8·10·11·12·15·16·23·24·46·56③·57·58 ·
  n°240·242·245·247·249·250 · `datencenterBadge` · `heuteMonat` · limite Kraftstoff · `schichtTor` ·
  colonne 🏠) **+ 2 neuves** : `bestandsLage`/`lageVon` au banc, écran `📉 Lage & Analyse` non ouvert ·
  REOPENED_CHAINS/AXES=aucun
OPEN_RETESTS=**3** : **`P2` bundle `index-43JwmQQ0.js`** (Lohn-Monat, Kraftstoff, Projekte, Postfach —
  non rouverts ce tick ; aucun n'est atteignable depuis `echtzeitUebersicht`) · `P3` « par Mitarbeiter »
  (l'aperçu nomme UN porteur pour deux — IDENTITY mesuré, non corrigé) · `P3` `planNachricht`.
  STALE_PASSES=**aucune** · FLAKY_BLOCKERS=**aucun** (8e occurrence de contention consignée : 4 rouges
  à 136 s, 0 à 63 s, même arbre — disculpée par 4 passages)
NEXT_ACTION=Traiter la `P2` : rouvrir les quatre écrans nommés sur le chunk neuf et citer leurs valeurs.
  Puis « par Mitarbeiter » — **décision d'écran** avant tout banc (`meinMaterial` porte déjà la vérité
  par personne). ⚠ Nettoyage de fin : `P-N260-PROJEKT` + `N-001` ; blob photo orphelin du 19.08 01:33.
  Ce tick n'a créé AUCUN objet résiduel (sol rendu, 0 blob). ⚠ Arbre : `package.json`,
  `package-lock.json`, `capacitor.config.json` = Capacitor/iOS de Wilfrid — jamais touchés.
