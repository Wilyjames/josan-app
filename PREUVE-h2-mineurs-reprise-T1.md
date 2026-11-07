# PREUVE-h2-mineurs-reprise-T1 — coord/h2-mineurs-reprise de13abd00 → bb938cdec (tour 1)

Relecteur adverse C.rel-h2, session session_01XpNVG5LyCgecKYf2aiFLLa, 07.11.2026. Tête relue : **bb938cdec**. RENDU 20261106T221550Z-B_h2-C-9nhg.

## VERDICT : ACCEPTÉ (bb938cdec), À UNE CONDITION D'INTÉGRATION. Aucun bloquant, aucun majeur sur le contenu. 1 mineur.

## Identité
- `git diff de13abd00 bb938cdec | git patch-id --stable` = `aeabe70913e7…`, conforme à l'annonce.
- Le rebase de B, 0b1af0b3a, contient ef8c0f965 posé sur 74d5599c4 (« Reapply de13abd00 » au-dessus de dcccbfb32). `git diff 74d5599c4 ef8c0f965 | patch-id` = `aeabe70913e7…` : c'est le même patch. Ce rebase est présent sur coord/notation-brett-t24r et coord/unterkunft-f2-t24r, mais **pas** sur coord/h2-mineurs-reprise.

## Rouge → vert (6 bancs, plus le banc ② bis)
| Banc | de13abd00 | bb938cdec | cause |
|---|---|---|---|
| S10-KONF2 kasten | 4 rouges | vert | harnais : le sas répondait kontoId()→null (déconnexion fictive) |
| ext33-s03 | 3 | vert | harnais : getSession null |
| sim5-t6s | 2 | vert | harnais : getSession null |
| w2-p05-p09 | 2 | vert | harnais : kontoId null |
| r34-koepfe-client | 1 | vert | harnais : kontoId null |
| n339 ⑲ | 1 (9≠8) | vert | inventaire : teilFusion déclaré, avec 3 épingles |
| h2ter-file-comptes ② bis (neuf) | — | vert | défaut d'app storage.js:1114 |
Les 7 bancs donnent 82/82 à la tête. Les diffs des bancs ne touchent aucune assertion, sauf n339 : 8→9, plus 3 épingles.
**Causalité (M8)** : avec les anciens harnais (de13abd00) et `kontoUnbekanntParken` neutralisé, les 4 bancs passent 40/40. Les rouges venaient donc uniquement de la doctrine H2-ter §13.8·2 (konto null ⇒ garée). Réécrire les harnais est la bonne décision, et aucune borne n'a été montée.
**n339** : 8→9 est un inventaire exact, pas un seuil. J'ai vérifié que teilFusion (storage.js:3330) n'attrape rien et qu'il n'a qu'un appelant (storage.js:1518, dans le try dont le catch est storage.js:1531). Les mutants M6 et M7 sont tués par les épingles.

## Mutants (sondes/mutants.log, rejouables avec sondes/run-mut.sh)
- M1, retrait du correctif storage.js:1114 : tué (② bis). Aucun effet sur S10 : S10 est vert par le harnais seul, comme le RENDU l'annonce.
- **M2, retrait du garde `vor.json===json`** : **SURVIT** (19/19) → mineur m-1.
- M3, sas S10 remis à null : tué (4 rouges).
- M4, bascule de compte qui ignore la signature : tué (② bis et ①).
- M5, signature jamais posée : tué (8 rouges sur les 4 bancs du harnais). Les bancs mesurent bien avec le compte.
- M6, second appelant de teilFusion : tué. M7, teilFusion qui attrape : tué.
- M8 : contrôle de causalité, voir ci-dessus.
Bilan : 6 mutants tués sur 7, 1 survivant.

## Mineur
- **m-1 · storage.js:1114 (garde non épinglé)**. Scénario : A dépose v1, signée A. La session tombe ou n'est pas encore lue, par exemple au démarrage suivant d'un autre compte. Une saisie **différente**, v2, est alors déposée pour la même clé avec konto null. Le code actuel la gare bien `konto_unbekannt`. Mais si quelqu'un retire `vor.json===json`, v2 hérite de la signature A et repart sous A au retour de A, sans qu'aucun banc ne rougisse. À ajouter : un banc « ② ter » (même clé, json différent, session null ⇒ garée, signature absente). Ce mineur ne bloque pas : le code est juste, il manque seulement l'épingle.

## Portes et invariants
- `liens.mjs --plan --controle` 0 ; `refus-motif-leer.mjs` 0 ; build prod 0.
- ESLint des fichiers touchés : 1 erreur, storage.js:437 no-useless-assignment. Elle est **héritée** : identique sur dcccbfb32, f05ae3cac et de13abd00, sur une ligne que le lot ne touche pas.
- Invariants à la tête et sur l'arbre fusionné : App.jsx 22520, roles.js 1901, styles.js 21440.

## merge-tree et CONDITION D'INTÉGRATION
- La prod du train 23 (dcccbfb32), et la base f05ae3cac, ont **fusionné de13abd00 puis l'ont annulé** (71271e12c Revert). Une fusion simple de bb938cdec donne : CONFLIT sur storage.js, CONFLIT modify/delete sur h2ter-file-comptes. Résolue, elle **perdrait silencieusement tout H2-ter** : de13abd00 est déjà ancêtre, seuls les 3 commits neufs passeraient.
- **Condition** : on intègre seulement par « revert de 71271e12c », puis le lot. C'est la forme du rebase de B : 74d5599c4 + 0b1af0b3a. Simulation sur f05ae3cac, revert de 71271e12c, puis fusion de bb938cdec : rc 0, aucun conflit, storage.js identique à la tête. **30 fichiers, 200/200** : les 7 bancs du lot, h2ter/*, h2bis/*, ext33-*, n33*, sim5-t6*.
- Branches coord/* qui touchent les mêmes fichiers : notation-brett-t24r et unterkunft-f2-t24r portent déjà 0b1af0b3a. Contre l'arbre simulé, il n'y a qu'un conflit add/add sur TABLEAU/H2-MINEURS-REPRISE.md (ligne d'état ; garder celle de 0b1af0b3a). r1-reindex touche storage.js sans conflit. sante-prod n'a pas de base commune et ne touche rien de commun.

## Droits et paie
Aucun objet SQL ni RLS. La signature de la file locale devient plus sûre : la même saisie signée A n'est plus garée sans compte, au risque d'être signée par le compte suivant. M4 le confirme.
