# RAPPORT — a/u-app2-1111 (A.u-app2 · App.jsx n°7 : fautes des parcours)

Base : `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (candidate du train 30). Chef : A.chef-uniques.
**Jeton App.jsx : PAS À MOI** (A.u-app1). `src/legacy/App.jsx` n'est pas touché sur cette branche (`git diff --numstat` vide pour les trois fichiers du bloc).

## 1. Fait — lot 1 : préparation (patchs + bancs rouges prouvés)

Cible des patchs : `origin/a/u-app1-1111` @7db2904223. Preuve verte : copie corrigée fabriquée HORS dépôt (worktree jetable de u-app1 dans le scratchpad + `PATCHS-APPJSX/appliquer-u-app2.py`), 22520 lignes avant et après, 11 lignes remplacées, 0 insérée.

| Faute | Fiche | Lignes | État |
|---|---|---|---|
| P030-1 (part App) | PATCHS-APPJSX/P030-1.md | 4986 | PRÊT |
| P043-1 MAJEUR | PATCHS-APPJSX/P043-1.md (+ P043-1-fiche-schalter.md) | 601, 11089, 11099, 11104, 11111 | PRÊT — derrière interrupteur AUS `kasten_kraftstoff_betrag` (réduit ce qu'un profil voit) ; fiche docs/schalter à poser par un propriétaire |
| P048-1 MAJEUR | PATCHS-APPJSX/P048-1.md | 12532 | AUCUN PATCH — couverte par le Lot C 9d12d2f52 (issue B du rapport) ; tranché, raisons dans la fiche |
| P025-F3 | PATCHS-APPJSX/P025-F3.md | 13595 | PRÊT pour la boîte Krank ; « Antrag genehmigen? » déjà couvert par Lot C 9965a220de ; **rougit le témoin de lot-c-app-1111/p095-f3** (à reprendre par A.u-app1 avant d'appliquer) |
| P087-F6 (part App) | PATCHS-APPJSX/P087-F6.md | 5580 | PRÊT — sans effet tant que `notifications` n'a pas fait ses parts (1)(2)(3) |
| F39 (P067-2/3, P057-1) | PATCHS-APPJSX/F39.md | 388, 4335, 6139 | PRÊT — DOUBLON avec la file du Lot C (A.u-app1) : le chef dit qui la pose |

## 2. Défauts trouvés en préparant

- P025-F3 : le renvoi de la revue components (`gefahr:kk.length>0`) oublie les Schichten touchées que la même boîte nomme (`impK.betroffen`) → patch = `kk.length>0||(impK.betroffen||[]).length>0`.
- P043-1 : le remplacement sec du rapport retire un affichage à Verwaltung sans interrupteur → livré derrière AUS.
- P048-1 : le banc `.rouge` du parcours 048 exige l'issue (A) ; la file du train a livré (B) → ce banc restera rouge (à retirer / réécrire par statistik).
- P087-F6 : `hinweisMitBaustelle` n'existe sur aucune branche lue (base, lot-c, u-app1) → parts module non faites.
- F39 : ajoute une requête `chat-abt-buero` et `modules/chat/hooks.js` au démarrage (à voir par A.l-perf).
- Sur ma base, `readFromKarte` et `postfachZahl.js` manquent : P043-1 et F39 ne s'appliquent qu'après la fusion de u-app1.

## 3. Bancs (codes de sortie nus)

`npx vitest run <banc>` · base = App.jsx de cette branche · u-app1 = `UAPP2_APP=<App.jsx de origin/a/u-app1-1111>` · corrigée = `UAPP2_APP=<copie corrigée>`

| Banc (src/__tests__/u-app2-1111/) | base | u-app1 | corrigée |
|---|---|---|---|
| p030-1-lupe-karte-nicht-gemessen.rouge.test.js | 1 (1 rouge / 2) | 1 | 0 |
| p043-1-kasten-kraftstoff-betrag-schalter.rouge.test.js | 1 (1 / 3) | 1 | 0 |
| p025-f3-krank-bestaetigen-gefahr.rouge.test.js | 1 (1 / 4) | 1 | 0 |
| p087-f6-glocke-bekommt-wochen.rouge.test.js | 1 (1 / 2) | 1 | 0 |
| f39-team-fokus-und-postfach-zahl.rouge.test.js | 1 (4 / 4) | 1 | 0 |

- Dossier entier sur la copie corrigée : 5 fichiers, 15 tests → 0.
- Dans la copie corrigée (worktree u-app1 + patchs) : 21 bancs qui lisent ces lignes + `lot-c-app-1111` + mon dossier = 94 fichiers, 522 tests → **1** : seul rouge = le témoin `lot-c-app-1111/p095-f3` (`toContain("gefahr:true")`), attendu (P025-F3). Sans P025-F3 : 0 rouge attendu (non rejoué séparément).
- `npx eslint src/legacy/App.jsx` sur la copie corrigée → 0 (0 erreur ; 1 avertissement déjà là, l.4492). `npx eslint src/__tests__/u-app2-1111` → 0.
- Lot C `p018-d1` (preuve P048-1) : `LOTC_APP=` base → 1 ; u-app1 → 0 ; corrigée → 0.
- NON joué : passe complète des bancs, build, banc navigateur du parcours 043.

## 4. Le bloc

`wc -l` : src/legacy/App.jsx **22520** · src/styles.js **21440** · src/lib/roles.js **1901** — identiques avant et après le commit (aucun des trois n'est touché).

## POINT D'ARRÊT

Lot 1 rendu (5 patchs prêts, 1 faute tranchée « couverte »). J'attends du chef : « JETON App.jsx → A.u-app2 » + la branche à fusionner ; la décision sur le doublon F39 ; qui pose `docs/schalter/kasten-kraftstoff-betrag.md` ; la reprise du témoin p095-f3 par A.u-app1 ; les fautes routées (M1/M2, A.l-perf). Avec le jeton : `python3 PATCHS-APPJSX/appliquer-u-app2.py src/legacy/App.jsx src/legacy/App.jsx <faute>` une faute par commit, bancs renommés sans `.rouge`.
