# Planspiel 1216 · Design-Hotfix « tout en nuit, comme l'Entwurf »

Demande (Chefin, 16.12.) : le CSS du Planspiel dans « Mein digitaler Zwilling » était clair et « affreux » ; le rendre NOIR et
premium comme l'Entwurf V23 (docs/planspiel-1215 sur reprise/planspiel-maquette-1215).

## Cause
Le générateur (scripts/planspiel-1215/app-bauen.mjs, branche maquette) repeint tout le cadre de la ville (`.pl-in-app` : en-tête,
fiche, barre des questions, cartes, boutons) avec les jetons de l'app (`--flaeche`, `--tinte`, `--linie`, `--akzent`, `--st-*`).
En thème clair ces jetons sont crème/blancs : seule la scène restait nuit.

## Choix (tranché, sans question)
Pas de nouvelle génération de `planspiel.gen.js` (le générateur et ses sources vivent sur la branche maquette ; une
régénération toucherait aussi les contenus, domaine de PLANSPIEL-INHALT). À la place, la feuille de finition
`FINITION_CSS` (host/PlanspielTor.jsx, préfixe `.ps1215-tor .ps1215`) **redéfinit ces jetons SOUS `.ps1215` seulement** avec la
palette de nuit de l'Entwurf (plan/plan.css V23). Résultat : tout le cadre généré prend la nuit, et le reste tient même après
une nouvelle génération. Hors de `.ps1215` (onglets `.seg2`, reste de l'app) : rien ne change. Clé AUS : rien n'est posé.

## Écarts corrigés
| # | Écart (avant) | Correction (Entwurf V23) |
|---|---|---|
| 1 | Cadre, en-tête, barre « Überblick … Einstellen », carte « So geht's », fiche : blancs/crème en thème clair | Nuit `#08121B` / verre `rgba(9,19,28,.95)`, bords `#1D3549`, en clair ET en sombre |
| 2 | Bouton principal (« Rundgang ») et question active en or dégradé | Clair `#E9FBFF` sur `#06141D`, comme l'Entwurf |
| 3 | Boutons secondaires (« Der Kreislauf », zoom, « Ganze Stadt ») blancs | `#13283A` / bord `#25435A` / texte `#E8F0F6`, survol `#1A3549` |
| 4 | « Vollbild » noir sur crème | Pastille claire `#E9FBFF`, comme la question active |
| 5 | Étiquettes (« Planspiel · So geht's », sur-titre) en or foncé | Cyan de l'Entwurf `#9FEAFF` ; l'or `#FFD27A` reste à la Stunde |
| 6 | Barre dorée à gauche de « So geht's », fond dégradé or | Supprimés : carte verre nuit avec ombre profonde |
| 7 | Ombres grises légères (pensées pour fond clair) | Ombres de nuit `0 1rem 2.5rem rgba(2,6,10,.55)` |
| 8 | « wartet » en or-texte (pensé pour fond clair) | Orange `#FFB547` ; ok/hakt/stoer : `#3DDC97` / `#FF6B5E` / `#7CC0FF` |
| 9 | Desktop : boutons de « So geht's » l'un sous l'autre, carte qui couvre « Beauftragt » | Côte à côte, carte 22rem |
| 10 | 390 : titre coupé (« Dein Betrieb als St… ») | Titre entier sur deux lignes au besoin |
| 11 | 390 : « So geht's » caché sous la barre des questions (boutons coupés) | Carte posée au-dessus de la barre (4.5rem) |
| 12 | 390 : libellés de la barre trop gros | `--fs-xs`, comme l'Entwurf |
| 14 | Cadre extérieur crème autour de la ville (onglets « Mein Zwilling / Planspiel » compris) en thème clair | Onglet Planspiel ouvert : tout le bloc (onglets + ville) est un panneau de nuit ; onglets `.seg2` en nuit, l'actif clair `#E9FBFF`. Onglet « Mein Zwilling » : inchangé |
| 15 | « Vollbild » en pastille claire, seul bouton clair de la barre | Bouton de nuit comme « Ganze Stadt » (icône cyan) ; le clair reste réservé au bouton principal et à la question active |
| 13 | 1440, fiche ouverte : la barre des questions passait sur « Zeichen » | « Zeichen » remonte au-dessus de la barre tant que la fiche est ouverte |

Mesures (Chromium, scène du banc, profil chefin) : 1440 et 390, clair et sombre — aucun défilement horizontal, aucun texte en
ellipse dans `.ps1215`, aucune erreur de page.

## Paires (gauche Entwurf, droite app)
- `paar-1440-hell.jpg`, `paar-1440-dunkel.jpg`, `paar-390-hell.jpg`, `paar-390-dunkel.jpg`
- `vorher-nachher-1440-hell.jpg`, `vorher-nachher-390-hell.jpg`, `app-1440-ueberblick.jpg` (fiche ouverte)

## Écarts restants (hors style ou voulus)
- L'en-tête de l'app (« Mein Zwilling · Planspiel / Dein Betrieb als Stadt », Vollbild) remplace celui de l'Entwurf (« Der Zwilling
  als Stadt », « Ich bin ») : voulu (profil de la connexion, O11).
- Densité/taille des étiquettes de la ville : la scène et ses étiquettes sont celles de l'Entwurf, inchangées (mêmes règles) ; l'écart
  vient du cadrage (la scène de l'app est plus basse que la page plein écran de l'Entwurf). Le zoom initial relève du script de la ville.
- Contenus des étiquettes (« Ist nicht gelesen », chiffres) : domaine PLANSPIEL-INHALT.
- « Was läuft? » en 390 : le libellé répété à droite de chaque ligne (« Ausfall … | Ausfall … ») : contenu, PLANSPIEL-INHALT.

Sonde (5 questions × 1440/390) : aucun fond clair hors boutons principaux, aucun texte sombre sur la nuit, aucun nom de
fichier / clé / « undefined » / « NaN » à l'écran.

## Fin (16.12.)
Lots livrés : 1 `cf61f13275`, 2 `ab868d3045`, 3 `61df8c9dca`, 4 `0d90cde67f` (en prod via reprise/pose-1216-a). Tout le style tient
dans `FINITION_CSS` (host/PlanspielTor.jsx) + l'attribut `data-reiter` ; `planspiel.gen.js`, `lesen/**`, `spaet.js`, `appDaten.jsx`,
`quellen*`, App.jsx, paie : non touchés.

Bancs `src/modules/planspiel1215` :
- UTC, lots 1–3 : 369 passed / 1 skipped, EXIT 0 ; `planspiel-1215.test.jsx` 13/13 en UTC et Berlin après le lot 4 ;
- `planspiel-1215-sicherheit.test.js` sur `0d90cde67f` (lots 1–4, sans fusion), Berlin : 8/8 ;
- après fusion de reprise/pose-1216-a (ABL lot 1, `lesen/**`) : 1 rouge en UTC ET Berlin — « chefin : aucun motif interdit »
  (`sakra-vor-ort @ prof.sakra:was`, `uebungswelt @ as.Z23:was`). Contenu, hors du design : à ABL / PLANSPIEL-INHALT.

Build (adresses factices) : 139 assets (MAX_ASSETS 140).
