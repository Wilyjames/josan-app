# TEST-ULTIME — IMPACT GRAPH

Construire et maintenir ce graphe depuis le code réel et les preuves jouées. Ne pas inventer d'arêtes.

## Nœuds

| node_id | type | module/fait | source | état |
|---|---|---|---|---|

## Arêtes

| from | relation | to | preuve | dernier commit |
|---|---|---|---|---|

Relations usuelles :
`CALLS`, `WRITES`, `EMITS`, `READS`, `DISPLAYS`, `AFFECTS_TEST`, `AFFECTS_KETTE`, `AFFECTS_AXIS`, `AFFECTS_INVARIANT`.

## Règle d'invalidation

Après un code change :
1. identifier les fichiers/fonctions réellement modifiés ;
2. partir de leurs nœuds ;
3. suivre les arêtes vers les consommateurs et unités de preuve ;
4. marquer les PASS atteints `STALE` dans PASS-REGISTRY ;
5. ajouter la file minimale dans RETEST-QUEUE ;
6. ne pas invalider ce qui n'est pas relié sans justification.
