# TEST-ULTIME — PHASE M · MIGRATION DES BEREICHE (KV → tables)

Décision de le propriétaire, 18.08.2026 : chaque Bereich quitte le magasin partagé
`app_state` et lit ses propres tables — plus aucune collision par le blob
commun, chaque chemin propre et **vérifié à l'écran**.

Leçon fondatrice (le propriétaire, verbatim) : la tentative de juillet (série p9,
24.07) a été annulée « parce que je n'avais pas pris la peine de vérifier sur
la console — j'avais juste fait la migration au banc sans vérifier sur l'app
et les valeurs de la console ». Le banc est le ticket d'entrée, jamais le
verdict. Protocole complet : PROMPT.md, section PHASE M (M1..M8).

Levier : `app_config.read_from` — un flip réversible par Bereich.
Ordre imposé (rayon d'impact croissant, l'argent en dernier) :

| # | Bereich | clés KV | tables cibles | écrans rejoués (valeurs citées) | console/réseau | flip le | état | fermé par |
|---|---|---|---|---|---|---|---|---|
| M-1 | notifications | | | | | | OUVERT | |
| M-2 | chat | | | | | | OUVERT | |
| M-3 | material | | | | | | OUVERT | |
| M-4 | kraftstoff | | | | | | OUVERT | |
| M-5 | ln | | | | | | OUVERT | |
| M-6 | verwaltung | | | | | | OUVERT | |
| M-7 | planung | | | | | | OUVERT | |
| M-8 | lohn | | | | | | OUVERT | |
| M-9 | dateien (binaires) | `file:*` + `state:fileindex` | Storage-Buckets + dateien/tankbelege/ma_dokumente/fahrzeug_dokumente | chaque document ROUVERT à l'écran | | | OUVERT | |

États : `OUVERT`, `EN COURS`, `CLOS`, `RESERVE(motif)`.
Un flip raté se re-flippe à `kv` IMMÉDIATEMENT, porte un n<NNN>, et ne se
re-tente qu'après correctif déployé + parité banc rejouée.
