# I154n — Recensement « CSS du compte 2 sans clé » (règle C1 07:11Z)

Tête : `reprise/pose-1218-n-essai` @ `acc4708ade` (contient la correction C1 `9f027c75d4`). Revérifié sur `b11f5dfc1a` : aucun commit COMPTE2 CSS de plus, et le banc de la branche y passe. Le patch C1 est refait pour cette tête. Prod de référence : `0cfa530676`
(mêmes blobs CSS V2 sur `0cf942c777`, `3da90656fb`, `1ec2cda549`). Point de départ : annexe D du BILAN-2 d'I167
(`00c2cba5f2`, 14 commits) — vérifiée, pas refaite.

Règle : tout CSS partagé (stil.js, `*_CSS`, `.css`) passe sous une clé AUS avec sa fiche, et le CSS rendu, clés c2 AUS,
est identique à l'octet.

## Méthode (lecture seule, paie exclue de chaque git log / diff / grep)

1. `git log --no-merges --author=COMPTE2 -- '*.css' '**/stil.js'` donne 6 commits, plus `-G'_CSS' -- src` (hors bancs) qui en donne 21 de plus.
   Un balayage plus large des ajouts (`@media`, `<style`, `x: …rem`, `Stil`) dans les commits COMPTE2 sous `src/` donne aussi
   `940368998b` (V2ZeitBand) et rien d'autre de CSS. Aucun commit COMPTE2 ne touche un fichier `.css`.
2. Commits signés « Claude » venus d'une branche c2 : sur les 364 fusions de branches c2 de la tête, aucun commit « Claude » de
   ces plages ne touche du CSS (`*.css`, `stil*.js`, `*Stil*.jsx`, `styles*.js`, ni `_CSS`). Le seul commit « Claude » au
   libellé c2 (`6bfe3a8078`) ne touche qu'un banc. Les commits « Claude » CSS de la tête (215 au grep `_CSS`, 274 sur `*.css`/`stil*.js`) ne portent aucune marque c2 : compte 1.
3. Pour chaque règle : est-elle injectée seulement si une clé est AN ? Une clé c2 ? Le CSS rendu (et le nœud hôte) clés c2
   AUS est-il celui de la prod ? Les feuilles partagées ont été comparées par sha256 à la prod (export importé tel quel).

## Verdicts

