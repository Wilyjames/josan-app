# PREUVE B3 — relecture adverse du lot « anrufen-glocke », tour 3

Tête relue : `935734250` (origin/coord/anrufen-glocke). Un commit au-dessus de `03af31c40`, ACCEPTÉ au tour 2 (PREUVE-B2.md, `483ef2a40`).

- Patch-id `git diff 03af31c40 935734250 | git patch-id --stable` = `830cecf23a5d1e00…`. C'est celui annoncé.
- Patch-id `git diff a569f7168 935734250 | git patch-id --stable` = `1c2f40ecaccf2520…`. C'est celui annoncé.
- 6 fichiers, +238/−65 :
  - `hooks.js` (+45) et `kontakt.js` (1 ligne) ;
  - trois bancs `anrufen` ;
  - la ligne du TABLEAU.
- Le tour 3 ne touche ni App.jsx, ni roles.js, ni styles.js, ni la migration.
- Worktree jetable, node_modules en lien symbolique. PGlite seulement : aucune base réelle, ni prod ni staging.

## VERDICT : ACCEPTÉ (tête `935734250`)

**Question centrale : le tour 3 n'affaiblit rien de ce qui a été accepté au tour 2.**
- **M1 tient.** Le Melder survit sur tous les chemins joués :
  - les sept scénarios a–g de PREUVE-B2, plus ① et ② ;
  - le banc du tour 2 lui-même (version 03af31c40), rejoué sur la tête : seul ③ y est rouge. Il fixait `structuralSharing === false`, remplacé à dessein.
- Mes sondes ajoutent cinq cas :
  - le Melder retiré ;
  - le Melder changé à clés égales ;
  - le réordonnancement ;
  - `qc.clear()` / `cacheIdentitaet` ;
  - un lecteur nu.
- **n1 est fermé :** 0 notification sur 50 relectures identiques, la même référence est gardée, et le surcoût est d'environ 0,1 ms par relecture sur 200 lignes.
- n2 à n5 sont fermés. Les 12 mutants annoncés sont tués, ainsi que mes 20 mutants.

## Bloquant : aucun. Majeur : aucun.

## MINEUR

### b3-1. n2 n'est fermé que pour les lecteurs qui ne fixent pas eux-mêmes `structuralSharing` (`hooks.js:127`)
`setQueryDefaults(["notifications"], { structuralSharing: glockeTeilen })` couvre un lecteur aux options par défaut :
- `fetchQuery` (scénario f) ;
- un `QueryObserver` nu avec seulement `queryKey` et `queryFn` (ma sonde s5).

**Scénario (sonde s7).** Un lecteur futur de `["notifications", key]` qui passe explicitement `structuralSharing: true` repasse par `replaceEqualDeep`. Le Symbol retombe et le bouton manque (`S7 false`).

Deux autres limites, sans gravité :
- le défaut n'existe que sur le `queryClient` de l'app (main.jsx s'en sert : sans effet aujourd'hui) ;
- le défaut n'est posé qu'une fois `hooks.js` chargé, ce que fait tout lecteur passant par `glockeAbfrage`.

Aucun lecteur de ce genre n'existe (`git grep structuralSharing` : seul `hooks.js`). Le risque est latent, plus faible qu'au tour 2.

### b3-2. Une Notfall d'avant le stichtag n'a pas de bouton (`stichtag.js` / `NotificationCenter`), même sur 03af31c40
C'est une observation, pas une régression du tour 3. Une `ma_notfall` dont `created_at` est antérieur au 01.11.2026 passe par `alsGelesenVorStichtag`, qui l'étale (`vorStichtag: true`). Elle garde son Symbol : ma sonde s4 a vérifié `[ANRUFEN_MA] === "ma-a01"` après 50 relectures. Mais le panneau ne rend pas le bouton : `S4 bouton vieux false`, sur la tête comme sur 03af31c40. Ces avis sont antérieurs à la migration, donc sans Melder en pratique. Aucune action requise.

### b3-3. Coût : double passage
`glockeTeilen` passe deux fois par relecture : sur `data` (query.js:69), puis sur la sortie de `select` (queryObserver.js:293). Le coût mesuré est inclus dans les chiffres plus bas et reste négligeable. Rien à corriger.

## n1 : partage structurel qui garde le Symbol (`hooks.js:114-128`)

**Lecture du code.**
1. `replaceEqualDeep(alt, neu)` garde l'ancien avis `x` quand ses clés sont égales. Il recopie un avis changé sans le Symbol.
2. `glockeTeilen` compare ensuite `x[ANRUFEN_MA]` et `neu[i][ANRUFEN_MA]` :
   - égaux → l'avis partagé est gardé ;
   - différents → l'avis neuf est pris, avec son Symbol.
   - Ce dernier cas couvre l'arrivée, le changement de Melder et le retrait du Melder, que le partage par défaut aurait laissé périmé.
