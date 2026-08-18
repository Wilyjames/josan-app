PROTOCOL=v6
PHASE=P1 (TESTS 1..100)
CURSOR=**TEST 59 — APERÇU EN TEMPS RÉEL** (`TEST-ULTIME-COMPLET.md` l. 883,
  section « X. MATÉRIEL »). ⚠ La file RETEST porte encore **1 ligne `OPEN`** (la `P3`
  `legacy/App.jsx`) : le mode au prochain boot est **RETEST**.
STATUS=✅ **TICK_CLOSED — RETEST P2 « revalidation après le n°253 » joué, PASS-JOUE.**
LAST_CLOSED=**RETEST P2 — le Statistiker enfin rouvert à l'écran.** Aucun code touché.
  ① **LES DEUX BOUTS, ÉTAT A** : amont `MIETE GESAMT 2300,00 €`, KPI `0`, `FRISTEN (8)`,
  dettes `800 — 2026-08` · `1500 — 2026-06/07/08` · `1000 — 2026-08` ; aval
  (Kosten-Zuordnung) **cinq** positions nommées mois par mois = `3300,00 €`, et
  `T12-B 1500,00 €` · `Summe SONSTIGE 2500,00 €` · `Summe KOSTEN 20308,36 €`.
  **Même jeu de mois des deux côtés, au centime** — ce que la ligne demandait.
  ② **CE N'ÉTAIT PAS SUFFISANT** : sans contrat dans la collection, l'ancien code et le
  neuf rendent le même chiffre. Donc **différentiel** : contrat P-* créé à l'écran
  (`P-N254-RETEST-VERMIETER`, `1,00 €/MONAT`, `2026-06-01 → 2026-07-31`) pour mettre les
  deux autorités en désaccord exprès.
  ③ **B — LE STATISTIKER SUIT LE CONTRAT** : 4 positions au lieu de 5, `FRIST-NAH ·
  2026-08` **disparue**, les deux autres à `1,00 €` ; amont `2,00 €` = aval `1+1`.
  `T12-B 1500,00 € → 2,00 €`, `Summe KOSTEN → 18810,36 €`, **Δ = 1498,00 € = 1500 − 2** :
  MONEY tient, rien n'a reparu ailleurs (7 témoins immobiles).
  ④ **A' rendu chiffre par chiffre** par `⏹ Vertrag beenden` — sonde `prompt`/`confirm`
  armée AVANT le geste, **restée vide** ; `Beenden` né `disabled` sans motif (n°239).
  ⑤ Sol `Lohn-Monat 3 · 19:00 · 88,00 €` · **0 erreur console · 3067/3067 `/rest/v1/` en
  `200`**. ⑥ Passage : la paire KPI `0` / `endet in 28 Tagen` est **voulue** (verschwendung
  = voix des maisons SANS contrat) ; `VON` pré-remplit `2026-08-18` — le n°252 tient.
NEXT_DEFECT=n254 (nextN = 254 — aucun défaut trouvé ce tick)
LAST_COMMIT=`434e5ab` — les registres de CE tick partent juste après
LAST_BUILD=**index-BzHGVGly.js** (inchangé — aucun code touché, donc aucun déploiement)
AUTH_STATE=**AUTHENTIFIÉ** — session retrouvée sur disque, aucun bootstrap.
  ⚠ Playwright reparti à `about:blank` **2 fois en cours de tick** (6ᵉ et 7ᵉ), plus un
  `Browser is already in use for …browser-profile` et une socket fermée : re-naviguer a
  suffi à chaque fois, la session survit. Jamais 3 timeouts consécutifs → pas de drapeau.
  ⚠ **MIGRATIONS NON VÉRIFIÉES (6ᵉ fois)** : `migration-supabase.ps1` de nouveau refusé
  par la garde de permissions du worker (« This command requires approval »), y compris
  sans tube. Aucune autre route vers la base tentée (contrat). **À DÉBLOQUER PAR WILFRID.**
  ⚠ **TRAVAIL HUMAIN DANS L'ARBRE, NON TOUCHÉ** : `package.json`, `package-lock.json`,
  `capacitor.config.json` — laissés tels quels, commits par chemins explicites.
OPEN_RESERVES=TEST 8 · 10 · 11 · 12 · 15 · 16 (semis P-* à faire) · 23 · 24 · 46
  · n°240 · n°242 · TEST 56 porte ③ · n°245 · TEST 57 (a)(b) · n°247 (a)(b)(c)
  · TEST 58 (a)(b) · n°249 · n°250 `wiederherstellen` sans bouton à son nom
  · `datencenterBadge` n'est lu par AUCUN écran (forme (ii), non traité)
  · `heuteMonat` RESERVE(écran) · limite mensuelle Kraftstoff RESERVE(écran)
  · `legacy/App.jsx` l. 3575-3581 (infobulle 🏠, en file `P3`)
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**1 ligne** — `P3` **`legacy/App.jsx` l. 3575-3581** : l'infobulle de la
  colonne 🏠 lit encore `u.vertragsEnde`. Sans effet sur l'argent (juste pour toute
  maison sans contrat), et `vertraege` n'est pas en portée dans le monolithe.
STALE_PASSES=aucun. La ligne P2 qui portait les preuves touchées par le n°253 est CLOSE.
FLAKY_BLOCKERS=aucun blocage. Rappel du fait consigné le 18.08 : la suite complète est
  rouge SOUS CHARGE et le jeu d'échecs change à chaque tour (timeouts 5000 ms) ; tous
  verts rejoués isolément. **Règle : ne jamais déclarer défaut un échec de suite complète
  sans l'avoir rejoué isolément.** Voir FLAKY.md. Aucun banc lancé ce tick (aucun code
  touché).
NEXT_ACTION=**RETEST P3 `legacy/App.jsx` l. 3575-3581** (trancher : la bulle passe par
  `vertragsZeitraum` quand le monolithe recevra les contrats, ou cette lecture disparaît
  avec le module), **puis TEST 59 — Aperçu en temps réel** (l. 883).
