# BESOIN COMPTE 1 — allumage-ecrans (C2-ALLUMAGE-REJEU, I133, 19.12.2026)

La simulation de l'ordre d'allumage du compte 2 (`docs/plan-1217/compte2/ALLUMAGE-SIMULATION-N.md`) a relevé des clés dont la fiche
nomme un écran qui ne change pas à l'allumage. Pour chacune, le verdict sur la fiche est dans ce MD, section « Ce que chaque fiche doit
dire ». Toutes ces fiches sont du compte 2 et sont corrigées sur `reprise/c2-seul-allumage-simulation-1219`. Une seule demande
touche une zone du compte 1 : la voici.

## 01 — `concept:v2_audit_12_1219` : monter `signaleNachAudit12` dans `anschluss/signale.js`

- **Constat** : `src/modules/v2/propagation/audit12.js` (compte 2, I16 + I94) n'a **aucun importeur** dans src à la tête pose n
  940486de62. La fiche le dit : « prêtes à être montées par `anschluss/signale.js`, compte 1 ». Tant que ce montage manque, allumer
  n° 4 ne change rien dans Mein Zwilling. C'est sans danger, mais la clé ne sert à rien.
- **Zone** : `src/modules/v2/anschluss/` est une zone interdite au compte 2 (lecture seule). Le compte 2 ne la modifie donc pas et livre
  ce patch.
- **Patch** : `01-audit12-signale.patch`, 2 fichiers, aucune ligne ajoutée :
  - `src/modules/v2/anschluss/signale.js` : la ligne 17 de l'import est remplacée, `signaleBilden` par `signaleNachAudit12` +
    `readFromKarte`, et le seul appel (l. 49) devient `signaleNachAudit12(dossiers, { … }, readFromKarte())`.
    Clé AUS : `signaleNachAudit12` rend `signaleBilden(dossiers, opts)` (audit12.js l. 159), donc le résultat est le même à l'octet.
  - `src/modules/v2/propagation/__tests__/audit12-1219.test.js` : la garde « personne n'importe audit12.js » devient « seul
    `anschluss/signale.js` importe audit12.js ». `propagation/index.js` ne l'exporte toujours pas.
- **Preuve**, patch appliqué sur la tête pose n 940486de62, worktree jetable, chaque fichier seul, `--maxWorkers=1`, en UTC puis en
  Europe/Berlin :
  - `anschluss/__tests__/lot5-signale-assistent-1218.test.js` : 17/17 ;
  - `anschluss/__tests__/signal-zustaende-1218.test.jsx` : 15/15 ;
  - `propagation/__tests__/audit12-1219.test.js` : 16/16 (sans la 2ᵉ partie du patch : 1 rouge, la garde « aucun importeur ») ;
  - `propagation/__tests__/audit12-gf-1219.test.js` : 7/7 ;
  - `grep failed|skipped|:: *$` vide, `eslint` sur les deux fichiers : 0.
- **Paie** : aucun fichier de paie ouvert, lu ni touché. `audit12.js` importe `propagation/ereignisse.js`, `propagation/benachrichtigung.js`
  et `signale1216/signalPlan.js` (cités, ouverts seulement pour la ligne d'import).
- **Ordre** : n° 4 n'a d'effet qu'avec ce patch posé. Sans lui, n° 4 reste allumable : aucun effet, Rückweg à l'octet.

## Pas une demande au compte 1 (pour mémoire)

- `concept:v2_ziel_rahmen_1219` : le banc `src/modules/v2/ziel/__tests__/rahmen-audit08-1219.test.js` est **rouge** sur la tête pose n
  940486de62. Sa garde « aucun importeur » est fausse depuis C2-INVERSE-REEL. Correctif seul du compte 2 :
  `reprise/c2-seul-rahmen-audit08-1219` @ 438332cb79 (1 commit : le banc et la fiche) ; à poser par C1. (`reprise/c2-rahmen-importeur-1219` @ de3b7d3f55 : REMPLACÉE par celle-ci.)
- `concept:v2_population_1219` : `src/modules/v2/pilot/populationTor.js` n'est lu par aucun hôte. Correction attendue sur la branche du
  compte 2 `reprise/c2-population-1219` (verdict CORRIGER).
