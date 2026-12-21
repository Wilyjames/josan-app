# RECETTE-N-TETE — recette visuelle sur la tête de la pose n, correctif par correctif (lot interne I119, COORDINATION 2)

19.12.2026. Fenêtre C2-RECETTE-N-PLUS, lot C2-RECETTE-N-TETE. Branche `reprise/c2-recette-n-tete-1219` : docs et banc.
Aucun fichier de paie ouvert. Aucun épinglé touché. Ni prod ni staging : la scène est le build du banc, le réseau est coupé, et
aucune clé read_from n'est posée. Chaque fichier de test tourne seul, `--maxWorkers=1`, en UTC et en Europe/Berlin, par lots de
moins de 30 minutes.

## Base

| | |
|---|---|
| Tête recettée | `reprise/pose-1218-n-essai` @ **`ee81027042`** (⊃ `b19a244ce1`). Elle a avancé à `813997e1de` après la passe : non rejouée. Les deux correctifs ci-dessous (N1, Tafel) sont prouvés sur 813997e1de |
| Ordre | les 47 clés de ALLUMAGE-POSE-N-C2 (`4131c4860a`), puis A17 (48) et alarm_vorrang (49), plus une étape 50 pour la clé de zugang-cle-n (voir plus bas) |
| Profils / largeurs | chefin, einsatzleiter (Disposition), verwaltung (Bürokraft), mitarbeiter × 390 / 1440 |
| Banc | `recette-n-tete/banc-c2-recette-n-tete-1219.jsx.txt` (à copier en `src/modules/v2/ansicht/__tests__/*-chromium.test.jsx`) |

## Le banc sans `strictExecutionOrder` : il passe

Avec `RECETTE_STRENG=0`, la scène est assemblée par l'outil partagé `_chromium.js#buendeln`, sans `strictExecutionOrder`. Elle
se charge sur ee81027042, sans « init_logic$17 », et l'étape 0 donne exactement le même résultat qu'avec. **`b19a244ce1` lève
le défaut.** Toutes les passes de ce rapport utilisent l'assemblage partagé. Le chemin `strictExecutionOrder` reste dans le banc,
pour une base plus ancienne.

Deux ajustements du banc étaient nécessaires sur cette tête. Ce sont des défauts de **banc**, pas de l'app :

1. **Actifs `?worker&url`** (`src/lib/pdfjsLaden.js:54`) : le filtre `?(url|raw|worker|inline)$` ne les reconnaissait pas
   (UNLOADABLE_DEPENDENCY, fichier de test sauté en entier). Ils sont désormais rendus vides, comme les autres actifs Vite. Le
   même filtre se trouve dans `_chromium.js` (partagé, non modifié).
2. **A61 (`kern/appFaul.js`)** : Tafel, Stammqualität, Pilot et Nachweis prennent leur chargeur `faul` dans `kern/appTor.js`.
   Ce dépôt est fait par `components/FaulerBildschirm.jsx` (et `rechte.js`, `fixProfileSicht1216.js` pour `hatRecht` et
   `meineProfile`). L'app les charge dans son morceau d'entrée, pas la scène.
   - Effet : ces écrans rendaient `null` sans erreur, et le banc restait **vert à tort**.
   - Constat : les zones `v2.lage.tafel`, `v2.stammqualitaet`, `v2.nachweis`, `v2.pilot` et `v2.nutzen` étaient absentes à
     l'étape 49 d'une première passe, arrêtée.
   - Remède : la scène importe ces trois modules sous la forme `import * as … from "src/…"`. `buendeln` ne réécrit que
     `from "src/`, donc un `import "src/…"` nu reste non résolu sans erreur.
   - Résultat : ancres identiques à 436faa2846 (RECETTE-N2 §④), plus `v2.inverse.echt`.
   - **À savoir pour tout banc Chromium V2** qui monte ces hôtes par `buendeln`.

## Correctifs seuls : ce qui est déjà dans la tête

