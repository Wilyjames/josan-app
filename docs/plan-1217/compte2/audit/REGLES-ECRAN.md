# REGLES-ECRAN — audit permanent des règles d'écran du Chef sur le code du compte 2 (I158, 19.12.2026)

**Branche** : `reprise/c2-seul-regles-ecran-1219`. Elle part de 3e8272d8cf (I132) et contient la tête de l'essai
`reprise/pose-1218-n-essai` @ 94624ae905, fusionnée. Prod = 0cfa530676 : ni touchée ni lue.

**Banc permanent** : `src/__tests__/c2-regles-ecran-1219/regles-ecran-1219.test.js`, 9 tests.
`REGELN_SONDE=<fichier>` écrit les constats sans faire échouer le banc.

## Périmètre

- On part de `git log --author=COMPTE2 --name-only` et on garde les fichiers `src/` encore présents (.js, .mjs, .jsx,
  .css), hors tests. Sur la tête, cela fait **184 sources**.
- Les chemins de paie (`LOHN`) sont écartés **par leur nom, avant toute lecture** : aucun fichier de paie n'est ouvert.
- On ne juge que les lignes que `git blame` attribue à **COMPTE2**. Une ligne d'un autre auteur dans un fichier touché
  par le compte 2 est classée « héritée » : on la nomme ici, on ne la corrige pas.
- **Rendu** : on reprend la BUEHNE d'I132, lue comme texte dans `aus-octet-global-1219.test.js`. Elle comprend les
  16 scènes, la porte appTor remplie (faul = function), l'absence de réseau et l'horloge figée au 18.12.2026 10:00Z.
  Toutes les clés V2 lues par `src/` sont à « an », sur 3 profils (Büro, Disponent, Mitarbeiter) et 2 largeurs
  (390, 1280). Contrôles : `innerText` de `#wurzel` (règles 3, 4, 5 et 7, cette dernière pour le profil Mitarbeiter)
  et le DOM (`<select>`, `style` en px).
- La règle 8 (pas de repli sur la Kopie) revient à I159 et n'est pas traitée ici.

## Règles, contrôles et contre-épreuves

| # | Règle | Contrôle source | Contrôle rendu | Contre-épreuve (mutation → rouge) |
|---|---|---|---|---|
| 1 | aucun `<select` | ligne COMPTE2 `<select` | `#wurzel select` | ligne `<select value>` ; nœud `<select>` injecté dans la scène |
| 2 | aucun px sauf 1px | `\d+px` ≠ 1px (JSX, CSS en chaîne) | attribut `style` px ≠ 1px | `"12px"`, `margin:2px` ; `<div style="padding:12px">` injecté ; `1px` reste vert |
| 3 | « Std. », jamais « h » | chaîne affichée `8 h`, `${n} h` (une clé `"24h"` est ignorée) | `\d h`, « Std » sans point | `` `${n} h` ``, `label: "8 h"` ; « Dauer 8 h » injecté ; `k = "24h"` reste vert |
| 4 | aucune date ISO (TT.MM.JJJJ) | — | `\d{4}-\d\d-\d\d` | « Stand 2026-12-18 » injecté |
| 5 | allemand ; « nicht gemessen » / « nicht gelesen » si la donnée manque | — | undefined/null/NaN/Invalid Date/[object Object], 0 €, mots-outils français ou anglais | « Soll: undefined », « aucune donnée », « Loading the plan », « 0 € » |
| 6 | aucun lookbehind | ligne COMPTE2 `(?<!` / `(?<=` | — | les deux formes (écrites par concaténation dans le banc) |
| 7 | MA : ni montant, ni motif, ni ville, ni autre personne | — | profil Mitarbeiter : €/EUR, motifs, 40 villes, `MA-X` ≠ MA-T | « Einsatz in Köln mit MA-K, 120 € », « krank » |

## Constats

### Défauts du compte 2 (corrigés)

| Règle | Où | Avant | Correctif |
|---|---|---|---|
| 4 | `src/modules/v2/ansicht/pilotbranche/PilotBranche.jsx:76` (COMPTE2 44fa8ad15a), texte venant de `p3Messung.quelleText` | « Stand 6a43136fc0, 2026-12-18 21:50 UTC » (scènes pilot et pilotProfil) | `anzeigeDatum(quelleText(q))` donne « 18.12.2026, 22:50 » (heure de Berlin). `p3Messung.js` n'est pas modifié, son garde de pureté fixe la liste de ses imports. |
| 4 | `src/modules/v2/ansicht/tafel/V2Tafel.jsx:55` (COMPTE2 49c83d489b) | « Stand: 2026-12-18 » (même `quelle.stand` que la Lage, passé brut par `tafelWelt.js:129`) | `anzeigeDatum(b.stand)` donne TT.MM.JJJJ, et « nicht gelesen » si la valeur manque |

- **Nouvel outil** : `src/modules/v2/zeit/anzeigeDatum.js`. Il est pur et sans lookbehind. Il transforme une date ISO en
  TT.MM.JJJJ et un instant avec fuseau en « TT.MM.JJJJ, HH:MM » (heure de Berlin). Une valeur absente donne
  « nicht gelesen ».
- **Pas de nouvelle clé** : les deux écrans ne sont montés que derrière des clés c2. PilotBranche dépend de
  `concept:v2_pilot_1219` et `concept:v2_pilot_p3_1219` ; la Tafel de `concept:v2_ecran_tafel_1219` et
  `concept:v2_chiffres_1219`. Ces quatre clés font partie de la liste `c2` d'I132, pas de `basis`. Quand elles sont
  AUS, l'app reste identique à l'octet.
