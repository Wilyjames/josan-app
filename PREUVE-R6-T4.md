# PREUVE-R6-T4 — relecture adverse du lot okt, tour 4 (06.11.2026)

**Objet** : `origin/coord/okt-umschluesseln`, plage `a0420205c..0aab5393e` (2 commits : 26f38dc19, 0aab5393e).
**Patch-id --stable** : `1d73e8b841f9379d5d141685d7f8f2d19b90b8e9`. L'annonce était `1d73e8b841f9` : **✔ conforme**.
**Lu d'abord** : PREUVE-R6-T3.md (mineurs n-1 à n-4c), PREUVE-R6-T2.md, PREUVE-R6.md.

Tout a été jugé en local, dans un worktree jetable sans `.env` (seulement `.env.example`). `node_modules` y était un lien symbolique, `SUPABASE_ACCESS_TOKEN` était retiré et `JOSAN_SICHERUNG_DIR` pointait vers le scratchpad. Il n'y a eu **aucune connexion à la prod ni au staging** et aucun verrou levé. Les bancs ont tourné un fichier vitest à la fois.

## VERDICT : **ACCEPTÉ** (tête 0aab5393e), 0 Bloquant, 0 Majeur, 2 Mineurs

## Ce qui est fermé (vérifié)

- **n-1 woche-leeren** (`woche-leeren.mjs:299-340`) :
  - Après un CAS réussi, la relecture est faite en SQL direct, dans un `try`. Une relecture non conforme ou une exception donne `relFehler`. Aucune sortie n'a lieu avant la trace.
  - Avec `relFehler`, les tables ne sont pas touchées (`if (!relFehler)`), donc `tabellenOk = false`. La trace posée est `woche_geleert_tabellen_nicht`, avec `details` qui portent « relecture du KV non conforme ». Si la porte refuse, le secours est écrit, puis rc 1 avec « le KV EST vidé ».
  - Bancs : l'app réécrit, la relecture tombe (réseau), relecture non conforme + trace refusée (secours). Rouges sur la base, verts sur la tête.
  - **Remise de la semaine** : la photo `backup:woche-ersetzen:<ts>` porte `schluessel[key]` (valeur et version d'avant). Le message `retour` donne la commande complète `woche-ersetzen --wiederherstellen=<ts> --anwenden --akteur=<uuid>`, avec l'akteur, désormais exigé. Le dossier hors dépôt est vérifié avant `wiederherstellen` (`woche-ersetzen.mjs:332`, puis `346`). Les tables sont reprises par `tabellenNachziehen`. L'opérateur sait donc remettre la semaine. Voir la réserve n5-2.
- **n-2** : X1, X3 (banc R6), X5 (okt-pruefen), X6 et X7 (qcm-f8) sont maintenant **tués** (voir les mutants).
- **n-3** (`r6-verlauf-nachtragen.mjs:162-170, 196`) :
  - un `akteur` qui n'est pas un uuid, ou qui est absent, est refusé avant toute lecture des fiches ;
  - `felder` non-liste, vide ou ⊄ `NAMENSFELDER[aktion]` est refusé ;
  - `NAMENSFELDER` est exporté et gelé ;
  - la comparaison akteur est sans court-circuit.
- **n-4a** (`verlaufSecours.mjs:60`) : la commande renvoie au plan à blanc pour le `--erwartet` exact (« au plus n »).
- **n-4b** (`woche-ersetzen.mjs:630-651`) : si la relecture tombe, le message est ATTENTION, le rapport part avec `relFehler` et `kontrolle: null`, puis rc 1. Il n'y a plus de « Rien n'est écrit ».
- **n-4c** (`woche-ersetzen.mjs:268-307`) :
  - `--akteur` est toujours exigé (rc 2 sans lui, rien n'est écrit) ;
  - `plan_woche_zurueckgespielt` est éprouvée à blanc AVANT d'écrire (refus → rc 2, rien n'est écrit), puis posée APRÈS sur ce qui EST remis (`fertig`). Sinon le secours est écrit, puis rc 1 ;
  - une interruption donne une trace avec `abbruch` et `geplant`, puis rc 1.
- **Verrous** : `REPARATUR_FREIGEGEBEN` (`_rahmen.mjs:23`), `LEEREN_FREIGEGEBEN` (`woche-leeren.mjs:56`) et `ANWENDEN_FREIGEGEBEN` (`woche-ersetzen.mjs:112`) sont tous `= false`. verrous-im-depot est vert 4/4.
- **Aucun DELETE de données, aucune paie par SQL** : le diff ne contient ni `delete from`, ni `truncate`, ni `drop`. Les seules écritures sont un CAS ou un update `app_state`, `plan_woche_schreiben` et `verlauf_anhaengen`.

## Banc okt-essai-a-blanc : pas d'affaiblissement

Les 5 lignes retirées sont :
- l'import, élargi (`readFileSync`) ;
- le titre du `it`, allongé ;
- une réponse de bouchon (`update app_state`), conservée et enrichie de `folge` ;
- l'appel `jouer` sans `--akteur` et `expect(r.code).toBe(0)`.

Ce dernier appel est rejoué : il attend maintenant rc 2 et « --akteur=<uuid> est obligatoire », avec `geschrieben` vide. C'est le changement de comportement voulu par n-4c. L'appel avec `--akteur` garde `expect(r.code).toBe(0)` et l'assertion sur la valeur remise, et ajoute l'ordre probe → update → trace, la trace `plan_woche_zurueckgespielt` et la photo. Un `it` nouveau couvre « trace refusée à l'essai » et « trace manquante, d'où le secours ».

Aucune assertion n'est supprimée sans remplaçant, et aucune borne n'est montée. Dans les autres bancs, le diff n'a **aucune** ligne retirée.

## MINEURS

**n5-1 — Trou de banc : le retour INTERROMPU n'est pas éprouvé** (`woche-ersetzen.mjs:290-297`).

Le code est juste à la lecture, mais deux mutants survivent :
- Y13 : `if (fertig.length && !abbruch)`. Un retour partiel n'est pas tracé. Rc 1 tout de même, mais une écriture reste sans trace (classe MAJ-1) ;
- Y14 : `spurVon(schritte…, null)`. Un retour partiel est tracé comme complet.

Scénario : retour à 2 clés, la 2ᵉ `schreiben` jette. Ni le KV de la 1ʳᵉ clé ni ses tables n'ont alors de trace, et aucun banc ne rougit. L'outil est verrouillé (`ANWENDEN_FREIGEGEBEN = false`).

À ajouter : un banc « 2 clés, la 2ᵉ échoue → trace avec la 1ʳᵉ seule, `details.abbruch`, rc 1 ».

**n5-2 — Le retour conseillé par n-1 écrase sans le dire une écriture de l'app** (`woche-ersetzen.mjs:247-258`, préexistant).

Dans le cas n-1 « l'app a réécrit la clé avant la relecture », `wiederherstellen` écrit la valeur de la photo à la version courante. La clé `plan:week:` n'a ni `nurWoche` ni `ersetzungen` dans la photo de woche-leeren, donc l'écriture de l'app est perdue. Le plan affiche « (version v+2) reviendrait au contenu de la version v », mais ne signale pas qu'il y a eu des écritures intermédiaires.

Correctif suggéré : quand `jetzt.version > photo.version + 1`, imprimer un ATTENTION « N écriture(s) depuis l'outil seraient écrasées » et exiger un drapeau explicite. À trancher avant le déverrouillage de `LEEREN_FREIGEGEBEN`. Cela ne concerne pas R6.

## Bancs

| banc | 0aab5393e | code de a0420205c + tests de 0aab5393e |
|---|---|---|
| okt-pruefen-pglite | **23/23** | 1 rouge (n-4b) |
| woche-leeren-pglite | **33/33** | 3 rouges (n-1 ×3) |
| reparatur-r6-verlauf-pglite | **20/20** | 1 rouge (n-3) |
| okt-essai-a-blanc | **11/11** | 2 rouges (n-4c) |
| qcm-f8-prod-sicherungen-ausserhalb | **21/21** | 0 (garde-fous X6/X7, code déjà juste) |
| eventlog-direkt-garde | **16/16** | — |
| okt-staging-reihenfolge-pglite | **8/8** | — |
| r34-werkzeug-kv-gleich-tabellen-pglite | **2/2** | — |
| verrous-im-depot | **4/4** | — |
| **total** | **138/138** | **7 rouges** |

Les rouges sont obtenus par `git checkout a0420205c -- scripts/` (tests de la tête conservés), puis restauration. Les nouveaux bancs X1, X3 et X5 sont verts sur la base : ce sont des garde-fous de code déjà juste, tués par mutation.

- **ESLint** sur les fichiers .mjs/.js touchés : rc 0.
- **Portes** :
  - `node scripts/v10/lauf4/liens.mjs --plan --controle` → **rc 0** (7487 gestes, « Rien à relancer ») ;
  - `node scripts/v10/lauf4/refus-motif-leer.mjs` → **rc 0** (0 violation sur 7487).
- **Invariants** : App.jsx 22520, roles.js 1901, styles.js 21440.

## Mes mutants : 19 tués / 21

| # | mutant | résultat |
|---|---|---|
| X1 | r6 aus-secours sans verlaufProbe | tué |
| X3 | r6 aus-secours sans akteurPruefen | tué |
| X5 | sicherungsOrdnerFehlt accepte un dossier dans le dépôt | tué |
| X6 | PROD_SICHERUNG sans SECOURS | tué |
| X7 | .gitignore sans VERLAUF-SECOURS | tué |
| Y1 | leeren : tables écrites malgré la relecture non conforme | tué |
| Y2 | leeren : halt(relFehler) retiré | tué |
| Y3 | leeren : l'exception de relecture remonte | tué |
| Y4 | leeren : la trace ne dit pas la relecture | tué |
| Y5 | r6 : secours sans akteur admis | tué |
| Y6 | r6 : felder vide ou non-liste admis | tué |
| Y7 | r6 : felder hors liste admis | tué |
| Y8 | r6 : liste blanche élargie à `id` | tué |
| Y9 | retour sans --akteur admis | tué |
| Y10 | retour : essai de la trace ignoré | tué |
| Y11 | retour : pas de secours | tué |
| Y12 | retour : trace manquante → rc 0 | tué |
| Y13 | retour interrompu : pas de trace | **survit** (n5-1) |
| Y14 | retour partiel tracé comme complet | **survit** (n5-1) |
| Y15 | ersetzen : relecture tombée → rc 0 | tué |
| Y16 | ersetzen : relecture qui jette (exception) | tué |

Chaque mutant est une substitution unique (motif vérifié présent une seule fois), suivie du banc concerné, puis de la restauration du fichier. Le worktree est propre à la fin et a été supprimé.

Aucune connexion prod ni staging, aucun stash, aucun force-push, aucune PR, aucun commentaire GitHub. `coord/okt-umschluesseln` n'est pas touchée.
