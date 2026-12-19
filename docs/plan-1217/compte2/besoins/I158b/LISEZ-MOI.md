# besoins/I158b — GARDES-DERIVEES (compte 2, 19.12.2026)

Point de départ : le bilan I154 (`docs/plan-1217/compte2/BILAN-GETESTET.md` sur `reprise/c2-bilan-getestet-1219`). Chaque
garde citée a été rejouée seule sur la tête `reprise/pose-1218-n-essai` @ 05c243159a, en UTC puis à Berlin.

| Garde | Sur la tête | Cause (commit, auteur) | Décision |
|---|---|---|---|
| (a) `v2/ansicht/__tests__/fermeture-1219.test.jsx` | verte 12/12 | — (déjà réépinglée par REPRISE d9c76b0f6f) | rien à faire |
| (a) `v2/ansicht/krise/__tests__/sprache-1219.test.jsx` | **rouge** : lage/modell.js 165 ≠ 164 | **0cfa530676 REPRISE**, hotfix de prod `fix:v2_lage_null_1219` : import de lageNull1219.js, +4 −3 = +1 net | LÉGITIME → `sprache-1219-hotfix-0cfa530676.patch` |
| (b) `v2/ansicht/tafel/__tests__/tafel-1219.test.jsx` | verte 15/15 | — | rien à faire |
| (c) `v2/modell/__tests__/audit06-1219.test.js` | verte 17/17 | — | rien à faire |
| (d) `v2/ansicht/ergebnis/__tests__/ergebnis-1218.test.jsx` | **rouge** : 4 importeurs de test ≠ 3 | **e4e7df06a9 REPRISE**, AUDIT-NOMS : `v2/ansicht/__tests__/namen-releve-1219.test.jsx` importe l'écran pour en faire le relevé. C'est un banc, pas un hôte : l'app n'a toujours que V2Zwilling.jsx comme hôte | LÉGITIME → `ergebnis-1218-namen-releve.patch` |
| (e) `v2/ziel/__tests__/rahmen-audit08-1219.test.js` | verte 10/10 | — | rien à faire |
| (f) `v2/propagation/__tests__/audit12-1219.test.js` | verte 16/16 | — | rien à faire |
| (g) `src/__tests__/v10.loi.test.js` ③c | **rouge** : ligne 410, 28 → 29 fichiers | **765d260e4b REPRISE**, V2-RACCORD : une citation « Wortlaut 410 » de plus dans src | LÉGITIME → document régénéré par `node scripts/v10/loi/wortlaut-abdeckung.mjs` (hors zone interdite, appliqué sur la branche) |

## Les deux patchs (zone interdite krise/ et ergebnis/ : **BESOIN C1**, à appliquer par C1)

- **sprache-1219** : l'attente passe à « base + 1 ligne pour lage/modell.js », et à rien d'autre pour les trois autres
  hôtes.
  - Le banc vérifie aussi que le commit nommé 0cfa530676 apporte bien exactement +1 net (`git diff --numstat`).
  - Une contre-épreuve vérifie qu'une ligne de plus dans modell.js ou dans uebung.js est vue.
  - Mutation réelle : une ligne ajoutée à modell.js donne 1 rouge sur 10.
  - Patch appliqué : UTC 10/10, Berlin 10/10.
- **ergebnis-1218** : la liste des importeurs de test reçoit **un chemin exact de plus**, sans motif.
  - L'hôte non-test reste unique : V2Zwilling.jsx.
  - Le parcours devient la fonction `importeure()`. La contre-épreuve pose un banc importeur
    `v2/__tests__/zz-i158b-importeur.test.jsx` le temps du test, vérifie qu'il est vu, puis l'efface.
  - Patch appliqué : UTC 6/6, Berlin 6/6.
- Aucune garde n'est vidée ni élargie : ni plafond (≤), ni motif.

## Remarque

- Le parcours de `ergebnis-1218` (et le script v10) lit tous les fichiers de `src`, paie comprise, pour y chercher un
  import ou une citation. C'est ainsi avant I158b, et je ne l'ai pas changé. Si C1 veut que la règle « paie jamais
  ouverte » s'applique aussi aux bancs, il faut y ajouter le filtre LOHN.
