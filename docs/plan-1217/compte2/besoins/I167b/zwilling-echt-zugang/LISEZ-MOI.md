# BESOIN I167b · zwilling-echt-zugang — pour le compte 1

**Pourquoi.** `src/modules/v2/ansicht/zwilling/V2Zwilling.jsx` est du code du compte 1 (blame : 386 lignes REPRISE, 5 lignes COMPTE2).
Avec `concept:v2_echte_daten_1217` AN, `V2Szenarien` ne rend que « Szenarien · nicht gelesen », et `BueroEcht` / `StrategieEcht` (`concept:v2_zwilling_echt_1218`) deviennent inatteignables. Constat : banc allumage-21 ④.
Cela bloque §8.5, §10.3 et §11.2.

**Le patch.** `01-V2Zwilling-echt-zugang.patch` : 2 lignes modifiées, 2 ajoutées, 0 CSS.
- Il importe `echtZugangDazu` depuis le nouveau fichier compte 2 `echtZugang.jsx` (déjà livré sur la branche).
- Il enveloppe l'élément de la branche `kopieGesperrt()` : `echtZugangDazu(<section …><OhneKopie was="Szenarien" /></section>, { Strategie: StrategieEcht })`.
- Clé `fix:v2_zwilling_echt_zugang_1219` AUS → l'élément lui-même, donc l'écran est identique à l'octet.

**Appliquer.** `git apply docs/plan-1217/compte2/besoins/I167b/zwilling-echt-zugang/01-V2Zwilling-echt-zugang.patch`. Le `--check` est vert sur la tête 9deee3f0dd.

**Preuve, rejouée patch POSÉ puis NON posé, en UTC et en Europe/Berlin :**
- `src/__tests__/c2-seul-zwilling-echt-zugang-1219/echt-zugang.test.jsx` : 15/15 ;
- `src/__tests__/c2-seul-allumage-21-1219/allumage-21.test.jsx` : 132/132 (131 + le test PAIE_NAME de la règle C1 07:44Z).
