# A2 · G1-bis (`zwilling:rejeu_global_1204`) — rapport final (REPRISE)

**Branche** `m10/a-g1bis-1204` @**0a43c1f225**, poussée. Base : `origin/m3/train13-g1-attente` fusionnée avec la prod `origin/m3/hotfix-pjband-1204` (merge 51589e0973). 12 commits M10-A2 <m10@bus>, aucune ligne d'attribution, rien de posé.
**Clé** : `zwilling:rejeu_global_1204` (client seul), livrée AUS. Sous AUS, la carte est celle de la prod à l'octet (banc `-aus` md5 vert, ① AUS Chromium vert). **0 migration, 0 edge, aucune fonction serveur redéfinie.** Allumage : seulement après `zwilling:rejeu_reglage_1203` (lot R, déjà AN).
**Ancien G1** `m10/zw-rejeu-global-1204` @2cbe0e7807 : toujours sur origin et ancêtre de HEAD, donc rien n'est perdu. G1-bis en reprend toute la carte globale, la fixture AUS (corrigée par M3), le `title` S38 et `rejoueZerlegt`.

## Vraie cause des tâches longues (banc ③, CPU ×4, volume réel), sans toucher à la borne de 50 ms
1. **Le calcul sur le fil principal.** Le générateur du jumeau rapide a des pas **indivisibles** de 25 à 45 ms sous CPU ×4 : `historie` (≈ 40 ms), le début de `rejoueSchritte` (≈ 42 ms), la mise en place (≈ 30 ms). Le pilote G1 remplissait une tranche de 12 ms, **puis** lançait le pas suivant : 12 + 44 ms dépassait 50 ms, d'autant plus sur une machine chargée.
   → **Correction** : le calcul part dans un **Web Worker à lui** (`rejeuGlobalRechner.worker.js`, embarqué `?worker&inline`, donc aucun fichier de plus dans assets). Le verlauf est envoyé **par morceaux** (≤ 200 lignes par message, ≤ 6 ms par tâche, une fois par lecture). Le Worker garde la mémoire de « avant ».
2. **Le rendu React synchrone** de la carte au clic et au résultat (18 à 30 ms sous ×4). Trouvé par l'ancien conteneur, f20ec4792b.
   → **Correction** : greffe 3, détaillée plus bas.

**Rouge avant** : `/tmp/…/scratchpad/base-berlin-1.log` (agent précédent, sur 51589e0973) montre un max de 61 ms, avec 3 tâches ≥ 50 ms. M3 avait mesuré 77 à 86 ms. Mon propre rejeu de la base sous verrou est passé vert une fois : la panne dépend de la charge, mais elle est prouvée trois fois.

