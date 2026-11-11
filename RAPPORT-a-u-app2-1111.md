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

## 5. Lot 2 — créneau préparé (11.11, 04:00–04:10Z), NON POSÉ

Le chef a fixé le créneau (messages 03:57, 03:59, 04:04, 04:09Z) : 12 fautes, 21 lignes remplacées, 0 insérée, sur cette branche SANS fusionner a/u-app1-1111.
`python3 PATCHS-APPJSX/appliquer-u-app2.py src/legacy/App.jsx <sortie> <faute>` (une faute par appel, un commit par faute) :

| Faute | Lignes | Banc (rouge base → vert copie candidate) |
|---|---|---|
| P030-1 | 4986 | u-app2-1111/p030-1-… |
| P043-1 (interrupteur AUS `kasten_kraftstoff_betrag`) | 601 (alias `kastenKarte`), 11089, 11099, 11104, 11111 + fiche `docs/schalter/kasten-kraftstoff-betrag.md` (texte : PATCHS-APPJSX/P043-1-fiche-schalter.md, fichier autorisé par le chef) | u-app2-1111/p043-1-… |
| P087-F6 | 5580 | u-app2-1111/p087-f6-… |
| P083-W2 part 2 | 19987 | u-app2-1111/p083-w2-… |
| P100-12 | 4804, 4958, 5619 (ensemble) | u-prep2-1111/p100-12-… + preuve Playwright |
| P100-13 | 3601, 3608 | u-prep2-1111/p100-13-… |
| VIDEO-28 | 20775 | u-prep2-1111/video-28-… |
| P041-V1 | 5732 | u-prep1-1111/p041-v1 |
| P041-V2 | 12724 | u-prep1-1111/p041-v2 |
| P023-F2 | 18970 (A.u-app1 a touché 18973 après ma relecture : refaire `git merge-tree --write-tree origin/a/u-app1-1111 HEAD` après ce commit ; conflit → la retirer du wagon) | u-prep1-1111/p023-f2 |
| P045-2 | 13337 + import sur la l.601 (pas la 593, réécrite par le Lot C) | u-prep1-1111/p045-2 (cas d'import repris aussi strict) |
| P021-F4 ①② | 6425, 6426 (③ NON posée : retire un geste ; banc à part `p021-f4-3-bestaetigen-zu.rouge`) | u-prep1-1111/p021-f4 |

Preuves faites hors dépôt (copie candidate = base + ces 21 lignes) : les 12 bancs code 1 sur la base, verts sur la copie ; `git merge-file` copie × App.jsx de u-app1 @3d245b0d9 : 0 conflit, 22520 lignes, bancs verts sur la fusion ; eslint des bancs 0. Preuve Playwright P100-12 (build de prod local, monde boot-bank, réseau bloqué) : build actuel → 2 entrées d'historique, Retour = /bestaetigungen (code 1) ; copie aux mêmes trois lignes → 1 entrée, un Retour = /lage (code 0). À REJOUER sur l'arbre réel après la pose. NON joué : passe complète, `npm run build`, eslint de l'App.jsx à 12 fautes.

Décisions du chef : F39 écartée (posée par A.u-app1 c82f0b0a41) · P025-F3 → A.u-app1 · P048-1 aucun patch. Bus envoyés : FAUTE P087-F6 → M1.t-notif, INFO P048-1 → M1.c-stat, INFO lenteur → A.l-perf.

## POINT D'ARRÊT (relève ordonnée par le chef, 11.11 08:33Z)

**0 ligne posée dans src/legacy/App.jsx.** Le message « JETON App.jsx → A.u-app2 » (04:09Z) m'est parvenu à 08:33Z avec l'ordre de relève : je n'ai pas commencé. `wc -l` : 22520 / 21440 / 1901.

À faire par qui reprend, dans l'ordre :
1. Demander au chef si le jeton est encore à ce poste ; relire `origin/a/u-app1-1111` (tête vue : 3d245b0d9, le chef cite 2d45e5123) et refaire la vérification « aucune des 21 lignes touchée à ±2 ».
2. Poser le tableau ci-dessus, un commit par faute, sans ligne Co-Authored-By ; renommer chaque banc sans `.rouge` ; `wc -l` à chaque commit.
3. Preuve Playwright P100-12 sur l'arbre réel (script de la section 5 à réécrire : il était dans le scratchpad de cette session, perdu avec elle — modèle : `origin/a/parcours-043-1111:src/__tests__/parcours-043-1111/_parcours-welt.mjs`, `parcoursStarten({drole:"master"})`, loupe `[data-anker='schale-suche-oeffnen']`, nom d'un Mitarbeiter, Entrée, `history.length` avant/après, `goBack`).
4. `git merge-tree --write-tree` sur coord/train-ecrans-5 ET sur a/u-app1-1111 ; passe `npx vitest run src/__tests__/lot-c-app-1111 src/__tests__/u-app2-1111 src/__tests__/u-prep1-1111 src/__tests__/u-prep2-1111` (le dossier lot-c-app-1111 n'existe pas sur cette base) ; eslint App.jsx ; `npm run build` ; RENDU ; « JETON App.jsx RENDU @<tête> ».
5. Si le temps le permet : P023-D1 (décision de M1, bus 20261111T035556Z-M1-A-rpz0 : montants Kraftstoff masqués à l'Einsatzleitung, App.jsx:11094, interrupteur AUS + fiche) — même `kEuro` que P043-1, sans élargir P043-1. NON lue, non préparée.

Fautes reçues sur le bus, NON traitées (non accusées) : PR-gf-c-03 (M2.p-gf-c, prio haute : « ✎ Rollen » écrase les droits depuis une liste périmée, 20261111T040433Z-M2_p-gf-c-A_u-app2-6rtf) · P083-F1 reste (A.l-p083, …-yh6p ; zone l.4731 du Lot C) · P032-3 (A.l-p030, …-asr3 ; l.5726/6140) · P023-F2 (M1.r15a, …-sqlh : doublon de celle du créneau).
Accusées, en file après le Lot C (mêmes lignes que lui) : P083-W2 part 1 (4731) · P080-6 + P060-F5 (17774–17776) · P032-4 (12345/12397).
Écart connu : le commit b145930af (lot 1) porte une ligne Co-Authored-By (poussé, pas de force-push).
