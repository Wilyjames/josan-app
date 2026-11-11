# RAPPORT a/q-r4-1111 — R4 (vt-lns-lohn-klaerung-freigabe), rouge du train 30

Fenêtre A.q-r4, chef A.chef-qualite. Base : `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (candidate du train 30). Joué le 11.11.2026 de 03:42Z à 03:50Z (hors de la plage 23:00Z–00:00Z).

## Verdict

**R4 est un rouge PÉRIMÉ : il n'est plus rouge, ni au train 29 (prod), ni sur la candidate du train 30. Il ne retient pas le train.** Aucune correction à faire, ni dans le banc ni dans la paie. Cette branche ne porte que ce rapport.

## Ce qui a été joué (codes nus)

| Arbre | Banc | Résultat | Code |
|---|---|---|---|
| 2a8b95bc09 (candidate train 30) | `npx vitest run src/__tests__/vt-lns/lohn/vt-lns-lohn-klaerung-freigabe.test.js` | 21 / 21 | 0 |
| 2a8b95bc09 (candidate train 30) | `npx vitest run src/__tests__/vt-lns/lohn --maxWorkers=4` | 27 fichiers, 83 / 83 | 0 |
| ac82d59cc9 (train 29, prod) | banc R4 seul | 21 / 21 | 0 |
| 62e78ecc7b (base du lot K, a/paie-1011) | banc R4 seul | 19 / 21 | 1 |
| 380c43ba3 (parent de la correction) | banc R4 seul | 19 / 21 | 1 |
| fc5acb7ea (la correction, train 28) | banc R4 seul | 21 / 21 | 0 |

Il n'y a pas d'« avant / après » de cette branche : rien n'y est changé hors ce rapport.

## Les 2 tests rouges (sur 62e78ecc7b et 380c43ba3 seulement)

Bloc « ③ Freigabe · accordée, refusée, reprise, re-donnée » :

1. « un Pflichtdokument retiré BLOQUE la Freigabe — décision 13, et le refus nomme la pièce » — test l.267, assertion l.271–273 :
   `expect(sperre, "un texte rouge n'est pas un verrou : la PORTE doit refuser").toBe(ORAKEL_LOHN.freigabe.dokument)`.
   La phrase rendue par `lohnRepository.dokumentSperre` commençait bien par « Lohn-Freigabe gesperrt: … » mais n'était plus mot pour mot le texte signé de l'oracle.
2. « chaque mois est une Freigabe à lui : octobre reste ouvert » — assertion l.337 :
   « deux lignes seulement — un homme, un mois » : attendu `['2026-09|nw01', '2026-09|nw02']`, reçu `['2026-09|nw01']`.
   **Cascade du premier** : le test 1 s'arrête avant de rendre la Freigabe à nw02 (l.286–289), la ligne manque donc au test suivant. Pas une deuxième faute.

## La cause

- Le **hotfix Sperre 0c32fdfa4** (10.11, 20:43 +0100, « Bahnarzt et Psycho ne bloquent plus Helfer, Bahnerder (BAE) et SAS ») a fait porter des fonctions aux motifs (`gruende`) d'un Pflichtdokument. `lohnDokumentSperrText` les écrivait alors dans la phrase de la Lohn-Sperre, qui s'écartait du texte signé `ORAKEL_LOHN.freigabe.dokument`.
- **Corrigé au train 28 par fc5acb7ea** (10.11, 22:07 +0100), `src/modules/lohn/repository.js:534` : dans la phrase de la Lohn-Sperre, un Pflicht ne nomme pas de fonction ; le hotfix continue de décider QUI est fermé. Prouvé : parent 19/21 code 1, commit 21/21 code 0.
- fc5acb7ea **est dans** ac82d59cc9 (train 29) et dans 2a8b95bc09 (candidate 30) ; il **n'est pas dans** 62e78ecc7b. Le lot K a mesuré le rouge sur sa base (branche partie avant la correction) ; le signalement est resté dans les listes (REPRISE-PAR-A §2, groupe-1.md, LES-50-AGENTS n°12) après la correction. PASSATION-COORDINATEUR-1111.md §5 le disait déjà (« déjà corrigé dans le train, dokumentSperre ») : c'est confirmé au banc.
- **Pas un banc daté** : horloge figée (`vi.useFakeTimers` l.63, `setSystemTime` 2026-10-01). Pas un problème d'ordre : vert seul et dans le dossier à 4 workers.
- Le fichier du banc et `src/modules/lohn/repository.js` sont identiques entre ac82d59cc9 et 2a8b95bc09 (diff vide).

## Défauts trouvés / corrigés

Aucun défaut ouvert. Aucun RENDU « FAUTE R4 » envoyé à M1.c-lohn1 / M1.c-lohn2 : il n'y a pas de faute à leur rendre.

Une branche d'un lot qui ne contient pas fc5acb7ea (toute branche partie de 62e78ecc7b ou plus tôt et jamais refondue) reverra ce 19/21 : le remède est de fusionner la tête du train, pas de toucher au banc.

## Migrations

Aucune.

## POINT D'ARRÊT

**Fini.** Rien à fondre d'autre que ce rapport (facultatif). À retirer des listes de rouges attendus du train 30 : R4.
