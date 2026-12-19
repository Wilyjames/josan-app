# VITESSE 4 — section MZ : « Mein digitaler Zwilling », mesure avant / après (perf:mz_schnell_1218)

Fenêtre V2-MZ, 19.12.2026. Ordre du Chef : « écrans du jumeau ultra rapides au démarrage ». Section MZ de MESURE-VITESSE4
(fenêtre V2-SELBST), écrite à part pour ne pas croiser son fichier.

## Banc
`scripts/vitesse-1218/messen.mjs` de V2-SELBST (reprise/vitesse4-1218 @d146cab3fb ; copie locale avec un champ de plus :
les horaires des morceaux `geteilt*` / `tagesbericht`, Resource Timing). Build réel, double PGlite (r33), JSON de l'API
compressé comme en prod (`--supa-gzip`), `--prod-cache`, CPU ×4, Fast 3G (562,5 ms, 180 Ko/s), rôle Chefin, clés de prod
(PROD-STAND-1218) + `tagesbericht:modul` (sans elle l'entrée « Mein digitaler Zwilling » n'est pas au menu) +
`concept:v2_ecran_mz_1217` (le bloc V2), des DEUX côtés.
- **AVANT** : `pose-1218-n-essai` e1a1bffb40 + la lecture partagée, clé absente (552e384cbf) — même code que la base sous AUS.
- **APRÈS** : 1629017257, build `VITE_PERF_MZ_SCHNELL_1218=an` + clé client `perf:mz_schnell_1218 = an`.
- **à froid** (`--frueh`) : clic sur « Mein digitaler Zwilling » dès que le menu paraît (vague de démarrage en cours).
- **à chaud** : clic après le calme du démarrage.
- Étapes : conteneur de l'écran (`[data-anker=mein-zwilling]`, Planspiel ou bloc V2) → phrase du bloc V2 → données de
  l'écran (`mein-zwilling.leer` ou `mein-zwilling.schritte`). 5 passes alternées par largeur, médiane. ms depuis le clic.

## Résultats
| cas | AVANT conteneur (5) | APRÈS conteneur (5) | méd. Δ | AVANT données | APRÈS données | méd. Δ |
|---|---|---|---|---|---|---|
| à froid 1280 | 9832/9961/9974/9731/9680 | 7530/6510/7852/6806/6832 | **−3,0 s** (9,83 → 6,83) | 11416/11521/11452/11438/11190 | 9938/8592/10122/10167/9923 | **−1,5 s** (11,44 → 9,94) |
| à froid 390 | 9617/10265/9624/9914/9813 | 6850/7573/6501/6700/7687 | **−3,0 s** (9,81 → 6,85) | 11241/12173/11301/11542/11255 | 8337/10123/9283/8351/10066 | **−2,0 s** (11,30 → 9,28) |
| à chaud 1280 | 314/331/266/328/293 | 326/279/254/414/335 | +0,01 s (bruit) | 1772/1774/1707/1768/1827 | 1773/1750/1681/1736/1783 | −0,02 s |
| à chaud 390 | 397/271/316/282/295 | 350/278/322/265/340 | +0,03 s (bruit) | 1756/1632/1684/1632/1613 | 1750/1655/1668/1618/1700 | +0,04 s |

Menu au démarrage, médianes : 4,90 / 4,60 s AVANT, 4,76 / 4,68 s APRÈS (inchangé). Tâches longues pendant l'ouverture à
froid, médianes : 3,9 s → 3,6 s (1280), 3,9 s → 3,2 s (390).

Confirmation indépendante (V2-SELBST, une paire, variante identique, clés + start_schlank) : MZ à froid 8,3 → 4,7 s ;
Regler 8,8 → 5,2 s (il suit par la fermeture) ; menu 4,9 s des deux côtés.

## Cause, mesurée
- Les lectures de MZ ne coûtent qu'≈ 1,3 s : [tagesbericht_mein_zwilling_lesen ∥ zwilling_mein_zwilling_spiegeln →
  zwilling_mein_zwilling_profil_lesen (série voulue : miroir puis lecture pure, INV Z1) ∥ zwilling_meine_ablaeufe].
- AVANT, le morceau `tagesbericht` (154 Ko gz, prêt à +3 s) importait STATIQUEMENT `geteilt-spaet` (926 Ko gz) pour ~22
  de ses modules partagés (tagesbericht/hooks.js — 26 liaisons —, conceptReste/EinZustand.jsx, q2/useSchlange.js,
  meineSchritteV2.js, bueroBreite.jsx, planspiel1215/host/PlanspielTor.jsx…). Parti au démarrage, `geteilt-spaet`
  finissait à +8,4 s : l'écran attendait sa fin.
- APRÈS : `geteilt-mz` (379 Ko gz) porte la Hülle partagée de `tagesbericht/index.js` ; MZ n'attend plus que lui (fini à
  +6,3 s) ; `geteilt-spaet` tombe à 640 Ko gz ; `tagesbericht` à 63 Ko gz.
- Rendre seulement `mitPlanspiel` paresseux n'aurait pas suffi : PlanspielTor n'était qu'1 des ~22 modules.

## Ce qui change
1. **Build** `VITE_PERF_MZ_SCHNELL_1218=an` (scripts/lib/chunk-plan.mjs, groupe `geteilt-mz`, même règle que geteilt-ma).
   AUS : dist identique **octet pour octet** (`diff -r` vide entre 552e384cbf et 1629017257). AN : +1 fichier (161 ≤ 400).
2. **Client** `perf:mz_schnell_1218` : la lecture `tagesbericht_mein_zwilling_lesen` en vol est partagée (écran, bloc V2,
   Planspiel). Dans la configuration mesurée elle ne part qu'une fois (l'écran lit profil_lesen) : sans effet ici, gardée
   pour les profils sans la file par profil.

## Vérifications
- Planspiel s'ouvre (onglet « Planspiel », `.ps1215` peint) AVANT et APRÈS, **0 pageerror** ; une même erreur console 404
  des deux côtés (préexistante).
- Bancs UTC ET Berlin : geteilt-mz-1219 5/5, mz-schnell-1218 6/6, garde-epingles, r35-chunk-gruppen, k4-chunk-plan,
  q11 faul-klein, huelle-leitstand, sw-borne, c2-asset-grenze, xlsx-zellen, ma-schirme-ohne-geteilt-spaet, keine-paie et
  les bancs du dépôt tagesbericht : verts ; 2 rouges identiques sur la base e1a1bffb40 (mz-1218 « App.jsx épinglés »,
  todo/tb-ersatz-bericht-tag « état d'App.jsx ») — préexistants.
- Aucun fichier épinglé touché (PlanspielTor.jsx, MeinZwilling.jsx, App.jsx, tagesbericht/index.js intouchés).
