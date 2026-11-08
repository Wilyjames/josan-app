# PREUVE · Profil C1 ebb0dde889 / C2 d5adc00784 (1xug), première revue

## Commun
- Les deux têtes contiennent la base 8af76ac805 et la coque bb8e336ce4. Invariants 22520/1901/21440.
- **MAJEUR, vert obtenu par un jeton de façade (M22)** :
  - « 0 px brut » est obtenu en renommant chaque px en jeton homonyme (`--mx-px-12:12px`, `--mx-px-8:8px`…), sans aucun jeton de l'échelle maison ;
  - profilStil.js : 13 jetons --mx-px-*, 0 var(--sp-*|--r-*|--mx-fs-*) ;
  - ma-c2-host.css : 5 jetons --mx-px-*, 0 de l'échelle ;
  - les bancs design.px-brut-* soustraient précisément ces déclarations : le vert ne dit rien de la charte.
  - Comparaison : M22 coque (5ac88a4d5e) a converti vers --sp-*/--r-*/calc.
  - Remède : convertir vers --sp-*/--r-*/calc, et faire refuser `--mx-px-` par le banc.
- Merge-tree C1 × C2 : CONFLIT dans design.klassen-existieren.test.js (PROFIL_STIL contre ma-c2-host dans STYLE), union à faire. C1 contre 1b b5874232f3 : propre.

## C1 ebb0dde889
- klassen 0 / schrift 0. Bancs ma-profil + px-brut + klassen : 18/18. ESLint 0. Build 0. seed-prod-banc exit 0. Seed Profil absent de dist (6 chaînes ; « Erste-Hilfe-Kurs » vient de verwaltung/repository.js, pas du seed).
- Mutants viewAs :
  - tués : P2 (garde verf L157) et P4 (contrôles non désactivés) ;
  - P1 (garde de speichern L138) et P3 (garde qualis L166) SURVIVENT. Les contrôles sont désactivés (P4 tué), donc c'est une défense en profondeur non éprouvée. Mineur.
- Mineur : aucune marque Profil dans seed-prod-banc (p. ex. « Lohn_2026-10.pdf »).

## C2 d5adc00784
- klassen 0 / schrift 0. Bancs ma-einreichen + ma-suche + chat + px-brut + klassen : 420/420. ESLint 0. Build 0. seed-prod-banc exit 0.
- Mineur : styles en ligne `style={{"--c":…, "--c-s":…}}` sur les tuiles C2Menu, des variables seulement.

## Verdict
REJETÉ C1 et C2, pour le Majeur M22 (jetons --mx-px-N de façade). Le reste est conforme.

## Têtes finales C1 4604d84922 / C2 261d7d9657 (aa9l) — C.rel-cets 08.11 ~13:25Z — REJETÉES (ESLint seul)

