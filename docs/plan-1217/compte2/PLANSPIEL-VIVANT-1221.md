# PLANSPIEL VIVANT — 21.12.2026 (fenêtre C2-PLANSPIEL-VIVANT, compte 2)

Plainte du Chef (21.12.2026) : « Pourquoi est-ce que le Planspiel ne bouge pas ? Pourquoi la ville est-elle morte ? »
Prod examinée : `ea05d52206` (reprise/c2-hotfix-h68-1221). Correction : branche `c2/planspiel-vivant-1221`.

`planspiel.gen.js` est GÉNÉRÉ : source `docs/planspiel-1215/plan/*.js`, script `scripts/planspiel-1215/app-bauen.mjs`
(sortie identique à l'octet vérifiée sur la prod avant correction).

## Les freins trouvés (lignes de la prod ea05d52206)

| # | Où (source · généré) | Ce que ça bloquait | Origine | Sort |
|---|---|---|---|---|
| 1 | `docs/planspiel-1215/plan/p3-karte.js:740` · `host/planspiel.gen.js:16109` — `stillNach = () => appLeben() ? 0 : 12` | Dans l'app, `wach < 0` toujours faux : le décor (lumières des voies, tour du Kreislauf, pulsations CSS) ne bougeait JAMAIS. | `e484b332581` (FIDÉLITÉ 16.12), qui a écrasé `fe363e3110a` (HOTFIX 16.12 du Chef : `Infinity`) | **Corrigé** : `Infinity` dans l'app |
| 2 | même ligne — condition `PL.appLeben()` (exige `PL_APP.lesen`) | Avant la 1re lecture, ou si la lecture tombe : la ville mourait au bout de 12 s, même avec le hotfix. | `fe363e3110a` | **Corrigé** : « dans l'app » = `PL.app.an()` (l'hôte est là) |
| 3 | `p3-karte.js` (fonction `lebenTakt`, supprimée) | Les dossiers lus (« Was läuft? ») ne roulaient plus de profil en profil ; l'autopilot allumé ne se voyait plus agir (main dorée sur les Hände). | `e484b332581` | **Rétabli** (tour à tour, couleur par état, main toutes les 7 s ; liste non lue → rien d'inventé) |
| 4 | `p3-karte.js:730` · `gen:16099` — `if (appK()) kreisG.style.display = "none"` | La lumière qui fait le tour du Regelkreis était cachée dans l'app. | `e484b332581` | **Corrigé** : visible |
| 5 | `docs/planspiel-1215/plan/plan.css:156` — `.pl-svg.still … {animation-play-state:paused}` | Conséquence de #1 : la classe `still` restait posée dans l'app, puls/dreh/bake/welle/bz-linie à l'arrêt. | `d93623e857c` (korrektur 1216 lot 1) | Levé par #1 (la règle reste utile : onglet caché, ville quittée) |
| 6 | `src/modules/planspiel1215/host/pupitre/Pupitre.jsx:131,161,188` — `neuLesen = setStand(n+1)` | Le Steuerpult (pupitre_regeln_1217, pupitre_motor_1217, stopp) ne relisait QUE lui-même après un réglage : la ville au-dessus ne changeait pas (« ne règle rien »). | `9f631f5adb1` (P2 régler, 18.12) | **Corrigé** : `stadtNachRegeln()` fait relire le jumeau à la ville (`PL_APP.pulsRelesen`, sonnette « zwilling », puis repeinture ; `appDaten.jsx` intouché) et la main dorée agit sur les Hände |
| 7 | `p1b-app.js:262` `PL.appFakten` + relecture 60 s (`appDaten.jsx`) | Les faits ne bougent qu'au changement entre deux relectures (rare) : seuls, ils laissaient la ville figée. | `e484b332581` | Gardé (complète #3 : un fait observé glisse avec son heure) |
| 8 | `p3-karte.js:762` — `&& !!cache` (perf:planspiel_ouverture_1219) | Le décor attend l'image de la ville (quelques centaines de ms à l'ouverture). | `4e1b9e840a3` | Gardé : transitoire, mesuré sans effet après l'ouverture |
| 9 | `PL.ruhig()` (`p1-daten.js:15`, prefers-reduced-motion) | Fige la ville. | maquette V23 | Gardé (accessibilité, demandé par le hotfix du Chef) |
| 10 | `pausiert` / `PL.karte.pause()` | Aucun appelant dans l'app ni la maquette. | maquette | Inerte, rien à faire |

Gardes de tests adaptées : les empreintes « AUS à l'octet » de `ouverture-1219-browser` et `blatt-layout-1219-browser`
(Chromium, mouvement réduit) contenaient la lumière du Kreislauf CACHÉE (#4) ; refaites par leurs propres DUMP
(`OUV_DUMP=1`, `BLATT_DUMP=1`). Aucune autre garde ne bloquait (gardes « lignes ajoutées » respectées).

Hors de ce lot (à répartir par COORD2) : « les intérieurs ne sont pas faits » — non traité ici.

## Preuve et mesure

`docs/captures/planspiel-vivant-1221/` (branche c2/planspiel-vivant-1221) : séquences 390 et 1280 (4 images à 0,5 s
d'écart, prises 18 s après l'ouverture, donc au-delà des anciennes 12 s), `*-reduced.png`, `mesure.json` (après),
`mesure-prod-ea05d52206.json` + `prod-avant-*.png` (avant). Script : `scripts/planspiel-vivant-1221/captures.mjs`.

| | décor (repeintures/s) | pastilles dossiers | main autopilot | Kreislauf | saccades > 50 ms / 4 s |
|---|---|---|---|---|---|
| prod 390 / 1280 | 0 / 0 | 0 / 0 | 0 / 0 | caché | — |
| après 390 / 1280 | 19,2 / 19 | 3 / 3 | 1 / 1 | visible | 0 / 0 (image la plus longue : 17 / 50 ms, Chromium sans GPU) |
| après reduced-motion | 0 | 0 | 0 | figé | 0 |