| Branche | Tête | Dans ee81027042 ? | Recetté comment |
|---|---|---|---|
| `c2-seul-defauts-1219` | `3d3b1fbb41` | oui (0 commit d'avance) | avec la tête |
| `c2-seul-zyklus-couche-1219` | `7d2cd7fc6b` | oui | avec la tête |
| `c2-seul-lookbehind-banc-1219` | `219e2dbe66` | oui | avec la tête |
| `c2-seul-zyklus-traeger-1219` | `668b3b989c` | oui | avec la tête |
| `c2-seul-nutzen-bilanz-1219` | `cf08a6bb0d` | oui | avec la tête |
| `c2-seul-r33-1219` | `2492304cde` | oui | avec la tête |
| `c2-audit12-gf-1219` | `9430a45e28` | oui | avec la tête |
| `c2-seul-einmal-1219` | `d4a4da78dc` | non (1 commit, aucun source applicatif hors bancs) | arbre jetable, étapes 0 et 49 |
| `c2-seul-ziel-haus-1219` | `51f661bda0` | non (1 commit : `v2/ziel/voreinstellung.js`) | arbre jetable, 49 étapes |
| `c2-zugang-cle-n-1219` | `c269a4e2a3` | non | arbre jetable, 49 étapes + étape 50 |

⚠ **`c2-zugang-cle-n-1219` ne se fusionne plus sur la tête.** Il y a des conflits dans :
- `ansicht/Teile.jsx` (`V2E_ECHT_CSS` de la tête) ;
- `ansicht/lage/V2LageVoll.jsx` (`<ZugangC1Stil />` de la tête) ;
- `ansicht/stil.js` (commentaire C2-LANGSAM) ;
- les fichiers générés.

Pour la recette, je les ai résolus par union dans l'arbre jetable seulement (les deux feuilles, `V2E_ECHT_CSS` et `ZUGANG_CSS`,
s'additionnent ; à clé AUS, la chaîne est identique). **La branche doit être reprise sur la tête par son propriétaire** avant
que B la prenne.

## Tableau : étape × (tête nue / + correctif)

| Lancement | Tête nue | + ziel-haus | + zugang-cle-n | + einmal (ét. 0 et 49) |
|---|---|---|---|---|
| UTC | **55/55** | **55/55** | **55/55** | 6/6 |
| Europe/Berlin | **55/55** | **55/55** | **56/56**, avec captures | 6/6 |
| UTC = Berlin (clés de constats) | oui | oui | oui | oui |
| passe AUS | 0/56 | 0/56 | 0/56 | — |
| ancres à l'étape 49, comparées à la tête nue | — | identiques | identiques | identiques |
| constat causé par le correctif | — | **0** | **0** | **0** |

| Étape | Constat | Tête nue | + correctifs | Verdict |
|---|---|---|---|---|
| 0 (socle) → 49 | N1 « Stand: 2026-12-19 » (Lage : en-tête et panneau Experte ; Terrain · Leitung) | oui, 4 profils × 2 largeurs | oui | **préexistant**, compte 1 → patch besoins (ci-dessous) |
| 28 (`v2_ecran_tafel_1219`) → 49 | « Stand: 2026-12-19 » dans la Tafel « Kennzahlen · Zähler und Nenner », sous la Lage | oui (vu sur capture ; mon contrôle range les dates par écran et l'avait groupée avec N1) | oui | **préexistant, compte 2** → corrigé (ci-dessous) |
| 1 → 49 | paie, motif d'absence, ville, autre personne vue par un MA, zone de direction pour un MA, « h », texte coupé, débordement à 390, console, réseau, undefined/NaN/FR/EN | 0 | 0 | — |
| 49 | « Erneut prüfen » sans effet visible (Terrain · MA) | oui | oui | pas mort : `refresh()`, `V2TerrainMa.jsx:117` |
| 50 (`concept:v2_zugang_1219` AN, la clé de zugang-cle-n) | — | 0 constat causé | 0 constat causé | la clé agit sur la taille des cibles au doigt (2.75rem), que ce banc ne mesure pas ; aucun débordement à 390 |

Aucune étape n'est rouge au sens « défaut nouveau ». **Aucun rouge causé par un correctif : pas d'ALERTE.**

Sur la tête nue, Pilot reste muet pour einsatzleiter, verwaltung et mitarbeiter : c'est la population du pilote (GF,
Administrator). Le code de 6 clés de l'ordre est absent de la tête (`git grep` = 0) et leurs étapes sont sans effet :
`v2_fristen_fragil_1219`, `v2_audit_reste_1219`, `v2_ziel_haus_1219`, `v2_zwei_tabs_c2_1219`,
`v2_kontinuitaet_experte_1219`, `v2_alarm_vorrang_1219`. Depuis 436faa2846, `v2_inverse_reel_1219`,
`v2_abwaegung_rang_1219` et `v2_zugang_c1_1219` y sont, d'où la zone `v2.inverse.echt`.

## Correctif compte 2 : la Tafel (« Stand » en ISO)

- Branche **`reprise/c2-seul-tafel-stand-1219` @ `437e30c4c5`** (depuis `813997e1de` ; ls-remote = local). Correctif seul.
- `src/modules/v2/ansicht/tafel/V2Tafel.jsx:55` : une date AAAA-MM-JJ devient TT.MM.JJJJ, **à l'affichage seulement**. Le
  modèle (`tafelBild`, `planVersion` d'`umfangVergleich`) garde la valeur lue. 0 ligne ajoutée, aucune clé, aucun import,
  aucun lookbehind, aucun px.
- Banc `tafel/__tests__/tafel-stand-datum-1219.test.jsx` : **rouge 1/3 → vert 3/3**, UTC et Berlin.
- Toujours verts : `tafel-1219` 15/15, `tafel-a06-6-1219` 5/5, `tafel-frische-1219` 6/6, `c2-maquette-tafel` 5/5,
  `rechte-c2-ecrans-1219` 15/15, `audit06-1219` 17/17, `design.klassen-existieren` 9/9.
- `audit54` 16/17 : **préexistant**, identique sur 813997e1de sans le correctif.

## BESOIN COMPTE 1 : N1, patch besoins prouvé

`docs/plan-1217/compte2/besoins/n1-stand/` contient `01-n1-stand-datum.patch` et un LISEZ-MOI.

- `V2LageVoll.jsx` l.56 (en-tête) et l.133 (panneau Experte, qui avait aussi l'ISO) ; 0 ligne ajoutée.
- Banc `lage-stand-datum-1219` : rouge 2/3 → vert 3/3, UTC et Berlin.
- Le patch s'applique (`git apply --check`) sur ee81027042 et sur 813997e1de.
- Toujours verts : lage-voll 17/17, lage-null 5/5, rechte-v2-weitere 19/19, glossar-a30 7/7, sprache 9/9, lage-gesten 5/5,
  keine-paie 451/451.
- Rouges préexistants, avec un message identique avant et après le patch : fermeture 11/12, montages-c2 7/8, liste-karte 8/9.

`init_logic$17` : levé par `b19a244ce1` (voir I87). Rien à demander.

## Captures (`recette-n-tete/`, 31 PNG, 64 couleurs, deviceScaleFactor 1, 2,5 Mo)

Arbre « tête + zugang-cle-n », étape 49, même plan que RECETTE-N-PLUS :
- `aus-lage-chefin-390` ;
- chefin à 390 et 1440, et mitarbeiter à 390, pour les 7 hôtes ;
- verwaltung à 390 pour Lage, Wochenplan, Vergleich et Krise ;
- einsatzleiter à 390 pour Vergleich et Pilot ;
- sombre à 390 pour Lage, Vergleich et Krise.

Aucune ne montre de montant de paie, de motif d'absence ou de ville (contrôle automatique à 0, plus relecture de la Lage à 390).
La Lage à 390 montre les trois « Stand » ISO (N1 deux fois, Tafel une fois), avant correctif.
