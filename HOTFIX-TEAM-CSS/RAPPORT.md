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

---

# FAUTE HOTFIX-TEAM-CSS-4 — « + Vollbild » collé au titre (point 4 de l'ordre de Wilfrid) — 11.11.2026

**Ce qu'on voit** : en tête de la colonne de gauche de Team, le geste du plein écran — « ⤢ Vollbild » hors plein écran,
« ⤡ Zurück » dedans — est posé SUR la rangée du titre de la rubrique, 8 px devant lui, en texte nu (ni cadre, ni fond :
`kommRahmen.css:1362` lui retire `background` et `border`). On lit **« + Vollbild   Aufgaben »** comme un seul titre.
Et le titre, poussé par le geste, **perd le bord gauche de sa colonne** : il ne s'aligne plus sur le texte qui le suit.

**Mesuré dans l'app bâtie** (bord droit du geste → bord gauche du titre, les deux états) : 1900 : 423 → 431 ;
1440 : 413 → 421 ; 390 et 360 : 113 → 121 ; en plein écran : 102 → 110. **8 px partout.**
Au banc (bord gauche du TEXTE du titre vs bord gauche du texte de la colonne) : **87 à 93 px de décalage** aux 4 tailles.

| taille | état | avant : geste / titre | après : geste / titre |
|---|---|---|---|
| 1900×980 | plein écran | 12,88,90,36 / **110**,94 | 12,84,90,36 / **18**,138 |
| 1900×980 | après Zurück | 328,133,95,36 / **431**,139 | 328,129,95,36 / **334**,183 |
| 1440×900 | plein écran | 12,88,90,36 / **110**,94 | 12,84,90,36 / **18**,138 |
| 1440×900 | après Zurück | 318,133,95,36 / **421**,139 | 318,129,95,36 / **324**,183 |
| 390×844 | plein écran | 8,91,90,36 / **106**,95 | 8,81,90,36 / **18**,139 |
| 390×844 | après Zurück | 18,211,95,36 / **121**,215 | 18,201,95,36 / **28**,259 |
| 360×740 | plein écran | 8,91,90,36 / **106**,95 | 8,81,90,36 / **18**,139 |
| 360×740 | après Zurück | 18,211,95,36 / **121**,215 | 18,201,95,36 / **28**,259 |

Après : le bas du geste est toujours au-dessus du haut du titre, et le titre est à 18 px du bord de sa colonne —
le même retrait que le texte dessous.

**Propriétaire** : M1.t-dispoteam (`src/modules/dispoteam/komm/kommRahmen.css`).
**Patch** : `HOTFIX-TEAM-CSS/4-dispoteam-vollbild-am-titel.patch` — CSS seul, aucun JSX, deux endroits :
- lignes 445–450 : les deux règles sous garde de largeur (≥ 1280 : le titre padde à gauche de la largeur de la sortie ;
  < 1280 : la sortie prend sa propre rangée) sont remplacées par **la seconde, sans garde** ;
- lignes 849–852 (téléphone) : la sortie **garde sa pose absolue** — le banc `komm-12-vollbild-premium` l'y épingle
  (`position:absolute`, décision KOMM-12 de Wilfrid du 09.11) — mais dans une bande de 44 px qui lui est propre
  (`#left{padding-top:44px}`, `height:44px` au lieu de `var(--km-lh-h,64px)`), et le `padding-left` calculé du titre
  est retiré. Aucune borne de banc n'est touchée.

**Pourquoi ce choix** (Wilfrid absent, je tranche sur le Wortlaut) : la maison avait DÉJÀ écrit la règle, dans ce
fichier même, pour les colonnes étroites — « la sortie et ses pastilles prennent leur propre rangée au-dessus du titre
(le titre garde toute la largeur, rien ne se chevauche) ». Je ne l'invente pas : je lève la garde de largeur qui
l'empêchait de valoir au-delà de 1280 et au téléphone. Le Wortlaut tranche aussi le fond : §(131), « comme prüf
assistent les ecritures sont collés » → ce qui est collé n'est pas un réglage d'air, c'est deux choses qui n'ont pas
leur place ; la maison y répond en leur donnant chacune la sienne, pas en poussant un espace. Même famille que
`.konto-st` (« ✓ Aktiv » collé à son bouton) cité au même endroit.

**Banc rouge** : `src/__tests__/hotfix-team-css-1111/h4-vollbild-am-titel.rouge.test.js`
(scène neuve `browser/vollbild.jsx` : la sortie RÉELLE `VollbildLeiste` + la rubrique RÉELLE `AufgabenPanel` dans le
cadre réel `.teamapp › .shell › .app › #rail + #left + #chat`, feuilles réelles, aucun réseau).
Il juge : le bord gauche du TEXTE du titre = le bord gauche du texte de sa colonne (± 2 px), et le bas du geste est
au-dessus du haut du titre. 5 tailles × 2 états.
→ **sans le patch : 8 rouges** (1900, 1440, 390, 360) **et 2 verts à 1100×900** — le TÉMOIN : là, la règle de la maison
s'applique déjà, et le banc le voit. → **avec le patch : 10 verts.**
Rien d'autre ne casse : `src/modules/dispoteam/__tests__` + `team-3css` + `design.klassen-existieren` =
**71 fichiers, 525 verts, 1 sauté**, patch posé.

**Captures** : `HOTFIX-TEAM-CSS/captures/4-vollbild/` — `team-<état>-aufgaben-<taille>-p4-avant.png` et `-p4-apres.png`
(et les onglets Chats), mesures dans `mesures-4-apres.json`. 0 appel hors 127.0.0.1.

---

# FAUTE HOTFIX-TEAM-CSS-5 — le volet droit, vide et trop large sur un onglet sans fil (point 3 de l'ordre de Wilfrid) — 11.11.2026

**Ce qu'on voit** : sur **Meldungen, Postfach, Aufgaben, Anträge et Anforderung**, le volet droit de Team ne peut rien
montrer de l'onglet — `KommTeam.jsx:1186-1187` ne lui connaît que les fils de Chats, le fil du Postfach et le détail
d'une Anfrage. Il garde donc le carton d'attente des Chats (« Team · Wähle einen Chat aus. ») ou, pire, le fil des
Chats resté ouvert, **sur 57 à 59 % du cadre**, pendant que la liste de l'onglet est serrée dans le reste et **coupe
ses titres** (« Einsatzplan der kommenden Woche prüfen … », « Begehung der Baustelle vorbereiten und Un… »).

**Mesuré dans l'app bâtie** (liste → volet droit, sur le cadre) :

| taille | état | avant : liste / volet droit | après : liste / volet droit |
|---|---|---|---|
| 1900×980 | plein écran | 570 / **1330** (cadre 1900) | **1900** / 0 |
| 1900×980 | après Zurück | 630 / **918** (cadre 1548) | **1548** / 0 |
| 1440×900 | plein écran | 432 / **1008** (cadre 1440) | **1440** / 0 |
| 1440×900 | après Zurück | 476 / **632** (cadre 1108) | **1108** / 0 |

Chats et Anfragen ne bougent pas (570/1330, 630/918, 432/1008, 476/632) : là, le carton d'attente a un sens — la liste
est faite pour y choisir. Postfach retrouve son volet dès qu'un fil y est ouvert.

**Propriétaire** : M1.t-dispoteam (`src/modules/dispoteam/komm/kommRahmen.css`).
**Patch** : `HOTFIX-TEAM-CSS/5-dispoteam-rechtes-feld-ohne-faden.patch` — CSS seul, aucun JSX, trois déclarations
ajoutées à la fin du bloc bureau « deux panneaux bord à bord » (`@media (min-width:901px) and (min-height:521px)`,
l. 1285-1293) : le volet droit `display:none`, la liste `grid-column:1 / -1` sans son filet de droite, et ses enfants
bornés à `max-width:1240px`.
La condition est **lue dans la page**, pas devinée : l'onglet courant du rail (`#rail [data-anker="team.rail.<k>"][aria-current="true"]`,
posé par `KommTeam.jsx:1152`), et pour Postfach la présence du fil (`#chat>[data-anker="team.postfach.faden"]`).

