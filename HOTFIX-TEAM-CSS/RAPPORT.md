# HOTFIX-TEAM-CSS — Team côté Dispo (Cockpit → Kommunikation → Team), bureau et téléphone (11.11.2026)

Ordre de Wilfrid (11.11 ~03:50Z) : « hotfix css Team dispo (computer et tel ) c est une catastrophe ».

**Méthode** : local seulement. Build de prod local (`vite build`, Supabase factice `bank.supabase.co`), monde de banc `scripts/r33/boot-bank/welt.mjs` (PGlite, toutes les migrations, `TZ=UTC`), compte `p-rolle-einsatzleiter@bank.test`, Playwright + Chromium, réseau coupé hors 127.0.0.1. Tailles : 1900×980, 1440×900, 390×844, 360×740. Données inventées (tâches semées dans `state:koordination` du banc).
**Arbres** : prod = `origin/coord/train-ecrans-5` @ac82d59cc9 ; candidate = `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09. `git diff` de `src/modules/dispoteam/komm/` entre les deux : vide → toute faute de ce dossier est dans les DEUX.
**Cette branche ne contient que des fichiers neufs** : chaque correction a été appliquée dans la copie de travail, mesurée, puis annulée (`git checkout --`).

## Fautes

| n° | faute | taille | onglet | obtenu → attendu | fichier:ligne | remplacement exact | prod / candidate | patch | banc |
|---|---|---|---|---|---|---|---|---|---|
| 1 | « Für meine Abteilung übernehmen » collé au bord gauche, hors de sa ligne | les 4 (bureau et téléphone) | Aufgaben | bouton à x = 0 (la ligne commence à x = 8, son texte à x = 92), 283 × 38 px (44 au téléphone), aucun air → bouton sous le texte de sa ligne (x = 92), 241 × 36 px (252 × 44 au téléphone), 12 px d'air dessous, jamais plus large que la colonne | `src/modules/dispoteam/komm/KommRubriken.jsx:158` (`<button className="btn sm pri">`, frère nu de `.row.au-prow`) ; aucune règle CSS ne le place (`.btn.sm` n'existe pas dans `.teamapp`). Correction dans `src/modules/dispoteam/komm/kommRubriken.css` (fin de fichier, après la l. 96) | ajouter les 2 règles du patch (voir plus bas) | les deux | `HOTFIX-TEAM-CSS/1-dispoteam-aufgaben-uebernehmen.RETIRE-voir-30b.patch` — **RETIRÉ** le 11.11 : le train 30b de A.u-styles corrige la même faute (voir le jugement en bas) | `src/__tests__/hotfix-team-css-1111/h1-aufgaben-uebernehmen.rouge.test.js` |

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

---

# JUGEMENT DU TRAIN EXPRESS 30b (A.u-styles, `a/u-styles-hotfix-1111` @1ec0d6070a) — 11.11.2026, M2.hotfix-team-css

30b posé sur ma copie (`git merge --no-commit --no-ff`, puis `git merge --abort` : rien n'en reste sur ma branche).
Il touche DEUX lignes de l'app : `src/styles/team.js:1161` (règle `.teamapp .au-prow+.btn` ajoutée en queue de ligne) et
`src/styles.js:12680` (`html[data-komm-voll] .mobbar-platz{display:none}` ajouté en queue de ligne). Rien d'autre.

## Verdict : VERT sur le point 1 de Wilfrid, et sur lui seul.

| point de Wilfrid (11.11 ~03:50Z) | couvert par 30b ? | preuve |
|---|---|---|
| 1 · « Für meine Abteilung übernehmen » collé au bord gauche | **OUI** | banc h1 VERT aux 4 tailles ; mesures dans l'app bâtie, ci-dessous |
| 2 · boutons ronds du haut à droite blanc sur blanc | **NON** | banc h2 ROUGE (inchangé) : 10 488 px² de Kopfleiste posés sur Team à 1440, Kopfleiste sans fond |
| 3 · volet droit « Team — Wähle einen Chat aus » vide et trop large sur un onglet sans fil | **NON** | 30b ne touche ni le cadre ni les colonnes ; mesures ci-dessous |
| 4 · « + Vollbild » collé au titre | **NON** | 8 px entre le bouton et le titre aux 4 tailles, avec 30b |
| (ma faute 3) hauteur du cadre après Vollbild | **NON** | banc h3 ROUGE (inchangé) : le cadre dépasse la fenêtre de 57 px à 1900 et à 1440 |

`npx vitest run src/__tests__/hotfix-team-css-1111/` avec 30b posé → **h1 : 4 verts** ; h2 : 2 rouges ; h3 : 2 rouges.
(Sans 30b, h1 était rouge aux 4 tailles — prouvé @16ad33e827.)

## Le point 1 mesuré dans l'app BÂTIE, pas seulement au banc

Instrument neuf : `HOTFIX-TEAM-CSS/outils/ecrans.mjs` (build de prod local, Supabase factice `bank.supabase.co`, monde de banc
`scripts/r33/boot-bank/welt.mjs` + double `pgrest.mjs` sur PGlite, compte `p-rolle-einsatzleiter@bank.test`, `TZ=UTC`,
Chromium ; **0 appel hors 127.0.0.1**, compté). Trois tâches INVENTÉES semées dans `state:koordination` (sans elles
l'onglet Aufgaben est vide dans le monde de banc et le bouton n'existe pas à l'écran). Deux états par onglet :
plein écran (Team s'y ouvre tout seul au bureau) et après « Zurück » (le seul état où la Kopfleiste est là).

Bouton « Für meine Abteilung übernehmen » (x, y, largeur, hauteur) — **bord gauche du bouton = bord gauche du texte de sa ligne partout** :

| taille | état | bouton | texte de la ligne | air à droite | air dessous |
|---|---|---|---|---|---|
| 1900×980 | plein écran | 92, 325, 241, 44 | x = 92 | 236 px | 12 px |
| 1900×980 | après Zurück | 408, 351, 241, 44 | x = 408 | 296 px | 12 px |
| 1440×900 | plein écran | 92, 365, 241, 44 | x = 92 | 98 px | 12 px |
| 1440×900 | après Zurück | 398, 410, 241, 44 | x = 398 | 142 px | 12 px |
| 390×844 | plein écran | 92, 346, 252, 44 | x = 92 | 46 px | 12 px |
| 390×844 | après Zurück | 102, 466, 252, 44 | x = 102 | 26 px | 12 px |
| 360×740 | plein écran | 92, 346, 252, 44 | x = 92 | 16 px | 12 px |
| 360×740 | après Zurück | 102, 466, 232, 52 | x = 102 | 16 px | 9 px |

Avant 30b (prouvé @16ad33e827) : bouton à x = 0, 283 px de large, aucun air. **Le bouton est rentré dans sa colonne.**

Une seule différence avec mon patch 1 (`kommRubriken.css`), et elle n'est pas une faute : 30b met `min-height:var(--tap,44px)`,
donc **44 px de haut aussi au bureau** (mon patch en mettait 36 au bureau, 44 au doigt). Plus gros, jamais hors de la colonne,
et le banc h1 ne demande 44 px qu'au téléphone. Je ne demande rien de plus.

## MON PATCH 1 NE DOIT PAS MONTER

`HOTFIX-TEAM-CSS/1-dispoteam-aufgaben-uebernehmen.RETIRE-voir-30b.patch` (kommRubriken.css ; renommé, pour qu'on ne l'applique plus) et la règle de 30b (styles/team.js:1161)
corrigent la MÊME faute. 30b part le premier et il est prouvé : **le patch 1 est retiré** — M1.t-dispoteam ne l'applique pas.
Les deux ensemble se cumuleraient (deux marges gauches de 92 px, deux `max-width`).

## Les 7 onglets, les 4 tailles, les deux états — 56 captures

`HOTFIX-TEAM-CSS/captures/30b/team-<état>-<onglet>-<taille>-30b.png`, mesures complètes dans
`HOTFIX-TEAM-CSS/captures/30b/mesures-30b.json`. Onglets : Chats, Meldungen, Postfach, Aufgaben, Anträge, Anforderung, Anfragen.
Rien n'est cassé ailleurs par 30b : aucune autre géométrie ne bouge entre les deux arbres.

### Ce que les captures montrent et qui reste à faire (points 2, 3, 4)

- **Point 4 — « + Vollbild » collé au titre : CONFIRMÉ, 8 px partout.** Bord droit du bouton → bord gauche du titre :
  1900 : 423 → 431 ; 1440 : 413 → 421 ; 390 et 360 : 113 → 121 ; en plein écran : 102 → 110. Un geste et un titre à 8 px
  l'un de l'autre se lisent comme un seul bloc. Faute à écrire, à moi.
- **Point 3 — le volet droit sur un onglet sans fil : CONFIRMÉ au bureau.** Sur Aufgaben (et Postfach, Anträge, Anforderung),
  le volet droit garde un fil de Chats et prend 918 px sur 1548 à 1900 (59 %), 632 px sur 1108 à 1440 (57 %), pendant que la
  liste de l'onglet est serrée dans 630 px (resp. 476 px) et que les titres des tâches sont coupés. Faute à écrire, à moi.
- **Point 2 — boutons ronds blanc sur blanc : CONFIRMÉ, mais SEULEMENT sans la bande du Ressort.** Avec le compte du banc
  (Einsatzleiter : 6 écrans de Kommunikation, donc une bande), la Kopfleiste est posée sur la bande SOMBRE et les trois boutons
  (recherche, cloche, sortie) se lisent. Le profil qui ne voit que Team n'a pas de bande : la Kopfleiste garde quand même son
  fond retiré (`background:transparent`, `border-bottom:0`) et ses boutons en `--nacht-elfenbein` #F6F0E0 tombent sur l'ivoire
  #F6F4EE de la page — **1,01:1**. C'est ma faute 2, prouvée au banc h2.
- **Faute 3 (hauteur du cadre) : CONFIRMÉE dans l'app bâtie**, pas seulement au banc. Après « Zurück », le cadre de Team dépasse
  la fenêtre et la page défile : +57 px à 1900 et à 1440, **+121 px au téléphone** (390 et 360 ; la page monte à 1029 px pour
  844 de fenêtre). La saisie du fil sort de l'écran.

## POINT D'ARRÊT
Point 1 de l'ordre : **fini** — porté par le train 30b de A.u-styles, prouvé par moi, mon patch 1 retiré.
Fautes 2 et 3 : patchs et bancs rouges prêts (@9bda37e9db), **à envoyer à M1.t-dispoteam** (les deux fichiers sont dans
`src/modules/dispoteam/komm/`). Suite : point 4, puis point 3, puis le tour des 7 onglets au téléphone, puis
PR-dispo-f-05 (aperçu des fils à 4,22:1, signalée par M2.p-dispo-f).
