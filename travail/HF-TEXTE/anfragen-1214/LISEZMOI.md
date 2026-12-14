# HF-TEXTE · Dispoteam › Anfragen à 390 — l'étiquette de bande (14.12.2026, retour DOK sur captures AUTO-KOMM)

Clé : `hotfix:texte_1214` (déjà AN en prod). Seul fichier d'app : `src/modules/gemeinsam/hfTexte1214.css` (règles ajoutées en fin,
toutes sous `html[data-hf-texte-1214]`). `AnfragenTeam.jsx` et `kommRahmen.css` : intouchés.

- Cause : la bande est un flex ; le `<b>` (« Dringend ») rétrécissait devant le long sous-titre et héritait `hyphens:auto` → « DRIN-/GEND ».
  Le texte partait à 12 de l'écran quand le contenu des lignes commence à 20.
- Sous la clé : l'étiquette ne se coupe jamais, une ligne (`nowrap`, `hyphens:none`, `flex:none`) ; la bande s'aligne sur `--km-rand` ;
  le sous-titre passe dessous s'il manque de place.
- « Rogné au bord » sur le montage AUTO-KOMM : leur harnais posait `.teamapp` (marge −14 à ≤760) sans le `.content` (padding 14) qui l'entoure
  dans l'app ; dans l'app, la bande n'est pas rognée. La césure, elle, est réelle.

Captures : harnais statique (AnfragenListe rendue avec données inventées, feuilles réelles : styles.js, kommRahmen, teamPremium,
avatarProportion, hfTexte1214 ; carte prod 07:40Z ; `.content` padding 14), Chromium 390, clair et sombre. Le rundgang n'atteint pas
la file Anfragen à 390 (rail masqué en une colonne, monde du banc sans Anfragen).
Mesure : AUS « Dringend » = 2 lignes, `hyphens:auto` ; AN = 1 ligne, `hyphens:none`, texte à 20 du bord. Largeur du document : 390.

Hors demande, signalé : en sombre, « DRINGEND » (bordeaux) est peu lisible sur fond nuit — déjà ainsi en AUS.