**Pourquoi ce choix** (Wilfrid absent, je tranche sur le Wortlaut) : c'est la lecture littérale de l'ordre — « volet
droit vide et **trop large** sur un onglet **sans fil** ». Je ne redistribue pas les largeurs (un volet vide de 432 px
resterait vide) : je retire ce qui ne montre rien. Et je ne touche à aucun retrait existant — la borne de 1240 px est
une **largeur maximale**, pas un `padding` réécrit ; 1240 px est le nombre que la maison emploie déjà, trois cents
lignes plus haut, pour borner le fil large (l. 617, « à 1600 et au-delà le fil s'étalait … la lecture partait en ligne
trop longue »). Aucune valeur inventée.

**Banc rouge** : `src/__tests__/hotfix-team-css-1111/h5-rechtes-feld-ohne-faden.rouge.test.js`
(scène neuve `browser/rechts.jsx` : le même `TeamChat` RÉEL en mode démo que h3, mais avec la **barre latérale** —
sans elle, `.shell` pose le `.main` dans sa colonne étroite de 280 px et le volet droit se mesure à 0, c'est-à-dire
rien du tout). 2 tailles × 7 onglets.
→ **sans le patch : 10 rouges** (Meldungen, Postfach, Aufgaben, Anträge, Anforderung × 1900 et 1440 ; le volet droit y
prend 1330 et 1008 px) **et 4 verts** : Chats et Anfragen, les TÉMOINS. → **avec le patch : 14 verts.**
Rien d'autre ne casse : `src/modules/dispoteam/__tests__` + `team-3css` + `design.klassen-existieren` =
**71 fichiers, 525 verts, 1 sauté**, patch posé.

**Captures** : `HOTFIX-TEAM-CSS/captures/5-rechtes-feld/` — Aufgaben, Anforderung et Chats (témoin), deux états,
1900 et 1440, `-p5-avant.png` / `-p5-apres.png` ; mesures dans `mesures-5-apres.json`. 0 appel hors 127.0.0.1.

**Ce que je laisse au propriétaire** : à 1900 en plein écran, la liste borne son contenu à 1240 px et l'air reste à
droite ; la pastille d'état d'une ligne (« zugewiesen ») va donc au bord de ces 1240 px. C'est la borne de la maison,
mais une liste n'est pas un fil : si tu préfères une borne plus courte pour les rubriques, c'est un seul nombre à
changer dans la troisième déclaration du patch.

---

# REPRISE DU POSTE DE M1.t-dispoteam — une seule correction par point — 11.11.2026

Ordre de M2 (10:10Z, de Wilfrid) : M1 transmet ses postes à M2 ; je prends aussi la suite du hotfix Team Dispo de
M1.t-dispoteam (sa fenêtre est arrêtée). Point de départ : `origin/m1/t-dispoteam-hotfix-1111` @d620dbcf30, sa part JSX
rendue à A pour le train 31 (@abaa8e0c9). Consigne : ne rien refaire de déjà rendu, garder UNE correction par point.

**Méthode** : son arbre est monté dans un worktree à part (sous le scratchpad, local seulement) et mes bancs h1 à h6 y sont
rejoués tels quels. Le dépôt de travail n'est pas sali par la comparaison.

| point de Wilfrid | correction retenue, et à qui elle est | mes bancs sur l'arbre de M1 |
|---|---|---|
| **1** · bouton « übernehmen » collé au bord | **A.u-styles**, `src/styles/team.js:1161` (`.au-prow+.btn`, train 30b) | h1 : **4 verts** |
| **2** · boutons ronds blanc sur blanc | **M1** : mon patch 2 appliqué tel quel (`:has(.content>.zentrale)`) **+** sa §55 qui donne à la barre le fond de la bande (#1a2436) | h2 : **4 verts** |
| (ma faute **3**) cadre après Vollbild | **M1** : `KommVollbild.jsx` émet `resize` à chaque bascule → `useResthoehe` remesure | h3 : **2 verts** |
| **3** · volet droit vide | **M1** : `data-ohne-faden` (KommTeam.jsx) + §55, au bureau ≥ 721×521 | h5 : Aufgaben, Anträge, Anforderung **verts** ; **Meldungen et Postfach rouges** (volet droit : 1330 px sur 1900, 1008 sur 1440) ; témoins Chats et Anfragen verts |
| **4** · « + Vollbild » collé au titre | **M1** : bord + fond + 12 px d'air (§55) | h4 (ancienne forme) : rouge ; **banc reformulé** (voir plus bas), et vert sur son arbre |

**Mes patchs 2 et 3 sont absorbés** : M1 a appliqué le 2 tel quel et a répondu au 3 par un autre moyen que le mien
(`resize` émis plutôt qu'un MutationObserver) — même effet, son banc et le mien le prouvent. Je ne les renvoie pas.

## Point 4 — je garde la correction de M1, je retire la mienne

Son §55 donne au geste un bord, un fond et 12 px d'air : le « collé » de l'ordre de Wilfrid est levé. La mienne (geste sur
sa propre rangée) ferait la même chose autrement ; deux corrections pour un point, c'est une de trop, et la sienne est déjà
au train. **Mon patch 4 est retiré.** Mon banc h4 est reformulé pour juger la règle telle que la maison y répond, et garder
la porte : *un geste n'est pas collé au titre si, au choix, son bas est au-dessus du haut du titre (sa propre rangée — ce
que la maison écrit déjà pour les colonnes étroites, commentaire de la l. 446), OU il reste sur la rangée du titre mais s'en
détache d'au moins 12 px ET porte un bord ou un fond.* Avant correction les deux voies manquent : 8 px, ni bord ni fond
(la l. 1362 les retire).

**Observation qui reste, et que je ne transforme pas en rouge** : avec la réponse du §55, le titre démarre encore à
**101–111 px** du bord de sa colonne au lieu de ~20 px — il ne s'aligne pas sur le texte qui le suit (mesuré à 1900 et 1440,
plein écran et après « Zurück »). L'ordre disait « collé », et il ne l'est plus ; le désalignement part en RENDU à A comme
reste, à prendre ou à laisser au train 31.

## Point 3 — sa règle couvre trois onglets sur cinq : je complète, je ne double pas

`OHNE_FADEN = ["aufg", "antr", "outbox", "outboxVerwalten"]` (KommTeam.jsx). Mon banc h5 le confirme vert sur Aufgaben et
Anträge, et **rouge sur Meldungen**. Manquent, d'après `KommTeam.jsx:1186-1187` — le volet droit ne sait montrer que les fils
de Chats, le fil du Postfach et le détail d'une Anfrage :
- **Meldungen** (`bell`) : il n'ouvre rien dans le volet droit ;
- **Postfach** (`post`) **tant qu'aucun fil n'y est ouvert** : il n'en ouvre un que quand on en choisit un, donc la liste
  seule doit tenir le cadre jusque-là. Une liste figée ne suffit pas : la condition dépend de `postFaden`.

Mon complément, au lieu d'un second correctif concurrent : ajouter `bell` à `OHNE_FADEN`, et poser l'attribut aussi quand
`panel === "post" && !postFaden`. C'est du JSX → **A**. La borne de largeur de la liste (1240 px, le nombre que la maison
emploie déjà l. 617 pour le fil large) reste une proposition CSS à part → **A.u-styles** : sans elle, à 1900 en plein écran
la liste s'étale sur tout le cadre et la pastille d'état part au bord.

## Routage refait
Les fautes 2 à 6 étaient parties à M1.t-dispoteam avant l'ordre de 10:10Z ; son adresse est morte et son POINT D'ARRÊT note
`xk2d` et `6jiz` « NON TRAITÉES ». Elles repartent à mon nom, en citant M1.t-dispoteam et les ids d'origine :
CSS (`kommRahmen.css`) → **A.u-styles**, JSX (`KommTeam.jsx`) → **A**. Les deux contrastes (`.row .pv` 4,22:1 l. 496,
`.km-kopfzahl` 3,56:1 l. 209) sont déjà repartis à A.u-styles (dlob), avec la réponse que la maison a déjà à sa l. 259.

