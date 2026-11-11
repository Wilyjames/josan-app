# RAPPORT — a/lot-k-paie-reste-1111 (M1.lot-k, n°20 Lot K, 11.11.2026)

## Fait (reprise à 762f613780, 03:40Z)
- **Train fusionné** : `git merge origin/coord/train-ecrans-5` @ac82d59cc9 → 71e0fbd82 (merge, propre, aucun conflit).
- **WIP confirmé** (P058-3, P058-5, P088-1, P059-2, P059-5) : 437 fichiers de banc rejoués (tous les bancs dont le chemin contient « lohn », `src/modules/dokumentation`, `parcours-058-1111`, `parcours-059-1111`) → 4440 tests, **1 rouge** : `src/__tests__/n467-die-lohnschirme-trugen-keine-anker.test.js` ②.
  - Cause : le WIP P058-5 (ac5edfc35) avait allongé la balise du bouton « Lohn freigeben » ; `onClick={onFreigeben}` sortait de la fenêtre de 220 caractères que le banc n°467 lit après l'ancre `lohn-freigeben`. **Corrigé** (cd562af01) : le geste remonte juste après l'ancre — même bouton, mêmes attributs. Banc n°467 : vert.
- **P059-5** : banc de comportement écrit — `src/__tests__/parcours-059-1111/p059-5-wochenstunden-ueber-168.test.jsx` (12 tests). **Rouge avant** (arbre à part sur 9d7684a035 : 4 rouges sur 12, exit 1), **vert après** (exit 0). 7c017938c.
- **P053-5 CORRIGÉE** (cd562af01) : Lohn › Abzüge signe du NOM de qui tranche. `src/modules/lohn/abzugBearbeiter.js` : ① `wer` passé par l'hôte, ② la personne de la session (`verlaufAkteur`, même source que la Freigabe), ③ le mot « Lohnbuchhaltung » en repli seulement. LohnBereich.jsx l. 489 et l. 2799 (nombre de lignes inchangé). Banc `src/__tests__/parcours-053-1111/abzug-bearbeiter-name.test.jsx` (5 tests, repris du rouge de `a/parcours-053-1111`). La faute est corrigée SANS App.jsx (la session porte le nom) ; le `wer={…}` de App.jsx:5891 (chez le lot C) devient un confort, plus une condition.
- **P053-1, partie écran, CORRIGÉE** (a40946821) : sur le refus « Monat M ist abgeschlossen … », `ok()` de LohnabzuegeTab demande « Abzug auf <Folgemonat> buchen? » et, sur un oui, rappelle la porte avec `monat: folge` (`src/modules/lohn/abzugFolgeMonat.js`). Banc `src/__tests__/parcours-053-1111/abzug-vorschlag-vor-monatsschluss-schirm.test.js` (7 tests, vraie porte kraftstoff en mémoire).
  - **Tranché sans interrupteur, et pourquoi** : aucun CALCUL de paie ne change. Le montant est celui de la proposition (plafonné à la dette par la porte, inchangé) ; rien n'est écrit dans le mois clos (le verrou `monatsTor` tient, prouvé par le banc) ; rien ne part sans un second oui explicite de la personne. Par analogie avec S52 (la proposition sur un mois clos nomme le mois suivant) et avec la décision de Wilfrid du 10.11 (tank M4 : sur un mois libéré, la retenue est reportée au mois suivant). C'est un geste de saisie de plus, pas une règle de calcul.
  - Non fait (pas mes fichiers) : la partie PORTE (`src/modules/kraftstoff/repository.js:1886`, le refus qui nomme le mois suivant) est chez Correctifs G3 ; l'écran lit le mois dans le refus actuel ET dans le refus futur (banc). Le REFUS (« Ablehnen ») d'une retenue d'un mois clos reste verrouillé (Gate Sweep ④) : non touché.
- **P059-6, partie module, FAITE** (8c24643b1) : `stundenlohnTabelle.js` tient la marque d'une écriture en cours ; `src/modules/lohn/stundenlohnFeld.js` (TarifFeld + marque) garde la saisie visible et dit « ⏳ wird gesendet » sans réseau. Rien n'est écrit avant `lesen()` : la porte des mois clos n'est pas contournée (prouvé). Banc `src/__tests__/parcours-059-1111/p059-6-stundenlohn-wartet.test.js` (5 tests, vert).
  - **RENDU « FAUTE P059-6 App.jsx:14141 (+619, 14185, 14195) » envoyé à A** (bus, id `20261111T035347Z-M1_lot-k-A-y3ja`, copie au chef) : 4 remplacements une ligne pour une, texte exact avant/après. Banc **rouge voulu** poussé : `src/__tests__/parcours-059-1111/p059-6-stundenlohn-wartet-app.rouge.test.js` (4 rouges + 1 témoin vert « 22520 lignes »). Tant que A n'a pas remplacé, l'écran se comporte comme avant (aucune régression).