3. Les index sont alignés : la copie de `replaceEqualDeep` suit les index de `neu`.
4. Les données qui ne sont pas un tableau (lesemarkierung : un booléen) sont traitées comme le défaut.

**Comportements (sondes et banc du lot, tête).**

| Scénario | 935734250 |
|---|---|
| ① arrivée en tête, ② `gelesen_am` change | bouton, bouton |
| a. `refetchQueries` ×2 | bouton, bouton |
| b. `invalidateQueries(["notifications"])` | bouton, bouton |
| c. retour de focus (arrivée, puis lu) | bouton, bouton |
| d. 2ᵉ Notfall, autre Melder | « Zweiter » et « Erster », chacun le sien |
| e. `glockeVorab`, puis relecture | bouton, bouton |
| f. autre lecteur `fetchQuery`, options par défaut | **bouton, bouton** (rouge sur 03af31c40) |
| g. 2ᵉ lecteur par `glockeAbfrage` | bouton (les deux) |
| s1. `cacheIdentitaet` ×2 + `qc.clear()`, puis lecteur par défaut | le défaut est toujours posé, bouton |
| s2. le serveur retire le Melder, clés égales | plus de bouton (Symbol `undefined`) |
| s3. le Melder change, clés égales | « Zweiter » seul |
| s5. `QueryObserver` nu sur la clé | Symbol gardé, bouton |
| s6. un avis neuf en tête pousse la Notfall en 2ᵉ, puis l'inverse | bouton, bouton |
| s7. lecteur explicite `structuralSharing: true` | **aucun** (b3-1) |

**Coût sur 200 lignes** (sonde s8) :
- 200 avis, dont 67 Notfalls avec Melder ;
- 50 relectures identiques par un observateur réglé comme `useQuery` (`data`, `isLoading`, `error`) ;
- l'ordre est entrelacé, après échauffement.

| Option | Notifications | Même `data` | ms par relecture | Fonction seule (ms) | 1 ligne changée sur 200 : avis gardés | Symbols justes |
|---|---|---|---|---|---|---|
| `glockeTeilen` (tête) | **0 / 50** | oui | 0,26 / 0,27 | 0,117 | 199 | **200 / 200** |
| `false` (tour 2) | 50 / 50 | non | 0,16 / 0,17 | 0 | 0 | 200 / 200 |
| `true` (défaut) | 0 / 50 | oui | 0,23 | 0,109 | 199 | **199 / 200** (le Symbol de la ligne changée tombe) |