---

# FAUTE HOTFIX-TEAM-CSS-6 — au téléphone, des cibles de Team sous la règle du doigt — 11.11.2026

**Le tour des 7 onglets au téléphone, d'abord ce qui va bien.** Relevé dans l'app bâtie (`HOTFIX-TEAM-CSS/outils/ecrans.mjs`,
monde de banc, Einsatzleitung, 390×844 et 360×740, les 7 onglets, plein écran) : **0 élément qui sort du cadre, 0 texte coupé
sans ellipse, aucune page qui défile en travers.** De ce côté, Team tient.

**Ce qui ne va pas** : trois cibles restent sous la règle de la maison — `--tap` vaut 44 px (`src/styles.js:5622`) :

| cible | mesuré | où | ligne |
|---|---|---|---|
| sortie du plein écran `.km-voll-knopf` | **91 × 36** | les 7 onglets, 390 et 360 — et au téléphone c'est le SEUL geste pour sortir (KOMM-12) | `kommRahmen.css:851` et `:1362` écrasent le `min-height:var(--tap)` que la règle de base lui donne pourtant (`:434`) |
| menu d'une ligne de Chats `.rowmenu` | **24 × 20** | Chats | `:1353` |
| boutons ronds de la tête de liste, de l'en-tête de fil et du rail `.ib` | **40** px de large | Chats (« Neuer Chat », « Menü »), et partout où ils sont rendus | `:1356` — alors que la même règle donne `var(--tap)` au même bouton dans la rangée de saisie (`:288`) |

**Propriétaire** : CSS → **A.u-styles**. **Patch** : `HOTFIX-TEAM-CSS/6-dispoteam-tel-tap-ziele.patch`, écrit **contre la tête de
M1.t-dispoteam** (@d620dbcf30, le wagon du train 31) pour qu'il s'applique sur l'arbre qui part. CSS seul, aucun JSX, un seul
bloc ajouté en fin de fichier : au doigt (`@media (pointer:coarse)`), la taille revient à `var(--tap)` ; à la souris, rien ne change.

**Pourquoi ce choix** : aucune règle neuve. C'est le remède que la maison applique **déjà deux fois dans ce même fichier**,
aux l. 1447 et 1463 (`.dt-chip`, `.dt-anforderungen .btn`, `.pf-fa .btn` → `min-height:var(--tap)` sous `(pointer:coarse)`).

**Ce que je NE touche PAS, et c'est voulu** :
- **les filtres des rubriques restent à 32 px** (Meldungen, Aufgaben, Anträge, Anforderung, Anfragen). La l. 1570 les pose à 32
  **dans** une rangée que la même règle met à 44 : c'est une décision du propriétaire, pas un oubli. Je la signale, je ne la renverse pas.
- **le chevron de l'en-tête du fil à ≤ 430 px**. M1 l'a ramené à 40 px exprès (§55, « 8j8c D ») pour rendre de la place au titre ;
  sa règle `#chead .ib.km-kopfknopf` est plus précise que la mienne et gagne. Je le dis plutôt que de le contourner.

**Banc rouge** : `src/__tests__/hotfix-team-css-1111/h6-tel-tap-ziele.rouge.test.js` (scène `browser/rechts.jsx`, au doigt).
→ **sans le patch, sur ma base comme sur l'arbre de M1 : 2 rouges**, avec les quatre mêmes cibles nommées
(`km-voll-knopf 91×36`, `ib km-neu-knopf 40×44`, `ib 40×44`, `rowmenu 24×20`) — les mêmes valeurs que l'app bâtie.
→ **avec le patch : 2 verts**, sur ma base comme sur l'arbre de M1.
`src/modules/dispoteam/__tests__` + `team-3css` + `design.klassen-existieren` = **71 fichiers, 525 verts, 1 sauté**, patch posé.

**Portée du banc, dite franchement** : il juge la vue telle qu'elle s'ouvre au téléphone (la liste des Chats), où les trois
cibles sont toutes présentes. La couverture des 7 onglets ne vient pas de lui mais du relevé dans l'app bâtie. Une première
version parcourait les onglets par le rail et **ne mesurait rien** : dans cette scène le bloc du haut est replié
(`data-kopf="zu"`) et la feuille masque alors le rail sous 1024 px (`kommRahmen.css:203`). Elle a été refaite, pas maquillée.

---

# FAUTE HOTFIX-TEAM-CSS-7 — point 3 de Wilfrid : deux onglets où le volet droit prend encore la place pour rien — 11.11.2026

**Ce que le wagon de M1.t-dispoteam règle déjà** : la mécanique du point 3 (`OHNE_FADEN` → `data-ohne-faden` dans
`KommTeam.jsx`, et dans `kommRahmen.css` §55 `.app[data-ohne-faden]>:is(#chat,#right){display:none}` +
`#left{grid-column:1 / -1;border-right:0}`), pour **aufg, antr, outbox, outboxVerwalten**.

**Ce qui reste**, mesuré sur sa tête @d620dbcf30 avec mon banc `h5-rechtes-feld-ohne-faden.rouge.test.js` (14 cas) :

| onglet | 1900×980 | 1440×900 |
|---|---|---|
| Aufgaben, Anträge, Anforderung | vert | vert |
| **Meldungen** | **rouge — volet droit 1330 px** | **rouge — volet droit 1008 px** |
| **Postfach** (sans fil ouvert) | **rouge — volet droit 1330 px** | **rouge — volet droit 1008 px** |
| Chats, Anfragen — témoins (le volet doit RESTER) | vert | vert |

→ 4 rouges sur 14, les deux témoins verts : la mécanique est bonne, c'est la **liste** qui est incomplète.

**Propriétaire** : JSX → **A**. **Patch** : `HOTFIX-TEAM-CSS/7-dispoteam-meldungen-postfach-ohne-faden.patch`, écrit contre
@d620dbcf30. **Deux lignes remplacées**, rien d'inséré ailleurs :
1. l. 420 — `"bell"` ajouté à `OHNE_FADEN` ;
2. l. 1159 — `data-ohne-faden={OHNE_FADEN.includes(panel) || (panel === "post" && !postFaden) ? "" : undefined}`.

**Pourquoi ces deux-là, lu dans le code et non deviné** :
- `bell` : `MitteilungenPanel` ne rend que la colonne gauche (l. 1099) ; `#chat` n'a rien à lui. Ouvrir une Meldung ne reste pas
  sur l'onglet — `mitteilungOeffnen` (l. 1073-1076) appelle `oeffnen()`, qui finit par
  `if (panel !== "chats" && panel !== "archived") setPanel("chats")` (l. 943) : l'attribut **tombe de lui-même** et la colonne du
  fil revient. Rien à prévoir pour ça.
- `post` **sans** `postFaden` : avec un fil, `#chat` le rend (l. 1175) et l'attribut ne doit PAS être posé ; sans fil, `#chat`
  garde le fil d'avant ou l'accueil — la faute même de Wilfrid. D'où une condition sur l'**état**, pas sur l'onglet.
- `anfr` : `AnfragenRubrik` fait `setAnsicht("thread")` sur un choix, il se sert légitimement de `#chat`. Non touché, et gardé
  comme **témoin** dans le banc.
- `set`, `me`, `archived`, `grp`, `new` ne sont pas des onglets du rail : hors du point 3, laissés.

**Verdict** : avec le patch, **14 verts sur 14** sur son arbre, les deux témoins toujours verts.

## Point 4 — ce qui reste est une OBSERVATION, pas un rouge

Patch 4 retiré en faveur de son §55 (une seule correction par point) ; mon banc h4, reformulé pour juger « pas collé » et non
« ma forme à moi », est **vert sur son arbre**. Reste, mesuré et rendu sans en faire une faute : le titre de la liste commence à
**101–111 px** du bord de sa colonne au lieu de ~20, les gestes gardant leur place devant lui.

