# PREUVE-R6 — relecture adverse de c680c7fa8 et bb4286b75 (06.11.2026)

Branche examinée : `origin/coord/okt-umschluesseln` (`git branch -r --contains` donne cette seule branche pour les deux commits).
Tout a été jugé en local : PGlite avec toutes les migrations, des sondes, des mutants. Aucune connexion à la prod ni au staging, aucun `--anwenden` contre une base réelle, aucun `.env` dans le worktree jetable.

| commit | patch-id --stable | annoncé | VERDICT |
|---|---|---|---|
| c680c7fa8 (R6, woche-leeren, woche-ersetzen) | 9367264d45cd9a4da91ba6c914e37f56847c10cc | 9367264d45cd… ✔ | **REJETÉ** (1 Majeur) |
| bb4286b75 (outils historiques fermés, garde) | 618ccf24068a65c03549af322d4560322d81217c | 618ccf24068a ✔ | **REJETÉ** (1 Majeur) |

---

## 1. c680c7fa8 — VERDICT : REJETÉ

### Ce qui tient (vérifié)
- **Verrou** : `scripts/reparatur/_rahmen.mjs:23` donne `REPARATUR_FREIGEGEBEN = false`. R6 refuse avec rc 2 avant toute requête (`r6-verlauf-nachtragen.mjs:53`). Le banc le montre, et ma sonde aussi : sans `freigabe`, deux `--anwenden` rendent rc 2 et event_log prend +0.
- **Idempotence réelle** : la sonde S4 fait un passage 1 (1 recopiée) puis un passage 2 avec « Rien à recopier » ; event_log prend +0.
- **ts gardé** : `am` vaut le ts d'origine (et `ts_client`) quand il a moins de 35 jours. Au-delà, la porte met `am = now()` et le ts reste dans `payload.ts_client` ; c'est dit. Le Verlauf trie par `am`, donc les traces recopiées se rangent à leur place historique (S4, `am desc` : c@13:05, b@11:05, a@06:05, p@hier) et pas en tête.
- **akteur** : event_log.akteur reçoit `--akteur`, et l'akteur d'origine part dans `payload.akteur_client`. Mon mutant M10, qui ne le transmet plus, est tué.
- **Entrées invalides de la forme prévue** : une entrée sans aktion, une id null et des details > 64 Kio sont **mises de côté et nommées** (S1).
- **--erwartet** : le compte est exact dans les deux sens (S2 : 3 → rc 2, 5 → rc 2, 4 → rc 0).
- **Aucun DELETE ni UPDATE** : la sonde S3 relève 0 requête delete/update hors chaînes dans le journal de `--anwenden`, et state:eventlog est identique octet pour octet après le passage.
- **La photo avant toute écriture** : dans le journal S3, la photo est la requête n°4 et le premier `verlauf_anhaengen` la n°6.
- **Données personnelles** : les lignes ajoutées ne contiennent que `m@r6.test` et « Probe … » ; « Wilfrid » n'apparaît que dans des textes déplacés, déjà présents avant.
- **ESLint** : 0 nouvelle erreur. Les 3 no-undef d'okt-pruefen-pglite (`process` ×2, `Buffer`) sont **bien sur le parent** (vérifié sur c680c7fa8~1).

### MAJEUR
**M-1 — `scripts/dispo/woche-ersetzen.mjs:578-585` : la trace part APRÈS toutes les écritures sans avoir été éprouvée. Quand elle échoue, il reste une écriture sans aucune trace, le rapport n'est pas écrit et aucun banc ne couvre ce chemin.**
- Le `ref` de `plan_positionen_umgeschluesselt` vaut `{tags, schluessel: recalGeschrieben}` et n'a aucune borne. Or `verlauf_anhaengen` refuse `ref` > 500 caractères.
- Sonde S5 : avec les 17 familles recalées et 6 `chat:konv:*` (des clés que `wocheUmschluesseln.js:574-596` produit), le ref en texte fait **572** caractères. Résultat : `ÉCHEC … trop longue`, rc 1.
- Ce qui reste dans ce scénario : la semaine, app:stammdaten (fiches créées), les tables et les magasins recalés **sont écrits**. **Aucune trace n'existe nulle part.** Avant le commit, la trace atterrissait au moins dans le texte de state:eventlog ; maintenant, R6 ne peut plus la retrouver. `process.exit(1)` part avant la relecture (l.588) et avant le **rapport** `WORTLAUT-527-ERSETZT-*.json` (l.591), qui porte le `rueckweg`.
- Même chose si aucun profil master actif n'existe : l'akteur est cherché **après** les écritures (l.582). woche-leeren, lui, le cherche avant (l.251-255).
- **Aucun banc** : mon mutant M8, qui retire `process.exit(1)` du catch l.585 (une trace manquante devient silencieuse, rc 0), **survit** (okt-pruefen 12/12 vert). Le « woche-ersetzen 1/1 » annoncé ne couvre donc pas « trace absente → rc 1 ».
- woche-ersetzen est **ouvert** (`ANWENDEN_FREIGEGEBEN = true`, l.111) : ce chemin est jouable aujourd'hui.
- Correctif attendu : avant toute écriture, trouver l'akteur et éprouver les entrées (mêmes tests que la porte, ou un `verlauf_anhaengen` dans une transaction annulée comme `tabellenProbe`). Mettre `schluessel` dans `details` plutôt que dans `ref`. Écrire le rapport même quand la trace échoue. Ajouter un banc de « trace refusée » pour woche-ersetzen.