## Reprise de l'agent précédent
- **Repris tel quel, jugé juste** (rien n'était commité, tout était dans le worktree) :
  - `rejeuGlobalKern.js` : calcul déplacé à l'identique ;
  - `rejeuGlobal.js` : la clé + réexport ;
  - le Worker ;
  - `globalRechnenNetz`, avec repli sur le fil si pas de Worker, en cas de refus ou de panne ;
  - la carte ;
  - le banc neuf `-rechner` ;
  - le banc navigateur.
  Je l'ai vérifié puis commité fichier par fichier.
- **Banc navigateur** : **aucune borne relevée**.
  - Toujours 0 tâche ≥ 50 ms, `m2 < m1`, barre > 3 pas.
  - L'assertion « aucun Worker » devient « calculé dans le Worker » et « Worker = fil à l'octet ». C'est le choix de conception, pas une borne.
  - « Abbrechen » est maintenant cliqué dans la page dès 10 % (sans course avec la fin du calcul). `abbruchMs` n'est pas une assertion.
- **Ajouté par moi** :
  - la fiche (Worker, cause, remarque 3) ;
  - les greffes ;
  - tous les bancs.
- **Retiré** : rien.

## Les 3 remarques de la relecture M3
1. **En-tête et liste « Nebenwirkungen »** : une seule règle. Les listes `andere` et `direkte` sont calculées dans le noyau, et l'écran ne recompte plus. Pour une Stufe de signal, la liste s'appelle « Abläufe dieses Signals (N) », jamais « Nebenwirkungen ». Banc `-rechner` ⑧.
2. **Erreur de `fortschritt`** : elle est rattrapée (`melden`), sur le fil comme dans le Worker. Banc ⑥.
3. **« Abbrechen » au lieu de « Verwerfen » pendant le calcul sous AN** : l'écart avec la prod est écrit dans la fiche. Sous AUS, rien ne change.

## Greffes de m10/zw-rejeu-global-2-1204 @f20ec4792b (ordre M10, arbitrage M3 : base Worker + startTransition), un commit chacune
- **6efece8274** : repli sur le fil. Tranches de 4 ms rendues par `MessageChannel`, barre au plus toutes les 100 ms.
- **8a87483502** : noyau plus fin. `verlaufMitSchritte` (= `verlaufMit` à l'octet), 200 lignes, 250 gestes, la charge et les plafonds dans un pas à part. `FEIN` est local.
- **3a17adc8e2** : sous la clé seulement.
  - `startTransition` pour Simulieren, le résultat, Abbrechen, Verwerfen et « Alle anzeigen » ;
  - le clic ne dessine rien de façon synchrone ;
  - `GlobalKopf` / `GlobalAblaeufe` / `GlobalGrenzen` sont mémorisés : mêmes éléments, même ordre.
  - Ma règle `andere`/`direkte` et `data-regel-rechner` sont gardés.
- **NON greffé** : `historie`/`summieren` en générateurs et `vorbereitenFeinSchritte`.
  - Ils vivent dans `src/lib/zwilling/reglerSimulation*.js`, fichiers **exclusifs de A13 (T17)**, que la branche de A13 modifie (78e0c249ff). Ils ne servent qu'au repli sans Worker.
  - Ils restent intacts sur f20ec4792b. `git merge-tree 78e0c249ff f20ec4792b` est propre.
  - → **À A1/A13** : décider qui les porte.

## Bancs sur la tête finale (0a43c1f225)
| banc | UTC | Berlin |
|---|---|---|
| G1 : -rechner, carte, -aus, -gleich + R : 1203, -aus, -entwuerfe + tempo : 1204, -aus, -aus-klick (10 fichiers) | 76/76 | 76/76 |
| **zwilling-rejeu-global-1204-browser (③ CPU ×4) `banc.sh --seul`** | **3/3, 0 tâche ≥ 50 ms (frist 1062 ms / stufe 334 / Abbrechen 29 ms)** | **3/3, 0 tâche ≥ 50 ms (978 / 439 / 40 ms)** |
| zwilling-rejeu-reglage-1203-browser | 2/2 (`--seul` ; rouge par lenteur sous charge, 221 ms > 100) | 2/2 |
| anciens-39 a1-stamm-konten-404, agenten-axe-r24-a3, p1-vorlagen (Worker inline au build) | 26/26 | 26/26 |

- Build : 140 assets, MAX_ASSETS inchangé à 140.
- eslint : 0.
- Lookbehind : 0.
- Worker = fil à l'octet dans Chromium (5 744 caractères).

**Risque restant, mesuré honnêtement** : deux passages ③ lancés **sans `--seul`**, avec deux autres bancs lourds en même temps, ont chacun eu **une** tâche de 54 à 68 ms (m2 ou m3), alors que le calcul tournait dans le Worker.
- Le résultat ne pèse que 5,7 Ko : la copie n'est pas en cause.
- Causes probables : la mise en page et le commit React du résultat, ou le ramasse-miettes, sous une contention CPU que la page ne contrôle pas.
- Seul, le banc est vert dans les deux fuseaux.

## Fusion
- `git merge-tree` avec A13 (78e0c249ff) : propre.
- Avec A1 (cf921b0471) : modify/delete sur les fichiers G1. C'est attendu, puisque A1 a reverté l'ancien G1 (e971f14f1b). Selon ses notes, il faut fusionner G1-bis puis **reverter ce revert**. Conflit de contenu dans `NetzRegelTest.jsx` : garder la version G1-bis.

## Questions
- À A1/A13 : qui greffe `historie`/`summieren`/`vorbereitenFeinSchritte` (f20ec4792b) dans `reglerSimulation*.js` ?
- À M3 : faut-il exiger le banc ③ vert aussi en machine chargée ? Il faudrait alors mesurer le commit React du résultat, au-delà de ce lot.