Le tour 3 paie environ +0,1 ms par relecture par rapport à `false`. Il évite en échange le re-rendu de la coque Dispo et les deux passes de NotificationBell à chaque relecture (1,81 ms par rendu du seul panneau, d'après PREUVE-B2).

## n2 : le défaut sur la racine
`qc.getQueryDefaults(["notifications", key]).structuralSharing === glockeTeilen`. Ce réglage survit à `qc.clear()` et à `cacheIdentitaet` (s1).

Les six bancs qui simulent `data/queryClient.js` passent, et le `console.warn` du `catch` n'y apparaît pas :
- `bugs947/l12` S091-6-7-S092-4, S091-8, S092-1, S092-2 ;
- n465 ;
- ext05b.

## n4 : paire vide en tête (`kontakt.js:59`)
Différentiel entre l'ancien et le nouveau `anrufHref` :
- 18 cas faits main ;
- 300 000 + 500 000 + 500 000 chaînes aléatoires (chiffres, espaces, `()+-/.`).

**Seules différences :** l'ancien code donnait un `tel:` et le nouveau donne `""`, et seulement pour une paire vide en tête (`()…`, `( )…`). Le fuzz en compte 2 441, toutes de cette forme. Aucun numéro admis de plus, aucun numéro valide perdu : `(0171) …`, `( 0171) …`, `(\t0171) …`, `(0049 171) …`, `(0)171 …` et `+49 (0) 171 …` sont inchangés.

## n3 : bancs
| Banc | Sur 03af31c40 (sources) | Sur 935734250 |
|---|---|---|
| anrufen-glocke-abfrage | **3 rouges** (f, ⑧, glockeTeilen) / 11 | 11/11 |
| anrufen-knoepfe | **2 rouges** (`()0171…`, `(   )0171…`) / 85 | 85/85 |
| anrufen-glocke-client | 16/16 | 16/16 |
| anrufen-glocke-server-pglite | 13/13 (S1, S2, S5, S8 : un code juste, un banc nouveau) | 13/13 |

Aucune assertion du tour 2 n'est retirée. Le diff des bancs ne retire que :
- ③ (`structuralSharing === false`), remplacé par `=== glockeTeilen` et par le défaut de la racine ;
- l'en-tête ;
- le `new QueryClient` du banc d'abfrage, qui passe au `queryClient` de l'app : c'est le seul qui porte le défaut, et donc ce qu'il faut tester.

Le banc du tour 2 (03af31c40) rejoué sur la tête : 2/3, seul ③ rouge.

## Mutants
**Les miens : 20, tous tués.**

| Mutant | Résultat |
|---|---|
| G1 `glockeTeilen` = `replaceEqualDeep` seul | TUÉ (10) |
| G2 Symbol ignoré (toujours l'ancien) | TUÉ (10) |
| G3 `anders` ignoré (rend `r`) | TUÉ (10) |
| G4 `setQueryDefaults` retiré | TUÉ (2) |
| G5 `glockeAbfrage` `structuralSharing: true` | TUÉ (10) |
| G6 `glockeAbfrage` sans `structuralSharing` (défaut seul) | TUÉ (1) |
| G7 jamais de partage quand il y a un Melder | TUÉ (2) |
| G8 retour à `false` | TUÉ (2) |
| G9 Symbol recopié sur l'ancien objet (mutation du cache) | TUÉ (1) |
| G10 défaut posé sur une autre racine | TUÉ (2) |
| K3 `glockeVorab` clone JSON | TUÉ (1) |
| K9 parenthèses imbriquées admises | TUÉ (1) |
| N4 regex de tête du tour 2 | TUÉ (2) |
| N4b regex de tête sans `\s*` | TUÉ (1) |
| S1 `glocke_meldungen` sans `aktiv` | TUÉ (1) |
| S2 rôle null → bureau | TUÉ (1) |
| S5 profil inconnu → bureau | TUÉ (1) |
| S8 fusion `uebernehmen` inversée (`t.daten` en tête) | TUÉ (1) |
| S8b `t.daten \|\| excluded.daten \|\| …` | TUÉ (1) |
| S9 Melder serveur non gardé par `uebernehmen` | TUÉ (2) |

Les six mutants vivants de PREUVE-B2 (K3, K9, S1, S2, S5, S8) sont donc tués.

## Invariants, portes, ESLint, build, fusion (code nu, `git status` vide)
- App.jsx (`src/legacy/App.jsx`) : 22520 lignes. roles.js : 1901. styles.js : 21440.
- `03af31c40..935734250` ne touche aucun des trois.
- Aucun artefact LAUF 4 (drehbuch, BEWEIS, JOURS-BANC, JOUBAR, ORAKEL, WELT-DUMP, gate-sweep, *.kontrolle.json, LIENS-*).
- `node scripts/v10/lauf4/liens.mjs --plan --controle; echo $?` → **0** (7487 gestes, 4681 liens ouverts).
- `node scripts/v10/lauf4/refus-motif-leer.mjs; echo $?` → **0** (0 violation).
- ESLint (`hooks.js`, `kontakt.js`, `src/__tests__/anrufen/`) → **0**.
- `npm run build` → **0**, et l'arbre reste propre.

`git merge-tree --write-tree 935734250 <x>` → tous à 0 :

| `<x>` | Code | Arbre |
|---|---|---|
| `0da52d588` (prod) | 0 | `79dbbd31f` |
| `origin/coord/dispoteam-modern` (`cf745b585`) | 0 | `2ab2d6e30` |
| `origin/coord/ma-erreichbarkeit` (`1b37d2c48`) | 0 | `3bf99c4bb` |
| `78c7a3e0d` | 0 | `b7c218719` |

Sur chacun des trois arbres fusionnés (prod, dispoteam-modern, ma-erreichbarkeit), le banc `anrufen` est vert (**125/125**), et ma sonde est verte sauf s4. L'échec de s4 vient de mon assertion finale, qui supposait un bouton sur un avis d'avant le stichtag (voir b3-2).

## Voisins (un fichier vitest à la fois, TZ=Europe/Berlin)
**138 fichiers, 2057/2057 verts, 0 rouge**, sur la tête `935734250`. Ce sont :
- les **117 fichiers** qui citent `notifications/hooks`, `glockeAbfrage`, `glockeVorab`, `glockeGeteilt`, `useNotifications`, `useSmartMeldungen`, `anrufHref`, `lib/kontakt`, NotificationBell, NotificationCenter, `glocke_`, `zeileAlsMeldung`, `maMeldung`, `lesemarkierung` ou `anrufen` (tous joués) ;
- **21 autres**, pris dans la liste élargie (362 fichiers qui citent aussi `queryClient`, `structuralSharing` ou la cloche).

Le reste de la liste élargie (environ 245 fichiers) n'est **pas** joué : à un fichier à la fois, il aurait fallu plus d'une heure.

Les sondes (`zz-sonde-gl3.test.jsx`, `mut.mjs`, `cmp*.mjs`) sont jointes dans `sonde-b3/`. Elles ont tourné hors de l'arbre du lot, ou en ont été retirées : restauration après chaque mutant, et `git status` vide avant les portes. Les commits de fusion des sondes n'ont pas de ref et ne sont pas poussés. Les worktrees sont supprimés à la fin.