| Commit | Lot | CSS touché | Injecté seulement si | Clés c2 AUS = prod ? | Verdict |
|---|---|---|---|---|---|
| `d5ad28b54b` | C2-ZUGANG (F12) | `ansicht/stil.js` (V2E_CSS) | — | corrigé par C1 `9f027c75d4` | cité seulement |
| `d5ad28b54b` | C2-ZUGANG (F12) | **`lage/stil.js` (V2L_CSS)** : 3 cibles 2.5 → 2.75rem (au bureau aussi), reset de `.v2l-kette` ; **`lage/V2LageVoll.jsx:127`** : style en ligne de la Kette retiré | `concept:v2_ecran_lage_voll_1218` (**clé C1**) | **NON** : la tête porte le blob `9d56e299a7`, la prod `c21185d428` ; le DOM perd `style="list-style:none;margin:0;padding:0"` | **SANS CLÉ, OUVERT** → patch `besoins/I154n/lage-f12/` |
| `ed9d8ce895` | C2-LANGSAM (F17) | `ansicht/stil.js` (V2E_CSS) | — | corrigé par C1 `9f027c75d4` | cité seulement |
| `cff1236f3d` | C2-PATCH-BLOQUANT-M 01 | V2E_CSS (règle `aria-disabled` retirée) et V2Z_CSS (+1 règle) | V2Z_CSS : écrans Zwilling (V2Zwilling) | oui : V2E_CSS et V2Z_CSS = prod au sha256 (déjà en prod `1ec2cda549`) | conforme (retour à l'octet) |
| `daf4a057a9` | C2-MAQUETTE (29) | `PILOT_CSS` local, V2Pilot.jsx | `concept:v2_pilot_1219` (c2 ; `V2PilotTor` → null, écran même pas chargé) | oui (rien de monté) | conforme : CSS local d'un écran c2 |
| `bd9505b61d` | C2-MAQUETTE (29) | `PROFIL_CSS` local, ProfilPilot.jsx | `concept:v2_pilot_profil_1219` (c2, `ProfilPilotTor` → null) | oui | conforme |
| `1f6d900660` | C2-MAQUETTE (29) | `CHOIX_CSS` local, Choix.jsx (le h4 de V2Nutzen est un style en ligne, pas une feuille) | `concept:v2_ecran_choix_1219` (`mitChoix` → l'élément tel quel) ; `concept:v2_ecran_nutzen_1219` (`nutzenDazu`) | oui | conforme |
| `940368998b` | C2-SEUL-ZEITBAND | `.v2z-tab` dans la feuille locale de V2ZeitBand | `concept:v2_ecran_zeit_1219` (`v2ZeitDazu` → l'élément tel quel) | oui | conforme (ajout à la liste du BILAN-2) |
| `49c83d489b` | C2-ECRAN-TAFEL | `tafel/stil.js` neuf | `concept:v2_ecran_tafel_1219` | oui | conforme |
| `cb5839e187` (+ `c1932b05d8` banc) | C2-LISTE-KARTE | `karte/stil.js` neuf | `concept:v2_liste_karte_1219` | oui | conforme |
| `00dde100b8` | ZUGANG-C1 (I137) | `ZugangC1Stil.jsx` neuf | `concept:v2_zugang_c1_1219` (→ null) | oui | conforme |
| `30e53ca546` | C2-MA-OPTIONEN | feuille de MaOptionen neuve | `concept:v2_ma_optionen_1219` | oui | conforme |
| `4cf7d4cb31` | AUDIT-10-4 bis | `HZ_CSS` | `concept:v2_audit_10_4_suite_1219` | oui | conforme |
| `679c417636`, `da739dcf72` | C2-PILOT-BRANCHE | feuille de PilotBranche neuve | `concept:v2_pilot_1218` / pilote | oui | conforme |
| `e6ffc0b94c` (+ `f0742cb453`) | C2-ZWILLING-GRAPHE | feuille de GraphKarte neuve | `concept:v2_zwilling_graphe_1219` | oui | conforme |
| autres hits `_CSS` (`cfe1c7ea32`, `f05c2425d3`, `154bed343d`, `8fa6f000ce`, `b463daf07f`, `cb60fced42`, `d56bd2b41f`, `6d92b75b84`, `593303e9fd`, `aae4a12beb`, `ef2659d5cc`, `f6845bc04e`, `c1932b05d8`) | bancs, générateurs, registres | lisent un `_CSS` sans modifier de feuille servie | — | — | hors champ (aucune règle ajoutée) |

Clés c2 des écrans à CSS local : aucune n'est AN dans `docs/plan-1217/PROD-CLES-0602.tsv` (elles n'y figurent pas, donc elles sont absentes, c'est-à-dire AUS).
**Réserve** : « sans clé propre » (BILAN-2) reste vrai pour daf4/bd95/1f6d. Ces retouches de la maquette suivront leur
écran le jour où sa clé sera allumée. La règle 07:11Z (AUS = octet) est tenue. Si C1 veut une clé par retouche, ce n'est
pas ce lot.

## Le cas ouvert : reste de F12 dans la Lage voll

- `9f027c75d4` n'a corrigé que `ansicht/stil.js`. Dans `lage/stil.js`, F12 avait passé `.v2l-seg button`,
  `.v2l-umfang summary` et `.v2l-chip` de 2.5 à 2.75rem, à toutes les largeurs, et mis le reset de la liste dans `.v2l-kette`.
  Dans `V2LageVoll.jsx`, il avait retiré le style en ligne de `<ol class="v2l-kette">`. Tout cela sans clé.
- Ces changements se voient dès que `concept:v2_ecran_lage_voll_1218` (clé C1) est AN, toutes clés c2 AUS. D'après
  `docs/schalter/fix-v2-lage-null-1219.md`, cette clé est AN en prod depuis 03:33Z. `PROD-CLES-0602.tsv` dit « aus » :
  les deux sources se contredisent, à vérifier par C1. Les fichiers prod restent à l'octet d'avant F12, donc rien n'est en
  prod aujourd'hui, mais la prochaine pose emporterait le changement.
- Les deux fichiers sont du compte 1 (`80e7c451c1` / `c6b4b1ef26`, REPRISE). Le correctif est donc un patch :
  `docs/plan-1217/compte2/besoins/I154n/lage-f12/01-lage-f12-sous-cle.patch` + `LISEZ-MOI.md`. Il ne demande aucune règle
  neuve : `ZUGANG_C1_CSS` (clé c2 `concept:v2_zugang_c1_1219`, fiche existante) couvre déjà, clé AN, les trois cibles au
  téléphone et le reset de `.v2l-kette`, et `lageKetteStil()` existait sans être branché.
- Pourquoi les bancs ne l'ont pas vu : les références de `liste-karte-1219` (base `d5ad28b54b`), `erfunden-experte-1219`
  (base `65399fc859`), `zugang-c1-aus-1219.json` (poses n) et `c2-aus-octet-global-1219` (tête) sont toutes prises
  APRÈS F12.

## Branche c2

`reprise/c2-seul-css-cle-1219`, partie de la tête `acc4708ade` :
- un banc `src/__tests__/c2-css-cle-1219/css-sans-cle-aus-octet.test.jsx`, toutes clés AUS :
  ① V2E_CSS, V2E_ECHT_CSS et V2Z_CSS sont égaux à la prod au sha256 ;
  ② V2Stil ne rend qu'une seule `<style>` et ZugangC1Stil ne rend rien ;
  ③ Pilot, Pilot je Profil, Choix, Zeit et Nutzen : rien n'est monté, aucune `<style>`.
- ce rapport et le patch C1.
Aucun fichier de `src/` servi n'est modifié : le seul cas ouvert est dans des fichiers C1.

## Bancs

Chaque fichier est lancé seul, avec `--maxWorkers=1`, en UTC et en Europe/Berlin, sous le surveillant de paie quand c'est indiqué
(`paie-garde.wache.mjs`, origin/reprise/c-paie-scripts-1219 @ 6389f71fe3, copié dans le scratch, non commité).
- Sur la branche : `css-sans-cle-aus-octet` passe 3/3 en UTC et à Berlin, avec « [wache] 471 lectures, 0 paie ».
  `lohnKontoProfile.js`, `lohnEntscheide1111.js` et `modules/lohn/lohnGruppeQuelle.js` y sont remplacés par vi.mock et jamais ouverts.
- Arbre tête b11f5dfc1a + patch : voir `besoins/I154n/lage-f12/LISEZ-MOI.md`. Le banc du patch, `lage-f12-aus-octet`, passe 3/3
  sous wache (495 lectures, 0 paie) dans les deux fuseaux. Sur le balayage des 31 bancs, 28 sont verts. Les 3 rouges
  (`erfunden-experte-1219`, `lage-echt-10-2`, `moteurs-1216-prod`) ont les mêmes comptes sur la tête nue.
  Les bancs d'écran complet lèvent PaieGelesen sous wache sur la tête nue aussi : c'est le constat systémique C1 de 07:57Z.
- `c2-aus-octet-global-1219` était déjà rouge sur la tête nue acc4708ade (6 cas sur 10). C1 doit réécrire sa référence après la pose.

## Origine de « prod = c21185d428 » et état de concept:v2_zugang_c1_1219

- `c21185d428` est un **blob**, le contenu de `src/modules/v2/ansicht/lage/stil.js`, et non un commit.
  `git rev-parse <ref>:src/modules/v2/ansicht/lage/stil.js` le donne pour 5ad3b1a410, 1ec2cda549, 3da90656fb, 0cf942c777 et 0cfa530676.
  Rien n'a été lancé vers la prod.
- `concept:v2_zugang_c1_1219` (créée par COMPTE2 `00dde100b8`) est AUS partout.
  - Prod 5ad3b1a410 : `git grep` dans src/ ne trouve aucune occurrence, la clé n'existe pas.
  - Tête : le lecteur n'accepte que « an ». Aucune graine, migration ni fiche ne l'allume, et elle est absente de PROD-CLES-0602.
  Aucune clé fix neuve n'est donc nécessaire.

## BESOIN COMPTE 1

1. Poser `besoins/I154n/lage-f12/01-lage-f12-sous-cle.patch` (fait pour b11f5dfc1a), puis lancer
   `node scripts/c2-aus-octet/referenz-schreiben.mjs`.
2. Trancher l'état prod de `concept:v2_ecran_lage_voll_1218` : la fiche fix-v2-lage-null dit AN depuis 03:33Z,
   PROD-CLES-0602 dit « aus ».
3. `erfunden-experte-1219` est rouge sur la tête nue b11f5dfc1a. Les bancs d'écran complet ne passent pas sous wache, pas plus sur la tête nue.
