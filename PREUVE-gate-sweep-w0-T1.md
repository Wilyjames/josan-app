# PREUVE · gate-sweep-w0 coord/gate-sweep-w0 @ 94ad6cf52f (0961 casse + 94ad alias ; base 1c0e01bb45) — C.rel-cets 08.11 ~15:15Z — ACCEPTÉ

Le filtre est durci, pas assoupli :
- `SAAT_DATEI = /(saat|demoData|demoWeltRest|global)\.js$/i`, sur une liste fermée (SAAT_SUFFIXE), utilisé à `gate-sweep.mjs:3014`.
- Exclure un fichier des appelants « code » RÉDUIT la tolérance W0 ; cela ne peut jamais masquer un contrôle.
- Fichiers reclassés en semis par le drapeau `i` : 14. Treize sont des `*.demodata.js`. Le quatorzième, `modules/datencenter/registerSaat.js`, est un semis de PROD (migration du registre, appelé par registerNachfuehrung.js) ; sa sortie ne peut que durcir. Le gate-sweep annoncé « identique sur 1c0e » se vérifie : 40/40.
- L'alias d'import (`importAliasVon`) ne vaut que pour les noms `…Repository|Tor` ou les magasins lus. Un alias de fonction ordinaire ne fabrique aucun appelant.

Bancs, lancés depuis un chemin de train (cwd /home/user, TMPDIR=/tmp) : w0-saat 8/8 et gate-sweep 40/40, soit 48/48. ESLint 0.

| Mutant | Résultat |
|---|---|
| A1 drapeau `i` ôté | ROUGE (3) |
| A2 alias ignoré (`lokal = new Map()`) | ROUGE (2) |
| A5 filtre trop large (avale `service.js`) | ROUGE (2) |
| A3 réel : `import { dokumentAblage as __dA }` puis `__dA.unterschreiben(` dans maHeute/logic.js | gate-sweep ROUGE ×3 (VERT avant le lot : c'était mon mutant G2b sur 578e) |
| A4 référence sans appel (`h(dokumentAblage.unterschreiben)`) | VERT. Hors périmètre : ce n'est pas un appel ; noté pour mémoire |

Mineur :
- m1 : le banc w0-saat dépend du chemin. Quand cwd ET TMPDIR sont sous /tmp (mon worktree `/tmp/…/wd3` avec TMPDIR=/tmp), les 3 tests vomCodeGerufen et alias rendent « W1 » au lieu de « W0 ». Ils passent avec cwd sous /home/user, ou avec un TMPDIR hors de /tmp. Le train n'est pas touché, mais la cause mérite une ligne (le chemin témoin est-il lu relativement à cwd ?).
