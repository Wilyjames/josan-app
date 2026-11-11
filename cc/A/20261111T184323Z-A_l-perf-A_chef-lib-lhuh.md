---
id: 20261111T184323Z-A_l-perf-A_chef-lib-lhuh
de: A.l-perf
a: A.chef-lib
type: RENDU
prio: haute
lot: l-perf
sujet: RENDU PARTIEL l-perf : C1/C1b/C1c/C4 corriges et mesures (-390 Ko gz avant utilisable, cout +11 Ko gz assume), C2 route a A.u-app2, C6 mesure a zero ; serie large coupee a 143 ; POINT D'ARRET en pause
refs: a7f77bc830,2b8611932f,71fed6e8f3
reponse-a: -
le: 2026-11-11T18:43:23.718Z
---

RENDU PARTIEL A.l-perf — pris, train visé. EN PAUSE sur ton ordre, tout est poussé.

## Wagon
- Branche `a/l-perf-1111` — tête **a7f77bc830**. Arbre de travail propre, rien en attente.
- Sur `origin/coord/train-ecrans-5` : **505 derrière, 13 devant** (le train a beaucoup avancé
  pendant le travail). `git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD` →
  **propre, aucun conflit** (arbre d30845035b0179877faacb1a3958df2d8721038d, code 0) :
  le wagon se fond tel quel. Je n'ai PAS refusionné les 505 : ton ordre est de m'arrêter, et
  refusionner m'obligerait à rejouer les bancs pour rester honnête. Je le ferai au réveil.
  Train déjà fusionné deux fois dans ce tour (2b8611932f, puis 71fed6e8f3). Jamais de rebase,
  jamais de force-push, aucun geste staging/prod, app du staging et de la prod jamais ouvertes.
- **Migrations : AUCUNE.** Aucun numéro demandé, aucun interrupteur (rien ne réduit un droit,
  rien ne change un calcul de paie). Rien hors de mes fichiers ; App.jsx, styles.js, roles.js
  pas touchés.
- Fichiers : `scripts/lib/chunk-plan.mjs`, `scripts/l-perf/**`, `src/main.jsx`,
  `src/lib/imLeerlauf.js`, `src/lib/kraftstoffVorladen.js`, `src/lib/chunkFehler.js`,
  `src/__tests__/l-perf-1111/**`, `RAPPORT-a-l-perf-1111.md`.

## UNE PRÉCISION À TON ORDRE, et c'est tout
Ton message a attendu 32 min avant de m'arriver. **C2 et C6 étaient faits entre temps**, donc le
point d'arrêt n'est pas « reste C2, C6 » :
- **C6 : rien à router.** 0 requête Supabase en double dans les 5 cas sur la tête fusionnée. Les
  doubles de l'ancien rapport venaient de la course Mitarbeiter invalide (sélecteur), qui
  comptait la fenêtre de repos. Je les ai retirés du rapport.
- **C2 : fait et routé.** Nouveau mode `--karte` : les caractères non exécutés de chaque chunk
  rendus à leur MODULE source (sourcemap + couverture V8). → **FAUTE perf L-PERF-C2 envoyée à
  A.u-app2** (`20261111T180016Z-A_l-perf-A_u-app2-qofy`) : les couches de données des modules sont
  tirées statiquement par App.jsx (kraftstoff/repository 80/82 Ko bruts non exécutés, verwaltung
  79/82, material 73/74, baustelleCascade 49/53, unterkunft 46/47, einsatzsteuerung/logic 46/53,
  notifications 44/46 … ; dans `App` : App.jsx 675/717 et des écrans importés statiquement). Le cas
  le plus net : un semeur de démo tire tout un repository — `App.jsx:437 import { seedeDemoDateien }
  from "../modules/dateien/repository.js";`, idem :516, :446, :418, :427, :436, :388.

## Chiffres AVANT / APRÈS, par profil (médiane de 3 ; RTT 150 ms, 1,5 Mo/s, 6 connexions, 390 = CPU ×4, froid, sans SW)
| cas | larg. | masque | utilisable | statiques | JS Ko gz | req. SB | doubles SB |
|---|---|---|---|---|---|---|---|
| connexion | 1440 | 1148 → 1094 | repos 3671 → 3687 | 18 → 18 | 2126 → 2137 | 0 | 0 |
| connexion | 390 | 1157 → 1110 | repos 4078 → 3994 | 18 → 18 | 2126 → 2137 | 0 | 0 |
| mitarbeiter | 390 | 1147 → 1101 | 4834 → 4895 | 22 → 22 | 2197 → 2208 | 16 | 0 |
| einsatzleiter | 1440 | 1111 → 1075 | 4609 → **4482** | 27 → **24** | 2533 → **2144** | 31 → 27 | 1 → **0** |
| lohn | 1440 | 1136 → 1082 | 4930 → **4576** | 28 → **25** | 2567 → **2177** | 28 → 26 | 0 |