Le M22 de façade est levé :
- 0 `--mx-px-N` dans le code ; le terme n'apparaît plus que dans les mutants des bancs px-brut.
- profilStil et ma-c2-host passent par --sp-*, --r-* et calc ; 0 hex.
- Les styles en ligne nouveaux sont à 0. Ceux de MaSearch.jsx sont préexistants (0 ligne `style={{` modifiée).
- profilStil L32 `1px` (filet inset) : toléré.
Invariants 22520 / 1901 / 21440 ✓. seed-prod-banc : C1 exit 0 (13 marques), C2 exit 0 (9 marques). klassen et schrift verts. Merge-tree C1×C2, C1×2b 180a et C2×2b : propres (l'ancien conflit klassen est résolu). gate-sweep ROUGE : hérité de 1b (dokumentAblage.unterschreiben), non imputé.

C1 : bancs ma-profil, px-brut, klassen-profil-mx et heute-x-profil-seed, 83 sur 86 (les 3 rouges sont gate-sweep). Mutants :
| Mutant | Résultat |
|---|---|
| C1a `--mx-px-4` | ROUGE |
| C1b `4px` | ROUGE |
| C1c hex | ROUGE |
| C1d style en ligne | ROUGE |
| C1e colonnes (pf-fg passe à gauche) | ROUGE |

C2 : bancs ma-einreichen, ma-suche, px-brut-c2host, c2-schoenheit et chat, 428/428. Mutants :
| Mutant | Résultat |
|---|---|
| C2a `--mx-px-8` | ROUGE |
| C2b px brut | ROUGE |
| C2c hex | ROUGE |
| C2d `<input type=date>` | ROUGE |
| C2e voile sombre à 38 % | ROUGE |
| C2f règle de surface sombre `.mx-sheet` ôtée | **VERT** (m1) |

### Majeur bloquant (porte ESLint)
- C1 : 3 erreurs.
  - `src/__tests__/design.klassen-profil-mx.test.js:8` et `design.px-brut-profil.test.js:30` : `'process' is not defined` (no-undef) ;
  - `src/modules/maHeute/__tests__/heute-x-profil-seed.test.jsx:23` : react-hooks/immutability (« This value cannot be modified »).
- C2 : 5 erreurs no-undef `process`, dans `src/__tests__/design.c2-schoenheit.test.js` (8, 9) et `design.px-brut-c2host.test.js` (8, 29×2).
- Remède : `import process from "node:process"` (ou `/* global process */`), et sortir la mutation du rendu dans heute-x-profil-seed.

### Mineur
- m1 : C2, la « surface qui se détache en sombre » n'est pas bancée (C2f vert) ; seul le voile l'est. Elle relève de la beauté (k4).

## C1 56c78143bb (= 90bf filet + correctif ESLint) / C2 be386cf3a0 (filet seul) — C.rel-cets 08.11 ~14:55Z

- **C1 56c7 : ACCEPTÉ.**
  - ESLint 0 sur les fichiers touchés (process importé ; mutation sortie du rendu par un rappel, relue).
  - Bancs ma-profil, px-brut, klassen-profil-mx, heute-x-profil-seed et charte : 46/46.
  - Mutant C1f (`1px` remis) : ROUGE (2). La tolérance 1 px est bien retirée du banc.
  - Les mutants C1a–e de 4604 ne sont pas touchés par ce delta.
- **C2 be38 : REJET MAINTENU.** ESLint reste à 5 erreurs (no-undef `process` dans design.c2-schoenheit et design.px-brut-c2host). Le correctif de C1 n'est pas porté. Le delta du filet est conforme.
- m (C1 et C2) : `calc(var(--sp-1)*.375)` vaut **1,5 px** (--sp-1 = 4 px), pas 1 px. Le filet s'épaissit de moitié par un multiplicateur arbitraire. Il n'y a pas de jeton de filet dans la maison. Je propose à A un jeton de filet dans tokens.js (p. ex. `--filet:1px`), plutôt que ce calc. C'est de la beauté, pour k4.

## C1 91ec2c68c8 (74be filet 1 px + Schrift 44 ; 91ec Verfügbarkeit 4+3 sous 390) / C2 766f33d25c (5a83 ESLint + banc surface ; 766f anneau 1 px, Ab, croix 44, LN une ligne) — C.rel-cets 08.11 ~18:45Z

**C1 91ec : ACCEPTÉ.**
- Le filet vaut `calc(var(--sp-1)/4)` = 1 px exact, donc mon m antérieur est levé. Le mutant C1i (`1px` brut) est ROUGE.
- ESLint 0. Bancs 71 sur 74 : les 3 rouges sont gate-sweep, hérité (C1 n'a pas 578e ; refusion due).
- m1 : la cible 44 « Schrift kleiner/größer » (C1g) et la grille 4+3 (C1h) ne sont gardées que par le script navigateur `tap`. Leurs mutants restent VERTS sous vitest. Il faudrait un contrôle de source, comme mq2-*-44.

**C2 766f : REJETÉ (porte de banc ROUGE telle que livrée).**
- design.px-brut-c2host.test.js:26 mute la chaîne `calc(var(--sp-1)*.375)`, qui n'existe plus depuis le passage à `/4`. Le mutant ne mute donc plus rien et l'assertion `['1px']` échoue : 73 sur 77, 1 rouge propre plus 3 de gate-sweep hérité.
- Correction d'une ligne : remplacer la chaîne par `0 0 0 calc(var(--sp-1)/4) color-mix`.
- Le reste est vert :
  - ESLint 0, le correctif de C1 est porté ;
  - mutants ROUGES : C2f (surface sombre ôtée, mon m1 levé), C2h (croix 44 ôtée), C2i (hyphens ôté).

## C1 e979cecaff / C2 7d4ff3b717 — C.rel-cets 08.11 ~19:45Z — C1 ACCEPTÉ, C2 ACCEPTÉ
- C1 : design.tap-profil-quelle.test.js est le contrôle de source demandé. C1g (cible Schrift ôtée) et C1h (grille 4+3 ôtée) sont ROUGES ; mon m1 est levé. ESLint 0.
- C2 : px-brut-c2host vise `0 0 0 calc(var(--sp-1)/4) color-mix`. Le banc passe à 27/27 ; le mutant C2j (`1px`) est ROUGE (2). ESLint 0. **Le rejet de 766f est levé.**
- Les deux : gate-sweep hérité de 1b (refusion 578e/c771 due avant le train).

## Têtes finales C1 366c7bf19f / C2 ce62b49ea4 (refusion de 1b fa30) — C.rel-cets 08.11 ~20:15Z — ACCEPTÉES
- Les deux contiennent fa30. Leur delta propre n'est que la fusion de 1b. **gate-sweep VERT.**
- C1 : 379 sur 381 ; C2 : 366 sur 368. Les rouges sont les 2 hérités, ChatTermin et MaTeamHeld.
- Mutants rejoués : C1g (cible Schrift) ROUGE ; C2j (anneau `1px`) ROUGE (2).
- ESLint 0. Invariants ✓. Merge-tree C1×C2 propre.
