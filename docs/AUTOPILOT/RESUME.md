PROTOCOL=v6
PHASE=P1 (TESTS 1..100)
CURSOR=**TEST 60 — QR ET ÉTIQUETTES** (`TEST-ULTIME-COMPLET.md` l. 891, § « X. MATÉRIEL »).
  ⚠ Avant lui, le BOOT trouvera **4 lignes `OPEN`** en RETEST-QUEUE → mode RETEST d'abord (P1 puis P2 puis P3×2).
STATUS=✅ **TICK_CLOSED — TEST 59 JOUÉ, `PASS-JOUE`, ET UN DÉFAUT NOMMÉ, CORRIGÉ, DÉPLOYÉ.**
  ① **CE QUI ÉTAIT FAUX (n°257)** : l'écran nommé `ECHTZEIT-ÜBERSICHT` disait
  **`AUSGABE GEPLANT`** aux **trois** positions du plan, dont les statuts réels étaient
  `nicht im Bestand` · `im Lager` · `Ausgabe in Prüfung` (lus dans l'Einsatztabelle **par la
  valeur du champ**, pas l'innerText). Il ne lisait que `m.status` — qui n'est pas le statut
  mais la **surcharge manuelle**, vide dans la vie normale.
  ② **CAUSE ISOLÉE PAR UN DIFFÉRENTIEL A→B→A′** par la porte du produit : surcharge `defekt`
  → l'aperçu affiche `DEFEKT` ; retour à `Automatisch` → `AUSGABE GEPLANT` revient.
  Production rendue à l'identique. **Famille (ii)** : `materialPlanStatus` est l'autorité,
  `materialVerlauf` la lit déjà, l'Einsatztabelle l'affiche — cet écran-là recalculait à côté.
  ③ **BALAYAGE DE FAMILLE, même commit** : l'**Ampel de clôture** (`materialOffen` comptait
  toujours `0` ⇒ Schicht « vollständig » à tort) et le **volet Material du Baustellen-Postfach**
  (`Status`/`Standort` à `—`) lisaient la même surcharge brute.
  ④ **RE-MESURE EN PRODUCTION** (chunk `index-BQ6_N5qv.js`, relu au `script[src]`) :
  `AUSGABE IN PRÜFUNG · Alex Nguefack` / `IM LAGER · Lager` / `NICHT IM BESTAND · —`.
  Témoins immobiles : `ECHTZEIT (29)`, KPI `1 · 1 · 6 · 0`, `Bestand & Radar 25 · 6 · 0 · 600,00 €`,
  `P-TEST40-Kegel 10 | 6 | – | 4 | 3`. **0 erreur console · 467× `200` sur `/rest/v1/`.**
  ⑤ **LE RESTE DU TEST 59 EST EXACT, ET RECOMPTÉ À LA MAIN** : les 28 mouvements du Journal
  donnent T12-A `4−4=0`, T12-B `26−26=0`, T12-C `20−14=6` ⇒ `draußen 6`, `verfügbar 4`,
  `LAGERWERT 5×120,00=600,00 €` — par article, par chantier (`Bericht je Baustelle`) et par
  Mitarbeiter (`EMPFÄNGER`, `zuletzt bei Alex Nguefack`).
LAST_CLOSED=**TEST 59 — Aperçu en temps réel (matériel)** · `PASS-JOUE` · défaut n°257 clos
NEXT_DEFECT=n258 (nextN = 258) — **et il a déjà un candidat nommé** : RETEST-QUEUE `P1`.
LAST_COMMIT=`852ff6e` (correctif + banc, poussé) puis le commit des registres (ce tick)
LAST_BUILD=**index-BQ6_N5qv.js** · Version ID `3d90f420-9028-4b29-aaf9-6d8955f797a9`
AUTH_STATE=**AUTHENTIFIÉ** — onglet partagé retrouvé au boot, aucun bootstrap. 3 coupures MCP
  isolées (2 outils différents), **jamais 3 de suite** → pas de drapeau BROWSER-WEDGED.
  ⚠ **ARBRE SALE, PAS LA CAMPAGNE** : `package.json`, `package-lock.json`, `capacitor.config.json`
  = travail iOS/mobile de Wilfrid. **Non touchés, non commités** — ne jamais les inclure.
OPEN_RESERVES=**4 NEUVES, toutes avec le geste exact qui les tranche** (voir RETEST-QUEUE) :
  `P1` `materialPlanStatus` compte une Übergabe **FEHLGESCHLAGEN** comme en attente (candidat n258) ·
  `P2` le volet Material du Postfach n'a pas pu être vu **rempli** (corrigé, prouvé au banc seulement) ·
  `P3` `DEFEKT` n'est exact que **par le vide** (+ un refus « Material defekt » rentre `einsatzbereit`) ·
  `P3` « par Mitarbeiter » : un seul porteur en base, l'aperçu groupe par **Baustelle**.
  · **ANCIENNES** : `P0` fermeture de la paie non jouée sous un compte non-Lohn (Wilfrid) ·
  `RESERVE(donnée)` `state:lohnabschluss`/`state:bueroabschluss` · `RESERVE(compte)` écriture d'un rôle ·
  TEST 8 · 10 · 11 · 12 · 15 · 16 · 23 · 24 · 46 · n°240 · n°242 · TEST 56 porte ③ · n°245 ·
  TEST 57 (a)(b) · TEST 58 (a)(b) · n°247 (a)(b)(c) · n°249 · n°250 · `datencenterBadge` ·
  `heuteMonat` · limite mensuelle Kraftstoff · refus de `schichtTor` · `unterkunftImpakt` multi-jours ·
  colonne 🏠 de l'Einsatztabelle.
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**4 `OPEN`** (P1, P2, P3, P3) — toutes nées du TEST 59, aucune injouable.
STALE_PASSES=aucun. Le n°257 touche `echtzeitUebersicht`, `postfachMaterial`, l'Ampel de clôture :
  aucun PASS antérieur ne s'appuyait sur ces trois lecteurs (TEST 43-47 mesuraient les mouvements QR
  et l'inventaire, tous re-joués verts ce tick comme voisins).
FLAKY_BLOCKERS=aucun. `planung.test.js` est retombé (`vi.waitFor` sur `SYNC_LOG_KEY`, l. 168) :
  **6e occurrence de la famille de contention déjà documentée** ; rejoué ISOLÉ → 18/18 en 1,73 s.
NEXT_ACTION=**RETEST `P1`** : `materialPlanStatus` — le filtre `pendingUebergabe` oublie
  `!storniert && !fehlgeschlagen && !annahme`, les trois conditions que son frère
  `echtzeitUebersicht` applique déjà (logic.js l. 622-623 vs l. 684-687). Une livraison ratée et
  déjà rentrée fige la position en « Ausgabe in Prüfung » et masque `bei Mitarbeiter`.
