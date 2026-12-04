## G1-bis (`zwilling:rejeu_global_1204`) : corrigé et poussé

Le banc ③ (CPU ×4, volume réel) est vert 5 fois de suite avec le code livré : 0 tâche ≥ 50 ms à chaque mesure.

**SHA poussé :** `f20ec4792` sur `m10/zw-rejeu-global-2-1204`. C'est la base G1 de M3 + la prod `5a569445d`, plus un commit. `git merge-tree --write-tree origin/m3/train14-1204 HEAD` est propre (code de sortie 0, arbre `dbed41ab2`).

### Avant / après (③, CPU ×4)
- **Avant**, reproduit seul sous verrou : rouge. Frist : max 58 ms (2 tâches ≥ 50 ms). Stufe : max 58 ms (1 tâche).
- **Pendant la correction**, avec une tranche de 6 ms (version intermédiaire, non livrée) : un passage sur trois a encore donné 57 ms. Le diagnostic (trace Chromium, 28 essais à froid) montre un ramasse-miettes de V8 de 10 à 43 ms qui tombe dans une tranche, et une fois une tâche de 93 ms.
- **Après**, tranche de 4 ms, 5 passages complets du banc : max 0 ms à chaque mesure (frist, stufe, paliers + Abbrechen), soit 0 tâche ≥ 50 ms.
  - Frist affichée : 1,1 à 1,6 s.
  - Stufe, avec « avant » en mémoire : 0,6 à 0,9 s.
  - Abbrechen jusqu'au message : 120 à 189 ms.
- **Marge** : un essai hors banc avec la tranche de 6 ms donnait aussi 0 tâche ≥ 50 ms à CPU ×6 et ×8. Un diagnostic de 12 chargements à froid avec la tranche de 4 ms a donné 0 tâche longue.
- **Risque restant** : le ramasse-miettes de V8 dépend de la charge de la machine et ne se contrôle pas depuis la page. Sur une machine très chargée, une tâche ≥ 50 ms reste possible, mais beaucoup moins probable qu'avant.
- **Coût** : environ 10 % de temps total en plus sur Frist (1,4 s avant, 1,1 à 1,6 s après).

### Cause des tâches longues
1. **Pas du générateur trop gros.** Mesures à CPU ×4 :

| Étape | Durée d'un seul tenant |
|---|---|
| `historie` du modèle | 25 à 36 ms |
| Mise en place de `rejoueSchritte` | 24 à 39 ms, puis 14 à 24 ms |
| `summieren` | 10 à 15 ms |
| Calendrier à froid | 14 ms |
| Tri des étapes observables, `verlaufMit` | quelques ms à plus de 20 ms |

   Une tranche de 12 ms + un de ces pas + un ramasse-miettes dépassait 50 ms.

2. **Rendu React synchrone.** Le clic sur « Simulieren » et l'affichage du résultat redessinaient toute la carte dans une seule tâche : 18 à 30 ms à ×4, plus le style et la mise en page.

### Correction
Les sorties sont identiques à l'octet.
- **Modèle** `src/lib/zwilling/reglerSimulation.js` : `historie` et `summieren` deviennent des générateurs, avec les mêmes lignes. `historie()` et `summieren()` les déroulent d'un tenant, donc le résultat ne change pas.
- **Jumeau rapide** `src/lib/zwilling/reglerSimulationSchnell.js` :
  - nouvelle préparation fine `vorbereitenFeinSchritte`, utilisée seulement par `rejoueZerlegt` : filtres par 200 lignes, chaque tri à part ;
  - une marque `fein` fait céder aussi la mise en place et la sortie de `rejoueSchritte` toutes les 200 lignes. Sans cette marque, les autres chemins gardent la même suite de pas qu'hier.
