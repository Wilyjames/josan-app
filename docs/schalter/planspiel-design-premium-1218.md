# planspiel:design_premium_1218

**Clé** : `read_from["planspiel:design_premium_1218"]` = "an". AUS par défaut, côté client seulement (aucune fonction serveur neuve, aucune migration, aucune écriture, aucune lecture de plus).
**Rückweg** : clé absente, illisible ou différente de "an" → `host/design.js` ne pose aucune feuille ; la ville lit `PL.design` = faux, ne pose pas l'attribut data-pl-design et `p9-design.js` ne fait rien ; la porte et la ville d'aujourd'hui, à l'octet.
N'agit que là où le Planspiel est allumé (concept:planspiel_1215 « an » : onglet « Planspiel » de « Mein Zwilling », profils du bureau).

**Profil** : Büro-Profile mit Planspiel („Mein Zwilling“, Reiter „Planspiel“) — nur die Form der Stadt ändert sich, keine Daten, kein Text. Rechte unverändert.

**Pourquoi** : demande du Chef (18.12.) — « ultra premium, technologique, beau, raffiné. Ce n'est pas encore le cas. Ça ressemble à un voile. Le chemin ne prend pas toute la longueur, la largeur, la potentialité de la fenêtre. » Consigne de la coordination : une clé et sa fiche, la police de l'app seulement (var(--jf), var(--jf-mono)), la FORME seulement (aucun contenu changé), captures avant/après à 390 et 1280, clair et sombre, échelle 2, dans `docs/plan-1217/planspiel-design/`.

