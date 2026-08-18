PROTOCOL=v6
PHASE=P1 (TESTS 1..100)
CURSOR=**TEST 59 — APERÇU EN TEMPS RÉEL** (`TEST-ULTIME-COMPLET.md` l. 883, § « X. MATÉRIEL »).
  ✅ La file RETEST est **VIDE** (0 ligne `OPEN`) : le mode au prochain boot est **TESTS**.
STATUS=✅ **TICK_CLOSED — RETEST P3 tranché à l'écran ; il a livré le DÉFAUT n°256, corrigé et prouvé.**
LAST_CLOSED=**RETEST P3 « `auslaufend` n'est lu par aucun écran » → n°256 — le KPI ne comptait qu'une moitié du fait.**
  ① **LA MESURE A RETOURNÉ LA QUESTION.** La file demandait : un écran la lit, ou elle
  disparaît. Avant d'écrire une ligne, les trois onglets du module se contredisaient —
  KPI `VERTRÄGE: FRIST IM BLICK` = **0** ; 12 cm plus bas `VERTRAG ENDET ·
  P-TEST51-FRIST-NAH: Vertrag endet in 28 Tagen (2026-09-15)` ; fiche de la même maison
  `AKTIV · 📄 Vertrag 2026-06-01 → 2026-09-15`. La valeur n'était pas seulement morte :
  **son absence faisait mentir un chiffre.**
  ② **LA CAUSE** : les 3 Verträge sont `BEENDET` (bis 2026-08-18) ⇒ `vertragsAlarm`
  (qui parcourt la collection) rend `[]` ; or `verschwendung` n'écrit sa ligne que pour
  `quelle === "fiche"` (l. 302), **exprès** pour ne pas la doubler. Les deux moitiés se
  complètent dans le PANNEAU ; le KPI n'en lisait qu'une. `impakt.auslaufend` **était
  déjà** la liste complète (les deux sources, par l'autorité n°253/254).
  ③ **DÉCISION : un écran la lit** — motif : le KPI promet le fait par son propre titre
  et le contredisait sur le même écran. Balayage de famille : `unterkunftImpakt` ne
  recopie plus l'arithmétique du terme (il appelle `vertragsHinweis`), et le total sort
  du JSX pour devenir `fristenImBlick`, écrit une seule fois.
  ④ **DIFFÉRENTIEL A→B→C→A′** par la porte du produit (`⏰ Vertragswarnung`) : `60`→KPI
  **1** · `27`→**0** et la ligne du panneau DISPARAÎT (`8→7`) · `28` (borne exacte)→les
  deux REVIENNENT · `60` rendu → sol identique. **Même frontière ET même `≤` inclusif**,
  pas seulement un nombre partagé.
  ⑤ **MONEY** : `MIETE GESAMT 2300,00 €` · `LEERSTAND 2300,00 €` · `KAPAZITÄT 1/14` ·
  `OPTIMIERUNG (7)` immobiles aux 4 états. **Le panneau n'a gagné aucune ligne.**
  ⑥ **0 erreur console · 1 241 requêtes `/rest/v1/`, toutes `200`.** Banc `n256` **12/12**
  à deux étages, rouge-avant **1/12** au message exact de la mesure (`expected +0 to be 1`).
NEXT_DEFECT=n257 (nextN = 257)
LAST_COMMIT=`(ce tick)` — voir git log
LAST_BUILD=**index-DUeums3w.js** · Version ID `b044c557-9700-412c-8a86-fdbdc972ab1e`
AUTH_STATE=**AUTHENTIFIÉ** — onglet retrouvé, aucun bootstrap. Un timeout et deux
  transport drops sur `browser_evaluate`, **jamais 3 de suite** (`browser_tabs` a répondu
  entre-temps) → pas de drapeau BROWSER-WEDGED.
  ⚠ **MIGRATIONS — LE SUPERVISEUR A ESSAYÉ ET ÉCHOUÉ À 15:35, PUIS WILFRID A RÉPARÉ LA
  PORTE À 15:37.** Log : `Migrations : ECHEC_MIGRATION` (exit 7) sur
  `20260806000000_app_state_version_cas.sql` — **erreur JSON, pas Postgres** : PS 5.1
  envoyait le corps en Latin-1 et le premier accent (le tiret cadratin ligne 2) cassait
  le JSON chez l'API. **PRODUCTION INTACTE** (« 0 deja appliquee(s) avant celle-ci »,
  BEGIN/COMMIT annulé). Statut hors nomenclature ⇒ enregistré, tick poursuivi sans
  migrations, aucun contournement inventé. Wilfrid a corrigé lui-même (`7969dba`, envoi
  en OCTETS UTF-8) — **poussé par ce tick**. **CONSÉQUENCE POUR LE PROCHAIN WORKER** :
  la porte devrait passer, **5 migrations sont EN ATTENTE**
  (`app_state_version_cas`, `app_state_rls`, `rolle_unterkunft_fg_pm`,
  `rolle_zuordnung_drei_neue`, `app_state_lohn_rollen`) ; si `MIGRATION-FRAICHE` apparaît,
  la vérification écran+console **un par un** est le PREMIER travail du tick.
OPEN_RESERVES=TEST 8 · 10 · 11 · 12 · 15 · 16 (semis P-* à faire) · 23 · 24 · 46 · n°240
  · n°242 · TEST 56 porte ③ · n°245 · TEST 57 (a)(b) · TEST 58 (a)(b) · n°247 (a)(b)(c)
  · n°249 · n°250 `wiederherstellen` sans bouton à son nom · `datencenterBadge` lu par
  aucun écran · `heuteMonat` RESERVE(écran) · limite mensuelle Kraftstoff RESERVE(écran)
  · refus de `schichtTor` non observable · `unterkunftImpakt` multi-jours RESERVE(écran)
  · **NOUVEAU** colonne 🏠 de l'Einsatztabelle non rouverte au n°256 (code intact, jouée
  au tick précédent, accord colonne↔KPI prouvé au banc sur 7 fenêtres × 2 maisons).
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**aucun** — la dernière ligne `OPEN` (`P3 auslaufend`) est CLOSED par le n°256.
STALE_PASSES=aucun. Le n°256 ne touche que `unterkunft/logic.js` et `UnterkunftUebersicht`;
  leurs consommateurs (KPI ×3, panneaux) ont été re-mesurés dans le même tick.
FLAKY_BLOCKERS=aucun. Une ligne `EXPLIQUÉ` ajoutée : suite complète rouge sous charge
  (8 puis 9 FAIL, ensembles DIFFÉRENTS, presque tous des timeouts 5 s) — **7 945/7 946 à
  `--testTimeout=25000`**, et les 7 fichiers rejoués seuls font 68/68. Listes complètes
  relues : aucun vrai échec caché.
NEXT_ACTION=**TEST 59 — Aperçu en temps réel** (`TEST-ULTIME-COMPLET.md` l. 883).
