# HOTFIX-TEAM-CSS — Team côté Dispo (Cockpit → Kommunikation → Team), bureau et téléphone (11.11.2026)

Ordre de Wilfrid (11.11 ~03:50Z) : « hotfix css Team dispo (computer et tel ) c est une catastrophe ».

**Méthode** : local seulement. Build de prod local (`vite build`, Supabase factice `bank.supabase.co`), monde de banc `scripts/r33/boot-bank/welt.mjs` (PGlite, toutes les migrations, `TZ=UTC`), compte `p-rolle-einsatzleiter@bank.test`, Playwright + Chromium, réseau coupé hors 127.0.0.1. Tailles : 1900×980, 1440×900, 390×844, 360×740. Données inventées (tâches semées dans `state:koordination` du banc).
**Arbres** : prod = `origin/coord/train-ecrans-5` @ac82d59cc9 ; candidate = `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09. `git diff` de `src/modules/dispoteam/komm/` entre les deux : vide → toute faute de ce dossier est dans les DEUX.
**Cette branche ne contient que des fichiers neufs** : chaque correction a été appliquée dans la copie de travail, mesurée, puis annulée (`git checkout --`).

## Fautes

| n° | faute | taille | onglet | obtenu → attendu | fichier:ligne | remplacement exact | prod / candidate | patch | banc |
|---|---|---|---|---|---|---|---|---|---|
| 1 | « Für meine Abteilung übernehmen » collé au bord gauche, hors de sa ligne | les 4 (bureau et téléphone) | Aufgaben | bouton à x = 0 (la ligne commence à x = 8, son texte à x = 92), 283 × 38 px (44 au téléphone), aucun air → bouton sous le texte de sa ligne (x = 92), 241 × 36 px (252 × 44 au téléphone), 12 px d'air dessous, jamais plus large que la colonne | `src/modules/dispoteam/komm/KommRubriken.jsx:158` (`<button className="btn sm pri">`, frère nu de `.row.au-prow`) ; aucune règle CSS ne le place (`.btn.sm` n'existe pas dans `.teamapp`). Correction dans `src/modules/dispoteam/komm/kommRubriken.css` (fin de fichier, après la l. 96) | ajouter les 2 règles du patch (voir plus bas) | les deux | `HOTFIX-TEAM-CSS/1-dispoteam-aufgaben-uebernehmen.patch` (propriétaire : M1.t-dispoteam) | `src/__tests__/hotfix-team-css-1111/h1-aufgaben-uebernehmen.rouge.test.js` |

### Faute 1 — le texte exact à ajouter (fin de `kommRubriken.css`)
```css
#komm-maquette.teamapp .km-rubrik>[data-anker^="team.aufgabe."]>.btn.sm{display:block;box-sizing:border-box;max-width:calc(100% - 92px - var(--sp-4));height:auto;min-height:36px;margin:0 var(--sp-4) var(--sp-3) 92px;padding:var(--sp-2) var(--sp-4);font-size:var(--fs-md);line-height:1.25;text-align:left;white-space:normal}
@media (max-width:760px),(pointer:coarse){#komm-maquette.teamapp .km-rubrik>[data-anker^="team.aufgabe."]>.btn.sm{min-height:44px}}
```
Mesures dans l'app bâtie (x, y, largeur, hauteur) :

| taille | avant : bouton | après : bouton | ligne | texte de la ligne |
|---|---|---|---|---|
| 1900×980 | 0, 321, 283, 38 | 92, 321, 241, 36 | 8, 249, 553, 72 | 92, 249, 457, 72 |
| 1440×900 | 0, 361, 283, 38 | 92, 361, 241, 36 | 8, 289, 415, 72 | 92, 289, 319, 72 |
| 390×844 | 0, 342, 283, 44 | 92, 342, 252, 44 | 8, 270, 374, 72 | 92, 270, 278, 72 |
| 360×740 | 0, 342, 283, 44 | 92, 342, 252, 44 | 8, 270, 344, 72 | 92, 270, 248, 72 |

Captures : `captures/1-aufgaben-<taille>-avant.png` / `-apres.png` (colonne de gauche).
Pourquoi ce choix : Wortlaut, ordre du 11.11 (hotfix CSS, pas de changement de geste) → correction en CSS seul, aucun JSX touché, le geste et son ancre `team.aufgabe.uebernehmen.<id>` restent.
`src/modules/todo/components/TeamAufgaben.jsx:52` (même bouton) : PAS une faute à l'écran — le composant n'est importé nulle part (`grep TeamAufgaben src` : seul un commentaire), et son bouton est rangé dans `.dt-anf-aktionen`, qui a ses règles. Rien à envoyer à M1.c-divers1.

## Bancs
- `npx vitest run src/__tests__/hotfix-team-css-1111/h1-aufgaben-uebernehmen.rouge.test.js --maxWorkers=4` → 1 (rouge voulu : 4 échecs, « expected 92 to be less than or equal to 2 ») ; avec le patch 1 appliqué → 0 (4 verts).
- `npx eslint src/__tests__/hotfix-team-css-1111` → 0.

## POINT D'ARRÊT
Faute 1 prouvée et envoyée. Suite : points 2 (boutons ronds blanc sur blanc), 3 (volet droit vide sur un onglet sans fil), 4 (« + Vollbild »), puis le tour des 7 onglets au téléphone.
