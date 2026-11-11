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

## 6. Créneau 1 POSÉ (reprise, 11.11)

12 fautes, 21 remplacements sur 20 lignes (l.601 porte P043-1 et P045-2), 0 insérée ; un commit par faute (100b82b46e..d0ffe40be5), `wc -l` 22520 à chaque commit. Bancs renommés sans `.rouge` au commit de leur faute.

| Faute | Banc | Base | Après |
|---|---|---|---|
| P030-1 | u-app2-1111/p030-1-lupe-karte-nicht-gemessen | 1 | 0 (2/2) |
| P043-1 (AUS `kasten_kraftstoff_betrag` + docs/schalter/kasten-kraftstoff-betrag.md) | u-app2-1111/p043-1-kasten-kraftstoff-betrag-schalter | 1 | 0 (3/3) |
| P087-F6 | u-app2-1111/p087-f6-glocke-bekommt-wochen | 1 | 0 (2/2) |
| P083-W2 part 2 | u-app2-1111/p083-w2-ma-tuer-sagt-nein | 1 | 0 (2/2) |
| P100-12 | u-prep2-1111/p100-12-suche-person-ein-verlaufseintrag | 1 | 0 (5/5) |
| P100-13 | u-prep2-1111/p100-13-passwort-fenster-escape | 1 | 0 (3/3) |
| VIDEO-28 | u-prep2-1111/video-28-push-frage-nicht-gefahr | 1 | 0 (2/2) |
| P041-V1 | u-prep1-1111/p041-v1 | 1 | 0 (4/4) |
| P041-V2 | u-prep1-1111/p041-v2 | 1 | 0 (4/4) |
| P023-F2 | u-prep1-1111/p023-f2 | 1 | 0 (4/4) |
| P045-2 | u-prep1-1111/p045-2 | 1 | 0 (5/5) |
| P021-F4 ①② | u-prep1-1111/p021-f4 | 1 | 0 (5/5) |

Passe `npx vitest run src/__tests__/lot-c-app-1111 src/__tests__/u-app2-1111 src/__tests__/u-prep1-1111 src/__tests__/u-prep2-1111` : 16 fichiers, 46 verts, 4 rouges — tous `.rouge` voulus, NON posés ici : P025-F3 (→ A.u-app1), P021-F4 ③ (retire un geste), P037-F3 et P040-04 (→ A.u-app1). `lot-c-app-1111` n'existe pas sur cette branche.
eslint App.jsx : 0 erreur, 1 avertissement (l.4492, directive inutile, ligne non touchée). `npm run build` : 0. merge-tree --write-tree : propre sur origin/coord/train-ecrans-5 (ac82d59cc) et sur origin/a/u-app1-1111 (2d45e5123). Co-Authored-By depuis 100b82b46e : 0. `wc -l` 22520 / 21440 / 1901.

Preuve Playwright P100-12 REJOUÉE sur l'arbre réel (build de prod local, monde boot-bank, profil master, réseau bloqué hors 127.0.0.1, 0 requête étrangère ; loupe → « Bertil » → Entrée → Personalakte → Retour) :
- base 100b82b46e : history 2 → 4 (/bestaetigungen/person-…), Retour → /bestaetigungen ;
- tête d0ffe40be5 : history 2 → 3, Retour → /lage.
Script hors dépôt (modèle : origin/a/parcours-043-1111:src/__tests__/parcours-043-1111/_parcours-welt.mjs). NB : le monde par défaut n'a pas de « Bank Person NNN » (option `ma`) ; prendre un nom de la démo.

## 7. Créneau 2 (boîte A.u-app2), 11.11

