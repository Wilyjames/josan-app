PROTOCOL=v6
PHASE=P1 (TESTS 1..100)
CURSOR=**TEST 59 — APERÇU EN TEMPS RÉEL** (`TEST-ULTIME-COMPLET.md` l. 883,
  section « X. MATÉRIEL »). ⚠ La file RETEST porte **1 ligne `OPEN`** (la `P2`
  « revalidation après le n°254 ») : le mode au prochain boot est **RETEST**.
STATUS=✅ **TICK_CLOSED — RETEST P3 tranché ⇒ DÉFAUT n°254, corrigé, déployé, joué.**
LAST_CLOSED=**n°254 — la colonne 🏠 de l'Einsatztabelle lisait encore la FICHE.**
  ① **LA QUESTION DE LA FILE** : « la bulle passe par l'autorité, ou disparaît avec le
  module ? » **Tranché : elle passe par l'autorité.** Ses deux objections sont tombées
  par la mesure — la portée coûte UNE ligne (`PlanEdit` tenait déjà `useQuery`, et la clé
  `["unterkunft","vertraege"]` est **celle du module** : même cache, pas de 2ᵉ source),
  et une infobulle **se mesure** (`select.title` est du DOM ; la leçon n°149 dit qu'elle
  ne suffit pas à INFORMER, pas qu'elle est immesurable).
  ② **AUTORITÉ** : Wortlaut 06.08 « on doit savoir … **si c est abgelaufen** ». Famille
  **(ii)**, balayage clos en un commit : hors module/tests, `vertragsEnde` n'était plus lu
  que là (`MaUnterkunftPanel` n'affiche que la Belegung).
  ③ **CE QUE ÇA COÛTAIT** : une maison dont le contrat finit dans **28 jours** ne disait
  RIEN — sa fiche annonce `2026-12-31`, à 135 jours, hors fenêtre de 60. Faux négatif :
  un homme logé sous un contrat qui n'existe plus.
  ④ **DIFFÉRENTIEL A→B→C→A'** (Kasten `P-TEST17-STORNO`, Do 20.08, les 2 hommes) :
  A `2026-12-31` sans alerte → **B identique au caractère près** (le repli tient) →
  **C** contrat P-* contredisant la fiche ⇒ **`2026-09-15` + `⚠ Vertrag endet in 28 Tagen`**
  → A' rendu. `Zeitraum` (la Belegung) n'a jamais bougé.
  ⑤ **CHARNIÈRE AUX DEUX BOUTS** : amont FRISTEN `TEILBELEGT — endet in 28 Tagen
  (2026-09-15)` = aval colonne 🏠 ; KPI `0→1→0`, `FRISTEN (8)→(9)→(8)`.
  ⑥ **NON-DÉFAUT NOMMÉ** : `MIETE GESAMT 2300,00 €` immobile pendant que la carte passe à
  `1,00 €` — mesuré 2× puis **expliqué** : le Soll se sonde au **15**, le contrat commence
  le **18**. Aucune ligne de file ouverte.
  ⑦ Sol `Summe 3 · 19:00 · 88,00 €` · **0 erreur console · 1478/1478 `/rest/v1/` en `200`**.
  Banc `n254` **16/16** à deux étages, **rouge-avant 11/16 dont les 5 KETTE**.
NEXT_DEFECT=n255 (nextN = 255)
LAST_COMMIT=`135b6b5` — poussé sur origin/v2-socle
LAST_BUILD=**index-0WhD2wZH.js** — Version ID `72f2568d-ac4f-458b-9094-3789dfc0fa62`
AUTH_STATE=**AUTHENTIFIÉ** — onglet retrouvé sur disque, aucun bootstrap. Un seul timeout
  Playwright du tick (`browser_take_screenshot`, rejoué OK) : jamais 3 → pas de drapeau.
  ⚠ **MIGRATIONS NON VÉRIFIÉES (7ᵉ fois)** : `migration-supabase.ps1` de nouveau refusé par
  la garde de permissions du worker (« This command requires approval »). Aucune autre route
  vers la base tentée (contrat). **À DÉBLOQUER PAR WILFRID.**
  ⚠ **TRAVAIL HUMAIN DANS L'ARBRE, NON TOUCHÉ** : `package.json`, `package-lock.json`,
  `capacitor.config.json` — commit par chemins explicites.
OPEN_RESERVES=TEST 8 · 10 · 11 · 12 · 15 · 16 (semis P-* à faire) · 23 · 24 · 46
  · n°240 · n°242 · TEST 56 porte ③ · n°245 · TEST 57 (a)(b) · n°247 (a)(b)(c)
  · TEST 58 (a)(b) · n°249 · n°250 `wiederherstellen` sans bouton à son nom
  · `datencenterBadge` n'est lu par AUCUN écran (forme (ii), non traité)
  · `heuteMonat` RESERVE(écran) · limite mensuelle Kraftstoff RESERVE(écran)
  · refus de `schichtTor` non observable depuis un écran (profondeur de défense)
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**1 ligne** — `P2` **revalidation après le n°254** : un `useQuery` de plus dans
  `PlanEdit` (le plus gros composant), façade `unterkunft/index.js` élargie de 3 exports, et
  **deux copies volontaires** de l'arithmétique du reste en jours (`verschwendung` l. 269,
  `unterkunftImpakt` l. 465) à vérifier non divergentes. À jouer : Wochen-Übersicht,
  Wochenbilanz, panneau Planungsqualität, et une semaine SANS Unterkunft assignée.
STALE_PASSES=aucun.
FLAKY_BLOCKERS=aucun blocage. Re-mesuré ce tick : suite complète **6 fichiers rouges SOUS
  CHARGE**, **tous verts rejoués isolément (94/94)** ; aucun ne touche l'Unterkunft. **Règle :
  ne jamais déclarer défaut un échec de suite complète sans l'avoir rejoué isolément.**
NEXT_ACTION=**RETEST P2 « revalidation après le n°254 »**, puis **TEST 59 — Aperçu en temps
  réel** (`TEST-ULTIME-COMPLET.md` l. 883).
