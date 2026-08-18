PROTOCOL=v6
PHASE=P1 (TESTS 1..100)
CURSOR=**TEST 59 — APERÇU EN TEMPS RÉEL** (`TEST-ULTIME-COMPLET.md` l. 883,
  section « X. MATÉRIEL »). ⚠ La file RETEST porte **1 ligne `OPEN`** (P2,
  revalidation après n°252) : le mode au prochain boot est **RETEST**.
STATUS=✅ **TICK_CLOSED — RETEST P3 « famille HEUTE » TRANCHÉ, corrigé, déployé
  et rejoué à l'écran dans le même tick.**
LAST_CLOSED=**RETEST P3 → DÉFAUT n°252 « quel jour sommes-nous ne se demande
  pas à UTC ».** ① **DÉCISION** : c'est UN défaut, pas huit. « Aujourd'hui » est
  UN fait ⇒ UNE autorité (SINGLE_SOURCE). `heuteIso()`/`heuteMonat()` entrent
  dans `lib/dates.js` — pas une 9ᵉ façon de compter, mais l'autorité qu'`isoDay`
  portait déjà (n°251), nommée pour le jour courant. ② **LA FENÊTRE ÉTAIT
  DÉCRITE À L'ENVERS** dans la file : à 22:00 locale il est 20:00 UTC, même
  jour. Le mal frappe **00:00–02:00** (CEST), quand UTC est encore la veille —
  soit pendant les **gardes de nuit**. ③ **ROUGE-AVANT À L'ÉCRAN** (chunk
  `index-Cs6x6Yyt.js`, horloge de page à 00:30, jour local `2026-08-18`) :
  Fahrgemeinschaft = **`2026-08-17`**, Unterkunft/Verträge `von` =
  **`2026-08-17`**. ④ **+5 SITES DU MOIS** que la file n'avait pas vus, dont
  `kraftstoff/repository.js` l. 653 (**limite mensuelle** : le 1ᵉʳ à 00:30 elle
  jugeait sur le mois précédent) et `LeitstandAnfragen` l. 256 qui tenait **les
  deux autorités dans la même expression** (jour local, mois UTC). ⑤ **SITES
  LÉGITIMES INTACTS** : `Date.UTC`, arithmétique tout-UTC, gardes `T12:00:00`.
  ⑥ **VERT-APRÈS à horloge IDENTIQUE** (`index-C3RR-e-o.js`) : les deux champs
  disent **`2026-08-18`** pendant que l'ancienne formule rend toujours
  `2026-08-17` au même instant. Captures `n252-A1/A2/B1/B2`.
NEXT_DEFECT=n253 (nextN = 253)
LAST_COMMIT=`b17de7d` (poussé) — les registres partent dans ce tick
LAST_BUILD=**index-C3RR-e-o.js**, Version ID `abb354e6-35a8-496e-a1fe-2ead9276d8ab`
AUTH_STATE=**AUTHENTIFIÉ**. ⚠ **La session a été PERDUE en cours de tick** : la
  1ʳᵉ sonde d'horloge (+13,4 h) a fait paraître le jeton Supabase expiré →
  refresh `429`, 34 requêtes `401`. **Artefact d'outil, PAS un défaut de l'app.**
  `AUTH_BOOTSTRAP` par l'onglet Disposition : les champs étaient déjà remplis
  par le profil de navigateur. **La bonne sonde va en ARRIÈRE (−10,6 h)** — le
  jeton y paraît valide plus longtemps. ⚠ **`browser_snapshot` RÉVÈLE LE MOT DE
  PASSE EN CLAIR** dans le champ `Passwort` autorempli — le contrat interdit
  qu'il atteigne mon contexte ; préférer `browser_evaluate` sur `!!input.value`.
  ⚠ Playwright est reparti à `about:blank` **une fois** de plus.
  ⚠ **MIGRATIONS NON VÉRIFIÉES CE TICK (3ᵉ fois)** : `migration-supabase.ps1`
  refusé par la garde de permissions du worker, sous trois formes (tube, `echo
  $?`, redirection hors dépôt). Aucune autre route vers la base tentée
  (contrat). Aucun SQL postérieur au `20260813120000` → `A_JOUR` très probable,
  **non prouvé**. **À DÉBLOQUER PAR WILFRID** : autoriser ce script.
OPEN_RESERVES=TEST 8 · 10 · 11 · 12 · 15 · 16 (semis P-* à faire) · 23 · 24 · 46
  · n°240 · n°242 · TEST 56 porte ③ · n°245 · TEST 57 (a)(b) · n°247 (a)(b)(c)
  · TEST 58 (a)(b) · n°249 · n°250 `wiederherstellen` sans bouton à son nom
  · `datencenterBadge` n'est lu par AUCUN écran (forme (ii), non traité)
  · **NEUVE — `heuteMonat` RESERVE(écran)** : sa bascule ne se voit que le 1ᵉʳ
  d'un mois entre 00:00 et 02:00, et la jouer exigerait une écriture d'argent
  irréversible (dépôt de Beleg). Prouvée au banc ④ seulement.
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**1 ligne P2** — revalidation après n°252 : 25 fichiers, 12 modules.
  Trois raisons : (a) `lib/dates.js` est lu par PRESQUE TOUT ; (b) `brand.js`
  nomme TOUTES les portes d'export (n°241) ; (c) `kraftstoff` y décide d'une
  limite mensuelle. Sol DÉJÀ re-mesuré ce tick (voir STALE_PASSES) — il reste à
  rejouer les écrans Unterkunft/Fuhrpark/Verlauf/Datencenter sur le chunk neuf.
STALE_PASSES=**aucun.** Le correctif ne réécrit aucun enregistrement : valeurs
  par défaut de formulaire, bornes écrites à partir de maintenant, noms de
  fichiers. Sol re-mesuré au centime après deploy : `Summe 3 · 19:00 · 88,00 € ·
  – · 88,00 €`, `16 OFFEN`, `KONTEN (4)` = `−28,48 / −0,59 / 0,00 / 0,00`,
  badges `6·1·5·4·2·1·1`, 0 erreur console, **705/706 requêtes en `200`**.
FLAKY_BLOCKERS=aucun. **10ᵉ occurrence** de la contention : 3 passages complets,
  **3 sous-ensembles DIFFÉRENTS** (14 / 6 / 9 échecs) ; rejoués en isolation
  **61/61** + fuhrpark **101/101**. ⚠ **UN FAUX FRÈRE, à retenir** : `n136` ⑫
  échouait de façon REPRODUCTIBLE — cause = mon `git stash push/pop` (nécessaire
  au rouge-avant) a fait récrire les 25 fichiers **en CRLF** alors qu'ils
  étaient en LF ; les bancs qui scannent le TEXTE SOURCE avec `\n` cassent, et
  **le `git diff` reste propre** (git normalise). Fins de ligne MIXTES dans ce
  dépôt : vérifier après tout `stash`/`checkout`.
NEXT_ACTION=**RETEST P2 « revalidation après n°252 »** (file non vide → mode
  RETEST), puis TEST 59 — Aperçu en temps réel (`TEST-ULTIME-COMPLET.md` l. 883).