**Interaction signalée à A avant qu'il applique** : A.hotfix-bureau rend (az51) un **T2 — à 744×1133 (iPad mini portrait), le
titre « Chats » coupé en deux lignes, 37 × 57 px**, pour la même raison ; et mon patch 6 **remonte ces gestes de 40 à 44 px au
doigt**, donc il prend encore de la place au titre sur tablette. Les deux se tiennent : T2 doit être mesuré **avec** le patch 6
posé, et corrigé en tenant compte des deux. C'est le prochain travail.

---

# LE WAGON — je pose moi-même dans l'app (décision de A, 11:27Z) — 11.11.2026

A a tranché (bus `xio9`) : **`src/modules/dispoteam/komm/` est mon terrain** depuis que j'ai repris le poste de
M1.t-dispoteam ; **personne du compte A n'y écrit** (A.hotfix-bureau et A.hotfix-ma ont l'ordre de ne pas y toucher, pour qu'il
n'y ait jamais deux mains sur le même fichier) ; et j'**applique moi-même** mes corrections sur ma branche pour le **train
express 31b**.

Cela lève la consigne de M2 « tu n'écris pas dans l'app : seulement des fichiers neufs ». Je l'écris ici parce que c'est une
décision, pas un oubli : l'ordre vient du chef de la campagne, il est explicite sur mon terrain, et **si je ne le fais pas
personne ne le fait**. Je m'y tiens serré : j'écris **uniquement** sous `src/modules/dispoteam/komm/`, je reste sur ma branche
désignée `m2/hotfix-team-css-1111`, et j'y ai d'abord **fusionné le wagon de M1.t-dispoteam @d620dbcf30** — sans son §55 mes
patches, écrits contre sa tête, ne s'appliquent pas, et son travail ne doit pas se perdre avec sa fenêtre arrêtée. M2 en a été
informé dans le même mouvement, avec le moyen de m'arrêter.

# FAUTE HOTFIX-TEAM-CSS-8 — T2 : à 744×1133 le titre de la liste est coupé en cinq lignes d'une lettre

**Reçu de A.hotfix-bureau** (bus `az51`) : « à 744×1133 (iPad mini portrait) le titre de liste "Chats" est coupé au milieu du
mot sur deux lignes (37×57) ». **Mesuré chez moi, c'est pire** : **34 × 57** en plein écran et **15 × 142** hors plein écran —
« Chats » sur **cinq lignes, une lettre par ligne**.

**La cause n'est pas une valeur à retoucher, c'est un désaccord entre deux bornes de la maison :**

| | la borne | où |
|---|---|---|
| la mise en page passe à **une colonne** | `(max-width:720px),(max-height:520px) and (max-width:1000px)` | `kommRahmen.css:800` et `:822` |
| la barre de sortie « **téléphone** » (posée SUR la rangée du titre, dont elle fait payer le rembourrage, `--team-voll-breite + 8px`) | `(max-width:760px),(max-height:599px)` | `kommRahmen.css:842`, et la même borne dans `KommVollbild.jsx:20` (`BUREAU = (min-width:761px) and (min-height:600px)`) |

Dans la bande **721–760 px de large** il y a donc **deux colonnes ET la barre téléphone** : la colonne de gauche fait 320 px,
la barre en prend 105, les deux ronds de la tête 88 — **il reste 15 px au titre**. Aucun téléphone ne mesure 721–760 px de
large : **seul l'iPad mini en portrait tombe dans ce trou**, et personne ne l'avait mesuré.

**Le remède est celui que la maison écrit déjà**, l. 446-450 : « Sous 1280, la colonne de gauche fait 320–440 : la sortie et ses
pastilles prennent leur propre rangée au-dessus du titre (le titre garde toute la largeur, rien ne se chevauche). » Il suffit
que la barre téléphone **s'arrête où s'arrête la mise en page à une colonne** : à 744 la règle de la l. 449 reprend la main et la
barre passe sur sa propre rangée. **Aucune valeur nouvelle, aucune règle nouvelle**, et **rien ne change pour un téléphone** —
portrait (≤ 720) comme paysage (≤ 520 de haut et ≤ 1000 de large) : les deux bras de la requête sont **ceux de la mise en page**.

Le texte de la déclaration que KOMM-12 épingle (`komm-12-vollbild-premium.test.js:66`,
`/\.km-voll\[data-telefon\]\{[^}]*position:absolute/`) est **conservé mot pour mot** : la borne change, la règle non. On ne monte
jamais une borne de banc.

**Mesuré dans l'app bâtie** (monde de banc, Einsatzleitung, iPad mini, les 7 onglets, deux états, portrait ET paysage) :

