# hotfix:entlasten_1215

**Clé** : `read_from["hotfix:entlasten_1215"]` = "an" (AUS par défaut), client seulement.
Rückweg : clé absente ou ≠ "an" → l'app d'aujourd'hui, à l'octet (banc ② : chaque fichier touché rendu contre sa version
de la base 2cfbe7e8a3, sous la carte de prod, clé absente / « aus » / « AN » / vide). Aucune donnée à reprendre : le seul
état est le choix ouvert / replié de chaque bloc, gardé sur l'appareil (`v2:entlasten_1215:falten`, un oui / non par bloc).

**Pourquoi** (propriétaire, 15.12) : « Avec l'allumage de toutes les clés, le Wochenplan est devenu surchargé, même la Lage
est surchargée. Il n'y a plus d'accueil (le Guten Tag). Il y a des écrans très longs, il faut pouvoir scroller. Il y a des
écrans qu'on doit pouvoir déplier et replier. L'app est bonne mais surchargée. » Relevé : docs/releves/entlasten-1215/RELEVE.md.

**Ce que fait la clé** (affichage seul ; aucun calcul, aucune lecture neuve, aucune écriture au serveur ; rien retiré) :
- **un seul composant de pliage** (`src/components/EntlastenFalte.jsx`) : `<button aria-expanded aria-controls>` (clavier :
  Entrée / Espace), un bloc replié garde UNE ligne — son titre, ses propres mots avec leurs chiffres (base, semaine, unité
  tels que le bloc les écrit), « Mehr anzeigen » ; ouvert : « Weniger » en haut et en bas. Le contenu reste monté (hidden) ;
  un bloc d'une ligne n'est pas plié ; un bloc vide disparaît comme avant. Un geste qui va à une ancre (tuiles, « zumAnker »
  du Wochenplan) ouvre d'abord le bloc qui la contient (registre `faltenOeffnenFuer`). Blocs repliés qui se suivent :
  côte à côte quand la largeur le permet (colonnes de 27rem au moins ; une colonne au téléphone) ;
- **accueil** : la Lage reprend « Guten Morgen / Guten Tag / Guten Abend, <Vorname> » et la date (heure de Berlin), sur
  une ligne, là où `ui:entete_alle_1123` (32a1424481) avait retiré l'en-tête ; le Mitarbeiter voit « Guten Tag, <Vorname> ·
  date » sur la petite ligne de chaque onglet (il démarre sur Plan) ;
- **Lage** : restent ouverts l'accueil, le Leitstand (héros, Kette der Stunde en tête, quatre tuiles), « Heute zuerst »,
  « Heute im Einsatz / Jetzt erledigen », « Deine Aufgaben », « Mehr ». Repliés : « Leitstand im Detail » (Sonderfälle,
  Blockaden, profils, conditions), « Übung mit der Vorwoche », « Die langsamen Takte », « Mein Regelkreis », « Mein
  Zwilling », Ablauf-Kontrolle, « Die nächsten 4 Wochen », Ketten, Fristen, Ziele, « Wartet auf dich », Compliance-Radar ;
- **Wochenplan** : chaque panneau `DispoFalte` (Abdeckung, Ablauf, Prüfen, Qualität, Matrix, Reihenfolge, Unterkunft,
  Plan/Ist, Kosten…) et le Planungsassistent : une ligne au bureau comme au téléphone ; la grille, la barre d'outils et
  « Plan senden » (ouvert quand il est actif) restent. Kosten : le titre seul, aucun chiffre de paie relu. Les bandes
  « Digitaler Zwilling » (ZwillingModulBand) et les panneaux ZwillingBefund des modules : une ligne (« 17 Punkte warten ·
  197,5 Std. im Spiel » ; sous la paie, aucune heure).

Fichiers : `src/lib/hotfixEntlasten1215.js` (la clé, le salut, la ligne résumé, le choix gardé, le registre — pur),
`src/components/EntlastenFalte.jsx` (le pli, la grille, le salut ; feuille injectée une fois, jetons de l'app, crème et
or, clair et sombre, aucun px hors 1px). Lignes COMPLÉTÉES, aucune ajoutée : App.jsx 523, 4686 (22520 lignes ; couche ENTLASTEN, docs/tagesbericht/ENTLASTEN-APP-PATCH.md, déclarée dans _patchStand.js) ;
LeitstandPremium.jsx 27, 143, 232 (236) ; ZwillingModulBand.jsx 22, 26, 139 (195 ; la l.140 épinglée intacte) ; Leitstand.jsx 27, 343 ; Lage.jsx 415,
435, 436, 500, 501, 503, 504, 505, 507, 509, 511, 599 ; DispoFalten.jsx 18, 26, 40, 51 ; ZwillingBefund.jsx 17, 91, 108 ;
MaKopfTor.jsx 15, 135 ; premium/kachelHf1214.jsx 10, 37. Aucune ligne dans AssistentFrage.jsx, styles.js, la paie.
Bancs : `src/__tests__/entlasten-1215/entlasten-1215.test.jsx` (UTC et Europe/Berlin) ;
`entlasten-1215-browser.test.js` (Chromium, app réelle, carte de prod, 390 / 1440 / 2560 : accueil, blocs repliés avec
leur ligne, déplier / replier au clavier, défilement effectif, aucun débordement horizontal). Captures :
docs/captures/entlasten-1215/. Données inventées (« (erfunden) »). Aucune donnée de paie.

## Ergänzung K-FICHES (compte 3, 19.12.2026)
**Empfehlung: aus** — In der Ziel-Karte ausdrücklich « aus » gesetzt; Wiedereinschalten ist eine Entscheidung des Chefs.
- **Profil** : jedes Profil: Lage und Wochenplan falten Blöcke ein; der Mitarbeiter sieht die Begrüßung in seiner Zeile.
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.**