### MINEURS
- m-1 `r6-verlauf-nachtragen.mjs:35-39` : la porte refuse aussi un **appel > 512 Ko** (`dateien` ou n'importe quel champ hors des cinq testés), et `zu_lang` ne le teste pas. Sonde S3 : une entrée avec `dateien` de 600 Ko n'est **pas mise de côté**. On obtient rc 1 « Recopiées : 2/4 » ; l'entrée suivante (ts plus récent) n'est jamais recopiée, et chaque rejeu bute au même endroit. Les 14 entrées de prod mesurées ne sont pas concernées.
- m-2 `r6-verlauf-nachtragen.mjs:32,41` : une entrée **déjà présente** dans event_log (même id) avec un autre ts ou contenu dans le texte est comptée comme présente en silence. Elle n'est ni nommée ni comptée (S1/S4 : `sonde-p-0007`, details différents, absente de la sortie). L'entrée qui n'est pas un objet (chaîne, nombre) est elle aussi ignorée sans être nommée.
- m-3 `r6-verlauf-nachtragen.mjs:76` : `--erwartet` se lit avec `Number()`, si bien que `0x4`, `4.0`, ` 4` et `4e0` sont acceptés pour 4 (S2). Le compte reste exact, seule la saisie est laxiste.
- m-4 Des trous de banc (les mutants survivent, le code est juste d'après mes sondes) : M3 (`--erwartet` trop grand non refusé), M5 (photo déplacée après les écritures), M7 (relecture event_log retirée de `verlaufAnhaengen`). De plus, `nurLesend` (`_rahmen.mjs:42-43`) prend `select public.verlauf_anhaengen(...)` pour une **lecture** (« anhaengen » manque à la liste). La preuve « lectures seules » du banc R6 (`journal.every(nurLesend)`) ne verrait donc pas une trace écrite pendant l'essai à blanc.
- m-5 `scripts/dispo/plan-tabellen.mjs:26` : la trace de woche-* est portée par « le premier master actif par created_at », un profil choisi et non nommé, qui peut être un compte de test. C'est contraire à la règle des réparations (`_rahmen.mjs:130-135`).
- m-6 `woche-leeren.mjs:300-307` : la trace est posée même si les tables ont échoué. Si la trace échoue aussi, `halt(1)` part avant le résumé l.307 (l'ATTENTION l.293-294 est tout de même imprimée).

### Bancs (c680c7fa8)
| banc | commit | parent (nouveaux tests sur l'ancien code) |
|---|---|---|
| reparatur-r6-verlauf-pglite | **9/9** | rouge (module absent) |
| woche-leeren-pglite | **25/25** | **2 rouges** (Verlauf ; R6 trace rc 1) |
| okt-pruefen-pglite | **12/12 + 1 skip** (verrou : woche-ersetzen ouvert) | **1 rouge** (traces event_log) |

### Mutants à moi (c680c7fa8) : 8 tués / 12
| # | mutant | résultat |
|---|---|---|
| M1 | deux contenus non comparés (`r6Verlauf.js:43`) | tué |
| M2 | filtre FEHLT retiré | tué |
| M3 | `--erwartet` : refus seulement si trop petit | **survit** |
| M4 | `--erwartet` : refus seulement si trop grand | tué |
| M5 | photo après les écritures | **survit** |
| M6 | ordre par ts retiré | tué |
| M7 | relecture event_log retirée (`_rahmen.mjs:188`) | **survit** |
| M8 | woche-ersetzen : trace manquante sans rc 1 (l.585) | **survit** |
| M9 | woche-leeren : trace manquante sans rc 1 (l.304) | tué |
| M10 | akteur d'origine non transmis | tué |
| M11 | verrou R6 ouvert | tué |
| M12 | `zu_lang` ignoré | tué |

---

## 2. bb4286b75 — VERDICT : REJETÉ

### Ce qui tient (vérifié)
- **Les 8 outils refusent** avec rc 2 et le refus nommé. Une sonde `--import` **bloque** tout réseau (net/tls/fetch) et tout sous-processus et journalise les lectures (`syncBuiltinESMExports`) : **0 connexion, 0 sous-processus** pour les 8.
- **Exports importables** : `woche-ersetzen.mjs` et `woche-leeren.mjs` s'importent sans sortie, sans réseau et sans exit. excel-import-zuruecknehmen et reset-september gardent leur fermeture dans `if (main)`. Les bancs voisins qui importent ces modules passent (8 fichiers, **142/142**).
- **Garde** : **10/10** sur le commit, **9 rouges/10** sur c680c7fa8. **Lint 0** (okt-pruefen-pglite, garde, historisch, 8 outils).

### MAJEUR
**M-2 — `src/__tests__/eventlog-direkt-garde.test.js:30-35` : la garde ne voit pas une 4e forme, et deux écrivains directs RÉELS de state:eventlog restent ouverts sous scripts/.**
- `scripts/v10/balayage/kaskade-von-hand-schliessen.mjs:49,141-142` : `const EVENTLOG = "state:eventlog"`, puis `cas(welt, EVENTLOG, …)` et `insert into public.app_state … values (${txt(EVENTLOG)}, …)`. C'est **la même classe que R6** (une ligne au Verlauf dans le texte, invisible à l'app), sans verrou.
- `scripts/v10/balayage/verlauf-zuruecksetzen.mjs:65,330` : `schluesselSchreiben(jeton, ref, EVENTLOG_KEY, …)`, nom d'écrivain absent de la liste.
- Sonde du détecteur (les MUSTER copiés tels quels) : **10 formes sur 10 NON VUES**, à savoir alias `const K = EVENTLOG_KEY`, clé construite `'state:'+'eventlog'`, gabarit, appel sur deux lignes, parenthèse imbriquée (`String(welt)`), import renommé `eventlogAnhaengen as anh`, autre nom (`schluesselSchreiben`, `cas`), SQL à clé interpolée, SQL sur deux lignes. Le témoin de la forme 1 est vu.
- Mutant Mb4 (nouvel écrivain `const LOG = "state:eventlog"; cas(welt, LOG, …)` sous scripts/dispo) : **survit**, la garde reste 10/10.
- Hors portée de la garde : tout fichier hors `scripts/`, et les `.cjs` et `.ts`.
- Correctif attendu : fermer kaskade-von-hand-schliessen (et trancher verlauf-zuruecksetzen) ; dans la garde, résoudre les constantes qui valent `state:eventlog`, accepter le multi-ligne, et prendre tout appel dont un argument est la clé ou un alias, plus le SQL à clé interpolée.

### MINEURS
- m-7 « Rien n'est lu » : les 4 outils de `scripts/dispo/` **tentent de lire `.env` et `.env.staging`** à l'import (`sql-mondes.mjs:42-48`, `refs`), avant le refus. C'est local (0 réseau), mais le texte du refus en dit trop. Les 4 de `v10/balayage` ne lisent rien.
- m-8 La garde lance les outils fermés avec `--welt=staging` et l'environnement du parent : seul `SUPABASE_ACCESS_TOKEN` est vidé, et `HTTP(S)_PROXY` pointe vers 127.0.0.1:9, alors que `fetch` de Node ignore ces variables. Si une fermeture régresse sur un poste qui a `.env` et un jeton en fichier, le banc lance un outil historique (en lecture, sans `--anwenden`) contre le staging. Mieux : bloquer réseau et sous-processus par `--import`, comme ma sonde.
- m-9 La garde accepte la présence de `historischGesperrt("…")` n'importe où, même en commentaire. Le lancement (`it.each`) rattrape ce cas (Mb3 tué), mais seulement pour les 8 de la liste.

### Mutants à moi (bb4286b75) : 3 tués / 4
| # | mutant | résultat |
|---|---|---|
| Mb1 | `historischGesperrt` sans `process.exit` | tué (5 rouges) |
| Mb3 | appel mis en commentaire (reset-september) | tué |
| Mb4 | nouvel écrivain alias + `cas()` | **survit** |
| Mb5 | nouvel écrivain, forme 2 littérale | tué |

---

## Méthode, reproductible
- Worktree détaché jetable `scratchpad/rv-r6`, `node_modules` par lien symbolique, sans `.env`. Vitest 4.1.11.
- Rouge sur le parent : `git checkout c680c7fa8~1 -- scripts src/lib` (+ suppression des 2 fichiers nouveaux), avec les tests du commit.
- Sonde R6 (PGlite, toutes migrations, données inventées) : S1 plan ; S2 `--erwartet` ; S3 `--anwenden` avec journal des requêtes (une entrée de 600 Ko de `dateien` au milieu du lot) ; S4 idempotence et ordre du Verlauf ; S5 `verlaufAnhaengen` avec l'entrée exacte de `verlaufEintrag` de woche-ersetzen (23 clés recalées).
- Sonde d'import : `node --import spion.mjs <outil>` qui bloque net/tls/fetch/child_process et journalise `readFileSync`, sans argument `--welt` ni `--anwenden`.
- Les mutants sont appliqués un par un par substitution vérifiée (fichier changé), puis le banc concerné tourne et le fichier est restauré.