- **`src/modules/tagesbericht/rejeuGlobal.js`** : `verlaufMitSchritte` (= `verlaufMit`, par tranches), recalcul des Fristen par 200 lignes, comparaison par 250 gestes.
- **Pilote** `src/modules/zwillingRechner/rejeuGlobalRechner.js` : tranche de 4 ms (au lieu de 12). La main est rendue par `MessageChannel`, ce qui évite le plancher de 4 ms des `setTimeout` imbriqués. La barre de progression est mise à jour au plus toutes les 100 ms.
- **Carte** `src/modules/tagesbericht/components/NetzRegelTest.jsx`, sous la clé seulement :
  - tous les changements d'état du global passent par `startTransition` (React dessine par morceaux de 5 ms) : Simulieren, résultat, Abbrechen, Verwerfen ;
  - le clic ne dessine plus rien en synchrone et lit l'Änderung à la tâche suivante ;
  - le rapport est découpé en trois composants mémorisés (`GlobalKopf`, `GlobalAblaeufe`, `GlobalGrenzen`), avec les mêmes éléments dans le même ordre ;
  - la liste des autres Abläufe reste repliée à 8.
- **Fiche** `docs/schalter/zwilling-rejeu-global-1204.md` complétée.

Aucune borne relevée, rien écrit en base, aucune migration. Diagnostics temporaires supprimés, worktree de vérification retiré.

### Bancs
| Banc | Résultat |
|---|---|
| zwilling-rejeu-global-1204-browser (×5, code livré) | 3/3 à chaque passage |
| zwilling-rejeu-global-1204-aus | 2/2 |
| zwilling-rejeu-global-1204-gleich | 21/21 |
| zwilling-rejeu-global-1204 (carte) | 5/5 |
| zwilling-rejeu-reglage-1203 | 22/22 |
| zwilling-rejeu-reglage-1203-aus | 3/3 |
| zwilling-rejeu-reglage-1203-entwuerfe | 10/10 |
| zwilling-rejeu-reglage-1203-browser | 2/2 |
| zwilling-steuerung-tempo-1204-gleich-pglite | 10/10 |
| tempo-gleich (config tempo-gleich) : netz-regler-simulation | 15 tests, 52 comparaisons égales, 0 différente |
| tempo-gleich : netz-simulationsbericht | 6 tests, 34 égales, 0 différente |
| tempo-gleich : netz-simulationsbericht-echt | 5 tests, 76 égales, 0 différente |
| tempo-gleich : netz-simulationsbericht-echt-1201-pglite | 6 tests, 34 égales, 0 différente |
| tempo-gleich : netz-zwilling-gleichlauf-1201-pglite | 23 tests, 10 égales, 0 différente |
| zwilling-signal-schwelle-1204-gleich-pglite | 10/10 |
| zwilling-gleichlauf-signal-weg-1204-pglite | 12/12 |
| netz-steuerung-tempo-1204 / -aus / -aus-klick / -browser | 4 / 1 / 1 / 3, verts |
| build | OK |

Les bancs autres que browser, gleich et carte ont été joués sur la version intermédiaire à 6 ms. Seul `rejeuGlobalRechner.js` a changé ensuite (4 ms) ; browser ×5, gleich et carte ont été rejoués sur le code livré.

### Empreinte AUS stufe / traeger : réglé, aucune reprise de ma part
- **Pourquoi elle différait** : le bouton « Übernehmen » désactivé porte maintenant un `title` (« Erst simulieren … » / « Bitte einen Grund angeben »). Ce changement vient du commit S38 `70da93a8d` de M9, entré en prod après `3ae450df14`, la base de l'ancien fixture. Ce n'est pas G1 : la prod elle-même a changé.
- **Vérification** : j'ai lancé ① AUS sur un checkout propre de la prod actuelle `5a569445d` (`m3/train14-1204`, sans G1), avec le fixture de M3 (`50bfd8518`). C'est vert : les 8 empreintes sont identiques pour clé absente, « aus » et « AN ». Sous AUS, la carte est donc celle de la prod à l'octet.
- **Sur la branche livrée** : `-aus` 2/2, et ① AUS vert dans les 5 passages browser.