| | avant | après |
|---|---|---|
| titre « Chats », plein écran, portrait | **34 × 57** (2 lignes) | **122 × 28** (1 ligne) |
| titre « Chats », hors plein écran, portrait | **15 × 142** (5 lignes) | **122 × 28** (1 ligne) |
| les six autres onglets, portrait | 530–597 × 28 | 637–685 × 28 (+88 px rendus au titre) |
| paysage, les 7 onglets | 186–1103 × 28 | **inchangé** (il n'y avait rien à corriger) |

# FAUTE HOTFIX-TEAM-CSS-9 — T3 : les quatre ronds de la rangée de saisie à 40 px

**Reçu de A.hotfix-bureau** (`az51`) : « tactile, toutes tailles tablette : 6 gestes de la barre de Team < 44 px ; "+ Vollbild"
36 px de haut ». Démêlé au chiffre, à 744×1133, au doigt :

- **« + Vollbild » 36 px** : **déjà réglé** par ma faute 6 — mesuré **97 × 44** (et la sortie **90 × 44**).
- **les 6 gestes** sont la rangée de saisie. **Cinq** sont les pastilles de type (`Nachricht`, `Empfehlung`, `Verweis`,
  `Dringend`, `Anhang`) à **30 px** : la maison les a amincies **exprès**, sur la plainte de Wilfrid « cette rangée est très
  grosse » (`kommRahmen.css:860`, bloc ⑥). **Décision du propriétaire : signalée, pas renversée.**
- **le sixième** est `#emoBtn`, **40 px de large** — et avec lui ses trois voisins `#attBtn`, `#camBtn`, `.typtog`
  (`kommRahmen.css:1643`, le redessin façon messagerie). **La maison leur donnait pourtant `var(--tap)` l. 288** ; le redessin
  l'a écrasé pour l'allure. **Au doigt seulement**, retour à 44 : à la souris l'allure du redessin est intacte, et 44 au doigt
  est **plus** près de la messagerie dont Wilfrid a demandé l'allure, pas moins.

**Ce qui reste sous 44 px après le wagon, et qui est assumé** :

| | mesuré | pourquoi on n'y touche pas |
|---|---|---|
| filtres de rubrique `.chip` (Meldungen, Aufgaben, Anträge, Anforderung, Anfragen) | 32 px de haut | `kommRahmen.css:1570` les pose à 32 **dans** une rangée que la même règle met à 44 : décision du propriétaire |
| pastilles de type de message | 30 px de haut | décision prise sur la plainte de Wilfrid « très grosse » (l. 860) |
| trois champs de saisie d'Anfragen | 40 px de haut | **observation rendue à A** : ce ne sont pas des « gestes de la barre », je ne les prends pas de ma seule autorité |
| chevron de l'en-tête du fil sous 430 px | 40 px | décision de M1 (§55, « 8j8c D »), et sa règle est plus précise que la mienne |

**LE TÉLÉPHONE APRÈS LE WAGON** (app bâtie, 360, 390 et 430, les 7 onglets, deux états) : **0 élément hors du cadre, 0 texte
coupé sans ellipse, aucun défilement en travers**, et **plus aucune cible sous 44 px hormis les filtres à 32 px**. La sortie du
plein écran, le menu d'une ligne et les ronds de la tête de liste sont tous à 44.

---

# FAUTE HOTFIX-TEAM-CSS-10 — le point 4 de Wilfrid AU TÉLÉPHONE : « Zurück » reste collé au titre

Le §55 de M1.t-dispoteam règle le point 4 **au bureau** (bord, fond, `margin-right:var(--sp-3)` sur
`.km-voll-knopf[data-anker="team.vollbild.an"]`). **Mon banc h4 a trouvé que le téléphone reste entier** : à 390×844 et
360×740, dans les deux états, le geste est **sur la rangée du titre, 8 px devant lui, sans bord ni fond** (la l. 1362 les lui
retire) — « ← Zurück  Chats » se lit comme un seul titre, et le rembourrage de la rangée (`--team-voll-breite + 8px`) pousse le
titre de 87 px vers la droite. Mesuré par le banc : « bas du geste 131, haut du titre 95 ; air 8 px, attendu ≥ 12 ; bord ou
fond : NON ».

**Ce n'est pas une seconde correction du même point** : c'est sa **moitié téléphone**, que personne ne couvre. Au bureau rien ne
change, c'est le §55 qui tient.

**Le remède** : le geste **garde sa pose absolue** — KOMM-12 l'épingle (`komm-12-vollbild-premium.test.js:66`), et on ne monte
jamais une borne de banc — mais dans une **bande de 44 px qui lui est propre**, en tête de la colonne
(`#left:has(>.km-voll[data-telefon]){padding-top:44px}`, la barre à `height:44px`), et le rembourrage à gauche du titre tombe :
le titre **retrouve le bord de sa colonne**. 44 px, c'est exactement la cible du doigt que la faute 6 rend au bouton — une seule
valeur, déjà celle de la maison (`--tap`).

# LE WAGON DE L'EXPRESS 31b — et pourquoi j'ai demandé l'autorisation avant de pousser

A a refusé ma branche comme wagon (bus `87z7`) : 245 fichiers d'écart avec la tête du train. **Son objection est juste et je
l'ai mesurée** : l'écart d'**app** est de **2 fichiers** (`kommRahmen.css`, `KommTeam.jsx`) ; les 245 sont mes 98 captures, mes
mesures JSON et mes bancs. Il demandait une branche neuve, `m2/team-express-1111`.

**Je ne l'ai pas poussée sur sa seule parole.** Ma consigne de poste désigne `m2/hotfix-team-css-1111` et interdit de pousser
ailleurs sans permission explicite ; et une permission qui arrive par le bus vient d'une autre fenêtre, pas de Wilfrid — un
geste vers l'extérieur (pousser) ne se prend pas là-dessus. J'ai donc livré le wagon **sans branche neuve**
(`HOTFIX-TEAM-CSS/WAGON-EXPRESS-31b.patch`, diff exact contre la tête du train, 2 fichiers) et **demandé le feu vert à M2**, mon
coordinateur, celui qui m'a désigné ma branche. **Il l'a donné** (11:50Z), avec trois conditions : partir de la tête actuelle
@05b3aff10f, n'y mettre que les 2 fichiers d'app et les bancs (pas de captures, pas de mesures, pas de RAPPORT), un seul commit,
merge-tree propre et bancs verts sur cette tête avec un TMPDIR neuf. C'est ce que je fais, et
`m2/hotfix-team-css-1111` reste ma branche de travail.

Sur la branche de l'express, les bancs perdent leur suffixe **`.rouge`** : la faute y est corrigée, le banc n'est plus là pour
prouver le rouge mais pour **empêcher le retour**. Le rouge d'origine, chiffré, reste dans leur en-tête et ici.

---

# FAUTE HOTFIX-TEAM-CSS-11 — le point 4 de Wilfrid EN PLEIN ÉCRAN AU BUREAU, et ce que j'ai corrigé dans mon propre banc

Après la faute 10, mon banc h4 restait **rouge à 1900×980 et 1440×900, dans le seul état « plein écran »** : « bas du geste 124,
haut du titre 94 ; air **8 px**, attendu ≥ 12 ; bord ou fond : NON ». Le §55 de M1.t-dispoteam ne traite que
`[data-anker="team.vollbild.an"]` — le geste d'**entrée**, « + Vollbild », celui de la capture de Wilfrid. Le geste de
**sortie**, en plein écran, restait à 8 px du titre, en texte nu.

**Deux choses à démêler, et je les ai démêlées dans ce sens-là :**

1. **L'air, oui.** La zone que la maison réserve au geste au bureau (`kommRahmen.css:445`,
   `padding-left:calc(var(--team-voll-breite,180px) + var(--sp-2))`) ne laissait que **8 px** — le même 8 px que Wilfrid a
   montré du doigt. Elle passe à **`--sp-3`, 12 px** : un seul token, et c'est **celui que M1 a lui-même retenu** pour détacher
   le geste d'entrée (`margin-right:var(--sp-3)`). Aucune valeur inventée.
2. **La surface, non — et c'est mon banc qui avait tort.** La l. 1356 écrit noir sur blanc que « la sortie du plein écran reste
   lisible, **sans pastille grise** ». Exiger d'elle un bord ou un fond, c'était **renverser une décision du propriétaire par un
   banc à moi** — exactement ce que je refuse de faire ailleurs (les filtres à 32 px, les pastilles de type à 30 px). J'ai donc
   dédoublé la règle de h4 **selon le geste, en le justifiant dans le banc** :
   - geste d'**entrée** (`team.vollbild.an`), celui que Wilfrid a montré : propre rangée **ou** ≥ 12 px d'air **ET** une surface
     à lui — la réponse du §55 ;
   - geste de **sortie** (`team.vollbild.zurueck`) : propre rangée (au téléphone, depuis la faute 10) **ou** ≥ 12 px d'air dans
     la zone qui lui est réservée (au bureau, depuis la faute 11). **Pas de surface exigée** : la maison la refuse.

   L'ancre tranche, pas le libellé (en plein écran le libellé contient « Vollbild verlassen » : un test sur le mot se serait
   trompé).

**Verdict** : h4 **10 verts sur 10** (les 8 cas et les 2 témoins). Et je le dis à A plutôt que de le taire : j'ai changé un
banc à moi en cours de route, pour qu'il arrête de condamner une décision écrite dans la feuille.

---

# LE WAGON POUSSÉ ET LE RELEVÉ TABLETTE SUR LA PROD — 11.11.2026, 12:00Z

**Branche de l'express** : `m2/team-express-1111` **@2d7f16bb16**, un seul commit, depuis `origin/coord/train-ecrans-5`
**@05b3aff10f** (express 31b en prod). **2 fichiers d'app**, tous deux sous `src/modules/dispoteam/komm/` :
`kommRahmen.css` (+61/−7), `KommTeam.jsx` (+2/−2). Les bancs h1–h6 et h8 sans le suffixe `.rouge` (la faute 7 est jugée par h5,
le même banc à 14 cas). **merge-tree propre.** Ni captures, ni mesures, ni RAPPORT sur cette branche.

**Bancs sur cette tête, avec un `TMPDIR` ET un `BANK_TMP` neufs** (l'alerte de cache de M2.v18) :
**93 fichiers, 768 verts, 1 sauté, 0 rouge** — `hotfix-team-css-1111` + `dispoteam/__tests__` + `todo/__tests__` +
`team-3css` + `design.klassen-existieren`. `komm-12-vollbild-premium` compris : le texte qu'il épingle est conservé mot pour mot.

**Le rouge d'où l'on part**, mesuré **sur le même arbre** en ne remettant que la CSS d'avant (`git checkout` du seul fichier,
restauré par un `trap`) — donc ni un cache ni une scène ne peuvent l'expliquer :

| banc | sans la correction | avec |
|---|---|---|
| h6 (cibles au doigt) | **rouge aux 6 tailles** (390, 360, 744, 820, 1024, 1180) | vert aux 6 |
| h8 (titre sur une ligne) | **rouge à 744×1133 SEULEMENT** ; vert d'emblée aux 3 autres tablettes et aux 2 témoins téléphone | vert aux 6 |
| h5 (volet droit) | **4 rouges sur 14** | 14 verts |
| h4 (geste pas collé au titre) | rouge au téléphone **et** en plein écran au bureau | 10 verts |
| h1, h2, h3 | déjà verts (train 30b, §55) | verts, gardiens |