Posées (une faute par commit, 22520 à chaque commit, rien d'inséré) :
```
aa0b1788d P053-5 (part App) : LohnBereich reçoit wer = nom du compte Dispo (App.jsx:5891 ; lu par LohnBereich.jsx chez M1.lot-k)
efa6d60d9 F22b : App.jsx:406 importe useNachfassRegarde à sa source (nachfassRegarde.js) — le ré-export de NachfassMarke peut partir
841dd3252 P028-1 reste : la porte « Frage an Josan » du Wochenplan rend la réponse de l'hôte (App.jsx:11217)
466ceff6a P036-F1 (part App) : la puce « ⛔ Nicht möglich » dit le motif et la date (App.jsx:10992 ; l'autre moitié est einsatzsteuerung/logic.js
245d2aa25 P024-05 (part App) : le formulaire Artikel porte sa base (App.jsx:15898 ; se ferme avec material/repository.js:805)
424f0b209 P040-01 (part App) : Favoriten et récents ne montrent pas les vues d'un autre profil (App.jsx:5003, 5282, 5284, 5606)
05d5ed6b6 P038-5 (part App) : TOP BAUSTELLEN dit « 1 Einsatz » (App.jsx:12642)
82a31de10 P023-D1 : couverte par l'interrupteur kasten_kraftstoff_betrag de P043-1 (mêmes lignes, même règle) — banc Einsatzleitung + fiche ; App
777bdb735 FAUTE A.l-woche App.jsx:7636 : la réconciliation A2 lit l'absence par isAbsent (même clé que les autres lecteurs)
c6802bd07 S-INDEX-07, S-INDEX-11 : vague d'archives lue par wochenLesen ; avis périmés retirés en un zurueckziehenAlle (App.jsx:1646, 9007, 9056) ;
7d0b5d6f4 PR-gf-c-11 : « Senden » et « An ALLE » écrivent sur la valeur fraîche de state:msgs ; cloche, champ et toast après le verdict (App.js
7bd2588cf PR-gf-c-03 (part App) : « ✎ Rollen » envoie l'état d'avant (vorher_droles) ; 409 veraltet → la boîte se ferme et la liste est relue 
```
| Faute | Lignes App.jsx | Banc (rouge avant → vert) |
|---|---|---|
| PR-gf-c-03 part App | 17926 (`vorher_droles:altListe`), 17973 (409 `veraltet` → ferme et relit) | u-app2-1111/pr-gf-c-03-rollen-vorher 2/2 ; part serveur admin-accounts → FAUTE à A |
| PR-gf-c-11 | 13698 (send async), 13701, 13714 : `await setMsgs(p=>…)`, `ok===false` → rien | u-app2-1111/pr-gf-c-11-an-alle-frisch (banc de M2 repris) 3/3 ; bugs947 entier vert sauf l15 ⑥ (rouge déjà sur la base) |
| S-INDEX-07, -11 | 1646 ; 9007, 9056 | u-app2-1111/s-index-07-11-lectures-groupees 3/3 ; 08 NON posée (échec remonté, 05-M3) |
| A.l-woche App.jsx:7636 | 7636 → `isAbsent` | u-app2-1111/l-woche-7636 2/2 ; 30 voisins verts |
| P023-D1 | aucune ligne : couverte par l'interrupteur `kasten_kraftstoff_betrag` (P043-1) ; fiche complétée | u-app2-1111/p023-d1-einsatzleitung-kraftstoff-geld 3/3 |
| P038-5 | 12642 | u-prep1-1111/p038-5 |
| P040-01 | 5003, 5282, 5284, 5606 | u-prep1-1111/p040-01 |
| P024-05 (couplée material/repository.js:805) | 15898 | u-prep1-1111/p024-05 |
| P036-F1 part App | 10992 | u-prep2-1111/p036-f1 ; 25 voisins verts |
| P028-1 reste | 11217 | u-prep2-1111/p028-1 ; 7 voisins gehZu verts |
| F22b App.jsx:406 | 406 | u-app2-1111/f22b-app-406 ; NachfassMarke voisins verts |
| P053-5 part App | 5891 (`wer`, ignoré tant que LohnBereich ne le lit pas) | u-app2-1111/p053-5 ; 40 voisins verts |

NON posées, avec raison : 026-1 (casse l'épingle einsatzsteuerung/__tests__/agenten-plan-tag-loeschen-kaskade.test.js:184 → à poser avec la part porte, FAUTE à M1.c-einsatz) · 026-4 (coût par cellule non mesuré) · P040-03, P021-F4 ③ (épingles cassées, fiches à réécrire) · P032-3 (reiterFuer pas dans ma base ; 6140 zone u-app1) · V-19/V-20 (attendent modules MA) · V-22 (déplacement de blocs) · P060-F6 (à faire) · zone Lot C laissée à A.u-app1 : P055-F1, P057-2, P025-F1/F2/F4/F7, PR-gf-c-15 (13409), P083-F1 reste, P060-F4/F5 (17774).
Déjà faites par A.u-app1 (acquittées, non refaites) : P075-2, P094-02, P067-2/3, P098-2/3, P055-F3/F6, P059-3/4, P049-F2, P100-11, P047-F3.
Rouge trouvé hors de mes lignes, déjà rouge sur la base 100b82b46e : src/__tests__/bugs947/l15/josan-v2-001-app-state-rechte-serverseitig.test.js ⑥ (semis SQL ≠ code).

Preuves du rendu 2 : merge-tree propre sur origin/coord/train-ecrans-5 @ac82d59cc ET origin/a/u-app1-1111 @2d45e5123 ; passe des 4 dossiers : 77 verts, 7 rouges = bancs .rouge voulus non posés (P025-F3, P021-F4 ③, 026-1 ×3, P037-F3, P040-04) ; eslint App.jsx + u-app2-1111 : 0 erreur (1 avertissement l.4492, préexistant) ; build 0 ; Co-Authored-By 0 ; 22520 / 21440 / 1901.

## 8. Créneau 3, 11.11

| Faute | Lignes App.jsx | Banc / preuve |
|---|---|---|
| PR-ma-c-05 (M2.p-ma-c) | 20515 (lnLaeuft ref + lnSendet), 20524 (verrou avant le 1er await, levé si l'await échoue), 20530 (levé en fin), 21204 (bouton disabled) | u-app2-1111/pr-ma-c-05-ln-ein-upload (banc de M2 + 2 cas) ; 11 voisins verts. Part Plan.jsx (palette) → propriétaire du module, via M2.p-ma-c |
| P060-F6 (tranché M1.r16c) | 4948 (?ort= lu une fois au montage, chemin interne seulement, retiré par replaceState), 4961 (lien /?ort=) | u-app2-1111/p060-f6-link-ort ; Playwright local master : /?ort=/plan → /plan/kw45-2026, query retirée ; rechargement → /lage |
| P074 part App | 15730 (MatTeamMsg derrière interrupteur AUS `material_tagesnachricht_schreibrecht` → kannMaterial) + fiche docs/schalter/material-tagesnachricht-schreibrecht.md | u-app2-1111/p074-tagesnachricht-schalter (AUS inchangé, EIN = droit Material) |

NON posées : 026-4 (casse unterkunft/__tests__/t7-unterkunft-sichtbar-am-plan.test.js ③, motif `{(t.auto||t.uk)&&<span className="wm-zusatz">` ; banc rouge repris) ; 026-1 (épingle einsatzsteuerung, voir §7).
Preuves : merge-tree propre sur origin/coord/train-ecrans-5 @fddbebab1e (express 30b) ET origin/a/u-app1-1111 @2d45e5123 ; passe des 4 dossiers : 88 verts, 10 rouges = .rouge voulus (P025-F3, P021-F4 ③, 026-1 ×3, 026-4 ×3, P037-F3, P040-04) ; eslint 0 erreur ; build 0 ; Co-Authored-By 0 ; 22520 / 21440 / 1901.

## POINT D'ARRÊT (11.11, après le créneau 3) — file vide côté App.jsx

Créneaux 1, 2, 3 posés et RENDUS ; + MIETE-STAMMDATEN (15613, 15640) @23e02b76c4, à joindre au prochain rendu. PR-dispo-c-14 (13024) : zone u-app1. Jeton App.jsx gardé par A.u-app2 (à rendre au chef s'il le demande).
En attente d'autres propriétaires (je pose la ligne App quand leur part est poussée) : 026-1 (M1.c-einsatz : part porte + épingle l.184) · V-19/V-20 (M1.c-ma1/ma2) · S-INDEX-08 (variante de wochenLesen qui lève, planung.js) · P032-3 (fonte de a/fix-lib-3-1111 ; 6140 zone u-app1) · part serveur PR-gf-c-03 (A).
À réécrire (fiches qui cassent une épingle d'un autre module) : 026-4, P040-03, P021-F4 ③, P002-8.
Zone Lot C, laissées à A.u-app1 : P055-F1, P057-2, P025-F1/F2/F4/F7, PR-gf-c-15, P083-F1 reste, P060-F4/F5, P059-6.
Rouge préexistant hors de mes lignes : bugs947/l15/josan-v2-001 ⑥.
Écart connu : le commit b145930af (lot 1) porte une ligne Co-Authored-By (poussé, pas de force-push).