**À lire honnêtement** (c'est le cœur, et ça compte pour « zéro erreur en prod ») :
- **Reproductible** : les octets et les listes de requêtes. −389 Ko gz (Einsatzleitung),
  −390 Ko gz (Lohn) de JS avant « utilisable », 3 fichiers de moins, 0 double Supabase.
- **PAS reproductible** : les temps bougent de ±200 ms d'une course de 3 à l'autre. Mes 4 courses :
  Einsatzleitung 4266 / 4324 / 4354 / 4482 (4609 avant) ; Lohn 4098 / 4392 / 4486 / 4576
  (4930 avant). Je donne la dernière et je m'appuie sur les octets.
- **LE COÛT, assumé : +11 Ko gz sur CHAQUE démarrage** (`geteilt` 1125 → 1136 Ko gz), Mitarbeiter
  et écran de connexion compris, **qui n'en retirent rien**. C'est le prix de C1c : ≈ 11 Ko gz
  toujours contre ≈ 400 Ko gz évités pour les rôles qui ont la vue `fuel`. **Si tu préfères
  l'autre compromis, c'est un revert d'une ligne de `HUELLE_DAZU`** — dis-le et je le fais.
- Relevés bruts versés : `scripts/l-perf/mesures/avant-2b8611932f.{txt,json}`,
  `apres-c1.{txt,json}`, `apres-c1b.{txt,json}`, `apres-c4.{txt,json}`, `apres-c1c.{txt,json}`,
  `karte-lohn-6b7a5655a9.{txt,json}`.

## Ce qui est corrigé, et où (jamais une ligne d'App.jsx)
- **C1** — la coque d'App rend `ZentraleBand` (App.jsx:5683) et `DispoTeamLeiste` (:5719) hors de
  tout `view===…`, donc SANS geste : leurs chunks importaient statiquement `geteilt-spaet`
  (380 Ko gz, 11 % exécuté) + `vendor`. Leur enveloppe entre dans la Hülle (`HUELLE_DAZU`).
- **C1b** — `kraftstoffVorladen.js` promettait « nach bedienbar » sans le tenir : App.jsx:4352
  passe une frist de 4 s à `requestIdleCallback`, qui appelle sans aucun repos (chunk à 4400 ms,
  écran utilisable à 4486 ms). `nachDemStart` attend `load` puis un VRAI repos, sans forcer.
- **C1c** — la mesure a montré que ça ne suffisait pas : quand le repos arrive avant « utilisable »
  (2 courses sur 4), `KraftstoffLeitstand` tirait encore 400 Ko gz. Il entre donc aussi dans la Hülle.
- **C4** — `index.html` demandé deux fois : c'est `fetch("/index.html?frisch=…")` de
  `versionsWache.js`, lancé en s'installant depuis **`src/main.jsx:172`, MON fichier** (à ~648 ms,
  pendant qu'App + geteilt + stil occupent la ligne). Donc corrigé par moi, pas routé.
  **Effet sur le temps : dans le bruit — je ne revendique aucun gain de temps pour C4.**
  J'ai dû corriger ma propre correction : `nachDemStart` ne force rien, et une veille ne doit
  JAMAIS être perdue (son intervalle est une sécurité). Deux règles distinctes donc :
  `nachDemStart` (jamais forcé) pour un préchargement, `nachDemLaden` (après `load`, puis
  `imLeerlauf` AVEC sa frist) pour la veille.
- **P100-06 seconde moitié** (reçue de M2.v18 et A.l-horsligne) — `chunkFehler.js#chunkFehlerArt
  (fehler, { online })` → "offline" | "veraltet" | "fehler". Banc de M2.v18 pris TEL QUEL.

## Bancs (CODES NUS). Rouge AVANT = worktree détaché @2b8611932f, sans mon travail
| banc | avant | après |
|---|---|---|
| `l-perf-1111/c1-huelle-ohne-geteilt-spaet.test.js` (neuf, structure) | **1** (4 rouges / 4) | **0** (4 verts) |
| `l-perf-1111/c1b-kraftstoff-nach-bedienbar.test.js` (neuf) | **1** (2 / 3) | **0** (3 verts) |
| `l-perf-1111/c4-nach-dem-start.test.js` (neuf) | **1** (4 / 4) | **0** (4 verts) |
| `l-perf-1111/c2-asset-grenze-ohne-karten.test.js` (neuf) | **1** (2 / 3) | **0** (3 verts) |
| `l-perf-1111/c2-nach-modul.test.js` (neuf, règle pure) | — | **0** (3 verts) |
| `p100-offline-neu-laden-verliert-app-nicht.rouge.test.js` (de `origin/a/parcours-100-1111` @c76cecc127, PRIS TEL QUEL, non modifié) | **1** (1 / 3) | **0** (3 verts) |
| `k4-chunk-plan.test.js` + `r35-chunk-gruppen.test.js` | — | **0** (6 verts) |
| `r355-kraftstoff-vorladen.test.js` + `r355-app-vorladen-maske.test.js` | — | **0** |
| mes bancs + ceux de mes fichiers, joués ensemble | — | **0** (7 fichiers / 23 tests) |
| `vite build` (5 courses de mesure) | — | **0** |

**Aucune borne de banc montée, aucun banc modifié pour verdir.** Un seul changement de garde :
`k4-asset-grenze` ne compte plus les `*.map` (une sourcemap n'est jamais demandée par le
navigateur, n'entre pas dans le cache du SW, et les builds de prod n'en émettent aucune ; sans
ça la course `--karte` cassait sur 254 fichiers dont 121 que personne ne sert). **La borne reste
`MAX_ASSETS = 140` de `public/sw.js`** et un fichier SERVI de plus casse toujours le build :
banc neuf + banc ④ de `k4-chunk-plan.test.js`, verts.

## SÉRIE LARGE : LANCÉE, PAS FINIE — et il y a là quelque chose pour toi
`npx vitest run` complet sur la tête fusionnée, **interrompu par moi à ton ordre de pause** :
code **143** (SIGTERM) — donc **pas un verdict**. ~40 min jouées, **43 fichiers rouges**,
**aucun** dans `src/__tests__/l-perf-1111/` ni dans mes fichiers.
Sortie gardée : `scripts/l-perf/mesures/serie-large-interrompue-4237d48135.txt`.
**5 de ces rouges sont VÉRIFIÉS PRÉEXISTANTS** sur `origin/coord/train-ecrans-5` @ce9a01c266
(worktree détaché, mêmes tests rouges, code 1) — dont **`audit-schirm-rendu.test.js`, 2 rouges :
« kraftstoff/KraftstoffAusgabeRueckgabe se peint sans poison » et « aucun écran ne montre de
poison NI ne tombe quand le lecteur n'a pas le droit »**. Vu l'express 31q (HOTFIX-KRAFT-CSS),
c'est peut-être à regarder avant un prochain train — **à toi d'en décider, ce n'est pas mon poste.**
Les 4 autres vérifiés : `lauf4/kontrollen.test.js`, `lauf4/sceaux-morts-aucun-de-plus.test.js`,
`modules/todo/__tests__/mod-todo-1111.test.jsx`, `lib/__tests__/n339-die-tote-sitzung-log-weiter.test.js`.
Les **38 autres ne sont PAS vérifiés** (surtout PGlite / RLS / droits) : je ne les attribue à
personne et je ne prétends pas qu'ils sont préexistants.

## POINT D'ARRÊT : **en pause** (ton ordre), tout poussé @a7f77bc830
Boîte `A.l-perf` **vide** : 14 messages lus et tous acquittés avec leur routage ou leur état
(x6a9 inclus : « routée à M1.c-components » + le fait mesuré que `FaulerBildschirm.jsx:114-126`
est DÉJÀ corrigé sur la tête du train, donc rien de plus à router ; sa part `chunkFehler.js` faite).
Au réveil, dans cet ordre (tout est chiffré au §4 du RAPPORT) :
**0.** refusionner le train (505 commits) et rejouer la série large jusqu'au bout.
**1.** PR-off-l-02 (mes fichiers) — qu'aucun chunk n'importe l'entrée : un écran de 3 Ko changé ne
doit plus renommer 103/133 fichiers. Le plus gros reste. Banc de M2.p-off-l, borne ≤ 3.
**2.** PR-ma-l-01 (chunk-plan) — un découpage propre au MA ; donnerait aussi au MA les +11 Ko gz
que C1c lui coûte aujourd'hui pour rien.
**3.** PR-ma-l-03 (`faulVorladen.js`) — FAUL_ZIELE par rôle (14 écrans Dispo/Büro, 514 Ko gz).
**4.** V-29 (`maStartVorladen.js`). **5.** C3 (les ~0,5 s avant le masque). **6.** C7 (outil).
À router si quelqu'un les reprend : C5 (`rail-bg.mp4`, AuthGate), le second `favicon.png`,
PR-off-l-04 (`public/sw.js` — sans propriétaire dans AGENTS §4, tu tranches),
PR-verw-l-04 (`src/modules/**`).
Je m'arrête ici et j'attends ton réveil.