## R4 — cause (vt-lns-lohn-klaerung-freigabe.test.js, 2 rouges sur 21)
- **Ni banc daté, ni ordre des tests, ni horloge** : rouge de façon déterministe sur 9d7684a035 (rejoué seul, 03:52Z : exit 1, les 2 mêmes tests), **vert sur la tête fusionnée** (seul : exit 0 ; dans le lot de 437 fichiers : 21/21).
- **Cause** : le commit `0c32fdfa4` du 10.11 (« Hotfix Sperre : Bahnarzt et Psycho ne bloquent plus Helfer, Bahnerder (BAE) et SAS ») a donné des fonctions au motif du Pflichtdokument « Psychologische Untersuchung ». `lohnRepository.dokumentSperre` (`src/modules/lohn/repository.js`) passait ce motif tel quel à `lohnDokumentSperrText`, qui ajoutait la queue « — nicht planbar als SA W, ARB W, MO LF, HBÜP » : la phrase de la Lohn-Sperre ne disait plus le texte signé d'ORAKEL-LOHN. Le test 2 est une conséquence du test 1 (son scénario s'arrête avant de donner la Freigabe de nw02).
- **Déjà corrigé au train 28** par `fc5acb7eaa` (« la phrase de la Lohn-Sperre garde son texte signé (un Pflicht n'y nomme pas de fonction) ») — trouvé par `git bisect` entre la base 62e78ecc7b (rouge) et origin/coord/train-ecrans-5 (vert) : premier commit vert = fc5acb7eaa. La base du lot K (62e78ecc7b) était juste AVANT ce commit : d'où « rouge ancien » sur la branche du lot et sa disparition à la fusion du train. Rien à corriger dans le lot. `docs/LOT-K-1111/ROUGE-FREIGABE.md` : les deux hypothèses sont départagées — c'était la seconde (la porte de la paie recevait un motif par fonction).

## Défauts trouvés / corrigés
| faute | état | commit | banc |
|---|---|---|---|
| P058-3, P058-5, P088-1, P059-2 | confirmées vertes après fusion du train | (WIP d'avant) | voir plus bas |
| régression P058-5 → n°467 ② | corrigée | cd562af01 | n467-die-lohnschirme-trugen-keine-anker |
| P059-5 | confirmée, banc écrit | 7c017938c | p059-5-wochenstunden-ueber-168 |
| P053-5 | corrigée | cd562af01 | abzug-bearbeiter-name |
| P053-1 (écran) | corrigée | a40946821 | abzug-vorschlag-vor-monatsschluss-schirm |
| P059-6 (module) | faite | 8c24643b1 | p059-6-stundenlohn-wartet |
| P059-6 (App.jsx) | RENDUE à A | — | p059-6-stundenlohn-wartet-app.rouge (rouge voulu) |
| R4 | cause écrite ; déjà corrigé au train 28 | fc5acb7eaa (train) | vt-lns-lohn-klaerung-freigabe : 21/21 |

## Chiffres avant / après
- Aucun montant de paie calculé ne change dans ce lot (reprise) : P059-2 et P059-5 refusent une saisie que le calcul ignorait ou qui faussait (négatif) ; P053-1 ajoute une sortie demandée ; P053-5 change un nom d'auteur ; P059-6 est un retour visuel.
- Interrupteurs : **aucun** (aucun changement de calcul, aucun droit retiré).
- Migrations : **aucune**.

## Bancs (codes nus)
- Confirmation du WIP (03:44Z, tête fusionnée 71e0fbd82) : `npx vitest run <437 fichiers : chemins contenant « lohn », src/modules/dokumentation, parcours-058-1111, parcours-059-1111> --maxWorkers=3` → exit 1 : 436 verts, 1 rouge (n°467 ②, corrigé depuis), 4440 tests.
- `npx vitest run src/__tests__/parcours-053-1111 src/__tests__/parcours-059-1111 src/__tests__/parcours-058-1111 src/__tests__/n467-die-lohnschirme-trugen-keine-anker.test.js --maxWorkers=4` → exit 1 : seul rouge = le banc rouge VOULU `p059-6-stundenlohn-wartet-app.rouge.test.js` (4 rouges, 1 témoin vert) ; tout le reste vert.
- P059-5 sur 9d7684a035 (arbre à part) → exit 1 (4 rouges sur 12) ; sur la tête → exit 0.
- R4 seul : sur 9d7684a035 → exit 1 (2 sur 21) ; sur la tête → exit 0 (21 sur 21).
- `npx eslint` des fichiers touchés et des deux dossiers de bancs → 0 erreur.
- Banc entier (6 tranches) + `npm run build` : EN COURS au moment de ce commit (lancé 03:51Z).

## Invariants
src/legacy/App.jsx (22520), src/styles.js (21440), src/lib/roles.js (1901), src/lib/** : non touchés. Aucune PR, aucun stash, aucun force-push, aucun geste prod/staging. Bancs : données fabriquées (P-MA-BANK-053, p059-ma…), aucune donnée de paie personnelle.

## POINT D'ARRÊT
Tête poussée : voir `git log -1`. Fait : étapes 1 à 7 de la mission (fusion du train, WIP confirmé, P059-5 banc, P053-5, P053-1 écran, P059-6 module + FAUTE rendue à A, cause de R4). **Reste** : étape 8 (banc entier 6 tranches + `npm run build`, en cours) puis étape 9 (RENDU wagon au chef et sur le bus). Si une session reprend ici : relancer `npx vitest run src/__tests__ src/lib src/components src/modules --shard=i/6 --maxWorkers=4 --reporter=json --outputFile=…` (3 tranches par commande), rejouer seuls les rouges, `npm run build`, puis RENDU.
