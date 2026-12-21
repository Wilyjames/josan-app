# fix:wochenplan_assistent_oben_1220

**Clé** : `read_from["fix:wochenplan_assistent_oben_1220"] = "an"` (AUS par défaut). HOTFIX du 21.12.2026, compte 3,
ordre du Chef n°137 (capture du Wochenplan KW 51 au téléphone). Clé lue côté client seulement
(`src/modules/einsatzsteuerung/assistentOben1220.jsx`). Aucune migration, aucun état serveur.

**Profil** : Büro-Profile mit Wochenplan am Telefon: der Planungsassistent steht oben, direkt unter der Tagesleiste. Rechte unverändert.

**Les défauts (mots du Chef)** :
1. « Pourquoi le Planungsassistent est en bas du Wochenplan ? Il devrait plutôt être en haut. » Au téléphone, la ligne
   du Planungsassistent (avec son compteur) était dans la rangée des dépliants, SOUS tout le planning.
2. En bas à gauche, une pastille écrasée en colonne, un mot par ligne : « TAUSCH · VIER STÄNDE · ECHTE DATEN · NUR LESEN ».
   La carte Tausch (concept:v2_tausch_verlauf_1220) était rendue DANS la ligne du Planungsassistent, une rangée flex :
   elle y recevait la largeur minimale. Et le titre était du jargon.

**AUS** (absente, ≠ « an », carte illisible) : l'app d'hier, à l'octet (le `<main>` du Wochenplan comparé à 053f28f7a9,
390 et 1280).

**AN** :
1. Au téléphone en portrait, la ligne du Planungsassistent (titre, compteur, tiroir) est montée par un portail React dans
   un conteneur `data-anker="wochenplan.assistent-oben"` posé juste après la barre des jours (`.wm-tage-leiste`), avant
   les Baustellen. Plan senden, Planungsqualität, Entfernungs-Matrix et les autres dépliants restent en bas. App.jsx et
   la grille ne sont pas touchés (nœud posé à côté, comme `fix:wochenplan_v2_unten_1220`). Sans barre des jours : la
   ligne reste à sa place d'hier. Au bureau : rien ne bouge (le panneau est déjà au-dessus du planning).
2. La carte Tausch sort de la ligne du Planungsassistent (elle suit le panneau, pleine largeur, en bas) ; son titre dit
   « Tausch-Anträge », sur une ligne. Le contenu de la carte est inchangé.

**Bancs** : `src/modules/einsatzsteuerung/__tests__/assistent-oben-1220.test.jsx` (UTC et Europe/Berlin) ;
`scripts/wochenplan-oben-1220/captures.mjs` (l'app réelle, données inventées, 390 et 1280, AUS / AN, UTC et Berlin ;
captures dans `docs/captures/wochenplan-oben-1220/`).

**Paie** : aucun fichier de paie ouvert ni importé.

**Retour** : clé AUS.