**Ce que fait la clé** — forme seulement : aucune donnée, aucun texte, aucun geste neuf.
- **La porte** (`src/modules/planspiel1215/host/design.js`) : une feuille `style#ps1215-design` (data-design="premium") posée UNE fois dans `<head>`, au montage de la scène et AVANT le démarrage de la ville (`host/puls.js`, `pulsStarten` → `designVorab` ; la porte `PlanspielTor.jsx` est épinglée et n'est pas touchée). Elle ne vise que la porte du Planspiel (`.ps1215-tor[data-ps-tor="planspiel"]`) :
  - la carte de la porte devient le cadre de la ville : plus de marge intérieure, coins arrondis ;
  - les deux onglets « Mein Zwilling | Planspiel » flottent sur la ville, en verre fin, en haut à gauche ; rien ne les couvre (cibles de 2.75rem).
- **La ville** (`docs/planspiel-1215/plan/` : `p1b-app.js` lit la feuille → `PL.design` ; `p6-seite.js` pose `data-pl-design="premium"` ; `p3-karte.js` ; `p9-design.js` ; `plan-app.css`, bloc « DESIGN PREMIUM 1218 », chaque règle sous `[data-pl-design]` ; généré dans `host/planspiel.gen.js` par `scripts/planspiel-1215/app-bauen.mjs`) :
  - **de bord à bord** : la ville prend toute la carte de la porte ; sa hauteur est celle de la fenêtre moins la barre de l'app (entre 30rem et 76.875rem ; au téléphone, la fenêtre moins 2.5rem) ;
  - **le voile retiré** : plus de brume en haut de la ville ni de vignette sombre autour (`stadtMalen`) ; les fondus des bords de l'île restent ;
  - **l'en-tête flotte** sur la ville : le titre dans une carte de verre (titre, rôle et ligne « Live » inchangés), les outils (Alles finden, − +, Ganze Stadt, Vollbild) dans une pilule de verre ; le sur-titre « Mein Zwilling · Planspiel » n'est plus répété : les onglets de la porte, juste à côté, disent la même chose ;
  - **les panneaux en verre** : la fiche, « So geht's », Zeichen, le lecteur et la barre des questions ; la fiche de côté commence sous l'en-tête ; au téléphone, elle reste la feuille du bas, au-dessus de la barre ;
  - **la caméra cadre la ville sous l'en-tête** (`einsatz`, `p6-seite.js`) : à l'ouverture et à « Ganze Stadt », rien d'important ne naît sous le verre ;
  - **les étiquettes comme sur une carte** : de près, elles gardent leur taille à l'écran au lieu de grossir ;
  - **jamais une étiquette coupée par un panneau** : une étiquette (ou un nom de Baustelle) qu'un panneau de verre couvre, même en partie, s'efface tant qu'il la couvre et revient dès qu'on déplace la ville (`p9-design.js` mesure les panneaux → `PL.karte.decken` → `deckenPruefen`, `p3-karte.js`) ;
  - **les largeurs** : une rangée (onglets · titre · outils) à partir de 72rem ; en dessous, le titre passe sous les onglets ; jusqu'à 60rem, les libellés courts dans la barre ; jusqu'à 56rem, « Alles finden » et « Vollbild » en icône ; la fiche ouverte jusqu'à 75rem : la barre passe en colonnes (icône + libellé court), toujours à gauche de la fiche ; au téléphone (47.5rem), marges serrées ; en plein écran, le titre et les outils flottent sur la ville.
- La police de l'app seulement (var(--jf)) ; aucune police, image ni hôte nouveaux ; pas de px sauf 1px ; aucune animation nouvelle.

**Ce que la clé ne fait PAS** : aucune donnée lue ou écrite, aucun texte changé ou ajouté (mêmes libellés, même ligne « Live », mêmes questions, mêmes fiches), aucun geste neuf, aucun fait ni alerte (CV:958), aucun fichier épinglé touché ; rien hors de la porte du Planspiel.

**Limites connues** : si la clé repasse à AUS pendant une session ouverte, la feuille déjà posée reste jusqu'au rechargement de la page. Une étiquette retirée sous un panneau n'est pas perdue : elle revient dès qu'on déplace la ville, et « Alles finden » la trouve.

**Bancs** : `src/modules/planspiel1215/host/__tests__/design-1218.test.js` (la clé ; la feuille : chaque règle vise la porte, police de l'app, pas de px, aucun texte ni hôte, un seul !important ; la feuille posée avant le pouls ; les règles de la ville sous [data-pl-design]), `src/modules/planspiel1215/__tests__/planspiel-1215-garde/garde-aus-octet-design.test.jsx` (AUS : la scène et la porte à l'octet ; AN : le rendu ne change pas), `src/modules/planspiel1215/host/__tests__/design-browser-1218.test.js` (Chromium : AUS ; AN à 1280 — de bord à bord, îlots sans chevauchement, onglets cliquables, aucune étiquette sous le verre ; 390 / 768 / 1024 / 1280 / 1440 / 1920, clair et sombre, fiche ouverte ; plein écran ; captures).

**Captures** : `docs/plan-1217/planspiel-design/avant/` (le Planspiel actuel) et `docs/plan-1217/planspiel-design/apres/` (clé AN), même scène (?p=chefin&an=1&pult=1&live=1), 390 et 1280, clair et sombre, échelle 2, la fenêtre (comme « avant »). Les autres largeurs de la règle (768, 1440, 1920, clair et sombre, échelle 1) : `docs/plan-1217/planspiel-design/apres/largeurs/`.

**Correction 19.12. (PLANSPIEL, lot FIL E3 ; mesurée dans Chromium)** — l'en-tête en bloc (≤ 72rem) se recouvrait ;
`plan-app.css` (règle MONTAGES E5) :
- au téléphone (≤ 47.5rem), avec le bouton « Quartiere » au bout de la rangée du titre : le titre prend au moins la hauteur du
  bouton (2,75rem, texte centré), ce qui suit (Zeitleiste, journal E3) passe dessous — avant : le bas du bouton (11 px) était
  couvert à 360 / 390 / 414 ;
- en plein écran (≤ 72rem) : le titre descend sous la rangée des outils, comme hors plein écran — avant : il recouvrait
  « Alles finden » et −/+ dès 48rem (768 : 1 425 et 947 px²) et « Quartiere » (3 345 px²).
Banc : `src/modules/planspiel1215/host/__tests__/seit-browser-1218.test.js` ⑦ ⑧ (titre, Zeitleiste, journal fermé et ouvert,
outils : aucun recouvrement ; 360 / 390 / 768 / 1280 / 1440 / 1920, normal et plein écran). AUS : rien (règles sous
`[data-pl-design]`).

## Pose N — Empfehlung (DOSSIER, 19.12.2026, ordre COORD 08:38Z)

**Empfehlung: an** — forme seulement : aucune donnée, aucun texte, aucun geste. Verdict PLANSPIEL VERT (320 vues, 0 erreur, moins de défauts qu'AUS). Demande du Chef (« ultra premium »), hors R3.
**À allumer avec** : rien ; N'agit que sous `concept:planspiel_1215` (déjà « an » en prod).
**Rückweg** : `update public.app_config set value = value - 'planspiel:design_premium_1218' where key = 'read_from';` (la feuille déjà posée reste jusqu'au rechargement).
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Ni paie ni projet.

## Ergänzung K-FICHES (compte 3, 19.12.2026)
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