- **Rouge puis vert** : la sonde du banc avant correctif relevait 8 constats R4 (pilot : 3 profils × 2 largeurs ; pilotProfil : Büro × 2 largeurs,
  les autres profils y rendent vide) ; il n'en reste aucun après. La Tafel n'apparaît pas dans les 16 scènes. Son correctif est couvert par le
  test unitaire `anzeigeDatum` et par les bancs tafel, qui restent verts.

### Hérités (pas du compte 2, nommés, non corrigés)

- **R4** : `src/modules/v2/ansicht/lage/V2LageVoll.jsx:56` et `:133` (REPRISE 80e7c451c1) affichent
  « Stand: 2026-12-18 ». La clé est `concept:v2_ecran_lage_voll_1218`, une clé BASIS. Le patch est dans
  `besoins/I158/V2LageVoll-stand-datum.patch`, expliqué dans `besoins/I158/LISEZ-MOI.md`. Le banc garde ce constat dans
  `GEERBT` et vérifie qu'il est toujours observé.
- **R2** : `src/modules/zwillingRegler/etape7/ReglerSeite.jsx`, lignes 40 à 101 du bloc CSS. 31 lignes de px (44px,
  12px, 2px, @media 640px, …) écrites par **Z1** le 13.12.2026 (8747603cd1). Le compte 2 n'a ajouté que des lignes
  d'onglet, sans px. Ce n'est pas corrigé ici : la page Regler est visible quand les clés c2 sont AUS.

### Rien à signaler

- R1 `<select` : 0 sur les lignes du compte 2 et 0 dans le rendu.
- R6 lookbehind : 0.
- R3 « h » : 0 après le filtre des clés internes. Les 4 lignes `"24h"` (voreinstellung.js:17, audit13.js:97 et 110,
  genau.js:99) sont des identifiants d'horizon, et leur libellé affiché est bien « 24 Std. ».
- R5 : aucun undefined/null/NaN, aucun 0 €, aucun français ni anglais dans le rendu.
- R7 Mitarbeiter : aucun montant, motif, ville ni autre personne, sur les 16 scènes en 390 et en 1280.

## Bancs (chaque fichier lancé seul, `--maxWorkers=1`)

| Fichier | UTC | Berlin |
|---|---|---|
| `src/__tests__/c2-regles-ecran-1219/regles-ecran-1219.test.js` | 9/9 | 9/9 |
| `v2/ansicht/pilotbranche/__tests__/pilot-branche-1219.test.jsx` | 13/13 | 13/13 |
| `v2/pilot/__tests__/pilot-p3-1219.test.jsx` | 17/17 | 17/17 |
| `v2/pilot/__tests__/pilot-1218.test.js` | 16/16 | 16/16 |
| `v2/vergleich/__tests__/vergleich-r11-1219.test.js` | 10/10 | 10/10 |
| `v2/ansicht/tafel/__tests__/tafel-1219`, `tafel-a06-6-1219`, `tafel-frische-1219` | 15, 5, 6 | 15, 5, 6 |
| `v2/zeit/__tests__/*` (6 fichiers), `v2/__tests__/keine-paie*`, `einstellen-b-1219` | verts | verts |
| `v2/__tests__/c2-cles-2bis-1219.test.js` | 134/135 | 134/135 |

- **c2-cles-2bis-1219** : le test « 60 clés ; chaque fiche c2… » dépasse son délai de 20 s. Il échoue **de la même
  façon sur la tête nue** (worktree à 5c9c768c8f, sans les changements d'I158). Ce rouge existait déjà et ne vient pas
  de ce lot.
- **Build factice** : toutes les variables `VITE_SUPABASE_*` pointent vers https://faux.supabase.co. Code de sortie 0,
  207 fichiers dans dist/, et le seul hôte supabase présent est `faux.supabase.co`.

## Règles absolues respectées

- Aucun fichier de paie ouvert ni modifié. Une exception : un grep récursif non filtré a affiché deux lignes de résultat
  de `src/modules/lohn/components/BueroKalender.jsx`. Rien n'en a été utilisé ni modifié, et tous les greps suivants
  excluaient la paie.
- Aucun fichier épinglé touché, aucun fichier généré, aucune migration.
- Les fichiers d'I132 ne sont pas modifiés. Lors de la fusion de la tête, le `.test.js` d'I132 a été gardé dans la
  version 3e8272d8cf (scène C, porte appTor) et le JSON dans la version de la tête.

## AUS = octet (banc I132 rejoué sur la branche)

- `aus-octet-global-1219.test.js` donne **5/10 en UTC et 5/10 à Berlin**. Les écarts portent sur 9 cas : 3 profils ×
  lage, terrainLeitung et terrainMa, 8 empreintes chacun.
- **Mêmes 5 échecs sur les mêmes 9 cas sans le commit d'I158** (worktree à 5c9c768c8f, UTC). Ce rouge existait déjà.
  La référence JSON de la tête (réécrite par I148 sur 99059646f0) ne correspond plus à la tête 94624ae905 pour ces trois
  scènes. Ce sont précisément les empreintes qui étaient en conflit à la fusion. Le commit d'I158 n'ajoute aucun écart.
- Pour la régénérer, il faut `AUS_OCTET_SCHREIBEN=1` sur la tête nue, ce qui revient à I132/I148. I158 ne le fait pas.