## Le relevé tablette sur la prod + wagon — T2 et T3 clos

Instrument sur l'app **bâtie** de @05b3aff10f + wagon, les **7 onglets**, deux états, **portrait ET paysage**, au doigt,
UA iPad. **Appels hors 127.0.0.1 : 0.** J'ai dû **ajouter l'iPad 9,7"** à l'instrument : le 1024×768 que A demandait n'y était
pas (le jeu sautait de l'iPad mini à l'iPad Pro 12,9").

| | 744×1133 / 1133×744 | 768×1024 / 1024×768 | 820×1180 / 1180×820 |
|---|---|---|---|
| hors du cadre | **0** | **0** | **0** |
| coupé sans ellipse | **0** | **0** | **0** |
| défilement en travers | **0** | **0** | **0** |
| **titre sur plus d'une ligne** | **0** | **0** | **0** |

« + Vollbild » **97 × 44**, la sortie **90 × 44**, les quatre ronds de la rangée de saisie **44**.

**Ce qui reste sous 44 px, identique aux trois tailles, assumé** : les 5 pastilles de type à **30 px** (amincies exprès sur la
plainte de Wilfrid « cette rangée est très grosse », l. 860), les filtres de rubrique à **32 px** (l. 1570), et **3 champs de
saisie d'Anfragen à 40 px** — rendus à A en observation : ce ne sont pas des « gestes de la barre », je ne les prends pas de ma
seule autorité.

Mesures : `HOTFIX-TEAM-CSS/mesures/tablettes-APRES-wagon-sur-05b3aff10f.json` ;
captures : `HOTFIX-TEAM-CSS/captures/tablettes-express/` (84, en PNG8).

## Les 4 tailles de l'ordre de Wilfrid sur la prod + wagon, et une alerte que j'ai levée moi-même

| | 1900×980 | 1440×900 | 390×844 | 360×740 |
|---|---|---|---|---|
| hors du cadre | 0 | 0 | 0 | 0 |
| défilement en travers | 0 | 0 | 0 | 0 |
| titre sur plus d'une ligne | 0 | 0 | 0 | 0 |
| sortie du plein écran | 90 × 36 (souris) | 90 × 36 (souris) | **90 × 44** | **90 × 44** |
| air entre le geste et le titre, plein écran | **12 px** (était 8) | **12 px** (était 8) | le geste a **sa propre rangée** | sa propre rangée |
| cibles sous 44 px | les filtres (32) et les ronds à la souris (40, hors règle du doigt) | idem | **les filtres seuls** | **les filtres seuls** |

**L'alerte, et comment je l'ai levée.** Le scanner a signalé « **2 textes coupés sans ellipse** » à 1900 et à 1440, sur l'onglet
Chats, dans les deux états. Je ne l'ai pas rendu avant d'avoir cherché : le relevé était **le même sur la prod NUE**
(`aside.left` 577 > 569 à 1900, 439 > 431 à 1440, exactement 8 px) — donc **pas mon wagon** — et la feuille écrit elle-même à
la l. 223 : « la palette la pose à 100 % PLUS sa marge de 8 px (**déborde de 8**) ». C'est l'élément **conteneur** `#left` que
mon scanner signalait, pas un texte coupé : **aucun mot n'est tronqué.**

Deux conséquences que je tire plutôt que de laisser le piège en place :
1. **J'ai corrigé mon scanner** : quand il signale un conteneur, il nomme maintenant **l'enfant qui dépasse** et de combien.
   Un conteneur signalé sans son enfant fautif m'a coûté une demi-heure d'enquête ; il ne la coûtera plus.
2. **Le chiffre exact du point 4 au bureau** : sur la prod nue, l'air entre la sortie du plein écran et le titre était de
   **8 px** en plein écran et de **20 px** hors plein écran (le §55 de M1 y ajoute son `margin-right:var(--sp-3)`). Ma faute 11
   porte le premier à **12** et le second à **24**. Le second allait déjà bien : je le dis, c'est le même token partagé, et
   4 px de plus ne cassent rien (les titres tiennent toujours sur une ligne, 346 px au lieu de 350 à 1900).

## LES POINTS DE WILFRID TELS QU'ILS SONT EN PROD AUJOURD'HUI, SANS MON WAGON

Mes bancs h1 à h6 et h8 sur la tête **nue** @05b3aff10f (worktree séparé, bancs copiés, `TMPDIR` et `BANK_TMP` neufs) —
**47 cas, 30 verts, 17 rouges**, et les 17 rouges sont exactement ce que mon wagon corrige :

| point de Wilfrid | banc | en prod aujourd'hui | qui le règle |
|---|---|---|---|
| **1** · « Für meine Abteilung übernehmen » collé au bord | h1 | **VERT** aux 4 tailles | le train **30b** (`src/styles/team.js:1161`), déjà en prod |
| **2** · deux ronds blancs sur blanc dans la Kopfleiste | h2 | **VERT** aux 4 tailles | le **§55** de M1.t-dispoteam, déjà en prod |
| hauteur du cadre en plein écran | h3 | **VERT** | le `dispatchEvent(resize)` de M1, déjà en prod |
| **3** · volet droit vide et trop large | h5 | **4 ROUGES sur 14** : Meldungen et Postfach, 1900 et 1440 | ma faute **7** |
| **4** · « + Vollbild » collé au titre | h4 | **6 ROUGES** : 1900 et 1440 **en plein écran**, 390 et 360 **dans les deux états**. Verts : 1900 et 1440 hors plein écran | mes fautes **10** (téléphone) et **11** (plein écran au bureau) |
| les cibles au doigt (`--tap`) | h6 | **ROUGE aux 6 tailles** (390, 360, 744, 820, 1024, 1180) | mes fautes **6** et **9** |
| le titre coupé à 744×1133 (T2) | h8 | **ROUGE** | ma faute **8** |

Autrement dit : **en prod, les points 1 et 2 de Wilfrid sont réglés, le point 3 l'est aux trois quarts, et le point 4 ne l'est
qu'à un quart** (le bureau hors plein écran). Tout le reste attend le wagon de l'express.

## L'ORDRE TABLETTES DE WILFRID, FINI : LES 8 PROFILS, PORTRAIT ET PAYSAGE

Wilfrid, ~10:20Z : « vérifie que l'application s'adapte bien à tous les écrans et est responsive, notamment même pour les
tablettes et les iPad ». Relevé **complet** sur la tête de prod @05b3aff10f **avec mon wagon**, app bâtie, monde de banc,
Einsatzleitung, **les 7 onglets**, **deux états**, **portrait ET paysage**, au doigt. **Appels hors 127.0.0.1 : 0** partout.

| profil | portrait × paysage | hors cadre | travers | titre > 1 ligne | cibles < 44 hors décisions |
|---|---|---|---|---|---|
| iPad mini | 744×1133 / 1133×744 | 0 | 0 | **0** | aucune |
| iPad 9,7" *(ajouté pour le 1024×768 de A)* | 768×1024 / 1024×768 | 0 | 0 | **0** | aucune |
| iPad 10,2" | 810×1080 / 1080×810 | 0 | 0 | **0** | aucune |
| iPad Air | 820×1180 / 1180×820 | 0 | 0 | **0** | aucune |
| iPad Pro 11" | 834×1194 / 1194×834 | 0 | 0 | **0** | aucune |
| iPad Pro 12,9" | 1024×1366 / 1366×1024 | 0 | 0 | **0** | aucune |
| iPad Pro 11" **lu comme un Mac + tactile** | 834×1194 / 1194×834 | 0 | 0 | **0** | aucune |
| iPad Pro 12,9" **lu comme un Mac + tactile** | 1024×1366 / 1366×1024 | 0 | 0 | **0** | aucune |
| tablette Android | 800×1280 / 1280×800 | 0 | 0 | **0** | aucune |

**Le point qui comptait pour les deux lectures Mac** : iPadOS 13+ se présente comme un Macintosh. Mesuré, la sortie du plein
écran y est bien à **90 × 44** — donc `@media (pointer:coarse)` **répond aussi sous l'agent Mac** quand le tactile est là, et
ma faute 6 couvre ces iPads-là comme les autres. C'était la seule inconnue de ce relevé ; elle est levée, chiffrée.

**La seule trace restante** : sur l'iPad Pro 12,9" (les deux lectures), le débordement de **8 px** de `aside.left` déjà levé au
bureau — celui que la feuille documente l. 223 (« déborde de 8 ») et que la **prod nue** montre à l'identique à 1900 et 1440.
Mon scanner, qui nomme maintenant l'enfant fautif, **n'en nomme aucun** : les 8 px ne viennent donc pas d'un enfant qui sort de
la boîte mais de plus profond, ou d'une marge. À chercher un jour, **hors hotfix**, et pas de ma seule initiative.

Mesures : `HOTFIX-TEAM-CSS/mesures/tablettes-{,2-,3-mac-tactile-}APRES-wagon-sur-05b3aff10f.json` ;
captures : `HOTFIX-TEAM-CSS/captures/tablettes-express{,-2,-3-mac}/` — **252 captures** pour les tablettes seules.

---

# FAUTE HOTFIX-TEAM-CSS-12 — le champ de recherche de la colonne de gauche, 40 px au doigt (arbitrage de M2)

J'avais **rendu cette observation à A sans la prendre** : « trois champs de saisie d'Anfragen à 40 px de haut — ce ne sont pas
des gestes de la barre, je ne les prends pas de ma seule autorité ». **M2 a arbitré le 11.11 à 12:24Z : OUI**, 44 px au doigt
seulement, comme les fautes 6 et 9. (Et **NON** pour les deux autres : les 5 pastilles de type à 30 px restent — « Wilfrid a dit
*cette rangée est très grosse*, sa décision reste » — et le résidu du point 4 au bureau reste en observation, Wilfrid ne l'a pas
demandé.)

**Les « 3 champs » sont le MÊME champ** : le `label.search` d'`AnfragenTeam.jsx:28`, rendu dans `#left` par la rubrique
Anfragen, mesuré dans trois vues — **232×40, 310×40, 280×40** selon la largeur. Le même champ sert aussi à la liste quand le
bloc du haut est ouvert (**483×40** et **543×40** au bureau).

**Pourquoi un `min-height` n'aurait pas suffi** : `kommRahmen.css:1331` lui pose une hauteur **fixe**
(`#left .search{height:40px}`). On remet donc les deux, `height` et `min-height`, sous `pointer:coarse`.

**Aucune règle neuve** : la maison a déjà fait exactement cela pour un champ de recherche, et **pour la même raison** —
`styles.js:8140` : « La recherche du Lohn prend la ligne : un champ de 280 px coincé entre sept onglets **ne se saisit pas au
doigt** » → `min-height:var(--tap)`.

**Banc h9** (neuf) : il ouvre l'onglet Anfragen par son ancre du rail et mesure le champ, à **1024×768** et **1180×820** — deux
des quatre tailles demandées par A, et les deux où le rail est rendu dans cette scène (`kommRahmen.css:203` le masque sous
1024 px quand le bloc du haut est replié). **Sans la correction : champ 253 × 40, son label 315 × 40, deux rouges. Avec : deux
verts**, et h6 reste vert aux six tailles (8 verts en tout). La couverture des autres tailles ne vient pas de ce banc mais du
relevé de l'instrument, qui a trouvé le champ sur l'onglet Anfragen aux 8 profils de tablette — **c'est écrit dans l'en-tête du
banc plutôt que sous-entendu.**

## Le wagon rejoué sur la tête du 31c

`coord/train-ecrans-5` est passé à **@e7cd763130** (express 31c) sans prendre mon wagon. Le 31c ne change **qu'un** fichier,
`src/modules/ma-design/ma-responsiv.css` (+23 lignes) : **rien** dans `src/modules/dispoteam/` ni `src/styles/`. Vérifié plutôt
que raisonné : wagon posé sur @e7cd763130 dans un worktree, **mes 7 bancs → 47 cas, 47 verts**. Et merge-tree **propre**.

---

# VERDICT FINAL — LES POINTS DE WILFRID SUR LA PROD DU 31d, MESURÉS

Prod nue **@eadc4e6a19** (express 31d, qui contient mon wagon @2d7f16bb16), worktree séparé, `TMPDIR` **et** `BANK_TMP` neufs,
mes bancs posés à côté de ceux que le wagon a emportés. **15 fichiers, 96 cas : 94 verts, 2 rouges.**

| ce que Wilfrid a montré le 11.11 à ~03:50 | banc | avant (prod du 31b, nue) | **sur la prod du 31d** |
|---|---|---|---|
| **1** · « Für meine Abteilung übernehmen » collé au bord gauche | h1 | vert (train 30b) | **VERT** aux 4 tailles |
| **2** · deux ronds blancs sur blanc en haut à droite | h2 | vert (§55 de M1) | **VERT** aux 4 tailles |
| **3** · « Team — Wähle einen Chat aus » vide et trop large | h5 | **4 rouges sur 14** (Meldungen, Postfach) | **14 VERTS sur 14**, témoins Chats et Anfragen compris |
| **4** · « + Vollbild » collé au titre | h4 | **6 rouges** (bureau en plein écran, téléphone dans les deux états) | **10 VERTS sur 10** |
| la hauteur du cadre en plein écran | h3 | vert | **VERT** |
| les cibles au doigt (`--tap`, 44 px) | h6 | **rouge aux 6 tailles** | **6 VERTS** |
| le titre de liste coupé à 744×1133 (T2 de A.hotfix-bureau) | h8 | **rouge à 744** | **6 VERTS** |
| le champ de recherche de la colonne de gauche, 40 px au doigt | h9 | — | **2 ROUGES** — c'est la **faute 12**, dans @813177ecf8, **pas encore prise par un express** |

**Les 17 rouges que j'avais mesurés sur la prod du 31b sont tous verts.** Le seul rouge qui reste est celui que j'ai créé en
mesurant plus loin — le champ de recherche — et il attend le prochain express, rendu à A.chef-train (`…-6rkd`) avec son
merge-tree propre et son rouge → vert chiffré (champ 253 × 40 → 44).

## Ce qui reste sous 44 px en prod, et qui NE DOIT PAS bouger

| | mesuré | la décision |
|---|---|---|
| les 5 pastilles de type de message | 30 px | **arbitrage de M2, 12:24Z : NON.** Wilfrid a dit « cette rangée est très grosse » ; sa décision tient |
| les filtres de rubrique `.chip` | 32 px | `kommRahmen.css:1570` les pose à 32 **dans** une rangée que la même règle met à 44 : décision du propriétaire |
| le chevron de l'en-tête du fil sous 430 px | 40 px | décision de M1 (§55, « 8j8c D ») : sa règle est plus précise que la mienne et gagne |
| le résidu du point 4 au bureau (titre à 101–111 px du bord de sa colonne) | mesuré | **arbitrage de M2 : NON pour l'instant.** Wilfrid ne l'a pas demandé ; gardé en observation ici |
| le débordement de 8 px de `#left` au bureau et sur l'iPad Pro 12,9" | 8 px | la feuille l'écrit l. 223 (« déborde de 8 »), identique sur la prod nue, aucun mot tronqué. Hors hotfix |

## FINI

Les quatre points de la capture de Wilfrid sont réglés en prod, le tour des 7 onglets au téléphone est propre (0 hors cadre,
0 texte coupé sans ellipse, aucun défilement en travers), et l'ordre tablettes est fini sur les 8 profils en portrait et en
paysage. Il reste **un commit** dehors, la faute 12, rendu et prêt.

## POINT D'ARRÊT (11.11, FINI)
- Point **1** de l'ordre : **fini** — porté par le train 30b de A.u-styles, prouvé par moi aux 4 tailles et dans les deux
  états, mon patch 1 retiré. RENDU envoyé à A et à A.u-styles.
- Point **2** (boutons ronds blanc sur blanc) = ma faute 2, et la **faute 3** (hauteur du cadre après Vollbild) :
  patchs et bancs rouges prêts (@9bda37e9db), **envoyés à M1.t-dispoteam** le 11.11 à 09:31Z.
- Point **4** (« + Vollbild » collé au titre) : **clos par la correction de M1** (§55 : bord + fond + 12 px) ; mon patch 4
  est RETIRÉ, mon banc h4 reformulé garde la porte. Reste une observation : le titre ne s'aligne pas sur sa colonne.
- Point **3** (volet droit vide et trop large sur un onglet sans fil) : **fini de mon côté** — patch, banc rouge
  (10 rouges + 4 verts témoins), captures avant/après, RENDU à M1.t-dispoteam.
- **LE WAGON EST POUSSÉ** : `m2/team-express-1111` @2d7f16bb16 depuis @05b3aff10f, RENDU urgente à A (`…-7wbe`).
  Relevé tablette rendu aussi (`…-tnbq`) : T2 et T3 clos aux trois tailles, deux orientations.
- **4 tailles de Wilfrid sur la prod + wagon : faites** — 0 hors cadre, 0 travers, 0 titre sur deux lignes, et l'« alerte »
  de 2 textes coupés au bureau levée : c'est le débordement de 8 px que la feuille documente elle-même (l. 223), identique
  sur la prod nue, et c'est un conteneur, pas un mot tronqué. Scanner corrigé pour nommer l'enfant qui dépasse.
- **Points de Wilfrid en prod sans le wagon : jugés** — 47 cas, 30 verts, **17 rouges**, et les 17 sont exactement ce que
  le wagon corrige. Points 1 et 2 réglés en prod ; point 3 aux trois quarts ; point 4 à un quart seulement.
- **ORDRE TABLETTES FINI** : les **8 profils** (iPad mini, 9,7", 10,2", Air, Pro 11", Pro 12,9", les deux lectures
  Mac+tactile, tablette Android), **portrait ET paysage**, les 7 onglets, deux états — 0 hors cadre, 0 travers,
  **0 titre sur plus d'une ligne**, aucune cible sous 44 px hors des décisions déclarées. La sortie du plein écran est à
  **90 × 44 sous l'agent Mac aussi** : `pointer:coarse` répond, ma faute 6 couvre les iPads qui se disent Macintosh.
- Faute **12** (champ de recherche à 40 px au doigt) : **finie** — arbitrée OUI par M2 ; banc h9 neuf, 2 rouges → 2 verts.
- **Wagon rejoué sur la tête du 31c** @e7cd763130 : **47 cas, 47 verts**, merge-tree propre. Le 31c ne touche que
  `ma-design/ma-responsiv.css`.
- **Arbitrages de M2 à respecter** : les 5 pastilles de type à 30 px **ne bougent pas** (décision de Wilfrid), et le résidu
  du point 4 au bureau **reste en observation** (Wilfrid ne l'a pas demandé).
- **LE WAGON EST EN PROD** : l'express **31d** @eadc4e6a19 contient `m2/team-express-1111` @2d7f16bb16 — **les points 6 à 11
  du hotfix Team de Wilfrid sont en production**, vérifié par `git merge-base --is-ancestor`, pas supposé.
- **Reste UN commit** : @813177ecf8 (faute 12), un fichier **+8/−1** plus le banc h9, **merge-tree propre** sur @eadc4e6a19,
  rendu à A.chef-train (`…-6rkd`). Le patch de ce reste : `HOTFIX-TEAM-CSS/RESTE-faute-12-sur-31d.patch`. Le patch du wagon
  déjà pris est gardé sous `WAGON-EXPRESS-31b.PRIS-au-31d.patch`.
- **JUGÉ SUR LA PROD DU 31d** : 15 fichiers, 96 cas, **94 verts, 2 rouges** — et les 2 rouges sont la faute 12, qui attend
  le prochain express. **Les 17 rouges mesurés sur la prod du 31b sont tous verts.** Tableau point par point ci-dessus.
- **FINI.** Reste dehors : le seul commit @813177ecf8 (faute 12), rendu à A.chef-train avec merge-tree propre et rouge → vert.
- **LE WAGON EST POSÉ** sur `m2/hotfix-team-css-1111` : wagon de M1 fusionné, puis mes corrections **6, 7, 8, 9** écrites
  dans `src/modules/dispoteam/komm/` (deux fichiers : `kommRahmen.css`, `KommTeam.jsx`). **merge-tree propre** contre
  `origin/coord/train-ecrans-5` @d39850566f **et** `origin/a/train-31-assemblage-1111` @40295b7045.
- Faute **11** (point 4 en plein écran au bureau) : **finie** — zone réservée de `--sp-2` à `--sp-3` ; et **h4 corrigé** :
  il n'exige plus de surface pour le geste de **sortie**, que la maison veut « sans pastille grise ». h4 : **10 verts**.
- Faute **10** (moitié téléphone du point 4) : **finie** — bande de 44 px propre au geste, le titre retrouve son bord.
- **Branche de l'express** : `m2/team-express-1111` depuis @05b3aff10f, 2 fichiers d'app + les bancs, un commit —
  **feu vert de M2 donné à 11:50Z**, après que je l'aie demandé plutôt que de pousser sur la parole d'une autre fenêtre.
- Faute **8** (T2 : titre coupé à 744×1133) : **finie** — 34×57 et 15×142 → **122×28**, banc h8 neuf.
- Faute **9** (T3 : les quatre ronds de la rangée de saisie à 40 px) : **finie** — banc h6 étendu aux 4 tailles de tablette.
- **Reste à mesurer** : les cinq autres tablettes (iPad 10,2", Air, Pro 11", Pro 12,9", tablette Android), portrait et paysage,
  UA iPad et Mac+tactile. Aucune n'est en portrait sous 760 px, donc je n'attends pas d'autre T2 ; je le vérifie quand même.
- Faute **7** (Meldungen et Postfach sans fil) : **finie de mon côté** — patch de deux lignes contre la tête de M1,
  banc h5 passé de 4 rouges sur 14 à **14 verts**, RENDU à A (JSX).
- **Reçu de A.hotfix-bureau** (az51) : **T2** titre « Chats » coupé à 744×1133 et **T3** gestes sous 44 px au doigt sur
  tablette — les deux pour moi. T3 est couvert par mon patch 6 (`pointer:coarse` ne dépend pas de la largeur) ; **T2 reste à
  mesurer et à corriger**, avec patch 6 posé car il aggrave la place laissée au titre. Répondu à A.hotfix-bureau pour T1 :
  mon wagon touche la hauteur du cadre **en JSX seulement** (dispatch `resize` dans `KommVollbild.jsx`), et sa mesure doit se
  faire sur @d620dbcf30, pas @fddbebab1e.
- Faute **6** (téléphone, cibles sous 44 px) : **finie de mon côté** — patch écrit contre la tête de M1, banc rouge/vert
  prouvé sur les deux arbres, RENDU à A.u-styles.
- **Reste** : le complément du point 3 (Meldungen, Postfach sans fil), les **tailles tablette** (l'instrument les porte
  depuis @a5dc1de31 : iPad mini / 10,2" / Air / Pro 11" / Pro 12,9" / Android, portrait et paysage, UA iPad et Mac+tactile,
  rotation sans rechargement) et le **tour des 7 onglets au téléphone** (390 et 360, les
  56 captures de `captures/30b/` sont la matière), puis **PR-dispo-f-05** (aperçu des fils à 4,22:1, `kommRahmen.css:496`,
  signalée par M2.p-dispo-f le 11.11 à 09:11Z).
- Après le déploiement du 30b (INFO « TRAIN 30b en prod » sur le bus) : tout rejouer sur la nouvelle tête de
  `origin/coord/train-ecrans-5` (local seulement) et rendre le verdict final à A et à M2.
