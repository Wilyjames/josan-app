# KONZEPT-FRONTEND-REFONTE-2026-11-05

> **BROUILLON v0.9 (05.11.2026, 10 h 10) — assemblé sans harmonisation.** Les chapitres §6 à §14 ont été rédigés par huit agents sur les décisions d'avant 09 h 45 ; les trois derniers mots du propriétaire (en-tête pleine sur chaque module sans exception, navigation à alléger, Wochenplan plus premium) ne sont PAS encore intégrés. Lire d'abord `KONZEPT-FRONTEND-REFONTE-2026-11-05/UEBERGABE-K2.md`.


**Josan Cockpit — KONZEPT Die Schale und die Schirme neu gesetzt : la refonte profonde et complète du front, non régressive, dans le même sens.**

Version 1 du 05.11.2026 (assemblée le 05.11.2026). Branche `claude/konzept-frontend-refonte-2026-11`, écrite sur l'app actuelle `origin/audit/integration-20261104` (train 11, `3028c797`). Ce document est l'ordre de travail des fenêtres dès que Wilfrid a répondu aux questions du §14 ; ses défauts s'appliquent sinon.

## Sommaire
- 0 Le Wortlaut qui fait foi
- 1 Ce qui existe, mesuré
  - 1.1 La mesure
  - 1.2 La coque d'aujourd'hui (Disposition)
  - 1.3 Les écrans d'aujourd'hui
  - 1.4 L'app Mitarbeiter d'aujourd'hui
  - 1.5 Les ordres du propriétaire qui gouvernent le front
  - 1.6 Le diagnostic, en sept phrases
- 2 Le principe : une colonne vertébrale, des Bausteine, et le même papier partout
- 3 La coque (die Schale)
  - 3.1 La barre (die Leiste) : Ressort › Module, dépliés sur place
  - 3.2 La barre du haut (die Kopfleiste) : 56 px, et pas un de plus
  - 3.3 La Ressort-Leiste et la page du Ressort (die Ressort-Leiste, die Ressortseite)
  - 3.4 La barre du pouce (die Daumenleiste) et le téléphone
  - 3.5 Ce qui ne bouge pas dans la coque
- 4 La navigation (das Hin und Her)
  - 4.1 Une seule taxonomie
  - 4.2 Trois gestes pour tout
  - 4.3 La palette devient le lanceur
  - 4.4 Un seul chiffre par fait
  - 4.5 Le téléphone sait aussi revenir
- 5 Le Wochenplan comme instrument (der Wochenplan als Instrument)
  - 5.1 L'ordre vertical : la première case à moins de 300 px
  - 5.2 La Werkbank : les treize analyses dans une colonne de droite
  - 5.3 La grille : un vrai tableau à deux entrées
  - 5.4 La cellule Baustelle : onze commandes, toutes visibles, à leur poids
  - 5.5 Le Kasten : quatre zones, un seul vocabulaire d'état, les conflits nommés
  - 5.6 Les densités : Übersicht, la semaine sur un écran
  - 5.7 Les gestes : ouvrir, dupliquer, copier, envoyer, le Zwilling, le clavier
  - 5.8 Le téléphone : sept colonnes, étiquette collante, accrochage au jour
  - 5.9 Performance et impression
  - 5.10 Ce qui vaut aussi pour la Wochen-Übersicht et la Wochenbilanz
  - 5.11 L'app Mitarbeiter lit le même Kasten
  - 5.12 Ce que le Wochenplan garde mot pour mot
- 6 La Werkbank par écran et les Bausteine (die Werkbank und die Bausteine)
  - 6.1 L'ordre canonique d'un écran de module (die Reihenfolge)
  - 6.2 La Kopfzeile (die Kopfzeile)
  - 6.3 La Werkzeugleiste et la règle 457 (die Werkzeugleiste)
  - 6.4 Le Seitenflügel (der Seitenflügel)
  - 6.5 Les Hinweise et « un chiffre, un lieu » (die Hinweise)
  - 6.6 La bibliothèque des Bausteine (die Bausteine)
  - 6.7 Le Musterbuch (das Musterbuch)
  - 6.8 L'Arbeitsvorrat et les pièces du « concept repensé » (der Arbeitsvorrat)
  - 6.9 Récapitulatif : Baustein → lot → bancs touchés
- 7 L'app Mitarbeiter (die Mitarbeiter-App)
  - 7.1 Ce qui existe, mesuré
  - 7.2 Ce qui ne bouge pas
  - 7.3 Le Kopf MA (56 px) et le bouclier Notfall
  - 7.4 Heute, dans l'ordre fixé
  - 7.5 Plan
  - 7.6 La Schichtkarte : le Kasten à la verticale
  - 7.7 Anträge
  - 7.8 Profil en quatre groupes, avec adresses et sommaire collant
  - 7.9 Stunden, Material, Chat
  - 7.10 Hors ligne, visible
  - 7.11 Blatt pour les modales
  - 7.12 Bureau et tablette : « MA Breit » (lot tardif)
  - 7.13 Le boot
  - 7.14 Ce qui est rejeté, et pourquoi
  - 7.15 Bancs touchés et lots
- 8 La lumière de la maison (das Licht des Hauses) : scène, or, rouge, matière, écriture, mouvement, nuit
  - 8.1 Le diagnostic mesuré
  - 8.2 Une scène bleu nuit par écran (eine Nachtblau-Szene je Schirm)
  - 8.3 L'or à trois emplois (Gold in drei Ämtern)
  - 8.4 Le rouge se mérite (Rot muss verdient sein)
  - 8.5 La matière (das Material)
  - 8.6 La typographie (die Schrift)
  - 8.7 Les icônes (die Symbole)
  - 8.8 Le mouvement (die Bewegung)
  - 8.9 Les moments du jour (die Tageszeiten) et la fête discrète
  - 8.10 Les squelettes, les états vides, les messages (Skelett, Leer, Meldung)
  - 8.11 Le thème sombre dessiné (das gezeichnete Dunkel)
  - 8.12 L'impression (der Druck)
  - 8.13 Le banc de la lumière (die Licht-Bank)
  - 8.14 Lots et bancs touchés
- 9 Vite (schnell) : chargement, chunks, données, rendu
  - 9.1 Ce qui est mesuré
  - 9.2 Les budgets
  - 9.3 Le découpage : un chunk par Ressort, une coque qui rend sans App.jsx
  - 9.4 Le rendu : ne peindre que ce qui est à l'écran, ne re-rendre que ce qui change
  - 9.5 Les données : TanStack Query comme cache de Ressort, l'heure du cache à l'écran
  - 9.6 Le hors-ligne du Mitarbeiter, écran par écran
  - 9.7 Les bancs de performance et la porte de train
  - 9.8 Lots et risques
- 10 Rien de régressif : la stratégie, les bancs, les épingles (nichts geht verloren)
  - 10.1 Les invariants, écrits comme des règles vérifiables
  - 10.2 La stratégie strangler fig : la coque neuve enveloppe, elle ne remplace pas
  - 10.3 Le drapeau par appareil : `josan.schale`
  - 10.4 Le lot vitrine : la porte de validation du propriétaire
  - 10.5 Les bancs : qualité gardés, contrastes remesurés, épingles remplacées
  - 10.6 La sonde `_kaskade.js` et les mesures d'écran
  - 10.7 La règle du commit : un lot = ses bancs réécrits + son document
  - 10.8 Les risques nommés et leurs parades
- 11 La feuille neuve (das neue Stilwerk) : jetons, couches, fichiers par Ressort
  - 11.1 L'état mesuré (der gemessene Bestand)
  - 11.2 La cible : six couches nommées (sechs Ebenen)
  - 11.3 tokens.css : le seul fichier à hexadécimaux (die Marken)
  - 11.4 legacy.css généré au build (die erzeugte Altschicht)
  - 11.5 L'arborescence cible (der Baum)
  - 11.6 Les règles de rédaction (die Schreibregeln)
  - 11.7 Faire citer les jetons à la place de `C.x` dans la couche legacy (die Altschicht spricht in Marken)
  - 11.8 La sonde `_kaskade.js` étendue à `@layer` (der Kaskadenprüfer)
  - 11.9 Le gel et la vidange des 30 couches (Einfrieren und Leeren)
  - 11.10 La table des lots (die Lose)
- 12 Les lots (die Lose) : fichiers disjoints, vagues, portes
  - 12.1 Les règles (die Regeln)
  - 12.2 La table des lots (die Lose L0 … L30)
  - 12.3 Les vagues (die Wellen) et ce que le propriétaire voit
  - 12.4 La matrice fichiers × lots (die Dateien-Matrix)
  - 12.5 Les lots facultatifs et différés (die offenen Lose)
  - 12.6 Ce qu'un lot ne fait jamais (was ein Los nie tut)
- 13 Les autres fenêtres se synchronisent (die anderen Fenster)
  - 13.1 Ce que l'ordre impose
  - 13.2 La règle pour toute fenêtre, dès la publication
  - 13.3 Ce que deviennent les travaux en cours connus
  - 13.4 Les trains : où se fusionne quoi, et dans quel ordre les portes
  - 13.5 Le registre des décisions
  - 13.6 Ce que la coordinatrice vérifie à chaque train
- 14 Les questions au propriétaire (die Fragen an den Inhaber)
  - 14.1 Réponses par défaut (pour répondre « d'accord sauf Q… »)
- 15 Les maquettes (die Entwürfe)
  - bureau-lage
  - bureau-lage-dunkel
  - bureau-ressort
  - bureau-plan
  - bureau-plan-dunkel
  - bureau-ln
  - telefon-lage
  - telefon-plan
  - telefon-lage-dunkel
  - ma-heute
  - ma-plan
  - ma-heute-dunkel
- 16 Les annexes (die Anlagen)

# KONZEPT Die Schale und die Schirme neu gesetzt — la refonte profonde du front de Josan Cockpit

Version 1 du 05.11.2026. Proposition de conception, d'architecture et de réalisation. Ce document ne construit rien dans `src/` : il attend l'accord de Wilfrid et la réponse aux questions du §14, puis il devient l'ordre de travail des fenêtres (§13). Il est écrit sur la tête de l'app actuelle, `origin/audit/integration-20261104` (train 11, `3028c797`, 05.11.2026, 07 h 43).

## 0 Le Wortlaut qui fait foi

Mot pour mot, 05.11.2026, l'ordre donné à cette fenêtre :

« tu dois me proposer un concept de refonte profonde et complète du front end de l'application… ton concept ne doit pas être régressif… mais améliorer l'app… c'est moi qui ai fait ce qui est là actuellement, va dans le même sens… tu dois pousser la réflexion très très loin… propose-moi un concept détaillé… quand tu auras fini, les autres fenêtres devront se synchroniser à ton concept. »

Et, pendant le travail : « le travail des autres fenêtres, surtout sur le tutoriel, ne doit pas conditionner le tien… c'est toi qui as la priorité… quand tu vas finir, le travail sur le tutoriel va reprendre. »

Les ordres plus anciens tiennent entiers et bornent ce concept. Ils sont cités au §1.4, avec leur date, parce que c'est contre eux que chaque proposition d'ici est jugée. Trois d'entre eux gouvernent tout :

- **Les menus sont sacrés** (n°60, 04.08.2026) : aucune entrée retirée, renommée ni fusionnée ; depuis le 03.11, « rien que les Zentralen ont le droit d'être » dans la barre, « tout ce qui est sur la barre de navigation doit être soit inclus dans une Zentrale, soit être une Zentrale lui-même ».
- **Rien de régressif** : aucun écran, aucun geste, aucune information, aucun droit ne disparaît. Ce qu'une proposition déplace, elle dit où il va.
- **Le même sens** : bleu nuit, or, ivoire, Inter, les jetons de la maison (`docs/DESIGN-PREMIUM.md`), les Zentralen comme principe d'organisation, l'allemand seul, les bancs comme preuve. Le concept d'une autre identité (police neuve, gris froid) a été proposé ce matin par une autre fenêtre et refusé ; il n'est pas repris.

## 1 Ce qui existe, mesuré

### 1.1 La mesure

Captures de l'app actuelle le 05.11.2026 entre 08 h 00 et 08 h 25, harnais local (`?dev=dispo`, `?dev=ma&mid=fabian-nack`), Chromium : 69 écrans de la Disposition à 1440 × 900 (écran et pleine page), les mêmes à 390 × 844, 12 écrans en thème sombre aux deux largeurs, l'écran d'arrivée des 15 profils, les 7 onglets du Mitarbeiter à 390 et à 1440, clair et sombre. Soit 268 clichés, rangés en 47 planches. Dix lecteurs ont ensuite relu le code, chacun sur une dimension (coque, feuille, Wochenplan, Mitarbeiter, écrans, données et performance, dialogues, doctrine, bancs, typographie) ; leurs rapports sont joints (`docs/KONZEPT-FRONTEND-REFONTE-2026-11-05/rapports/`). Les chiffres ci-dessous viennent de là.

### 1.2 La coque d'aujourd'hui (Disposition)

| Pièce | Fait mesuré | Où |
| --- | --- | --- |
| La barre latérale | 280 px au bureau (`--side-w`), bleu nuit collant ; sous 1020 px un tiroir ouvert par ☰. Elle ne montre plus que les Zentralen (18 déclarées, 8 à 18 visibles selon le profil) ; les 68 entrées de `NAVG` restent dans le DOM, masquées par CSS (n°60). | `App.jsx:5236-6216`, `styles.js:205-295`, `zentralen.js`, `menueZentralen.js:12-13` |
| La bande du Ressort | Montée une fois en tête de `.content` : scène bleu nuit de ≈ 240 px au bureau (padding 32, gap 24, tuiles 64) et ≈ 150 px au téléphone, répétée à l'identique sur chaque écran du Ressort ; Fuhrpark y porte 11 tuiles sur trois rangées. Pour 7 écrans qui portent leur propre Kopf, elle se réduit à une rangée de pastilles. | `ZentraleBand.jsx`, `zentraleV2.js:29-53, 110-166`, `zentralen.js:242` |
| Le Kopf de module | Seconde scène bleu nuit (sourcil, titre, phrase, anneau chiffré, deux gestes) sur Leistungsnachweise, Material, Material-QR, Kraftstoff, Unterkunft, Fahrgemeinschaft, Projekte, Mitteilungen ; puis des tuiles « Bereiche », puis des onglets `.seg2`. | `modulPremium.js`, `zentraleV2.js` |
| Avant la première donnée | Leistungsnachweise au bureau : ≈ 700 px de coque et de scènes avant la première ligne utile ; Mitteilungen : ≈ 850 px (pastilles, « Team online », scène, deux tuiles, filtres, recherche) ; Wochenplan : ≈ 1 650 px (barre d'outils, chiffres de la semaine, « Frage an Josan », Planungsqualität, Entfernungs-Matrix, cinq bandes d'analyse, recherche, segments, en-têtes). | planches D05, D08, pleine page `df-plan` |
| La barre du haut | ☰, le titre (passe à la ligne, clause 270 ③), le sélecteur de semaine sur 9 vues, puis sept gardiens invisibles, l'amorce du tutoriel, la présence, la cloche, la loupe, le thème et la clé (doublons du pied du tiroir, `.m-dup`), Abmelden : 6 boutons ronds identiques de 38 px sans hiérarchie. Hauteur non fixe : avec le sélecteur de semaine, elle s'enroule. | `App.jsx:5494-5578`, `styles.js:1807-1829` |
| Le fil d'Ariane | « GROUPE › Écran › KW » lit les groupes de `NAVG` (STEUERUNG, PLANUNG…) alors que la barre et la bande parlent en Ressorts (Controlling, Disposition…) : deux taxonomies visibles en même temps. | `lib/navigation/faden.js:8-24` |
| La barre du pouce | N'existe qu'à ≤ 430 px, à deux entrées + « Mehr » : l'écran courant et la première entrée du menu (Lage, faute d'usage mesuré). Entre 431 et 1020 px : rien, seulement le tiroir. | `App.jsx:4232-4259`, `styles.js:9804`, `lib/menue.js` |
| Le titre au téléphone | Coupé en milieu de mot sur deux lignes : « Koordinati / on », « Entscheidu / ngen », « Mitteilunge / n ». | planches M01-M17 |
| La coque P3 | `src/modules/schale/` (Mobbar, SeitenGruppe, SchirmKopf, zaehler, gruppen) n'est importée par personne hors de ses 12 bancs : deux vérités pour la même pièce. | `src/modules/schale/*` |
| La feuille de la coque | `.mainbar` défini 7 fois, `.mainbar-t` 7 fois, `.side-nav button` 4 fois ; 22 `!important` sur `.side*` ; couleurs en dur à côté de couches qui parlent en jetons. | `styles.js:205-295, 1267-1290, 3398-3466, 4307, 6404-6430` |
| Trois jeux d'icônes | `I.*` (28 SVG, `App.jsx:830`), `LinienIcon` (56 noms), `DtIcon`, plus les emoji des Zentralen (`ic`), des profils (`DROLE_IC`) et de l'app Mitarbeiter (tuiles des Anträge). | `App.jsx:830`, `LinienIcon.jsx`, `roles.js:61` |
| Les compteurs | Le même fait est compté à plusieurs endroits avec des chiffres différents : cloche 67, bouton J 18 / 24 / 47, barre 21 / 9 / 3 / 4 / 12 / 1 / 25, bande « 7 OFFEN », tuiles « 3 ». | planches D01-D17 |

### 1.3 Les écrans d'aujourd'hui

- **Le Wochenplan** (`WochenboardGrid`, `PlanEdit`) est déjà « une Baustelle par ligne » (clause 374) : grille `.wm-linien`, trois densités (Übersicht, Normal, Detail), Früh / Spät / Nacht, la case incomplète en rouge foncé, LN · RE · LO au pied du Kasten, « 15 Schichten unvollständig ». La ligne d'une Baustelle porte 11 boutons toujours visibles (+ Schicht, Früh, Spät, Nacht, Rund um die Uhr, ↑, ↓, Soll, Zwilling, Zeile, Baustelle). La page mesure 5 892 px pour 12 Baustellen. Au téléphone (clause 348 : sept colonnes côte à côte), huit rangées de boutons précèdent le plan.
- **Les écrans de module** suivent un même patron : bande du Ressort → Kopf de module → tuiles Bereiche → `.plan-toolbar` et onglets → cartes `.sec` (tête à dégradé, icône dans un carré beige, titre en capitales espacées, sous-titre) → tableaux `.tbl`, listes `.drow`, cartes `.kf-item` → `.okrow`. Une à trois bannières beiges d'explication par écran, répétées sur chaque écran du Ressort (« Beträge je Person nur für Lohn… », « Zuständig hier… », « Jede Abteilung meldet… »). Plusieurs gestes pleins or par écran (« Postfach öffnen » × 4, « Öffnen und unterschreiben » × 3).
- **La Lage** (écran d'arrivée de tous les profils depuis le 30.10) est chaleureuse : « Guten Morgen, Wilfrid », la date et la KW, « Heute im Einsatz », « Jetzt erledigen », la bannière des notifications. C'est l'écran qui ressemble le plus à ce que le propriétaire demande.
- **Les hauteurs de page** (bureau / téléphone) : Stammdaten 21 746 / 40 938 px ; Josan-Assistent 15 877 / 23 654 ; System-Health 7 744 / 10 753 ; Datencenter 2 008 / 17 355 ; Material-QR 3 334 / 18 360 ; Dokumente 3 033 / 9 878 ; Rentabilität 3 796 / 8 559. Aucun débordement horizontal au téléphone (largeur mesurée 390 sur les 69 écrans) : la règle 457 est tenue pour la largeur, pas pour la hauteur.
- **Le thème sombre** existe et tient sur les écrans relus (Lage, Wochenplan, Koordination, Lohn-Monat, Mitteilungen, LN, Material, Kraftstoff, Stammdaten, Cockpit, Dokumente, Fahrzeugliste) ; mais la scène bleu nuit ne se distingue plus du fond, et les bannières beiges deviennent des blocs gris.

### 1.4 L'app Mitarbeiter d'aujourd'hui

Sept onglets (Heute, Plan, Stunden, Chat, Material, Anträge, Profil), une tête bleu nuit, le bouton J. **Heute** : prochaine Schicht (carte ivoire à filet or), « Jetzt zu tun », « Deine nächsten 7 Tage », bannière push, « Deine Lage », la carte du jour (Unterwegs), « Zur Unterschrift » (3), « Aushänge zu bestätigen » (2), « Frage an Josan », « Abweichung melden », « Leistungsnachweis fehlt », l'Antrag en attente : 3 447 px. **Plan** : « Deine Woche » (sept jours, points d'état), la carte rouge foncé « Morgen · Nächste Schicht » (ordre du 01.11 : « Heldenkarte wieder rot »), le Wecker en or, les jours et leurs cartes de Schicht (bestätigt / nicht bestätigt / neu zu bestätigen, Details), Notfall 112 ; cartes verticales (01.11 : « en vertical c'était mieux »). **Anträge** : neuf tuiles ivoire à emoji. **Profil** : 5 617 px, dont trois boutons Facebook, Instagram, TikTok aux couleurs de ces marques. Mesuré par la maison (audit K4 du 30.10, domaine 34) : chaque rôle charge ≈ 2 Mo gz de JavaScript avant le premier clic ; à 390 px le Mitarbeiter passe la barre des 5 s à froid (5,26 s) ; hors ligne après un démarrage à froid, il ne voit pas son plan (domaine 35).

### 1.5 Les ordres du propriétaire qui gouvernent le front

Mot pour mot, par date, avec ce qu'ils imposent ici. La liste complète est au rapport `wortlaut-doktrin`.

| Date | Mot pour mot | Ce qu'il impose à la refonte |
| --- | --- | --- |
| 17.07.2026 | « aussi professionnel et beau qu'un site très moderne » | le niveau de référence |
| 04.08 (n°60) | « restaure les menus d'avant… remets la version comme c'était » | aucune entrée retirée, renommée, fusionnée |
| 11.08 | « plus de clic en silence » | tout geste répond ; un refus dit pourquoi |
| 12.09 (205-208) | « on doit pouvoir agrandir et baisser la taille à volonté de la police… la langue se change aussi localement… seul le master peut changer ces détails pour toute l'app » ; « et le JOSAN à côté » (le mot-marque part, le logo reste) ; « ça doit être juste 3 lignes, pas 4 » (le pied du tiroir) | les réglages d'affichage restent par appareil ; le pied du tiroir garde ses trois lignes |
| 29.09 (228) | « mobile responsive, bien dessiné, raffiné, plus beau, plus premium, sur téléphone et sur ordinateur » | le langage de design (`DESIGN-PREMIUM.md`) reste la règle |
| 06.10 (374) | « un Baustelle par Zeile… Früh, Spät, Nacht… dupliquer complètement… rouge foncé… la version mobile doit être optimisée » | le Wochenplan en lignes reste la base |
| 07.10 (407, 417) | « un système très moderne et professionnel de navigation, très poussé » ; réponses 1A-8A : l'adresse dans le chemin, l'écran et la chose ouverte, la loupe qui s'étend, les favoris sur l'appareil puis en tête du menu, le fil toujours visible, le jeu court de raccourcis, « barre du bas inchangée, loupe en haut, geste retour » | tout reste ; ce concept prolonge, ne remplace pas |
| 07.10 (437, 442, 457) | « rien dans l'app ne doit être long à cause des données : taille fixe et scroll » | toute liste est bornée et défile dedans |
| 08.10 (443, 447, 453) | « tout doit être premium ultra beau et raffiné » ; « je trouve le menu mobile trop serré… même l'app Mitarbeiter sur mobile est trop touffue… même version desktop… ça doit être extrêmement et divinement beau » ; les vingt principes (intuitive, responsive parfaite, cohérence absolue, micro-interactions, très peu de couleurs, messages bien rédigés, rapide, prédictive, tolérante, guidée, personnalisable, contextuelle, rassurante, consistante, efficace, smart, professionnelle, évolutive, sécurisée sans être pénible) | la charte 453 est la grille de lecture de chaque écran |
| 16.10 | « la main qui travaille retient le rechargement » | aucune mise à jour sous les doigts |
| 01.11 (556) | « L'accueil doit être chaleureux… une page très belle, très très rafraîchissante, qui donne envie. Ça, c'est trop morose » ; « Josan ne doit jamais être en début de page. Jamais » ; « il doit pouvoir voir tout son plan d'un coup d'œil, ne pas trop scroller » ; « Heldenkarte wieder rot » ; « en vertical c'était mieux » | la Lage chaleureuse reste ; la bande Josan reste en bas ; la carte rouge de la prochaine Schicht et les cartes verticales du Mitarbeiter restent |
| 03.11 | « Le concept même de l'app doit être repensé pour la rendre addictive — toucher le subconscient. Tout doit être très beau… Agréable, qu'on ait envie d'y rester. Vraiment haut de gamme, dans chaque module, chaque écran » ; « crée une Kraftstoff-Zentrale, une Unterkunft-Zentrale… regrouper les modules séparés en une centrale » ; « il ne doit plus y avoir trop de menus à cliquer… tu n'as pas le droit de modifier un accès » ; « les finitions ne sont pas raffinées… les écritures débordent le cadre… je veux un changement spectaculaire » ; « Regarde comment tout est grossier et mal aligné… on doit facilement se repérer » ; « tout doit vraiment être en dark mode, raffiné et premium » ; « ça c'est affreux » (le pied du tiroir en emoji) ; « la carte est trop espacée pour rien, ça fait grossier » ; « j'aime le vert, jaune, or, rouge » ; « tout le profil du Mitarbeiter haut de gamme » | les Zentralen restent le principe ; moins à cliquer ; rien de grossier ; sombre complet |
| 04.11 | « tous les écrans doivent bien s'élargir et bien prendre la largeur » de leur bannière ; « on doit pouvoir scroller ici… tous les écrans de Wochenbilanz doivent être scrollables » ; « Css problem… corrige tous les problèmes de css version desktop et mobile » | pleine largeur ; défilement visible, jamais voilé |
| 05.11 | la couche « Modulköpfe éclatants » (rails d'or, soleils, halos) et la couche « Wochenplan premium » ont été débranchées : « non retenues par le propriétaire, refonte front-end dédiée en cours » | la refonte est CE document ; les deux couches sont de la matière, pas des décisions |

Ce qu'il aime, mot pour mot : le vert, le jaune, l'or, le rouge ; l'accueil chaleureux ; le plan d'un coup d'œil ; le bleu nuit et l'or ; la carte rouge de la prochaine Schicht. Ce qu'il rejette : le grossier, le mal aligné, le morose, le plat, l'affreux (emoji dans la coque), le trop serré, le trop touffu, le trop espacé pour rien, les écritures qui débordent, Josan en haut de page, trop de menus à cliquer, une autre identité.

### 1.6 Le diagnostic, en sept phrases

Un. La navigation a trois étages qui disent la même chose : la barre (le Ressort), la bande (le Ressort et ses modules), les tuiles et onglets (le module et ses Bereiche). Sur la plupart des écrans, le contenu commence sous la ligne de flottaison.

Deux. Deux scènes bleu nuit se suivent sur les modules les plus utilisés (Leistungsnachweise, Material, Kraftstoff, Mitteilungen) ; l'une répète l'autre ; en sombre, elles se fondent dans la page.

Trois. Les bannières d'explication sont lues une fois et vues mille fois ; les titres de section en capitales espacées avec icône encadrée font de chaque carte un bloc de même poids : rien ne hiérarchise.

Quatre. Le Wochenplan, cœur de la maison, demande 1 650 px de défilement avant sa première Schicht au bureau et huit rangées de boutons au téléphone ; chaque ligne porte onze boutons.

Cinq. Les compteurs se contredisent d'un endroit à l'autre, la barre du haut aligne six boutons ronds identiques, le téléphone coupe les titres en milieu de mot, la barre du pouce porte deux entrées sans logique d'usage.

Six. L'app Mitarbeiter est bien pensée dans le fond (Heute, Deine Woche, les réponses, le Notfall) mais empile sur Heute douze blocs, dessine ses gestes en emoji et en couleurs de marques tierces, et charge 2 Mo avant le premier clic.

Sept. La feuille est un gabarit de 1,4 Mo plus trente couches qui se recouvrent (sept définitions de `.mainbar`, 1 752 couleurs en dur, 100 `!important`, 180 dégradés, plafonds tenus à la main) : chaque retouche en ajoute une ; aucune refonte n'est possible par retouche.

## 2 Le principe : une colonne vertébrale, des Bausteine, et le même papier partout

La refonte garde l'identité et change la structure. Elle tient en six décisions.

1. **Une seule colonne vertébrale de navigation.** La barre nomme les Ressorts et rien d'autre (03.11) ; sous la barre du haut, une Ressort-Leiste bleu nuit de 56 px nomme les modules du Ressort et remplace la scène de 240 px sur les écrans de module (§3.3) ; la scène pleine ne vit plus qu'à UN endroit, la page du Ressort. Le fil d'Ariane parle la même langue que la barre. Le contenu commence sous une barre du haut de 56 px et une Leiste de 56 px.
2. **Une Werkbank par écran.** Tout écran se lit dans le même ordre : une ligne de tête (titre, phrase, le geste principal, les autres gestes derrière « ··· »), une ligne d'outils collante (segments, filtres, période), le contenu, et la bande Josan en bas (556). Les Bereiche deviennent la ligne d'outils ; les bannières d'explication deviennent un ⓘ.
3. **Une bibliothèque de Bausteine** (§6) : vingt pièces nommées en allemand, chacune avec ses états, ses deux thèmes, ses deux tailles d'écran et ses ancres. Les sept copies de `Kpi`, les quinze états vides, les trois jeux d'icônes, les huit familles de boutons se ramènent à une pièce chacune. Rien n'est retiré : chaque pièce d'aujourd'hui trouve sa Baustein.
4. **La lumière de la maison, maîtrisée** (§8) : le bleu nuit pour la coque et la scène du Ressort, l'or pour le geste principal, les filets et la marque, l'ivoire comme papier, Inter aux trois graisses de la maison (600 pour le texte fort, 800 pour les titres et les chiffres héros, 900 réservé au chiffre de la Lage ; 400 pour le corps), les capitales réservées aux sourcils, le rouge, l'ambre et le vert réservés aux états. Le thème sombre est dessiné, pas inversé.
5. **Le Wochenplan comme instrument** (§5) : la grille prend l'écran, les analyses prennent le côté, la ligne de Baustelle ne montre que ce qu'elle fait tous les jours, le Kasten a une anatomie unique, le clavier et le glisser-déposer entrent, le téléphone garde ses sept colonnes.
6. **Vite et sans rupture** (§9, §10) : la coque neuve enveloppe les écrans d'aujourd'hui (strangler fig, `PLAN-V2 §4.1`), les feuilles neuves s'ajoutent en bout de chaîne et se chargent par Ressort, les bancs de qualité restent verts, les épingles du dessin d'hier sont remplacées par le banc du dessin d'aujourd'hui. Chaque lot est livrable seul, derrière un drapeau par appareil, et rejoint le train.

Ce que la refonte ne fait PAS : elle ne change aucun droit, aucune donnée, aucun serveur, aucun mot du menu, aucune langue ; elle n'ajoute ni police ni couleur de marque ; elle ne retire aucun écran, geste ou information ; elle ne pose rien de religieux à l'écran sans le mot de Wilfrid (clause 446).


## 3 La coque (die Schale)

La coque est ce qui entoure chaque écran : la barre, la barre du haut, la page du Ressort, la barre du pouce, le tiroir. Elle est réécrite comme une pièce neuve (`src/schale/`, §10) qui enveloppe les écrans d'aujourd'hui sans les toucher.

### 3.1 La barre (die Leiste) : Ressort › Module, dépliés sur place

La barre reste bleu nuit, collante, 280 px au bureau (clauses 441, 443, 459 : sa largeur suit la police). Elle porte, de haut en bas :

1. **Le logo** seul (12.09 : « et le JOSAN à côté » — le mot-marque est parti, il ne revient pas), 44 px, avec le nom de la maison en `alt`.
2. **La loupe** sous forme d'un champ discret « Suchen… ⌘K » : la palette (N3) devient visible sans chercher la loupe ; elle ouvre la même `GlobalSearch`. Au téléphone, ce champ vit dans la tête du tiroir.
3. **Les favoris** (N4), sept au plus, sous un sourcil « FAVORITEN » visible (le sourcil est aujourd'hui masqué par la règle générale de `menueZentralen.js:56` : défaut à corriger).
4. **Les Ressorts**, un par ligne, avec leur icône au trait (`LinienIcon`), leur nom et leur compteur (§4.4) ; le Ressort ouvert porte le repère d'or (filet gauche + encre claire : deux signes, règle 2.11 du menu). La barre ne montre **que les Ressorts**, comme depuis le 03.11 (« rien que les Zentralen ont le droit d'y être ») : leurs modules se lisent dans la Ressort-Leiste (§3.3), un clic plus bas. Les 68 boutons de `NAVG` restent dans le DOM avec leurs `data-view` et `data-anker` ; seule la LECTURE change, comme le fait déjà `menueZentralen.js`. Déplier les modules sous le Ressort, dans la barre et dans le tiroir, est possible sans rien retirer et sans clic de plus ; c'est la lecture souple du mot du 03.11, et la question est posée au §14 (Q2) : le défaut est la lecture stricte.
5. **Le Tutorial** reste une entrée de la barre, au même endroit qu'aujourd'hui, sous la même forme que ses voisines (clause 372 : « le point se fond dans le menu »).
6. **Le pied**, trois lignes exactement (ordre du 12.09, « pas 4 ») : thème · taille · clé ; la police ; Profil wechseln | Abmelden. Il ne change pas de contenu ; il prend le même rail d'icônes que le reste (plus un seul emoji : « ça c'est affreux »).

**Le rail étroit (die schmale Leiste).** Au bureau, un bouton au bas de la barre la replie à 72 px : seules les icônes des Ressorts restent, le nom apparaît en infobulle, le Ressort ouvert déplie ses modules dans un volet volant au survol ou au focus. L'état est mémorisé par appareil. C'est le geste de celui qui planifie huit heures sur le Wochenplan et veut ses 208 px de plus (le Wochenplan en demande : clause 04.11, « tous les écrans doivent bien s'élargir »). Rien n'est retiré : tout ce que la barre large montre, le rail le montre au survol.

**Le tiroir (die Schublade)** sous 1020 px garde son voile, sa fermeture par Échap, par le voile et par le choix ; sa largeur `--side-w-max` ; son piège de focus. Sa tête porte le champ de recherche et la croix.

### 3.2 La barre du haut (die Kopfleiste) : 56 px, et pas un de plus

Une hauteur fixe, 56 px au bureau comme au téléphone (64 px avec la zone sûre), qui ne s'enroule jamais. De gauche à droite :

1. **☰** sous 1020 px (44 px, `menue-oeffnen`).
2. **Le fil** (N2), qui devient le titre : « Disposition › Wochenplan › KW 45 › Rheinbrücke ». Il parle en Ressorts, pas en groupes de `NAVG` (le groupe reste lisible dans le `title` de la première miette, parce que n°60 ne retire aucun mot). Le dernier morceau est le titre de l'écran, en `--t-titel`, graisse 600 ; il porte l'étoile des favoris et « Link kopieren » derrière un geste unique « ··· » (aujourd'hui en clair à droite du fil : ils y restent au bureau ≥ 1280 px, ils passent dans « ··· » en dessous). Au téléphone, le fil se réduit au parent : « ‹ Disposition » puis le titre sur UNE ligne qui ne se coupe jamais en milieu de mot : il se réduit au cran `--fs-md`, puis s'ellipse avec son `title` (règle 2.4 bis : « on s'ellipse avec un title, ou on passe à la ligne sans »). La clause 270 ③ (pas d'ellipse) visait la coupure muette ; la coupure en milieu de mot d'aujourd'hui est pire que l'ellipse avec son `title`, et la question est posée au §14.
3. **La période** (die Zeitwahl) : le sélecteur de semaine des neuf vues (`WOCHEN_SICHTEN`), et le sélecteur de mois des vues de mois, dans UN segment compact de 36 px : « ‹ KW 45 · 02.11–08.11 › » ; un clic sur la KW ouvre un calendrier des semaines (la liste d'aujourd'hui, plus les 53 semaines d'un coup). Il vit DANS la barre, jamais sur une seconde ligne.
4. À droite, quatre pièces, pas sept : **la présence** (die Anwesenheit : les avatars empilés des collègues connectés, avec le point vert ; clic = le panneau Dispo-Team d'aujourd'hui), **la cloche** (die Glocke, inchangée, avec son centre), **l'aide** (die Hilfe : l'amorce du tutoriel intégré de CET écran, avec son compte de chapitres, exactement comme `tutorialSeite.js` ① la dessine), et **le compte** (das Konto : l'avatar de la personne, qui ouvre un menu : nom et profil, Profil wechseln, Hell / Dunkel, Schrift, Passwort ändern, Mein Konto, Abmelden). Le thème, la clé et Abmelden ne sont plus des boutons nus dans la barre (`m-dup`) : ils sont dans le menu du compte ET au pied du tiroir, où le 12.09 les a mis. La loupe de la barre reste (8A : « loupe en haut ») sous 1020 px, où le champ de la barre latérale n'est pas visible.
5. **Les sept gardiens invisibles** (`MaterialWaechter`, `FuhrparkWaechter`, `KraftstoffWaechter`, `AbwesenheitWaechter`, `UnterkunftWaechter`, `KoordinationWaechter`, `NotifyAbweisung`) sortent de la barre dans un `<Waechter/>` monté à côté : ils ne changent pas, ils cessent d'habiter un `<header>`.

### 3.3 La Ressort-Leiste et la page du Ressort (die Ressort-Leiste, die Ressortseite)

Le propriétaire a voulu les Zentralen (03.11) et, le même jour, la bande bleu nuit et or « en tête de chacun de ses écrans, la même bande montre TOUS ses modules en cartes ». Elle coûte 240 px au bureau et 150 au téléphone sur chaque écran du Ressort (Fuhrpark : 383 px, trois rangées de tuiles), et c'est la raison première pour laquelle le contenu commence sous la ligne de flottaison. Elle ne disparaît pas : elle change de forme.

**La Ressort-Leiste.** Sur chaque écran de module, sous la Kopfleiste, une bande **bleu nuit** de 56 px au bureau et 48 px au téléphone : à gauche « ‹ Disposition » (icône au trait et nom ; clic = la page du Ressort), puis TOUS les modules du Ressort en pastilles de texte (icône 16 px + le mot exact du menu, n°60), l'active en or (`--nacht-gold` sur navy, texte navy), les autres en ivoire sur navy ; au téléphone la rangée défile avec un fondu de bord et une accroche, l'active ramenée en vue. La phrase de chaque module est dans son `title`. C'est le composant `ZentraleBand` d'aujourd'hui dans son mode compact (`data-kompakt`, qui sert déjà sept écrans), généralisé à tous et redessiné sur navy : les pastilles blanches à icône grise du mode compact actuel sont, à l'œil, la forme la moins raffinée de l'app. Mêmes ancres `zentrale.<id>` et `zentrale.<id>.<view>`, mêmes droits (`zentraleSicht`), même `go(view)`. La bande garde ainsi ce qu'elle promettait : « un clic passe de l'un à l'autre ». Un réglage de Mein Konto, « Ressortband : Leiste (Standard) · volle Szene », rend la scène de 240 px à qui la préfère : rien n'est retiré, la question est posée au §14 (Q1).

**La page du Ressort.** La scène pleine (icône 56 px, titre 26, phrase, tuiles des modules avec compteurs et phrase) vit sur UNE page par Ressort, ouverte par le nom du Ressort dans la barre et par « ‹ Disposition » dans la Ressort-Leiste ; sous les tuiles, ce que le Ressort a à dire aujourd'hui : ses faits ouverts de la file unique (§4.4), ses chiffres (les KPI que son premier écran porte déjà), ses trois dernières choses. C'est une Lage par Ressort, et la Lage de la maison en est le modèle ; une adresse par Ressort (`/ressort/disposition`), indexée par la loupe et les favoris. Ouvrir un Ressort depuis la barre ouvre sa page ; qui préfère tomber sur le premier module le règle dans Mein Konto (« Ressort öffnet : Seite · erstes Modul »).

**Un seul bleu nuit par écran.** Sur les écrans qui portent un Kopf de module (Leistungsnachweise, Material, Material-QR, Kraftstoff, Unterkunft, Fahrgemeinschaft, Projekte, Mitteilungen), la Ressort-Leiste et le Kopf se **soudent** en un seul bloc navy : la Leiste de 56 px au-dessus, le Kopf réduit à 72 px dessous (anneau de 44 px en or de nuit, la phrase, deux gestes), au lieu de deux scènes séparées de 240 + 200 px. Pour les Ressorts à un seul module (`einzeln` : Kraftstoff, Unterkunft, Fahrgemeinschaft, Leistungsnachweise, Projekte, Mein Konto), la page du Ressort EST l'écran du module et le Kopf garde sa scène. La Lage ne porte jamais de scène en tête : la salutation reste première (01.11, « l'accueil doit être chaleureux »), et les pastilles Lage · Josan-Assistent · Entscheidungen sont la Ressort-Leiste du Ressort Assistenz, posée sous elle.

### 3.4 La barre du pouce (die Daumenleiste) et le téléphone

Au téléphone (≤ 820 px, et plus seulement ≤ 430), une barre de **quatre** cases plus « Mehr », 56 px + zone sûre, chaque case 44 px, icône au trait et mot sur une ligne (10,5 px, jamais coupé : « Leistungsnachweise » s'y écrit « LN » par son nom court déclaré, le nom entier en `title`). Les quatre : **la Lage** (le point de départ de tous : 30.10), **l'écran de départ du métier** (`startAnsicht` : le Wochenplan pour l'Einsatzleitung, Kraftstoff pour le Kraftstoff…), **Mitteilungen** (la communication est le second geste du téléphone), et **l'écran courant** s'il n'est pas l'un des trois (sinon le Ressort le plus utilisé, `nutzungJeAnsicht`). « Mehr » ouvre le tiroir. Le bouton J ne vit pas dans la barre (le J flottant d'aujourd'hui reste, à droite au-dessus de la barre, avec son compteur ; la bande Josan reste en bas de page : 556). La règle est déclarée, pas devinée, et vit dans `schale/mobbar.js`, qui existe déjà et n'est branché nulle part.

Le propriétaire a tranché le 07.10 « barre du bas inchangée » et avait dit le 08.10 qu'elle était « moche et surchargée ». Les deux tiennent : la barre ne change pas de nature (des écrans plus « Mehr »), elle change de dessin et passe de deux cases à quatre parce qu'à deux cases elle n'aide personne. La question est posée au §14.

### 3.5 Ce qui ne bouge pas dans la coque

`go()` reste la seule porte vers un écran, avec son refus motivé au Verlauf (11.08). Les adresses (`/plan/kw45-2026/kasten-3`), les favoris et les récents sur l'appareil (`josan:navigation`), le repli par appareil (`josan:anzeige`), les raccourcis (Ctrl+K, Alt+←/→, « / », « G » puis lettre, « ? »), la feuille des raccourcis, la loupe qui ouvre la chose trouvée, les ancres `schale-*`, `menue-*`, `nav.*`, `mobbar-*`, `zentrale.*`, le piège de focus du tiroir, l'Échap : tout est repris tel quel, et les bancs qui les mesurent restent verts (§10).

## 4 La navigation (das Hin und Her)

### 4.1 Une seule taxonomie

Partout où l'app nomme un endroit, elle le nomme pareil : **Ressort › Module › Bereich › Sache**. La barre, le fil, la palette, les favoris, les récents, la page du Ressort, les notifications (« Öffnen » mène au Bereich, pas au module) et le tutoriel (« Du bist in Disposition › Wochenplan ») parlent cette langue. Les groupes de `NAVG` (STEUERUNG, PLANUNG…) ne disparaissent pas : ils restent la table du menu, dans le code, cités dans le `title` du fil ; ils cessent d'être une seconde carte visible.

### 4.2 Trois gestes pour tout

- **Aller** : la barre (un clic : le Ressort et sa page), la Ressort-Leiste (un clic de plus : le module), la palette ⌘K (écrans, modules, Ressorts, personnes, Baustellen, Akten, dossiers, commandes), les favoris, les liens des notifications et de la file, « G » puis lettre.
- **Revenir** : Retour du navigateur et geste Android (N1), Alt+←, « ‹ parent » au téléphone, Échap qui ferme ce qui est ouvert (tiroir, panneau, dialogue, palette, dans cet ordre).
- **Savoir où l'on est** : le fil dans la barre du haut, le Ressort marqué dans la barre et le module en or dans la Ressort-Leiste, l'onglet actif à l'encre avec son trait d'or, le titre du document ouvert (`document.title` suit : « Wochenplan · KW 45 — Josan Cockpit »).

### 4.3 La palette devient le lanceur

`GlobalSearch` connaît déjà les écrans, les favoris, les récents, les décisions, les personnes, les Baustellen, les A-Nummern, les factures, les Anträge, le matériel, les Akten, les documents, et passe la phrase à Josan quand rien ne répond. Elle apprend trois choses : les **Ressorts** (taper « lohn » propose « Lohn & Gehalt » et ses quatre modules), les **commandes** (« dunkel », « Schrift größer », « nächste Woche », « Plan senden », « Woche kopieren » — chaque commande n'est qu'un geste déjà présent à l'écran, appelé par son nom, et refusé par `go()` ou par le droit comme à l'écran), et les **Bereiche** (« Lohn › Konditionen »). Son en-tête collant et sa ligne choisie au clavier restent ce que P3 a corrigé.

### 4.4 Un seul chiffre par fait

La file unique (`lib/entscheidungen.js`, quinze règles) est déjà la source des compteurs du menu, de la Lage et du Kompass. La refonte en fait la source de TOUS les chiffres de la coque : le compteur d'un Ressort = ses faits ouverts ; d'un module = les siens ; la cloche = ses notifications non lues (ce n'est pas un fait : elle garde son chiffre à elle) ; le bouton J = ce que Josan a à dire (idem). Ce qui disparaît, c'est la contradiction : un même fait n'est plus compté dans « Mehr » et dans une case, ni dans la tuile et dans la bande. « Nicht gemessen » reste « — » et son motif dans le `title` (n°450). Un banc le tient : pour chaque profil de la démo, la somme des compteurs de la barre égale le nombre de faits ouverts de la file.

### 4.5 Le téléphone sait aussi revenir

Le geste retour d'Android et l'Alt+← ferment d'abord ce qui est ouvert (dialogue, panneau, tiroir), puis remontent l'adresse. Un lien profond (`?notif=`, `?mat=`, `?fz=`, `/ma/plan`) continue d'ouvrir la chose ; une adresse refusée dit pourquoi et qui peut (« Nicht mehr freigegeben für dein Profil » + le relais). Rien de neuf : c'est N1, écrit ici pour que la coque neuve le reprenne au complet.


## 5 Le Wochenplan comme instrument (der Wochenplan als Instrument)

Le Wochenplan est le cœur de la maison et l'écran où le planificateur voit le moins son plan. Mesuré ce matin sur `df-plan.png` (1440 × 5 892 px) : la première case est à **2 120 px** du haut, derrière la bande du Ressort (304 px), deux rangées de boutons, la ligne d'argent, « Frage an Josan » (Josan en début de page, contre 556), la Planungsqualität, l'Entfernungs-Matrix, le Planungsassistent (≈ 540 px), Optimierbar, Unterkunft-Fälle, Plan/Ist, Zwilling, Plan senden et la recherche. Au téléphone (`m-plan.png`, 390 × 844), aucune case n'est visible avant le pli. Chaque ligne de Baustelle porte onze boutons (12 lignes = 132 boutons identiques) ; la case a une hauteur fixe (150 / 122 / 64 px) qui coupe l'équipe en silence ; l'étiquette de la Baustelle n'est pas une colonne et ne colle pas ; le Kasten ouvert borne la grille à 300 px et pose l'éditeur dessous, si bien que l'on perd la ligne que l'on édite. La couche `wochenplanPremium.js` (hauteur naturelle, sous-grille des Spuren, rôle à chasse fixe, liseré d'état) a été écrite le 05.11 et débranchée le même jour : « refonte front-end en cours ». Elle n'a pas été refusée pour elle-même ; ce chapitre la reprend, la finit et la pose dans un ensemble.

Ce que ce chapitre ne touche pas : les données, les gardes (`tuerFuerName`, `arbzgHinweise`, `ruheVerstoesse`, `expiredCerts`), les droits (`onSpuren`, `nurLesen`), la règle 374 (une Baustelle par ligne, Früh / Spät / Nacht alignés, l'incomplet en rouge foncé), la clause 348 (au téléphone sept colonnes côte à côte), la clause 400 (Früh / Spät / Nacht toujours visibles sur la ligne), la clause 375.2 (jamais une heure préremplie), 556 (Josan jamais en haut), et le mot de la clause des menus (rien de retiré, rien de renommé : chaque bouton d'aujourd'hui est nommé ci-dessous avec sa nouvelle place).

### 5.1 L'ordre vertical : la première case à moins de 300 px

Au bureau (1440 × 900), de haut en bas, hauteurs fixes :

| Rangée | Hauteur | Contenu |
| --- | --- | --- |
| Kopfleiste (§3.2) | 56 | ☰ · « Disposition › Wochenplan » · ‹ KW 45 · 02.11–08.11 › · présence, cloche, aide, compte |
| Ressort-Leiste (§3.3) | 48 | « ‹ Disposition » et les sept modules en pastilles de texte, Wochenplan en or |
| Kopfzeile (§6.1) | 56 | sourcil « DISPOSITION · KW 45 », titre « Wochenplan », la phrase des faits (« 12 Baustellen · 25 Schichten · 205:30 h geplant · 11/25 bestätigt · 15 Schichten unvollständig »), à droite le geste or « + Baustelle » et « Plan senden 5 » |
| Werkzeugleiste (collante) | 44 | toutes les commandes de semaine EN CLAIR : Woche kopieren → +7 Tage · Drucken · Plan als PDF · Excel (Baukasten) · « ✓ 1/5 bestätigt · 92:00 h » · Datum wählen · + Woche · la recherche « / » · Übersicht \| Normal \| Detail · Tag \| Woche |
| Instrumentenzeile | 36 | les chiffres des analyses en pastilles : Qualität 46 · Assistent 3 · Optimierbar 0/10 · Unterkunft 4 · Plan/Ist 2/26 · Zwilling aus · Senden 5/5 · Matrix 0/143 · Kosten · Reihenfolge · SAAT ; un clic ouvre le panneau de la Werkbank (§5.2). Josan n'y figure pas (556) |
| En-tête de grille (collant) | 40 | Baustelle · Mo 02 … So 08 avec la Belegungsleiste (§5.3) · « ⛔ 15 unvollständig ↓ Nächste » |
| **Première case** | | **≈ 280 px** (contre 2 120) |

Au téléphone (390 × 844) : Kopfleiste 56 + Ressort-Leiste 44 + Kopfzeile 48 + Werkzeugleiste défilante 44 (« + Baustelle » en premier, puis les autres en pastilles, les rares derrière « ··· » qui ouvre une feuille : Drucken, PDF, Excel, Woche kopieren, Datum, + Woche) + Tag-Leiste collante 44 (sept pastilles « Mo 02 » avec chiffre et point bordeaux) : la première Baustelle est à **≈ 240 px** et une case entière est visible au-dessus du pli. Les analyses (Falten) restent, repliées, **après** la grille : c'est le dernier mot écrit du propriétaire (Wortlaut 474, 08.10 : « au téléphone en portrait les panneaux passent après la grille, repliés », posé dans `DispoFalten.jsx` et dans `dispoReihenfolge.js` l.40-46 avec les décisions 443 / 444 / 456 : 48 px de bande, cible du pouce). Les clauses 338 / 343 / 344 (plus anciennes) les voulaient au-dessus ; 474 les a tranchées après. L'Instrumentenzeile défilante, elle, reste au-dessus de la grille et chaque pastille saute à sa Falte (ancre `wochenplan.<falte>`) : le planificateur lit l'état du plan en une ligne et ouvre ce qu'il veut d'un appui.

Mesure de porte (§10) : le banc `wochenplan-schirm-bank.mjs` reçoit une mesure du `y` de la première `.wm-card` à 1440 × 900 et à 390 × 844, clair et sombre ; seuils 320 / 300 px.

### 5.2 La Werkbank : les treize analyses dans une colonne de droite

Treize bandes d'analyse (`DispoFalte`) sont aujourd'hui rendues au-dessus du plan au bureau : josan, kosten, frage, qualitaet, matrix, saat, reihenfolge, fahrten, optimierbar, unterkunft, planist, zwilling, plus la ligne Plan senden (`App.jsx:11170-11859`). Elles gardent leur contenu, leur ordre (`DISPO_FALTEN`, `dispoReihenfolge.js`, seule source) et leurs ancres ; elles changent de lieu : une **Werkbank** à droite de la grille.

- **Forme.** Une colonne de 320 px (≥ 1600 px) ou 300 px (1280–1599), ancrée à droite, hauteur de la zone de travail, qui liste les treize analyses en lignes de 44 px : icône au trait, nom en clair, chiffre en pastille (« menus ultra détaillés, pas contractés en un petit menu » : jamais une icône muette). Une ligne ouverte déplie son panneau sous elle, une seule à la fois ; le corps du panneau a une hauteur fixe (viewport − têtes) et défile dedans (437 / 457) ; une épingle garde un panneau ouvert pendant que l'on planifie (le Planungsassistent, typiquement). Josan (« Frage an Josan ») est la **dernière** ligne de la Werkbank ; la bande « Josan denkt mit » reste au bas de la page (556) : Josan est à portée, jamais en haut.
- **Largeur.** Sous 1600 px, quand la Werkbank est ouverte et épinglée, la barre latérale passe d'elle-même au rail étroit de 72 px (§3.1) : à 1440 px il reste 1440 − 72 − 300 − 232 = 836 px pour sept jours, soit 119 px par colonne, ce que `wochenplanPremium.js` ② sait rendre (rôle au-dessus du nom). Sous 1280 px la Werkbank est un volet superposé avec voile à 24 %, Échap la ferme. Au téléphone il n'y a pas de Werkbank : les Falten repliées après la grille (474) sont la Werkbank.
- **Lien dans les deux sens.** Toute ligne d'un panneau qui désigne une Schicht (un conflit de la Planungsqualität, un cas d'Unterkunft, un Plan/Ist non mesuré, une Schicht non envoyée) porte « → Mo · Karlsruhe Hbf » : clic = la case se surligne en or 1 200 ms et défile dans la vue. Inversement, chaque glyphe de conflit sur une case (§5.5) ouvre le panneau Qualität filtré sur cette Schicht. La Planungsqualität cesse d'annoncer 46 problèmes sans dire où.
- **Mise en œuvre.** `DispoFalten.jsx` (60 lignes, hors `App.jsx`) rend déjà ses enfants tels quels au bureau et en `<details>` au téléphone : un mode `werkbank` y rend chaque `DispoFalte` dans un portail vers la colonne. C'est un drapeau distinct, parce que le banc `wortlaut-474-portrait` exige « au bureau aucun nœud de plus » pour le comportement par défaut (l.16 / 47) : le banc est révisé en connaissance de cause (§10), pas contourné.

Pourquoi pas les bandes repliées en pastilles au-dessus du plan (l'autre dessin possible, qui tiendrait la lettre de 338 / 343 / 344 au bureau) ? Parce qu'au bureau l'écran est large et le plan est haut : une colonne de droite laisse le plan entier visible pendant qu'on lit l'analyse, là où un dépliage au-dessus le repousse à chaque consultation. La question est posée au §14 (Q7) avec les deux rendus.

### 5.3 La grille : un vrai tableau à deux entrées

Aujourd'hui `.wm-linie` est un bloc et `.wm-band` une rangée au-dessus des sept cases (`styles.js:15024-15041`) : des cases de 150 px isolées au milieu de 1 160 px de vide, douze fois. La grille devient une grille CSS unique :

- **Colonne Baustelle collante** à gauche : 232 px au bureau, 92 px au téléphone, `position: sticky; left: 0`, fond `--flaeche`, ombre de 1 px à droite dès que l'on défile horizontalement (Detail à 270 px par colonne défile toujours). Le nom de la Baustelle ne disparaît plus : moins d'affectations sur la mauvaise ligne.
- **Sept colonnes de jour** `minmax(112px, 1fr)` ; l'en-tête des jours colle en haut (déjà `.wm-kopfzeile`) ; la colonne « heute » reçoit un voile d'or à 6 % et un filet or de 2 px en tête (`wochenplanPremium` ⑥) ; le week-end un fond `--grund`.
- **Une ligne par Baustelle** (`grid-row`) et **une rangée de sous-grille par Spur** : toutes les cases Früh d'une ligne ont la même hauteur, toutes les Nacht aussi ; la Nacht du mardi est exactement à la hauteur de la Nacht du lundi (374 : « c'est très très important de garder cet alignement »). La hauteur est **naturelle mais plafonnée** : `--wm-karte-max` par densité, au-delà « + 4 weitere » cliquable qui déplie la case (plus jamais une coupe silencieuse, `overflow: hidden` l.15044). C'est la réponse au Wortlaut 399 / 406 du 07.10 (« toutes les miniatures ont la MÊME hauteur ») : la même hauteur par Spur et par ligne, sans couper personne. Repli `align-items: stretch` pour les navigateurs sans sous-grille (déjà dans `wochenplanPremium` ①).
- **Belegungsleiste.** Sous « Mo 02 » dans l'en-tête, une barre de 4 px et trois chiffres de 10 px : Schichten · Personen · incomplets (« 5 · 18 · 2 ») ; la barre est proportionnelle aux personnes du jour (or), segment bordeaux pour les incomplets, ambre pour les non confirmés. Clic sur le jour = filtre par estompage (`wm-gedimmt` existant, l'alignement survit), second clic = tout. Au téléphone la Tag-Leiste porte les mêmes chiffres (elle porte déjà chiffre et point).
- **Cases vides.** Entre deux jours actifs d'une même ligne : hachure à 45° `--linie-weich` et « kein Einsatz » en 11 px. Dans la case vide qui suit le dernier jour actif : un seul bouton « ⧉ Übernehmen » (44 px) qui reprend l'équipe de la veille par la même garde que ⧉, sans heure (la case naît sans heure, donc incomplète : 375.2), avec le toast « Rückgängig » 10 s. Pas d'équipe en filigrane : une capture ou une impression la lirait comme planifiée (« jamais un zéro inventé »).
- **Lecture seule.** Pour les profils sans droit d'écriture (`onSpuren` absent, `nurLesen`), la cellule Baustelle rend ses chips d'état et de Soll sans ses commandes, et le Kasten sans ses gestes : même grille, même alignement, rien de vide.

### 5.4 La cellule Baustelle : onze commandes, toutes visibles, à leur poids

La cellule de 232 px porte, de haut en bas : le trait d'or de 3 px devant le nom (déjà dessiné) ; le nom 15 px / 600 sur deux lignes au plus (puis ellipse avec `title`) ; la méta 12 px `--tx-muted` « InfraGo · A-2305 · Mo–Sa » ; la rangée des faits : Soll « 1 SA · 2 SI », « 6 MA », la pastille d'état de la ligne (« 2 unvollständig » bordeaux, « unbestätigt » ambre, « komplett » vert, « storniert » neutre), ◷ « Rund um die Uhr » et ses pastilles de trou (« Lücke 22:00–22:30 »), ⟳ « Zwilling aktiv » ; puis **deux rangées de commandes** :

1. Les cinq fréquentes, en pastilles de texte 24 px (clause 400 : la porte Früh / Spät / Nacht reste visible sur chaque ligne) : **+ Schicht · Früh · Spät · Nacht · 24 h** (« Rund um die Uhr » en `title`).
2. Les six rares, en boutons-icônes de 28 px avec `title` et `aria-label` : **↑ Zeile hoch · ↓ Zeile runter · Soll · ⟳ Zwilling · Zeile löschen · Baustelle löschen**.

Toutes restent visibles sans survol ni clic : le banc `wochenplan-schirm-bank.mjs` l.253 échoue si un « ⋯ » est visible au bureau et l.258-260 exige chaque ancre `AKTIONEN` visible dans `.wm-linie` sans clic ; et le propriétaire a dit « menus ultra détaillés, pas contractés en un petit menu ». La répétition visuelle disparaît quand même : la cellule est collante et compacte, les onze commandes prennent 56 px au lieu de 48 px par ligne sur toute la largeur. Au téléphone (92 px) la cellule porte le nom, l'A-Nr, le point bordeaux + chiffre et F / S / N ; le reste vit dans la feuille de ligne `wm-blatt-offen` qui existe.

### 5.5 Le Kasten : quatre zones, un seul vocabulaire d'état, les conflits nommés

L'anatomie du Kasten (bureau, densité Normal) : fond `--flaeche`, bord 1 px `--linie`, rayon 12 px, padding 8 / 10, et un **liseré gauche de 3 px** qui dit l'état.

- **Zone 1, Kopf** (28 px) : la pastille de Spur 16 × 16 (F or sur navy, S navy sur ivoire, N ivoire sur navy, T), l'heure 14 px / 600 en chiffres tabulaires « 06:00–15:00 », « bis Di 06:00 » en 11 px pour la Nacht ; à droite la pastille n/m.
- **Zone 2, Team** : deux colonnes, le rôle en étiquette 11 px / 600 à chasse fixe (9 ch, fond `--flaeche-tief`) et le nom 13 px / 600 qui passe à la ligne au mot ; 🚗 et 🏠 deviennent deux glyphes au trait en colonne 3 ; « offen » en bordeaux italique pour une fonction sans nom ; un filet fin entre les personnes à partir de la cinquième.
- **Zone 3, Material** (Detail seulement) : sous un filet, « ATWS · 4 Box » en puces de 11 px.
- **Zone 4, Fuß** (24 px) : LN · RE · LO en trois coches de 10 px (gris = non, navy = coché, or = coché et contrôlé), les glyphes de conflit, ✉ le Sendestand.

**Trois états, rien d'autre ne colore la case** : *unvollständig* = fond pâle `--st-gefahr-fl` + liseré bordeaux (`#7F1D1D` clair, `#C2635F` sombre) + pastille « 2 fehlt » — c'est ce que la case fait aujourd'hui (`--bordeauxPale` + inset), ce qui satisfait à la fois le concept 374 §6 (« sur toute la case ») et le Wortlaut 400 / 406 (« une marque fine ») ; *vollständig, unbestätigt* = liseré ambre `--st-warn` + pastille « 1/3 » ; *bestätigt* = liseré vert `--st-ok` + pastille « ✓ 3/3 ». Le statut vécu (Erfolgreich / Problem / Ausfall / Storniert) reste un mot de 11 px au pied ; Storniert garde l'heure barrée et l'opacité .62 ; « kritisch » = un point rouge vif de 6 px à droite du Kopf. Le lilas du Zwilling disparaît (§5.7). Les classes `st-*`, `wm-unvollstaendig`, `wm-storniert` et l'`aria-label` « Unvollständig : … » (l.6698) restent posées.

**Les conflits sur la case.** Au pied, des glyphes de 18 × 18 dessinés en SVG (Inter ne porte pas ⏾ ⧗ uniformément), au plus **trois visibles** puis « +2 » (règle de priorité : kritisch › Schein › Ruhe › > 10 h › Doppelschicht › Unterkunft › Entfernung) : repos < 11 h, > 10 h, Doppelschicht, Schein fehlt / abgelaufen (BÜP, SAKRA…), Unterkunft offen (jeton `uk` existant), Entfernung nicht berechnet. Chaque glyphe porte `title` et `aria-label` avec la personne et la règle (« Kowal : Spät Mo → Früh Di, 8 h Ruhe ») ; la puce de la personne concernée reçoit un soulignement ambre pointillé en Zone 2 ; clic = panneau Qualität filtré sur cette Schicht ; en Übersicht les glyphes deviennent des points de 6 px. Les règles existantes sont lues telles quelles. Le ⚠ unique au `title` générique (l.6745) devient plus précis, pas plus rare.

**Le Sendestand.** Tant que la semaine de la personne n'est pas partie (`schichtFreigegeben`), la case porte un bord supérieur pointillé de 1 px et une enveloppe creuse au pied ; après envoi, l'enveloppe est pleine ; après confirmation, la pastille n/m est verte. La pastille de la Werkzeugleiste dit deux chiffres : « ✉ 5/5 gesendet · ✓ 1/5 bestätigt ». « Plan an alle senden » reste le geste global (24.10 : « tout commence par Plan an alle senden ») ; « Zeile senden » reste sur la ligne, « Schicht erneut senden » dans le pied du tiroir.

**Charge visuelle.** Au plus trois signaux par case en Normal (liseré d'état, pastille n/m, un glyphe ou l'enveloppe) ; le reste au survol et en Detail. C'est la condition pour rester « très peu de couleurs » et « raffiné, pas éclatant ».

### 5.6 Les densités : Übersicht, la semaine sur un écran

Les trois densités et `WOCHENPLAN_DICHTE_KEY` restent. **Übersicht** = une vignette de 56 px par ligne (liseré, heure, « 6 MA », pastille n/m, points de conflit) : 12 lignes × 56 px + écarts = 768 px, KW 45 tient entière dans 1440 × 900, Werkbank fermée (au-delà de 14 lignes il faut défiler : la promesse est mesurée, pas générale). **Normal** = Zones 1, 2, 4, hauteur naturelle plafonnée. **Detail** = tout, plus Treffpunkt et Ansprechpartner. Le passage anime la hauteur en 160 ms (instantané sous `prefers-reduced-motion`). Pas de quatrième réglage de zoom : le zoom de la barre latérale existe déjà (« − 100 % + »), deux réglages concurrents seraient le contraire de « cohérence absolue ».

### 5.7 Les gestes : ouvrir, dupliquer, copier, envoyer, le Zwilling, le clavier

**Le Kasten ouvert glisse dans un tiroir.** Clic sur une case : un tiroir de 520 px vient de la droite (180 ms, fondu sous reduced-motion), hauteur du viewport, tête collante de 56 px (Spur, « Karlsruhe Hbf · Mo 02.11 · 06:00–15:00 », ‹ › vers la case voisine du jour ou de la ligne, « Unten andocken », ×), corps = l'éditeur actuel (`renderKasten` / `SchichtDetail`, inchangé, ses sections en accordéon : Baustelle, Uhrzeit, Team, Material, Nachweis, Chat), pied collant avec l'état d'enregistrement, ⧉ Tag duplizieren, Team vom Vortag. La case ouverte garde un cadre or de 2 px dans la grille ; ‹ › et les flèches déplacent la sélection. ≥ 1600 px le tiroir est ancré et la grille se resserre ; en dessous il se superpose avec un voile à 24 %. **« Unten andocken »** rend exactement la disposition d'aujourd'hui (éditeur sous la grille, poignée `wm-resize` 160–760 px, `mosaicH`) pour qui la préfère ; le choix est retenu par appareil. Coût réel : `maxH={openBi!=null?mosaicH:null}` (l.11950) est un style en ligne, le tiroir exige **une** ligne d'`App.jsx` conditionnée au mode — nommée, bancée. Au téléphone : tiroir depuis le bas à 92 vh (motif `wm-blatt-offen`), même tête.

**Dupliquer.** ⧉ (jour suivant vide) reste un geste sans feuille, Ctrl+D aussi (`istTagDuplizierenTaste`). Shift+⧉ / « Duplizieren bis … » ouvre dans le tiroir une feuille : jours cibles (sept pastilles + « bis Datum », « nur Werktage », « in die Folgewoche »), ce qui part (Infos, Team, Material : cochés), un aperçu par jour cible (« Di : leer → 6 Personen », « Mi : 3 Personen vorhanden » avec Überschreiben / Nur leere Felder ergänzen / Überspringen), les refus des gardes en bordeaux AVANT d'écrire (« Kowal Mi : Urlaub ») et un bouton « Duplizieren (4 Tage, 2 abgewiesen) ». « Team vom Vortag » = la même feuille préréglée (Team seul, champs vides seulement). Après : « ⧉ von Mo » sur les cases jusqu'à modification (existant), Rückgängig 10 s, Verlauf.

**Le Zwilling devient un mode visible.** La ligne (ou le jour) en Zwilling reçoit un cadre pointillé or de 2 px et un fond ivoire à 4 % ; les cases modifiées par le brouillon se dessinent en fantôme (bord pointillé, opacité .85, mention « Zwilling » 11 px) ; une barre collante de 48 px au bas de la grille, navy : « ⟳ Zwilling aktiv · Karlsruhe Hbf · 3 Änderungen · 2 stumm — Unterschied zeigen · Verwerfen · Zwilling fertig ✓ ». « Unterschied zeigen » ouvre le panneau Zwilling de la Werkbank en avant / après. Rien n'est envoyé avant « fertig » (existant) ; les boutons `wochenplan.zwilling`, `zwilling-tag`, `zwilling-fertig` sont conservés (sur la ligne et dans la barre) ; la sémantique « stumm » ne change pas.

**La Werkzeugleiste** (§5.1) tient toutes les commandes de semaine sur une ligne de 44 px, en clair, « + Baustelle » seul en or ; les raccourcis sont dans les `title` (N = neue Baustelle, P = Drucken, / = Suchen).

**Le clavier de précision.** La grille est une grille ARIA (`gridcell`) : Tab y entre, ← → ↑ ↓ passent de case en case (Spuren incluses), Home / End = Mo / So, Enter = ouvre le tiroir, Échap = ferme, Ctrl+D = ⧉, « / » = recherche, « ? » = l'aide-mémoire (feuille des raccourcis existante) ; N / P = lacune suivante / précédente reprennent le « Nächste ↓ » existant. Pas de raccourci à une lettre nue (F / S / N / Z / L / 1 / 2 / 3) : collision avec « G » puis lettre (N5) et avec la saisie. Focus visible 2 px `--fokus`, décalé de 2 px (bancs).

**Le glisser-déposer** (une personne vers une autre case, un Kasten vers un jour vide, une ligne vers le haut) n'entre pas dans le socle : coût grand, risque d'écriture involontaire sur un plan de paie, conflit avéré au téléphone avec le défilement horizontal de la clause 348. Le tiroir, le clavier, la feuille Duplizieren et « ⧉ Übernehmen » couvrent les mêmes tâches en deux gestes. Il est inscrit comme lot facultatif de seconde vague (§12) avec ses conditions : aperçu fantôme, refus expliqué avant d'écrire, Rückgängig 10 s, jamais au téléphone sans test à 390 px.

### 5.8 Le téléphone : sept colonnes, étiquette collante, accrochage au jour

Clause 348 : la vue Woche reste horizontale à sept colonnes. À 390 px : colonne Baustelle de 92 px collante (nom sur deux lignes 12 px / 600, A-Nr 10 px, point bordeaux + chiffre, F / S / N en pastilles de 20 px), colonnes de jour avec `scroll-snap` et le bord du jour suivant visible (≈ 232 px par jour en Normal), Tag-Leiste collante de 44 px (sept pastilles avec chiffre et point), ouverture sur aujourd'hui (existant). La densité se règle par le segment Übersicht \| Normal \| Detail déjà présent et par un bouton ⊕ / ⊖ de 44 px ; pas de pincement (le pincement est pris par le zoom d'accessibilité d'iOS, invisible, impossible avec des gants). Kasten compact : heure 15 px, rôle + nom par ligne, pied coches + n/m ; appui = tiroir depuis le bas ; appui long = menu de case (⧉, ⟳, ×, Duplizieren bis…). La vue Tag reste (un jour, une Schicht par bande pleine largeur) : c'est la bonne lecture quand sept colonnes de 44 px ne se lisent plus. Attention mesurée : la colonne collante et l'accrochage dépendent de l'absence d'`overflow: hidden` sur les ancêtres (W2, `styles.js:1792` « clip » a été posé POUR ce sticky) : à mesurer sur iOS Safari avant de promettre.

### 5.9 Performance et impression

Borne mesurée : 12 lignes × 7 jours × ≤ 3 Spuren = 252 cases au plus (KW 45 : 24 Kästen) : pas de virtualisation sous 40 lignes. Mesures : `.wm-linie { contain: layout paint; content-visibility: auto; contain-intrinsic-size: auto 120px }` (une ligne hors écran ne se peint pas ; à vérifier que le sticky de l'en-tête ne saute pas au défilement rapide), `card()` mémoïsée par (bi, jour, version de la semaine), la recherche qui estompe sans démonter (`wm-gedimmt`), le survol qui ne change que `box-shadow`. Au-delà de 40 lignes : fenêtrage par ligne (`IntersectionObserver`, ligne vide de même hauteur). Budgets : < 16 ms par frappe dans « / », < 100 ms d'ouverture du tiroir, mesurés par `wochenplan-schirm-bank.mjs` étendu.

Impression et « Plan als PDF » : une feuille `@media print` qui neutralise la colonne collante, la Werkbank, le tiroir et la barre Zwilling, répète la colonne Baustelle sur chaque page, et rend chaque état par un mot et un glyphe en plus de la couleur (le papier de chantier est souvent en noir et blanc).

### 5.10 Ce qui vaut aussi pour la Wochen-Übersicht et la Wochenbilanz

Les deux écrans voisins du Ressort parlent la même langue : colonne collante de première entrée (`.matrix .stick` existe), le vocabulaire d'état bordeaux / ambre / vert, l'en-tête collant, la hauteur fixe + défilement de la clause 457 (« tous les écrans de Wochenbilanz doivent être scrollables », 04.11). Sinon le Ressort Disposition parlerait deux langues.

### 5.11 L'app Mitarbeiter lit le même Kasten

La carte de Schicht du salarié (§7.3) reprend l'ordre des quatre zones à la verticale (« en vertical c'était mieux ») : heure et Spur, Baustelle et A-Nr, ma fonction en étiquette puis l'équipe, Treffpunkt avec « Route », matériel, pied : l'état de ma confirmation, ✉ reçu, LN si je dois le remplir. Les glyphes de conflit qui me concernent (repos < 11 h, Schein expiré) apparaissent sur ma carte avec la phrase en clair. La carte rouge « Nächste Schicht » du salarié garde son rouge (ordre du 01.11 : « Heldenkarte wieder rot », « où est le rouge ») : dans l'app Mitarbeiter le rouge dit « demain tu travailles », côté Disposition le bordeaux dit « il manque quelqu'un ». Les deux sens coexistent parce que les deux publics ne lisent jamais le même écran ; le jeton `--held-rot` (la carte) est distinct de `--st-gefahr` (l'état), pour que personne ne les confonde dans le code.

### 5.12 Ce que le Wochenplan garde mot pour mot

Les neuf vues de semaine et leur sélecteur ; « + Baustelle », « Woche kopieren → +7 Tage », « Drucken », « Plan als PDF », « Excel (Baukasten) », « Datum wählen », « + Woche », « Plan an alle senden » ; Übersicht / Normal / Detail et Tag / Woche ; la recherche et le filtre « nur Lücken », « 15 Schichten unvollständig » et « Nächste ↓ », le sommaire des lignes ; les onze commandes de ligne ; ⧉, Ctrl+D, Team vom Vortag, Zwilling (ligne, jour, fertig), Zeile senden, Zeile drucken ; l'éditeur de Kasten et toutes ses sections ; les treize analyses et la ligne Plan senden ; les ancres `wochenplan.*`, `dispo.falte.*`, `wochenplan.besetzung`, `wochenplan.fuss` ; les gardes et les droits ; les clés de mémoire (`WOCHENPLAN_DICHTE_KEY`, `WOCHENPLAN_ANSICHT_KEY`). Ce qui change : la place, la hauteur, le poids et la couleur de ce qui existe.


## 6 La Werkbank par écran et les Bausteine (die Werkbank und die Bausteine)

Le propriétaire a prescrit la bibliothèque le 28.09.2026 (`docs/KONZEPT-PROFESSIONALISIERUNG-2026-09-28.md:254`) : « Une bibliothèque de composants nommés et uniques : bouton, chip d'état, badge de compteur, table avec en-tête fixe, panneau latéral, boîte de confirmation, formulaire avec validation en ligne, état vide qui dit pourquoi, état de chargement, état d'erreur qui dit quoi faire. » Elle n'a pas été construite : les primitives d'`App.jsx` (l.863-949 : `Ring`, `Sec`, `Kpi`, `Empty`, `Avatar`) ne sont pas exportées, et les modules les recopient. Mesuré sur le train 11 (rapport `lesen-modul-schirme`, mesures 2-20 ; rapport `entwerfen-system`, diagnostic) :

| Pièce | Ce qui existe | Où |
| --- | --- | --- |
| Carte-section | 7 définitions de `Sec` à 2 signatures incompatibles, 110 `<Sec>` dans App, 228 `<section className="sec">` recopiés dans 78 fichiers, 1 342 usages de `.sec` | `App.jsx:882`, `LnManagementView.jsx:90`, `RechnungAbgleich.jsx:21`, `BaustellenPostfach.jsx:95`, `DokumentationBereich.jsx:49`, `DiagnoseView.jsx:1512`, `GateSweepTafel.jsx:137` |
| Tuile chiffrée | 4 `function Kpi` + 3 alias, 70 `<Kpi>`, 58 `className="kpi"` à la main ; `KpiKachel` (01.11, « sieben Abschriften ») : 1 usage | `App.jsx:915`, `src/components/KpiKachel.jsx:4` |
| Boutons | 20 classes définies dans la feuille, 36 variantes dans les modules, 238 `<button>` sans classe, 413 libellés avec emoji ; 6 rayons (8 à 13 px) | `styles.js:111-134, 9524` |
| Ligne de liste | `.kf-item` 744 (64 règles), `.drow` 101, `.ln-card` = la même déclaration que `.kf-item` | `styles.js:450-452, 2790, 2886` |
| Onglets | 5 grammaires (`.tabbar` 90 règles, `.seg2` 72 — redéfini 7 fois —, `.seg` 23, `.mod-bereich` 29, pilules SMART) + 20 classes privées ; l'actif est OR sur navy dans la bande et NAVY sur blanc dans les Bereiche, à 40 px d'écart (planche D06) | `styles.js:956, 1273, 1833, 2907, 3004, 3674, 4675, 15638` |
| Pastilles | `.wchip` 654 usages, 28 variantes, 35 classes « chip » : état, filtre et étiquette ont la même forme | `styles.js:337` |
| États vides | 15 formes (`.empty` + 14 suffixes), 62 classes `*-leer`, 219 `className="empty"` à la main, 64 emoji d'illustration, 27 `empty-grund` seulement | `styles.js`, `App.jsx:922` |
| Icônes | 3 jeux au trait (`I.*` 28, `LinienIcon` 52, `DtIcon` 12) + 3 335 emoji (2 748 modules, 587 App) | `App.jsx:830`, `LinienIcon.jsx`, `DtIcon.jsx:18` |
| Tables | `.tbl` 204 règles, 148 tables dont ≈ 30 hors `.table-scroll` (62 vh, `styles.js:434`), 84 `.tbl-karten` | `styles.js:434-437, 5245-5256` |
| Superpositions | 31 `modal-bg` + ≥ 10 familles (`ln-panel` 31, `*-schleier`, `*-blatt`, `jd-tiroir`…) ; 0 des 13 modales d'App.jsx écoute Échap, 1 seul piège de focus (le menu, `App.jsx:4105-4118`), 4 blocs `@media` contradictoires, 25 valeurs de `z-index` | `styles.js:878, 3912, 5394, 5539, 7159` |
| Champs | 7 enveloppes (`.inp` 291 règles, `.jw` 40, `.kst-feld` 39, `.datum-feld` 37, `.gf` 30, `.st-form` 12, `.field` 11) ; `.field` 31 usages ; 0 `<form>`, 0 `aria-describedby`, 94 `type="number"` | `styles.js:149, 9571-9583` |
| Toast | 1 implémentation, 1 619 appels (656 `err`), `pointer-events:none`, pas de `.toast.info`, passé par props à 239 endroits | `App.jsx:1175-1199, 3304, 3709` ; `styles.js:171-173` |
| Espacement | 1 462 `style={{` (348 `marginTop`) ; 331 ombres distinctes pour 3 jetons ; 12 px écrit 114 fois contre 5 jetons de rayon | `grep` modules + App |

C'est ce que le propriétaire nomme « grossier et mal aligné » (03.11) et ce que sa charte appelle « cohérence absolue » (08.10, 453 n°3) : la même identité recopiée vingt fois avec de petites dérives. Ce chapitre fixe l'ordre d'un écran, puis chaque Baustein : rôle, ce qu'il remplace, variantes, états, dimensions bureau 1440 / téléphone 390, clair / sombre par jetons, ancre, lot. Rien n'est retiré : chaque classe d'aujourd'hui a sa ligne dans une table de correspondance et survit en alias dans la couche `legacy` tant qu'un écran non migré la cite (§11).

### 6.1 L'ordre canonique d'un écran de module (die Reihenfolge)

Mesuré ce matin (rapport `entwerfen-inhalt-zuerst`, diagnostic) : la première ligne actionnable est à 537-2 265 px au bureau (médiane 798 = 89 % d'une fenêtre de 900), à 340-1 700 px au téléphone (médiane 972), sous la pliure sur 7 écrans sur 8. Sur Leistungsnachweise, « 4 ohne LN » est écrit cinq fois dans les 700 premiers pixels. L'ordre ci-dessous est le même sur les 69 écrans ; les hauteurs sont fixes, par jetons (`--kopf-h`, `--leiste-h`, `--werkzeug-h`, `--kennzahl-h`).

| Rangée | Bureau 1440 | Téléphone 390 | Colle ? | Contenu |
| --- | --- | --- | --- | --- |
| Kopfleiste (§3.2) | 56 | 56 | oui | ☰, le fil = le titre, la période, présence · cloche · aide · compte |
| Ressort-Leiste (§3.3) | 56 | 48 | non | « ‹ Disposition » + tous les modules en pastilles de texte, l'active en or |
| ModulKopf soudé (s'il existe) | 72 | 72 | non | sur navy, sous la Leiste, sans joint : anneau 44, la phrase, 2 gestes |
| Kopfzeile (§6.2) | 56 | 48 | non | sourcil, H1, la phrase des faits, UN geste or + les autres visibles |
| Werkzeugleiste (§6.3) | 44 | 44 | oui | Bereiche, Reiter, Filterchips, recherche, période |
| Kennzahlen | 72 (une rangée) | 72 (défilante) | non | tuiles cliquables = filtres ; « — nicht gemessen » jamais 0 |
| Abschnitt + contenu | ≥ reste | ≥ reste | tête 40 | la liste ou la table principale : la seule surface qui défile (§6.3) |
| Formulaires de saisie, réglages | repliés, 44 par tête | idem | non | APRÈS la liste (« Einstellungen — Verbrauch · Auto 8 · Bus 12,5 ▸ ») |
| Notes de pied | 12 px | 12 px | non | Fußnoten (§6.5) |
| Josan-Band (§6.8) | 56 | 2 lignes | non | toujours dernière : « Josan ne doit jamais être en début de page. Jamais » (01.11, 556) |

Un écran porte le ModulKopf OU la Kopfzeile, jamais les deux : le ModulKopf est la Kopfzeile en variante navy, soudée sous la Ressort-Leiste (8 écrans : `EIGENER_KOPF`, `zentralen.js:225`, plus `LnKopf`, `LnManagementView.jsx:1198`). Sinon « un chiffre, un lieu » (§6.5) serait contredit dès la tête.

**Mesure de porte (banc « Falz », §10).** Première ligne de données (`data-inhalt="erste-zeile"`, posé par la Tafel ou la Zeile n°1) à `getBoundingClientRect().top` ≤ 360 px au bureau et ≤ 420 px au téléphone, 69 écrans × 2 largeurs × 2 thèmes. Compte : bureau sans ModulKopf 56 + 56 + 56 + 44 + 72 + 40 = 324 ; avec ModulKopf 56 + 56 + 72 + 44 + 72 + 40 = 340 ; téléphone 56 + 48 + 48 + 44 + 72 + 44 = 312. Les écrans sans Kennzahlen gagnent 72 px. Pile collante `--kopf-stack` = Kopfleiste + Werkzeugleiste = 100 px aux deux largeurs (+ 36 px d'en-tête de Tafel dans la Tafel elle-même) ; la Ressort-Leiste et le ModulKopf défilent avec la page : pas de repli au défilement (rejeté par les juges), pas de saut de hauteur. Les formulaires de réglage qui précèdent aujourd'hui la liste (Fahrzeugliste 208 px, Kostenmodell, Urlaub, Lohnabrechnungen) passent après elle par `order` sur l'Abschnitt (comme `modulPremium.js:42-44` le fait pour Material) ; repliés = `max-height:0` avec chevron, jamais retirés du DOM ; dépliés d'office quand la liste est vide (« rien à régler » ne masque pas un réglage obligatoire). Coût : petit par écran (CSS + un attribut), posé dans les lots de Ressort L15-L28.

### 6.2 La Kopfzeile (die Kopfzeile)

Une ligne de 56 px (48 au téléphone), fond `--flaeche`, filet bas 1 px `--linie`, qui remplace la tête de la scène de module (`ModulKopf` 167-211 px au bureau, 253-305 au téléphone ; `zentraleV2.js:39-44, 147-152`) et les titres bruts des modules du patron B (`<h2>` 15, `<h3>` 55, `<h4>` 95 sans échelle commune).

| Zone | Bureau | Téléphone | Contenu |
| --- | --- | --- | --- |
| Sourcil | 11 px / 600 / +0,08 em, `--tx-muted` | idem | « DISPOSITION · KW 45 » : le Ressort (le mot du menu) et la période de l'écran |
| Titre H1 | `--t-titel`, `--fw-stark` | `--fs-md` puis ellipse + `title` | le mot exact du menu (n°60) ; le seul H1 de la page (aujourd'hui 5 h1 pour 69 écrans) |
| La phrase des faits | 13 px `--tx-body`, une ligne, `title` complet | dans `title` et dans les Kennzahlen | « 4 Schichten ohne LN · 4 Rückgaben · 0/16 Tage komplett » : UN chiffre par fait, chaque chiffre = `vorrat.jeTuer[view]` ou la définition propre du module (§6.8) |
| Gestes | à droite : UN `Knopf prim` (or) + jusqu'à trois `Knopf ghost`/`still` VISIBLES ; « Mehr » (Knopf ghost qui ouvre un Blatt 44 px/ligne) seulement au-delà du quatrième | le prim 44 px à droite ; les autres passent en tête de la Werkzeugleiste défilante | jamais un « ··· » pour un geste que le propriétaire a nommé (07.10 : « menus ultra détaillés, pas contractés en un petit menu ») |

**Un seul or.** Le prim de la Kopfzeile est le geste qui fait avancer l'écran (« 4 Rückgaben prüfen → », « + Baustelle », « Hochladen ») ; les « Öffnen » répétés (Koordination : 4 or empilés ; MA Heute : 3 « Öffnen und unterschreiben ») deviennent ghost + ligne cliquable (§8). Banc : ≤ 1 `btn-prim`/`Knopf prim` par région `[data-anker]`, ≤ 2 aplats or par capture.

**Sombre.** `--flaeche` sombre (`#1B222D` par jeton), filet `--linie`, titre `--tx`, or en `--akzent-tx` de nuit. **Variante navy = ModulKopf** (§6.6). Ancres : `<modul>.kopf` (conservée), `<modul>.kopf.geste-<id>`. Coût : petit (un composant, `src/bausteine/Kopfzeile/`), posé écran par écran en L15-L28. Non-régression : `ModulKopf` garde sa signature (`ueber, titel, satz, kennzahl, aktionen, anker`), les sept montages et `LnKopf` ne changent qu'une classe ; un troisième ou quatrième geste reste visible en ghost.

### 6.3 La Werkzeugleiste et la règle 457 (die Werkzeugleiste)

Une ligne collante de 44 px (`top: var(--kopf-h)`), fond `--flaeche`, filet bas, qui remplace `.plan-toolbar` (32 règles, 18 usages), `mz-leiste`, `kf-lt-akt` (129), `fp-form`, `st-nav`, `wm-navi`, les tuiles `ModulBereiche` (88-100 px au bureau, n × 72 au téléphone : LN 352 px, Material 280 px) et les 5 grammaires d'onglets. De gauche à droite :

1. **Bereiche** (niveau 2) : onglets soulignés d'or de 40 px, 13 px / 600, `--tx-muted` au repos, `--tx` + trait or 2 px actif — le motif que le propriétaire a choisi pour Material (`modulPremium.js:58-60`) et que DESIGN-KONZEPT-HAUT §4.4 retient pour les Reiter des Stammdaten ; compteur en `Marke` 20 px à droite du mot ; icône au trait 16 devant ; la phrase « unter » en `title`. `role=tablist`, flèches ← →, Home/End. Au téléphone : défilants, `scroll-snap`, fondu de bord, l'actif ramené en vue. Les 29 Bereiche / 55 Reiter des 7 tables `*Bereiche.js` ne changent pas ; `LnBereiche.jsx` (doublon de `ModulBereiche`) devient `<ModulBereiche anker="ln">` avec ses ancres `ln.bereich-*` (banc `ln-navigation-bleibt-fest`). Les modules du patron B (Fuhrpark 11 vues, Verwaltung 7, Teamleiter 4, GfCockpit 3, Statistik 4, Lohn 9) reçoivent une table `*Bereiche.js` où chaque entrée de menu existante = un Reiter : `bereicheLuecken()` prouve au banc qu'aucune n'est oubliée (n°60).
2. **Reiter** (niveau 3) : un `Schalter` segmenté de 36 px (fond `--flaeche-tief`, segment actif `--flaeche` + `--sh-1`), réservé aux vues d'un même contenu (« Tag | Woche », « Übersicht | Normal | Detail », « Dokumente | Dossiers | Zu klären »). Les boutons de Reiter masqués par droit restent dans le DOM (`modulPremium.js:45-52`).
3. **Filterchips** (§6.6) : 36 px bureau / 44 téléphone, défilables, le filtre actif lisible (« Filter : ohne LN ✕ »).
4. **Recherche** : champ 240 px (« / » le focalise, N5) ; au téléphone une loupe 44 px qui déplie le champ sur la ligne.
5. **Période** si l'écran en a une et qu'elle n'est pas dans la Kopfleiste (Lohn-Monat « ‹ November 2026 › », Fahrgemeinschaft « Do., 05.11.2026 ») : même forme que le segment de la Kopfleiste (36 px, ‹ › visibles), même setter interne — la forme s'unifie, le lieu reste au module (l'ingénieur a mesuré que remonter l'état dans la coque n'est pas « moyen »).

**La règle 457 à la lettre** (07.10 : « rien dans l'app ne doit être long à cause des données : taille fixe et scroll » ; charte 453 n°20 ; 04.11 : « tous les écrans de Wochenbilanz doivent être scrollables »). Aujourd'hui 67 boîtes `max-height:min(…vh,…px)` vivent dans des pages qui défilent elles-mêmes (Mitteilungen : file de 540 px dans 1 669 px ; Fahrzeugliste : 865-1 380 dans 1 725) : deux ascenseurs, et au téléphone le doigt pris dans la boîte. Trois règles, mesurées :

| Règle | Forme | Banc |
| --- | --- | --- |
| La liste principale remplit la fenêtre | `Tafel rolle="haupt"` ou `Liste rolle="haupt"` : `height: calc(100dvh − var(--kopf-stack) − var(--band-h))`, en-tête collant dedans, `overscroll-behavior: contain` ; la page ne grandit pas quand les lignes s'ajoutent | `scrollHeight > clientHeight` vrai sur une seule surface par couche (page / Dialog / Seitenblatt) |
| Les listes secondaires plafonnent | `rolle="neben"` : `max-height: min(Nvh, Npx)` (les 67 boîtes gardent leurs valeurs), overflow intérieur, en-tête collant | les ≈ 30 bancs `max-height/457` restent verts tels quels |
| Zéro ascenseur imbriqué au téléphone | sous 620 px une liste `neben` passe en `overflow: visible` plafonnée à 6-8 lignes + « alle anzeigen » (dépliage sur place, pas une page de plus) | Falz : 0 surface imbriquée à 390 |

JAMAIS « Mehr laden » qui agrandit la page (rejeté : contredit 457). Les 144 `.slice(0,` des modules deviennent le plafond déclaré de la Tafel (`zeilen`), avec « N von M » dans l'Abschnitt. Coût : moyen (la Tafel), petit par écran. Non-régression : toutes les lignes restent accessibles par le défilement intérieur ; l'impression rend tout (§8).

### 6.4 Le Seitenflügel (der Seitenflügel)

À ≥ 1280 px, le contenu d'un écran est un `Raster` de 12 colonnes (gouttière 24 px bureau / 16 téléphone, largeur max `--inhalt-max` 1240 px) : la pièce principale sur 8 colonnes (≈ 770 px), le Seitenflügel sur 4 (≈ 360 px), `position: sticky; top: var(--kopf-stack)`. Il reçoit, dans cet ordre : les Hinweise dépliés, les réglages repliés, Team online (Kommunikation : aujourd'hui 155 px au-dessus de la liste, D08), Planungsqualität, et le Josan-Band EN BAS du flügel (556). Pourquoi : sur D06/D09 des cartes de 1 160 px portent trois lignes de texte ; « il doit pouvoir voir tout… d'un coup d'œil » (01.11) ; DESIGN-PREMIUM §7 (la grille de douze). Wochenplan exclu (la grille de 7 jours veut 1 080 px, §5). Tablette 820-1279 : une colonne, flügel après la liste. Téléphone : idem.

**Posé écran par écran, jamais par annotation globale.** Il n'existe aucun `data-fluegel` ; en annoter 110 `<Sec>` dans `App.jsx` serait un lot sur le monolithe avec un ordre DOM qui ne suit plus l'ordre visuel (focus, lecteur d'écran, impression). Chaque lot de Ressort (L15-L28) écrit son `Raster` dans la Werkbank de son écran, dans `src/modules/<ressort>/`, l'ordre DOM égal à l'ordre visuel ; `@media print` : une colonne. Coût : moyen par Ressort.

### 6.5 Les Hinweise et « un chiffre, un lieu » (die Hinweise)

102 `className="hint"` dans `App.jsx` et 567 dans les modules (`styles.js:160`) ; sur Lohn-Monat 111 px de beige précèdent la table ; sur chaque écran du Ressort la même notice (« Beträge je Person nur für Lohn… », « Zuständig hier… ») est relue tous les matins. Trois sorts, décidés par ancre dans les lots de Ressort (pas de codemod sur les 102 : 13 bancs les lisent) :

| Sort | Quand | Forme | Défaut |
| --- | --- | --- | --- |
| Explication d'écran ou de section | la notice décrit (« Jede Abteilung meldet… ») | `Hinweis` repliable par un ⓘ de 24 px (44 au téléphone) dans la tête de l'Abschnitt, une ligne 13 px `--tx-body` sur `--flaeche-tief` | DÉPLIÉ ; repli mémorisé par ancre dans Mein Konto › Anzeige (« Hinweise immer zeigen »), pas seulement par appareil |
| Règle qui conditionne une décision | la notice change ce qu'on lit (« Beträge nur für Lohn/GF/Admin ») | puce-cadenas « Beträge verborgen » dans la tête de la Tafel, `title` = la phrase entière, et la phrase visible dans le Seitenflügel | jamais repliée |
| Note de liste | la notice commente (« TÜV-Ampel : grün > 30 Tage… ») | `Fußnote` 12 px `--tx-muted` sous la liste | toujours visible |
| Alerte | `role=alert` (`.warn-gross` 22) | `Hinweis ton="gefahr"`, UN seul par écran ; les suivants comptés dans une `Marke` (« + 2 Hinweise ») | toujours visible |

Le beige `--flaeche-tief` redevient la surface qui rentre (têtes collantes, zébrage, corps déplié : DESIGN-PREMIUM §4), jamais un bandeau concurrent du contenu. Aucun texte n'est raccourci ni retiré : chaque hint garde sa clé `tt()` et son ancre ; imprimé en entier.

**Un chiffre, un lieu.** Dans le chrome d'un écran (Kopfzeile, Werkzeugleiste, Kennzahlen), un nombre n'est écrit qu'une fois ; la pastille d'un Bereich ne porte que ce qui n'est pas déjà dans les Kennzahlen ; le nom de l'écran n'apparaît qu'en H1 (aujourd'hui 3 fois : barre, fil, tuile d'or). Un bandeau rouge qui répète un compte (« 4 Schicht(en) OHNE Leistungsnachweis — … ») devient la ligne d'explication de la Kennzahl au clic. Banc (Lumière, §10) : nombres identiques dans `[data-chrome]` par écran, seuil 1.

### 6.6 La bibliothèque des Bausteine (die Bausteine)

**Le contrat commun.** Chaque Baustein vit dans `src/bausteine/<Name>/{<Name>.jsx, <Name>.css, <Name>.test.jsx, muster.jsx}` (§11) ; sa feuille est dans `@layer bausteine`, cite uniquement `tokens.css` (0 hexadécimal, rayons `--r-*`, ombres `--sh-*`, graisses `--fw-*`, tailles `--fs-*`/`--t-*`, tempos `--tr-*`), ne contient AUCUN `[data-theme=dark]` (le sombre vient des jetons), utilise `@container` pour sa propre largeur et jamais `@media` (réservé à la coque, six seuils `BP`) ; il rend sans effet au montage (429 bancs passent par `renderToStaticMarkup`), accepte et propage `anker` (2 942 `data-anker` lus par les bancs et les recettes : aucune valeur existante ne change), ne concatène ni ne reformate un libellé (la clé est le texte : `tt()`, `ttSatz` pour les titres à nombre), n'importe jamais `roles.js` (un Baustein ne décide d'aucun droit : « sans handler, pas de bouton », n°302), porte `:focus-visible` = `outline: 2px solid var(--fokus); outline-offset: 2px` (jamais `outline: none`), et un `title` obligatoire sur tout contrôle désactivé (DESIGN-PREMIUM §5). Mouvement : `--tr-fix` 120 ms (survol, pression `scale(.985)`), `--tr` 170 ms, `--tr-ein` 200-220 ms ; opacité seule sous `prefers-reduced-motion`. Cibles : 44 px au téléphone sans exception (`--tap`), 40 px au bureau pour les Knöpfe de taille m.

**Les huit états**, nommés une fois pour tous : `ruhe` (repos), `hover` (survol : `--sh-1`→`--sh-2`, jamais de translation), `aktiv` (pressé : `scale(.985)`, 120 ms), `fokus` (anneau `--fokus`), `inaktiv` (désactivé : opacité .45, `cursor: not-allowed`, `title`), `laden` (chargement : `Skelett` de même géométrie ou spinner 16 px avec libellé conservé), `leer` (vide : `Leer` avec `grund`), `fehler` (erreur : liseré `--st-gefahr`, texte en ligne). Chaque Baustein déclare lesquels il porte ; le Musterbuch les rend tous (§6.7).

**Kopfzeile** — §6.2. Remplace : la tête de `ModulKopf` (7 montages + `LnKopf`), les `<h2>/<h3>/<h4>` de tête des modules du patron B, les 3 copies du nom d'écran. Variantes : `auf="flaeche"` (défaut) · `auf="navy"` (= ModulKopf). États : ruhe, laden (Skelett 56 px). Ancre `<modul>.kopf`. Lot L3 (Baustein), L15-L28 (pose).

**Ressort-Leiste** — §3.3. `ZentraleBand` en `data-kompakt` généralisé et redessiné sur navy : 56 / 48 px, « ‹ Disposition » (icône au trait 16 + nom), pastilles de TEXTE (icône 16 + le mot du menu) 36 px, l'active `--nacht-gold` texte navy, les autres ivoire sur navy ; téléphone : rangée défilante, fondu de bord, accroche. Remplace : la scène de 240 px (`zentraleV2.js:29-66`) sur les écrans de module et les pastilles blanches à icône grise du mode compact actuel (`zentraleV2.js:106-119`, « les moins raffinées »). Variantes : `leiste` (défaut) · `szene` (la page du Ressort, et réglage « volle Szene », Q1). États : ruhe, hover (pastille `--buehne-hoch`), aktiv, fokus (anneau or de nuit). Sombre : `--buehne` `#13233A` + liseré `--buehne-linie` `#3A4656` (par jeton). Ancres `zentrale.<id>`, `zentrale.<id>.<view>` inchangées. Lot L4.

**ModulKopf** — la Kopfzeile sur navy, 72 px, soudée sous la Ressort-Leiste (un seul bloc navy de 128 px au plus) : anneau 44 px (`Kennzahl art="ring"`, or de nuit), la phrase 13 px ivoire, 2 gestes (`Knopf prim` or de nuit + `Knopf ghost` ivoire). Remplace la scène de 167-211 px sur Material, Material-QR, Kraftstoff, Unterkunft, Fahrgemeinschaft, Projekte, Mitteilungen, Leistungsnachweise ; jamais réduit à une ligne blanche (rejet des juges du propriétaire). L'anneau = `vorrat.jeTuer[view]` avec les mots des règles comptées ; les KPI propres du module gardent leurs tuiles dessous avec leur définition (§6.8). Pour les Ressorts `einzeln` la page du Ressort EST l'écran : le ModulKopf garde la scène pleine (`szene`). Ancre `<modul>.kopf`. Lot L4.

**Werkzeugleiste** — §6.3. Remplace `.plan-toolbar`, `mz-leiste`, `kf-lt-akt`, `fp-form`, `st-nav`, `wm-navi`, `ModulBereiche` (tuiles), `.seg`/`.seg2`/`.tabbar`. Slots : `bereiche`, `reiter`, `filter`, `suche`, `periode`, `status` (une `Marke` : « ✓ 1/5 bestätigt · 92:00 h »). États : ruhe, laden (chips en Skelett). Ancres `<modul>.werkzeuge`, `<modul>.bereich-<id>` (inchangées), `reiter-<id>`. Lot L3.

**Kennzahl** — remplace les 7 `Kpi`, `KpiKachel`, les 58 `.kpi` à la main, les chiffres nus de la Lage, les tuiles beiges du Prüfassistent, les boîtes « ZIELE HEUTE 0/1 » (5 rendus du même chiffre : D01/D06/D14/K01). `<Kennzahl wert label ton art quelle onOpen anker>` ; `art="karte"` (défaut : 124 × 72 px min, `--r-m`, haarlinie, valeur `--fw-stark` tabulaire, label 11 px / 600 capitales espacées `--tx-muted`, pastille de ton 4 px à gauche comme `.ka`), `nackt` (la Lage « Heute im Einsatz » : même typographie sans carte, filets verticaux 1 px `--linie`), `zeile` (téléphone : 56 px, label à gauche, valeur à droite), `ring` (ModulKopf : anneau 44 px, trait 4 px or). Une seule rangée de 72 px par écran (le propriétaire aime les tuiles de D06 : « Zahlen sind Helden » ; les deux rangées de Cockpit/Bilanz/Monat se réduisent à une + `Schalter` « Kacheln » pour la grille d'impression). Cliquable = `role=button`, flèche 16 px au survol, et FILTRE de la liste là où elle est câblée (LN « Ohne LN », Aufgaben ; chip « Filter : … ✕ » visible, `aria-pressed`) — règle (2) du 04.09 : « une tuile qui RÉSUME un objet doit s'ouvrir ». États : ruhe, hover, fokus, laden (Skelett 124 × 72), **nicht gemessen** (valeur « — », label suffixé « nicht gemessen », `title` = la source muette : jamais 0), fehler. Grille : 4 colonnes au bureau, 2 à 390, 1 sous 360. Sombre : `--flaeche-hoch`, valeur `--tx`, tons `--st-*`. Ancre `kz-<schluessel>` + les ancres existantes passées en `anker`. Lot L2.

**Abschnitt** — remplace les 7 `Sec`, les 228 copies, les 78 `.sec-h` (min-height 52 px, `hautDeGamme.js:62`), `.okrow` (33). Tête de 40 px (44 téléphone) : icône au trait 16 dans une tuile 24 (`--akzent` 13 %), titre 11 px / 600 / +0,08 em en capitales (c'est un Wortlaut : conservé), compteur en `Marke`, gestes de tête en `Knopf s ghost` (ex-`btn-mini`), le ⓘ du Hinweis ; filet or 24 px sous la tête (au lieu de 44) ; `position: sticky; top: var(--kopf-stack)` posé par jeton, `z-index` sous la Kopfleiste (banc `ln-navigation-bleibt-fest`, n°301/438 : jamais un `transform` sur un ancêtre de Dialog) — une seule tête collante à la fois dans la pièce principale. Props : `t, n, sub, actions, anker, ordnung, sprung, hinweis, offen` (les copies locales n'avaient ni `sprung` ni `ordnung` ni ancre). Variantes : `karte` (défaut : `--flaeche`, haarlinie `color-mix(--tinte 8 %)`, `--r-m`, pas d'ombre) · `flach` (sans carte, Seitenflügel) · `faltbar` (repliable, chevron 44 px, état par ancre) · `ok` (l'ex-okrow : ligne verte calme 48 px, « ✓ … »). États : ruhe, laden, leer (porte le Leer). Les classes `.sec/.sec-h/.sec-t` restent en alias (`ZentraleBand.zumAbschnitt` les cherche, l.16-21). Ancre : celle passée. Lot L2.

**Zeile** — la ligne de liste unique : remplace `.kf-item` (744), `.drow` (101), `.ln-card`, les cartes d'Aufgabe, de Postfach, de Fahrzeug (150 px par véhicule, 3 lignes « nicht gemessen » répétées × 4). `<Zeile titel meta links rechts marke chevron onOpen anker>` : 56 px (72 avec seconde ligne de meta), padding 0 `--sp-4`, zone gauche 40 px (Symbol ou Avatar), titre 14 / 600 `--tx`, meta 12 `--tx-muted` tronquée + `title`, zone droite : `Marke`(s) + valeur tabulaire + un geste (`Knopf s`, sombre à l'encre = `prim ton="tinte"`) + chevron 16 si `onOpen` ; séparateur 1 px `--linie-weich` ; liseré gauche 3 px d'état (`ton`) comme `.kf-item` aujourd'hui. Variantes : `zeile` · `karte` (`--r-m`, haarlinie, `--sp-3` entre cartes : Unterkunft, LN) · `premium` (72 px, deux rangées typographiques, point de gravité 8 px : la carte-ligne d'Entscheidungen, §6.8 ; PAS un tableur) · `dicht` (44 px, Lohn). Au téléphone la zone droite passe sous le titre si > 2 éléments ; les gestes restent visibles (pas de « ··· »). États : ruhe, hover (`--tbl-grund-hover`), fokus, aktiv (sélection : fond `--akzent-weich`), laden, inaktiv (`nurLesen` : tout visible, tout inerte). Ancre : `data-anker` + `data-id` (les portes mènent à la ligne). Lot L2.

**Tafel** — remplace `.tbl` + `.table-scroll` + `.tbl-karten` (148 tables, ≈ 30 hors borne) ; se rattache à `docs/KONZEPT-TABELLEN-MIGRATION-2026-10-10`. `<Tafel spalten zeilen rolle="haupt|neben" karten auswahl summe anker>` : en-tête collant 36 px (11 px / 600 capitales, `--flaeche` clair / `--flaeche-tief` sombre, jamais un blanc littéral), lignes 44 px, zébrage `--tbl-grund-zebra`, survol `--tbl-grund-hover`, première colonne collante qui porte `--tbl-grund` (règle Q1 de `qualitaet.js` généralisée), colonnes numériques `font-variant-numeric: tabular-nums; text-align: right` (`td.num`), hauteur selon `rolle` (§6.3), ligne « Summe » collante en bas (Lohn-Monat, D14), ombre de bord haut/bas au défilement. Sous 620 px : chaque ligne devient une `Zeile karte` avec la cellule 1 en titre et les colonnes en `label : valeur` (aujourd'hui `thead` masqué sans `data-label`) ; aucune colonne cachée, la colonne d'actions reste visible en `Knopf s` (pas de « ⋯ »). Sélection : case 20 px, barre d'actions collante 48 px en bas dès 1 sélection. Clavier : `grid`, flèches, Entrée ouvre. Exports (CSV, DATEV, Drucken) dans la Werkzeugleiste. Impression : hauteur libre, tout rendu, en-tête répété. États : ruhe, laden (lignes Skelett), leer (Leer dans la zone de lignes), fehler (nicht-geladen), inaktiv. Ancre : celle de la table + `data-inhalt` sur la première ligne. Lot L3.

**Karte / Karte-Held** — la carte : `--flaeche` + haarlinie `color-mix(--tinte 8 %)`, rayon 16 (`--r-m` aligné), pas d'ombre ; survol = `--sh-1` (l'ombre s'allonge, jamais de translation). `Karte-Held` : UNE par écran (Nächster Schritt, Nächste Schicht MA, la carte d'arrivée) : ombre longue `--sh-2` + filet or 2 px, rayon 20 ; sombre : pas d'ombre, lumière intérieure sur la seule Karte-Held. Remplace `.card`, `.card.hoch`, `.ln-card`, les cartes ivoire à filet or de la MA. Ancre : passée. Lot L2 (avec Abschnitt).

**Knopf** — remplace 20 classes définies et 36 variantes. `<Knopf rolle="prim|ghost|still|gefahr" ton="gold|tinte" groesse="s|m|l" symbol nurSymbol laden anker>` : m = 40 px bureau / 44 téléphone, s = 32 px (jamais au téléphone pour un geste de ligne : 44), l = 48 px (geste principal MA) ; rayon unique `--r-knopf` 13 px ; graisse `--fw-text` 600 ; padding 0 14 px ; icône 18 au trait + 8 px. `prim ton="gold"` = `--akzent` texte navy (clair) / `--nacht-gold` texte `--nacht-tinte` `#221A08` (sombre) : UN par écran ; `prim ton="tinte"` = plein à l'encre `--tinte` / `--flaeche` : le geste qui fait le travail dans UNE ligne (clause 423 du 07.10 et 444 ② du 08.10 : « un geste principal se dit par l'encre, pas par l'or pâle ») ; `ghost` = liseré `--linie-stark` + surface ; `still` = sans liseré (ex-`linkbtn`, lien texte) ; `gefahr` = fond `--st-gefahr-fl`, encre `--st-gefahr` (5,82 clair / 7,63 sombre), jamais un aplat rouge. États : les huit ; `laden` garde le libellé ; `nurSymbol` = 44 × 44 avec `aria-label` obligatoire (13 `.m-x` sans nom aujourd'hui). Table de correspondance (le codemod ne change que la classe, jamais `onClick` ni libellé ; les anciens sélecteurs restent en alias) :

| Classe d'aujourd'hui (usages) | Baustein |
| --- | --- |
| `.btn-prim` (139), `.btn-prim-breit` | `prim ton=gold m` (un seul par écran ; les autres → `ghost`) |
| `.btn-dark` (20), `.jd-g-tun`, `.ef-btn-stark` | `prim ton=tinte` |
| `.btn-ghost` (582), `.btn` (1 170), `.btn-ics`, `.btn-addp`, `.btn-wa`, `.jd-g`, `.ef-btn`, `pa2-btn`, `ja-btn`, `tut-btn`, `amp-btn`, `wis-knopf`, `uk-btn`, `qmu-btn`… | `ghost m` (MA : `l`) |
| `.linkbtn` (331) | `still` |
| `.btn-mini` (76) | `ghost s` (bureau) / `ghost m` (téléphone) |
| `.btn-danger` (8), `.btn-problem` | `gefahr` |
| `.btn-notif` | `prim ton=tinte` + `symbol="glocke"` |
| `.chip-pick` | `Filterchip` |
| 238 `<button>` sans classe | `still` (revue par diff dans le lot du Ressort) |

Ancre : passée. Lot L1.

**Marke et Filterchip** — séparent l'étiquette d'état du filtre cliquable (`.wchip` fait les deux ; `.sm-chip`, `.ln-card-tag`, `.tagfn`, `.badge`, `.badge-stumm` doublent). `Marke` (lecture seule) : 22 px, `--r-voll`, 11 px / 600, tons `ok · warn · gefahr · info · neutral` + `voll` (fond plein, `--st-voll-tx`), jamais la couleur seule (un mot ou un Symbol 12 précède) ; sombre : `--st-*-fl` / `--st-*` déjà prouvés 4,5. `Filterchip` (`role="checkbox"`/`"radio"`) : 36 bureau / 44 téléphone, liseré `--linie-stark`, actif = `--akzent-weich` + liseré or + coche 14 + texte `--akzent-tx` (l'or `#B0893C` ne porte jamais de texte), compteur tabulaire à droite ; groupe `Filterleiste` défilable avec fondu. Détection mécanique : `.wchip` avec `onClick` → Filterchip, sans → Marke. États Marke : ruhe ; Filterchip : les huit sauf leer/fehler. Lot L1.

**Reiter · Bereiche · Schalter** — §6.3 ; remplacent `.tabbar`, `.seg2`, `.seg`, `.mod-bereich`, les pilules SMART et les 20 classes privées (`akt-tab`, `ckl-tab`, `bei-seg`, `td-seg`, `pj-tabs`, `pa2-reiter`, `ja-reiter`, `dl-reiter`, `kst-tab`…). `role=tablist`, `aria-selected`, flèches, l'onglet dans l'URL comme aujourd'hui (N1). L'actif a toujours la même forme (trait or) : jamais un aplat navy en Bereich, jamais un or plein hors de la Ressort-Leiste. États : ruhe, hover, aktiv, fokus, inaktiv. Ancres `reiter-<id>`, `<modul>.bereich-<id>`. Lot L3.

**Feld / Formular** — remplace les 7 enveloppes. `<Feld label hinweis fehler pflicht art="text|zahl|datum|monat|wahl|datei|textarea|schalter" einheit inputMode anker>` : label 12 px / 600 `--tx-muted` AU-DESSUS (plus de capitales : réservées aux sourcils et aux titres d'Abschnitt, §8), contrôle 44 px à toute largeur, `--r-s`, liseré `--linie`, fond `--flaeche` (hérité : ivoire en page, blanc en carte), focus = liseré or 1,5 px + anneau, `pflicht` dit (astérisque `--st-gefahr`), `fehler` EN LIGNE sous le champ avec Symbol et `aria-describedby`/`aria-invalid`/`aria-required` (0 aujourd'hui), `hinweis` 12 px. `zahl` = `ZahlFeld` enveloppé, chiffres tabulaires, unité en suffixe interne (« % », « € », « h » : l'unité tombait sous le champ, Q1b/Q3), `inputMode="decimal"` ; les 94 `type="number"` → `zahl` (entiers : `inputMode="numeric"`). `datum`/`monat` = `DatumFeld`/`MonatFeld` enveloppés (04.09 : « rends ça plus premium et plus harmonieux partout où il y a des dates »), calendrier 18 à droite. `wahl` = `JosanWahl` enveloppé (clause 459 : « C trop moche ca » ; API `<select>` conservée ; `optgroup` ajouté pour lever les 4 exceptions du banc `wortlaut-459`). `datei` : zone pointillée 88 px + Knopf. `GeduldigesFeld` reste le champ patient de référence (29.09, 249 : « au lieu d'attendre que l'on finisse d'écrire ») ; `StammTextFeld` et `StabilesFeld` en alias. `<Formular spalten="1|2|3" onSubmit>` : grille → 1 colonne sous 620 px (`@container`), `<form>` réel (Entrée valide un formulaire de texte, JAMAIS une proposition chiffrée : §6.8), le bouton bloqué explique sous le champ et dans son `title` (« le refus s'explique »). Aucun champ ne change de `name/value/onChange` : Feld ne rend que l'enveloppe. États : les huit. Sombre : `--flaeche-tief`, `--linie-weich`, `--tx`. Lot L2.

**Dialog (Modal · Seitenblatt · Blatt · Frage)** — une famille, UN hôte dans `.shell` (comme `FrageHost`/`PhaseCTor`), qui remplace les 31 `modal-bg` et les ≥ 10 familles. `<Dialog art="modal|seitenblatt|blatt|frage" breite="s|m|l" titel aktionen onClose anker>` : `modal` 560 / 760 / 960 px (ex-`.schmal/.mittel/.gross/.modal-weit`), `--r-l`, `--sh-3`, en-tête 56 px avec la croix `Knopf nurSymbol` 44 × 44 nommée « Schließen » (n°411, 28.08 : « partout, à toutes les largeurs »), corps = le conteneur qui défile (92 vh), pied `.m-actions` OBLIGATOIRE et collant (9 modales sur 31 en ont un aujourd'hui), ordre Abbrechen / confirmer identique partout, le destructif à droite en `gefahr` ; `seitenblatt` 480 px à droite au bureau (`--seitenblatt-w`), la liste reste visible derrière (Aufgabe, Fahrzeug, Schicht hors Wochenplan qui garde son tiroir 520, §5.7), Échap ferme ; `blatt` au téléphone : toute modale et tout seitenblatt deviennent une feuille du bas, poignée 36 × 4 px or, 72 vh extensible à 92, zone sûre, `visualViewport` (le clavier Android ne couvre pas le pied) ; `frage` = `Bestaetigen` enveloppé (`lib/frage.js` garde file, promesse et API : 464 appels, 164 bancs ; focus initial sur Annuler, mot de sécurité, `geheimnis` sans Échap ; `C.red` en ligne → `--st-gefahr` ; nouveaux modes `art:'info'` (sans Abbrechen, `gefahr:false` forcé : les 15 « Schließen ») et `auswahl` (JosanWahl dans la boîte) pour absorber les modales ad hoc comme l'Anfrage Kraftstoff `App.jsx:20452`). Commun : voile `color-mix(navy 55 %)`, piège de focus (le code du menu `App.jsx:4105-4118` généralisé), `inert` sur le reste, Échap écouté sur l'élément (pas `window` : deux dialogues empilés ne se ferment plus ensemble), retour du focus à l'ouvreur, `role=dialog aria-modal aria-labelledby` (14 `aria-modal` sur 31 aujourd'hui), UN seul bloc de seuils (620 px) sans `!important`, échelle `--z-*` nommée (8 paliers remplacent 25 valeurs ; `frage` au-dessus de tout voile de contenu : Wortlaut 270 ④). Mouvement : `--tr-ein`, fondu seul sous reduced-motion ; aucun `transform`/`filter` sur un ancêtre (n°301, n°438). Les 10 `confirm/prompt/alert` natifs restants → `frage()`. Les classes `modal-bg/modal/m-x` restent en alias (banc n411 lit `.m-x{`). Lot L3.

**Hinweis** — §6.5. `<Hinweis ton="info|ok|warn|gefahr" titel text tat onTat faltbar offen quelle anker>` : liseré gauche 3 px `--st-<ton>`, fond `--st-<ton>-fl`, Symbol 20, titre 13 / 600, texte 13, `Knopf s` à droite (sous le texte au téléphone), « Quelle : … » en pied (Assistent). Remplace `.hint` (669), `.warn-gross` (22), les bandeaux amber/rouge/beige/bleu. États : ruhe, offen/zu, inaktiv. Lot L2.

**Leer** — `<Leer art="leer|nicht-geladen|nicht-gemessen" symbol grund tat onTat quelle anker>` : bloc centré ≤ 240 px, hauteur fixe ≥ 120 px (la liste ne saute pas), Symbol 32 dans un disque 56 `--flaeche-tief`, titre 15 / 600, `grund` 13 `--tx-muted` OBLIGATOIRE (le banc d26 refuse un Leer sans grund), UN geste or-doux (`Knopf ghost` 44) + lien `still` secondaire : « un vide n'est jamais un cul-de-sac » (n°105). `nicht-geladen` : liseré `--st-warn`, « Erneut laden » (G6 du 30.10 : `null` n'est pas `[]`) ; `nicht-gemessen` : « Quelle schweigt : <quelle> », jamais 0. Remplace `Empty`, `LeerOderFehler`, `KeineWoche`, `LeseFehlerHinweis`, les 15 formes et 62 classes `*-leer`, « Zugriffsprotokoll (0) » (icône seule) et « Abgelegte Abrechnungen (0) » (phrase centrée) sur D14. Les 64 emoji d'illustration → Symbol. Lot L1.

**Symbol** — UN registre au trait : `LinienIcon` (grille 24, trait 1,75-1,8, extrémités rondes, `currentColor`) étendu de 52 à ≈ 90 noms dans `src/bausteine/Symbol/register.js` ; `I.*` (28, `App.jsx:830`) et `DtIcon` (12) ré-exportés en alias ; `<Symbol name groesse="16|20|24|32">`. `zentralen.js` porte déjà `linie` à côté de `ic` : la barre lit déjà le trait. Les emoji → Symbol SEULEMENT aux positions d'icône (`empty-ic`, `ic:`, titres d'Abschnitt via `SecIkone` — 198 déjà faits, 13 bruts —, tuiles, libellés de `<button>` : 413), Ressort par Ressort dans L15-L28 et L13, jamais par un codemod sur 3 335 occurrences (rejeté), jamais dans le chat, le Schwarzes Brett ni un texte saisi ; le contrat « ⏳ vide la pile de toasts » (AUD-D09-304) reste dans l'API, pas dans le rendu. Banc à cliquet : le nombre d'emoji-icônes ne peut que baisser. Le propriétaire : « ça c'est affreux » (03.11, le pied en emoji). Lot L1 (registre), pose par Ressort.

**Zähler** — la pastille de compte : `<Zähler n ton="praesenz|gefahr" quelle anker>` ; `praesenz` = chiffre encre douce sur `--flaeche-tief` (sombre : `#9AA4B2` sur `#232D3A` par jeton), `gefahr` = `--st-gefahr` + `--st-voll-tx` ; le ton est DÉCIDÉ par `lib/zaehler-ton.js` avec une table par Zentrale (Frist < heute ; Schicht unvollständig < 48 h ; kritisch non accusé ; Schein abgelaufen avant Einsatz ; sinon présence) ; source muette → présence + `title` « nicht gemessen » ; `title` nomme ce qui est compté (`zaehlerWort`). Remplace `.mobbar-n`, `.seg-badge`, `.mod-bereich-zahl`, `.ln-bereich-zahl`, les pastilles de la barre (8 Zentralen sur 12 en bordeaux pour 1 comme pour 21, D01), le « 24 » du J sans mot, le « 67 » rouge de la cloche. Le rouge d'imminence MA (`--held-rot`) n'est pas un Zähler. Lot L1 (+ L9 pour la source).

**Skelett** — `<Skelett wie="kennzahl|zeile|tafel|kopf|karte" n>` : même géométrie que ce qu'il remplace (457 ; DESIGN-PREMIUM §5 : « jamais un rond qui tourne »), pulsation d'opacité `--tr-slow` (aucun dégradé neuf : plafond 178), `role=status aria-label="Lädt"`, `aria-busy` sur le conteneur. Remplace les 117 `className="skel…"` en 14 variantes et `koo-skel-kopf`, `mz-zeile-platz`, `vw-skel`. Lot L2.

**Meldung** — le toast, UNE zone : bas-droite (c'est déjà là : `styles.js:171` `bottom:18px; right:18px`), largeur ≤ 420 px, marge droite de 88 px réservée au J (mesuré sur p-lohn : le toast couvrait le J), au-dessus de la barre du pouce et du pad de signature (`--z-toast` < `--z-pad`, B-04 v3), UN visible à la fois, file ≤ 3 ; 4 gabarits par `lib/ton.js` : succès (2 600 ms), refus expliqué (9 000 ms, `role=alert`, geste de sortie « Diagnose öffnen », jamais un code d'erreur : `fehlerKlartext` reste l'unique traducteur), avertissement (7 000), info (`.toast.info` manque aujourd'hui : 4 appels). `pointer-events` rendus au toast (pas à la zone) : croix 44 px, pause au survol/toucher, action facultative « Rückgängig » 10 s (`toast(msg, typ, {aktion})`, signature rétro-compatible : 1 619 appels inchangés ; `TOAST_MS` exporté, banc konf2-s37 ; `useToast()` en contexte pour remplacer le prop drilling, la prop `toast` gardée). Hors ligne : « Stand 08:18 · offline ». La carte d'arrivée de la cloche : une LIGNE de 320 px dockée sous la cloche, 9 s (`RUF_MS`), avec le geste inline, plus jamais un voile sur « Link kopieren » (D01). Téléphone : pleine largeur, 44 px, sous la Kopfleiste. Jamais sur « Senden » ni sur la tabbar MA (EXT-11, bancs ext11 1-2). Lot L3 (Baustein), L11 (cloche).

**Josan-Band** — 56 px au bureau (2 lignes au téléphone, au-dessus de la Daumenleiste), toujours en pied de page (556 ; banc `wortlaut-556` reste vert), `--flaeche-tief`, filet or 2 px : « ● LN abgelehnt — Eskalation · Kaiserslautern Hbf [Öffnen →] · +7 hier › » ; quand rien n'atterrit ici : « Auf diesem Schirm nichts offen · Nächster Schritt : Pflicht nicht gedeckt (BÜ Wiesloch) [Öffnen →] · 24 in deiner Lage » (la phrase-impasse de `df-todos` disparaît, FEHLER 25). Le J ouvre le tiroir = le Stapel de cet écran, puis le tout (`josanZahlHier` inchangé). « Warum ? », « Erledigen », « Später », « Dossier öffnen », « Lage öffnen » restent dans la bande dépliée. Remplace la bande `smart-band-*` actuelle (même ancres `josan-band.*`). Dans le Seitenflügel : en bas du flügel. Lot L11.

**Kasten / Schichtkarte** — §5.5 et §7.3 : le Kasten (quatre zones, trois états par liseré bordeaux / ambre / vert, glyphes de conflit SVG, Sendestand) et sa variante verticale `Schichtkarte` (`mcard` enveloppée, classes et ancres conservées, carte rouge `--held-rot` distinct de `--st-gefahr`, 01.11 : « Heldenkarte wieder rot »). Lots L6 (Kasten) et L12 (Schichtkarte + Aktionsleiste).

Tables de correspondance restantes (lecteur `lesen-modul-schirme`, mesures 5, 12, 13) : `.kf-item/.ln-card/.drow` → `Zeile` ; `.okrow` → `Abschnitt ok` ; `.empty + *-leer` → `Leer` ; `.wchip` → `Marke`/`Filterchip` ; `.seg` → `Schalter`, `.seg2/.tabbar` → `Reiter`, `.mod-bereich` → `Bereiche` ; `.plan-toolbar` → `Werkzeugleiste` ; `.sec` → `Abschnitt` ; `.kpi/Kpi/KpiKachel` → `Kennzahl` ; `.modal-bg/ln-panel/*-schleier/*-blatt/jd-tiroir/mat-sheet` → `Dialog` ; `.hint/.warn-gross` → `Hinweis`/`Fußnote` ; `.inp/.field/.kst-feld/.gf/.st-form` → `Feld` ; `.skel*` → `Skelett` ; `.toast` → `Meldung` ; `.mobbar-n/.seg-badge/*-zahl` → `Zähler`. Chaque alias vit dans `@layer legacy` et tombe quand l'écran qui le cite est migré (cliquet d26).

### 6.7 Le Musterbuch (das Musterbuch)

Le propriétaire ne peut pas juger le raffinement sur 69 écrans ; il le juge UNE fois. Le Musterbuch rend chaque Baustein × variantes × états × clair / sombre côte à côte (`[data-theme]` local) × 1440 / 390 (iframe), depuis `src/bausteine/*/muster.jsx`, chaque muster avec `data-anker="muster-<baustein>-<variante>-<zustand>"`. Il vit dans l'écran **Showroom** (entrée n°60 conservée, groupe TEAM, `App.jsx:3500`) : le fil d'échange de la Disposition qu'il porte aujourd'hui (`ShowroomView`, `App.jsx:6136`, `state:showroom`) reste entier et premier ; le Musterbuch est un Bereich de plus de cet écran (« Showroom › Musterbuch »), chargé en `import()` paresseux : aucun écran retiré, aucun poids ajouté au boot. Captures Playwright (déjà dans le projet : les planches de ce matin) = planches de revue pour le propriétaire ; les MESURES sur le muster (contraste 4,5 par état, 44 px, `:focus-visible`, deux thèmes, `data-anker`) = banc bloquant d26 ; PAS de comparaison pixel bloquante (rejetée : « sécurisée sans être pénible »). Règle : un Baustein n'entre dans un écran qu'après son muster validé ; une dérive se voit ici avant d'être copiée 14 fois. Lot L5a (banc) + chaque lot Baustein livre son `muster.jsx`.

### 6.8 L'Arbeitsvorrat et les pièces du « concept repensé » (der Arbeitsvorrat)

Sur `d-lage.png` une même personne lit 5 · 33 · 24 · 55 · 67 · 8 pour « combien m'attend » ; trois sources dans le code (`startTag.js:110-137`, `Lage.jsx:233`, `entscheidungen.js:1349`) ; un même fait vaut 12 / 13 / 9 / 4 selon l'écran (LN). Le propriétaire, 03.11 : « des dashboards déconnectés de la réalité avec des chiffres qui ne veulent rien dire dans le concret ».

**Arbeitsvorrat** (lot L9). Module pur `src/lib/smart/vorrat.js` : `arbeitsvorrat(profil, welt, {jetzt, aufschuebe, erlaubt, quellen})` → `{ gesamt, rot, jeTuer[view], hier(view), erste, danach[2], vertagt[], stumm[], naechsteFrist }`, calculé une fois par tic de minute (greffé sur `menueTaktFrage`, `App.jsx:4578`) et à chaque geste (mise à jour optimiste immédiate : un « Erinnern » ne reste pas 59 s à 14), fourni par un contexte de coque découpé par tranche (`jeTuer` stable par égalité structurelle, `erste` séparée : pas de re-rendu global). Cité par : la salutation (`gesamt`), les portes de la Lage (`jeTuer[view]` = le chiffre de la pastille du même écran, par construction), la barre (par Zentrale, `gruppenZaehler` inchangé), le J (`hier(view)`), les ModulKopf (anneau), la Koordination. Les sources hors file (messages non lus) GARDENT leur chiffre et le disent en `Herkunft` (« Quelle : Bestätigungen KW 45 · 08:05 ») : aucune règle métier nouvelle dans une refonte front. **Zähler-Bank** : un banc rend Lage + barre + cloche + J + Koordination sur UN `welt` et exige un seul nombre par fait ; les bancs qui lisent les chiffres actuels (`e5-heute-und-antraege-zaehlen-gleich`, n191, agenten-r17, r3638-startseite-warm, design-0311/lage-real) sont repris nommément.

**Nächster Schritt / Stapel** (lot L10). En tête de la Lage (bureau) et « Stapel » au téléphone, SOUS la salutation (01.11 : « l'accueil doit être chaleureux ») : `Karte-Held` (liseré or 3 px, rayon 20, `--sh-2`, pas de halo) : sourcil « NÄCHSTER SCHRITT · 1 von 24 · Sicherheit », le texte de la règle (`--t-titel`), les noms, « Fertig, wenn : … » (`ABSCHLUSS_BEDINGUNG`, `kompass.js:73`), la Frist avec un trait or de 2 px qui se remplit ; à droite UN `Knopf prim` = le geste de la règle ; Später · Mit Grund ablehnen · Delegieren · Dossier öffnen · Schließen en `Knopf still` VISIBLES (pas « ··· » : rejeté) ; « Danach : » deux `Zeile dicht`. Téléphone : pleine largeur, prim 48 px, les still en 44 px sur une rangée, pas de balayage (rejeté). Profil sans Schwerpunkt, file vide ou nicht gemessen : « Alles erledigt — nächste Frist … » (`naechsteFrist`) ou « Nichts gemessen für dein Profil » + ce que la Lage montre déjà ; jamais une carte vide. Concurrence : « Übernommen von Thierry · 08:12 » sur la ligne (lecture de `uebernahmeAufgabe`, `entscheidungen.js:1392`). Les ancres `start.*` restent, `start.naechster-schritt.*` s'ajoutent.

**REGEL_GESTE, tranche minimale** (lot L11). `src/lib/smart/gesten.js` : règle → `{ verb, art: inline|tuer, felder, recht, tuer }`. L'ingénieur l'a mesuré « très grand » (12 handlers × 6 surfaces dans la fermeture d'`App.jsx`, pas de garde d'écriture générique) : le socle ne porte que les QUATRE gestes que la cloche sait déjà exécuter (`bestaetigen / ablehnen / snooze / antworten`, `notifications/logic.js aktionenFuer`, `NotificationBell.jsx:142-160`) + « Öffnen → » avec ancre pour toute autre règle ; les gestes inline de Ressort (Freigeben 24,80 €, Zuordnen, Ausgabe buchen, Dokument anfordern…) arrivent un par un dans L15-L28, chacun par la porte d'écriture EXISTANTE de son module (même RPC, mêmes gardes), jamais un chemin neuf. Feuille de confirmation en UNE étape (`Dialog blatt`/popover 360 px ancré à la ligne), préremplie, « Vorschlag · Quelle : Wochenplan » (`Feld` en état `vorschlag` : souligné or pointillé, taper remplace et l'étiquette devient « Manuell ») ; **Entrée ne valide PAS une proposition chiffrée** (montant, période, affectation) : il faut le bouton. Hors ligne : le geste entre dans la file existante (`wartetInSchlange`), la ligne montre « ausstehend ».

**Später / Ablehnen** (lot L11). Une seule feuille `SpaeterBlatt` pour Später · Vertagen · Erinnerung · Frist verlegen (quatre libellés conservés) : « Bis wann ? » Heute 17:00 · Morgen 08:00 · Montag · Datum… ; « Warum ? » obligatoire, quatre raisons de maison en Filterchips (« Wartet auf Rückmeldung », « Unterlage/Material unterwegs », « Nicht meine Zuständigkeit → Delegieren », « Anderer Grund ») ; pied `prim ton=tinte` « Vertagen » + `still` « Abbrechen » ; « Ablehnen » = même feuille sans date, la ligne reste avec `Marke neutral` « abgelehnt ×1 · Grund › » ; sous Deine Aufgaben : « Vertagt (2) · kommt am 06.11. 08:00 zurück » ; retour anticipé visible : « Zurück : der Sachverhalt hat sich geändert » (`faktHatSichGeaendert`, `kompass.js:285`). Données inchangées (`aufschuebe`, `AUFSCHUB_ART`, `abdruck`).

**La cloche à deux onglets** (lot L11, Q13). Panneau `Dialog seitenblatt` 380 px × min(70 vh, 640 px), en-tête collé, défilement intérieur (457) : `Reiter` « Zu erledigen (n) » (lignes `Zeile` avec le geste de la tranche minimale et « Erinnerung » = SpaeterBlatt) et « Infos (m) » (groupées par jour, « Alle gelesen », filtre Tag/Woche/Monat existants). La pastille = `Zähler` « Zu erledigen » (or sur navy), rouge seulement si un kritisch attend l'accusé ; l'infobulle montre les deux nombres (« 12 zu erledigen · 55 ungelesen ») ; `zaehleUngelesen` reste l'autorité des non-lus (`logic.js:459`, bancs n191/agenten-r17 repris). Arrivée = la ligne de 320 px (Meldung).

**Les portes mènent à la ligne** (lot L10 + coque). Chaque tâche porte `{view, anker, id}` (`zielMitAnker`, `koordination/sichten.js`) : défilement jusqu'à la `Zeile` (`scroll-margin-top: var(--kopf-stack)`), anneau or `--akzent-weich` qui respire UNE fois (420 ms ; reduced-motion : anneau fixe 2 s), focus sur le geste de la ligne ; le fil reçoit la chose (« Kommunikation › Bestätigungen › KW 45 › Timon Neuber ») ; « Aufgabe 1/24 ‹ › » (44 px) dans la Kopfleiste quand on avance dans le Stapel (pas d'Alt+lettre : rejeté ; le pas-à-pas prend « G » puis lettre, N5) ; groupe « Nächste Schritte » en tête de Ctrl+K. Au téléphone la ligne se place au tiers de l'écran.

**Entscheidungen en carte-ligne premium** (lot L10 / Koordination). Conteneur à hauteur fixe + défilement (457), une ligne = un fait en `Zeile premium` 72 px : point de gravité 8 px, le fait 15 / 600 + les noms 12 `--tx-muted` sur deux rangées typographiques, Frist (ou « Keine Frist bekannt » en italique gris), Verantwortlich ; UN geste `prim ton=tinte` + les quatre autres (Öffnen · Übernehmen · Delegieren · Schließen · Dossier öffnen) en `Knopf still` visibles ; dépliage sur place (ursache, « Fertig, wenn », Schichten concernées) ; filtres inchangés (Alle · Kritisch · Meine · Qualität · nicht gemessen) ; « nicht gemessen » en groupe replié en fin avec le mot visible ; « Vollzugriff » reste. PAS un tableur (rejeté : six colonnes au cordeau). Clavier : Tab / flèches / Entrée / Échap seulement (J/K/O/S retirés). Ancres `entscheidung.*` conservées. Remplace les cartes de 330 px (19 faits ≈ 6 300 px, D01).

**Les moments du jour** (lot L10). `lib/smart/moment.js` : `tagesphase(jetzt, vorrat)`, lecture seule, jamais une écriture (« Tag abschließen » rejeté). Morgen (05-11 h), quand rien n'est rouge : brief de 3 lignes sous la salutation (« Heute : 4 Leute auf 4 Baustellen, erster Beginn 05:00 · Fällig bis heute : 6 · Gestern vertagt auf heute : 2 ») puis la carte ; Tag : la carte ; Feierabend (≥ 17 h ou file du jour vide) : `Abschnitt ok` vert calme « Heute erledigt : … (ou nicht gemessen) · Morgen wartet : 3 — erste Frist 08:00 » ; vendredi : « Die Woche ist geschafft » avec trois chiffres réels ; file lue et vide : « Alles erledigt — nächste Frist … » ; MA équipe de nuit : le moment se calcule sur la Schicht (`billetPhase.js`), pas sur l'horloge ; anniversaire : `Karte` ivoire filet or + « Danke ». Aucun confetti, aucune série, aucun compte à rebours culpabilisant ; désactivable dans Mein Konto › Anzeige. Verset du jour : Q11 seulement.

### 6.9 Récapitulatif : Baustein → lot → bancs touchés

| Baustein | Remplace (volume) | Lot (§12) | Bancs à réviser nommément | Coût |
| --- | --- | --- | --- | --- |
| Knopf | 20 classes, 36 variantes, 238 sans classe | L1 | `n411` (`.m-x`), 53 bancs `44px/--tap`, 17 `focus-visible`, compteurs p2 | moyen |
| Marke · Filterchip | `.wchip` 654, 35 classes chip | L1 | `v10.oeil-*` (contrastes `--st-*`) | petit |
| Symbol + registre | 3 jeux, 3 335 emoji (positions d'icône seulement) | L1 (registre), L13 + L15-L28 (pose) | AUD-D09-304 (⏳), `SecIkone` 72 fichiers, cliquet emoji-icônes | moyen |
| Leer | 15 formes, 62 `*-leer`, 219 `empty` | L1 | G6 `LeseFehler`, n°105 | petit |
| Zähler + `lib/zaehler-ton.js` | pastilles barre / Daumenleiste / Bereiche / cloche / J | L1 (+ L9) | `harmonie-mobbar`, n191, agenten-r17, Zähler-Bank (neuf) | petit |
| Kennzahl | 7 `Kpi`, 58 `.kpi`, `KpiKachel` | L2 | `design-0311/lage-real`, `r3638-startseite-warm`, Falz | petit |
| Abschnitt · Karte · Karte-Held | 7 `Sec`, 228 copies, 1 342 `.sec`, `.okrow`, `.card` | L2 | `ln-navigation-bleibt-fest`, bancs lisant `.sec-t` (ZentraleBand), 13 bancs `hint` (ⓘ) | moyen |
| Zeile | `.kf-item` 744, `.drow` 101, `.ln-card` | L2 | bancs des listes LN/Unterkunft/Koordination (`data-anker` par ligne) | moyen |
| Hinweis · Fußnote | `.hint` 669, `.warn-gross` 22 | L2 (Baustein), L15-L28 (102 d'App.jsx) | 13 bancs `hint` | moyen |
| Feld · Formular | 7 enveloppes, 94 `type=number`, 11 `<select>` | L2 | `wortlaut-459` (plafond 4 → 0), AUD-D09-301, 249 | moyen |
| Skelett | 117 `skel`, 14 variantes | L2 | `aria-busy`/`role=status` existants | petit |
| Tafel | 148 `.tbl`, 84 `.table-scroll`, 84 `.tbl-karten`, 144 `.slice(0,` | L3 | ≈ 30 bancs `max-height/457` (inchangés : `neben`), Falz (0 imbriqué), impression (neuf) | grand |
| Reiter · Bereiche · Schalter | 5 grammaires, 20 classes privées, `LnBereiche` | L3 | `kraftstoff-bereiche`, `ln-navigation-bleibt-fest`, N1 (onglet dans l'URL) | moyen |
| Dialog (Modal · Seitenblatt · Blatt · Frage) | 31 `modal-bg`, ≥ 10 familles, 25 `z-index`, 4 blocs `@media` | L3 | 164 bancs `Bestaetigen/frage`, `die-frage-ueber-dem-schleier`, n194, n340, n411, `ext11` 1-2, B-04 v3 | grand |
| Werkzeugleiste | `.plan-toolbar`, 6 barres privées, tuiles Bereiche | L3 | `wochenplan-schirm-bank.mjs` (pas de ⋯ au bureau), `agenten-responsive-shell` | moyen |
| Meldung | `.toast` (3 définitions), carte d'arrivée | L3 (+ L11) | 30 bancs `TOAST_MS/.toast`, konf2-s37, `ext11`, `signatur-quer` | moyen |
| Kopfzeile | tête du ModulKopf, titres bruts, 3 copies du nom | L3 (Baustein), L15-L28 | `agenten-responsive-shell` (titre), 24 bancs « PLANUNG › » (via Kopfleiste) | petit |
| Ressort-Leiste · ModulKopf 72 | scène 240 px, mode compact blanc, scène de module 167-211 | L4 | `ui-bilanz-qm-breite`, bancs `zentrale.*`, 7 montages ModulKopf | moyen |
| Josan-Band | bande `smart-band-*`, phrase-impasse | L11 | `wortlaut-556` (reste vert), `smart-band-*` | petit |
| Kasten | `.wm-card` (hauteur fixe, lilas Zwilling) | L6 | `wochenplan-schirm-bank.mjs` (y première case), bancs 374 | grand |
| Schichtkarte + Aktionsleiste | `mcard` | L12 | `r3637-ma-plan-schirm`, `design-0311/ma-plan-design`, `hotfix-0311-ma-woche` | moyen |
| Musterbuch | — (Bereich neuf du Showroom) | L5a + chaque lot | d26 (neuf), `messen.cjs` étendu | moyen |
| Arbeitsvorrat · Nächster Schritt · SpaeterBlatt · cloche · moments | compteurs ad hoc, cartes Entscheidungen 330 px, 4 vocabulaires de report | L9, L10, L11 | Zähler-Bank (neuf), `e5-heute-und-antraege-zaehlen-gleich`, n191, agenten-r17, `r3638-startseite-warm`, `design-0311/lage-real` | moyen / grand |

Deux fenêtres n'écrivent jamais le même dossier `src/bausteine/<Name>/` ; un Baustein partagé par ≥ 2 chunks tombe dans `geteilt` (1,2 Mo) tant que `scripts/lib/chunk-plan.mjs` ne déclare pas un groupe `bausteine` : L0 le déclare avant L1, et le budget de 600 Ko gz au premier clic (§9) est mesuré à chaque train.


## 7 L'app Mitarbeiter (die Mitarbeiter-App)

Quatre-vingt-six salariés ne voient Josan Cockpit qu'à 390 px de large, souvent avec des gants, au soleil, sans réseau. L'app Mitarbeiter est, dans le fond, celle qui est le plus « dans le sens » du propriétaire : la tête bleu nuit, la carte rouge de la prochaine Schicht, les cartes verticales, « Deine Woche », le Notfall, les réponses Bestätigen · Noch unsicher · Ablehnen. Elle est additive : douze blocs sur Heute, vingt et un contrôles sur une carte de Schicht, seize sections sur Profil, neuf tuiles emoji sur Anträge, cinq couches CSS pour la même carte, et 2 Mo de JavaScript avant le premier clic. Ce chapitre ne retire rien : il ordonne, il replie, il colle au pouce ce qui se fait tous les jours, et il nomme pour chaque geste d'aujourd'hui sa place de demain.

### 7.1 Ce qui existe, mesuré

| Pièce | Fait mesuré | Où |
| --- | --- | --- |
| Sept onglets | Heute · Plan · Stunden · Chat · Material · Anträge · Profil, déclarés trois fois sans import (`maSchale.js:13`, `adresse.js:217`, `App.jsx:19871`), un banc compare les trois ; adresse `/ma/<tab>` ; départ `/ma/plan` (`MA_START_REITER`, 03.11, 05.11) | `src/ma/maSchale.js`, `lib/navigation/adresse.js:211-235`, `lib/maStartPlan.js` |
| Barre du bas | `.tabbar` fixée, 7 boutons de 55 px à 390 px, libellé `--fs-xxs` en 800, ellipse autorisée (`styles.js:4147`), `fs-3xs` sous 390 (`styles.js:4015`) ; au bureau ≥ 900 px elle reste EN BAS, couleurs en dur `#667386` / `#775A20` (`styles.js:4146-4156`) ; 72 règles `.tabbar` + 13 dans `maPremium.js` | `App.jsx:19870-19875`, `styles.js:804-807` |
| Kopf `.mahead` | ≈ 66 px : LogoChip 24, salutation selon l'heure (Wortlaut 444) + nom + « Josan-Bahnbetrieb », à droite Tutorial, Suchen (Ctrl/Cmd+K), NotificationBell, Avatar 36, sortie ; fond navy en dégradé hex (`styles.js:3554`) ; le prénom est écrit deux fois (Kopf puis H1 de Heute) | `App.jsx:19793-19864` |
| Heute | 12 blocs empilés, 3 447 px à 390 px : prochaine Schicht (carte ivoire filet or), Jetzt zu tun (ne compte que Dokumente 3 et LN 2), Deine nächsten 7 Tage, invitation Push, Deine Lage, carte Unterwegs, Zur Unterschrift (3 boutons or), Aushänge (2), Frage an Josan, Abweichung melden, le cadre rouge « LEISTUNGSNACHWEIS FEHLT (2) » à ≈ 86 % de la page, Antrag en attente ; 5 aplats or sur une page | `App.jsx:19922-19963`, `LageMitarbeiter.jsx:117-262`, planche MA1 |
| Plan | 10 blocs avant les cartes : `.ma-week` (KW), `MaWocheKalender` « Deine Woche » + une action, Zeiterfassung sakra, Heldenkarte rouge + compte à rebours, Erinnerungen & Anfahrt (Wecker en or plein), Freie Tage, ligne LN, GanzeWocheLeiste, compteur, cartes de jour (repliées sauf aujourd'hui), barre d'état, Notfall en fin ; une carte de jour ≈ 260 px, la semaine ≈ 3 écrans | `App.jsx:20492-21221` (729 lignes, 36 % de commentaires) |
| Carte de Schicht `.mcard` | 12 `<button>` + 4 liens + 2 inputs + 1 case dans App.jsx, plus 6 boutons (3 visibles) dans `SchichtBestaetigung` : ≈ 21 contrôles au même rang pour un Sakra aujourd'hui avec deux collègues | `App.jsx:20900-21131`, `SchichtBestaetigung.jsx:99-176` |
| Profil | 16 sections (12 `<Sec>` + Fahrzeug, Unterkunft, Fahrgemeinschaft, MeineUnterschriften), 14 boutons, 9 inputs, 5 617 px ; `MaFahrzeugPanel` monté sur TOUS les onglets (`App.jsx:20036`) ; Josan folgen en couleurs Facebook / Instagram / TikTok (`.soc-fb` `styles.js:2007`) | `App.jsx:21562-21869`, `20087-20492` |
| Anträge | 9 tuiles `.antr-btns.four` à emoji (Kraftstoff, Leistungsnachweise si Sakra, Urlaub, Krankmeldung, Gespräch, Sonstiger Antrag, Schicht-Tausch, Vorschuss, Check-in) + 2 listes + MaStellungnahme + MaNkErklaerungen ; `AntragModal` = 6 formulaires en un composant de 221 lignes | `App.jsx:21467-21562`, `21911-22132` |
| Stunden · Chat · Material | Stunden : carte navy 27:00 h, segment Tag/Woche/Monat, puis un paragraphe de 5 lignes avant la première donnée ; aucune saisie (n°303 ⑳). Chat : Schichten / Disposition, Schwarzes Brett « gelesen & verstanden ». Material : quatre compteurs à « 0 » sur 110 px | `App.jsx:21221-21467`, `MaterialMaBereich.jsx`, planche MA1 |
| Feuilles CSS | `.mcard` écrite en quatre couches (`styles.js:837, 1324`, bloc 444 `19527-19730`, `ma-start.js` 79 règles, `maPlanFein.js` 98 règles) ; `MA_START_CSS` en TÊTE de `QUALITAET_CSS` (`qualitaet.js:21`), `maPlanFein` en fin (`:178`) ; 109 emoji et 80 `style={{` dans la zone MA ; `.next-card`, `.notfall`, `.btn-problem` en hex (`styles.js:810-812, 1200, 1609`) | `src/styles/qualitaet.js`, rapport lesen-mitarbeiter-app mesures 12-19 |
| Boot | 28.10, 390 px, CPU ×4, Slow 4G : 14 407 ms à froid, 2 104 Ko gz, chunk `geteilt` ≈ 1,2 Mo gz (9,3 s) ; chaîne « bedienbar » 5 068 ms (`PERF-BOOT-MESSUNG.json:4443`) ; `MaSchlank` 2 194 ms (29.10) mais `ma_schlank` AUS en prod (`lib/maSchlank.js:17-22`, décision #20) ; prod 01.11 : « Boot 12-20 s, Plan kalt 6-7 s » | `scripts/r355/ma-boot-bank.mjs:6-10` |
| Hors ligne | 13 occurrences `wartetInSchlange` / `rueckmeldung` ; la file n'est annoncée que par toast et par `UnterwegsLeiste` dans la Sakra-Mappe ; le manifeste PWA porte UN raccourci (Glocke) | `App.jsx:20760`, `public/manifest.webmanifest:41` |

Les ordres qui gouvernent cet écran, mot pour mot :

| Date | Mot pour mot | Ce qu'il impose |
| --- | --- | --- |
| 07.10 | « lorsque quelqu'un ouvre une session et est inactif pendant 25 min, la session se déconnecte automatiquement » | `SitzungsWache` reste dans la coque MA |
| 08.10 (447) | « même l'app mitarbeiter sur mobile est trop touffu… c'est à redesigner… mm version desktop » | moins de blocs au même rang ; le bureau n'est pas un téléphone élargi |
| 30.10 | « Wenn der Mitarbeiter seine App öffnet, ist das erste Fenster der Plan, mit der aktuellen KW, und die Baustelle des Tages steht im Vordergrund » | départ sur le Plan |
| 31.10 | « zuerst der Plan, dann knappe Hinweise » | les hinweise après les cartes |
| 01.11 | « où est le rouge » ; « Heldenkarte wieder rot » | la carte de la prochaine Schicht est rouge |
| 01.11 | « en vertical c'était mieux » | cartes de jour l'une sous l'autre |
| 01.11 | « il doit pouvoir voir tout son plan d'un coup d'œil. Il ne doit pas trop scroller » | la semaine visible sans défiler |
| 01.11 (556) | « Josan ne doit jamais être en début de page. Jamais » | bande Josan en fin d'onglet |
| 01.11 | « mets Leistungsnachweis fehlt en bas des Freie Tage » | ordre LN après Freie Tage |
| 03.11 | « quand le collaborateur ouvre l'application, il doit directement tomber sur son planning… voir rapidement tout son planning de la semaine. Et il doit être invité à Bestätigen… à la prochaine action » | « Deine Woche » en tête du Plan, UNE action |
| 03.11 | « bandeau + Ganze Woche bestätigen + barre collante — doublon » | un seul « Wochenplan bestätigen » |
| 03.11 | « on ne doit pas pouvoir confirmer un planning qui est déjà dans le passé » | `naechsteAktion` compte « vorbei » |
| 03.11 | « Regarde comment tout est grossier et mal aligné… on doit facilement se repérer » ; « tout le profil du Mitarbeiter haut de gamme » | icônes au trait, Profil ordonné |
| 05.11 | « force toujours la première ouverture de l'application à l'accueil » | reconnexion → `/ma/plan` |

### 7.2 Ce qui ne bouge pas

Les sept onglets, leurs identifiants, leurs mots et leur ordre (n°60) ; la barre du bas à sept cases ; la carte rouge « Nächste Schicht » et les cartes verticales (01.11) ; le départ sur `/ma/plan` (03.11, 05.11 : l'onglet de départ a changé trois fois en quatre jours, ce concept ne le touche pas) ; les 31 ancres de la zone MA (liste du rapport lesen-mitarbeiter-app, contraintes) ; les classes lues par les bancs (`.mcard` avec `id="mcard-<block>-<tag>"`, `.mdays`, `.mcard-flash`, `.wecker-row` / `.btn-ics` / `.btn-notif` / `.autochip`, `.frei-strip`, `.cbar`, `.warn-gross`, `.bst-*`, `.antr-btns.four`, `.tabbar` / `.tab-badge`, `.jd-band-ende`, `.mwk-*`, `.sx-*`) ; `SitzungsWache` 25 min ; `planFokusScharf` (la carte du jour roule en vue, 60 s de garde) ; la cloche qui ouvre l'onglet, le Bereich et déplie la Schicht (`schichtZiel`) ; `?mat=` et `?fz=` ; la fenêtre « Willkommen » (Geburtstag, Notfallkontakt, « Später einrichten ») ; le vœu d'anniversaire.

Les gardes métier qui vivent dans le rendu et que la couche neuve enveloppe sans les toucher : `selbstAntwortErlaubt` (après la fin de la Schicht seule l'Einsatzleitung confirme ; `SPERRE.vorbei` reste affiché avec son cadenas) ; le motif obligatoire au refus (`ablehnungGrundFehler`, bouton « Ablehnen » visible mais inerte tant que le Grund manque, `SchichtBestaetigung.jsx:156-163`) ; le verrou synchrone n°118 (`bstLaufend`, `App.jsx:20680-20708`) ; mois clos → Klärung (S20, `ma-ln-monat-zu`) ; les gardes S23 / S25 / S37 des Anträge (`App.jsx:19675-19770`) ; LN en PDF seul (`DatumFeld`, `App.jsx:21115`) ; le Sakra seul dépose le LN sauf équipe sans Sakra ; le contenu de la carte selon Wortlaut 552 / 554 (matériel, voiture, équipe par nom et fonction, `MaSchichtInfo`) ; `nurLesen` / `viewAsMa` : tout visible, tout inerte, avec le mot `MA_ANSICHT_SPERRWORT` (`roles.js:786`, n°303, Wortlaut 162) — et cela vaut pour chaque pièce neuve de ce chapitre (Aktionsleiste, Blatt, bouclier Notfall : le bouton existe, il porte le mot en `title`, il n'écrit rien).

### 7.3 Le Kopf MA (56 px) et le bouclier Notfall

**Problème mesuré.** Le Kopf fait ≈ 66 px et redit le prénom que le H1 de Heute dit déjà (`LageMitarbeiter.jsx:174`) ; cinq boutons ronds identiques à droite ; le bloc Notfall (112, Standort) est en FIN de l'onglet Plan (`App.jsx:21096`), après toutes les cartes de la semaine : l'urgence demande un défilement complet.

**Forme (téléphone 390, clair).** Une bande navy `#0C1826` de 56 px + zone sûre, grille `[auto | 1fr | 4 × 44]` : à gauche le logo 24 px (la mention « Josan-Bahnbetrieb » en `alt` et `title`), puis deux lignes de texte : sourcil « Do 5. Nov · KW 45 » 11 px / 600 / capitales espacées en or de nuit `#D4BC85`, le nom 15 px / 600 ivoire sur UNE ligne (ellipse avec `title` si un nom long l'exige). À droite quatre cibles de 44 px, icônes au trait 22 px ivoire : **Notfall** (bouclier), **Glocke** (la cloche d'aujourd'hui, avec son chiffre = ses devoirs, Q13), **Suchen** (`MaSearch`, Ctrl/Cmd+K), **Abmelden**. La salutation ne vit qu'une fois, dans le H1 de Heute (§7.4). L'anneau « 0/3 » du Kopf devient la pastille d'état sous le titre de Heute (« 0 von 3 bestätigt ») et la ligne « KW 45 · 6 Schichten · 51:00 h » de « Deine Woche » dans le Plan. L'avatar 36 px du Kopf vit dans Profil › Ich (le Profilfoto y est déjà). Le bouton **Tutorial** (ancre `ma-tutorial`, Wortlaut 346 / 364) garde son geste, son ancre et son handler : il devient la première ligne de Profil › App (§7.8), 44 px, visible sans dépliage. `TutorialAnstoss` (K16, drapeau fermé) reste monté. Sombre : bande `#0C1826`, liseré bas `#3A4656`, texte ivoire, or de nuit. Bureau ≥ 1020 : le même Kopf, sans la bande (le rail de §7.12 le porte).

**Le bouclier Notfall.** Au repos : bouclier au trait ivoire, jamais rouge (le calme). Appui : un Blatt (§7.11) à tête bordeaux `--st-gefahr` texte ivoire, titre « Notfall », corps : « 112 anrufen » (bouton 56 px plein bordeaux, le seul aplat de la feuille, **double appui** : le premier écrit « Wirklich anrufen ? », le second compose `tel:112`), « Standort an Josan senden » (le `maMeldungSenden` existant), « Notfallkontakt anrufen » (`me.notfallTel`, `tel:`), « Ansprechpartner der Schicht » (`sm.ap` de la Schicht en cours ou de la prochaine, « nicht gemessen » si aucune), la ligne « Einsatzleitung » avec son numéro. **Le bloc Notfall actuel reste en pied du Plan** (`data-anker="mitarbeiter-notfall"`, même composant rendu deux fois). Le `.notfall` en hex `#FDF0EE` (`styles.js:1609`) est neutralisé par la couche neuve au profit de `--st-gefahr-fl`. En `nurLesen` : les quatre lignes sont visibles, « 112 anrufen » reste actif (un appel n'écrit rien), « Standort senden » est inerte avec le mot.

| Geste d'aujourd'hui | Où il va |
| --- | --- |
| Salutation « Guten Morgen » du Kopf (`.ma-gruss`) | H1 de Heute, classe `.ma-gruss` conservée sur le H1 (banc wortlaut-444) |
| « Josan-Bahnbetrieb » (`.ma-sub`) | `alt` / `title` du logo |
| Tutorial (🎓) | Profil › App, première ligne, même ancre |
| Avatar 36 | Profil › Ich |
| Anneau 0/3 | pastille sous le titre de Heute + tête de « Deine Woche » |
| Suchen, Glocke, Abmelden | restent dans le Kopf, 44 px |
| Notfall (bas du Plan) | reste + bouclier dans le Kopf |

Coût : moyen (Kopf) + petit (Notfall). Lot L12. Mot servi : « on doit facilement se repérer » (03.11), « rassurante » (453).

### 7.4 Heute, dans l'ordre fixé

**Problème mesuré.** 3 447 px, douze blocs au même rang ; « Jetzt zu tun » compte 2 devoirs sur 5 ; le cadre rouge « LEISTUNGSNACHWEIS FEHLT » est à 86 % de la page (après 4 écrans de 844 px au téléphone) ; trois boutons or « Öffnen und unterschreiben » empilés + « Benachrichtigungen aktivieren » + « Abweichung melden » = cinq aplats or ; la fenêtre « Willkommen » couvre le premier écran.

**Forme (390, de haut en bas).**

| Rangée | Hauteur | Contenu | Ce qu'il remplace |
| --- | --- | --- | --- |
| Salutation | 2 lignes, ≈ 96 px | H1 « Guten Morgen, Fabian » 26 px dans l'échelle `--fs-*` (jamais une valeur libre), graisse 800 ; dessous « Donnerstag, 5. November · KW 45 · Stand 08:18 » 12 px `--tx-muted` ; la pastille d'état « 0 von 3 bestätigt » | la salutation du Kopf + le `.sx-gruss` + « Aktualisiert 08:18 » |
| Nächste Schicht | ≈ 200 px | LA carte rouge (§7.6, variante Held) : la règle existante de `ma-start.js:355-362` — rouge si heute / morgen, bernstein à 2-3 jours, navy ensuite — s'applique ICI aussi (aujourd'hui Heute montre une carte ivoire pendant que le Plan montre la même Schicht en rouge : deux dessins pour un fait) ; « Bestätigt » en pastille, « Im Plan ansehen → » en lien texte, le compte à rebours `maCountdown` | la carte ivoire `sx-*` de `LageMitarbeiter` |
| Jetzt zu tun (5) | lignes de 56 px | TOUS ses devoirs, triés rouge → jaune → info : « Leistungsnachweis fehlt · Karlsruhe Gbf 26.10. · Speyer Bf 03.11. » [Hochladen] en or — le SEUL bouton or de l'onglet ; « Dokumente unterschreiben 3 » [Jetzt unterschreiben] sombre (séquence : un document après l'autre, `ma-dokument-tor`) ; « Aushänge lesen 2 » [Lesen] ; « Antrag Schicht-Tausch wartet › » ; chaque ligne se déplie : le texte du cadre rouge actuel (`MaGrosseWarnung`, `role="alert"`, classe `.warn-gross` conservée sur la première ligne) vit dans le dépliage de la ligne LN ; les trois documents avec leur « Öffnen » en ghost dans le dépliage de la ligne Dokumente | « Jetzt zu tun 2 », « Zur Unterschrift (3) », « Aushänge zu bestätigen (2) », « Leistungsnachweis fehlt », « Antrag wartet » |
| Deine nächsten 7 Tage | ≈ 120 px | la mini-semaine `MaWocheKalender` (composant PARTAGÉ avec le Plan, même `wochenBlickTage`), appui sur un jour = Plan, carte du jour | la liste « Deine nächsten 7 Tage » |
| Deine Lage | 44 px repliée | le `<details>` existant (horizons, dimensions) | inchangé |
| Sakra-Mappe | 44 px repliée + bande Unterwegs 36 px | les dix sections dans le dépliage ; la bande « Heute 05.11 · Unterwegs · Mit Netz · Jetzt übertragen » reste visible sous la tête | inchangé |
| Frage an Josan | 44 px | le champ `AssistentFrage` | inchangé, jamais plus haut (556) |
| Abweichung melden | 44 px, ghost | `MaAbweichungMelden` | plus en or |
| Invitation Push | EN DERNIER | `PushEinladung` inchangée (« Später » 14 jours) ; Q9 : en Blatt après le premier geste réussi | la bannière avant le prénom |
| Bande Josan | `.jd-band-ende` | inchangée | 556 |

Première donnée (la carte) à ≈ 96 + 16 = 112 px sous le Kopf, soit y ≈ 170 px : banc Falz ≤ 420. La fenêtre « Willkommen » reste (onboarding voulu) ; elle s'ouvre après que le premier devoir a été vu, une fois par appareil (`geraeteSpeicher`), « Später einrichten » conservé. Le soir (≥ 17 h ou file vide), la ligne sous le H1 devient l'okrow calme du §8 : « Morgen : Neustadt 08:00 — guten Abend, Fabian » ; équipe de nuit : le moment se calcule sur la Schicht, pas sur l'horloge. Anniversaire : carte ivoire filet or avec « Danke », à la place de la fenêtre modale pour les années suivantes (la première fois reste la fenêtre, parce que Geburtstag et Notfallkontakt y sont saisis). Sombre : cartes `#1B222D`, carte rouge en sa teinte de nuit existante (`styles.js:1683-1693`, portée en jeton par L0), or de nuit pour le seul bouton or. Coût : moyen. Lot L12. Mots servis : « L'accueil doit être chaleureux… trop morose » (01.11), « où est le rouge » (01.11), « une couleur forte… à première vue d'œil » (374).

### 7.5 Plan

**Problème mesuré.** Dix blocs avant les cartes ; la carte rouge, le Wecker en or plein, Push, Freie Tage et la ligne LN précèdent les jours ; une carte de jour ≈ 260 px ; la semaine demande ≈ 3 écrans (planche MA1, `ma-plan.png`) alors que l'ordre est « voir tout son plan d'un coup d'œil, ne pas trop scroller ».

**Forme (390, de haut en bas).**

| Rangée | Hauteur | Contenu |
| --- | --- | --- |
| Zeitwahl | 44 px | « ‹ KW 45 · 02.11-08.11 › », le `WeekPicker` existant dans un segment 36 px ; « 6 Einsätze · 51:00 h » passe dans la tête de « Deine Woche » |
| **Deine Woche** (collante) | 120 px | `MaWocheKalender` : titre « Deine Woche » + « KW 45 · 6 Schichten · 51:00 h » ; sept pastilles de jour (jour, date, heure de début, points d'état, aujourd'hui en or) ; `position: sticky; top: 56px`, fond opaque (banc `maapp-sticky-opaque`) ; appui = la carte du jour défile en vue (`onTag` existant) |
| Ligne d'action | 44 px | UNE seule : `naechsteAktion` (bestaetigen / gesperrt / geaendert / ok / vorbei / leer, `maPlanLogik.js:60-75`) avec son bouton `mwk-cta` ; « Alle 2 bestätigen » = `wocheOk` ; la `.cbar` reste une ligne d'état seule (03.11 : pas de doublon) |
| Carte rouge | ≈ 200 px | « Morgen · Nächste Schicht · in 23 Std 41 Min », Baustelle, heure, fonction, Treffpunkt + Route, Bereitlegen (PSA) : la Schichtkarte en variante Held (§7.6), `.next-card` conservée ; « Noch keine neue Schicht geplant » si rien (`ma-plan-keine-naechste`) |
| Zeiterfassung sakra | si Sakra aujourd'hui | inchangée, sous la carte rouge |
| Cartes de jour | 72 / 36 / ≈ 220 px | `.mdays` : l'une sous l'autre (01.11) ; aujourd'hui et demain dépliées (`mcAuf` par défaut), le passé replié en 72 px (date, Baustelle, heure, pastille d'état), les jours libres en lignes de 36 px « Sa 07 · frei » (`MaFreieTage` reste aussi comme ligne, voir dessous) |
| Erinnerungen & Anfahrt | 3 × 44 px | `MaErinnerungen` : Wecker laden (.ics), Push aufs Handy, Fahrzeug · Start — trois lignes GHOST (icône au trait 16, texte, chevron), plus d'or plein répété ; classes `.wecker-row` / `.btn-ics` / `.btn-notif` / `.autochip` conservées, ancre `ma-plan.push` conservée |
| Freie Tage | 36 px | `MaFreieTage` (`.frei-strip`), inchangée |
| LN fehlt · Tankbeleg fehlt | 44 px par ligne | `MaLnZeile` (`ma-plan-ln-zeile`, `ma-plan-beleg-zeile`), après Freie Tage (01.11) |
| Josan | replié | `.jd-band-ende` (556) |
| Notfall | pied | `.notfall` inchangé, `mitarbeiter-notfall` |

Le bilan en hauteur pour KW 45 de Fabian (MA1 : Mo, Di passés, Mi libre, Do aujourd'hui libre, Fr, Sa planifiés, So libre) : 56 + 44 + 120 + 44 + 200 + (2 × 72) + (3 × 36) + 220 (Fr, prochaine, dépliée) + 72 (Sa) = 1 004 px : toute la semaine en moins d'un écran et demi, les sept pastilles toujours visibles pendant qu'on défile. Pour une semaine de six Schichten avec aujourd'hui et demain dépliées : ≈ 1 400 px, à mesurer sur le jeu de démo (banc §7.15). Ce qui change de place et pourquoi : Erinnerungen, Freie Tage et LN passent APRÈS les cartes (31.10 « zuerst der Plan, dann knappe Hinweise ») ; leur ordre entre eux ne change pas (01.11). Le filtre « Nur unbestätigte zeigen », s'il existe à l'écran, devient un `Filterchip` à droite du titre « Deine Woche ». `MaWochenBlick` (01.11, retiré du rendu) reste un composant non monté (banc r3638). Sombre : pastilles sur `#1B222D`, aujourd'hui en or de nuit. Coût : moyen. Lot L12. Mots servis : « voir rapidement tout son planning de la semaine… invité à Bestätigen » (03.11), « il ne doit pas trop scroller » (01.11), « en vertical c'était mieux » (01.11).

### 7.6 La Schichtkarte : le Kasten à la verticale

**Problème mesuré.** ≈ 21 contrôles sur une carte dépliée, tous au même rang (`App.jsx:20900-21131`) : Bestätigen côtoie Problem melden, Kann nicht, LN hochladen / digital / entfernen, Zeiten erfassen, PSA, Sicherheit, deux `tel:`, Karte ; les secondaires sont des `.linkbtn` (liens texte) ou des `.btn-problem` pleine largeur ; la hiérarchie ne se lit pas au pouce.

**Principe.** La Schichtkarte est le Kasten du §5.5 lu à la verticale (§5.11) : mêmes quatre zones, même vocabulaire d'état (vert bestätigt, ambre offen / geändert, bordeaux abgelehnt ; storniert barré, opacité .62), mêmes glyphes de conflit qui me concernent (repos < 11 h, Schein abgelaufen) avec la phrase en clair. La `.mcard` d'aujourd'hui est **enveloppée** : `id="mcard-<block>-<tag>"`, `.mc-t`, `.mc-r`, `.mc-line`, `.mc-sakra`, `.mc-hinweis`, `.ma-warn`, `.bst`, `.mc-actions`, `.mc-ln`, `.mc-acc` gardent leurs noms ; la couche neuve (`src/zentralen-css/mitarbeiter.css`, §9) les range en deux niveaux.

**Niveau 1 (toujours visible, carte dépliée ≈ 220 px, repliée 72 px).** Kopf 28 px : pastille de Spur 16 × 16 (F / S / N / T) + heure 14 px / 600 tabulaire « 08:00–16:00 » + « bis Sa 06:00 » pour la Nacht ; à droite la pastille d'état. Puis Baustelle 15 px / 600 + « InfraGo · A-2291 » 12 px ; ma fonction en étiquette 11 px / 600 à chasse fixe (« SAKRA »), puis l'équipe : nom + fonction (Wortlaut 552 / 554, `MaSchichtInfo`), voiture, matériel ; Sakra avec son `tel:` (`.mc-sakra-tel`) ; Treffpunkt + « Route » (`MaTreffpunkt`, `.tp-link`) ; Unterkunft de la nuit (`SchichtUnterkunft`) ; hinweis, « KRITISCH » (`.ma-warn`), bandeau « Geändert — bitte neu bestätigen », marque « Uhrzeit geändert » + « Verstanden » (`bestaetigung.uhrzeit-geaendert`), `RichtigstellungMarke`, « in Vertretung · §3.4 » ; puis le **tri-état** Bestätigen · Noch unsicher · Ablehnen : trois boutons TEXTE de 44 px, un seul plein (Bestätigen, vert `--st-ok`), les deux autres en ghost liseré (or pour Unsicher, bordeaux pour Ablehnen) ; le formulaire de refus (`.bst-form`, Grund obligatoire) s'ouvre EN PLACE sous les trois boutons, comme aujourd'hui.

**Niveau 2 « Mehr zu dieser Schicht ».** Le bouton « Details ▾ » (`ma-plan-karte-details`, `aria-expanded`) garde son ancre et devient ce dépliage : un accordéon unique dans la carte (au téléphone, un Blatt si la carte est plus haute que 92 vh). Sections dans cet ordre : Anwesenheit (unterwegs · vor Ort · Feierabend : segment de trois boutons 44 px, `ma-anwesenheit-*` + `data-schicht`, aujourd'hui seulement comme maintenant) · Leistungsnachweis (`.mc-ln`, fehlt / hochladen / digital erfasst / entfernen, cadenas `ma-ln-monat-zu`) · Ist-Zeiten (« Zeiten erfassen » → von / bis / speichern, `mitarbeiter-ist-zeit`, « Stunden vom Lohn-Manager abgerechnet » `ma-ist-abgerechnet`) · Team melden (Sakra) (deux boutons par collègue) · PSA & Kleidung (accordéon + case « PSA vollständig — hiermit bestätigt », `mitarbeiter-psa`) · Sicherheit · Ansprechpartner (ligne + `tel:`) · Problem melden · Kann nicht.

**Aktionsleiste collante.** Quand une carte est dépliée, ses gestes se collent au-dessus de la barre : `position: sticky; bottom: calc(56px + env(safe-area-inset-bottom))`, 56 px, fond `--flaeche` opaque (banc sticky-opaque), liseré haut 1 px ; rangée 1 = le tri-état (les mêmes trois boutons) ; rangée 2 (défilable, chips 36 px de haut, cible 44) = LN · Route · Anrufen · PSA · Problem · Kann nicht. **Rendu EN PLACE dans la `.mcard`, pas de portail** : l'Aktionsleiste est un conteneur `.mc-aktionsleiste` posé dans la carte autour de `.bst-row` et `.mc-actions` existants ; les chips sont les boutons d'aujourd'hui (mêmes classes, mêmes ancres, mêmes handlers), seul l'ordre DOM dans la carte change ; un chip qui vise une section du niveau 2 (LN, PSA, Problem) l'ouvre et la fait défiler en vue. Quand deux cartes sont dépliées, chacune a sa barre ; seule celle de la carte sous le doigt colle (sticky natif). Clavier : Tab parcourt niveau 1 → tri-état → chips → niveau 2 ; Échap replie le niveau 2 et rend le focus à « Mehr zu dieser Schicht ».

**Phasen (`src/modules/ma/billetPhase.js`, pur, sans React).** Signature : `phaseFuer({ datum, uhrzeit, jetztMinuten, jetztTag })` → `{ phase, bis, label }` avec `phase ∈ { vorher, anreise, einsatz, danach, vorbei, unbekannt }`. Entrées : `datum` ISO du jour de la Schicht, `uhrzeit` « 22:00-06:00 » (lu par `startZeit` existant et son pendant pour la fin), `jetzt*` déjà convertis dans le fuseau du plan (`Europe/Berlin`) par un adaptateur de 10 lignes à base d'`Intl.DateTimeFormat` — le cœur ne compare que des minutes, jamais `Date.now()`. Règles : vorher = plus de 120 min avant le début ; anreise = de −120 min au début ; einsatz = début → fin ; danach = fin → fin + 48 h ; vorbei au-delà ; `unbekannt` si `uhrzeit` ou `datum` manque (la carte écrit « Zeit nicht gemessen » et garde l'ordre vorher). Cas limites bancés : fin ≤ début sur l'horloge → la fin est le lendemain (Nacht 22:00-06:00 ; « bis Sa 06:00 » du Kopf) ; Schicht à cheval sur un changement d'heure (26.10, 29.03 : la fenêtre « 2 h avant » vaut 1 ou 3 h d'horloge, le test le dit) ; téléphone dans un autre fuseau (le salarié en déplacement lit l'heure du plan, pas la sienne) ; deux Schichten le même jour (chaque carte a sa phase) ; `jetzt` à minuit pile. Ce que la phase fait : elle **réordonne** les chips de la rangée 2 et choisit le libellé du Kopf, rien d'autre, aucune écriture. Vorher : « in 23 Std 41 Min », Bestätigen d'abord, chips PSA · Route · Kann nicht · Anrufen · LN · Problem. Anreise : « Beginn 08:00 » (« Abfahrt bis 07:10 » seulement si `fahrzeugStart` est connu, sinon rien d'inventé), chips Route · « Ich bin vor Ort » (le bouton `ma-anwesenheit-vorort`, promu dans la barre, même ancre) · Anrufen · Kann nicht. Einsatz : « läuft · bis 16:00 », chips Problem · Notfall (ouvre le Blatt du bouclier) · Anrufen · PSA. Danach : « gestern · 08:00 h », chips LN hochladen · Zeiten erfassen · Problem nachmelden. Toutes les sections du niveau 2 restent disponibles dans chaque phase ; le compte à rebours actuel est conservé en Vorher.

**Tête bleu nuit sur la carte (le « Billet » du 01.11, `de8ef3ef`, reverté le même jour « la couleur bleue est si monotone »)** : Q8, défaut NON. Les cartes de jour restent blanches à haarlinie ; seule la carte Held porte la couleur (rouge / bernstein / navy selon `ma-start.js:355-362`), en jeton `--held-rot` dont la valeur est le rouge actuel de `.next-card.today / .d1` (`styles.js:810-812`) — un alias, aucune couleur neuve —, distinct de `--st-gefahr` pour qu'un lot ne confonde jamais « demain tu travailles » et « il manque quelqu'un » (§5.11).

**Où va chacun des ≈ 21 contrôles** (rapport lesen-mitarbeiter-app §12, mesure 6) :

| Contrôle d'aujourd'hui | Classe / ancre | Demain |
| --- | --- | --- |
| Bestätigen · Noch unsicher · Ablehnen | `.bst-ok` / `.bst-later` / `.bst-nein`, `bestaetigung.ja` / `.nein` | niveau 1 + rangée 1 de l'Aktionsleiste (mêmes éléments) |
| Formulaire de refus (Grund, Ablehnen solid, Noch unsicher) | `.bst-form` | en place sous le tri-état, inchangé |
| « Details ▾ / Weniger ▴ » | `.mc-auf-knopf`, `ma-plan-karte-details` | « Mehr zu dieser Schicht » = dépliage du niveau 2 |
| tel Ansprechpartner | `.linkbtn tel:` | chip Anrufen + ligne Ansprechpartner du niveau 2 |
| Karte / Route | `.tp-link`, `ma-plan-treffpunkt` | ligne Treffpunkt du niveau 1 + chip Route |
| tel Sakra | `.mc-sakra-tel` | ligne Sakra du niveau 1 |
| Anwesenheit unterwegs / vor Ort / Feierabend (× 3) | `.anw`, `ma-anwesenheit-<s>` + `data-schicht` | segment du niveau 2 ; « vor Ort » promu dans la barre en phase Anreise |
| Team melden (Sakra), 2 par collègue | `.mc-team-row .anw` | section « Team melden » du niveau 2 |
| LN fehlt / hochladen / digital erfasst / entfernen | `.mc-ln`, `ma-ln-monat-zu` | section « Leistungsnachweis » + chip LN (premier en Danach) |
| Zeiten erfassen → von / bis / speichern | `.ist-form`, `mitarbeiter-ist-zeit` | section « Ist-Zeiten » (second en Danach) |
| Problem auf dieser Baustelle melden | `.btn-problem` | chip Problem (premier en Einsatz) + section |
| Kann nicht — Einsatzleitung informieren | `.btn-problem.ma-kann-nicht` | chip Kann nicht + section ; la `frage()` existante, en Blatt sous 820 |
| PSA & Kleidung + case | `.mc-acc .acc`, `mitarbeiter-psa` | chip PSA + accordéon du niveau 2 |
| Sicherheit | `.mc-acc .acc` | accordéon du niveau 2 |
| « Verstanden » (Uhrzeit geändert) | `bestaetigung.uhrzeit-geaendert` | niveau 1, sous le statut |

Rien n'est retiré, rien n'est renommé ; les 31 ancres de la zone MA tiennent. Hors ligne : une réponse qui attend porte l'anneau pointillé de §7.10. Coût : grand (carte + Aktionsleiste + Phasen + bancs). Lot L12. Mots servis : « facile à utiliser… on doit facilement se repérer » (03.11), « Schichtkarte lädt zum Bestätigen ein » (01.11, `3ede8152`), « prédictive, contextuelle, smart » (453).

### 7.7 Anträge

**Problème mesuré.** Neuf tuiles ivoire de 104 px minimum (`maPremium.js`) à emoji (⛽ ⭐ 🏖 🤒 💬 📝 🔄 💶 📍 dans `ANTRAG_META`, `App.jsx:13147-13151`) : deux langages d'icônes dans la même app (le Plan est au trait depuis le 03.11) ; la liste « Meine Anträge » arrive après ≈ 1 écran ; `AntragModal` déborde de 12 px au téléphone (corrigé par EXT-11, banc `ext11.ma-mobil-390`).

**Forme.** Zone 1 « Neuer Antrag » : une rangée de neuf pastilles de 44 px au trait (jeu `MaIcon` étendu de 24 à ≈ 40 noms dans le registre `Symbol` du §6, `ohneEmoji` déjà là, `maPlanLogik.js:7`), icône 18 + mot exact (Kraftstoff, Leistungsnachweise, Urlaub, Krankmeldung, Gespräch, Sonstiger Antrag, Schicht-Tausch, Vorschuss, Check-in), défilable, ordre par usage (la mécanique `nutzungJeAnsicht` existante, défaut = l'ordre d'aujourd'hui), « Check-in · Ich bin vor Ort » en pleine largeur sous la rangée (P15) ; la classe `.antr-btns.four` et les ancres `ma-antrag-kraftstoff` / `-urlaub`, `mitarbeiter-gespraech` / `-sonstige` / `-tausch` restent sur les mêmes boutons. Zone 2 « Meine Anträge » sur le premier écran : lignes `Zeile` de 64 px (type + date, pastille d'état, « wartet auf Einsatzleitung · seit 2 Tagen », le motif du refus en clair — « le refus s'explique »), avec le suivi « Eingereicht › In Prüfung › Entschieden » en trois points ; appui = détail. Les LN-Anfragen, `MaStellungnahme`, `MaNkErklaerungen` restent, en sections sous la liste. Les six formulaires d'`AntragModal` (urlaub, krank + AU, gespraech, vorschuss, sonstige, tausch) et le stepper Kraftstoff s'ouvrent en Blatt sous 820 px (§7.11), en modale au bureau ; brouillon S37, horodatage, gardes S23 / S25 inchangés ; `antrOeffne` (ouverture par la cloche) vise les mêmes `bereich` / `modal`. Bureau : pastilles en grille à gauche (320 px), liste à droite. Sombre : pastilles sur `#1B222D`, liseré `--linie`. Coût : petit (icônes, ordre) + moyen (Blatt). Lot L13 (icônes depuis L1). Mots servis : « les finitions ne sont pas raffinées » (03.11), « très peu de couleurs » (453).

### 7.8 Profil en quatre groupes, avec adresses et sommaire collant

**Problème mesuré.** 16 sections en une colonne de 5 617 px, sans repère ; trois boutons aux couleurs de marques tierces ; `MaFahrzeugPanel` lu sur tous les onglets.

**Forme.** Quatre groupes, chacun avec son adresse `/ma/profil/<gruppe>` (`adresse.js` sait déjà lire `/ma/<tab>` ; un segment de plus ; le geste retour Android remonte au groupe puis au Profil) :

| Groupe | Adresse | Sections d'aujourd'hui (ordre conservé dans le groupe, ancres conservées) |
| --- | --- | --- |
| Ich | `/ma/profil/ich` | PROFILFOTO · MEINE DATEN · GEBURTSTAG & NOTFALLKONTAKT · Passwort ändern |
| Arbeit | `/ma/profil/arbeit` | MEINE VERFÜGBARKEIT 3 WOCHEN (`ma-verfuegbarkeit`) · MEINE NACHWEISE · MEINE UNTERWEISUNGEN & SCHULUNGEN · MeineUnterschriften · MEINE LOHNABRECHNUNGEN |
| Unterwegs | `/ma/profil/unterwegs` | MEIN FAHRZEUG (`fuhrpark-qr-selfservice-ma`) · MEINE UNTERKUNFT · MEINE FAHRGEMEINSCHAFT (`mitarbeiter-fahrgemeinschaft`) |
| App | `/ma/profil/app` | Tutorial (§7.3) · ANZEIGE (thème, taille, police « Wie im Haus », ordre du 24.09) · BENACHRICHTIGUNGEN (`ma-profil.benachrichtigungen`) · Profil wechseln (`ma-profilwahl`) · JOSAN FOLGEN |

Un **sommaire collant** de quatre pastilles (`Werkzeugleiste` du §6, 44 px, `sticky; top: 56px`) sous le Kopf ; la pastille du groupe visible passe en or (`IntersectionObserver`) ; au téléphone chaque groupe est une sous-page (une colonne, retour « ‹ Profil »), au bureau les quatre groupes se suivent sur une page avec le sommaire qui défile vers eux. Les 16 `<Sec>` deviennent des `Abschnitt` (tête 40 px, icône au trait 16 — plus de `n="☺"`, `"📱"`, `"🎓"`, `"🛡"`, `"🎨"`, `"🌐"`, `"📅"`, `"🔔"`, `"🔀"`, `"✱"` : les clés `tt` restent, l'emoji de tête n'est plus affiché) ; les champs en `Feld` 44 px, label dessus, enregistrement `onBlur` conservé avec « gespeichert » 1,2 s. **Josan folgen** : trois boutons ivoire à liseré `--linie`, glyphe monochrome navy (f, cercle, note), mot en navy, mêmes URL (`.soc-fb` `#1877F2` et consorts neutralisés). `MaFahrzeugPanel` : monté seulement si `tab === "profil" || fzDeepId` (le scan `?fz=` ouvre toujours le protocole, Wortlaut 23.07). Sombre : `Abschnitt` sur `#1B222D`, glyphes ivoire. Coût : moyen. Lot L13. Mots servis : « tout le profil du Mitarbeiter haut de gamme » (03.11), « tous ces Einstellungen, mets cela dans le profil » (24.09, tenu : ANZEIGE reste dans le Profil), « très peu de couleurs ».

### 7.9 Stunden, Material, Chat

**Stunden.** La carte navy « 27:00 h · November 2026 » reste première (chiffre 30 px, or de nuit, tabulaire ; sous-ligne « 3 Einsätze · geplant 15:00 h · Gesamt seit 10.08.26 »), puis le segment Tag / Woche / Monat (`Schalter` 36 px), puis VERLAUF en lignes `Zeile` de 52 px : « KW 45 · 02.11-08.11 · 3 Einsätze · 27:00 h » avec une barre or de 4 px proportionnelle (max de la période), cliquable → Plan (`onZuSchicht` inchangé) ; le paragraphe « Deine Ist-Zeiten, wie die Lohnabrechnung sie rechnet… » (5 lignes, planche MA1) passe derrière un ⓘ dans la tête de section (`Hinweis` repliable, déplié la première fois par appareil, parce qu'il explique une règle de paie) ; NETTO-STUNDEN JE WOCHE (Spark) et URLAUB & STUNDENKONTO (n°73 / n°235) restent, dans cet ordre. **L'onglet reste en lecture** (n°303 ⑳) ; la saisie d'Ist-Zeit depuis la ligne du jour = Q10 (défaut non). Coût : petit. Lot L13.

**Material.** La carte navy « Alles im Blick » reste ; quand les quatre compteurs (offene Positionen, Teile bei dir, Baustellen, in Prüfung) sont tous à un zéro MESURÉ, ils se disent en une ligne « Nichts bei dir · nichts offen » (les quatre tuiles restent dans le DOM, repliées, pour leurs ancres) ; dès qu'un chiffre compte, les quatre compteurs reviennent ; source muette → « — nicht gemessen », jamais 0. Le scan QR reste le geste principal, bouton or 56 px ; « Mein Material » en lignes avec « Zurückgeben » au pouce ; le badge de l'onglet (`maMatOffen`) inchangé. Coût : petit. Lot L13.

**Chat.** « Schichten | Disposition » en `Schalter` 44 px ; Schwarzes Brett : chaque Aushang en carte avec « gelesen & verstanden » — après le geste, la carte montre « gelesen & verstanden · 05.11 08:21 » daté et visible (la preuve de lecture ne disparaît pas dans un état replié) ; « 2 NEU » en pastille de présence (encre douce), danger seulement si une Frist est passée (`zaehler-ton`). Le fil Disposition (bulles, sélecteur de sujet `TOPICS`, édition 30 min, « Das Thema steuert, wer antwortet » en `Fußnote`) inchangé ; « An eine Abteilung schreiben » en lignes de 56 px avec la dernière phrase. Coût : petit. Lot L13.

### 7.10 Hors ligne, visible

**Problème mesuré.** La file d'écritures n'est dite que par un toast et par `UnterwegsLeiste` dans la Sakra-Mappe ; un Bestätigen envoyé sans réseau ne se distingue pas d'un Bestätigen reçu ; le manifeste PWA n'a qu'un raccourci.

**Forme.** Trois marques, aucune écriture nouvelle, une seule source (`OfflineLeiste` : `ausstehendeSchreibungen`, `teilAbgelehnteSchreibungen`, `navigator.onLine`) : (1) dans le Kopf, à gauche de la Glocke, une pastille « 2 warten » en ambre quand des écritures sont en file ; appui = la liste (`OfflineLeiste` elle-même, en Blatt) ; (2) sur la pastille d'état de la Schichtkarte, un anneau pointillé tant que le serveur n'a pas confirmé (« bestätigt · wird gesendet »), plein ensuite ; refus de la session morte → la pastille passe en ambre avec le motif (`kollisionsText`) ; (3) sur Heute et Plan, la ligne sous le titre dit « Stand 08:18 · offline » dès que `onLine` est faux (le Plan de la semaine affichée et de la suivante est déjà lu depuis l'appareil : `planAusGeraet`), jamais une page vide ; Anträge hors réseau : la liste « Meine Anträge » lue depuis l'appareil avec « Stand … », un nouvel Antrag entre dans la file (« wartet »). Le manifeste gagne trois `shortcuts` à côté de « Glocke » : « Plan » `/ma/plan`, « Stunden » `/ma/stunden`, « Notfall » `/ma/plan?notfall=1` (le `?` passe par la voie Deep-Link d'`ortFuerSchale`, l'app ouvre le Blatt Notfall). `prefers-reduced-data` : pas de préchargement des trois modules Heute. Coût : petit (Kopf, pastille) + moyen (manifeste, Blatt de la file). Lot L13. Mots servis : « rassurante », « tolérante », « sécurisée sans être pénible » (453) ; le chantier sans réseau est le cas d'usage.

### 7.11 Blatt pour les modales

**Problème mesuré.** Kann nicht, Problem melden, Schicht-Tausch, Krankmeldung, Urlaub, LN (`DatumFeld`) s'ouvrent en modales centrées (5 `modal-bg` dans la zone MA), petites au téléphone, validation hors du pouce ; EXT-11 a dû corriger un débordement de 12 px. Il n'existe PAS de composant « frage » générique pour les modales : elles sont rendues par `setModal` avec un contenu ad hoc ; `frage()` (`lib/frage.js`) sert aux confirmations.

**Forme.** Le `Dialog` du §6 en variante **Blatt** sous 820 px : une coque autour de l'hôte de `modal` (le rendu de `modal-bg` de la zone MA devient `<Dialog art="blatt">` sous 820, `<Dialog art="modal">` au-dessus : le contenu n'est pas réécrit) et autour de `frage()` : feuille qui monte du bas (opacité + 220 ms `--tr-ein`, opacité seule sous reduced-motion), poignée 36 × 4 px or à 40 %, rayon 20 en haut, hauteur auto ≤ 92 vh, tête 48 px avec le titre et une croix 44 px, résumé de la Schicht en sourcil (« Fr 06.11 · Neustadt · 08:00–16:00 »), corps, pied collé avec le bouton principal 48 px (plein, un seul) et « Abbrechen » en texte. Fermeture : poignée, croix, Échap, appui sur le voile (navy 55 %). **Focus** : piège dans la feuille, premier champ au montage, retour du focus à l'élément qui a ouvert (le chip de l'Aktionsleiste) à la fermeture (bancs d'accessibilité existants). **`visualViewport`** (Android) : le pied suit `visualViewport.height` quand le clavier s'ouvre ; la barre du bas se masque tant qu'un champ d'un Blatt a le focus (trois couches fixes sur 844 px laisseraient ≈ 300 px) ; au bureau rien ne change. Sombre : `#1B222D`, poignée or de nuit. Coût : moyen. Lot L13 (Baustein en L3). Mots servis : cibles 44 px, « intuitive », « tolérante », « guidée » (453).

### 7.12 Bureau et tablette : « MA Breit » (lot tardif)

**Problème mesuré.** Au bureau ≥ 900 px la barre de sept onglets reste fixée en bas (`styles.js:4150`) et `.macontent` est un téléphone étiré à 1 180 px (planche MAD1 : grands vides, aucune parenté avec la coque Disposition) ; seul le Plan a deux colonnes ≥ 1 100 px (`maPlanFein.js:40-48`).

**Forme.** ≥ 1020 px : un rail navy de 236 px (`--side-w-eng`, `tokens.js:50`) avec les 7 onglets verticaux (icône au trait + mot, actif sur tuile or, mêmes `ma-tab-<id>`, même `setTab`), le bouclier Notfall et Abmelden en pied ; le Kopf MA de §7.3 sans sa bande (le rail porte le logo) ; contenu 960 px centré en deux colonnes : Heute = carte Held + Jetzt zu tun (1fr) | Deine nächsten 7 Tage + Lage (360 px) ; Plan = Deine Woche + cartes (360 px) | carte dépliée (1fr) (le raster du 03.11) ; Profil = sommaire à gauche, groupes à droite ; Stunden = carte + Verlauf | Urlaub. Tablette 820-1019 : barre du bas conservée, contenu en deux colonnes. **`viewAsMa`** (`App.jsx:3150`, la Disposition regarde l'écran d'un salarié dans SA coque) : le MA garde alors sa mise en page téléphone centrée comme aujourd'hui, jamais le rail (sinon deux barres latérales). Les hex `#667386` / `#775A20` / dégradé de `.tabbar` au bureau (`styles.js:4151-4153`) sont neutralisés par la couche neuve. Coût : moyen. Lot L13, en dernier (86 salariés sont au téléphone). Mot servi : « mm version desktop… ça doit être extrêmement et divinement beau » (08.10, 447).

### 7.13 Le boot

**Problème mesuré.** 14,4 s à froid, 2,1 Mo gz, chunk `geteilt` 1,2 Mo (28.10) ; prod « 12-20 s » (01.11) ; `MaSchlank` (74 lignes) montre les sept onglets à 2,2 s puis charge `App.jsx` entier — mais il est AUS en prod (décision #20) ; 3 modules Heute préchargés avec le profil (`maStartVorladen.js`) ; `manualChunks` absent de `vite.config.js`.

**Voie (dans l'ordre).** (1) **`MaSchlank` en prod** (Q12, défaut oui, mesuré) : la coque mince rend d'elle-même le Kopf de §7.3, la barre du bas et le **squelette de même géométrie** du Plan (56 + 44 + 120 + 44 + 200 px) avant que `App.jsx` arrive ; garde K4 : `schaleNehmen` (pas de remount, banc `k4-ma-schlank-kein-remount`) ; imports limités au start-chunk comme aujourd'hui. (2) **Chunks par Ressort** (`manualChunks`, L0) : la zone MA d'`App.jsx` reste dans `geteilt` tant qu'elle n'est pas extraite (extraction = lot ultérieur, invariant 22 520 et 344 bancs qui lisent App.jsx en texte), mais la feuille legacy sort du bundle JS (CSS généré au build, cache HTTP : −1,4 Mo, §9) ; (3) **`import()` paresseux** : Blatt, `OfflineLeiste` en Blatt, `AntragModal`, le Wochenplan téléphone (jamais chargé par un salarié), les trois panneaux Profil ; (4) aucune cascade d'entrée (les 14 animations de `ma-start.js` tombent à 3 tempos, §8) ; `content-visibility: auto` sur les cartes de jour repliées ; (5) `prefers-reduced-data`. **Budget : 600 Ko gz au premier clic** (EXT-52). **Mesures** : `scripts/r355/ma-boot-bank.mjs` (seuils existants kalt 5 000 / warm 3 000 ms), `docs/PERF-BOOT-MESSUNG.json` chaîne « bedienbar » (aujourd'hui 5 068 ms à 390 ; cible ≤ 3 000 ms avec la coque, à mesurer), relevé avant / après dans le même commit. Coût : grand. Lot L14 (fichiers : `src/ma/*`, `src/lib/maSchlank.js`, `maStartVorladen.js`, la Weiche d'`AuthGate.jsx:1108`, `scripts/r355/*`, le JSON de mesure ; disjoint de L12 / L13). Mot servi : « agréable, qu'on ait envie d'y rester » (03.11) — rien n'est plus répulsif qu'un plan à 12 s.

### 7.14 Ce qui est rejeté, et pourquoi

| Proposition (source) | Pourquoi non | Ce qui la remplace |
| --- | --- | --- |
| Balayer la carte repliée vers la droite = Bestätigen (telefon-zuerst 4) | geste irréversible et invisible sur une réponse contractuelle ; gants, défilement vertical sur sept cartes ; les trois juges le rejettent | les trois boutons texte 44 px de l'Aktionsleiste |
| Pincer pour changer de densité (telefon-zuerst 14) | capté par le zoom iOS, non découvrable, impossible avec des gants | le segment Übersicht / Normal / Detail et ⊕ / ⊖ (Wochenplan, §5.8) |
| Vibration `navigator.vibrate` (telefon-zuerst 19) | absente sur iOS Safari : une micro-interaction sur un téléphone sur deux, contraire à « consistante » | le liseré qui verdit + la coche dessinée (§8) |
| « Deine Woche » en barres de temps 06-22 h dans des colonnes de 46 px (telefon-zuerst 3) | une Nacht 22:00-06:00 n'y entre pas ; segment de 2-3 mm illisible au soleil ; la pastille actuelle (date, heure, points) dit déjà l'essentiel | `MaWocheKalender` tel quel, collant |
| Tête bleu nuit sur chaque Schichtkarte (« Billet », 01.11 `de8ef3ef`) | reverté par le propriétaire le jour même (« si monotone ») | Q8, défaut non ; cartes blanches, carte Held colorée |
| Le J dans la barre du bas, huitième case (telefon-zuerst 1) | huit cases de 48,75 px à 390, libellés « Material » / « Anträge » non mesurés à 360 ; le propriétaire a dit « barre du bas inchangée » (07.10) | Q4 ; le J flottant reste, au-dessus de la barre (bottom = 56 + 12 px), jamais sur elle |
| Une coque « HandSchale » commune MA / Dispo « sans toucher App.jsx » (telefon-zuerst 1) | faux : `mahead` et `mobbar` sont rendus en ligne ; la coque MA est l'un des ≤ 3 points d'insertion nommés (§10) | la coque MA de §7.3 dans la zone MA, 1 ligne par ligne |
| Tutorial, Loupe, Abmelden derrière « ⋯ » (telefon-zuerst 1) | un appui de plus sur des gestes nommés ; « menus ultra détaillés, pas contractés » | quatre cibles visibles ; Tutorial dans Profil › App, visible |
| Le Billet qui remplace la case `wm-card` du Wochenplan Dispo | l'écran le plus sensible ; bancs « zeilen » et clause 374 | la Schichtkarte LIT l'anatomie du Kasten (§5.11), ne la remplace pas |
| Animations par `transform` (pastille qui glisse, hauteur animée) | garde n°301 de la charte 453 : opacité seule, `scale(.985)` à la pression | les trois tempos du §8 |
| Changer encore l'onglet de départ, recréer un onglet « Start » (02.11, reverté) | trois changements en quatre jours ; 03.11 et 05.11 ont tranché | `/ma/plan` reste |
| Saisir l'Ist-Zeit depuis Stunden (lesen-mitarbeiter-app opp. 10) | n°303 ⑳ « der Stunden-Reiter bleibt lesend » | Q10, défaut non |
| Push en Blatt après le premier geste (telefon-zuerst 11) comme DÉFAUT | exige un drapeau par appareil et une règle multi-appareils, sinon « encore une bande » | Q9 ; défaut : invitation en fin de Heute |
| Fusionner les cinq couches CSS MA en une feuille `ma.js` (opp. 4) | contredit la cible `@layer` du §9 : on n'ajoute pas une sixième couche, on gèle les cinq et on les vide écran par écran | `src/zentralen-css/mitarbeiter.css` dans `@layer zentralen`, les feuilles `ma*.js` gelées puis vidées |
| Extraire le portail MA d'`App.jsx` dans `src/ma/` (opp. 8) dès cette vague | invariant 22 520 ; 344 bancs lisent App.jsx en texte ; 40 l'épinglent | lot ultérieur, après L12-L14, avec révision nommée des épingles |

### 7.15 Bancs touchés et lots

| Banc | Ce qu'il tient aujourd'hui | Sort |
| --- | --- | --- |
| `r3637-ma-plan-schirm.test.jsx` | rend `MaErinnerungen` (`.btn-notif`, `.btn-ics`, `.autochip`), `MaLnZeile`, `MaFreieTage` | reste vert (classes, ancres, mots conservés ; seule la forme ghost change) ; ajoute : l'Aktionsleiste rendue en place dans `.mcard` |
| `design-0311/ma-plan-design.test.jsx` | anatomie de la carte, tri-état en 3 colonnes, icônes 16, Notfall sans rose | à réviser en connaissance de cause : le tri-état vit dans `.mc-aktionsleiste`, le niveau 2 derrière `ma-plan-karte-details` |
| `hotfix-0311-ma-woche.test.jsx` | UN « Wochenplan bestätigen », `cbar` statut seul, `naechsteAktion` | reste vert ; ajoute : « Deine Woche » `sticky` 120 px, fond opaque |
| `wortlaut-444-mitarbeiter.test.js` | le bloc 444 dans `styles.js`, 600 / 800, jamais 900 sous `.maapp`, 44 px | reste vert (le bloc ne bouge pas) ; la couche neuve est soumise aux mêmes règles par d26 |
| `wortlaut-556-josan-nie-oben.test.jsx` | la bande Josan en fin de chaque onglet, le J reste | reste vert, sans retouche |
| `maapp-sticky-opaque.test.js` | les surfaces collantes sont opaques | étendu : Kopf 56, Deine Woche, sommaire Profil, Aktionsleiste |
| `ext11.ma-mobil-390.test.js` | modales sans débordement à 390 | étendu : Blatt à 390 ; barre du bas à 360 px sans libellé tronqué |
| `k3-ma-start-plan.test.js`, `hotfix-0211-ma-kw-aktuell` | départ `/ma/plan`, KW actuelle | restent verts, sans retouche |
| `k4-ma-schlank-kein-remount`, `r355-ma-schlank-einstieg` / `-weiche` / `-vorladen` | pas de remount, 7 onglets, Weiche | étendus : prod AN (Q12), squelette du Plan, préchargement sous `reduced-data` |
| `r3638-ma-plan-blick.test.jsx` | `MaWochenBlick` existe | reste vert (composant conservé, non monté) |
| `design/lage-real.test.jsx` | Heute : où, quand, quoi faire, 7 jours, Lage repliée | à réviser : ordre de §7.4, « Jetzt zu tun » complet |
| `audit.ma-ansicht-vollstaendig` | `nurLesen` : tout visible, tout inerte | reste vert ; étendu aux pièces neuves (Aktionsleiste, Blatt, bouclier) |
| Bancs NEUFS | — | `billetPhase.test.js` (minuit, changement d'heure, fuseau, `unbekannt`, deux Schichten) ; Falz MA (première donnée Heute / Plan ≤ 420 px à 390, deux thèmes) ; hauteur de la semaine de démo ≤ 1 400 px ; contraste par état sur la carte Held clair / sombre ; 44 px et `:focus-visible` sur Aktionsleiste et Blatt ; Zähler-Bank : la Glocke du Kopf = les devoirs de « Jetzt zu tun » |

**Lots.** L12 MA I (Kopf + bouclier Notfall, Heute, Plan, Schichtkarte + Aktionsleiste + `billetPhase.js`, le J ; fichiers : `src/modules/ma/*`, `src/styles/ma*.js` gelés, `src/zentralen-css/mitarbeiter.css`, la zone MA d'`App.jsx` l.19530-22132 — chaque retouche y remplace une ligne par une ligne, sinon l'épingle 22 520 est révisée dans le même commit ; taille : grand). L13 MA II (Blatt sur l'hôte de `modal` et `frage()`, Anträge, Profil en quatre groupes + adresses, Stunden / Material / Chat, Josan folgen, hors ligne + manifeste, MA Breit ; mêmes fichiers que L12 : L13 commence quand L12 est au train, jamais en parallèle ; taille : grand). L14 MA Boot (`src/ma/*`, `lib/maSchlank.js`, `lib/maStartVorladen.js`, la Weiche `AuthGate.jsx:1108`, `scripts/r355/*`, `PERF-BOOT-MESSUNG.json` ; disjoint, parallèle à L12 ; taille : moyen). Dépendances : L0 (jetons `--held-rot`, `@layer`), L1 (`Symbol`, `Zähler`), L3 (`Dialog` / Blatt, `Schalter`, `Werkzeugleiste`). Critère de rendu commun : les bancs ci-dessus verts sur les deux coques, la Falz MA tenue, le budget de boot mesuré avant / après.


## 8 La lumière de la maison (das Licht des Hauses) : scène, or, rouge, matière, écriture, mouvement, nuit

La refonte ne change ni la palette, ni la police, ni les Zentralen : elle déplace la lumière. Aujourd'hui la page est éclairée partout pareil ; quand tout brille, rien n'est chaud, et quand tout est rouge, rien n'est urgent. Ce chapitre dit où vit le bleu nuit, où vit l'or, où le rouge a le droit d'exister, de quoi sont faites les surfaces, comment la maison écrit, comment elle bouge et comment elle se dessine la nuit. Tout passe par les 24 jetons de rôle du bloc P0 (`src/styles.js:9357-9497`) et par `src/styles/tokens.js` : aucune couleur neuve, aucune police neuve. Les lots sont au §8.14.

### 8.1 Le diagnostic mesuré

| Fait | Mesure | Où |
| --- | --- | --- |
| Deux masses navy par écran | barre 280 px + bande du Ressort 348 px de haut sur `d-plan.png` (y 129-477) : 39 % du viewport 1440 × 900 avant la première donnée ; Fuhrpark 11 tuiles sur trois rangées | `tokens.js:48`, `modulPremium.js:84`, `entwerfen-waerme` l.5, 11 |
| 11 pastilles rouges sur l'accueil | `d-lage.png` : 8 dans la barre (Unterkunft 3, Disposition 21, LN 8, Material 3, Kraftstoff 4, Kommunikation 12, Fuhrpark 1, Personal 2), 2 dans la Kopfleiste, 1 sur le J « 24 » ; le rouge est la couleur la plus fréquente de l'accueil | `styles.js:274`, `:11223` |
| Prénom salué deux fois côté MA | « GUTEN MORGEN / Fabian Nack » (`.ma-gruss` 10 px) puis H1 « Guten Morgen, Fabian » 48 px plus bas ; au bureau le H1 est seul | `styles.js:19556`, MA1, MAD1 |
| 6 aplats or sur le Zahlen-Cockpit | 4 « Öffnen » empilés, la tuile active, « Benachrichtigungen aktivieren » ; LN : le geste principal change d'habit d'un écran à l'autre | D01, D06 |
| Halo-cercle | `::before` 304 × 304 px, cercle or de nuit à 3 % et 12 %, sur chaque `.mod-kopf`, `.ln-kopf`, `.zentrale` | `zentraleV2.js:31` |
| 0 règle de squelette | `skelett` / `skeleton` : 0 dans `src/styles*` ; une carte en chargement montre vide ou « 0 » | `entwerfen-waerme` l.13 |
| 10 graisses pour 3 nommées | 300:1, 400:15, 500:14, 600:117, 650:35, 700:285, 750:3, 800:259, 850:1, 900:135 (plafond 135 : marge zéro) | `lesen-css-architektur` mesures 9-10 |
| 78 rayons, 309 ombres | trois systèmes (`--r`/`--r2`, `--r-s/m/l`, `--hg-r-*` ; `--sh`/`--sh2` définis trois fois) ; 874 déclarations d'ombre | mesures 21-22 ; `styles.js:81, 1208, 5601` |
| 40 seuils `@media` | 548 `@media` (620 ×118, 430 ×73, 640 ×40, 560 ×39, 820 ×34, 621 ×24) pour trois nommés | mesure 14 |
| Sombre en dur | 1 031 blocs `[data-theme=dark] .x`, 1 254 hex contre 448 `var()` ; filtre global `.wchip` ; 4 `!important` sur `th`/`td` ; sur K01 la scène navy se noie dans le fond | `styles.js:1664-1700`, mesure 11 |
| Un seul tempo | 113 transitions à .15 s, 47 à .13 s, 9 à 120 ms ; aucune entrée d'écran | mesure 22 |
| La fête | `.bday-banner` : dégradé or à trois arrêts, 900, défilement infini | `styles.js:1468` |

Mots servis : « très peu de couleurs » (08.10, charte 453 n°5 : « la gravité se dit par un point ou un filet, jamais par un aplat ») ; « tout doit vraiment être en dark mode, raffiné et premium » (03.11) ; le rejet de la couche « éclatante » (05.11) ; « l'accueil doit être chaleureux… c'est trop morose » (01.11).

### 8.2 Une scène bleu nuit par écran (eine Nachtblau-Szene je Schirm)

**La règle.** Un écran porte UNE masse bleu nuit en plus de la barre latérale : la coque (Ressort-Leiste 56 px bureau / 48 px téléphone, §3.3) OU la scène d'entrée (Ressortseite, ModulKopf d'un Ressort `einzeln`, Kopf MA). Jamais deux masses navy séparées par de l'ivoire ; le banc du §8.13 le compte.

**La soudure.** Sur les écrans à Kopf propre (`EIGENER_KOPF`, `zentralen.js:242` : `lage`, `msgs`, `ln`, `fuel`, `unterkunft`, `material`, `matverfolgung`, plus Projekte et Material-QR), Ressort-Leiste et ModulKopf forment un seul bloc navy de 56 + 72 px : Leiste au-dessus (« ‹ Disposition », pastilles de texte, l'active en `--nacht-gold`), ModulKopf dessous réduit à 72 px (anneau 44 px en or de nuit, la phrase, deux gestes), fond `--navy` continu, aucun filet entre les deux, rayon 0 en haut et `--r-l` en bas. Jamais réduit à une ligne blanche. Ce qui part : le cercle (`zentraleV2.js:31`), les deux anneaux de fond (② du même fichier), l'ombre or à 48 px (l.30). Ce qui reste : l'anneau chiffré, la phrase, les deux gestes avec leur `title`, l'ancre du Kopf.

**La Lage** ne porte jamais de navy en tête : la salutation reste première et sur deux lignes ; les pastilles Lage · Josan-Assistent · Entscheidungen sont la Ressort-Leiste du Ressort Assistenz, posée SOUS la salutation, en ivoire sur ce seul écran (une Leiste navy sous un H1 de 30 px couperait la page).

**La Ressortseite** porte seule la scène pleine (icône 56, titre 26, phrase, tuiles avec compteur et phrase, puis faits ouverts, chiffres, trois dernières choses). Ses tuiles navy claires (`zentraleV2.js:50`) et la tuile active or de nuit sont l'exception nommée du banc.

| Écran (1440) | Aujourd'hui | Après |
| --- | --- | --- |
| Wochenplan | barre + bande 348 px | barre + Ressort-Leiste 56 px |
| Leistungsnachweise | barre + pastilles + Kopf navy ≈ 200 px | barre + bloc soudé 128 px |
| Kraftstoff (`einzeln`) | barre + ModulKopf | barre + ModulKopf 72 px sur sa page de Ressort |
| Fuhrpark › Fahrzeugliste | barre + bande 383 px (11 tuiles) | barre + Leiste défilable ; les 11 tuiles sur la Ressortseite |

Mot servi : « on doit facilement se repérer » (03.11) ; « voir tout son plan d'un coup d'œil » (01.11). Non-régression : chaque tuile, sous-titre `unter` et ancre `zentrale.<id>.<view>` existe encore (pastille avec `title`, ou tuile sur la Ressortseite) ; « Ressortband : volle Szene » rend la scène de 240 px à qui la veut (Q1). Coût : moyen. Lot : L4.

### 8.3 L'or à trois emplois (Gold in drei Ämtern)

Par écran, l'or (`--akzent` #B0893C ; `--nacht-gold` #C9A55C sur navy ; `--akzent` #D4BC85 en sombre) ne fait que trois choses :

1. **Le filet** (2 px, 1 px en sombre) : le trait sous l'onglet actif des Bereiche (40 px, le motif que le propriétaire a choisi), le liseré gauche de la carte-héros, la Frist qui se remplit, le trait de 3 px devant le nom d'une Baustelle. Jamais un rail, jamais un soleil (05.11).
2. **UN `btn-prim`** : le geste qui fait avancer l'écran (« + Baustelle », « Bestätigen », « Speichern », « Hochladen » côté MA). Il garde le dégradé de la marque (`styles.js:134`, `--gold` l.2166 : les deux dégradés non décoratifs de DESIGN-PREMIUM §8.4). Encre `--akzent-tinte` #221A08 : 5,32:1 sur #B0893C, 9,29:1 sur #D4BC85.
3. **Le chiffre héros ou la pastille active** en or-doux : fond `--akzent-weich` (#F4EBD6 / #26221A), texte `--akzent-tx` (#6F5926 / #D4BC85) : 5,65:1 clair, 8,54:1 sombre. Jamais `--akzent` comme texte sur une surface pâle (2,73:1, `styles.js:9411`).

**Les « Öffnen » répétés** gardent libellé, place et action ; ils passent en `btn-ghost` avec chevron, et la LIGNE entière devient cliquable sur 44 px (même nombre de clics, cible trois fois plus grande).

| Écran | Aplats or aujourd'hui | Après | Où va le geste |
| --- | --- | --- | --- |
| Zahlen-Cockpit | 6 | 1 : Push → or-doux ; 4 « Öffnen » → ghost + ligne 44 px ; tuile active → or-doux | mêmes `onClick`, mêmes ancres |
| Leistungsnachweise | 2 | 1 : « Rückgaben prüfen » reste `btn-prim` | « Zuordnung » en ghost |
| Plan MA | « Wecker laden » pleine largeur + Push | 0 sur Plan (ghost 44 px, §7) ; l'or vit sur Heute (« Hochladen ») | mêmes gestes |
| Lage | bannière Push or | or-doux, en fin de page (Q9) | `PushEinladung` inchangé |

Banc : ≤ 2 aplats or plein par capture (le `btn-prim` et, au plus, la pastille active de la Ressort-Leiste). Mot servi : « l'accent se mérite » (DESIGN-PREMIUM §1.1). Coût : petit par écran. Lots : L1 (Knopf), L15-L28.

### 8.4 Le rouge se mérite (Rot muss verdient sein)

Deux pastilles, dessinées par le Baustein `Zähler` et décidées par la fonction pure `src/lib/zaehler-ton.js`, qui ne lit que ce que la file (`lib/entscheidungen.js`) et les compteurs savent déjà :

- **Présence** : chiffre 11 px / `--fw-text` en `--tx-muted` sur `--flaeche-tief`, pilule 18 px, même place qu'aujourd'hui. Sur navy : `--nacht-dunst` sur `--nacht-elfenbein` à 8 % (à mesurer : color-mix).
- **Danger** : `--st-gefahr` en aplat, `--st-voll-tx` dessus (6,88:1 clair, 7,83:1 sombre), seulement si un fait de la Zentrale remplit une des quatre conditions, toutes lues dans des champs existants :

| Condition | Champ lu | Déjà calculé |
| --- | --- | --- |
| A · Frist dépassée | `frist < jetzt` | `entscheidungRang`, `entscheidungen.js:1086-1088` |
| B · Schicht unvollständig à moins de 48 h | le compte « n Schichten unvollständig » du Wochenplan, filtré sur `beginn − jetzt < 48 h` | la source du compte du §5.1 (fichier à nommer par L1 : à mesurer) |
| C · kritisch non pris en charge | `schwere === "rot"`, `impakt === "sicherheit"`, sans `uebernahmeAufgabe` | `entscheidungen.js:1402, 1422` |
| D · Schein abgelaufen avant l'Einsatz | `pflicht_vor_einsatz`, `ma_nicht_planbar`, `fuehrerschein_laeuft_ab` ; `nachweis_laeuft_ab` si l'expiration précède le prochain `beginn` | `entscheidungen.js:596, 298, 723, 683` |

**La table par Zentrale** (`ZENTRALEN`, `zentralen.js` ; `ziel` des règles, `entscheidungen.js:235-860`) :

| Zentrale (`id`) | Règles qui peuvent rendre « rot » (condition) | Sinon |
| --- | --- | --- |
| Disposition (`planung`, 7 modules) | `schicht_problem` (A, C), `einweisung_fehlt` (C, D), Schichten unvollständig (B) ; `dokument_auffaelligkeit` est `info` : jamais | présence |
| Leistungsnachweise (`ln`) | `ln_fehlt`, `ln_abgelehnt`, `ln_zuordnung_abweichung` (A) ; les cinq règles orange `ln_*` (A) | présence |
| Kraftstoff (`fuel`) | `kraftstoff_offen`, `beleg_fehlt` (A) | présence |
| Fuhrpark (11 modules) | `fuehrerschein_laeuft_ab` (D), `fahrzeug_tuev_laeuft_ab` (A) | présence |
| Unterkunft | `unterkunft_fehlt` (A ; B si l'Einsatz est à moins de 48 h) | présence |
| Fahrgemeinschaften | `fahrt_nach_planaenderung` (B) | présence |
| Material (2 modules) | `material_nicht_bereit` (B), `material_rueckgabe_ueberfaellig` (A) | présence |
| Lohn & Gehalt (4) | `lohn_ist_abweichung`, `monat_nicht_abschliessbar` (A) | présence |
| Controlling (`statistik`, 6) | aucune règle ne vise ces écrans | toujours présence |
| Koordination (7) | `aufgabe_ueberfaellig` (A), `bericht_kritisch` (C), `aufgabe_blockiert` (A) | présence |
| Kommunikation (7) | `schicht_unbestaetigt` (B), `abwesenheit_offen` (A), `lohn_abrechnung_ungesehen` (A) ; les messages non lus de `msgs` ne sont pas dans la file : chiffre gardé, Herkunft « Posteingang » | présence |
| Qualitätsmanagement (3) | `nk_wirksamkeit_offen` (C), `nk_frist_ueberschritten` (A) | présence |
| Projekte | aucune règle | toujours présence |
| Assistenz (lage, assistent, entscheidungen) | le compteur d'Entscheidungen est le `gesamt` de la file : danger si un fait remplit A ou C | présence |
| Protokoll & Archiv (4) | `bericht_kritisch` (C) seulement pour un profil dont `zielFuer` (l.1306) renvoie `berichte` ici | présence |
| Verwaltung & System (3) | aucune règle ; les alertes de System-Health gardent leur chiffre | toujours présence |
| Mein Konto (`team`) | aucune règle | toujours présence |
| Personal (7) | `ma_nicht_planbar`, `pflicht_vor_einsatz` (D), `kontrolle_offen`, `nachweis_laeuft_ab` (A, D) | présence |

**Source muette.** `zaehlerFuerMenue` rend `null` quand toutes les sources se taisent (`entscheidungen.js:1349-1368`) : la pastille écrit « — » en présence, `title` « nicht gemessen » ; quand une partie seulement se tait (`zaehlerUnvollstaendig`, l.1371), le chiffre s'écrit, le ton reste présence et le `title` nomme la source muette. Si une condition est vraie sur un fait mesuré, la pastille est rouge même si une autre source se tait : jamais un danger inventé, jamais un danger caché.

**Le rouge MA.** La carte « Nächste Schicht » reste rouge pour heute et morgen, bernstein à 2-3 jours, navy ensuite (`ma-start.js:358-368`, ordre du 01.11 : « Je préférais la couleur rouge d'avant. La couleur bleue est si monotone. »). C'est un rouge d'imminence : jeton `--held-rot` (= `C.bordeaux` #7F1D1D dans les deux thèmes, texte `--st-voll-tx` clair dessus 10,02:1), distinct de `--st-gefahr` (§5.11).

Mot servi : « très peu de couleurs » (08.10), « jamais un zéro inventé ». Non-régression : chaque compteur garde son chiffre, sa place et son `title` ; une pastille de danger reste rouge. Coût : petit (fonction pure testée, `menueZentralen.js`, la ligne d'App.jsx des badges `NAVG`). Lots : L1, L9 (Arbeitsvorrat, Zähler-Bank).

### 8.5 La matière (das Material)

| Matière | Clair | Sombre | Emploi |
| --- | --- | --- | --- |
| **Papier** | `--grund` #FAF8F4 plat (le dégradé de `.app-bg`, `styles.js:2166`, reste ; rien ne s'ajoute) | `--grund` #141922 | fond de page |
| **Carte** | `--flaeche` #FFFFFF, haarlinie `color-mix(in srgb, var(--tinte) 8 %, transparent)`, rayon `--r-m` (16 px par alias), aucune ombre | `--flaeche` #1B222D, même haarlinie (à mesurer), aucune ombre | `.sec`, `.kpi`, `.mcard`, Zeile, Tafel |
| **Carte-héros** (une par écran) | `--flaeche`, ombre longue `--sh-2`, rayon `--r-l` 20 px, filet or 2 px à gauche | `--flaeche-hoch` #232C39, pas d'ombre, lumière intérieure `inset 0 1px 0 color-mix(var(--akzent) 8 %)` | Nächster Schritt, « Heute im Einsatz », Nächste Schicht MA, ModulKopf |

Paliers du sombre : #141922 (papier) / #1B222D (carte) / #232C39 (ce qui monte : héros, modale, Werkbank) ; #161C26 pour ce qui rentre (tête collante, zébrage). En clair la hauteur se porte par l'ombre, en sombre par la surface (DESIGN-PREMIUM §3), sans exception. Ombres : `--sh-1/2/3` seulement (`styles.js:5610-5612`) ; `--hg-sh-*`, `--sh`, `--sh2` deviennent des alias (§9, jamais un retrait : DESIGN-PREMIUM §10.3) ; d26 compte les ombres littérales à cliquet (309, elles ne peuvent que baisser). Survol d'une carte cliquable : l'ombre s'allonge (`--sh-1` → `--sh-2`, 120 ms), jamais de translation ; le `translateY(-1px)` de DESIGN-PREMIUM §5 reste dans la couche legacy et n'entre dans aucun Baustein. Mot servi : « Höhe entsteht durch lange, weiche Schatten » (HAUT §1.1) ; « la carte est trop espacée pour rien, ça fait grossier » (03.11) : padding `--sp-4`, tête d'Abschnitt 40 px (§6). Coût : moyen. Lots : L0 (alias), L2, L3.

### 8.6 La typographie (die Schrift)

**Inter seule** (`FONT_STACK`, `tokens.js:35`). Les 24 polices de Mein Konto et les 9 crans de 80 à 200 % restent (Wortlaut 202, 12.09 : « agrandir et baisser la taille à volonté de la police… seul le master peut changer ces détails pour toute l'app ») ; le réglage est par appareil et pose `--fs-*` en ligne sur la racine (`ui-schrift.js:95-130`) : tout grandit ensemble, la barre comprise.

**Quatre graisses**, selon la charte 453 §3 et les jetons P0 (`styles.js:9391`) :

| Graisse | Jeton | Emploi |
| --- | --- | --- |
| 400 | nue | le corps : phrases, cellules, aides, `unter` d'une tuile, Fußnote |
| 600 | `--fw-text` | texte fort, titres d'Abschnitt et d'écran courants, boutons, pastilles, sourcils, nom de Baustelle |
| 800 | `--fw-stark` | chiffres héros, titres de Kopfzeile et de scène (26-30 px), anneau du ModulKopf |
| 900 | `--fw-zahl` | réservé au chiffre héros de la Lage ; jamais en littéral (plafond 135, marge zéro), seul `var(--fw-zahl)` est permis |

Interdits dans les couches neuves : 500, 650, 700, 750, 850 ; toute taille hors `--fs-*` ; 700 ou 900 sur un texte (453 n°3). Les 35 « 650 » de `hautDeGamme.js` et les 285 « 700 » vivent dans la couche legacy gelée. Ne pas écrire « Inter 400-700 » : c'est la charte 453 qui fait foi, HAUT §1.3 lui cède.

**Capitales** uniquement pour les sourcils (11 px / 600 / +0,08 em, `--tx-muted` ou `--akzent-tx`, comme `.sx-eyebrow`, `startseiteReal.js:176`) et les titres d'Abschnitt (c'est un Wortlaut : 107 des 114 `<Sec t>` sont en versales). Tuiles, boutons, pastilles en minuscules. **Chiffres tabulaires** seulement dans les colonnes (heures, montants, compteurs, KW) ; un chiffre héros est proportionnel et serré (−0,02 em, `.sx-stat-n` l.81).

**Les six rôles** `--t-display` 22 / `--t-titel` 19 / `--t-kopf` 15 / `--t-text` 13 / `--t-klein` 12 / `--t-mikro` 10 restent la seule échelle de rôle ; `--t-display`, déclaré et jamais cité (mesure 18), devient le chiffre d'une Kennzahl `karte`. Les H1 de scène citent `--fs-4xl` / `--fs-5xl` par `clamp()` comme `.sx-gruss` (l.44). Interlignes `--lh-eng` 1,25 / `--lh-text` 1,5 / `--lh-lesen` 1,6.

| Pièce | Aujourd'hui | Après |
| --- | --- | --- |
| Titre de `Sec` | 13 px / 650 / +0,075 em, icône dans un carré beige | Abschnitt : 11 px / 600 / +0,08 em, icône au trait 16 dans une tuile 24 |
| Titre de scène (`.zentrale-titel`, `.mod-kopf-titel`) | `--fs-4xl` / 700 | `--fs-4xl` / 800 / −0,02 em |
| Chiffre de l'anneau du ModulKopf | `--fs-3xl` / 300 (`zentraleV2.js:38`) | `--fs-3xl` / 800, anneau 44 px |
| `btn-prim` | 900 / `--fs-lg` (`styles.js:134`) ; 650 dans le Kopf | 600 / `--t-text`, 40 px bureau, 44 px téléphone |
| Sourcil de Kopfzeile | 700 / +0,16 em (`zentraleV2.js:34`) | 600 / +0,08 em |
| Pastille de compteur | 900 (`styles.js:274`) | 600, tabulaire |
| H1 et chiffres héros de la Lage | `clamp(28px, 3.4vw, 40px)` / 800 ; `.sx-stat-n` 800 | inchangés (900 reste une réserve, pas un ordre) |
| Heure et rôle du Kasten | — | 14 px / 600 tabulaire ; 11 px / 600 à chasse fixe (§5.5) |

Mot servi : « Typografische Hierarchie statt Fettdruck » (HAUT §1.3) ; « cohérence absolue » (08.10). Non-régression : aucun libellé réécrit, aucune clé `tt` touchée ; les tables legacy gardent leurs graisses jusqu'à leur migration en Tafel. Coût : petit par Baustein. Lots : L0, L1-L3, L15-L28.

### 8.7 Les icônes (die Symbole)

**Un registre au trait.** `LinienIcon` (52 noms, `src/modules/gemeinsam/LinienIcon.jsx`) devient le registre `Symbol` (~90 noms, trait 1,75 px, coins ronds, `currentColor`, tailles 16 / 20 / 24 / 32) ; `I.*` (28 SVG, `App.jsx:830`) et `DtIcon` (12) restent exportés comme alias vers le même dessin : aucun import ne casse, les 429 bancs `renderToStaticMarkup` rendent. Les 18 Zentralen portent déjà leur nom au trait (`linie: "fuel"`, `"truck"`, `"bett"`, `"auto"`, `"plan"`, `"verlauf"`, `"box"`, `"calc"`, `"chart"`, `"cockpit"`, `"chat"`, `"schild"`, `"doc"`, `"stern"`, `"check"`, `"einstellungen"`, `"person"`, `"users"`) : barre, Ressort-Leiste et Ressortseite ne rendent que `linie` ; les 17 emoji `ic` (✅ deux fois) restent dans la table (n°60) et ne s'affichent plus à une position d'icône. Idem `DROLE_IC` (`roles.js:61`, 15 emoji de profil) : le menu du compte montre l'avatar et le profil en texte.

**Emoji → Symbol, aux positions d'icône seulement.** 2 748 emoji dans les modules et 587 dans App.jsx (P10). Un registre `EMOJI_ZU_SYMBOL` (📋 → `liste`, 🗂 → `ordner`, 🔎 → `suche`, ⛽ → `tank`, 🚐 → `bus`, 🏠 → `haus`, 🗓 → `kalender`, 📜 → `rolle`, 📦 → `box`…) s'applique là où l'emoji est un icône (`empty-ic`, `ic:`, titres de `sec-h`, tuiles, pastilles d'Anträge) et jamais dans le texte libre (chat, Schwarzes Brett, noms saisis). Pas un lot unique de 3 335 occurrences : Ressort par Ressort dans L15-L28, compté par d26 (emoji-icônes à cliquet). Les 9 pastilles d'Anträge passent au jeu `MaIcon` étendu (L13).

**Les boutons sociaux** du Profil MA (Facebook, Instagram, TikTok aux couleurs des marques) deviennent trois glyphes monochromes navy sur liseré, mêmes URL (§7). Mot servi : « ça c'est affreux » (03.11) ; « professionnelle » (453 n°17). Coût : moyen (registre), petit par Ressort. Lots : L1, L13, L15-L28.

### 8.8 Le mouvement (die Bewegung)

**Trois tempos**, déjà déclarés : `--tr-fix` 120 ms (survol, pression), `--tr` 170 ms (pastilles, focus, trait d'onglet), `--tr-ein` 200 ms (dépliage, Blatt) ; `--tr-slow` 220 ms reste pour les surfaces qui le citent depuis le 05.09. Courbe unique `cubic-bezier(.2,.7,.3,1)` (`styles.js:9365`). **Six mouvements nommés**, écrits une fois dans `src/styles/grund/bewegung.css` :

| Mouvement | Quoi | Durée | Propriété |
| --- | --- | --- | --- |
| Erscheinen | entrée d'un écran : le CONTENU seul fond, la coque ne bouge jamais | 160 ms | `opacity` |
| Heben | survol d'une carte ou d'une ligne cliquable : l'ombre s'allonge | 120 ms | `box-shadow` |
| Drücken | pression d'un bouton | 120 ms | `transform: scale(.985)` sur le bouton seul |
| Gleiten | Seitenblatt, Blatt, tiroir du Kasten | 180 ms | `transform` du panneau, `opacity` du voile |
| Zeichnen | la coche se dessine (`stroke-dashoffset`) sur une case validée du Wochenplan et sur Bestätigen MA ; l'anneau or respire une fois à l'arrivée sur une ligne (420 ms, 453 n°4) ; la pastille n/m pulse une fois à la confirmation | 240 / 420 ms | `stroke-dashoffset`, `box-shadow` |
| Leeren | « tout est fait » : la liste se vide ligne par ligne puis l'okrow apparaît | 170 + 240 ms | `height`, `opacity` |

**Interdits** : cascade d'entrée, `document.startViewTransition`, toute transition de la coque (Leiste, Kopfleiste, Ressort-Leiste, Daumenleiste), `transform` sur une case de la grille du Wochenplan (374) et sur toute barre collée (n°301, n°438), la coche dessinée sur les `input[type=checkbox]` natifs des 48 modules (elle exige `appearance: none` partout : régression large pour un gain micro), le reflet qui traverse un squelette (dégradé), toute animation qui pousse (compte à rebours, série).

**`prefers-reduced-motion`** : la garde globale (`styles.js:2059`) reste ; en plus `--tr-fix` et `--tr-ein` tombent à 0 ms, Erscheinen devient une opacité seule de 120 ms, l'anneau qui respire devient un anneau fixe de 2 s, Zeichnen montre la coche sans la tracer ; `prefers-reduced-data` coupe les mêmes choses (§9). Mot servi : « micro-interactions premium » (08.10) ; « nie transform » sur les barres (HAUT §1.7) ; « rapide » (100-200 écrans par jour : une cascade est une latence). Non-régression : aucun geste ne dépend d'une animation ; les bancs reduced-motion restent verts. Coût : petit. Lots : L0, L8 (coche des Kästen), L12 (Bestätigen MA).

### 8.9 Les moments du jour (die Tageszeiten) et la fête discrète

Cinq salutations horaires existent (`App.jsx:964`) et rien ne change ensuite. Une fonction pure `src/lib/smart/moment.js(date, faits, schicht)` rend un `tagesphase` en LECTURE SEULE, jamais une écriture, jamais un « Tag abschließen » :

| Moment | Condition | Sous la salutation |
| --- | --- | --- |
| Morgen-Brief | avant 11 h, aucune pastille de danger | trois lignes 15 px / 400 : « Heute arbeiten 4 Leute auf 4 Baustellen. 5 Punkte warten auf dich. Zuerst : Bestätigungen nachfassen (14). » |
| Tag | le reste du jour | la carte Nächster Schritt (§6) |
| Feierabend | ≥ 17 h ou file du jour vide | okrow calme (`--st-ok-fl`, liseré `--st-ok`) : « Heute erledigt : 8 Aufgaben, 11 Nachweise · Morgen wartet : Rheinbrücke 06:00 », ou « nicht gemessen » |
| Freitag | vendredi après la dernière Schicht planifiée (`data.weeks` ; sans droit `plan` : « nicht gemessen ») | carte ivoire filet or « Die Woche ist geschafft », trois chiffres réels 28 px / 800 |
| Alles erledigt | file vide | « Alles erledigt — nächste Frist : Mo 08:00 » |

Côté MA, le moment se calcule sur la Schicht, pas sur l'horloge (équipe de nuit : « Feierabend » à 06:15, pas à 17 h) : « Morgen : Neustadt 08:00 — gute Nacht, Fabian. » Désactivable dans Mein Konto (« Tagesworte : an · aus »). Aucun confetti, aucune série, aucun compte à rebours ; les compteurs diminuent, ils n'augmentent jamais pour pousser. Verset du jour : Q11 seulement, rien de dessiné ici.

**La fête discrète.** Anniversaire MA : carte ivoire filet or, gâteau au trait 24 px, « Alles Gute zum Geburtstag, Fabian ! » 17 px / 600, le texte existant (`App.jsx:19775`) 15 px / 400, un bouton ghost « Danke » qui la ferme pour la journée. Côté Dispo, la ligne existante (`App.jsx:6328`) devient une ligne douce de la Lage « Heute hat Milan Geburtstag » avec « Gratulieren » (ouvre Mitteilungen). Le `.bday-banner` (`styles.js:1468`) reste dans la couche legacy gelée et n'est plus monté par la coque neuve ; texte et gratulation automatique restent. Mot servi : « L'accueil doit être chaleureux… qui donne envie » (01.11) ; « Belohnung für getane Arbeit — kein Konfetti » (HAUT §1.5). Coût : petit. Lots : L10, L12.

### 8.10 Les squelettes, les états vides, les messages (Skelett, Leer, Meldung)

**Squelettes** de la même géométrie que l'état plein (457 : la page ne saute pas) : lignes 56 px, chiffre 40 px, anneau 44 px, blocs `--flaeche-tief` rayon `--r-s`, pulsation d'OPACITÉ .55 → .85 en 1,2 s (aucun dégradé : plafond 178, marge 1), `aria-busy="true"` et « wird geladen » pour les lecteurs d'écran. Portée du socle : la Lage (Nächster Schritt, « Heute im Einsatz », « Jetzt erledigen »), le ModulKopf partagé, Heute MA (carte Nächste Schicht, « Jetzt zu tun »), les Kennzahlen `karte` et `ring`. Pour les 48 modules : une convention `<Skelett wie="zeile|karte|zahl">`, posée écran par écran (L15-L28). Si une source se tait, la carte rend « nicht gemessen » avec son grund (`lage-dim-nicht`, `Lage.jsx:66`), jamais « 0 ».

**États vides.** Les 15 variantes (`sm-leer`, `qmu-leer`, `kvb-leer`…) se ramènent au Baustein `Leer` : icône au trait 32 px `--tx-muted`, phrase factuelle 15 px / 400 (« Heute ist niemand eingeplant. »), UN geste or-doux (« Woche planen »), un lien secondaire (« Letzte Woche ansehen »), fond `--flaeche-tief`, bord pointillé `--linie-stark`, hauteur fixe ≥ 120 px ; `grund` obligatoire (`nicht-geladen` ≠ `nicht-gemessen` ≠ leer : `null` n'est pas `[]`). Chaque vide garde sa phrase (clé `tt`) ; on ajoute un geste, on ne retire rien.

**Messages.** Quatre gabarits dans `src/lib/ton.js` : Erfolg (« Gespeichert. » + nom de l'objet, okrow, 3 s) ; Abgelehnt, erklärt (« Noch nicht möglich : die Schicht hat keinen Nachweis. » + geste de sortie « Nachweis anfordern », 6 s ou fermé) ; Warnung (ambre, « Der Plan wird erst Freitag sichtbar. », 6 s) ; Info (`--st-info-fl`, « Stand 08:18 · offline », 4 s). `.toasts` est déjà en bas à droite (`styles.js:171`, au-dessus de la `.tabbar` MA) et y reste : marge de 88 px pour le J (bureau `right: 88px` ; téléphone `bottom` = Daumenleiste + 12 px, à gauche du J), un toast visible à la fois, pile ≤ 3, le plus ancien part en fondu 160 ms, `pointer-events: none` conservé (Wortlaut 473). Le `title` d'un bouton désactivé dit la phrase du toast ; jamais un code d'erreur à l'écran (Diagnose, « Details »). **La carte d'arrivée de la cloche** (`NotificationBell.jsx:265`, aujourd'hui un bloc « 8 neue Benachrichtigungen » qui couvre « Link kopieren » sur D01) devient une LIGNE de 320 px sous la cloche, 9 s, fermée par Échap, jamais un voile. Mot servi : « le refus s'explique » (11.08) ; « messages bien rédigés », « rassurante » (08.10). Coût : petit. Lots : L1 (Leer), L2 (Skelett), L3 (Meldung), L11 (cloche).

### 8.11 Le thème sombre dessiné (das gezeichnete Dunkel)

Le sombre n'est pas une inversion : c'est un dessin avec ses paliers. Tout vit dans `src/styles/grund/tokens.css` (le seul fichier à hexadécimaux : clair, `[data-theme=dark]`, `prefers-color-scheme` pour « Standard = système ») ; AUCUN `[data-theme=dark]` dans `src/bausteine/` ni `src/zentralen-css/` (banc d26). Les valeurs sont celles de `tokens.js` et du bloc P0.

| Surface | Clair | Sombre | Note |
| --- | --- | --- | --- |
| Coque (barre, Daumenleiste, Kopf MA) | #0C1826 | #0C1826 | ne bascule pas (`--coque-*`, DESIGN-PREMIUM §12, banc p3.coque) |
| Ressort-Leiste, Ressortseite, ModulKopf soudé | #0C1826 (`--navy`) | #13233A (`C.shell2`) + liseré 1 px #3A4656 en bas | la scène ne se noie plus dans le fond (K01) ; tuiles de Ressortseite #1B324E |
| Papier / carte / ce qui monte / ce qui rentre | #FAF8F4 / #FFFFFF / #FFFFFF + `--sh-3` / #F1ECE2 | #141922 / #1B222D / #232C39 / #161C26 | `--grund`, `--flaeche`, `--flaeche-hoch`, `--flaeche-tief` |

**L'or de nuit.** `--akzent` = #D4BC85 ; `btn-prim` sombre = or de nuit + encre #221A08 : le dégradé de la marque n'est pas remplacé, ses deux arrêts citent `var(--akzent-hell)` et `var(--akzent)` (alias dans `tokens.css`, `--akzent-hell` = `C.primSoft` en clair) et basculent avec le thème : plafond 178 intact. Filets or de nuit à 60 % (`color-mix`), or-doux #26221A avec texte #D4BC85. Jamais #B0893C sur une surface sombre (K01 montre le bouton or du clair resté tel quel).

**Les états** : danger #E39A96 sur #2A1614, présence #9AA4B2 sur #232D3A, ok #8FD19E sur #16261A, warn #D9A05B sur #2E2213, info #9CC0EA sur #16212E (`styles.js:9484-9488`). Kasten unvollständig sombre : fond #2A1416 (`C.nachtRot`), liseré #C2635F (§5.5), texte #F2B8B8. **Le focus** : `--fokus` #D4BC85, anneau 2 px décalé de 2 px sur tout élément interactif, scène comprise (où `--nacht-creme` sert aujourd'hui, `zentraleV2.js:44`) : une seule règle.

**Ce qui est retiré** (par `scripts/stil/legacy-css.mjs` à la génération de `legacy.css`, le texte de `styles.js` ne change pas) : le halo (`zentraleV2.js:31`, retiré à la source dans la couche), le filtre `[data-theme=dark] .wchip{filter}` (`styles.js:1700`, déjà neutralisé pastille par pastille par `dunkel.js:16`), les quatre `!important` sur `th`/`td` (`styles.js:1673-1674` ; `thead th` cite déjà `--flaeche-tief`, l.9710). Plafond 99 → 95, les deux domiciles (`DESIGN-PREMIUM.md` §8.2, `p2.phasec-premium:942`) dans le même commit. `dunkel.js` reste tel quel tant que la couche legacy vit.

**Table de contraste** (ratios WCAG calculés sur les hex de `tokens.js` et du bloc P0 ; seuil 4,5 pour tout texte, 3,0 pour un liseré ou un anneau ; « à mesurer » quand la paire dépend d'un `color-mix`) :

| État / pièce | Taille | Clair → ratio | Sombre → ratio |
| --- | --- | --- | --- |
| Texte principal sur papier / carte / ce qui monte | 13-15 px | #1A2738 sur #FAF8F4 **14,23** ; #FFFFFF **15,09** | #E4EAF2 sur #141922 **14,56** ; #1B222D **13,21** ; #232C39 **11,64** |
| Texte secondaire `--tx-muted` sur carte | 12 px | #5F656F / #FFFFFF **5,87** | #9AA4B2 / #1B222D **6,34** |
| Sourcil 10-11 px sur ce qui rentre / ce qui monte | 10-11 px | #5F656F / #F1ECE2 **4,99** ; / #FFFFFF **5,87** | #9AA4B2 / #161C26 **6,91** ; / #232C39 **5,59** |
| Or de texte sur papier | 11-13 px | #6F5926 / #FAF8F4 **6,32** | #D4BC85 / #141922 **9,51** |
| Or de texte sur or-doux (pastille active, chiffre héros) | 11-28 px | #6F5926 / #F4EBD6 **5,65** | #D4BC85 / #26221A **8,54** |
| Encre sur `btn-prim` | 13 px | #221A08 / #B0893C **5,32** | #221A08 / #D4BC85 **9,29** |
| Texte et phrase de la Ressort-Leiste | 13 px | #EFE6CE / #0C1826 **14,37** ; #B9C2D0 **9,96** | #EFE6CE / #13233A **12,70** ; #B9C2D0 **8,80** |
| Pastille active de la Leiste (navy sur or de nuit) | 13 px | #0C1826 / #D4BC85 **9,65** | #13233A / #D4BC85 **8,52** |
| Sourcil or sur scène (`--nacht-gold`) | 10 px | #C9A55C / #0C1826 **7,68** | #C9A55C / #13233A **6,79** |
| Pastille de présence | 11 px | #5F656F / #F1ECE2 **4,99** | #9AA4B2 / #232D3A **5,52** |
| Pastille de danger (aplat) | 11 px | #FFFFFF / #A2332F **6,88** | #141922 / #E39A96 **7,83** |
| Marke gefahr / warn / ok / info (encre sur sa surface) | 11 px | **5,82** / **5,64** / **5,29** / **5,12** | **7,63** / **6,74** / **8,88** / **8,63** |
| Liseré ambre / vert du Kasten (seuil 3,0) | 3 px | #8A5119 / #FFFFFF **6,42** ; #376E44 **6,04** | #D9A05B / #1B222D **6,95** ; #8FD19E **8,97** |
| Liseré bordeaux du Kasten | 3 px | #7F1D1D / #FCEEEE **8,88** | #C2635F / #2A1416 **4,29** ; sur carte #1B222D **3,99** |
| Texte du Kasten unvollständig (« 2 fehlt ») | 11 px | #7F1D1D / #FCEEEE **8,88** | #F2B8B8 / #2A1416 **10,18** ; jamais #C2635F en texte (3,99 < 4,5) |
| Carte rouge MA (`--held-rot`), texte ivoire | 13-17 px | #FFFFFF / #7F1D1D **10,02** | idem **10,02** (même jeton) |
| Anneau de focus sur papier / carte / coque | 2 px | #B0893C **3,05** / **3,24** ; #D4BC85 sur #0C1826 **9,65** | #D4BC85 **9,51** / **8,63** / **9,65** |
| Filet or 2 px sur carte (seuil 3,0) | 2 px | #B0893C / #FFFFFF **3,24** | #D4BC85 à 60 % sur #1B222D : à mesurer |
| Haarlinie (`--tinte` 8 %), lumière intérieure (`--akzent` 8 %), liseré de Leiste #3A4656 sur #13233A (**1,65**) | 1 px | décoratifs, aucune information portée | à mesurer (color-mix) |

Deux lignes demandent attention : le liseré bordeaux sombre #C2635F tient le seuil d'un liseré (4,29 / 3,99) mais ne doit JAMAIS écrire du texte (le texte prend `--st-gefahr` #E39A96, 7,83 sur papier) ; l'anneau de focus clair #B0893C tient 3,05 sur le papier, le chiffre d'aujourd'hui, inchangé. Le banc (C) remesure ces paires sur `tokens.css` (sonde a9) avant de poser ; toute paire « à mesurer » passe au navigateur (`scripts/design-haut/messen.cjs`) avant d'entrer dans un Baustein.

Mot servi : « tout doit vraiment être en dark mode, raffiné et premium » (03.11). Non-régression : le clair ne bouge pas d'un pixel (les jetons clairs citent `C`, égalité prouvée par le banc p0) ; Hell / Dunkel et les deux thèmes restent ; `dunkel.js` est conservé. Coût : petit (jetons), moyen (coque). Lots : L0, L4, L5a.

### 8.12 L'impression (der Druck)

Le bloc `@media print` existant (`styles.js:9501-9517`) remet les 24 jetons en clair et `styles.js:896` masque `.side`, `.mainbar`, `.toasts`. La couche neuve ajoute : les scènes navy et la Ressort-Leiste ne s'impriment pas (sinon une page bleu nuit pleine sort de l'imprimante de chantier), ni la Werkbank, les tiroirs, les Blätter, la bande Josan ; `--sh-1/2/3` valent `none` ; les filets or deviennent `--linie-stark` (le PDF d'un Leistungsnachweis ne porte pas d'or) ; chaque état est rendu par un MOT et un glyphe en plus de la couleur (« unvollständig », « bestätigt » : le papier de chantier est souvent en noir et blanc, §5.9). Le banc impression (L5a) rend Wochenplan, Leistungsnachweise et Lohn-Monat en `media: print` et compte zéro surface navy, zéro ombre, un mot par état. Coût : petit. Lots : L0, L5a, L8.

### 8.13 Le banc de la lumière (die Licht-Bank)

`scripts/design-haut/messen.cjs` (Playwright, 15 écrans × clair / sombre × 1440 / 390) est étendu en `scripts/design-haut/licht.cjs` : par capture et par thème, `page.evaluate` relève les éléments visibles d'au moins 32 × 32 px et leur `background-color` calculé, puis compte :

| Mesure | Seuil | Comment |
| --- | --- | --- |
| Surfaces navy (#0C1826, #13233A, #1B324E) | ≤ 1 bloc soudé en plus de la barre latérale | rectangles fusionnés par adjacence |
| Aplats or plein (#B0893C, #D4BC85, #C9A55C en fond) | ≤ 2 | exceptions nommées par capture : tuiles d'une Ressortseite, pastille active de la Leiste |
| Pastilles rouges (`--st-gefahr` en fond) | = le nombre de Zentralen pour lesquelles `zaehler-ton` renvoie `gefahr` sur le jeu de données de la démo | la fonction pure appelée dans le même `evaluate` |
| Prénom salué | = 1 dans le DOM visible de la coque et de la tête | `textContent` |
| Graisses | aucune valeur hors 400 / 600 / 800 / 900 dans un nœud de Baustein | `getComputedStyle` |

Rouge, le banc nomme la capture, le thème et la règle fautive : c'est lui qui aurait arrêté `kopfPremium.js` le 05.11. Il tourne sur les deux coques ; seule la coque 2026 est bloquante. Coût : petit. Lot : L5a.

### 8.14 Lots et bancs touchés

| Lot | Ce chapitre y met | Fichiers | Bancs à réviser | Critère de rendu | Taille |
| --- | --- | --- | --- | --- | --- |
| L0 Grund | `tokens.css` (clair, sombre, système, print), alias `--r`→`--r-m`, `--sh`→`--sh-2`, `--hg-*`, `--akzent-hell`, `--held-rot` ; `bewegung.css` ; `legacy-css.mjs` neutralise le filtre `.wchip` et les 4 `!important` | `src/styles/grund/*`, `scripts/stil/legacy-css.mjs`, `DESIGN-PREMIUM.md` §8.2 | `p2.phasec-premium:942` (99 → 95), `p0.design-premium`, `_kaskade.js` (`@layer`) | 0 hex hors `tokens.css` ; les 30 contrastes P0 égaux aux valeurs lues | moyen |
| L1 Bausteine A | Knopf (600, 40 / 44 px, `scale(.985)`), Marke, Zähler + `zaehler-ton.js` (table §8.4, tests : source muette → présence), Symbol + registre, Leer | `src/bausteine/*`, `src/lib/zaehler-ton.js` | `charte4b`, bancs des badges `NAVG` | pastilles rouges = dangers réels sur la démo | moyen |
| L2 Bausteine B | Kennzahl, Skelett (opacité), Abschnitt (11 / 600), Zeile, Karte / Karte-Held | `src/bausteine/*` | les 65 fichiers d'épingles `.sec-*` (remplacés par d26 pour la feuille neuve) | squelette = hauteur pleine ± 0 px ; ombres `--sh-*` seules | moyen |
| L3 Bausteine C | Meldung (`ton.js`, 88 px, pile ≤ 3), Dialog / Blatt (Gleiten) | `src/bausteine/*`, `src/lib/ton.js` | `wortlaut-473` | aucun toast sur le J aux deux largeurs | petit |
| L4 Schale | une scène par écran, soudure 56 + 72, halo retiré, Leiste sombre #13233A + liseré, Lage sans scène, focus or de nuit | `src/schale/*`, `ZentraleBand.jsx`, `src/styles/zentraleV2.js`, `menueZentralen.js` | `ln-navigation-bleibt-fest`, `p3.coque`, `agenten-responsive-shell` | banc de la lumière vert sur 69 écrans × 2 thèmes | grand |
| L5a Bancs | `licht.cjs`, banc impression, sonde a9 sur `tokens.css`, d26 (graisses, rayons, ombres, emoji-icônes à cliquet) | `scripts/design-haut/*`, `src/__tests__/d26.*` | aucun | verts sur la coque `alt`, bloquants en `2026` | moyen |
| L8 Wochenplan III | coche dessinée (Zeichnen), glyphes SVG, print du plan | `wochenplanZeilen.js`, `DispoFalten.jsx` | `wochenplan-schirm-bank.mjs` | aucun `transform` dans `.wm-*` | moyen |
| L10 Lage | `moment.js` (lecture seule, tests midi / minuit / fuseau), Morgen-Brief, Feierabend, Freitag, fête Dispo, Push en fin de page | `Lage.jsx`, `startseiteReal.js`, `src/lib/smart/moment.js` | `r3638-startseite-warm`, `wortlaut-556` | prénom = 1 ; « nicht gemessen » quand `data.weeks` manque | moyen |
| L12 MA I | salutation une fois (H1 de Heute), `--held-rot`, Bestätigen avec coche, moment sur la Schicht, anniversaire en carte ivoire, squelettes de Heute, J au-dessus de la barre | `src/modules/ma/*`, `src/styles/ma*.js`, App.jsx l.19530-22132 | `r3637-ma-plan-schirm`, `design-0311/ma-plan-design`, `hotfix-0311-ma-woche` | MA1 / MAD1 : prénom = 1, rouge = la carte seule | grand |
| L13 MA II | Anträge au trait (`MaIcon`), boutons sociaux monochromes | `src/modules/ma/*` | bancs du Profil MA | 0 emoji-icône sur Anträge et Profil | moyen |
| L15-L28 | or à trois emplois, emoji→Symbol, Abschnitt, Leer, squelettes par convention, `src/zentralen-css/<ressort>.css` | `src/modules/<ressort>/**` | les bancs du Ressort | ≤ 2 aplats or par capture ; emoji-icônes en baisse | moyen par Ressort |

Ce chapitre ajoute des jetons et des alias, jamais un retrait (DESIGN-PREMIUM §10.3) ; la couche neuve n'ajoute aucun hex hors `tokens.css`, aucun `!important`, aucun dégradé, aucun 900 littéral ; quand un lot en retire (L0 : −4 `!important`), il met à jour le document et le banc dans le même commit.


## 9 Vite (schnell) : chargement, chunks, données, rendu

Le septième des vingt principes du 08.10 (charte 453) dit « rapide » : l'app doit paraître rapide et stable. Le 13.09 le propriétaire écrivait « l'application en production fait longtemps dans wird geladen » ; le 30.10 : « Die Mitarbeiter-App dreht und funktioniert nicht » ; le 01.11 : « il doit pouvoir voir tout son plan d'un coup d'œil ». La remise de déploiement du 01.11 mesure en production « Boot 12-20 s ». Rien de ce que les chapitres 3 à 8 dessinent ne vaut si l'écran arrive après douze secondes : ce chapitre fixe ce qui est mesuré, les budgets, le découpage du code, le rendu, les données et le hors-ligne, et les bancs qui ferment la porte du train. Il ne touche ni les données ni le serveur (cadre §0) ; il déplace du code, en charge moins au départ, et en rend moins souvent.

### 9.1 Ce qui est mesuré

Toutes les valeurs ci-dessous viennent du dépôt (`origin/audit/integration-20261104`, train 11), du build du 05.11 et des bancs de la maison. Aucune n'est une estimation.

**Le démarrage.** Le chargement est une chaîne à trois voiles successifs, aucun squelette : `#boot0` statique (index.html, logo et barre d'or sur navy), puis AuthGate « Lädt … » / « Profil wird geladen … » (`src/AuthGate.jsx:1032-1070`), puis App `.boot` « wird geladen » (`src/legacy/App.jsx:3034-3040`) jusqu'à `loaded` (fenêtre de semaines + 25 clés `BOOT_ZUSTAND` + Stammdaten, l.1498-1636). Le routeur a une seule route : `<Route path="*">` (`src/router.jsx:11-19`). `main.jsx` charge `App = faul(() => import('./legacy/App.jsx'))` (l.12), pose le QueryClientProvider et enregistre `/sw.js` en prod.

| Mesure | Valeur | Source |
| --- | --- | --- |
| Boot Mitarbeiter à froid (390 px, CPU ×4, Slow 4G), 28.10 | 14 407 ms ; 2 104 Ko gz de JS ; chunk `geteilt` ≈ 1,2 Mo gz = 9,3 s à 200 Ko/s | `scripts/r355/ma-boot-bank.mjs:6-10` |
| Chaîne mitarbeiter/390 « bedienbar » | 5 068 ms (Maske 1 203, Klick 1 458, App 1 979, geteilt 2 355, Rechte 2 779, Menü 4 265, dernière lecture 4 881) ; 8 vagues, 37 requêtes Supabase, long tasks Σ 1 031 ms | `docs/PERF-BOOT-MESSUNG.json:4443` (bloc `mitarbeiter_390_kette`) |
| Coque `MaSchlank` allumée (local, 29.10) | 2 048 ms bureau / 2 194 ms à 390 ; mais 1 723 Ko gz statiques avant « bedienbar » | `PERF-BOOT-MESSUNG.json` bloc `ma_schlank_an` |
| Production, 01.11 (« Tempo-ROT ») | Boot 12-20 s · Plan kalt 6-7 s · Material 14-17 s · Stammdaten 7-9 s · lohnauto warm 4,8 s | `docs/deploy-uebergabe/DEPLOY-UEBERGABE-2026-11-01.md:46-51` |
| Menu Dispo, 04.11 | 2 722 → 2 192 ms | rapport Mitarbeiter §31 |
| Banc local STAND-30-10 : kalt 390 / warm 390 / kalt bureau / warm bureau | 4,05-4,90 s (mitarbeiter 5,10-5,15 s, seul rôle > 5 s) / 3,00-3,22 s (3 rôles sur 16 ≤ 3 s) / 3,83-4,20 s / 1,77-1,88 s | `docs/perf/STAND-30-10.md` |
| Warm 390 | CPU-bound : script 0,93-1,33 s sous CPU ×4 (parse et exécution, pas le réseau) | `docs/perf/STAND-30-10.md` |
| Requêtes Supabase jusqu'à bedienbar | Dispo 20-23 en 5-6 vagues ; Mitarbeiter 37 en 8 vagues | `docs/PERF-BOOT-MESSUNG.md` |

La valeur de 1 723 Ko gz avec `MaSchlank` allumé dit la chose la plus importante de ce tableau : la coque mince montre les sept Reiter en 2,2 s, mais elle écrit « Wird geladen … » (`src/ma/MaSchlank.jsx`, `S.laedt`) et le critère « bedienbar » du banc (plus de `.boot`, une `nav.tabbar`, aucun texte « Lädt … / wird geladen ») attend donc que `App.jsx` et `geteilt` soient arrivés. Le budget de 600 Ko gz n'est pas tenu aujourd'hui, même allumée : il ne le sera que quand la coque rend elle-même le Plan (§9.3).

**Le paquet.** Build du 05.11 (Vite 8.1.4 / rolldown, 5,43 s, 1 964 modules) : 121 fichiers dans `dist/assets`, 115 `.js`, **0 `.css`** (tout le style est du JavaScript), 17,5 Mo brut / 4,31 Mo gz.

| Chunk | Brut | gz | Rôle |
| --- | --- | --- | --- |
| `geteilt` | 3 162 411 o | 992 324 o | src partagé dans la hülle du boot : repositories, hooks, logique de 48 modules |
| `App` (`legacy/App.jsx`, 22 520 l.) | 1 490 888 o | 450 804 o | le monolithe |
| `stil` (`styles.js` + `tablet.js`) | 1 137 118 o | 186 151 o | la feuille, en JS |
| `geteilt-spaet` | 719 286 o | 209 371 o | partagé par les seuls écrans paresseux |
| `vendor-start` | 471 627 o | 135 073 o | react, router, query, jetons |
| `index` | 342 446 o | 105 395 o | AuthGate, storage, supabase |
| Chemin critique Dispo avant le menu | — | **1 826,6 Ko gz en 6 fichiers** | `index` + runtime + `vendor-start` + `App` + `geteilt` + `stil` |

Le plan de chunks n'est pas écrit à la main : `scripts/lib/chunk-plan.mjs` calcule six groupes depuis le graphe des modules (`vendor-start` 40 / `stil` 35 / `start` 30 / `vendor` 20 / `geteilt` 15 / `geteilt-spaet` 10) et les passe à `build.rolldownOptions.output.codeSplitting.groups` (`vite.config.js:73-78`). Il n'existe **aucun groupe par Ressort** ni aucun groupe pour des Bausteine partagés : tout module de `src/` importé par deux chunks tombe dans `geteilt` s'il est dans la hülle du boot, sinon dans `geteilt-spaet`. `App.jsx` importe statiquement 51 `repository / hooks / logic` de modules (130 imports `modules/`), ce qui ramène dans `geteilt` des modules que d'autres écrans chargent paresseusement : **32 avertissements `INEFFECTIVE_DYNAMIC_IMPORT`** au build. C'est la raison mesurée pour laquelle le Mitarbeiter charge la Disposition entière pour voir sept onglets.

Les écrans paresseux : **53 appels `faul(`** dans `App.jsx` (58 cibles distinctes ; `faul` = `src/components/FaulerBildschirm.jsx:146`, enveloppe de `lazy` avec rechargement de chunk manquant) ; 0 `lazy(` nu, 0 `Suspense`, 0 `memo(` dans `App.jsx`. Le Service Worker borne le cache à `MAX_ASSETS = 140` fichiers (`public/sw.js:38`) : 121 aujourd'hui, **19 de marge**, et le plugin `assetGrenze` casse le build au-delà.

**La feuille.** `src/styles.js` (21 440 lignes, 1 487 855 o sur disque) construit une chaîne `css` de 1 783 174 caractères, 35 % de commentaires (624 175 car.) retirés au build par `scripts/lib/css-kommentare.mjs` ; il reste **1 158 999 o de CSS servis, 192 Ko gz**, injectés en un seul `<style id="josan-app-stil">` par `src/hooks/useAppStil.js` (PERF 03.11 : une fois, plus sept fois). Le navigateur parse donc 1,16 Mo de feuille à chaque démarrage, APRÈS avoir reçu et exécuté le chunk `stil` ; aucun `<link rel=stylesheet>` ne se charge en parallèle du JS ; `NetzBand` et `LadeWache` doivent porter leur style inline parce que la feuille n'est pas là quand ils s'affichent (rapport CSS, mesures 1, 47, 50).

**Les données.** La lecture passe par `sGet` (`src/lib/storage.js:461-513`) : **885 appels dans 134 fichiers** ; TanStack Query est présent dans 96 fichiers (54 composants, 21 `hooks.js` de modules sur 22) mais le `QueryClient` n'est qu'une couche d'invalidation au-dessus de `sGet` : deux caches superposés (TanStack `staleTime` 30 s ; `storage.js` MEM + `geprueftWerte` + miroir `spiegel:` localStorage) et deux politiques. `useMutation` : 3 ; `onMutate` : **0** — l'optimisme vit dans des `setState` d'`App.jsx`. Temps réel : trois canaux (`app_state_rt`, `tabellen_rt`, broadcast privé) et deux filets (20 s, 120 s). Cinq minuteries dans `App.jsx` : abgleich 20 s (l.1816), versionsTout 120 s (l.1824), zaehlen 1,5 s (l.3886), schlag 30 s (l.7069), `uhrTick` 60 s (l.15495) et `maUhr` 60 s (l.19543), plus `reg.update()` 60 s, Versionswache 5 min, `read_from` 5 min ; chacune a son défaut daté, aucune ne coordonne les autres.

**Le rendu.** `App` : 294 `useState`, 95 `useEffect`, 147 `useMemo`, 9 `useCallback`, 429 `style={{`, 358 `toast(` ; `PlanEdit` reçoit 43 props dont 10 setters du parent (l.6934). Virtualisation : 0 bibliothèque, 4 usages de `SichtbarZeilen` / `SichtbarBlock` (IntersectionObserver maison ; Stundenlöhne : 7 406 nœuds → 254 champs). Squelettes : **0** dans les 30 couches de style ; `content-visibility` : 0 ; `startViewTransition` : 0 (et les View Transitions sont rejetées, §0).

**Le hors-ligne.** `public/sw.js` : cache `josan-cockpit-v2`, `/assets/*` cache d'abord (immuables), pages réseau d'abord avec échéance `NETZ_FRIST_MS = 1 500` ms puis cache, `/fonts/*` cache + revalidation, **Supabase non intercepté** (les données hors ligne ne viennent que du miroir `spiegel:` de `storage.js`, quota ≈ 5 Mo, `file:` / `foto:` / `backup:` / `eventlog_archiv` exclus). Après un démarrage à froid sans miroir, le salarié ne voit pas son plan (audit K4 30.10, domaine 35). La file d'écriture (`ausstand*`, IndexedDB `outboxIdb`) existe ; `OfflineLeiste` ne parle que quand elle a quelque chose à dire ; `wartetInSchlange(keys)` (`src/lib/ehrlicheRueckmeldung.js:21`) remplace « gespeichert » par `WARTET_TEXT` quand la clé est en file (App.jsx:20716, 20733) ; `UnterwegsLeiste` (copie locale, gestes en attente, provenance) n'existe que dans la Sakra-Mappe (`src/components/UnterwegsLeiste.jsx`).

### 9.2 Les budgets

Un budget est une mesure qui fait rougir un banc. Les quatre premiers existent déjà dans la maison ; les suivants sont ajoutés par ce concept et mesurés par les bancs du §9.7.

| Budget | Valeur | Où il est mesuré | État aujourd'hui |
| --- | --- | --- | --- |
| Première vue « bedienbar » à chaud, 390 px, CPU ×4 | < 3 000 ms | `scripts/r355/warm-zeit.mjs`, `ma-boot-bank.mjs` | 3,00-3,22 s Dispo ; 3,94 s MA |
| Première vue « bedienbar » à froid, 390 px, Slow 4G | < 5 000 ms | `scripts/r355/boot-zeit.mjs`, `ma-boot-bank.mjs` | 4,05-4,90 s ; MA 5,15 s (banc), 12-20 s (prod) |
| JS statique avant le premier clic du Mitarbeiter | ≤ 600 Ko gz (`ma_schlank` an) | `ma-boot-bank.mjs --budget-kb 600` | 1 723 Ko gz |
| Fichiers dans `dist/assets` | ≤ `MAX_ASSETS` (sw.js) | plugin `assetGrenze` | 121 / 140 |
| Frappe dans la recherche « / » du Wochenplan | < 16 ms par frappe (une frame) | `wochenplan-schirm-bank.mjs` étendu (§5.9) | à mesurer |
| Ouverture du tiroir de Kasten | < 100 ms jusqu'au premier rendu de la tête | `wochenplan-schirm-bank.mjs` étendu | à mesurer |
| Décalage de mise en page au boot (CLS) | 0 entre le squelette et l'écran (même géométrie) | `boot-zeit.mjs` (+ `PerformanceObserver layout-shift`) | à mesurer (trois voiles pleins aujourd'hui : le CLS est celui d'un écran qui apparaît d'un bloc) |
| CSS total servi (legacy + grund + bausteine + Ressort ouvert) | ≤ 192 Ko gz + 40 Ko gz pendant la migration ; le compteur ne peut que baisser après L30 | banc d26 (feuille construite) | 192 Ko gz |
| Chemin critique Dispo avant le menu | à mesurer après L0 (1 826,6 Ko gz aujourd'hui) : objectif de la vitrine −186 Ko gz (`stil` hors du JS) et −209 Ko gz (`geteilt-spaet` jamais au boot) | `boot-zeit.mjs` | 1 826,6 Ko gz |

Le budget de 600 Ko gz au premier clic est celui du Mitarbeiter (ordre du Koordinator #20 du 28.10, repris par `ma-boot-bank.mjs`) : 3 s de ligne à 200 Ko/s, 2 s pour les lectures et le CPU. Pour la Disposition, tant que `App.jsx` est dans la hülle du boot (et le §10 le touche à trois points seulement), le chemin critique ne descend pas sous le mégaoctet : le budget Dispo de ce concept est une **baisse mesurée** (le tableau), pas 600 Ko. Le réglage `prefers-reduced-data` (déjà respecté par `ZugVideo.jsx` pour la vidéo) coupe les préchargements du §9.3 et les squelettes animés.

### 9.3 Le découpage : un chunk par Ressort, une coque qui rend sans App.jsx

**Les groupes par Ressort dans `vite.config.js` (L0).** Le plan de chunks reste calculé depuis le graphe (`chunk-plan.mjs`, bancs `k4-chunk-plan.test.js` et `r35-chunk-gruppen.test.js`) ; il reçoit des groupes de plus, entre `start` (30) et `geteilt` (15), un par Ressort de `src/modules/gemeinsam/zentralen.js`, et un groupe `bausteine` pour `src/bausteine/**` (sans lui, tout Baustein partagé par deux chunks tombe mécaniquement dans `geteilt` — angle mort relevé par l'ingénieur, rapport système). Le test d'un groupe de Ressort = « le module est sous `src/modules/<dossier>/` ou `src/zentralen-css/<ressort>.css` ET n'est pas dans la hülle du boot » : ce qui est dans la hülle reste dans `start` / `geteilt`, le groupe n'a d'effet que sur ce qui est déjà paresseux. Table Ressort → chunk, d'après `zentralen.js` (l.28-180) et les 53 cibles `faul(` d'`App.jsx` (l.406-739) :

| Ressort (titre du menu) | Vues `NAVG` | Dossiers `src/modules/` | Chunk |
| --- | --- | --- | --- |
| Disposition (`planung`) | plan · quartal · bilanz · postfach · datencenter · notation · cockpit | chat (DispoPosteingang), datencenter, notation, einsatzsteuerung | `ressort-disposition` (le Wochenplan lui-même reste dans `App`) |
| Leistungsnachweise | ln | ln (LnManagementView, LnDossier, SakraLnBereich, LnNachweisListe) | `ressort-ln` |
| Material | material · matverfolgung | material (MaterialLage, MaterialLageVerbrauch, MaterialVerbrauchsart) | `ressort-material` |
| Kraftstoff | fuel | kraftstoff (KraftstoffBereich, KraftstoffLeitstand) | `ressort-kraftstoff` |
| Unterkunft · Fahrgemeinschaften | unterkunft · fahrgemeinschaft | unterkunft, fahrgemeinschaft | `ressort-unterwegs` (deux Ressorts `einzeln`, un chunk : à mesurer séparément si > 60 Ko gz) |
| Fuhrpark | fzliste … fzkosten (11 vues) | fuhrpark (FuhrparkBereich) | `ressort-fuhrpark` |
| Personal | dokumente · schulungen · urlaubverw · bestaetigungen · kosten · psakleidung · medizinisch | verwaltung (VerwaltungBereich 126 Ko), bestaetigung, dokument | `ressort-personal` |
| Lohn & Gehalt | lohnauto · lohnmonat · lohn · loehne | lohn (LohnBereich 241 Ko, KonditionenGueltigAb) | `ressort-lohn` |
| Controlling (`statistik`) | rentab · statzuord · statkosten · defizit · monat · finanzen | statistik (StatistikBereich 131 Ko) | `ressort-controlling` |
| Kommunikation | msgs · wa · unbest · durchfuehrung · antr · abwesenheiten · showroom | mitteilungen, antraege, abwesenheit, anschlaege, showroom | `ressort-kommunikation` |
| Koordination | koord · todosall · ziele · ueberwachung · gfcockpit · berichte · todos | koordination (TeamleiterBereich, GfCockpit), todo | `ressort-koordination` |
| Qualitätsmanagement | qmcockpit · abweichungen · auditmappe | audit (QmUebersicht, NkRegister, AuditMappe) | `ressort-qm` |
| Protokoll & Archiv | dokumentation · verlauf · berichte · todos | dokumentation, verlauf | `ressort-protokoll` |
| Projekte · Verwaltung & System · Mein Konto | projekte · stamm · speicher · diagnose · konto | projekte, stammdaten, verwaltung (KundenStammdaten, FunktionsListe), diagnose | `ressort-system` (les registres JSON de diagnostic, 4,1 Mo, restent à part : `registerLaden.js:33-34`) |
| Assistenz | lage · assistent · entscheidungen | smart (Lage.jsx), assistent (AssistentFrage 282 Ko) | `lage` dans `start` (écran d'arrivée de tous) ; `AssistentFrage` dans `ressort-assistenz` |
| App Mitarbeiter | heute · plan · stunden · chat · material · antr · profil | ma, chat (MaChatSchichten), anschlaege (MaAnschlaege), antraege (MaSonstigeAntraege), components (SakraMappe, MaDokument), audit (MaAbweichungMelden, MaNkErklaerungen) | `ma` |
| Bausteine (§6) | — | `src/bausteine/**`, `src/schale/**` | `bausteine` (dans la hülle : chargé par tous, mesuré à part) |

Deux conséquences mesurées : rolldown prend avec un module ses dépendances (`includeDependenciesRecursively`, commentaire de `chunk-plan.mjs`) — l'ordre des priorités doit mettre `geteilt` AVANT les groupes de Ressort pour que la hülle du boot ne soit pas aspirée dans un Ressort ; et chaque groupe de Ressort plus chaque feuille `<ressort>.css` est un fichier de `dist/assets` de plus : 15 chunks + 15 feuilles = 30 fichiers, pour **19 de marge**. `MAX_ASSETS` (`public/sw.js:38`) passe donc à 180 dans L0, par la même règle (le plugin le lit dans le texte du worker : `maxAssetsAus`), avec la même note datée que le 04.11.

**`import()` paresseux pour ce qui s'ouvre après un geste (L3, L7, L13).** Le `Blatt` du téléphone, le `Seitenblatt`, la `Werkbank` du Wochenplan (`DispoFalten.jsx` en mode `werkbank`), le tiroir `KastenLade.jsx`, le Wochenplan en vue téléphone (sept colonnes, §5.8) et le `Musterbuch` (Showroom) sont chargés par `import()` au premier geste qui les ouvre, pas au boot : ils vivent dans leur Baustein (`src/bausteine/Dialog/Blatt.jsx` → `faul`), et le squelette de même géométrie couvre les 100-300 ms du chunk. Le préchargement au survol / au focus d'une entrée de la barre et d'une pastille de la Ressort-Leiste (`onPointerEnter` → `import()` du chunk du Ressort ; `touchstart` au téléphone) existe comme motif dans `maStartVorladen.js` (mêmes `import()`, `faul()` trouve le chunk chargé) et devient une fonction de `src/schale/vorladen.js`, coupée sous `prefers-reduced-data` ; `imLeerlauf` (4 usages) l'étale. Aucune entrée de menu ne change (n°60) : un gestionnaire s'ajoute.

**`MaSchlank` en production (Q12, L14) et la coque qui rend le Plan.** La décision #20 (28.10) a laissé `ma_schlank` à AUS en prod (`src/lib/maSchlank.js:28-35` : `VITE_MA_SCHLANK` sinon AN sur l'hôte staging seulement). L'allumer est un réglage de build ; `schaleNehmen` (l.52-62) garantit déjà que la coque ne saute pas sous une app en cours (K4 29.10). Mais, mesuré, la coque seule ne tient pas le budget (1 723 Ko gz) : elle rend un `<header>` et une `nav.tabbar` et attend `App`. Pour que le Mitarbeiter soit « bedienbar » à 600 Ko, la coque de L14 rend elle-même l'onglet Plan et Heute sans `App.jsx` :

| Ce que la coque rend seule | D'où ça vient (existe hors d'`App.jsx`) | Ce qui reste à `App.jsx` |
| --- | --- | --- |
| Kopf MA 56 px, barre à 7 cases, Josan-Band | `src/ma/maSchale.js` (MA_REITER), `src/schale/*` (L4) | — |
| Plan : ‹ KW ›, tête collante « Deine Woche », carte rouge « Nächste Schicht », cartes de jour, Schichtkarte niveau 1 (§7.3) | `src/modules/ma/maPlanSchirm.jsx` (170 l.), `maPlanLogik.js`, `maWocheKalender.jsx`, `lib/maStartPlan.js`, `lib/ma-start.js` ③ (règle rouge/bernstein/navy), `lib/smart/billetPhase.js` (L12) | niveau 2 « Mehr zu dieser Schicht », LN hochladen, Zeiten erfassen, Anwesenheit : chargés au premier appui (`import()` du chunk `ma`, puis `App` si la zone n'est pas encore extraite) |
| Heute : salutation, carte « Nächste Schicht », « Jetzt zu tun (n) », 7 jours | `LageMitarbeiter.jsx` (303 l., déjà hors monolithe), `startTag.js`, `lib/smart/vorrat.js` (L9) | Sakra-Mappe, Frage an Josan, Abweichung melden : `import()` (ce sont déjà les trois `MA_START_MODULE` préchargés avec le profil) |
| Bestätigen · Unsicher · Ablehnen | `SchichtBestaetigung` + `modules/bestaetigung/repository.js` (CONF2_KEY, `sSet`, file) | — |
| Lectures | les mêmes `useQuery` des `hooks.js` de modules (`useMaSchichten`…) ; `sGet` en dessous ; 3 requêtes Supabase (bloc `ma_schlank_an`) | — |

Le mot « Wird geladen … » quitte la coque : le critère « bedienbar » du banc l'interdit, et un squelette de Schichtkarte à sa place le remplace (aria-busy, pas de texte). Les 3 chunks `MA_START_MODULE` et le catalogue (`kopfVorlesen`) restent préchargés avec le profil (`maStartVorladen.js`) ; s'y ajoute, en Leerlauf après « bedienbar », la **lecture de la semaine suivante** (une lecture `sGet` de plus, aucune écriture : elle entre dans le miroir et rend le hors-ligne du §9.6 possible). Stunden, Chat, Material, Anträge, Profil restent des écrans d'`App.jsx` chargés au premier appui (chunk `ma` + `App`) : le salarié voit son plan à 2 s, le reste à la demande. `MaSchlank.jsx` cesse d'importer `C` de `tokens.js` pour ses styles inline : il prend les classes des Bausteine, lisibles parce que la feuille arrive avant lui (ci-dessous).

**La feuille legacy sort du JavaScript (L0).** `scripts/stil/legacy-css.mjs` évalue `styles.js` au build (le texte de `styles.js` ne change pas : les 12 bancs à 21 440 lignes, les 37 citations et `css-kommentare.mjs` restent verts) et écrit `dist/assets/legacy-<hash>.css` enveloppé dans `@layer legacy { }` ; `useAppStil.js` ne pose plus un `<style>` de 1,16 Mo mais un `<link rel=stylesheet>` (idempotent, même `APP_STIL_ID`), et `index.html` reçoit le `<link rel=preload as=style>`. Gains mesurables : le chunk `stil` (1 137 118 o brut / 186 Ko gz) quitte le chemin JS — le moteur CSS parse la feuille en parallèle du parse JS au lieu d'après ; le cache HTTP natif (`_headers` : `/assets/*` immutable 1 an) remplace la lecture d'une chaîne de 1,16 Mo et son `textContent =` à chaque démarrage ; la feuille est là AVANT `App` : `NetzBand`, `LadeWache`, `MaSchlank` et le squelette de coque peuvent citer les classes au lieu de porter du style inline. Ce qui existait déjà et n'est donc pas un gain neuf : `stil` a son propre hash depuis le 30.10 et le SW le gardait en cache ; la différence est le parse et l'ordre, pas les octets téléchargés à chaud. Les 99 `!important` de la feuille legacy sont audités avant la pose de `@layer` : dans une couche, un `!important` gagne sur les couches postérieures (l'ordre des couches s'inverse pour `!important`), et la feuille d'AuthGate (7 164 car., `AuthGate.jsx:1045`) ainsi que `#boot0` (index.html) restent hors couche, donc gagnantes : elles ne stylent que la Maske et la coquille, c'est voulu, et le banc d26 le vérifie.

**Le CSS par Ressort chargé avec le chunk (L15-L28).** `src/zentralen-css/<ressort>.css` est importé par le module d'entrée du Ressort (`import "../../zentralen-css/lohn.css"` dans `LohnBereich.jsx`) : Vite (`cssCodeSplit`, défaut) l'émet à côté du chunk et le charge avec lui ; le bureau ne charge pas la feuille du Lohn tant qu'il n'y va pas. Les Bausteine portent chacun leur `<Name>.css` dans le chunk `bausteine`. Le poids total est affiché et borné par le banc d26 (§9.2).

### 9.4 Le rendu : ne peindre que ce qui est à l'écran, ne re-rendre que ce qui change

- **`contain` et `content-visibility` sur les lignes** (L8 pour le Wochenplan, L2 pour `Zeile` et `Tafel`) : `.wm-linie, .zeile, .tafel tbody tr { contain: layout paint; content-visibility: auto; contain-intrinsic-size: auto <hauteur du Baustein> }`. Une ligne hors écran ne se peint pas ; la grille garde ses hauteurs par Spur (§5.3) parce que `contain-intrinsic-size: auto` retient la dernière hauteur rendue. Réserve mesurée par l'ingénieur (rapport Wochenplan, idée 16) : l'en-tête collant peut sauter au défilement rapide si la taille intrinsèque est fausse : la valeur est la hauteur de la densité (56 / 120 / 160 px), et le banc `wochenplan-schirm-bank.mjs` défile de 20 écrans et mesure le `y` de `.wm-kopfzeile` avant et après (différence 0 attendue). Au-delà de 40 lignes : fenêtrage par `SichtbarZeilen` (existe, 4 usages) avant toute bibliothèque ; `@tanstack/react-virtual` est autorisé par PLAN-V2 §4.1 mais absent de `package.json` et n'entre que si le banc le demande (Verwaltung, Statistik, LN-Management, Dokumentation : à mesurer).
- **`card()` mémoïsée** (L8) : la fonction de rendu du Kasten dans `WochenboardGrid` est mémoïsée par `(bi, jour, version de la semaine, densité, recherche)` ; la recherche « / » estompe par classe `wm-gedimmt` sans démonter ; le survol ne change que `box-shadow`. Budget : < 16 ms par frappe.
- **Le contexte Arbeitsvorrat découpé par tranche** (L9). Un `VorratProvider` posé au niveau `.shell` (`App.jsx:5219`) qui changerait d'objet à chaque tic de minute re-rendrait barre latérale, Kopfleiste, Ressort-Leiste et contenu ensemble (angle mort nommé par l'ingénieur, rapport Aufgabe, contrainte « Performance »). Le module pur `src/lib/smart/vorrat.js` calcule une fois par tic (le `menueTaktFrage` d'`App.jsx:4578` existe déjà et recalcule une signature par minute : le vorrat s'y greffe) et à chaque geste ; il est exposé par **quatre contextes séparés** : `VorratGesamt` (le chiffre de la salutation), `VorratJeTuer` (table `view → nombre`, comparée par égalité structurelle : un objet neuf n'est publié que si un nombre a changé), `VorratErste` (la carte Nächster Schritt), `VorratStand` (l'heure du calcul, « Stand 08:18 »). La barre latérale lit `VorratJeTuer` ; une pastille ne se re-rend que si son nombre bouge. Variante équivalente, déjà dans la maison : `useSyncExternalStore` avec sélecteur, comme `planSpeicherWarten.js`. Le banc Zähler-Bank compte les rendus de `Leiste` sur 10 tics sans changement : 0 attendu.
- **`MaFahrzeugPanel` monté seulement sur Profil / deep-link** (L13). Aujourd'hui il est monté en permanence avec `sichtbar={tab==="profil"}` (`App.jsx:20049`) et ses lectures tournent sous tous les onglets ; il n'est monté que quand `tab === "profil"` ou qu'un `?fz=` arrive (`fzDeepId`), avec la même prop `sichtbar` pour ses bancs. Même règle pour les trois panneaux Profil (Unterkunft 97 l., Fahrgemeinschaft 155 l., Fahrzeug 153 l.) : montés par groupe du sommaire (§7.6).
- **Les calculs à la minute bornés** (L12). `maUhr` (`App.jsx:19543`) re-rend `function MA` entière (557 lignes) chaque minute et à chaque `visibilitychange` ; `uhrTick` (l.15495) fait de même côté Material. Les tics restent (une Schicht qui commence doit changer de phase sans geste) mais sont consommés par le seul composant qui en dépend : `<MinutenTakt>` (existe, `App.jsx:5683`, enveloppe la Lage) enveloppe la carte « Nächste Schicht » et la Schichtkarte ouverte ; `billetPhase.js` est pur et testé (minuit, fuseau, équipe de nuit : le moment se calcule sur la Schicht, §4 des décisions) ; le reste de l'onglet ne voit pas la minute. Hors écran (`document.hidden`), tous les tics de la zone MA se taisent, comme `maUhr` le fait déjà en partie.
- **Les cinq minuteries** gardent chacune leur raison datée (§9.1) ; la refonte ne les fusionne pas (données et serveur intouchés) mais leur demande toutes la même garde `document.hidden` et les range dans un seul fichier de constantes nommées (`src/lib/takt.js`), pour que la prochaine fenêtre les voie ensemble. Coût petit.

### 9.5 Les données : TanStack Query comme cache de Ressort, l'heure du cache à l'écran

**Ce qui est préparé** (`src/data/queryClient.js:8-25, 38-50, 63-71`) : `staleTime` 30 s, `gcTime` 5 min, `retry` 2, `refetchOnWindowFocus` false, mutations `retry` 0 ; `cacheIdentitaet` vide le cache au changement de `user.id` (W2 A04), `cacheQuelle` au changement de la carte `read_from` (5 min, `backendFlag.js`). Les invalidations viennent du temps réel (`echtzeitKarte.js`, 174 lignes, clé → `queryKeys`) et des deux filets. Les `hooks.js` des modules (`useVerwaltung`, `useMaterial`, `useNotifications`, `useMaSchichten`…) enveloppent les repositories dans `useQuery`. C'est suffisant pour ce que la refonte demande ; rien n'est ajouté au serveur.

**Ce que la refonte en attend :**

| Attente | Forme | Où | Coût |
| --- | --- | --- | --- |
| Cache par Ressort | les `queryKeys` d'un Ressort commencent par son id (`["lohn", "monat", kw]`) ; le chunk du Ressort et son cache portent le même nom ; `invalidateQueries({ queryKey: ["lohn"] })` est la seule invalidation large que la coque connaît | `src/modules/<ressort>/hooks.js` (lots L15-L28) ; `echtzeitKarte.js` inchangé (il cite déjà les racines) | petit par Ressort |
| Stale-while-revalidate | le défaut de TanStack : la donnée en cache est rendue, la relecture tourne derrière ; aucun écran ne montre « Lädt … » s'il a une donnée, même vieille | Bausteine `Kennzahl`, `Zeile`, `Tafel` (prop `stand`) | nul |
| « Stand 08:18 » affiché | `dataUpdatedAt` de la query (ou `spiegelstand:` de `storage.js:203` quand la donnée vient du miroir) en 11 px `--tx-muted` dans la Kopfzeile (bureau) et sous le titre (téléphone) : « Stand 08:18 », « Stand 08:18 · offline », « Stand gestern 17:02 · offline » ; jamais une heure inventée : sans `dataUpdatedAt` ni `spiegelstand`, « Stand : nicht gemessen » | `Kopfzeile` (L2), Kopf MA (L12) | petit |
| Mise à jour optimiste après un geste | `onMutate` sur les quatre gestes que la cloche sait exécuter (bestätigen / ablehnen / snooze / antworten, `notifications/logic.js aktionenFuer`) et sur `Bestätigen · Unsicher · Ablehnen` du Mitarbeiter (CONF2_KEY) : la ligne change d'état à l'instant (liseré, pastille n/m) ; `onError` remet l'état et `Meldung` explique le refus ; le TEXTE ne dit jamais « gespeichert » avant le verdict : `wartetInSchlange` → `WARTET_TEXT` (W1-f), l'anneau pointillé (§7) tant que le serveur n'a pas confirmé | `useMutation` dans les `hooks.js` concernés (L11, L12) ; aucune porte d'écriture neuve : les mêmes `sSet` / repositories | moyen |
| Hors-ligne en lecture | la semaine courante et la suivante du Plan sont lues au démarrage (Leerlauf) et donc au miroir ; `Leer grund="nicht-geladen"` quand ni query ni miroir : « Konnte nicht geladen werden — nicht unbedingt leer » (texte existant de `LeseFehler`) | L14, `Leer` (L1) | petit |
| Hors-ligne en écriture | la file existante (`ausstand*`, `outboxIdb`) ; **aucune écriture nouvelle** ; `OfflineLeiste` reste la seule à dire collisions, refus, comptes étrangers | inchangé | nul |
| Les deux caches | la politique reste : la version serveur (CAS) de `storage.js` est la vérité de fraîcheur ; TanStack ne refetch que sur invalidation ou `staleTime` ; l'unification (opportunité 7 du rapport données) n'est pas dans ce concept (données intouchées) et est notée pour un lot ultérieur | — | — |

`persistQueryClient` → IndexedDB (PLAN-V2 §4.1) n'entre pas non plus : le miroir `spiegel:` fait déjà la lecture hors ligne et porte la clé par compte ; une persistance TanStack devrait porter identité et `read_from` (contrainte du rapport données). À mesurer dans un lot après la vitrine, si le warm 390 reste CPU-bound après L0 et L14.

### 9.6 Le hors-ligne du Mitarbeiter, écran par écran

Le Service Worker ne change pas : `/assets/*` cache d'abord, pages réseau d'abord avec échéance de 1 500 ms puis cache, KERN posé fichier par fichier, `skipWaiting` + message `neue-version` (14.10 : « quand on fait un update pendant que quelqu'un travaille, ça le déconnecte » → la page se recharge après la saisie, jamais sous les doigts), Supabase non intercepté. Les données hors ligne sont celles du miroir `spiegel:` ; les gestes hors ligne entrent dans la file existante. Ce que la refonte ajoute est de la **lecture et de l'affichage** : la pastille « 2 warten » près de la cloche (lit la file d'`OfflineLeiste`), l'anneau pointillé sur la pastille d'état, « Stand 08:18 · offline », et la ligne de provenance d'`UnterwegsLeiste` (serveur / appareil « gelesen am … » / rien + cause) généralisée aux cinq onglets sous la forme de la ligne « Stand ».

| Onglet | Sans réseau, démarrage à chaud (miroir rempli) | Sans réseau, démarrage à froid (miroir vide) | Gestes |
| --- | --- | --- | --- |
| Plan | semaine courante et suivante depuis le miroir (lues au Leerlauf, §9.5), tête collante « Stand 08:18 · offline », cartes complètes, carte rouge « Nächste Schicht » | coque et barre à 7 cases (cache SW), `Leer grund="nicht-geladen"` : « Dein Plan konnte nicht geladen werden — nicht unbedingt leer. Stand : nicht gemessen », bouton « Erneut laden » | Bestätigen · Unsicher · Ablehnen → file (`CONF2_KEY`, `wartetInSchlange`, toast `WARTET_TEXT`, anneau pointillé) ; « Route » (lien externe) désactivé avec `title` « Ohne Netz keine Route » ; Wecker `.ics` : fichier local, fonctionne |
| Heute | salutation (horloge locale), carte « Nächste Schicht » depuis le plan miroir, « Jetzt zu tun (n) » depuis les notifications du miroir avec « Stand », 7 jours, Sakra-Mappe avec sa `UnterwegsLeiste` (copie locale des PDF : le SW garde le chunk `pdf` après la première copie, `UnterwegsLeiste.jsx` l.40) | salutation et squelettes ; « Jetzt zu tun : nicht gemessen · offline » ; Sakra-Mappe : « keine Kopie für unterwegs » avec la cause | Abweichung melden → file ; « gelesen & verstanden » → file (`gestenLesen`, existant) ; LN hochladen : la photo entre dans la file (`anhangOderOhneNetz`, K1-OFFLINE) |
| Material | « Nichts bei dir · nichts offen » ou les quatre compteurs depuis le miroir (domaine KV, pas câblé tables : `VERDRAHTETE_DOMAENEN` = chat, kraftstoff, ln, notifications), « Stand » | `Leer nicht-geladen` | Ausgabe buchen → file (`sSet`) ; QR : la caméra fonctionne, la résolution du code attend le réseau (« wartet ») — à mesurer sur l'appareil |
| Anträge | les 9 pastilles ; « Meine Anträge » depuis le miroir avec « Stand » | les 9 pastilles ; liste `Leer nicht-geladen` | Krankmeldung part sans photo et le dit (`KRANK_AU_OHNE_NETZ_TEXT`, existant) ; Urlaub, Gespräch, Sonstiger Antrag, Vorschuss → file ; Kraftstoff (domaine câblé tables) : à mesurer |
| Chat | Schichten / Disposition : derniers messages lus si le miroir les porte (domaine câblé tables : la branche `kvs:chat` décide ; à mesurer sur staging), « Stand » ; Schwarzes Brett depuis le miroir | `Leer nicht-geladen` : « Chat ohne Netz nicht verfügbar — Stand : nicht gemessen » | envoyer : entre dans la file si la porte tables l'accepte hors ligne — sinon le bouton est désactivé avec `title` = la phrase ; jamais « gesendet » sans verdict ; à mesurer |
| Stunden · Profil | lecture du miroir, « Stand » | `Leer nicht-geladen` | Verfügbarkeit, Daten → file |

Les raccourcis PWA du manifeste (`public/manifest.webmanifest:41`, aujourd'hui « Glocke » seul) reçoivent Plan (`/ma/plan`), Stunden (`/ma/stunden`) et Notfall (`/ma/plan#notfall`, ancre existante `mitarbeiter-notfall`) : lecture seule, aucune écriture. Ce qu'une recette sur staging prouve et qu'aucun banc de rendu ne prouve (commentaire d'`UnterwegsLeiste.jsx`) : le passage hors ligne puis en ligne d'un vrai téléphone, avec la file qui part ; la recette est nommée dans L13.

### 9.7 Les bancs de performance et la porte de train

| Banc | Ce qu'il mesure aujourd'hui | Ce que la refonte y ajoute | Lot |
| --- | --- | --- | --- |
| `scripts/r355/ma-boot-bank.mjs` | mitarbeiter/390, kalt ≤ 5 000 ms, warm ≤ 3 000 ms, budget 600 Ko gz avec `--ma-schlank an` ; appelle `boot-zeit.mjs` et `warm-zeit.mjs` | rien de neuf : il devient la **porte de train** du MA dès que Q12 est tranchée (ROT = le train ne part pas) | L14 |
| `scripts/r355/boot-zeit.mjs` → `docs/PERF-BOOT-MESSUNG.json` | 16 rôles × bureau / 390, « bedienbar » (plus de `.boot`, nav présente, aucun « Lädt … / wird geladen »), vagues, requêtes, long tasks | une colonne `cls` (`PerformanceObserver` layout-shift jusqu'à bedienbar, attendu 0,00 avec squelette) et `ersteDaten` (première `Zeile` ou `Kasten` rendue) ; la nav de la coque neuve garde les sélecteurs `nav.side-nav` / `nav.tabbar` ; les squelettes ne portent pas les mots interdits | L5a |
| `scripts/r363/wochenplan-schirm-bank.mjs` | 1440 / 390, pas de « ⋯ » au bureau, ancres `AKTIONEN` visibles, T6 sous charge | `y` de la première `.wm-card` (seuils 320 / 300), `performance.now` autour de `setSearch` (< 16 ms), ouverture du tiroir (< 100 ms), `y` de `.wm-kopfzeile` avant / après 20 écrans de défilement (0) | L8 |
| `src/__tests__/perf-0311/css-einmal.test.jsx` | `appStilSchreibungen()` = 1 : la feuille n'est écrite qu'une fois | révisé en connaissance de cause : un `<link>` legacy, 0 `<style>` de 1,16 Mo ; compte des feuilles chargées sur la Lage = legacy + grund + bausteine (3) | L0 |
| `k4-chunk-plan.test.js`, `r35-chunk-gruppen.test.js` | ordre et contenu des 6 groupes | les groupes `ressort-*` et `bausteine` : aucun module de la hülle du boot dans un Ressort ; `bausteine` ≤ 60 Ko gz (à mesurer et fixer au premier build de L1) | L0 |
| `k4-asset-grenze` (plugin) | fichiers de `dist/assets` ≤ `MAX_ASSETS` | `MAX_ASSETS` 140 → 180 dans `sw.js` avec sa note datée ; le banc lit la nouvelle valeur | L0 |
| `r355-css-kommentare-build.test.js` | les commentaires CSS ne sont pas au paquet | la même preuve sur `legacy-<hash>.css` (0 `/*` dans la feuille construite) | L0 |
| `src/__tests__/d26.design-2026.test.js` (neuf, §10) | — | poids gz de chaque feuille émise et total ; 0 hex hors `tokens.css` ; compteurs à cliquet | L5a |
| Zähler-Bank (neuf, §4.4) | — | rendus de `Leiste` sur 10 tics sans changement = 0 ; un seul nombre par fait | L9 |
| `scripts/k4/boot-messung.mjs` | mesure de boot K4 | inchangé, exécuté sur les deux coques (`?schale=alt` / `2026`) | L5a |

**La porte de train** (§10) : un train ne part pas si `ma-boot-bank` est ROT (quand `ma_schlank` est an), si `boot-zeit` dépasse 5 000 ms à froid ou `warm-zeit` 3 000 ms à chaud pour un rôle qui les tenait au train précédent (pas de régression : les 3 rôles sur 16 qui tiennent les quatre cibles doivent continuer de les tenir, les autres ne peuvent pas empirer de plus de 5 %), si `assets/` dépasse `MAX_ASSETS`, si le CSS total gz dépasse le budget du §9.2, si le `y` de la première case du Wochenplan dépasse 320 / 300. Les mesures de prod (Tempo-ROT de la remise de déploiement) restent dans la remise, pas dans le banc : le banc est local, PGlite, RTT 150-250 ms ; la différence entre 5 s au banc et 12-20 s en prod est connue et n'est pas expliquée par les bancs (profil réseau réel, appareils de chantier) : « à mesurer » sur deux téléphones réels après L14, avec les mêmes trois chiffres (Boot, Plan kalt, Material).

### 9.8 Lots et risques

| Lot | Contenu de ce chapitre | Fichiers (disjoints, §12) | Dépend de | Taille |
| --- | --- | --- | --- | --- |
| **L0 Grund** | groupes `ressort-*` et `bausteine` dans `chunk-plan.mjs` / `vite.config.js` ; `MAX_ASSETS` 180 ; `scripts/stil/legacy-css.mjs` ; `useAppStil.js` → `<link>` ; `index.html` preload ; `tokens.css` ; bancs chunk / css-einmal / css-kommentare révisés | `vite.config.js`, `scripts/lib/chunk-plan.mjs`, `scripts/stil/*`, `src/hooks/useAppStil.js`, `index.html`, `public/sw.js` (une constante), `src/styles/grund/*` | — | grand |
| **L7 Wochenplan II** | Werkbank et tiroir `KastenLade.jsx` en `import()` paresseux ; squelette du panneau | `DispoFalten.jsx`, `dispoReihenfolge.js`, `KastenLade.jsx` (neuf), 1 ligne `App.jsx` l.11950 | L3, L6 | moyen |
| **L8 Wochenplan III** | `contain` / `content-visibility` sur `.wm-linie`, `card()` mémoïsée, banc étendu (frappe, tiroir, `y`, sticky) | `src/styles/wochenplanZeilen.js`, `WochenboardGrid` (zone Wochenplan), `scripts/r363/wochenplan-schirm-bank.mjs` | L6, L7 | moyen |
| **L9 Arbeitsvorrat** | `vorrat.js` pur, quatre contextes par tranche, greffe sur `menueTaktFrage`, Zähler-Bank (rendus = 0) | `src/lib/smart/vorrat.js`, `src/schale/vorrat-kontext.jsx`, `startTag.js`, `Lage.jsx` | L4 | moyen |
| **L14 MA Boot** | `ma_schlank` an en prod (Q12) ; la coque rend Plan et Heute sans `App.jsx` ; « Wird geladen … » remplacé par le squelette ; lecture de la KW suivante au Leerlauf ; `MaFahrzeugPanel` et panneaux montés par groupe ; tics par `<MinutenTakt>` ; `takt.js` ; manifeste (3 raccourcis) ; `ma-boot-bank` porte de train | `src/ma/*`, `src/lib/maSchlank.js`, `src/lib/maStartVorladen.js`, `public/manifest.webmanifest`, `.env` de build ; zone MA d'`App.jsx` l.19530-22132 partagée avec L12 : L14 passe APRÈS L12 | L12, L13, L0 | grand |
| L2 / L3 (rappel) | `Skelett` de même géométrie ; `Blatt` / `Seitenblatt` / `Musterbuch` en `import()` | `src/bausteine/*` | L0 | dans les lots Bausteine |

**Risques nommés :**

- **Double feuille pendant la migration.** De L0 à L30, `legacy-<hash>.css` (192 Ko gz) et les feuilles neuves (grund + bausteine + Ressort ouvert) sont chargées ensemble : le poids CSS monte avant de descendre. Le banc d26 affiche le total et borne la hausse à 40 Ko gz ; chaque lot de Ressort qui vide une couche `src/styles/*.js` fait baisser le compteur, et L30 (gel de `styles.js`) le ramène sous la valeur d'aujourd'hui. Second effet de la double feuille : `@layer legacy` fait perdre à la feuille d'hier ses victoires par ordre sur toute règle neuve (c'est voulu), mais aussi sur les feuilles **hors couche** qui restent (AuthGate, `#boot0`, les 429 `style={{` d'`App.jsx` qui gagnent toujours) : un `style={{}}` inline qu'une règle legacy corrigeait par `!important` ne sera plus corrigé si le `!important` change de couche. Les 99 `!important` sont listés AVANT la pose, avec pour chacun : reste dans legacy (gagne encore) / doit devenir une règle de Baustein. Mesure de porte : `_kaskade.js` étendu à `@layer` (ENTSCHEIDUNGEN §6) compare les 1 057 propriétés gagnantes avant / après sur les 69 écrans ; différence attendue 0 au moment de L0.
- **`legacy.css` 1,16 Mo chargé jusqu'au gel.** Tant qu'un écran non migré existe, la feuille d'hier est entière, pour tous les rôles, y compris le Mitarbeiter ; elle est en cache HTTP après la première visite, mais le parse de 1,16 Mo reste à chaque démarrage à froid (192 Ko gz sur la ligne). Le gain du MA à froid vient donc de L14 (plus de `App` + `geteilt` avant le Plan), pas de L0 ; L0 donne le parse en parallèle et la feuille avant `App`. Le découpage de `legacy.css` par Ressort (ne servir au MA que la part MA de `styles.js`) n'est pas promis : `styles.js` n'est pas découpable par écran sans réécriture (sélecteurs partagés, cascade par ordre) ; « à mesurer » après L13 si la zone MA de `styles.js` (`.maapp` 180 occurrences, `.tabbar` 72 règles, bloc l.19527-19730) peut être extraite dans `src/zentralen-css/ma.css` par un lot de Ressort.
- **Le chunk `bausteine` dans la hülle.** Chaque Baustein est chargé par tous dès le boot ; le budget (≤ 60 Ko gz, fixé au premier build de L1) est tenu par le banc chunk-plan, sinon un Baustein rare (Tafel avec sélection, Dialog) passe en `import()`.
- **La coque MA qui rend le Plan** dépend de ce que L12 extrait de la zone MA d'`App.jsx` (l.19530-22132) ; si L12 livre après L14, la coque rend la Schichtkarte depuis `maPlanSchirm.jsx` seul et le niveau 2 reste à `App.jsx` : le budget 600 Ko est tenu, la fonctionnalité est entière (la carte ouvre `App` au premier appui sur « Mehr zu dieser Schicht »), avec 100-300 ms de chunk couverts par le squelette.
- **`MAX_ASSETS` relevé** : 180 fichiers dans le cache SW d'un téléphone de chantier ; le ménage `beschneideCache` garde les plus récents ; pas de mesure du coût disque : à mesurer sur l'appareil (Android bas de gamme) avant L15.
- **Trois mesures contradictoires sur le même fait** (banc 5 s, prod 12-20 s, coque 2,2 s locale) : la seule qui fasse foi pour la porte est le banc ; les deux autres sont dites et datées dans la remise. Toute phrase « plus rapide » dans un rendu de lot cite le banc, le rôle, l'appareil et la date.


## 10 Rien de régressif : la stratégie, les bancs, les épingles (nichts geht verloren)

Le propriétaire a dit le 05.11.2026 : « ton concept ne doit pas être régressif… mais améliorer l'app ». Dans ce dépôt, « non régressif » n'est pas une intention, c'est une quantité mesurée : 4 331 fichiers de test (≈ 45 000 cas) dont une part épingle le dessin d'hier à la ligne près, une seule porte de navigation (`go()`), 3 465 ancres `data-anker`, et un gabarit CSS de 21 440 lignes cité par numéro de ligne. Ce chapitre dit comment la refonte avance sans rien perdre : la coque neuve enveloppe l'app d'aujourd'hui (strangler fig), un drapeau par appareil permet de vivre avec les deux coques, les bancs de qualité tournent sur les deux, les épingles du dessin d'hier sont remplacées par un banc du dessin d'aujourd'hui, et chaque lot livre ses bancs réécrits avec son document dans le même commit.

### 10.1 Les invariants, écrits comme des règles vérifiables

Les invariants d'ENTSCHEIDUNGEN §0 ne sont pas des vœux ; chacun est une règle qu'un banc peut rendre rouge. La table dit la règle, la mesure, et le banc qui la tient aujourd'hui ou qui la tiendra (§10.5).

| Invariant (mot du propriétaire, date) | Règle vérifiable | Banc |
| --- | --- | --- |
| Aucun écran, geste, information, menu, droit retiré ; rien renommé (n°60, 04.08.2026) | Les 68 entrées de `NAVG` (`src/legacy/App.jsx:3426-3500`) gardent `data-view` et `data-anker` dans le DOM des DEUX coques ; chaque `view` ouvre le même écran ; `zentraleSicht` et `DISPO_ALLOW` ne sont lus que par le code existant ; aucun import de `lib/roles.js` dans `src/bausteine/` ni `src/schale/` | `zentralen.test.js` (11 essais), `agenten-konf2-s02` (`data-view`), p3.coque (86 essais), banc neuf `schale-griffe` (§10.2) |
| Allemand seul | Aucune chaîne neuve hors des mots du menu et des écrans ; `i18n.js` reste une identité (`r3637-ma-plan-schirm` l.297) | banc existant, inchangé |
| Identité : `#0C1826` / `#13233A`, `#B0893C` (`#6F5926` texte, `#D4BC85` nuit), `#FAF8F4`, Inter | `tokens.css` est le SEUL fichier à hexadécimaux hors `styles.js` ; `charte4b:351` `C.prim === "#B0893C"` ; p0 : 24 jetons de rôle dans les deux thèmes, `--card === --flaeche`, `--green === --st-ok`, `--akzent-tx === --tx-gold === #6F5926` (l.181-214) | p0, charte4b, d26 (`0 hex hors tokens`) |
| Les Zentralen restent le principe d'organisation (03.11) | Un écran = UNE Zentrale principale ; la bande suit les droits ; la bande est montée une fois avant les écrans | `zentralen.test.js` l.17, 63, 74, 83 |
| Données et serveur intouchés | Aucun fichier sous `src/data/`, `supabase.js`, `public/sw.js` dans un lot de la refonte ; `netzsperre.test.js` reste vert | `setup-netzsperre.mjs` |
| Contraste 4,5, cibles 44 px, focus visible, reduced-motion | Les 30 contrastes de p0 remesurés sur les valeurs LUES ; `.fs-btn` 44 × 44 à 375 px ; aucun `outline:none` sans anneau (DESIGN-PREMIUM §8 n°8) ; `prefers-reduced-motion` → opacité seule | p0, p2, charte4b, `wortlaut-444` l.80, d26 (`:focus-visible` par Baustein interactif) |
| « Josan ne doit jamais être en début de page. Jamais. » (556, 01.11) | Exactement une bande active dans `.content`, après le dernier écran ; `bandInDerReihe(…) === false` partout | `wortlaut-556-josan-nie-oben` (14 essais) : reste vert tel quel |
| « Jamais un zéro inventé » (n°450) | `Kennzahl` et `Zähler` rendent « — » + `title` quand la source est muette ; Zähler-Bank : un seul nombre par fait | p3.coque l.267, 297, 308, 378 ; Zähler-Bank (§10.5) |
| « Le refus s'explique » (11.08) | `go()` reste la seule porte, son refus va au Verlauf ; `title` du bouton désactivé = la phrase du toast | bancs `rechte-leben`, règle 5 de DESIGN-PREMIUM |
| Carte rouge « Nächste Schicht » et cartes verticales (01.11) | `ma-start.js:362` inchangé ; jeton `--held-rot` distinct de `--st-gefahr` ; `.mcard` conservée | `wortlaut-556` l.112, `r3637-ma-plan-schirm`, `hotfix-0311-ma-woche` |
| Rien de religieux sans le mot du propriétaire (446) | Verset du jour : Q11 seulement ; `tagesvers.js` côté MA inchangé | lecture, pas de banc neuf |
| Les barres restent fixes (03.11, n°301 / n°438) | Aucune couche de module ne pose `position`, `z-index`, `transform`, `filter` sur `.side` / `.mainbar` ni sur un ancêtre de `.modal` ; `.shell` sans `transform` / `filter` | `ln-navigation-bleibt-fest` (2 essais), `n301-das-kreuz-lag-unter-der-kopfzeile`, étendu à `src/schale/` et `src/bausteine/` |

Coût : nul en code, petit en bancs (la colonne « banc neuf » est dans L5a). Lot : L5a pour les bancs, chaque lot pour sa ligne.

### 10.2 La stratégie strangler fig : la coque neuve enveloppe, elle ne remplace pas

`PLAN-V2.md` §4.1 (racine du dépôt) décrit la voie de la maison : « `legacy/` (App.jsx intact pendant la migration) », « strangler fig en 5 paliers », « modules extraits un à un ». La refonte prend le même chemin, au niveau du JSX et au niveau du CSS.

**La coque neuve vit hors d'App.jsx.** `src/schale/` porte `Schale.jsx` (la racine : `Wurzel`), `Leiste.jsx` (barre + rail 72 px), `Kopfleiste.jsx` (56 px, fil-titre, période, présence · cloche · aide · compte), `KontoMenue.jsx`, `Waechter.jsx` (les sept gardiens sortis du `<header>`), `Daumenleiste.jsx` (quatre cases + Mehr, règle déclarée dans `src/modules/schale/mobbar.js` qui existe déjà et n'est branché nulle part), `Schublade.jsx`, `Ressortseite.jsx`, `drapeau.js` (§10.3) et `griffe.js` (la liste nommée des poignées qu'App.jsx passe). La Ressort-Leiste n'est pas un fichier de `src/schale/` : c'est `ZentraleBand.jsx` (`src/modules/gemeinsam`) dans son mode `data-kompakt` généralisé et redessiné sur navy (§3.3), qui lit le mode de coque dans un contexte.

**Trois points d'insertion dans App.jsx, et pas un de plus.** Le fichier fait 22 520 lignes (`wc -l src/legacy/App.jsx`), 40 bancs l'exigent exactement (§10.5). La règle : chaque point remplace une ligne par une ligne, ou bien le banc d'épingle est révisé en connaissance de cause dans le même commit, avec son document. « Zeilenneutral à 100 % » n'est pas promis : il est tenu là où il coûte peu, et dit là où il ne l'est pas.

| Point | Ligne aujourd'hui (`src/legacy/App.jsx`) | Ce qui change | Compte des lignes | Lot |
| --- | --- | --- | --- | --- |
| 1 · la coque Disposition | l.5219 `return(<div className="shell">` ; sa fermeture `</div>)` vers l.6220 | `return(<Schale.Wurzel griffe={{go,view,nav:NAV,navg:NAVG,drole,allow,theme,setTheme,…}}>` sur UNE ligne (longue : App.jsx en porte déjà de plus longues, l.11950), fermeture `</Schale.Wurzel>)`. En mode `alt`, `Wurzel` rend exactement `<div className="shell">{children}</div>`. En mode `2026`, il rend la Leiste, la Kopfleiste, la Daumenleiste, la Schublade et `<Waechter/>`, puis SES ENFANTS sauf les quatre pièces de l'ancienne coque qu'il reconnaît par leur classe de premier niveau (`side`, `mainbar`, `nav-faden`, `mobbar` : liste déclarée dans `griffe.js`, pas devinée) ; `.content`, les toasts, l'hôte des modales, le `JosanKnopf` passent tels quels | 2 lignes remplacées 1:1 : 22 520 tenu | L4 |
| 2 · le Wochenplan | l.11950 `maxH={openBi!=null?mosaicH:null}` ; l.12183 l'ouverture de `<div className="k2-detail" id="k2-detail">` | `maxH={kastenLadeMaxH(openBi,mosaicH)}` (fonction pure exportée par `src/lib/planung/dispoReihenfolge.js`, ajoutée sur la ligne d'import déjà présente) ; `<KastenLade modus={…}><div className="k2-detail" id="k2-detail">` sur la même ligne, fermeture concaténée. `wortlaut-474-portrait` ② continue de trouver `className="k2-detail" id="k2-detail"` dans le bloc `plan` | 2 à 3 lignes 1:1 : 22 520 tenu | L7 |
| 3 · la coque Mitarbeiter | l.19780 `return(<div className="maapp">` ; `<nav className="tabbar" data-anker="ma-tabbar">` l.19914 reste en place | `return(<MaSchale.Wurzel griffe={…}>` ; le Kopf MA (logo, date · KW, nom, Notfall, cloche, loupe, Abmelden) est rendu par `src/modules/ma/MaKopf.jsx` ; la zone MA l.19530-22132 est UN lot qui peut déplacer des lignes à l'intérieur de la zone | le compte 22 520 est RÉVISÉ par L12 dans le même commit (les 40 bancs reçoivent la nouvelle valeur, `docs/` la note) | L12 |

Pourquoi les poignées (Griffe) et pas un contexte global : les gardiens, la cloche, le sélecteur de semaine, le thème, Abmelden vivent dans la fermeture d'App.jsx ; une coque qui les rend ailleurs doit recevoir ces fonctions, et une ligne qui les nomme toutes est lisible par un banc (`schale-griffe.test.js` : chaque poignée de `griffe.js` est présente sur la ligne 5219, et aucune poignée n'est passée qui ne soit déclarée). Ce que la coque neuve ne reçoit jamais : un droit calculé par elle. Elle lit `allow` comme la coque d'aujourd'hui, et un banc interdit tout import de `lib/roles.js` sous `src/schale/` et `src/bausteine/` (angle mort nommé par l'ingénieur : « rien ne dit que le Baustein ne doit JAMAIS décider d'un droit »).

**Les Bausteine enveloppent les composants existants.** `Kennzahl` garde la façade des 7 `Kpi` (`l, v, c, ic, onOpen` : `App.jsx:915`, `RechnungAbgleich:29`, `LeitstandBericht:15`, `DiagnoseView:1522` + 3 alias) ; `Leer` garde celle d'`Empty` / `LeerOderFehler` (`App.jsx:922`) ; `Abschnitt` enveloppe `Sec` et ses 228 copies sans changer leurs ancres ; `Schichtkarte` enveloppe `.mcard` (classes et ancres conservées) ; `Kasten` enveloppe `.wm-card`. Règle de rendu : un Baustein rend sans effet au montage, parce que 429 bancs rendent par `renderToStaticMarkup` et ne jouent aucun `useEffect` ; le banc d26 rend chaque Baustein par `renderToStaticMarkup` et exige une sortie non vide et identique en clair et en sombre (le thème est un attribut, pas un rendu).

**Les feuilles neuves s'ajoutent en bout de chaîne, puis en couches.** Première vague (L0) : `src/styles/grund/tokens.css` et `grund.css`, les feuilles de Bausteine et de Ressort viennent APRÈS `QUALITAET_CSS` dans l'ordre d'injection, là où `menueZentralen.js` et `breiteFein.js` ont déjà appris à recouvrir sans réécrire (`ui-bilanz-qm-breite` l.30 : « `BREITE_FEIN_CSS` est la dernière pièce de `QUALITAET_CSS` »). Seconde étape (L0 encore, après mesure des 99 `!important`) : `@layer tokens, grund, legacy, bausteine, zentralen, korrektur` (§9/§11) ; la feuille d'hier est enveloppée dans `@layer legacy { … }` sans que son texte change.

**`styles.js` n'est jamais réécrit.** Il reste 21 440 lignes, ses 37 citations `styles.js:NNN` restent gelées (`styles-zitate-verankert`, 37 entrées `citee`), ses blocs `== ANKER-x ==` et `---- fin WORTLAUT n ----` restent lisibles par p0, p2, p3, `wortlaut-444` et `wortlaut-474` ⑥. Les 30 couches `src/styles/*.js` sont gelées (plus aucune règle neuve n'y entre) puis vidées lot par lot quand l'écran qu'elles rattrapent est migré, chaque vidage déplaçant d'abord l'épingle correspondante vers d26 (§10.7). Le fichier `legacy.css` généré au build (`scripts/stil/legacy-css.mjs`, L0) évalue `styles.js` : la source lue par les 12 bancs reste la même ; ce qui change est l'enveloppe, pas le texte.

Coût : moyen (L4 : la coque ; L0 : la chaîne CSS ; L7 et L12 : leur point). Ce que le propriétaire y gagne : il peut ouvrir la coque neuve demain sur un appareil et revenir en un geste.

### 10.3 Le drapeau par appareil : `josan.schale`

Le propriétaire doit pouvoir « vivre avec » la coque neuve avant de la donner à tous. Le drapeau se lit par appareil, jamais par compte, parce que le serveur n'a rien à savoir d'un dessin.

| Pièce | Forme | Où |
| --- | --- | --- |
| La clé | `localStorage["josan.schale"] ∈ {"alt","2026"}` ; toute autre valeur = `alt` (comme p3.coque l.215 : « une valeur douteuse dans la clé ne devient pas un choix ») | `src/schale/drapeau.js`, pur, testé hors DOM |
| L'adresse | `?schale=2026` ou `?schale=alt` écrit la clé puis se retire de l'URL (comme `?dev=`) ; valable sur `/plan`, `/ma/plan`, toute adresse N1 | `drapeau.js`, lu AVANT le premier rendu dans `main.jsx`, pour qu'aucune image ne parte dans la mauvaise coque |
| Le réglage | Mein Konto › Anzeige : « Oberfläche : Bisherige (Standard) · Neue Schale 2026 », avec la phrase « gilt nur für dieses Gerät » ; le même réglage dans Profil › App du Mitarbeiter | `src/modules/stammdaten` (Mein Konto) et zone MA (L13) |
| Le défaut | `alt` jusqu'au lot L30 ; L30 passe le défaut à `2026` et garde `alt` accessible par la clé pendant deux trains (Q17 : vitrine → téléphone du propriétaire → bureau → tous) | L30 |
| Ce que le serveur ne sait pas | Rien : aucun champ `profiles.einstellungen`, aucune colonne, aucun événement ; le drapeau ne voyage pas entre appareils (lecture (c) de Wilfrid du 21.10.2026 : `josan:anzeige` « meurt avec le poste », même doctrine) | `lib/geraete-konto.js` inchangé |
| Les deux coques dans les bancs Q | Chaque banc Q qui rend la coque (jsdom, Playwright) est joué DEUX fois par un `describe.each(["alt","2026"])` ; la valeur se pose par `drapeau.setzen()` avant le rendu ; un rouge en `2026` bloque le train comme un rouge en `alt` | L5a pose l'outil `_zweiSchalen.js` ; chaque lot y branche ses bancs |

Au support : deux collègues peuvent voir deux coques. Parade (§10.8) : les ancres `data-anker` et le fil « Disposition › Wochenplan » sont identiques dans les deux coques, et la ligne « Oberfläche » de Mein Konto dit laquelle est allumée ; le diagnostic (`Diagnose`) l'affiche aussi.

Coût : petit. Lot : L4 (clé, URL, outil des bancs), L13 (réglage MA), L30 (défaut).

### 10.4 Le lot vitrine : la porte de validation du propriétaire

Le propriétaire a refusé ce matin une autre identité (« ça ne vaut pas la peine ») et débranché la couche « éclatante » : il juge sur un écran complet, pas sur un Musterbuch. La vitrine est le premier moment où il VOIT la refonte, et c'est une porte : rien de la vague 2 ne part avant qu'elle soit passée.

| La vitrine | Contenu | Lots qui doivent être fusionnés | Mesure de porte |
| --- | --- | --- | --- |
| Lage | salutation deux lignes, Nächster Schritt minimal (« Öffnen → »), portes citant l'Arbeitsvorrat, Ressort-Leiste Assistenz sous la salutation, Josan en bas | L0, L1, L2, L4, L9 | Falz ≤ 360 / 420 ; Zähler-Bank verte ; Lumière : 1 prénom, ≤ 2 ors, 1 scène |
| Wochenplan | première case ≤ 320 / 300 px, grille collante + sous-grille, Kasten 4 zones, 3 états, densités, Werkbank fermée par défaut | L0, L4, L6 (L7 ouvre la Werkbank et le tiroir : vague 2) | `wochenplan-schirm-bank.mjs` T1-T11 verts + mesure `y` ; `wortlaut-474-portrait` vert |
| Un Ressort complet | Leistungsnachweise (`einzeln`, ModulKopf soudé 72 px, Kopfzeile, Werkzeugleiste, Tafel, Hinweise triés) | L0-L4 + L16 avancé de la vague 3 | Falz ; Lumière ; d26 : 0 hex hors tokens dans `zentralen-css/ln.css` ; `ln-navigation-bleibt-fest` vert |

Le propriétaire regarde la vitrine à 1440 et à 390, clair et sombre, sur son appareil avec `?schale=2026`. Son mot ouvre la vague 2 ; son refus ne coûte que la clé : l'app d'aujourd'hui n'a pas bougé.

Coût : nul en code (c'est un ordre de fusion), moyen en coordination. Lot : le train qui suit la vague 1.

### 10.5 Les bancs : qualité gardés, contrastes remesurés, épingles remplacées

Trois familles. (Q) les bancs de QUALITÉ mesurent ce que l'utilisateur vit : ils restent et tournent sur les deux coques. (C) les bancs de CONTRASTE mesurent des valeurs de jetons : ils sont remesurés sur `tokens.css`. (L) les bancs qui épinglent la FORME du fichier (lignes, texte littéral, plafonds exacts) gardent la feuille d'hier et sont remplacés, pour la feuille neuve, par d26.

**(Q) Les bancs de qualité, gardés et joués sur les deux coques.**

| Banc | Ce qu'il tient | Essais | Sur les deux coques |
| --- | --- | --- | --- |
| `p3.coque.test.js` | repli des groupes, compteurs (zéro se tait, inconnu se dit, > 99 rien ne se perd), les quatre de la barre mobile (jamais davantage, jamais sous le pouce, motif DIT), magasin de l'appareil, cascade de la coque à 375 / 1280, deux thèmes | 86 | oui : `Daumenleiste` lit `mobbar.js`, mêmes règles |
| `agenten-responsive-shell.test.jsx` | tiroir fixe fermé par défaut, voile sous 1021 px, ☰ 44 px, pied atteignable, fermeture au choix / voile / Échap, actions 44 px, `.content` 10 px sous 560, aucune taille en px hors `--fs-*` | 25 | oui ; l'essai l.114 « le titre n'est plus tronqué : il passe à la ligne, avec un plancher » est RÉVISÉ (Kopfleiste 56 px, une ligne, ellipse avec `title` : Q3) |
| `lauf4/harmonie-mobbar.test.js` | bouton actif de la barre du pouce ≥ 4,5 en clair (`--akzent-tx`), 8,63 en sombre, une seule règle porte la couleur | 6 | oui ; RÉVISÉ pour 4 cases + Mehr et pour la hauteur 56 px + zone sûre |
| `lauf4/harmonie-coque-menu.test.js` | les noms du groupe « Mitarbeiter-Ansicht » se lisent en entier ; la navigation ordinaire garde son ellipse ; `.kst-sr` 1 × 1 px | 8 | oui, inchangé : la Leiste rend les mêmes `.side-nav button>span` |
| `zentralen.test.js` | un écran = une Zentrale ; la bande suit les droits ; montée une fois | 11 | oui, inchangé |
| `ln-navigation-bleibt-fest.test.js` | aucune couche LN ne décroche les barres ; `.side` et `.mainbar` restent collées | 2 | oui ; étendu : la liste `FEUILLES` reçoit `src/zentralen-css/ln.css` et `src/schale/*.css` |
| `wortlaut-556-josan-nie-oben.test.jsx` | une bande, après le dernier écran, compacte ; aucune au-dessus ; dans les deux coques (« der J-Knopf bleibt in beiden Schalen », l.92 : le banc connaît déjà deux coques) | 14 | oui, inchangé |
| `n301-das-kreuz-lag-unter-der-kopfzeile`, n°438 | la modale n'est pas recadrée par un ancêtre transformé ; `.content>*` n'est pas un bloc conteneur | — | oui ; `Dialog` (hôte unique) y ajoute un essai |
| `wortlaut-474-portrait.test.js` | ordre des blocs par `dispoReihenfolge`, dépliants au téléphone, « au bureau aucun nœud de plus », bloc 474 aux jetons | 24 | oui ; RÉVISÉ pour le drapeau Werkbank (ci-dessous) |
| `css-einmal.test.jsx` | un seul `<style>` dans `<head>`, 7 `<AppStil css={css}/>` | 3 | oui ; en `2026` le second `<style>` (feuilles neuves) est posé par `useAppStil` sous un second `id`, l'essai compte deux noeuds nommés |

**(C) Les contrastes, remesurés sur `tokens.css`.** p0 l.181-293 lit les jetons par `R.jeton(nom, thema)` dans `:root` et `[data-theme=dark]` de la feuille `css` ; quand les jetons passent dans `tokens.css` (L0), la sonde reçoit la feuille construite (§10.6) et les mêmes 30 couples sont remesurés : `--akzent` sur `--akzent-weich` 2,73 témoin, `--st-info` sombre `#9CC0EA` / `#16212E` exacts, aucun jeton ancien perdu (`ALTBESTAND`, p0 l.85-91), les alias égaux (`--card`, `--green`). S'ajoute la table PAR ÉTAT du sombre (§8 : liseré ambre, vert, bordeaux sur `#141922`, texte 10-11 px, danger `#E39A96` sur `#2A1614`, présence `#9AA4B2` sur `#232D3A`) : chaque valeur est « à mesurer » avant d'être posée, jamais recopiée d'un document (p3 : « aucune valeur de ce banc n'est recopiée d'un document »).

**(L) Les épingles du dessin d'hier.** Mesuré par le lecteur des bancs : 65 fichiers portent 185 règles mot pour mot (`.sec-b{padding:17px 20px}`, `.sec-h{background:linear-gradient…`, `.modal-weit` 880 px, les seuils 620 / 621 / 1020 / 1021…). Elles décrivent la feuille d'hier et elles restent vraies pour elle : `styles.js` ne change pas. Pour la feuille neuve, elles sont remplacées par d26. Famille par famille :

| Famille | Chiffre | Ce que la refonte fait |
| --- | --- | --- |
| Règles CSS littérales | 65 fichiers / 185 règles (`.sec-b{padding:17px 20px}`, `.sec-h{background:linear-gradient…`, `.modal-weit` 880, 620 / 621 / 1020 / 1021) | GARDE : elles lisent `styles.js`, qui ne change pas. La feuille neuve n'est pas lue par elles ; d26 la lit |
| Plafonds exacts de p2 (`p2.phasec-premium.test.js` l.916-955) | hex du gabarit 1 742 (`toBe`), `!important` 99 (`toBe`), dégradés 178 (`toBe`) | GARDE, REMESURE : la couche neuve n'en ajoute AUCUN (ces trois compteurs ne lisent que `styles.js`) ; quand un lot en retire (vidage d'une couche, L30), il recale p2 ET `docs/DESIGN-PREMIUM.md` §8 dans le même commit (le banc p0 l.997-1038 lit les trois nombres dans le document et les compare) |
| Plafonds à marge nulle de `wortlaut-444-dispo-uniformitaet` l.33-35 | `font-weight:900` ≤ 135 (mesuré 135 : marge 0) ; hex du css construit ≤ 3 843 (mesuré 3 839 : marge 4) ; `rgba(` ≤ 601 (marge : à mesurer) | GARDE : ces compteurs lisent `css` (le gabarit + ses couches) ; les feuilles neuves vivent dans d'AUTRES fichiers et n'y entrent pas ; aucun 900 neuf nulle part (`--fw-zahl` réservé au chiffre de la Lage par le jeton existant) ; aucun hex neuf hors `tokens.css` |
| Compte des lignes d'App.jsx | 40 fichiers exigent 22 520 (`ui-bilanz-qm-breite` l.34 ; `css-einmal` l.45 compte 22 521 `split`) | GARDE en L4 et L7 (lignes 1:1) ; RÉVISE en L12 (zone MA) : la nouvelle valeur est écrite dans les 40 fichiers par un script `scripts/stil/zeilenzahl.mjs` qui ne touche que le nombre, dans le même commit que le lot et sa note dans `docs/` |
| Compte des lignes de `styles.js` | 12 fichiers exigent 21 440 (`ui-bilanz-qm-breite` l.35, k1sig, ext28, k1-ukn, r3638 ×3, ext08, w2, r355-css-waisen…) | GARDE : jamais réécrit |
| Compte des lignes de `qualitaet.js` | 1 fichier exige 178 (`ui-bilanz-qm-breite` l.36) | GARDE : `qualitaet.js` est gelé ; les feuilles neuves ne s'y concatènent pas (elles sont des fichiers `.css`) |
| Autres fichiers épinglés à la ligne | 8 (`roles.js` 1 901, `MaDokument` 514, `DokumentAnsicht` 1 824, `tokens.js:23/24`, `styles.js:6`, …) | GARDE : aucun lot de la refonte n'écrit dans ces fichiers |
| Bancs lisant App.jsx en texte | 344 (`readFileSync("src/legacy/App.jsx")`, `corps("PlanEdit")`, `ab("function MA(", …)`) | GARDE en L4/L7 ; RÉVISE en connaissance de cause là où une ligne citée change (L7 : `wortlaut-474` ②, `r3637` l.287 ; L12 : `r3637`, `ma-plan-design` l.64 « App.jsx zeilengenau », `hotfix-0311-ma-woche` l.79) : la liste des essais révisés est dans le document du lot |
| `data-anker` littéraux attendus | 229 fichiers | GARDE : chaque Baustein porte l'ancre de ce qu'il remplace ; une ancre ne change que si le chapitre le dit (ENTSCHEIDUNGEN §0) ; d26 exige `data-anker` par Baustein |
| `className` littéraux attendus | 233 fichiers | GARDE : les classes d'hier restent posées à côté des classes `b-*` des Bausteine (`Zeile` rend `class="kf-item b-zeile"`), jusqu'au gel de `styles.js` (L30) |
| `renderToStaticMarkup` | 429 fichiers | GARDE : règle de rendu sans effet au montage (§10.2) |
| Citations `styles.js:NNN` gelées | 37 (`styles-zitate-verankert`, table `citee`) | GARDE : `styles.js` ne bouge pas |

**Le banc d26 : `src/__tests__/d26.design-2026.test.js`.** Il lit la feuille CONSTRUITE : `scripts/stil/bausteine-css.mjs` assemble `grund/tokens.css`, `grund/grund.css`, `src/bausteine/*/*.css`, `src/zentralen-css/*.css` dans l'ordre des couches, exactement comme l'entrée Vite les importe ; une fois par train, le banc compare cet assemblage au `.css` de `dist/` (même texte à l'ordre près des hachages). Ce qu'il exige, pour la feuille neuve seule :

| Exigence | Mesure |
| --- | --- |
| 0 hexadécimal hors `tokens.css` | `#[0-9a-fA-F]{3,8}` dans toute feuille autre que `tokens.css` = 0 ; stylelint `color-no-hex` en doublon |
| Rayons, ombres, graisses par jeton | `border-radius`, `box-shadow`, `font-weight` n'écrivent que `var(--r-*)`, `var(--sh-*)`, `var(--fw-*)` ; graisses permises par le jeton : 400 / 600 / 800 / 900 (`--fw-zahl`, jamais déclaré dans une couche neuve) ; interdits 500 / 650 / 700 / 750 / 850 (ENTSCHEIDUNGEN §5 ; pas la liste « 400-700 » de l'esquisse) |
| Tailles par l'échelle | `font-size` n'écrit que `var(--fs-*)` ou `var(--t-*)` |
| Deux thèmes par Baustein | AUCUN `[data-theme=dark]` dans `src/bausteine/` ni `src/zentralen-css/` : le sombre vient de `tokens.css` seul ; chaque Baustein rendu par `renderToStaticMarkup` donne le même HTML sous `data-theme=light` et `dark` |
| `:focus-visible` par Baustein interactif | pour chaque `Knopf`, `Filterchip`, `Reiter`, `Schalter`, `Zeile` cliquable, `Feld`, `Dialog` : une règle `:focus-visible` avec `outline` ou `box-shadow` citant `--fokus` |
| `data-anker` par Baustein | chaque Baustein rend `data-anker` (le sien ou celui qu'il reçoit) |
| Pas de `@media` dans les Bausteine | `@container` seulement ; `@media` réservé à `src/schale/` et aux six seuils `BP = {430, 620, 820, 1020, 1280, 1600}` |
| Compteurs à cliquet | hex hors tokens (0), `!important` (0 dans la feuille neuve), emoji aux positions d'icône, `@media`, rayons et ombres littéraux, poids gz de la feuille neuve : chaque compteur est écrit dans `docs/DESIGN-2026-ZAEHLER.json` et ne peut que baisser ; une hausse rougit le train. Le point de départ est MESURÉ au premier passage de d26, pas promis (l'ingénieur a mesuré 126 `!important` là où l'esquisse en disait 153 : « un banc à cliquet doit démarrer sur des compteurs justes ») |

**Les bancs neufs.**

| Banc | Fichier | Ce qu'il mesure | Seuil |
| --- | --- | --- | --- |
| Falz | `scripts/design-haut/falz-bank.mjs` (Playwright, localhost `?dev=dispo` / `?dev=ma`, comme `css-qualitaet-bank.mjs`) | `y` de la première ligne de données (`[data-inhalt]` posé par la Werkbank de chaque écran, sinon la première `.b-zeile`, `.b-tafel tr`, `.wm-card`) ; nombre d'ascenseurs imbriqués au téléphone (élément `overflow:auto` dont un ancêtre hors `html` défile verticalement) | ≤ 360 px à 1440 × 900, ≤ 420 px à 390 × 844 ; 0 imbriqué au téléphone ; 69 écrans × 2 largeurs × 2 thèmes = 276 mesures ; liste d'exceptions nommées (Ressortseite, Lage : la salutation est le contenu) |
| Lumière | `scripts/design-haut/messen.cjs` étendu (15 écrans × 2 thèmes × 2 largeurs aujourd'hui) | surfaces navy soudées ≤ 1 (+ la barre), aplats `--akzent` pleins ≤ 2, pastilles `--st-gefahr` = dangers renvoyés par `lib/zaehler-ton.js` sur le même jeu de données, occurrences du prénom salué = 1 | par capture et thème ; exceptions nommées par capture |
| Zähler-Bank | `src/__tests__/zaehler-bank.test.jsx` (jsdom) | rend Lage, Leiste, cloche, J, Koordination sur UN jeu de données inventé ; relève chaque nombre affiché avec son fait (`data-fakt`) | un fait = un nombre, partout ; une source muette = « — » + `title`, jamais 0 |
| Wochenplan `y` | `wochenplan-schirm-bank.mjs` T12 (à côté de T10 `planstart`) | `getBoundingClientRect().top` de la première `.wm-card` après `scrollTo(0,0)`, 1440 × 900 et 390 × 844, clair et sombre | ≤ 320 bureau, ≤ 300 téléphone (§5.1) |
| Impression | `scripts/design-haut/druck-bank.mjs` | `page.emulateMedia({media:"print"})` sur Wochenplan, Leistungsnachweise, Lohn-Monat, Wochenbilanz : `.side`, Kopfleiste, Ressort-Leiste, Werkbank, tiroir, barre Zwilling absents ou `position:static` ; aucun `max-height` avec `overflow` sur une liste (motif `ui-bilanz-qm-breite` l.68 « à l'impression, rien n'est coupé ») ; chaque état rendu par un mot ou un glyphe en plus de la couleur | 0 collant, 0 coupé, 0 état couleur seule |

**Les bancs à réviser, nommés, en connaissance de cause.** Chaque révision est faite par le lot qui la rend nécessaire, dans son commit, avec la phrase du concept qui la justifie dans l'en-tête du banc (la maison écrit déjà ainsi : `wortlaut-474` ⑥ « Chaine 8 : le banc exigeait… la règle gardée : … »).

| Banc | Ce qui reste | Ce qui s'ajoute ou change | Lot |
| --- | --- | --- | --- |
| `scripts/r363/wochenplan-schirm-bank.mjs` | l.254 « ⋯ am Rechner sichtbar » = rouge (aucun « ⋯ » au bureau) ; l.258-263 : les 7 `AKTIONEN` visibles dans `.wm-linie` sans clic, ≥ 44 px au téléphone ; T1-T11 | T12 `y` première case ; T13 mode Werkbank (ouverte et épinglée : la barre passe au rail 72 px sous 1600, la grille garde ≥ 112 px par jour) ; T14 tiroir ouvert : la case ouverte garde son cadre or dans la grille | L6 (T12), L7 (T13, T14) |
| `wortlaut-474-portrait.test.js` | ① ordre par `dispoReihenfolge` (téléphone : Falten repliées avant la grille, 502 ; bureau : rien ne bouge par défaut) ; ④ « au bureau aucun nœud de plus » POUR LE DÉFAUT ; ⑥ bloc 474 aux jetons, 48 px | ④ reçoit un second essai : `DispoFalten` avec `werkbank: true` rend chaque `DispoFalte` dans la colonne (portail) et le défaut reste byte pour byte `<div class="geld-banner reihe">x</div>` ; ② continue de trouver `k2-detail` | L7 |
| `wortlaut-556-josan-nie-oben.test.jsx` | tout | rien : reste vert ; la Werkbank met Josan en DERNIÈRE ligne et la bande reste en fin de page | — |
| `r3637-ma-plan-schirm.test.jsx` (33), `design-0311/ma-plan-design.test.jsx` (7), `hotfix-0311-ma-woche.test.jsx` (9) | start-Reiter, « Plan bestätigt » dans le flux, LN-Zeile une ligne, Josan-Zeile repliée, `rolltWache` du J, MaIcon sans emoji, une seule action principale, `naechsteAktion` | l'anatomie de la Schichtkarte (quatre zones, tri-état en trois boutons texte 44 px) ; l'`Aktionsleiste` collante EN PLACE dans `.mcard` (pas de portail : les bancs cherchent les boutons dans `.mcard`) ; `cbar-status` devient la tête collante de 120 px (l.115-129 révisés) ; les essais « App.jsx zeilengenau » (`ma-plan-design` l.64) sont réécrits sur le nouveau texte de la zone MA | L12 |
| `lauf4/harmonie-mobbar.test.js` | contraste du bouton actif, une seule règle | 4 cases + Mehr, 56 px + zone sûre, `BREITEN` étendues à 820 px | L4 |
| `lauf4/harmonie-coque-menu.test.js` | tout | rien | — |
| `agenten-responsive-shell.test.jsx` | 24 essais | l.114 : « une ligne, cran `--fs-md`, puis ellipse avec `title` » remplace « passe à la ligne, avec un plancher » ; la Kopfleiste 56 px fixe (`flex-wrap:nowrap`) | L4 |
| les 24 bancs du fil « PLANUNG › » (`n2-faden`, `n3-lupe`, `sim5-x16-der-faden-verliert-seine-ahnen-am-telefon`, `agenten-11-09-side-nav-fixe`, …) | `faden.js` lit `NAVG` par conception (407 / 417 : « les mots sont ceux du MENU ») ; le groupe reste une donnée | le fil VISIBLE parle Ressort (« Disposition › Wochenplan ») ; l'ancien mot du groupe est dans le `title` de la première miette ; les essais qui lisent le texte du fil cherchent le Ressort et le `title` | L4 |
| les ~30 bancs `max-height` / 457 (`wortlaut-442-scroll-ueberall`, `wortlaut-444`, …) | tout | rien : 457 est tenue à la lettre (`Tafel` à hauteur fixe + défilement, listes secondaires plafonnées) | — |
| les 13 bancs des `hint` (`p1.schirme-premium`, `ext11.ma-mobil-390`, `wortlaut-308`, `breiter-schirm-21-9`, `agenten-format-*`, …) | la règle `.hint` de `styles.js` | chaque lot de Ressort qui trie ses 102 bandeaux (Hinweis repliable / Fußnote / `ton=gefahr`) réécrit l'essai de SON écran ; pas de codemod | L15-L28 |
| `ln-navigation-bleibt-fest.test.js` | ① ② | `FEUILLES` + `zentralen-css/ln.css`, `schale/*.css` | L16, L4 |
| `zentralen.test.js` | 11 essais | rien ; Ressortseite ajoute un essai : chaque Zentrale a une page et une adresse | L4 |
| p0 / p2 / p3 | tout | p0 : la sonde lit la feuille construite pour les jetons (C) ; p2 : plafonds inchangés jusqu'au premier vidage ; p3 : `Daumenleiste` joue les mêmes essais « quatre au plus » | L0, L4 |
| `ui-bilanz-qm-breite.test.jsx` | 15 essais ; 22 520 / 21 440 / 178 | la ligne 34 reçoit la nouvelle valeur en L12 ; « Mein Konto porte sa Zentrale » reste | L12 |
| `styles-zitate-verankert.test.js` | 37 citations gelées | rien ; les feuilles neuves ne sont pas citées par numéro de ligne (interdit : d26 remplace la citation par la mesure) | — |
| `messung-k1843-k1844-cascade-css-corrections.test.js` | `.table-scroll .tbl td.b:first-child` sticky + fond opaque ; `.anw` 44 px | rien tant que `Tafel` n'a pas remplacé la matrice des documents (L28 : l'essai migre sur `.b-tafel`) | L28 |
| `perf-0311/css-einmal.test.jsx` | un `<style>` par feuille, écrit une fois | deux `id` nommés (`josan-app-stil`, `josan-stil-2026`) | L0 |

Coût : moyen (L5a : d26, Falz, Lumière, Zähler-Bank, print, `_zweiSchalen.js`) ; petit par lot ensuite.

### 10.6 La sonde `_kaskade.js` et les mesures d'écran

**Ce que la sonde sait.** `src/__tests__/_kaskade.js` (partagée par p0, p2, p3, `harmonie-*`, `wortlaut-*`) parse la feuille avec postcss et, pour un élément décrit par sa pile d'ancêtres, une largeur et un thème, rend la valeur GAGNANTE de chaque propriété par spécificité, ordre et `!important` (l.129-163) ; elle éclate `padding` / `margin` / `overflow` ; elle lit `@media` (largeur, `print` / `screen`, `prefers-color-scheme`, `prefers-reduced-motion`, `hover: none` / `pointer: coarse`) ; elle lit un jeton dans `:root` et `[data-theme=dark]` (`jeton()`, l.201-213) ; elle mesure un contraste WCAG (`kontrast`). Son en-tête le dit : « une règle ignorée ne peut que RATER une mise en forme, jamais en inventer une ».

**Ce qu'elle ignore, et pourquoi c'est un faux vert possible dès L0.**

| Trou | Fait dans le code | Conséquence sur la feuille neuve |
| --- | --- | --- |
| `@layer` | `rechnen` ne filtre que `keyframes`, `supports`, `media` (l.137-140) : une règle sous `@layer` est traitée comme une règle nue, par ordre et spécificité | Faux dans les deux sens : au navigateur une couche postérieure bat une couche antérieure QUELLE QUE SOIT la spécificité, et un `!important` d'une couche ANTÉRIEURE bat les suivantes. La sonde dirait « la règle de `styles.js` (spécificité 0,3,0) gagne » là où `bausteine` gagne, et dirait « `bausteine` gagne » là où un `!important` legacy gagne. Les 99 `!important` du gabarit sont exactement le cas |
| `@supports` | ignoré en bloc (l.138) | le repli `align-items:stretch` des navigateurs sans sous-grille et le `@supports (container-type:inline-size)` des Bausteine sont invisibles |
| `@container` | non filtré : une règle sous `@container` compte toujours | la sonde croit qu'une Kennzahl dans un Seitenblatt de 480 px a la mise en forme large |
| Nesting CSS | postcss garde les règles imbriquées sous leur parent ; `trifft` ne connaît pas `&` | les règles imbriquées ne matchent jamais : une règle `&:focus-visible` imbriquée serait « absente » (faux rouge), et un `outline:none` imbriqué serait invisible (faux vert) |
| Frères `~` / `+` | ignorés par décision (l.19-22, 158) | inchangé : les Bausteine n'en posent pas (règle d26) |
| Jetons sous `@media` | `jeton()` saute toute règle sous un at-rule (l.204) | `@media (prefers-color-scheme: dark) { :root { … } }` pour « Standard = système » (§9) serait invisible : tous les jetons sombres rendraient `null` et p0 l.181 crierait « jetons absents » |

**L'extension (L0, avant toute feuille en couche, sinon les bancs de cascade mentent).** Dans `_kaskade.js` : (1) `@layer` : chaque règle reçoit l'indice de sa couche selon l'ordre déclaré par le premier `@layer a, b, c;` rencontré (règles hors couche = dernière couche) ; la comparaison devient `wichtig` inversé par couche, puis couche, puis spécificité, puis ordre ; (2) `@supports` et `@container` : évalués par le contexte (`ctx.unterstuetzt`, `ctx.behaelter` en px), jamais supposés ; (3) nesting : les règles imbriquées sont aplaties par `postcss-nesting` avant la marche ; (4) `jeton()` lit aussi `:root` sous `@layer tokens` et sous `prefers-color-scheme` quand `ctx.thema === "system"`. Le banc de la sonde (`_kaskade.test.js`, à écrire) se calibre comme l'original « sur les trois chiffres publiés par le sweep du 29.09 » plus quatre cas de couche écrits à la main (couche antérieure + `!important` ; couche postérieure moins spécifique ; règle hors couche ; nesting). La garde `charte4b.sweep-29-09` qui porte le même moteur dans son fichier n'est pas touchée (l.4-10 : « une garde qu'on refactorise est une garde qu'on peut affaiblir ») : elle continue de lire la feuille d'hier, qui n'est pas en couche.

**Les mesures d'écran réelles.** Un banc n'est pas un navigateur (DESIGN-PREMIUM : « ne se mesure pas sans navigateur »). Trois scripts mesurent l'écran et sont étendus plutôt que réécrits :

| Script | Aujourd'hui | Extension |
| --- | --- | --- |
| `scripts/r363/css-qualitaet-bank.mjs` (387 l.) | par écran à 1440 × 900 et 390 × 844 : ① querscroll, ② ausbruch, ②b rand, ②c angeschnitten, ③ ueberlapp, ④ reihe (boutons d'une rangée inégaux > 2,5 px), ⑤ umbruch, ⑥ etikett, ⑦ spalte, ⑧ klasse sans règle | joué sur les deux coques (`?schale=`) ; ⑨ Falz (`y` première donnée) ; ⑩ ascenseur imbriqué ; ⑪ zone sûre : rien sous la Daumenleiste |
| `scripts/design-haut/messen.cjs` (60 l.) | 15 écrans × clair/sombre × 1440/390, styles CALCULÉS de `.sec`, `.kpi`, `.tbl th/td`, `.btn-*`, `.inp`, `.seg2`, `.wchip`, `.okrow` → `stile.json` | Lumière (§10.5) ; les `PROBEN` reçoivent les classes `b-*` ; 69 écrans au lieu de 15 ; sortie `licht.json` par capture |
| `scripts/responsive-fields-smoke.mjs` (82 l.) | champs et date aux 7 largeurs 320…1440 × 2 échelles × 2 thèmes, sur la feuille `css` seule | la feuille construite neuve est ajoutée au `<style>` ; `Feld` et `Formular` prennent la place du gabarit `.fgrid` quand le lot L2 les pose ; le chemin Chrome Windows (`BROWSER_PATH`) reste tel quel |

Coût : moyen (la sonde), petit (les trois scripts). Lot : L0 pour la sonde (bloquant pour toute feuille en couche), L5a pour les scripts.

### 10.7 La règle du commit : un lot = ses bancs réécrits + son document

La maison a déjà la règle pour les plafonds (DESIGN-PREMIUM §8 : « deux domiciles, doc + banc ») et pour les citations (`styles-zitate-verankert` : « une ligne citée porte encore ce pour quoi on la cite »). La refonte la généralise, mot pour mot :

1. Un lot qui rougit un banc le RÉVISE dans le même commit, et écrit dans l'en-tête du banc la phrase du concept qui justifie la révision (« §10.5 : la Kopfleiste tient sur une ligne, Q3 »), à la manière de `wortlaut-474` ⑥. Un banc n'est jamais sauté (`it.skip`), jamais effacé, jamais élargi (« ≥ 1 » au lieu de « = 1 ») sans cette phrase.
2. Un lot qui change un nombre épinglé (22 520, un plafond, un compteur de cliquet) change le nombre dans TOUS ses domiciles (les 40 fichiers par `zeilenzahl.mjs`, p2 + `DESIGN-PREMIUM.md` §8, `DESIGN-2026-ZAEHLER.json`) dans le même commit ; le train refuse un commit où un domicile diffère (banc p0 l.997-1038 et d26 le mesurent).
3. Un lot qui vide une couche `src/styles/*.js` déplace d'abord vers d26 l'essai qui l'épinglait, puis vide ; jamais l'inverse.
4. Un lot qui change une ancre `data-anker` nomme l'ancienne et la nouvelle dans son document et dans le banc qui la lit ; le tutoriel intégré n'est pas une contrainte (ordre du 05.11, 09 h 20), les recettes LAUF 4 le sont.
5. Un lot livre son document (`docs/KONZEPT-FRONTEND-REFONTE-2026-11-05/lots/L<n>.md`) : fichiers touchés, bancs révisés (liste nommée), mesures de rendu (Falz, Lumière, d26 avant / après), ce qui a été mesuré « nicht gemessen ».
6. Deux fenêtres n'écrivent jamais le même fichier (§12) ; App.jsx n'est ouvert que par L4, L7, L12, en série.

Coût : nul en code ; c'est l'ordre de travail. Il sert le mot du 05.11 : « les autres fenêtres se synchroniseront à ton concept ».

### 10.8 Les risques nommés et leurs parades

| Risque | Fait mesuré | Parade | Lot |
| --- | --- | --- | --- |
| Double coque au support : deux collègues décrivent deux écrans | drapeau par appareil (§10.3) | ancres et fil identiques dans les deux coques ; Mein Konto et `Diagnose` disent laquelle est allumée ; défaut basculé pour tous en L30 après Q17 ; `alt` gardé deux trains | L4, L30 |
| `!important` legacy sur `@layer` | 99 `!important` dans le gabarit (p2 l.942) + 22 sur `.side*` ; dans une cascade en couches, un `!important` d'une couche ANTÉRIEURE gagne | audit des 99 AVANT L0 (liste : sélecteur, propriété, ce qu'il bat) ; préfixe `b-` sans chevauchement ; d26 liste tout `!important` legacy portant sur un élément nu (`button`, `input`, `a`, `th`, `td`) ; les `!important` sombres sur th/td sont neutralisés dans `korrektur` ; la sonde étendue (§10.6) avant toute couche | L0 |
| Sticky et modales (n°301 / n°438) | la modale a été recadrée par un ancêtre `transform` ; `.content>*` bloc conteneur | aucun `transform` / `filter` sur `.shell`, la Leiste, la Kopfleiste, une barre collée ou une grille (374) ; UNE pile collante par écran posée par la coque (`--kopf-stack`), rien dans les sections ; `Dialog` dans l'hôte unique de `.shell` ; `ln-navigation-bleibt-fest` étendu | L4, L3 |
| Sous-grille (`subgrid`) | Safari ≥ 16, Chrome ≥ 117 ; tablettes de chantier plus anciennes | `@supports (grid-template-rows: subgrid)` avec repli `align-items:stretch` (déjà dans `wochenplanPremium.js` ①) ; la sonde étendue lit `@supports` | L6 |
| iOS Safari : colonne collante + `scroll-snap` | « clip » posé à `styles.js:1792` POUR le sticky du Wochenplan (W2) ; `overflow:hidden` sur un ancêtre tue le sticky ; comportement iOS « à mesurer » (§5.8) | mesure Playwright WebKit dans `wochenplan-schirm-bank.mjs` (T3 quer, T7 haften) avant de promettre ; repli : sans snap, colonne collante seule | L6 |
| Des chiffres qui changent de sens | `zaehleUngelesen` est « l'unique autorité » (`notifications/logic.js:459`, bancs n191, agenten-r17) ; `e5-heute-und-antraege-zaehlen-gleich`, `r3638-startseite-warm` lisent des chiffres littéraux | aucune règle métier nouvelle : l'Arbeitsvorrat cite les sources existantes, la cloche garde son chiffre à elle (deux onglets, Q13) ; les bancs qui lisent « N Punkte warten » sont repris sciemment en L9 / L11 avec la phrase du concept ; Zähler-Bank au-dessus | L9, L11 |
| Concurrence entre planificateurs | « la main qui travaille retient le rechargement » (16.10) ; `uebernahmeAufgabe` existe | la coque neuve ne touche pas au cycle de rafraîchissement ; « Übernommen von … » est une LECTURE ; le tiroir du Kasten garde `openBi` / `offenGemerkt` ; aucun écrit depuis la coque | L7, L10 |
| Performance du contexte de coque | un `VorratProvider` au niveau `.shell` qui change d'objet chaque minute re-rend barre + Kopfleiste + bande + contenu | valeur de contexte découpée par tranche (`jeTuer` stable par égalité structurelle, `erste` séparée, `gesamt` seul) ; le tic existant `menueTaktFrage` (App.jsx l.4578) est réutilisé, pas doublé ; mesure : nombre de rendus de `.content` par tic = 0 (banc jsdom avec compteur de rendu) | L9 |
| Boot MA alourdi par les Bausteine | tout Baustein partagé par ≥ 2 chunks tombe dans `geteilt` (1,2 Mo) selon `scripts/lib/chunk-plan.mjs` | groupe `bausteine` déclaré dans `chunk-plan.mjs` en L0 ; `k4-chunk-plan.test.js` et `ma-boot-bank.mjs` (budget 600 Ko gz, kalt 5 000 ms, warm 3 000 ms) jouent à chaque train | L0, L14 |
| Deux feuilles pendant la migration | `legacy.css` ≈ 874 Ko + feuilles neuves ; double rendu sur un écran à moitié migré | un écran est migré en entier ou pas du tout (lot = Ressort) ; poids total mesuré par d26 et publié par train ; les classes d'hier et `b-*` cohabitent jusqu'à L30 | L15-L28 |
| Épingles qui rougissent en silence hors du lot | 344 bancs lisent App.jsx en texte ; une ligne déplacée à l'intérieur de la zone MA décale `ab("function MA(", "function MaPlan(")` | la suite complète (`npx vitest run`, 4 workers, 20 s) joue à chaque train sur les deux coques ; aucun lot ne part sans la liste nommée de ses bancs révisés (§10.7) | tous |

Ce que ce chapitre ne promet pas : que la sonde étendue mesure un pixel (elle ne le fera jamais : les trois scripts d'écran le font), que le compte 22 520 tienne au-delà de L12 (il est révisé, et dit), que la bascule par défaut ait lieu avant que le propriétaire ait vu la vitrine et répondu à Q17.


## 11 La feuille neuve (das neue Stilwerk) : jetons, couches, fichiers par Ressort

La feuille d'aujourd'hui n'est pas une feuille : c'est une chaîne JavaScript de 1,78 million de caractères construite au chargement, dont l'ordre de cascade n'est lisible qu'à une ligne (`src/styles/qualitaet.js:178`) et dont les plafonds sont tenus à l'unité par des bancs. Tout ce que les chapitres §3 à §8 dessinent (la Ressort-Leiste, les Bausteine, le sombre dessiné, les trois tempos) a besoin d'un endroit où s'écrire sans rouvrir cette chaîne. Ce chapitre décrit cet endroit : six couches nommées, un seul fichier à hexadécimaux, une feuille legacy générée au build, un dossier par Baustein, une feuille par Ressort chargée avec son chunk. Il ne retire aucune variable, aucune classe, aucune règle : il nomme l'ordre, puis il laisse les lots vider l'ancien au rythme des écrans migrés.

### 11.1 L'état mesuré (der gemessene Bestand)

Mesures du 05.11.2026 sur `origin/audit/integration-20261104` (rapport `lesen-css-architektur`, colonne « commande » pour chaque chiffre).

| Fait | Valeur | Où |
| --- | --- | --- |
| Gabarit source | 21 440 lignes, 1 487 855 octets ; `export const css=` l.80, fin de chaîne `+TABLET_CSS+QUALITAET_CSS` l.21440 ; inclusions internes `${SIGNATUR_QUER_CSS}${UK_BEDARF_CSS}` l.21386 | `src/styles.js` |
| CSS construit | 1 783 174 caractères, 24 541 lignes, 12 166 blocs, 39 580 déclarations, 10 280 sélecteurs distincts ; 35,0 % de commentaires (624 175 car.) ; servi 1 158 999 octets (≈ 192 Ko gzip) après le plugin `cssKommentarePlugin` | `scripts/lib/css-kommentare.mjs`, `vite.config.js:3,36` |
| Injection | un `<style id="josan-app-stil">` posé pendant le rendu, jamais retiré ; AuthGate a sa feuille à part (7 164 car.) ; `index.html` porte `--jf` et trois hex de `#boot0` | `src/hooks/useAppStil.js:14-33`, `src/AuthGate.jsx:1045`, `index.html:33-73` |
| Couleurs hex | 1 742 dans le gabarit (plafond `toBe`, `p2.phasec-premium.test.js:916`) ; 3 839 dans le construit pour un plafond de 3 843 (`wortlaut-444-dispo-uniformitaet.test.js:34,93` : marge 4) ; 495 valeurs distinctes | mesure node |
| Palette `C` | 42 hex, interpolée `${C.x}` dans plus de 2 486 règles : figée au build, le thème ne l'atteint jamais | `src/styles/tokens.js:6-25` |
| Sombre | 1 031 blocs `[data-theme=dark]` hors commentaires, 1 814 déclarations, 1 254 hex en dur contre 448 `var()` ; 1 703 sélecteurs clairs à couleur littérale, ≈ 1 038 sans reprise sombre ; filtre global `[data-theme=dark] .wchip{filter:brightness(.92) saturate(.9)}` ; quatre `!important` sombres sur `th` / `td` | `src/styles.js:1664-1700`, l.1698, l.1672-1673 |
| `!important` | 99 hors commentaires (plafond `toBe`, p2:942), dont 5 légitimes d'impression (l.896-900) ; 0 dans les 30 couches | mesure node |
| Dégradés | 178 (plafond `toBe`, p2:955) ; `--gold` et `--navy` sont eux-mêmes des dégradés (l.1211-1212, l.2167) | `src/styles.js` |
| `:root` | 9 blocs (l.81, 826, 1208, 2166, 5601, 9357, 11124, 20198, 20905, 21195) ; `--r`/`--r2` définis deux fois (14/18 → 16/20 px), `--sh`/`--sh2` trois fois, `--gold` deux fois | `src/styles.js` |
| Trois systèmes de matière | `--r`/`--r2`/`--sh`/`--sh2` (l.81, 1208, 2166) ; `--r-s`/`--r-m`/`--r-l`, `--sh-1..3`, `--tr`/`--tr-slow` (l.5601-5640) ; `--hg-r-*`, `--hg-sh-*`, `--hg-ring`, `--hg-tr` (`hautDeGamme.js:31-48`) → 78 rayons distincts, 309 ombres distinctes, 113 transitions à `.15s` contre 9 à `120ms` | mesure node |
| Jetons | 165 déclarés, 173 cités ; 15 cités jamais déclarés (`--muted`, `--slate`, `--line`, `--line-soft`, `--text`, `--tc`, `--c-gold`, `--c-line`, `--x`…) ; 7 déclarés jamais cités (`--t-display`, `--coque-linie`, `--hg-schatten-stark`…) | mesure node |
| Redéfinitions | `.mainbar` ×17, `.btn-ghost` ×17, `.linkbtn` ×14, `.content` ×13, `.btn-prim` ×12, `.modal` ×11, `.sec` ×10, `.kpi` ×10, `.sec-h` ×9 ; `.maapp .next-card:is(.today…` ×24 | css construit |
| `@media` | 548 sur 40 seuils (620 ×118, 430 ×73, 640 ×40, 560 ×39, 820 ×34, 621 ×24, 760 ×19, 390 ×15, 900 ×13, 1020 ×13 …) pour trois seuils de doctrine (430 / 1020 P0, 620 K1, 640 ui-schrift) | mesure node |
| Couches modernes | 0 `@layer`, 6 `@container` (l.453 ×2, l.16544, `breiteFein.js:73-91`), 414 `color-mix`, 179 `:has(`, 43 `z-index` distincts jusqu'à 10 100, 38 `position:fixed`, 30 `backdrop-filter` | mesure node |
| Ordre de cascade | 30 couches concaténées ; l'ordre des imports (`qualitaet.js:21`) n'est pas l'ordre de concaténation (l.178) ; `maPlanFein.js:13` se dit « dernière de la cascade » avec 8 couches après elle ; `kopfPremium.js` et `wochenplanPremium.js` importés et débranchés (`breiteFein.js:43-45`) | `src/styles/qualitaet.js` |
| Spécificité | les couches récentes se donnent `.shell` (201 fois dans `zentraleV2.js`, 82 dans `hautDeGamme.js`) pour égaler `[data-theme=dark] .x` (0,2,0) et gagner par position | `hautDeGamme.js:14-20` |
| Graisses | 10 valeurs (700 ×285, 800 ×259, 900 ×135 = plafond 135 à marge zéro, 650 ×35, 600 ×117) pour trois nommées | `wortlaut-444:33` |
| Bancs qui tiennent la forme | 10 fichiers exigent 21 440 lignes ; 7 citent `styles.js:NNN` ; 16 lisent la source ; 48 importent `css` ; `design.kein-backtick-in-styles` interdit l'accent grave dans un commentaire ; `r355-css-waisen-kommentare` interdit un commentaire sans ouvreur | `src/__tests__/` |

Ce que cela coûte à l'écran, mot pour mot : « tout doit vraiment être en dark mode, raffiné et premium » (03.11) ne peut pas être tenu tant que 1 703 règles claires portent une couleur que le thème n'atteint pas ; « cohérence absolue » (08.10, charte 453) ne peut pas être tenue tant que `.btn-ghost` est écrit dix-sept fois ; « corrige tous les problèmes de css version desktop et mobile » (04.11) a produit une 30e couche parce qu'aucune règle ne peut être corrigée à sa source sans rougir un banc.

### 11.2 La cible : six couches nommées (sechs Ebenen)

Une seule déclaration, dans `src/styles/grund/ebenen.css`, chargée en premier :

```
@layer tokens, grund, legacy, bausteine, zentralen, korrektur;
```

| Couche | Contenu | Qui écrit |
| --- | --- | --- |
| `tokens` | les propriétés personnalisées, clair / sombre / impression ; le seul endroit à hexadécimaux (§11.3) | L0, puis un seul lot à la fois (DESIGN-PREMIUM §10.1) |
| `grund` | `reset.css` (boîte, `color-scheme`, `:focus-visible` par `--fokus`, barres de défilement), `schrift.css` (Inter, les six rôles `--t-*`, chiffres tabulaires), `bewegung.css` (les trois tempos, `prefers-reduced-motion`), `ebenen.css` | L0 |
| `legacy` | la chaîne `css` d'aujourd'hui, entière, enveloppée telle quelle (§11.4) | personne après L0 (gel, §11.9) |
| `bausteine` | `src/bausteine/<Name>/<Name>.css`, une feuille par Baustein, chargée avec le Baustein | L1, L2, L3, puis le lot qui crée un Baustein neuf |
| `zentralen` | `src/zentralen-css/<ressort>.css`, ce qu'un écran a de propre une fois composé en Bausteine (une grille particulière, une colonne collante) ; `src/schale/*.css` pour la coque | L4 (coque), L15-L28 (un Ressort par lot) |
| `korrektur` | vide par construction ; une règle n'y entre qu'avec un numéro de défaut, une date et la ligne legacy qu'elle rattrape, et en sort quand cette ligne est vidée | hotfix seulement, un train au plus |

**Pourquoi une règle `bausteine` bat toute règle `legacy` sans guerre de spécificité.** Dans une cascade en couches, l'ordre des couches se compare AVANT la spécificité : `.bs-knopf{height:40px}` dans `bausteine` gagne sur `.shell .sec .btn-prim.gross{height:48px}` (0,4,0) dans `legacy`, parce que `bausteine` est déclarée après `legacy`. Les 201 préfixes `.shell` de `zentraleV2.js` et la doctrine « spécificité saine » de `hautDeGamme.js:14-20` n'ont plus de raison d'être dans la feuille neuve : une règle de Baustein s'écrit avec UNE classe. Deux conséquences qu'il faut dire pour qu'une fenêtre ne les découvre pas en rouge :

1. **Les styles hors couche gagnent sur toutes les couches.** Les 1 484 `style={{…}}` du JSX (447 dans `App.jsx`), les `--fs-*` et `--side-w*` posés en ligne sur la racine par `fsVariablen` (`ui-schrift.js:95-130`), la feuille d'AuthGate et le `<style>` de `index.html` sont hors couche : ils continuent de gagner, exactement comme aujourd'hui. Rien ne change pour eux ; mais une règle écrite dans un fichier `.css` qui ne serait PAS dans une `@layer` battrait tout, y compris `korrektur` : le banc d26 (§10) exige que chaque fichier de `src/styles/grund`, `src/bausteine`, `src/zentralen-css`, `src/schale` commence par `@layer <nom>{` et finisse par `}`.
2. **Les `!important` inversent l'ordre.** Une déclaration `!important` d'une couche ANTÉRIEURE gagne sur une `!important` d'une couche postérieure, et toute `!important` gagne sur toute déclaration normale. Les 99 `!important` de la couche `legacy` l'emportent donc sur n'importe quelle règle normale de `bausteine` dès que leurs sélecteurs touchent le même élément. Audit préalable, dans L0, avant la première enveloppe : la liste des 99, chacun avec son sélecteur, sa propriété et ce qu'il bat (le résolveur §11.8 le dit). Trois familles, à mesurer dans L0 :
   - **élément nu** : `[data-theme=dark] th{background:#161C26!important;color:#8D99A8!important;border-color:#28323F!important}` et `[data-theme=dark] td{border-color:#242E3B!important}` (`styles.js:1672-1673`). Une `Tafel` rend des `th` et des `td` : en sombre, ses en-têtes porteraient le hex de 2025 et non `var(--flaeche-tief)`. Ces quatre sont neutralisés dans la couche legacy (§11.7 : la valeur gagnante sans la marque, prouvée au résolveur ; `thead th` cite déjà `--flaeche-tief` à l.9710) : plafond 99 → 95, `docs/DESIGN-PREMIUM.md` §8.2 et `p2:942` dans le même commit. Le filtre `[data-theme=dark] .wchip{filter…}` (l.1698) part de la même façon : une `Marke` ne doit pas être assombrie par un filtre d'une autre génération.
   - **impression** : `.no-print,.side,.mainbar,.toasts{display:none!important}`, `.print-only{display:inline!important}`, `.table-scroll{max-height:none!important;overflow:visible!important}`, `.table-scroll thead th{position:static!important}` (l.896-900). Ils restent : ils servent le papier, et la coque neuve pose les mêmes règles pour ses propres classes dans `src/schale/druck.css`.
   - **classes legacy** (`.side*` ×22 selon §1.2, `.kf-chip` K-1946, les autres) : sans effet sur les Bausteine à condition qu'AUCUNE classe de Baustein ne soit une classe legacy. C'est la raison du préfixe.

**Le préfixe des Bausteine : `bs-`.** Toute classe écrite par `src/bausteine/**` commence par `bs-` (`bs-knopf`, `bs-knopf--prim`, `bs-tafel`, `bs-zeile`), celles de la coque par `schale-` (ancres déjà de ce nom, §3.5), celles d'un Ressort par `z-<ressort>-` (`z-lohn-matrix`). Mesuré : 0 occurrence de `.bs-` dans `styles.js`, `src/styles/*.js` et `App.jsx` aujourd'hui ; le banc d26 garde ce zéro côté legacy et exige le préfixe côté neuf. Un Baustein qui enveloppe un existant (strangler fig, §10) rend ses propres classes ET conserve les anciennes sur le même nœud quand un banc ou une ancre les lit (`mcard` dans la Schichtkarte, `wm-card` dans le Kasten : §5.5, §7.3) : les anciennes règles continuent de s'appliquer dans `legacy` et la règle `bs-*` les recouvre par la couche, sans `!important`.

Coût : moyen (l'enveloppe est une ligne, l'audit des 99 et des quatre neutralisations est le travail). Lot : L0.

### 11.3 tokens.css : le seul fichier à hexadécimaux (die Marken)

`src/styles/grund/tokens.css`, dans `@layer tokens{…}`. Trois blocs, dans cet ordre : `:root{}` clair, `[data-theme=dark]{}` sombre, `@media print{:root,[data-theme=dark]{}}` papier ; puis `@media (prefers-color-scheme:dark){:root:not([data-theme=light]){…}}` qui répète mot pour mot le bloc sombre pour « Standard = système ». Les deux blocs sombres sont identiques par un banc (`d26.dunkel-zwilling`), pas par un renvoi : CSS nesting n'est pas pris pour cible (tablettes de chantier, §7).

**Ce qu'il contient, sans rien retirer (§10.3, DESIGN-PREMIUM §10.3 : « aucune variable n'est renommée ni retirée »).**

1. **Les 24 jetons de rôle P0** (`styles.js:9357-9497`), aux mêmes valeurs clair et sombre : `--grund`, `--flaeche`, `--flaeche-hoch`, `--flaeche-tief`, `--tinte`, `--linie`, `--linie-weich`, `--linie-stark`, `--schleier`, `--akzent`, `--akzent-weich`, `--akzent-tinte`, `--akzent-tx`, `--auf-akzent`, `--tc-aufhellung`, `--fokus`, `--st-{ok,warn,gefahr,info,neutral}` et `-fl`, `--st-voll-tx`, `--nacht-{creme,elfenbein,gold,dunst}`, plus `--tx-body`, `--tx-muted`, `--tx-gold`, `--card`, `--green`. Les 30 contrastes prouvés de `p0.design-premium` sont remesurés sur ce fichier (sonde a9, §10) ; les valeurs sont celles-là, pas d'autres : `#FAF8F4`, `#FFFFFF`, `#1A2738`, `#EAE5DB`, `#B0893C`, `#6F5926`, `#141922`, `#1B222D`, `#232C39`, `#E4EAF2`, `#28323F`, `#D4BC85`…
2. **Les jetons de matière des trois systèmes, ramenés à un par alias.** La règle : le jeton P0 (`--r-s/m/l`, `--r-knopf`, `--r-voll`, `--sh-1/2/3`, `--tr`, `--tr-fix`, `--tr-ein`, `--ring`) est la vérité ; les autres noms restent déclarés et deviennent des `var()` vers lui, sur la valeur la plus proche de celle qui GAGNE aujourd'hui dans la cascade (pas la première écrite).

| Alias (reste déclaré) | Valeur gagnante aujourd'hui | Cible | Écart | Citations |
| --- | --- | --- | --- | --- |
| `--r` | 16 px (l.1208 bat l.81) | `var(--r-m)` 14 px | −2 px | 13 |
| `--r2` | 20 px (l.1208) | `var(--r-l)` 20 px | 0 | 21 |
| `--sh` | `0 1px 2px rgba(26,39,56,.04),0 6px 20px rgba(26,39,56,.06)` (l.2168) | `var(--sh-2)` | flou 20→24 px, 6→7 % | 51 |
| `--sh2` | `0 3px 10px …,0 22px 50px rgba(26,39,56,.13)` (l.2169) | `var(--sh-3)` | 50→56 px, 13→14 % | 11 |
| `--hg-r-karte` 20 | 20 px | `var(--r-l)` | 0 | hautDeGamme |
| `--hg-r-kachel` 16 | 16 px | `var(--r-m)` | −2 px | 2 |
| `--hg-r-feld` 12, `--hg-r-knopf` 12 | 12 px | `var(--r-knopf)` 13 px | +1 px | hautDeGamme |
| `--hg-r-pille` | 999 px | `var(--r-voll)` | 0 | hautDeGamme |
| `--hg-sh-1/2/3` | `color-mix` sur `--tinte` | `var(--sh-1/2/3)` | ombre encre fixe au lieu de `color-mix` ; en sombre `--sh-*` valent `none` (§8 : pas d'ombre en sombre) | hautDeGamme |
| `--hg-ring` | `0 0 0 3px color-mix(--akzent 30 %)` | `var(--ring)` | 30 % → 22 % | hautDeGamme |
| `--hg-tr` | `170ms cubic-bezier(.2,.7,.3,1)` | `var(--tr)` | 0 | hautDeGamme |
| `--tr-slow` 220 ms | 220 ms | `var(--tr-ein)` 200 ms | −20 ms | l.5601 |
| `--gold`, `--navy` | dégradés de marque | restent tels quels (plafond 178, le dégradé de `btn-prim` est « la marque », DESIGN-PREMIUM §8.4) | 0 | — |
| `--h-lange-liste` | `min(60vh,560px)` | `var(--tafel-h)` (neuf, même valeur) | 0 | EXT-22 |
| `--mobbar-h` | 56 px | `var(--daumen-h)` (neuf, même valeur) | 0 | P3 |

Les lignes à écart nul se posent dans L0 sans autre preuve que le résolveur. Les lignes à écart (−2 px de rayon sur 15 citations, 4 px de flou sur 62) se posent AUSSI dans L0, parce que c'est l'ordre d'ENTSCHEIDUNGEN (« ramener les trois systèmes à un ») et parce que chaque Baustein qui remplace ces cartes les dessinera de toute façon en `--r-m`/`--sh-2` ; elles sont montrées au propriétaire sur la planche Musterbuch « Karte » (§6) avant/après. Les 125 `border-radius:999px` et les 113 `transition:.15s` de la couche legacy ne sont PAS réécrits par L0 : ils tombent avec les règles qu'ils habitent (§11.9).

3. **Les 15 jetons cités jamais déclarés** reçoivent une déclaration d'alias pour que la propriété qui les cite cesse de tomber sur `initial` : `--line:var(--linie)`, `--line-soft:var(--linie-weich)`, `--text:var(--tinte)`, `--muted:var(--tx-muted)`, `--slate:var(--st-neutral)`, `--c-gold:var(--akzent)`, `--c-line:var(--linie)`, `--tc:var(--tinte)`. Chaque alias CHANGE un rendu (une déclaration invalide devient valide) : chacun est mesuré au résolveur avant/après et posé seulement si la valeur gagnante est celle qu'un œil attend (une bordure qui apparaît là où le code la voulait) ; les sept autres (`--ruf-oben`, `--sig-h`, `--blr-breite`, `--t-basis`, `--wm-kopf-oben`, `--x`, `--sig-quer-min-b`) sont des fautes de frappe locales : la règle est corrigée à la source dans son lot de Ressort, pas par un alias global.

4. **Les jetons neufs.** Aucune couleur neuve : toutes les valeurs sont dans `C` ou dans le bloc sombre P0.

| Famille | Jetons | Valeurs | Sert |
| --- | --- | --- | --- |
| Graisses | `--fw-grund` 400 ; `--fw-text` 600, `--fw-stark` 800, `--fw-zahl` 900 (existants) | 400 corps ; 600 texte fort, titres, boutons ; 800 chiffres héros et titres de Kopfzeile ; 900 réservé au chiffre de la Lage (plafond 135, marge zéro : aucun 900 neuf) | §8 ; interdits dans les couches neuves : 500, 650, 700, 750, 850 |
| Durées et courbe | `--dauer-fix` 120 ms, `--dauer` 170 ms, `--dauer-ein` 200 ms, `--kurve` `cubic-bezier(.2,.7,.3,1)` ; `--tr-fix`, `--tr`, `--tr-ein` deviennent `var(--dauer-x) var(--kurve)` | les trois tempos du §8 ; `prefers-reduced-motion` : `--dauer-ein` et `--dauer` → 120 ms, `bewegung.css` retire les `transform` | §8 Mouvement |
| Plans | `--z-inhalt` 1, `--z-klebend` 10, `--z-leiste` 30, `--z-kopf` 40, `--z-schublade` 50, `--z-schleier` 8500, `--z-dialog` 9000, `--z-meldung` 9600, `--z-boot` 10100 | choisis DANS les bandes mesurées (voile `.side-ov` 8500, `.modal-bg.frage-bg` 1100, toasts 100, modales 9500-10100) pour qu'un Dialog neuf passe au-dessus d'un écran legacy et sous le boot ; les valeurs legacy ne bougent pas | n°301, n°438, banc `ln-navigation-bleibt-fest` |
| Icônes | `--ic-16`, `--ic-20`, `--ic-24`, `--ic-32`, `--ic-56` ; `--strich` = l'épaisseur de trait de `LinienIcon` (à mesurer dans le composant avant de l'écrire) | Ressort-Leiste 16, Daumenleiste 22 → `--ic-20` + 2 px à mesurer, Abschnitt tuile 24, Ressortseite 56 | §3, §6, §7 |
| Bühne | `--buehne` `#0C1826`, `--buehne-hoch` `#13233A`, `--buehne-linie` `#3A4656`, `--buehne-tx` `#FFFFFF` (= `--coque-tinte`), `--buehne-tx-weich` `#9AA0A8` (= `--coque-tinte-2`), `--buehne-gold` `#D4BC85` (= `--coque-titel`), `--buehne-aktiv-tx` `#0C1826` | la scène bleu nuit (barre, Ressort-Leiste, ModulKopf soudé, Kopf MA) ; identiques dans les deux thèmes comme `--coque-*` (banc `p3.coque` : ne basculent pas) ; en sombre seule `--buehne-linie` se voit (le liseré qui sort la scène du fond, §8) | §3.3, §8 Sombre dessiné |
| Focus | `--ring` (existant, box-shadow) ; `--fokus-rand` `2px solid var(--fokus)`, `--fokus-abstand` 2 px | l'anneau unique des Bausteine interactifs (`outline`), or de nuit sur la Bühne | §8, bancs focus |
| Mesures de coque | `--kopf-h` 56 px, `--leiste-h` 56 px (48 px ≤ 820), `--modulkopf-h` 72 px, `--kopf-stack` `calc(var(--kopf-h) + var(--leiste-h) [+ var(--modulkopf-h)])` posée par la Schale sur `.schale[data-stack]`, `--daumen-h` 56 px, `--werkbank-w` 320 px (300 sous 1600), `--seitenblatt-w` 480 px, `--tafel-h` `min(60vh,560px)`, `--inhalt-max` 1600 px, `--lese` 76 ch (existant) | la règle 457 (`height:calc(100dvh − var(--kopf-stack))`), la Werkbank §5.2, le Seitenblatt §6 ; `--inhalt-max` = le seuil le plus large : en dessous le contenu prend la largeur (04.11 : « tous les écrans doivent bien s'élargir et bien prendre la largeur »), au-delà il se centre (à mesurer contre les 6 règles legacy à 1900/2400 px) | §3, §5, §6 |
| Kasten et MA | `--bordeaux` `#7F1D1D` (= `C.bordeaux`), `--bordeaux-fl` `#FCEEEE`, `--held-rot` (la carte « Nächste Schicht » : valeur lue dans `ma-start.js`, à relever) | §5.5 trois états, §5.11 et §7 : `--held-rot` distinct de `--st-gefahr` | 01.11 « Heldenkarte wieder rot » |

**Le sombre vit ici et nulle part ailleurs.** Aucun sélecteur `[data-theme=dark]` dans `src/bausteine/**`, `src/zentralen-css/**`, `src/schale/**` (banc d26, règle stylelint §11.6) : un Baustein qui parle en jetons est sombre par construction. « Standard = système » demande que la racine ne porte PAS `data-theme` quand l'utilisateur n'a rien choisi : aujourd'hui `App.jsx:931` écrit toujours `light` ou `dark` (`u.theme==="dunkel"?"dark":"light"`). La ligne reste telle quelle jusqu'au lot Mein Konto (L28), qui la remplace une pour une par la lecture d'une troisième valeur ; d'ici là le bloc `prefers-color-scheme` ne s'applique qu'avant la connexion (écran de démarrage, AuthGate), ce qui est à mesurer sur la planche P01 avant L0 pour que l'écran de connexion ne change pas sans qu'on l'ait vu.

**Le papier.** Le bloc `@media print` remet les 24 jetons et `--tx-body`/`--tx-muted` en clair (comme `styles.js:9501-9517`) et pose `--sh-1/2/3:none`, `--buehne:#FFFFFF`, `--buehne-tx:var(--tinte)` : les scènes navy s'impriment en blanc avec leur texte encre (§8 Impression). La garde charte 4B lit « le dernier retour d'impression » : celui de `tokens` vient AVANT celui de `legacy` (l.9501) et porte les mêmes valeurs, donc le dernier lu est identique.

**Le gabarit garde ses déclarations.** Les neuf `:root` de `styles.js` restent dans le texte (zeilenneutral) et donc dans `legacy.css` ; comme `legacy` vient après `tokens`, une valeur déclarée des deux côtés gagne côté legacy. Pour que `tokens.css` soit la vérité, le générateur (§11.4) retire de `legacy.css` les déclarations de propriétés personnalisées posées à la racine (`:root`, `[data-theme=dark]`, `@media print` racine) dont le nom ET la valeur sont déjà dans `tokens.css` ; une déclaration racine absente de `tokens.css` fait échouer le build avec son nom : c'est ainsi que les 165 déclarées y entrent toutes dans L0, et qu'aucune n'y entre ensuite sans être écrite dans le fichier qui a le droit d'écrire une couleur.

Coût : petit pour écrire, moyen pour mesurer (30 contrastes, 15 alias, 4 écarts). Lot : L0.

### 11.4 legacy.css généré au build (die erzeugte Altschicht)

Deux temps, pour que la cascade soit nommée dès le premier train sans que le pipeline change le même jour (réserve de l'ingénieur de la maison : `styles.js` est déjà le chunk `stil` à hash propre, `scripts/lib/chunk-plan.mjs:25,83`, mis en cache par le service worker ; le gain d'octets transférés est nul, le gain réel est l'évaluation JS au boot et l'ordre de chargement).

**Temps 1 (L0, premier commit).** `useAppStil.js` pose `"@layer legacy{" + APP_CSS + "}"` au lieu de `APP_CSS` (l.14 et l.22 : une ligne chacune). Rien d'autre ne bouge ; `appStilSchreibungen()` et le banc PERF 03.11 restent verts (le texte posé une fois ne change pas de nature). Mesuré avant d'écrire : 0 `@import`, 0 `@charset` dans `styles.js` (une `@import` ne peut pas vivre dans un bloc `@layer`).

**Temps 2 (L0, second commit).** `scripts/stil/legacy-css.mjs` :

1. `import("../../src/styles.js")` → la chaîne `css` (1 783 174 car.) ; le texte de `styles.js` n'est ni lu ni réécrit : les 10 bancs à 21 440 lignes, les 7 citations `styles.js:NNN`, les 16 lecteurs de source, les 48 importeurs de `css`, `styles-zitate-verankert` et `r355-css-waisen-kommentare` lisent le même texte qu'avant et restent verts.
2. Retire les commentaires sur la CHAÎNE (postcss : `root.walkComments(c => c.remove())`, puis l'espace blanc selon `cssLeerraumTeil`), pas sur la source : `css-kommentare.mjs` travaille sur l'AST JavaScript des template strings ; ici on travaille sur du CSS. Même résultat attendu : 1 158 999 octets, mesuré par un banc qui compare les deux sorties à l'octet près une fois (`d26.legacy-identisch`).
3. Retire les déclarations racine déjà dans `tokens.css` (§11.3) et échoue si une manque.
4. Enveloppe dans `@layer legacy{…}` et écrit `public/stil/legacy.css` + `public/stil/legacy.json` (`{hash, bytes, gzip}`), hash = sha256 du contenu.
5. Tourne au `buildStart` d'un plugin Vite (`scripts/stil/legacy-css.mjs` exporte `legacyCssPlugin()`, posé dans `vite.config.js` à côté de `cssKommentarePlugin()`) et, en `dev`, à chaque changement de `src/styles.js` ou `src/styles/*.js` (watch), avec rechargement du `<link>`.

`useAppStil.js` ne garde qu'un `<link rel="stylesheet" href="/stil/legacy.css?v=<hash>">` posé dans `<head>` pendant le rendu, idempotent comme aujourd'hui ; `index.html` reçoit `<link rel="preload" as="style" href="/stil/legacy.css?v=…">` écrit par le même plugin (`transformIndexHtml`) pour que la feuille soit en route avant le premier rendu de l'App (pas de passage par l'écran nu : « la main qui travaille retient le rechargement », 16.10, vaut aussi pour l'œil). Le service worker ajoute `/stil/legacy.css` à son noyau précaché (`public/sw.js`, une ligne : il n'est pas sous `/assets/`, donc pas couvert par la règle « hachés = cache d'abord ») et `public/_headers` donne à `/stil/*` le `Cache-Control` long que `?v=` rend sûr (`style-src 'self'` couvre déjà un `<link>`). Poids servi : 1 158 999 octets, ≈ 192 Ko gzip, inchangé ; ce qui disparaît : le chunk `stil` (1,49 Mo de JavaScript évalué au boot, −1,4 Mo de JS dans le bundle, ENTSCHEIDUNGEN §6) et le plugin `cssKommentarePlugin` pour `styles.js` (il reste pour les couches `src/styles/*.js` tant qu'elles existent, puisque leur texte entre dans `css`). Mesure de porte : `scripts/r355/ma-boot-bank.mjs` avant/après, chiffre publié dans `docs/PERF-BOOT-MESSUNG.json` ; aucun chiffre promis ici (à mesurer).

**Bancs à réviser, nommés** (§10) : `k4-chunk-plan.test.js` et `r35-chunk-gruppen.test.js` (le groupe `stil` n'existe plus : ils attendent son empreinte), `r355-css-kommentare-build.test.js` (le plugin ne voit plus `styles.js` au build : le banc teste la fonction, il reste vert ; son assertion sur l'identifiant de fichier est à relire), le banc PERF 03.11 de `useAppStil` (un `<link>` au lieu d'un `<style>` : même idempotence, même compte d'écritures). `AuthGate.jsx:1045` garde sa feuille : elle sert avant la connexion, hors couche, et ne touche aucune classe `bs-`.

Coût : moyen. Lot : L0.

### 11.5 L'arborescence cible (der Baum)

```
src/styles/grund/
  ebenen.css        @layer tokens, grund, legacy, bausteine, zentralen, korrektur;
  tokens.css        @layer tokens{ :root / [data-theme=dark] / print / prefers-color-scheme }
  reset.css         @layer grund{ boîte, color-scheme, :focus-visible, scrollbar, ::selection }
  schrift.css       @layer grund{ Inter, --t-*, font-variant-numeric, .bs-tabellarisch }
  bewegung.css      @layer grund{ les trois tempos, @keyframes communs, reduced-motion }
src/bausteine/<Name>/
  <Name>.jsx        le composant (rend sans effet au montage : 429 bancs renderToStaticMarkup)
  <Name>.css        @layer bausteine{ .bs-<name>… } importé par <Name>.jsx
  muster.jsx        variantes × états × thèmes × 1440/390 pour le Musterbuch (data-anker="muster-<name>-…")
  <Name>.test.jsx   rendu, ancres, 44 px, :focus-visible, deux thèmes (résolveur §11.8)
src/zentralen-css/<ressort>.css   @layer zentralen{ [data-ressort="<id>"] … } importé par le module d'entrée du Ressort
src/schale/*.css                  @layer zentralen{ .schale-… } importé par src/schale/Schale.jsx
src/styles.js, src/styles/*.js    gelés (§11.9) ; évalués par scripts/stil/legacy-css.mjs
public/stil/legacy.css            généré, jamais commité (.gitignore)
```

Règles de chargement :

- `src/styles/grund/*.css` sont importés par `src/main.jsx` dans l'ordre `ebenen`, `tokens`, `reset`, `schrift`, `bewegung` : ils entrent dans le chunk `start` (quelques Ko) et sont présents avant la connexion ; `ebenen.css` DOIT être la première feuille de la page, sinon la première `@layer` rencontrée fixe un ordre partiel.
- Une feuille de Baustein est importée par son `.jsx` ; Vite (`cssCodeSplit`, actif par défaut) l'émet avec le chunk qui contient le Baustein. Pour que les Bausteine ne gonflent pas le boot du Mitarbeiter (14,4 s à froid, §9), `scripts/lib/chunk-plan.mjs` reçoit un groupe `bausteine` (priorité entre `vendor-start` et `geteilt`) : un seul fichier CSS pour les Bausteine, chargé une fois, en cache (L0, `vite.config.js` + `chunk-plan.mjs` ; bancs `k4-chunk-plan`, `r35-chunk-gruppen` révisés dans le même commit).
- `src/zentralen-css/<ressort>.css` est importé par le module d'entrée du Ressort (`src/modules/<ressort>/index.jsx` ou le fichier que `manualChunks` par Ressort désigne, §9) : la feuille arrive avec le chunk du Ressort, le bureau de la Disposition ne charge pas le CSS du Lohn. Deux feuilles de Ressort vivent dans la même couche `zentralen` : à spécificité égale, la dernière chargée gagne, et l'ordre de chargement dépend de la navigation. D'où la règle : chaque feuille de Ressort s'écrit sous `[data-ressort="<id>"]` (attribut posé par la Schale sur `.content`, lu aussi par le banc Falz) et ne nomme jamais une classe `bs-*` sans ce préfixe de portée. Deux Ressorts ne peuvent alors pas se recouvrir.
- Dépôt des dossiers : `src/modules/` porte déjà `fahrgemeinschaft`, `fuhrpark`, `koordination`, `kraftstoff`, `ln`, `lohn`, `material`, `mitteilungen`, `unterkunft`, `projekte`, `statistik`, `stammdaten`, `ma`… ; la table du §11.10 nomme la feuille de chaque lot.

Coût : petit (des dossiers). Lot : L0 crée `grund/`, `zentralen-css/` vide avec un `README` d'une page (les règles du §11.6), `.gitignore` ; chaque lot crée les siens.

### 11.6 Les règles de rédaction (die Schreibregeln)

Elles valent pour `src/styles/grund`, `src/bausteine`, `src/zentralen-css`, `src/schale`. Elles sont tenues par stylelint (absent du dépôt aujourd'hui : `package.json` ne le cite pas ; L0 l'ajoute en dépendance de développement avec `.stylelintrc.json`) et par le banc d26 sur la feuille CONSTRUITE (`dist/`), qui lit ce que le navigateur reçoit et non ce que l'auteur a écrit.

| Règle | Comment elle est tenue | Pourquoi |
| --- | --- | --- |
| Zéro hexadécimal, zéro `rgb()`/`hsl()` hors `tokens.css` | stylelint `color-no-hex` + `function-disallowed-list: [rgb, rgba, hsl, hsla]` ; `overrides` : `tokens.css` exempt ; d26 compte les hex de `dist/**/*.css` hors `tokens` : 0 | « un jeton corrigé ne corrige que ce qui le cite » (DESIGN-PREMIUM §0) ; le sombre par construction (03.11) |
| Rayons, ombres, graisses, durées, z-index, tailles de police par `var()` | `declaration-property-value-disallowed-list`: `border-radius: /^[0-9]/`, `box-shadow: /(px|rgba)/`, `font-weight: /^[0-9]/`, `transition|animation-duration: /(ms|s)$/`, `z-index: /^[0-9]/`, `font-size: /px|rem|em/` ; d26 : compteurs à cliquet | 78 rayons, 309 ombres, 10 graisses aujourd'hui ; charte 453 « cohérence absolue » |
| Pas de `!important` | `declaration-no-important` ; d26 : 0 hors `legacy` | les 99 inversent l'ordre des couches |
| Pas de `[data-theme=dark]` hors `tokens.css` | `selector-disallowed-list: ["/\\[data-theme/"]` avec exemption de `tokens.css` | §11.3 |
| Spécificité ≤ (0,2,0) dans `bausteine`, ≤ (0,3,0) dans `zentralen` | `selector-max-specificity: "0,2,0"` / `"0,3,0"` par `overrides` ; `selector-max-id: 0` | une couche gagne par sa place, pas par son poids |
| `@container` dans les Bausteine, `@media` réservé à la coque | `at-rule-disallowed-list: [media]` dans `src/bausteine/**` sauf dans un bloc `@supports not (container-type:inline-size)` (le repli pour Safari < 16, tablettes de chantier : réserve des utilisateurs) ; `@media` autorisé dans `src/schale/**` et `grund/` ; les seuils de coque sont les six nommés ci-dessous (regex `max-width:(430|620|820|1020|1280|1600)px`) | « mobile responsive … téléphone ET ordinateur » (29.09, 228) ; une Kennzahl s'adapte à sa colonne, pas à la fenêtre (Seitenflügel §6) |
| Pas de `transform`, `filter`, `backdrop-filter` sur la coque ni sur une grille | `declaration-property-disallowed-list` dans `src/schale/**` et sur `.bs-tafel`, `.wm-*` ; les mouvements autorisés : `opacity`, `box-shadow`, `color`, `background-color`, et `scale(.985)` sur `.bs-knopf` seulement | n°301, n°438 (un ancêtre transformé recadre un `fixed`) ; 374 (l'alignement de la grille) |
| `z-index` par jeton `--z-*` | voir ci-dessus ; d26 liste tout `z-index` littéral hors `legacy` | 43 valeurs distinctes aujourd'hui |
| Chaque fichier = une seule `@layer` | d26 : première ligne non vide `@layer <nom>{`, dernière `}` | §11.2 (hors couche = gagne sur tout) |
| Commentaires sans accent grave, sans commentaire ouvert | la règle de `design.kein-backtick-in-styles` et de `r355-css-waisen` ne lit que les `.js` ; les `.css` gardent la même habitude (un bloc peut être recopié dans une couche `.js` pendant la transition sans refermer le literal) ; stylelint `comment-no-empty` | leçon r355 : deux règles « galten nie » |
| Classes préfixées | `selector-class-pattern: "^(bs|schale|z)-"` par dossier | §11.2 (les `!important` legacy) |
| Ancre et focus | chaque Baustein interactif a `:focus-visible{outline:var(--fokus-rand);outline-offset:var(--fokus-abstand)}` et un `data-anker` ; d26 le vérifie par Baustein | bancs LAUF 4, §10 |

**Les six seuils de la coque (die sechs Schwellen).** `BP = {430, 620, 820, 1020, 1280, 1600}`, écrits en `max-width` (le téléphone garde le dernier mot, DESIGN-PREMIUM §10.4), nommés en commentaire dans `ebenen.css` (une propriété personnalisée ne peut pas servir dans une `@media`) :

| Seuil | Ce qui bascule | Seuils legacy fusionnés (parité voisine) |
| --- | --- | --- |
| ≤ 430 | téléphone étroit : Formular 1 colonne déjà sous 620, Daumenleiste texte 10,5 px, Kasten compact | 340, 360, 370, 379, 390, 420, 430, 431 (73 + 15 + 8 + 2 + 4 règles) |
| ≤ 620 | Tafel → cartes, Formular → 1 colonne, Kopfleiste titre une ligne, Werkzeugleiste défilante | 480, 520, 540, 560, 561, 600, 616, 620, 621, 640, 641 (118 + 40 + 39 + 24 + 9 + 6 + 5 + 4 + 1) |
| ≤ 820 | Daumenleiste visible, Ressort-Leiste 48 px, Falten après la grille, Seitenflügel après la liste | 700, 720, 721, 759, 760, 768, 820 (34 + 19 + …) |
| < 1020 | tiroir au lieu de la barre, ☰, loupe dans la Kopfleiste | 899, 900, 980, 1000, 1020, 1021, 1024, 1100 (13 + 13 + 5 + 4 + 6) |
| ≥ 1280 | Seitenflügel 8 + 4, Werkbank ancrée en volet | 1180, 1280 |
| ≥ 1600 | Werkbank 320 px sans rail forcé, `--inhalt-max` | 1400, 1500, 1900, 2400 |

La fusion ne réécrit AUCUNE `@media` legacy (zeilenneutral) : elle dit à quel seuil neuf une règle legacy migre quand son lot la réécrit dans un Baustein ou une feuille de Ressort. Chaque fusion est vérifiée au résolveur aux 93 largeurs (méthode l.2947) et, pour les bandes où la bascule change (620-640 : ≈ 44 règles ; 390-430 : 15 ; 1020-1024 : 9), sur la planche Musterbuch à 630, 410 et 1022 px. La marche de police téléphone `TELEFON_MEDIA` 640 (`ui-schrift.js:371`) et le plancher `messung-k1843` (≥ 390) ne sont pas touchés par L0 ; l'alignement de 640 sur 620 est proposé au lot Mein Konto (Schrift) après mesure, pas décidé ici. Les `@media` de préférence (`prefers-reduced-motion` ×30, `print` ×17, `hover`, `pointer:coarse`) restent libres dans toutes les couches.

Coût : petit (configuration) ; le coût réel est la discipline, tenue par la machine. Lot : L0 (stylelint, d26 dans L5a).

### 11.7 Faire citer les jetons à la place de `C.x` dans la couche legacy (die Altschicht spricht in Marken)

La couche legacy n'est pas abandonnée : tant qu'un écran n'est pas migré, c'est elle qui le peint, en clair et en sombre. La méthode pour qu'elle serve le sombre (03.11) sans attendre son lot, et pour que les plafonds hex descendent, est celle que DESIGN-PREMIUM §10.6 nomme et que la phase D du LAUF 4 a payée dix fois : **reprendre une règle, c'est la faire citer un jeton.**

1. **Règle par règle, zeilenneutral.** La ligne de `styles.js` garde son numéro ; `${C.paper}` devient `var(--grund)` dans la même déclaration ; une reprise `[data-theme=dark] .x{background:#1B222D}` devenue redondante est vidée sur sa ligne (la ligne reste, son contenu devient un commentaire daté « 05.11 : repris par var(--flaeche) l.NNN » sans accent grave). Les 10 bancs à 21 440 lignes, les ancres `== ANKER-x ==` et les marqueurs `---- fin WORTLAUT n ----` ne bougent pas.
2. **Valeur claire identique par construction.** Le bloc P0 déclare `--grund:${C.paper}`, `--flaeche:${C.card}`, `--tinte:${C.ink}`, `--linie:${C.line}`, `--linie-weich:${C.lineSoft}`, `--akzent:${C.prim}`, `--akzent-weich:${C.primPale}`, `--st-ok:${C.green}` … (`styles.js:9400-9440`) : en clair, la règle rend le même pixel. En sombre, elle rend la valeur du jeton, qui est précisément celle que la reprise `[data-theme=dark]` écrivait en dur (le sombre « a été dessiné en dur d'abord, nommé ensuite », §11.1) : la reprise devient redondante mot pour mot.
3. **Table de correspondance** (la seule autorisée ; une correspondance absente = la règle attend son lot) :

| `C.x` | Jeton | Condition |
| --- | --- | --- |
| `paper` | `--grund` | fond de page |
| `card` | `--flaeche` ; `--flaeche-hoch` si la carte porte `--sh-3` | fond de carte |
| `lineSoft` | `--linie-weich` (bordure) ou `--flaeche-tief` (fond) | selon la propriété |
| `line` | `--linie` | |
| `ink`, `ink2` | `--tinte` | texte et icône |
| `body` | `--tx-body` | texte secondaire |
| `slate`, `muted` | `--tx-muted` (texte) ou `--st-neutral` (pastille) | |
| `prim` | `--akzent` (fond, liseré, filet) ; `--akzent-tx` si `color:` sur surface pâle | DESIGN-PREMIUM §4 : « l'or de la marque n'est pas l'or du texte » |
| `primPale` | `--akzent-weich` | |
| `primSoft` | `--akzent` en sombre uniquement ; sur navy : `--buehne-gold` | |
| `shell`, `shell2`, `shell3` | `--buehne`, `--buehne-hoch`, `--buehne-hoch` | scène ; identiques dans les deux thèmes |
| `green/greenSoft`, `red/redSoft`, `amber/amberSoft`, `blue`, `slate` | `--st-ok/-fl`, `--st-gefahr/-fl`, `--st-warn/-fl`, `--st-info`, `--st-neutral` | pastilles d'état seulement (charte 4B.6) |
| `bordeaux`, `bordeauxPale` | `--bordeaux`, `--bordeaux-fl` | Kasten (374) |
| `nacht*`, `wm*`, `sky*`, `lilac*` | aucun : attendent le lot Wochenplan (L6) ou restent | le lilas du Zwilling disparaît au §5.7 |

4. **Preuve au résolveur** (§11.8) : avant/après sur la pile d'ancêtres de chaque sélecteur touché, à 375 et 1280 px, clair et sombre : la propriété gagnante et sa valeur calculée ne changent pas en clair ; en sombre elles deviennent celles du jeton (le résolveur rend la valeur du jeton par `jeton(nom,"dunkel")`). C'est la méthode des 1 057 propriétés gagnantes du Wortlaut 454.
5. **Les plafonds descendent, deux domiciles dans le même commit** : chaque conversion retire au moins un hex du gabarit (plafond 1 742, `p2:916` et DESIGN-PREMIUM §8.1) et un du construit (3 843, `wortlaut-444:34`) ; une reprise sombre vidée en retire un de plus. La marge zéro du 900 (135) et la marge 4 des hex construits sont les deux digues que L0 fait descendre en premier : les quatre `!important` et le filtre (§11.2) = −7 hex, −5 `!important` (99 → 94 ; ENTSCHEIDUNGEN compte 95 : le chiffre exact est celui que le résolveur confirme).

Qui le fait : chaque lot de Ressort (L15-L28) pour les règles legacy des écrans qu'il ne remplace pas par un Baustein (les règles d'un écran migré deviennent du code mort et sont vidées, §11.9) ; L4 pour `.side*`, `.mainbar*`, `.mobbar` (22 `!important` sur `.side*` : la coque neuve ne les rencontre pas, la coque ancienne derrière le drapeau les garde jusqu'à L30). Coût : grand en tout, petit par règle, risque de régression faible (clair identique par construction). Il n'est jamais fait « en un seul passage aveugle » (DESIGN-PREMIUM §10.6).

### 11.8 La sonde `_kaskade.js` étendue à `@layer` (der Kaskadenprüfer)

`src/__tests__/_kaskade.js` (256 lignes) rend, pour une pile d'ancêtres, une largeur et un thème, la valeur gagnante de chaque propriété : spécificité (`spezifitaet`, l.17), ordre, `!important` (`wichtig`, l.125), `@media` (`medienOk`, l.86), jetons racine (`jeton`, l.142 : ignore toute règle dont le parent est une `atrule`). Il ne connaît pas `@layer` : nourri de la feuille construite (`ebenen` + `tokens` + `legacy` enveloppée + `bausteine`), il donnerait la victoire à la règle legacy la plus spécifique là où le navigateur donne la victoire à la couche la plus récente ; et `jeton()` rendrait `null` pour tout jeton de `tokens.css`, puisque `@layer tokens{:root{…}}` est une règle sous `atrule`. Les bancs de cascade mentiraient dans les deux sens. Extension, dans L0, avec ses propres cas de test (`_kaskade.ebenen.test.js`) :

1. **Lecture de l'ordre** : la déclaration `@layer a, b, c;` (atrule `layer` sans bloc) fixe `ORDRE[a]=0, [b]=1…` ; un `@layer x{}` rencontré sans déclaration préalable prend le rang suivant ; les règles hors couche prennent le rang `Infinity` (elles gagnent) ; un `@layer` imbriqué (`a.b`) n'est pas pris pour cible : le banc échoue s'il en rencontre un.
2. **Rang de chaque règle** : en remontant les parents jusqu'à la racine, le premier `atrule` nommé `layer` donne la couche ; `@media` et `@supports` sont transparents pour la couche (ils restent évalués par `medienOk`).
3. **Comparaison des candidats** (l.125-139) : pour deux déclarations normales, `ORDRE` croissant d'abord, puis `spezifitaet`, puis `ordre` d'apparition ; pour deux `!important`, `ORDRE` DÉCROISSANT (la couche antérieure gagne), puis spécificité, puis ordre ; une `!important` bat toujours une normale. C'est la lettre de CSS Cascade 5.
4. **`jeton()` et `regeln()`** : un parent `atrule` de nom `layer` est traversé comme s'il n'existait pas ; `@media` reste exclu de `jeton()` sauf `print`/`prefers-color-scheme` sur demande (`thema="druck"`, `thema="system-dunkel"`) ; `regeln()` rend en plus `ebene` pour que d26 puisse compter par couche (hex par couche, `!important` par couche).
5. **Une entrée commune** `gesamtStil({dist:true})` : concatène `ebenen.css`, `tokens.css`, `reset`, `schrift`, `bewegung`, `legacy.css` (généré) et les feuilles de `dist/assets/*.css` (ou, hors build, les `.css` de `src/bausteine/**` et `src/zentralen-css/**` dans l'ordre d'import) ; c'est elle que d26, Falz et les tests de Bausteine appellent. Le résolveur d'aujourd'hui (nourri de `css` seul) reste disponible et inchangé pour `p0`, `p2`, `p3` : leurs questions portent sur la couche legacy seule et restent justes.

Ce que la sonde ne modélise toujours pas, et pourquoi ce n'est jamais un faux vert (en-tête du fichier) : les combinateurs de frères, la largeur d'un glyphe, le rendu réel. La preuve d'écran reste `scripts/design-haut/messen.cjs` (Playwright, styles calculés) ; le résolveur dit QUI gagne, Playwright dit CE QUE l'on voit. La garde `charte4b.sweep-29-09` garde son propre moteur (c'est une garde : on ne la refactorise pas) et continue de lire `css` règle par règle. Coût : petit. Lot : L0 (fichier `_kaskade.js` et son test ; d26 dans L5a le consomme).

### 11.9 Le gel et la vidange des 30 couches (Einfrieren und Leeren)

**Gel (L0).** Un banc `d26.altschichten-eingefroren` tient, pour `src/styles.js` et chacun des 30 fichiers `src/styles/*.js`, le nombre de lignes et un hash du texte hors commentaires ; il ne rougit pas sur une conversion §11.7 (le hash est recalculé par le lot qui convertit, dans le même commit, avec la liste des lignes touchées), il rougit sur une RÈGLE NEUVE : une déclaration de plus, un sélecteur de plus, un `@media` de plus. Tout ce qui est neuf va dans `bausteine`, `zentralen` ou, avec son numéro de défaut, dans `korrektur`. Les deux couches débranchées : `wochenplanPremium.js` est rebranchée et finie par L6 (ENTSCHEIDUNGEN §8), `kopfPremium.js` reste débranchée (05.11 : « non retenue par le propriétaire ») et son import (`breiteFein.js:43`) tombe avec la couche à L30.

**Vidange (lot par lot).** Une couche est vidée quand TOUS les écrans qu'elle rattrape sont migrés : ses règles ne trouvent plus de nœud (les classes legacy ont quitté le DOM ou sont recouvertes par la couche `bausteine`), le résolveur le confirme sur les écrans restants (aucune propriété gagnante ne change quand on retire la couche), et le fichier devient `export const X_CSS = ""` sous son en-tête daté ; l'import dans `qualitaet.js:21` et la place dans la concaténation l.178 restent (zeilenneutral) jusqu'à L30. `styles.js` lui-même n'est jamais vidé avant L30 : il porte la coque ancienne derrière le drapeau (§10) et les 69 écrans tant que leur lot n'est pas passé.

| Couche (`src/styles/`) | Lignes | Écran(s) qu'elle rattrape | Vidée par |
| --- | --- | --- | --- |
| `tablet.js` | 58 | cibles 44 px tablette, `table.loehne` | L3 (Tafel) + L23 |
| `signatur-quer.js` | 88 | signature paysage | L16 |
| `unterkunft-bedarf.js` | 82 | Unterkunft › Bedarf | L19 |
| `ma-start.js` | 506 | Heute, Plan MA | L12 |
| `material-ux.js` | 75 | radar, Erfahrung | L17 |
| `qualitaet.js` propre (Q1-Q14) | 155 | zébrage, première colonne collante, 17 hex | L3 (Tafel) ; hex → `tokens.css` en L0 |
| `wochenplan.js` | 287 | Wochenplan téléphone | L6 / L8 |
| `startseite.js`, `startseiteFein.js`, `startseiteReal.js` | 156 + 111 + 244 | la Lage, Heute MA | L10 (Lage), L12 (Heute) |
| `lnZentrale.js`, `lnModul.js` | 30 + 122 | LN-Zentrale, module LN | L16 |
| `modulPremium.js` | 184 | Material, Material-QR, Kraftstoff, Unterkunft, Fahrgemeinschaft, Projekte, Papierkorb | L17, L18, L19, L20, L15 (Projekte) ; vidée au dernier |
| `menueZentralen.js` | 73 | barre par Zentralen, pied | L4 |
| `dunkel.js` | 45 | symptômes sombres de 67 écrans | L30 (quand plus rien ne les cite) |
| `maWoche.js`, `maPremium.js`, `maPlanFein.js` | 79 + 132 + 250 | calendrier MA, onglets MA, Plan MA | L12, L13 |
| `hautDeGamme.js` | 176 | `.sec/.kpi/.tbl/.btn-*/.wchip/.inp/.seg/.okrow/.toast/.nav-faden` sous `.shell` | L30 (globale : tombe quand le dernier `.sec` est un `Abschnitt`) |
| `mitteilungen.js`, `mitteilungenChat.js`, `baustellenChat.js` | 113 + 112 + 45 | Mitteilungen, chats | L25 |
| `dispoTeam.js` | 208 | présence, Dispo-Team | L4 (présence Kopfleiste) + L15 |
| `zentraleV2.js` | 192 | scène des Zentralen, `.mod-kopf`, `.ln-kopf` | L4 (Ressort-Leiste, Ressortseite, ModulKopf soudé) |
| `scrollFein.js` | 102 | défilement Projekte, Planungsassistent, Register, voile | L15, L7, L3 ; vidée au dernier |
| `cssSweep0411.js` | 56 | alarmes, lucarne, barre du haut téléphone | L4 + L24 |
| `tutorialSeite.js` | 52 | tutoriel intégré (autre fenêtre) | jamais par ce concept : hors périmètre, non gelée par nous |
| `breiteFein.js` propre | 100 | Wochenbilanz, QM-Übersicht, largeur des Schirme | L15, L27, L30 |
| `kopfPremium.js`, `wochenplanPremium.js` | 120, 149 | débranchées | L30 (suppression), L6 (reprise) |

Coût : petit par couche, mesuré par le résolveur ; le coût est de refuser la 31e. Lot : L0 pour le gel, chaque lot nommé pour sa vidange, L30 pour `styles.js`.

### 11.10 La table des lots (die Lose)

Fichiers disjoints : deux fenêtres n'écrivent jamais le même fichier (§12). Les lots L4-L14 et L29-L30 sont au §12 ; ici ceux qui portent la feuille.

| Lot | Fichiers | Dépend de | Bancs à réviser (nommés) | Critère de rendu | Taille |
| --- | --- | --- | --- | --- | --- |
| **L0 Grund** | `src/styles/grund/{ebenen,tokens,reset,schrift,bewegung}.css` ; `scripts/stil/legacy-css.mjs` ; `src/hooks/useAppStil.js` ; `vite.config.js` et `scripts/lib/chunk-plan.mjs` (groupe `bausteine`, `manualChunks` par Ressort, plugin legacy) ; `index.html` (preload) ; `public/sw.js` (1 ligne), `public/_headers` (`/stil/*`) ; `.stylelintrc.json`, `package.json` (devDependency) ; `src/__tests__/_kaskade.js` + `_kaskade.ebenen.test.js` ; `src/__tests__/d26.altschichten-eingefroren.test.js`, `d26.legacy-identisch.test.js`, `d26.dunkel-zwilling.test.js` ; `.gitignore` ; `src/zentralen-css/README.md` ; `styles.js` l.1672-1673 et l.1698 (§11.2, quatre `!important` et un filtre, zeilenneutral) ; `docs/DESIGN-PREMIUM.md` §8 et `p2.phasec-premium.test.js:942` (plafond) | rien | `k4-chunk-plan`, `r35-chunk-gruppen`, `r355-css-kommentare-build` (identifiant), banc PERF de `useAppStil`, `p2:942` + doc §8.2 | `ebenen.css` première feuille ; `legacy.css` = 1 158 999 octets à l'octet près ; 165 jetons dans `tokens.css`, 0 hex hors lui ; les 30 contrastes P0 verts sur `tokens.css` ; `_kaskade` rend la couche gagnante sur 20 cas ; toute la suite verte (≈ 45 000 cas) ; `ma-boot-bank` publié avant/après | moyen |
| **L1 Bausteine A** | `src/bausteine/{Knopf,Marke,Filterchip,Symbol,Leer,Zaehler}/*` ; registre `LinienIcon` étendu (~90 noms, le fichier du composant) ; `src/lib/zaehler-ton.js` | L0 | aucun legacy (Bausteine neufs) ; `design.klassen-existieren` étendu aux `bs-*` | muster × 2 thèmes × 2 largeurs ; 44 px ; `:focus-visible` ; 0 hex ; `--ic-*` cités ; table de correspondance des 20 classes de bouton dans `Knopf/README.md` | moyen |
| **L2 Bausteine B** | `src/bausteine/{Kennzahl,Abschnitt,Zeile,Hinweis,Feld,Formular,Skelett}/*` | L0, L1 | aucun | idem ; Kennzahl « — nicht gemessen » jamais 0 ; Skelett même géométrie | moyen |
| **L3 Bausteine C** | `src/bausteine/{Tafel,Reiter,Bereiche,Schalter,Dialog,Blatt,Seitenblatt,Frage,Werkzeugleiste,Meldung}/*` ; vidange de `tablet.js`, `qualitaet.js` propre | L0, L1, L2 | les ~30 bancs `max-height/457` restent inchangés ; `tablet.js` et `qualitaet.js` : hash gelé recalculé | Tafel : en-tête collant, `height:calc(100dvh − var(--kopf-stack))`, cartes ≤ 620 ; Dialog : hôte unique, piège de focus, `visualViewport` ; `@media print` par Baustein | grand |
| **L15 Disposition hors Wochenplan** | `src/modules/einsatzsteuerung/**`, `src/modules/projekte/**`, `src/modules/dispoteam/**` ; `src/zentralen-css/disposition.css` ; conversions §11.7 des règles de ces écrans ; vidange `scrollFein.js` (part), `dispoTeam.js` (part), `breiteFein.js` (Wochenbilanz) | L1-L3, L4 | les 24 bancs du fil « PLANUNG › » (le fil parle Ressort), `wortlaut-444-dispo-uniformitaet` (plafonds recalés) | Falz ≤ 360 / 420 ; 0 hex neuf ; plafonds baissés avec doc | grand |
| **L16 Leistungsnachweise** | `src/modules/ln/**` ; `zentralen-css/leistungsnachweise.css` ; vidange `lnZentrale.js`, `lnModul.js`, `signatur-quer.js` | L1-L3, L4 | `ln-navigation-bleibt-fest`, `k1sig/signatur-hinweise` (21 440 inchangé), `r3638/dokumente-*` | idem ; ModulKopf soudé 72 px | grand |
| **L17 Material** | `src/modules/material/**`, `erfahrung/**` ; `zentralen-css/material.css` ; vidange `material-ux.js`, `modulPremium.js` (part Material/QR/Papierkorb) | idem | bancs `tempo-mat-*` (CPU, inchangés), `r3638 K1-BAU-MATUX` | idem ; QR or 56 px | grand |
| **L18 Kraftstoff** | `src/modules/kraftstoff/**` ; `zentralen-css/kraftstoff.css` ; `modulPremium.js` (part) | idem | bancs Kraftstoff-Zentrale (03.11) | idem | moyen |
| **L19 Unterkunft** | `src/modules/unterkunft/**` ; `zentralen-css/unterkunft.css` ; vidange `unterkunft-bedarf.js`, `modulPremium.js` (part) | idem | `k1-ukn/ukn-bedarf` (21 440 inchangé) | idem | moyen |
| **L20 Fahrgemeinschaft** | `src/modules/fahrgemeinschaft/**` ; `zentralen-css/fahrgemeinschaft.css` ; `modulPremium.js` (dernière part → vidée) | idem | — | idem | petit |
| **L21 Fuhrpark** | `src/modules/fuhrpark/**` ; `zentralen-css/fuhrpark.css` | idem | bancs Fahrzeugliste sombre | idem ; 11 tuiles → Ressort-Leiste | moyen |
| **L22 Personal** | `src/modules/stammdaten/**`, `abwesenheit/**`, `pflichten/**` ; `zentralen-css/personal.css` | idem | — | Stammdaten 21 746 px → hauteur fixe + scroll (457) | grand |
| **L23 Lohn & Gehalt** | `src/modules/lohn/**`, `abschluss/**` ; `zentralen-css/lohn.css` ; vidange `tablet.js` (`table.loehne`) | idem | `ext08-tarif-matrix` (21 440 inchangé), `ui-bilanz-qm-breite` | Tafel Lohn : première colonne collante, Summe collante | grand |
| **L24 Controlling** | `src/modules/statistik/**`, `datencenter/**`, `audit/**`, `diagnose/**` ; `zentralen-css/controlling.css` ; `cssSweep0411.js` (alarmes) | idem | — | chiffres héros 800, « nicht gemessen » | moyen |
| **L25 Kommunikation** | `src/modules/mitteilungen/**`, `chat/**`, `anschlaege/**` ; `zentralen-css/kommunikation.css` ; vidange `mitteilungen.js`, `mitteilungenChat.js`, `baustellenChat.js` | idem | bancs 04.11 des chats | Falz Mitteilungen ≤ 360 (contre ≈ 850 aujourd'hui) | grand |
| **L26 Koordination / GF** | `src/modules/koordination/**`, `gemeinsam/**` ; `zentralen-css/koordination.css` | idem, L9 | Zähler-Bank | un seul chiffre par fait | moyen |
| **L27 QM** | `src/modules/notation/**`, `zeitbefund/**`, `dokumentation/**` (à confirmer par `zentralen.js`) ; `zentralen-css/qm.css` ; `breiteFein.js` (QM-Übersicht) | idem | `ui-bilanz-qm-breite` | `@container qmu` repris en Baustein | moyen |
| **L28 Protokoll + Mein Konto** | `src/modules/verlauf/**`, `verwaltung/**` (Konto) ; `zentralen-css/protokoll.css`, `konto.css` ; `App.jsx:931` (une ligne : « Standard = système ») ; réglages `Ressortband`, `Hell/Dunkel/System`, `Schrift` | idem, L4 | bancs Konto (03.11), `agenten-responsive-shell` | `prefers-color-scheme` actif pour « System » ; `TELEFON_MEDIA` mesuré à 620 | moyen |

Ce que chaque lot L15-L28 fait pour la feuille, toujours dans cet ordre : (1) `zentralen-css/<ressort>.css` sous `[data-ressort]` ; (2) les écrans composés en Bausteine ; (3) §11.7 sur les règles legacy restantes du Ressort ; (4) vidange des couches de la table §11.9 qui ne servent plus que lui ; (5) plafonds recalés (doc + banc) ; (6) planche Musterbuch de l'écran, deux thèmes, deux largeurs. La vidange de `styles.js`, de `hautDeGamme.js`, de `dunkel.js` et de `scrollFein.js` attend L30, après la bascule par défaut (Q17).


## 12 Les lots (die Lose) : fichiers disjoints, vagues, portes

Ce chapitre est l'ordre de travail. Il découpe les §3 à §11 en trente-deux lots que des fenêtres parallèles peuvent coder sans s'écrire dessus, dans l'ordre où le propriétaire verra quelque chose le plus tôt. Chaque lot est nommé, borné à des fichiers que lui seul écrit, mesuré par une porte. Les chemins ci-dessous ont été vérifiés dans le dépôt le 05.11.2026 (tête `3028c797`, train 11) ; ce qui n'existe pas encore est marqué « neuf ».

### 12.1 Les règles (die Regeln)

1. **Un lot = une fenêtre = un ensemble de fichiers que personne d'autre n'écrit.** La matrice du §12.4 fait foi. Un fichier qui change de main entre deux vagues est cédé au train (la coordinatrice l'écrit dans la page du lot), jamais pendant la vague.
2. **`src/legacy/App.jsx` (22 520 lignes) se prend par jeton**, un lot à la fois, et seulement aux endroits nommés : les trois points d'insertion de la coque (§10 : l.5219 `return(<div className="shell">`, L4 ; l.11950 `maxH={openBi!=null?mosaicH:null}`, L7 ; le rendu conditionnel `screen==="ma"&&data&&<MA …` l.3292, L12) et les zones par jeton (la zone MA l.19530-22132 pour L12 puis L13 ; la zone `WochenboardGrid` l.6484-6933 pour L8 ; la zone de chaque Ressort pour son lot de vague 3). Chaque point remplace une ligne par une ligne : le compte 22 520 tient (bancs `ext08-tarif-matrix`, `ext08b-stundenloehne-schnell`, `r355-archiv-auf-abruf` et 37 autres l'épinglent). Quand une zone ne peut pas rester à la ligne, le lot révise le banc d'épingle dans le même commit avec son document.
3. **`src/styles.js` (21 440 lignes) n'est écrit par aucun lot.** Les couches neuves vivent dans `src/styles/grund/*`, `src/bausteine/*/*.css` et `src/zentralen-css/*.css` ; la couche legacy est enveloppée à la construction (`@layer legacy`, L0), pas réécrite. Les 12 bancs qui comptent ses lignes et les 37 qui en citent le texte restent verts par construction.
4. **Chaque lot livre ses bancs réécrits et son document dans le même commit.** Un banc rouge d'abord, la correction, le banc vert : on ne remonte jamais un chiffre (`lauf4-lot/SKILL.md`). Les plafonds à cliquet (`p2.phasec-premium.test.js` : hex 1 742, `!important` 99, dégradés 178 ; `wortlaut-444-*` : graisse 900 ≤ 135) ne montent jamais ; quand un lot en retire, il abaisse le plafond et met à jour `docs/DESIGN-PREMIUM.md` dans le même commit.
5. **Un lot est livrable seul, derrière le drapeau par appareil** `josan.schale ∈ {alt, 2026}` (lu dans `src/schale/flagge.js`, L4 ; `?schale=2026` dans l'adresse ; réglage Mein Konto). Avec `alt`, l'app rend ce qu'elle rend aujourd'hui, au pixel ; les bancs de qualité (contraste 4,5, cibles 44 px, focus, reduced-motion) tournent sur les deux coques à chaque train.
6. **Les ancres sont déclarées avant le code.** Un Baustein ou un écran neuf annonce ses `data-anker` dans la page du lot (`LOSE/<Lot>.md`) avant son premier push ; une ancre existante qui change de place garde son nom ; une ancre qui change de nom est écrite avec son motif (§10). Aucune ancre de la liste du §3.5 ne disparaît.
7. **La forme de la maison** (`docs/AUTOPILOT/VT2609/LAUF-4/LANCEMENT-CLOUD-LAUF-4.md` §4-§5, skill `lauf4-lot`) s'applique mot pour mot : une branche par lot (`rf26-<lot>`, par exemple `rf26-l4-schale`), partie de la tête d'intégration que le brief nomme (aujourd'hui `origin/audit/integration-20261104`, train 11) ; la coordinatrice seule pose les trains ; une page d'état par lot dans `docs/KONZEPT-FRONTEND-REFONTE-2026-11-05/LOSE/<Lot>.md` (EN MAIN / RENDU / BLOQUÉ, la date, le hash, le code de sortie nu des bancs) écrite à chaque push ; un message de 12 lignes au plus à la coordinatrice : « RENDU <tête> » (ce qui est livré, les bancs joués et leur code nu, la question s'il y en a une), « BLOQUÉ » (une seule question, exacte), « RECYCLE <tête> » (au-delà de 300 000 tokens de contexte). Pas d'accusé de réception ; pas de sous-agents ; `commande > log 2>&1; echo EXIT=$?` puis `tail -n 15 log` ; un lot joue SES bancs, la suite complète (4 331 fichiers, ≈ 45 000 cas) est jouée par l'assistante de contrôle aux jalons.
8. **Le train** : fusion des seuls RENDU vérifiés (`merge-tree` sur la tête fraîche, bancs du lot, affirmations contre mesure) ; conflit de code = branche exclue avec motif, jamais résolue à la main ; `npm run build` ; les deux portes de la refonte (d26 sur `dist`, Falz sur 69 écrans) et le banc du train à 0 avant le push. Un lot fini et sans étape dans la file écrit RENDU et s'arrête ; il n'invente pas de travail.
9. **Modèle** : Opus 5 ou Sonnet 5, jamais 5.5 (clause 548). Tous les lots qui écrivent du code de l'app ou un banc sont en Opus 5 ; seuls les lots de document pur (aucun ici) iraient à Sonnet 5.
10. **Pas de lot « tutoriel »** (ordre du 05.11, 09 h 20) et pas de lot « emoji→Symbol » transversal : chaque Ressort remplace ses propres icônes dans son lot (3 335 occurrences, dont 2 748 dans 48 modules : un codemod croiserait tous les lots).
11. **Interdit à tout lot** : la production, la branche d'intégration, le fichier d'un autre lot, un chiffre remonté, un chemin d'écriture neuf vers les données, le mot de passe de campagne.

### 12.2 La table des lots (die Lose L0 … L30)

Les tailles : petit = une fenêtre, un ou deux trains ; moyen = une fenêtre, trois à cinq trains ; grand = une fenêtre pleine sur une vague, à recycler au moins une fois. « Bancs à réviser » = bancs existants que le lot rougit sciemment et remet verts avec leur nouveau sens ; « bancs neufs » = ce qu'il écrit. Le critère de rendu est la mesure que la coordinatrice refait avant la fonte.

#### Vague 0 : le sol (L0, L5a, L1)

| Lot | Nom | But | Fichiers (chemins du dépôt) | Dépend de | Taille | § |
| --- | --- | --- | --- | --- | --- | --- |
| L0 | **Grund** (jetons, couches, legacy enveloppée, chunks) | Un seul fichier à hexadécimaux, six couches `@layer`, la feuille legacy sortie du JS au build, un groupe de chunk `bausteine`. | `src/styles/grund/tokens.css`, `grund/ebenen.css`, `grund/bewegung.css`, `grund/druck.css` (neufs) · `scripts/stil/legacy-css.mjs` (neuf) · `src/hooks/useAppStil.js` · `vite.config.js` · `scripts/lib/chunk-plan.mjs` · `src/styles/tokens.js` (alias `--r`→`--r-m`, `--sh`→`--sh-2`, `--hg-*` ; L0 seul) · `src/styles/qualitaet.js` (neutralisation de `[data-theme=dark] .wchip{filter}` `styles.js:1698` et des `!important` sombres sur th/td ; L0 seul) · `.stylelintrc.json` (neuf, `color-no-hex` hors tokens) · `src/__tests__/_kaskade.js` (résolveur étendu à `@layer`) | — | moyen | §8, §9, §11 |
| L5a | **Bänke** (les bancs de la refonte) | Les portes qui empêchent la refonte de ré-épaissir : d26 sur la feuille construite, Falz, Lumière, Zähler-Bank, impression. | `scripts/design-haut/messen.cjs` (60 lignes aujourd'hui ; étendu à 69 écrans × 2 largeurs × 2 thèmes) · `scripts/design-haut/regeln.cjs` · `scripts/design-haut/falz.cjs`, `licht.cjs` (neufs) · `src/__tests__/d26.design-2026.test.js`, `d26.zaehler-bank.test.js`, `d26.druck.test.js` (neufs) · `docs/KONZEPT-FRONTEND-REFONTE-2026-11-05/MESSUNG-0511.json` (neuf : les valeurs du jour) | — | moyen | §10 |
| L1 | **Bausteine A** | Les pièces atomiques : Knopf, Marke, Filterchip, Symbol (registre au trait ≈ 90 noms, `I.*` et `DtIcon` en alias), Leer, Zähler et sa table de ton. | `src/bausteine/{Knopf,Marke,Filterchip,Symbol,Leer,Zaehler}/{<Name>.jsx,<name>.css,<name>.test.jsx,muster.jsx}` (neufs) · `src/lib/zaehler-ton.js` + `src/lib/__tests__/zaehler-ton.test.js` (neufs) · `src/modules/gemeinsam/LinienIcon.jsx` (étendu ; L1 seul) | L0 (jetons) | moyen | §6, §8 |

Critères de rendu de la vague 0 :

| Lot | Critère mesurable | Bancs à réviser | Bancs neufs |
| --- | --- | --- | --- |
| L0 | `npm run build` écrit `dist/assets/legacy-*.css` et `index.html` le lie en `<link>` ; `grep -c '#[0-9a-fA-F]\{3,8\}' src/styles/grund/*.css` : tous dans `tokens.css`, 0 ailleurs ; `styles.js` 21 440 lignes et `App.jsx` 22 520 inchangés ; p2 : hex 1 742, `!important` 99, dégradés 178 inchangés ; `scripts/r355/ma-boot-bank.mjs` : JS du boot MA − 1,4 Mo (à mesurer, valeur de référence 2,1 Mo gz) ; `p0.design-premium` vert avec le résolveur `@layer`. | `p0.design-premium.test.js`, `styles-zitate-verankert.test.js` (lisent la chaîne : adaptés à la feuille construite sans perdre une citation) | — |
| L5a | d26 joue sur `dist` et rend les compteurs du jour (hex hors tokens, `!important`, emoji-icônes, `@media`, rayons et ombres littéraux) comme PLAFONDS ; Falz rend la table 69 × 2 × 2 du `y` de la première donnée (`[data-inhalt]`, repli : première `.sec-b`, `.tbl`, `.wm-card`) avec la valeur du jour (Wochenplan bureau : 2 120 px) ; Lumière compte par capture les blocs navy, les aplats or, les pastilles rouges, le prénom ; Zähler-Bank et Druck sont livrés avec leur ligne d'exclusion datée (« attend L9 », « attend L8 ») et deviennent bloquants au lot nommé. | — | `d26.*`, `falz.cjs`, `licht.cjs` |
| L1 | Chaque Baustein : deux thèmes, `:focus-visible`, `data-anker`, `muster.jsx`, rend sans effet au montage (`renderToStaticMarkup`) ; Knopf 40 px bureau / 44 téléphone sur les 4 × 3 variantes ; `zaehler-ton` : table par Zentrale, source muette → présence + `title` « nicht gemessen » (cas testés : Frist < heute, Schicht unvollständig < 48 h, kritisch non accusé, Schein abgelaufen) ; d26 compte 0 hex dans `src/bausteine/`. | — | un `.test.jsx` par Baustein |

#### Vague 1 : la coque et le Wochenplan nu (L2, L3, L4, L6, L9, L5b)

| Lot | Nom | But | Fichiers | Dépend de | Taille | § |
| --- | --- | --- | --- | --- | --- | --- |
| L2 | **Bausteine B** | Kennzahl (karte · nackt · zeile · ring, « — nicht gemessen »), Abschnitt (remplace les 7 `Sec` et 228 copies), Zeile (56/72 px), Hinweis (trois sorts), Feld + Formular, Skelett. | `src/bausteine/{Kennzahl,Abschnitt,Zeile,Hinweis,Feld,Formular,Skelett}/*` (neufs) | L0, L1 | moyen | §6 |
| L3 | **Bausteine C** | Tafel, Reiter, Bereiche, Schalter, Dialog (modal · Seitenblatt 480 · Blatt · Frage ; hôte unique, piège de focus, `visualViewport`), Werkzeugleiste, Meldung (4 gabarits). | `src/bausteine/{Tafel,Reiter,Bereiche,Schalter,Dialog,Werkzeugleiste,Meldung}/*` (neufs) · `src/lib/ton.js` + test (neuf) | L0, L1 | moyen | §6 |
| L4 | **Schale** | La coque neuve qui enveloppe les écrans d'aujourd'hui : Leiste 280 + rail 72, Kopfleiste 56 + `<Waechter/>` + menu du compte, Ressort-Leiste navy 56/48, Ressortseite minimale (Q16), Daumenleiste 4 + Mehr, Schublade, drapeau, ModulKopf soudé 72 px. | `src/schale/**` (neuf : `Schale.jsx`, `Leiste.jsx`, `Kopfleiste.jsx`, `RessortLeiste.jsx`, `Ressortseite.jsx`, `ModulKopfSchmal.jsx`, `Daumenleiste.jsx`, `Schublade.jsx`, `Waechter.jsx`, `KontoMenue.jsx`, `flagge.js`, `zusatz.js`, `schale.css`, `__tests__/`) · `src/modules/gemeinsam/ZentraleBand.jsx` · `src/modules/gemeinsam/zentralen.js` (lecture seule de fait : aucune entrée, aucun mot ; L4 seul) · `src/styles/zentraleV2.js` (le halo l.31 part) · `src/styles/menueZentralen.js` · `src/styles/modulPremium.js` · `src/modules/schale/mobbar.js` (règle déclarée, 167 lignes, branchée) · `src/lib/navigation/faden.js` (le fil parle Ressort, le groupe en `title`) · `src/modules/navigation/NavFaden.jsx` · `App.jsx` l.5219 (1 ligne) | L0, L1 ; L3 pour Schalter (segment de période) : jusque-là un `<select>` stylé | grand | §3, §4, §8 |
| L6 | **Wochenplan I** | La grille devient un tableau à deux entrées : colonne Baustelle collante 232/92, sous-grille par Spur, hauteur naturelle plafonnée + « + n weitere », Kasten en quatre zones, trois états, densités. 0 ligne d'App.jsx. | `src/styles/wochenplanZeilen.js` (neuf) · `src/styles/wochenplanPremium.js` (fini) · `src/styles/breiteFein.js` (l.45 : rebranché) · `src/styles/wochenplan.js` · `scripts/r363/wochenplan-schirm-bank.mjs` (mesure du `y` de la première `.wm-card`) | L0 | moyen | §5.3, §5.5, §5.6 |
| L9 | **Arbeitsvorrat** | Le module pur qui compte une fois, le contexte par tranche, les chiffres de la Lage et de la barre. | `src/lib/smart/vorrat.js`, `vorratKontext.jsx`, `__tests__/vorrat.test.js` (neufs) · `src/lib/smart/startTag.js` · `src/modules/smart/components/Lage.jsx` (les chiffres seulement ; cédé à L10 au train) · `src/modules/smart/components/JosanKnopf.jsx` (le chiffre `hier(view)` ; cédé à L12) | L5a (Zähler-Bank) | moyen | §4.4, §6 |
| L5b | **Musterbuch** | Le catalogue vivant : chaque Baustein × variantes × états × clair/sombre × 1440/390, `data-anker="muster-…"`, rendu par la Schale sous le contenu de l'écran Showroom (Bereich « Musterbuch », replié ; l'écran métier, `App.jsx:1173`, n'est pas touché) et à l'adresse `/musterbuch`. | `src/bausteine/_musterbuch/**` (neuf) · `src/schale/zusatz.js` (cédé par L4 au train) · `scripts/design-haut/muster.cjs` (neuf : planches de revue, non bloquantes) | L1, L2, L3, L4 posés | petit | §6.21 |

Critères de rendu de la vague 1 :

| Lot | Critère mesurable | Bancs à réviser | Bancs neufs |
| --- | --- | --- | --- |
| L2 | Abschnitt : tête 40 px, titre 11 px / 600 capitales, collante sous la pile (mesuré à 1440 et 390) ; Kennzahl : « — nicht gemessen » rendu pour `null`, jamais « 0 » (banc) ; Hinweis : un seul `ton=gefahr` visible par écran, les suivants comptés ; Feld 44 px, label dessus, erreur en ligne, `inputMode` sur les 6 types ; Skelett de même géométrie que Kennzahl (différence de hauteur 0 px). | — | un `.test.jsx` par Baustein |
| L3 | Tafel : en-tête collant, première colonne collante, ligne Summe collante, cartes sous 620 px (conteneur), hauteur fixe + défilement intérieur ; Dialog : Échap, piège, retour du focus, hôte unique (0 doublon de `role=dialog` mesuré), Blatt depuis le bas à 390 avec poignée ; Meldung : bas-droite, marge 88 px, un à la fois, pile ≤ 3 ; `ton.js` : 4 gabarits, aucun code d'erreur dans le texte. | — | un `.test.jsx` par Baustein ; `ton.test.js` |
| L4 | `?schale=2026` à 1440 × 900 : Kopfleiste 56 px jamais sur deux lignes avec les 9 vues de semaine ; Ressort-Leiste 56 px (48 à 390) ; Leistungsnachweise : Leiste + ModulKopf soudés ≤ 128 px, première donnée y ≤ 360 (Falz) ; 390 × 844 : titre sur une ligne, 0 coupure en milieu de mot sur les 69 écrans ; Daumenleiste 4 cases + Mehr, J à `bottom = barre + 12 px` ; `josan.schale=alt` : Falz et Lumière rendent les valeurs du 05.11 à l'identique ; les ancres du §3.5 (`menue-oeffnen`, `schale-schirm-titel`, `mobbar-platz`, `nav.faden-zurueck`, `zentrale.<id>.<view>`…) présentes sur la coque 2026 ; `App.jsx` 22 520 lignes ; bancs Q verts sur les deux coques. | `agenten-responsive-shell.test.jsx` (Kopfleiste 56, titre avec `title`), `lauf4/harmonie-mobbar.test.js` (4 cases), `ui-bilanz-qm-breite.test.jsx` (bande compacte), les 24 bancs du fil « PLANUNG › » (liste : `grep -rl "PLANUNG ›" src/__tests__ src/modules/*/__tests__`), `ln-navigation-bleibt-fest.test.js` (reste vert : rien de `transform`/`filter` sur `.shell`) | `src/schale/__tests__/*` (un par pièce + `flagge.test.js` + `zwei-schalen.test.jsx` qui rend les deux coques) |
| L6 | À 1440 × 900, densité Normal, KW 45 de la démo : `.wm-linie` en `grid-template-columns: 232px repeat(7, minmax(112px, 1fr))` ; la Nacht du mardi et la Nacht du lundi ont le même `top` (écart 0 px, banc) ; aucune case ne coupe un nom (`overflow:hidden` de `styles.js:15044` neutralisé, « + n weitere » visible dès le plafond) ; les trois liserés mesurés à ≥ 3 : 1 contre leur fond, clair et sombre ; Übersicht : 12 lignes × 56 px tiennent dans 900 px Werkbank fermée ; `App.jsx` 0 ligne touchée. | `wochenplan-schirm-bank.mjs` (ajoute le `y` ; l.253 « pas de ⋯ au bureau » et l.258-260 « ancres AKTIONEN visibles » restent), bancs lot10 / 374 (incomplet en rouge foncé : doivent rester verts) | `src/__tests__/d26.wochenplan-zeilen.test.js` |
| L9 | Zähler-Bank verte sur les 15 profils de la démo : Lage (gesamt), barre (par Zentrale), J (`hier(view)`), Koordination lisent `vorrat` et exigent un seul nombre par fait ; la cloche garde son chiffre et le dit en Herkunft ; recalcul : une fois par tic de minute (`MinutenTakt`) et à chaque geste ; 0 re-rendu de `.shell` au tic (profil React, à mesurer) ; `startTag.js` l.110-137 ne compte plus trois sources. | `ln/__tests__/e5-heute-und-antraege-zaehlen-gleich.test.js`, et tout banc qui lit littéralement « N Punkte warten » ou le chiffre du J (`grep -rl "Punkte warten" src`), repris avec leur nouveau sens | `vorrat.test.js`, `d26.zaehler-bank` devient bloquant |
| L5b | `/musterbuch` rend 100 % des Bausteine de L1-L3 avec un `muster.jsx` (banc : liste des dossiers `src/bausteine/*` = liste des `data-anker="muster-*"`) ; planches 1440/390 × clair/sombre déposées dans `docs/KONZEPT-FRONTEND-REFONTE-2026-11-05/MUSTER/` ; l'écran Showroom rend son contenu d'aujourd'hui en premier. | — | `d26.musterbuch.test.jsx` |

**La vitrine (die Vitrine).** Quand L4, L6 et L9 sont posés, la coordinatrice prend 12 captures (`?schale=2026` : Lage, Wochenplan, Leistungsnachweise × 1440/390 × clair/sombre) et les met devant le propriétaire : c'est l'écran complet qu'il doit voir tôt (ENTSCHEIDUNGEN §7 : « sinon ça ne vaut pas la peine »). La vague 2 ne part qu'après son mot (Q17 : vitrine → son téléphone → son bureau → tous).

#### Vague 2 : le Wochenplan complet, la Lage, la cloche, le Mitarbeiter (L7, L8, L10, L11, L12, L13, L14)

| Lot | Nom | But | Fichiers | Dépend de | Taille | § |
| --- | --- | --- | --- | --- | --- | --- |
| L7 | **Wochenplan II** (Werkbank, tiroir, Instrumentenzeile) | Les treize analyses dans la colonne de droite (mode `werkbank` de `DispoFalten`), le Kasten ouvert dans un tiroir de 520 px + « Unten andocken », la ligne des chiffres d'analyse, la Werkzeugleiste en clair. | `src/modules/einsatzsteuerung/components/DispoFalten.jsx` · `src/lib/planung/dispoReihenfolge.js` (L7 seul : `DISPO_FALTEN` reste la seule source) · `src/modules/einsatzsteuerung/components/KastenLade.jsx`, `Instrumentenzeile.jsx`, `Werkbank.jsx` (neufs) · `src/styles/wochenplanWerkbank.js` (neuf) · `App.jsx` l.11950 (1 ligne : `maxH` conditionné au mode) · `src/__tests__/wortlaut-474-portrait.test.js` (drapeau Werkbank : « au bureau aucun nœud de plus » devient « par défaut ») · `scripts/r363/wochenplan-schirm-bank.mjs` (cédé par L6 : mode Werkbank, ouverture du tiroir) | L3 (Seitenblatt), L4 (rail 72 sous 1600), L6 | grand | §5.1, §5.2, §5.7 |
| L8 | **Wochenplan III** (glyphes, Belegungsleiste, Sendestand, gestes, clavier, perf, print) | Les conflits nommés sur la case (≤ 3 glyphes SVG), la barre de charge par jour, l'enveloppe d'envoi, « ⧉ Übernehmen », la feuille Duplizieren, le Zwilling visible, la grille ARIA au clavier, `content-visibility`, `@media print`. | `App.jsx` zone `WochenboardGrid`/`card()` l.6484-6933 par jeton, ligne pour ligne · `src/modules/einsatzsteuerung/components/{KastenGlyphen,Belegungsleiste,DuplizierenBlatt,ZwillingLeiste}.jsx`, `wochenplanTasten.js`, `glyphenRegel.js` (neufs, purs : priorité kritisch › Schein › Ruhe › > 10 h › Doppelschicht › Unterkunft › Entfernung) · `src/styles/wochenplanDruck.js` (neuf) · `src/modules/einsatzsteuerung/__tests__/*` (les siens) | L7 | grand | §5.3-§5.9 |
| L10 | **Lage** (Nächster Schritt, moments, Push en dernier) | La carte-héros sous la salutation, `tagesphase` en lecture seule, l'invitation Push en fin de page, « Aufgabe 1/24 ‹ › », jamais une carte vide. | `src/modules/smart/components/Lage.jsx` (cédé par L9), `NaechsterSchritt.jsx`, `Moment.jsx` (neufs) · `src/lib/smart/moment.js`, `gesten.js` + tests (neufs ; `gesten.js` = tranche minimale : les 4 verbes de `notifications/logic.js aktionenFuer` + « Öffnen → » ; L11 le lit, ne l'écrit pas) · `src/styles/startseiteReal.js`, `startseite.js`, `startseiteFein.js` · `src/modules/notifications/components/PushEinladung.jsx` (place seulement) | L2, L9 | moyen | §6 |
| L11 | **Glocke, Meldungen, SpaeterBlatt** | La cloche en deux onglets (« Zu erledigen » or · « Infos » gris), la carte d'arrivée en ligne de 320 px, les toasts en Meldung, la feuille unique Später · Vertagen · Erinnerung · Frist verlegen. | `src/modules/notifications/components/{NotificationBell,NotificationCenter,NotifyAbweisung}.jsx` · `SpaeterBlatt.jsx` (neuf) · `src/modules/notifications/glockeZeilen.js`, `ankunft.js` · `src/styles/mitteilungen.js` (zone cloche/toast seulement : à nommer par ancre dans la page du lot) | L3 (Meldung, Blatt), L9 | moyen | §6 |
| L12 | **Mitarbeiter I** (Kopf, Heute, Schichtkarte, Aktionsleiste, Phasen, Notfall, J) | Le Kopf MA 56 px navy avec Notfall 44 px, Heute dans l'ordre du §7, la Schichtkarte à quatre zones et son tri-état, l'Aktionsleiste collante, `billetPhase.js`, le J au-dessus de la barre. | `App.jsx` zone MA l.19530-22132 par jeton (UN lot) · `src/modules/ma/**` (`maPlanSchirm.jsx`, `maWocheKalender.jsx`, `maPlanLogik.js` ; neufs : `MaKopf.jsx`, `Schichtkarte.jsx`, `Aktionsleiste.jsx`, `NotfallBlatt.jsx`, `billetPhase.js` + test minuit/fuseau) · `src/styles/ma-start.js`, `maPlanFein.js`, `maPremium.js`, `maWoche.js` · `src/modules/smart/components/JosanKnopf.jsx` (cédé par L9 : `bottom = barre + 12 px`) · `src/modules/smart/components/LageMitarbeiter.jsx` | L1, L2, L3 | grand | §7 |
| L13 | **Mitarbeiter II** (Blatt, Anträge, Profil, Stunden, Material, social, hors-ligne, MA Breit) | Les modales MA en Blatt, la rangée de 9 pastilles au trait, le Profil en quatre groupes `/ma/profil/<gruppe>`, Stunden le chiffre d'abord, « Nichts bei dir », les glyphes monochromes, la pastille « 2 warten », le rail 236 px ≥ 1020. | `App.jsx` zone MA (jeton cédé par L12) · `src/modules/ma/**` (cédé par L12 ; neufs : `ProfilGruppen.jsx`, `AntraegeReihe.jsx`, `offlineStand.js` qui LIT la file d'`OfflineLeiste`) · `src/lib/navigation/adresse.js` (`/ma/profil/<gruppe>`) · `src/styles/tablet.js` (MA Breit) · `public/manifest.webmanifest` (raccourcis Plan, Stunden, Notfall) | L12 posé | grand | §7 |
| L14 | **MA Boot** | `MaSchlank` en prod (Q12), chunks par Ressort, `import()` paresseux Blatt / Werkbank / Wochenplan téléphone, squelettes, budget 600 Ko gz. | `src/ma/MaSchlank.jsx`, `src/ma/maSchale.js` · `scripts/lib/chunk-plan.mjs` (cédé par L0) · `vite.config.js` (cédé par L0) · `scripts/r355/ma-boot-bank.mjs` · `docs/PERF-BOOT-MESSUNG.json` | L0, L12 posé | moyen | §9 |

Critères de rendu de la vague 2 :

| Lot | Critère mesurable | Bancs à réviser | Bancs neufs |
| --- | --- | --- | --- |
| L7 | Première `.wm-card` à y ≤ 320 px à 1440 × 900 et ≤ 300 px à 390 × 844, clair et sombre, mesuré par `wochenplan-schirm-bank.mjs` (valeur du 05.11 : 2 120 / aucune avant le pli) ; aucun « ⋯ » visible au bureau (l.253) ; Werkbank : une seule ligne ouverte, panneau à hauteur fixe + défilement intérieur, Josan dernière ligne (`wortlaut-556` vert) ; sous 1600 px épinglée → rail 72 (banc) ; « Unten andocken » rend `mosaicH` et `wm-resize` comme aujourd'hui ; ouverture du tiroir < 100 ms ; `App.jsx` 22 520. | `wortlaut-474-portrait.test.js` (l.16/47 : drapeau), `wochenplan-schirm-bank.mjs`, `wortlaut-556-josan-nie-oben.test.jsx` (reste vert) | `d26.werkbank.test.jsx`, `kastenLade.test.jsx` |
| L8 | Par case en Normal ≤ 3 signaux (liseré, pastille n/m, un glyphe ou l'enveloppe), ≤ 3 glyphes puis « +n », chaque glyphe avec `aria-label` « <Nom> : <règle> » (banc sur KW 45 démo : les règles `expiredCerts`, `arbzgHinweise`, `ruheVerstoesse` lues telles quelles, aucun nouveau calcul) ; grille `role=grid`, Tab → ← ↑ ↓ Home End Enter Échap Ctrl+D « / » « ? » ; aucune lettre nue ; < 16 ms par frappe dans « / » ; `@media print` : 0 `position:sticky|fixed` calculé ; `App.jsx` 22 520 ; p2 inchangé ou abaissé. | bancs lot10 / 374, `wochenplan-schirm-bank.mjs` (ancres AKTIONEN) | `d26.glyphen.test.jsx`, `d26.druck` devient bloquant pour le Wochenplan |
| L10 | Lage à 1440 et 390, 15 profils : la salutation est le premier nœud visible (y mesuré), 0 bloc navy, la carte Nächster Schritt sous elle avec un seul aplat or ; file vide / sans Schwerpunkt → « Alles erledigt — nächste Frist … » ou « Nichts gemessen für dein Profil » (jamais une carte sans texte) ; Push en dernier nœud avant la bande Josan ; `tagesphase` pur et testé (Morgen / Tag / Feierabend ≥ 17 h / vendredi / Schicht de nuit) ; aucun confetti, aucune série. | `wortlaut-556-josan-nie-oben.test.jsx`, bancs de la Lage qui lisent l'ordre des sections (`grep -rl "lage.schirm" src/__tests__`) | `naechsterSchritt.test.jsx`, `moment.test.js`, `gesten.test.js` |
| L11 | Cloche : deux onglets, `title` avec les deux nombres, « Zu erledigen » = `vorrat` ; carte d'arrivée : ligne 320 px sous la cloche, 9 s, ne couvre pas « Link kopieren » (mesuré) ; Meldung bas-droite, marge 88 px ; SpaeterBlatt : date (Heute 17:00 · Morgen 08:00 · Montag · Datum…), motif obligatoire (4 raisons), « Vertagt (2) · kommt am … zurück » ; les 4 verbes existants seulement (`aktionenFuer`), 0 RPC neuf (banc `rechte-leben` vert). | bancs de la cloche qui lisent « 67 » ou un libellé de toast (`grep -rl "schale-glocke" src/__tests__`) | `spaeterBlatt.test.jsx`, `glocke-zwei-reiter.test.jsx` |
| L12 | Heute à 390 × 844 : H1 « Guten Morgen, <Vorname> » premier nœud, salutation rendue UNE fois (Lumière : prénom = 1), carte « Nächste Schicht » rouge `--held-rot` (≠ `--st-gefahr`) au-dessus du pli, « Jetzt zu tun » y ≤ 420 (Falz), un seul bouton or (« Hochladen ») ; barre 7 cases 55 px, libellés entiers à 360 px ; J à `bottom = barre + 12 px` ; Notfall 44 px dans le Kopf ET `data-anker="mitarbeiter-notfall"` (l.21173) présent ; Aktionsleiste `position:sticky` dans la carte, 56 px ; `billetPhase` : Vorher / Anreise / Im Einsatz / Danach, « nicht gemessen » si start/ende manquent ; `nurLesen` : tout visible, tout inerte, `MA_ANSICHT_SPERRWORT`. | `r3637-ma-plan-schirm.test.jsx`, `design-0311/ma-plan-design.test.jsx`, `wortlaut-444-mitarbeiter.test.js` (900 ≤ 135 : aucun 900 neuf), `k4-ma-schlank-kein-remount.test.js`, le banc « hotfix-0311 ma-woche » nommé au §10 (nom exact à vérifier : `ls src/__tests__ | grep 0311`) | `schichtkarte.test.jsx`, `aktionsleiste.test.jsx`, `billetPhase.test.js`, `maKopf.test.jsx` |
| L13 | Anträge : 9 pastilles 44 px, 0 emoji dans `src/modules/ma` (d26) ; Profil : 4 groupes, 16 `<Sec>` et leurs ancres présents, 3 glyphes sociaux monochromes ; Stunden reste lecture (aucun champ de saisie : Q10) ; Material : « Nichts bei dir · nichts offen » quand les 4 compteurs sont mesurés à 0, « — nicht gemessen » sinon ; hors-ligne : pastille « n warten » = longueur de la file d'`OfflineLeiste` ; manifeste : 3 raccourcis ; ≥ 1020 : rail 236 + contenu 960 centré. | les 16 bancs du Profil MA qui lisent l'ordre des `<Sec>` (liste dans la page du lot) | `profilGruppen.test.jsx`, `antraegeReihe.test.jsx`, `offlineStand.test.js` |
| L14 | `ma-boot-bank.mjs` à froid, 390 px, réseau « Slow 4G » : JS avant le premier clic ≤ 600 Ko gz (référence : 2,1 Mo, 14,4 s) ; `MaSchlank` actif en prod ; aucun chunk `geteilt` > 400 Ko gz (à mesurer) ; `docs/PERF-BOOT-MESSUNG.json` mis à jour avec la date. | `r355-ma-schlank-einstieg`, `r355-ma-schlank-weiche` | — |

#### Vague 3 : un Ressort par lot (L15 … L28), puis L29, L30

Chaque lot de Ressort fait la même chose sur ses écrans, dans cet ordre : Kopfzeile (§6.1 : UN geste or, les autres visibles, « Mehr » au-delà du quatrième), Werkzeugleiste (Bereiche en onglets soulignés d'or, Reiter en Schalter, filtres en Filterchip), une seule rangée de Kennzahlen, ses Hinweise triés en trois sorts (ⓘ déplié par défaut · Fußnote · `ton=gefahr`), ses `.tbl` en Tafel et ses listes en Zeile, ses formulaires en Feld, le Seitenflügel par Baustein `Raster` écran par écran, ses emoji → Symbol, ses gestes inline (ceux qui existent déjà dans le module, par leur porte d'écriture existante), la feuille `src/zentralen-css/<ressort>.css` (neuve, chargée avec le chunk du Ressort), la couche `src/styles/*.js` qu'il rattrape vidée. Il travaille en **deux temps** : d'abord tout ce qui vit hors d'`App.jsx` (`src/modules/<ressort>/**`, sa feuille, ses bancs) ; puis, avec le jeton, la zone de ses vues dans `App.jsx` (hints, `Sec` → Abschnitt, `.tbl` → Tafel), ligne pour ligne. Le jeton tourne dans l'ordre de la table ; un Ressort dont la zone `App.jsx` est petite passe avant.

| Lot | Ressort (mot du menu) | Vues (`zentralen.js`) | Fichiers propres (+ `src/zentralen-css/<ressort>.css` neuf + zone `App.jsx` par jeton) | Taille |
| --- | --- | --- | --- | --- |
| L15 | Disposition hors Wochenplan | `quartal`, `bilanz`, `postfach`, `datencenter`, `notation` | `src/modules/einsatzsteuerung/**` (cédé par L8), `src/modules/datencenter/**`, `src/modules/notation/**`, `src/modules/dispoteam/**` | moyen |
| L16 | Leistungsnachweise | `ln` (einzeln) | `src/modules/ln/**` (22 composants), `src/styles/lnModul.js`, `lnZentrale.js` | grand |
| L17 | Material | `material`, `matverfolgung` | `src/modules/material/**` (17 composants), `src/styles/material-ux.js` | moyen |
| L18 | Kraftstoff | `fuel` (einzeln) | `src/modules/kraftstoff/**` (21 composants) | moyen |
| L19 | Unterkunft | `unterkunft` (einzeln) | `src/modules/unterkunft/**`, `src/styles/unterkunft-bedarf.js` | petit |
| L20 | Fahrgemeinschaften | `fahrgemeinschaft` (einzeln) | `src/modules/fahrgemeinschaft/**` | petit |
| L21 | Fuhrpark | `fzliste` … `fzkosten` (11 vues) | `src/modules/fuhrpark/**` ; zone `App.jsx` large : jeton tôt | grand |
| L22 | Personal | `dokumente`, `schulungen`, `urlaubverw`, `bestaetigungen`, `kosten`, `psakleidung`, `medizinisch` | `src/modules/verwaltung/**`, `src/modules/pflichten/**` | moyen |
| L23 | Lohn & Gehalt | `lohnauto`, `lohnmonat`, `lohn`, `loehne` | `src/modules/lohn/**` (26 composants), `src/modules/abschluss/**` ; « Beträge nur für Lohn/GF/Admin » reste visible (puce-cadenas) | grand |
| L24 | Controlling | `rentab`, `statzuord`, `statkosten`, `defizit`, `monat`, `finanzen` | `src/modules/statistik/**` | moyen |
| L25 | Kommunikation | `msgs`, `wa`, `unbest`, `durchfuehrung`, `antr`, `abwesenheiten` | `src/modules/mitteilungen/**`, `src/modules/chat/**`, `src/modules/antraege/**`, `src/modules/abwesenheit/**`, `src/modules/durchfuehrung/**`, `src/styles/mitteilungenChat.js`, `src/styles/mitteilungen.js` (cédé par L11) | grand |
| L26 | Koordination (+ Assistenz hors Lage) | `koord`, `todosall`, `ziele`, `ueberwachung`, `gfcockpit`, `berichte`, `todos` ; `assistent`, `entscheidungen` | `src/modules/koordination/**` (Entscheidungsfeld 72 px, GfCockpit : « Öffnen » × 4 → ghost), `src/modules/assistent/**`, `src/modules/todo/**` | grand |
| L27 | Qualitätsmanagement | `showroom` (métier, intact), `qmcockpit`, `abweichungen`, `auditmappe` | `src/modules/audit/**`, `src/modules/erfahrung/**` | petit |
| L28 | Protokoll & Archiv · Verwaltung & System · Mein Konto · Projekte | `verlauf`, `berichte`, `todos` ; `stamm`, `speicher`, `diagnose` ; `team` (konto-schirm `App.jsx:17975`) ; `projekt` | `src/modules/verlauf/**`, `src/modules/dokumentation/**`, `src/modules/stammdaten/**`, `src/modules/diagnose/**`, `src/modules/dateien/**`, `src/modules/projekte/**` ; les réglages Mein Konto du concept (Ressortband, Ressort öffnet, Schale, Momente) | grand ; la coordinatrice peut le couper en trois fenêtres sur ces trois groupes de dossiers |

Critère de rendu commun aux lots L15-L28, mesuré sur chaque vue du Ressort à 1440 et 390, clair et sombre : première ligne de données y ≤ 360 / ≤ 420 (Falz) ; une seule surface qui défile, 0 ascenseur imbriqué au téléphone (banc 457 : les ~30 bancs `max-height/457` restent verts) ; Lumière : ≤ 1 bloc navy soudé, ≤ 2 aplats or, pastilles rouges = dangers de `zaehler-ton` ; d26 : 0 hex et 0 emoji-icône dans `src/modules/<ressort>` et `src/zentralen-css/<ressort>.css`, compteurs globaux abaissés d'au moins le nombre retiré ; chaque Hinweis du Ressort présent (le texte, mot pour mot) sous l'un des trois sorts ; chaque `.tbl` → Tafel garde ses colonnes et ses gestes (banc : même nombre de `<th>` et de boutons par ligne) ; les ancres du Ressort présentes (`leser-anker` de la maison) ; bancs à réviser : les 13 bancs des `hint` pour les écrans concernés, les bancs du Ressort qui citent une classe legacy remplacée (`grep -rl "kf-item\|\.drow\|className=\"tbl" src/modules/<ressort>/__tests__`).

| Lot | Nom | But | Fichiers | Dépend de | Taille | § |
| --- | --- | --- | --- | --- | --- | --- |
| L29 | **Ziehen & Ablegen** (facultatif, Q14) | Une personne vers une autre case, un Kasten vers un jour vide, une ligne vers le haut : aperçu fantôme, refus expliqué AVANT d'écrire, Rückgängig 10 s, jamais au téléphone sans test à 390 px. | `src/modules/einsatzsteuerung/components/Ziehen.jsx`, `ziehenRegel.js` (neufs, purs) ; zone `WochenboardGrid` par jeton | L8 posé, mot du propriétaire | grand | §5.7 |
| L30 | **Umschalten & Einfrieren** (bascule par défaut, gel) | `josan.schale` par défaut à `2026` pour tous (Q17), `styles.js` gelé (banc : hash du fichier), les couches `src/styles/*.js` rattrapées vidées une à une, `DESIGN-PREMIUM.md` et les plafonds mis à la mesure finale. | `src/schale/flagge.js` (cédé par L4), `src/__tests__/d26.gefroren.test.js` (neuf), `docs/DESIGN-PREMIUM.md`, les bancs p2 / wortlaut-444 (plafonds abaissés) | tous les lots posés, Q17 | petit | §10 |

### 12.3 Les vagues (die Wellen) et ce que le propriétaire voit

| Vague | Lots | Fenêtres en parallèle | Ce que le propriétaire voit à la fin |
| --- | --- | --- | --- |
| 0 | L0, L5a, L1 | 3 | Rien de changé à l'écran (drapeau `alt`). Trois preuves : `legacy-*.css` au build et le boot MA allégé de 1,4 Mo de JS (chiffre mesuré par `ma-boot-bank`) ; la table Falz 69 × 2 × 2 du 05.11 (le point de départ) ; les premiers Bausteine dans leurs `muster.jsx`. |
| 1 | L2, L3, L4, L6, L9, puis L5b | 5 (+1) | Sur son téléphone, avec `?schale=2026` : la Kopfleiste de 56 px, la Ressort-Leiste navy, la Daumenleiste à quatre cases, le titre sur une ligne ; au bureau : Leistungsnachweise avec une seule scène navy et la première ligne à ≤ 360 px ; le Wochenplan aligné (Nacht sous Nacht) avec sa colonne collante ; un seul chiffre par fait dans la Lage, la barre et le J. Puis le Musterbuch, où il valide chaque pièce une fois. **Vitrine** : 12 captures (§12.2), son mot avant la vague 2. |
| 2 | L7, L8, L10, L11, L12, L13 (après L12), L14 | 6 | Le Wochenplan comme instrument : première case à ≤ 320 px, la Werkbank à droite, le Kasten dans son tiroir, les conflits nommés, le clavier ; la Lage avec « Nächster Schritt » sous la salutation et les moments du jour ; la cloche en deux onglets ; l'app Mitarbeiter : Heute en un écran, la carte rouge, la Schichtkarte à quatre zones, Notfall dans le Kopf, les Anträge au trait, le Profil en quatre groupes, le boot sous 600 Ko. À la fin de la vague : `josan.schale=2026` par défaut sur SON téléphone (Q17, 2e étape). |
| 3 | L15 … L28 ; L29 si Q14 ; L30 | 4 à 5 Ressorts par sous-vague (Fuhrpark, Lohn, LN, Kommunikation d'abord : zones `App.jsx` les plus larges), 3 sous-vagues | Chaque Ressort à son tour dans la même langue : Kopfzeile, Werkzeugleiste, une rangée de Kennzahlen, Hinweise à leur place, tables et formulaires en Bausteine, icônes au trait, sombre dessiné. Après la dernière sous-vague : bascule par défaut au bureau puis pour tous (Q17, 3e et 4e étapes), `styles.js` gelé. |

Les vagues ne sont pas des dates : une vague part quand la précédente est posée et que la jauge d'usage le permet (LANCEMENT §4.6). À l'intérieur d'une vague, un lot qui finit tôt écrit RENDU et s'arrête ; la coordinatrice ouvre le lot suivant de la même vague dont les dépendances sont posées (par exemple L5b dès que L4 est au train, L13 dès que L12 l'est).

### 12.4 La matrice fichiers × lots (die Dateien-Matrix)

Un fichier ou dossier → un lot par vague. « Cédé » = le fichier change de main au train nommé ; entre deux cessions, un seul écrivain.

| Fichier / dossier | Lot (vague) | Cessions |
| --- | --- | --- |
| `src/legacy/App.jsx` l.5219 (`return(<div className="shell">`) | L4 (1) | — |
| `src/legacy/App.jsx` l.11950 (`maxH={openBi!=null?mosaicH:null}`) | L7 (2) | — |
| `src/legacy/App.jsx` l.3292 (`screen==="ma"&&data&&<MA …`) et l.3275 (`viewAsMa`) | L12 (2) | — |
| `src/legacy/App.jsx` zone MA l.19530-22132 | L12 (2) | → L13 au train qui pose L12 |
| `src/legacy/App.jsx` zone `WochenboardGrid` l.6484-6933 | L8 (2) | → L29 si ouvert |
| `src/legacy/App.jsx` zones des Ressorts (l.17975 konto-schirm, les vues de chaque Zentrale) | L15-L28 (3), par jeton, un lot à la fois | tourne dans l'ordre de la table |
| `src/styles.js` | **personne** | — |
| `src/styles/tokens.js` | **L0 seul** (0) | puis personne |
| `src/styles/qualitaet.js` | **L0 seul** (0) | puis personne (les couches de rattrapage sont vidées par les Ressorts dans LEURS fichiers `src/styles/<ressort>*.js`) |
| `src/styles/grund/**`, `scripts/stil/**`, `.stylelintrc.json`, `src/__tests__/_kaskade.js` | L0 (0) | — |
| `vite.config.js`, `scripts/lib/chunk-plan.mjs` | L0 (0) | → L14 (2) |
| `src/hooks/useAppStil.js` | L0 (0) | — |
| `scripts/design-haut/**`, `src/__tests__/d26.*` | L5a (0) ; chaque lot ajoute SON `d26.<lot>.test.js` (fichier neuf, nom unique) | — |
| `src/bausteine/<Name>/**` | le lot qui crée le Baustein (L1, L2, L3) ; `_musterbuch/` L5b | un dossier = un lot, jamais deux |
| `src/lib/zaehler-ton.js`, `src/modules/gemeinsam/LinienIcon.jsx` | L1 (0) | — |
| `src/lib/ton.js` | L3 (1) | — |
| `src/schale/**` | L4 (1) | `zusatz.js` → L5b ; `flagge.js` → L30 |
| `src/modules/gemeinsam/zentralen.js` | **L4 seul** (1) ; aucune entrée, aucun mot, aucun droit : seule la lecture d'`einzeln` / `band` | puis personne |
| `src/modules/gemeinsam/ZentraleBand.jsx`, `ModulKopf.jsx`, `ModulBereiche.jsx` | L4 (1) | → L15-L28 ne les écrivent pas : ils les consomment |
| `src/styles/zentraleV2.js`, `menueZentralen.js`, `modulPremium.js`, `kopfPremium.js` (reste débranché) | L4 (1) | — |
| `src/modules/schale/**` (mobbar.js, gruppen.js, zaehler.js…) | L4 (1) | — |
| `src/lib/navigation/faden.js`, `src/modules/navigation/**` | L4 (1) | — |
| `src/lib/navigation/adresse.js` | L13 (2) | — |
| `src/lib/roles.js`, `src/lib/rechte*.js`, `src/modules/rechte/**` | **personne** | — |
| `src/lib/planung/dispoReihenfolge.js` | **L7 seul** (2) | puis personne |
| `src/styles/wochenplanZeilen.js`, `wochenplanPremium.js`, `breiteFein.js`, `wochenplan.js` | L6 (1) | — |
| `scripts/r363/wochenplan-schirm-bank.mjs` | L6 (1) | → L7 (2) → L8 (2, au train qui pose L7) |
| `src/__tests__/wortlaut-474-portrait.test.js` | L7 (2) | — |
| `src/modules/einsatzsteuerung/components/DispoFalten.jsx`, `KastenLade.jsx`, `Instrumentenzeile.jsx`, `Werkbank.jsx`, `src/styles/wochenplanWerkbank.js` | L7 (2) | → L15 (3) |
| `src/modules/einsatzsteuerung/**` (le reste) | L8 (2) | → L15 (3) → L29 |
| `src/lib/smart/vorrat.js`, `vorratKontext.jsx`, `startTag.js` | L9 (1) | — |
| `src/modules/smart/components/Lage.jsx` | L9 (1) | → L10 (2) |
| `src/modules/smart/components/JosanKnopf.jsx` | L9 (1) | → L12 (2) |
| `src/modules/smart/components/{NaechsterSchritt,Moment}.jsx`, `src/lib/smart/{moment,gesten}.js`, `src/styles/startseite*.js`, `src/modules/notifications/components/PushEinladung.jsx` | L10 (2) | — |
| `src/modules/notifications/**` (sauf `PushEinladung.jsx`), `src/styles/mitteilungen.js` | L11 (2) | `mitteilungen.js` → L25 (3) |
| `src/modules/ma/**`, `src/styles/ma-start.js`, `maPlanFein.js`, `maPremium.js`, `maWoche.js`, `src/modules/smart/components/LageMitarbeiter.jsx` | L12 (2) | → L13 |
| `src/styles/tablet.js`, `public/manifest.webmanifest` | L13 (2) | — |
| `src/ma/**`, `scripts/r355/ma-boot-bank.mjs`, `docs/PERF-BOOT-MESSUNG.json` | L14 (2) | — |
| `src/components/OfflineLeiste.jsx`, `src/components/GlobalSearch.jsx` | **personne** dans ces lots (lus, pas écrits) ; la palette apprend Ressorts / commandes / Bereiche par un fichier neuf `src/schale/palette-quellen.js` (L4) que `GlobalSearch` lit par import | — |
| `src/modules/<ressort>/**`, `src/zentralen-css/<ressort>.css`, `src/styles/<ressort>*.js` | L15-L28 (3) selon la table | — |
| `docs/DESIGN-PREMIUM.md` | le lot qui abaisse un plafond, dans le commit qui l'abaisse ; L30 pour la mesure finale | un seul plafond par train (la coordinatrice ordonne) |
| `docs/KONZEPT-FRONTEND-REFONTE-2026-11-05/LOSE/<Lot>.md` | le lot | — |

Fichiers partagés dangereux, dits une fois de plus : `zentralen.js` (L4 seul, lecture de fait), `tokens.js` (L0 seul), `qualitaet.js` (L0 seul), `roles.js` (personne), `dispoReihenfolge.js` (L7 seul), `styles.js` (personne), `App.jsx` (par jeton, aux lignes nommées). Un lot qui a besoin d'une ligne dans l'un d'eux écrit BLOQUÉ avec la ligne exacte ; la coordinatrice décide, jamais la fenêtre.

### 12.5 Les lots facultatifs et différés (die offenen Lose)

| Sujet | Statut | Condition d'ouverture | Où il irait |
| --- | --- | --- | --- |
| Glisser-déposer (L29) | facultatif, 2e vague au plus tôt, après L8 | Q14 = oui ; aperçu fantôme, refus avant écriture, Rückgängig 10 s, test à 390 px | L29 |
| Dichte-Schalter global (densité de toute l'app) | différé, défaut non | Q15 = oui ; le zoom de la barre latérale (« − 100 % + ») et les trois densités du Wochenplan existent déjà : un quatrième réglage contredit « cohérence absolue » | lot neuf après L30, `src/schale/` |
| MA Breit (rail 236 + deux colonnes ≥ 1020) | dans L13, en dernier de ce lot | 86 salariés sont au téléphone ; `viewAsMa` / `nurLesen` à ne pas croiser avec la coque Dispo (`App.jsx:3150`) | L13, fichier `src/styles/tablet.js` |
| Ressortseite complète (faits ouverts, chiffres, trois dernières choses = la Lage du Ressort) | L4 livre la page minimale (scène + tuiles) ; le reste vient Ressort par Ressort | Q16 ; les faits lisent `vorrat` (L9) | L15-L28, dans `src/schale/Ressortseite.jsx` par un registre `src/zentralen-css/../<ressort>.lage.js` déclaré dans la page du lot |
| Modules dépliables sous le Ressort dans la barre et le tiroir | différé, défaut non (« rien que les Zentralen », 03.11) | Q2 = oui | L4 (mode `aufklappbar` dans `Leiste.jsx`, 0 ligne de menu neuve) |
| Scène pleine de 240 px sur chaque écran (réglage « Ressortband : volle Szene ») | livré dans L4 comme non-régression, défaut Leiste | Q1 | L4 |
| Tête bleu nuit sur la Schichtkarte MA | différé, défaut non | Q8 | L12 (variante CSS, jeton) |
| Saisie Ist-Zeit depuis Stunden | différé, défaut non (n°303 ⑳) | Q10 et une porte d'écriture existante | L13 |
| Verset du jour | différé, défaut non | Q11, mot du propriétaire | L10 (`Moment.jsx`) |
| Push en Blatt après le premier geste réussi | différé, défaut : en fin de page | Q9 | L10 |
| `MaSchlank` en prod | L14, défaut oui | Q12, mesure `ma-boot-bank` | L14 |
| Zeilen-Lupe, zoom de case, Zeitlineal par Kasten, équipe de la veille en filigrane, balayage = Bestätigen, pincement, vibration, View Transitions, « Tag abschließen », barre du bas apprenante | **rejetés** (ENTSCHEIDUNGEN §0) : ce ne sont pas des lots différés | — | — |

### 12.6 Ce qu'un lot ne fait jamais (was ein Los nie tut)

| Domaine | Interdit | Comment le banc le voit |
| --- | --- | --- |
| Droits | Toucher `roles.js`, `rechte*.js`, `DISPO_ALLOW`, `zentraleSicht`, `darfSchreiben`, `nurLesen`, `onSpuren` ; rendre un geste à qui ne l'a pas ; cacher un geste à qui l'a. | bancs `rechte-leben`, `zentralen` (eigner), `MA_ANSICHT_SPERRWORT` ; la coque 2026 rend la même liste d'écrans que la coque `alt` pour les 15 profils (banc `zwei-schalen`) |
| Données | Un repository, une RPC, une clé `app_state`, une table, un calcul métier neuf ; un chemin d'écriture parallèle à l'écran du module (règle n°302 : sans handler, pas de bouton) ; un zéro à la place d'un « nicht gemessen ». | `grep -rn "supabase\|rpc(" src/schale src/bausteine src/zentralen-css` = 0 ; Kennzahl `null` → « — » |
| Mots du menu | Ajouter, retirer, renommer, fusionner une entrée de `NAVG` ou de `zentralen.js` ; traduire un libellé ; changer un nom court. | `agenten-konf2-s02` (data-view), banc n°60 : les 68 boutons `NAVG` dans le DOM ; `zentralen.js` identique au hash près de l'attribut lu |
| Serveur | `supabase/`, les Workers, le SQL, le manifeste de déploiement, `npm run deploy:*`, la production. | hors du périmètre des branches `rf26-*` ; la coordinatrice refuse au `merge-tree` |
| Langue | Un mot d'interface hors allemand ; un texte neuf hors `tt()` ; une police, une couleur, une graisse hors jeton. | d26 : 0 hex hors `tokens.css`, graisses ∈ {400, 600, 800, 900 ≤ 135} ; `stylelint color-no-hex` |
| Ancres et bancs | Retirer un `data-anker` sans l'écrire dans la page du lot ; remonter un plafond ; mettre un banc en `skip` sans motif daté ; jouer la suite complète dans un lot. | `leser-anker` ; p2 et wortlaut-444 ne montent jamais ; la coordinatrice lit les `skip` au train |
| Mouvement et lumière | Cascade d'entrée, View Transitions, `transform` sur une grille ou une barre collée, un dégradé neuf, un halo, une ombre hors `--sh-*`, une seconde masse navy. | Lumière (≤ 1 bloc navy, ≤ 2 ors) ; `ln-navigation-bleibt-fest` ; `prefers-reduced-motion` = opacité seule |
| Menus « ··· » | Cacher derrière « ··· » un geste que le propriétaire a nommé (les 11 commandes de ligne, les gestes de la Werkzeugleiste, Später · Ablehnen · Delegieren…). | `wochenplan-schirm-bank.mjs` l.253 ; banc Kopfzeile : « Mehr » seulement au-delà du quatrième geste |

Un lot qui découvre qu'il ne peut pas tenir l'une de ces lignes n'invente pas de contournement : il écrit BLOQUÉ, la ligne exacte, et attend. C'est moins cher qu'un train défait.


## 13 Les autres fenêtres se synchronisent (die anderen Fenster)

### 13.1 Ce que l'ordre impose

Mot pour mot, 05.11.2026 : « quand tu auras fini, les autres fenêtres devront se synchroniser à ton concept ». Et, à 09 h 20 : « tu es libre, tu ne dois t'accrocher à aucun repère pour le tutoriel ; tu fais comme tu veux, ton travail est strictement indépendant ».

Deux conséquences, et pas une de plus.

1. **Le sens de la dépendance est fixé.** Ce document ne s'adapte pas aux travaux en cours ; les travaux en cours s'adaptent à lui. Une branche ouverte avant la publication n'a aucun droit d'antériorité sur une section de ce concept : elle se range dans un lot du §12, ou elle attend, ou elle est abandonnée avec son motif au registre (§13.5). Le seul texte qui gagne sur ce document est un ordre écrit du propriétaire postérieur au 05.11.2026.
2. **Le tutoriel intégré n'est pas une contrainte.** Il n'y a ni lot « tutoriel » au §12, ni réserve « le tutoriel vise cette ancre » dans un chapitre. Les 271 ancres distinctes que ses 82 chapitres lisent (`TUTORIAL-INVENTAR.json`, 12.10) sont une bonne pratique d'ingénierie, parce que les recettes LAUF 4 (`rz-*`) et les bancs d'écran les lisent aussi ; une ancre change quand le chapitre dit laquelle et pourquoi, et le tutoriel se remet dessus après.

Ce qui ne change pas avec cet ordre : les invariants du §0 (aucun écran, geste, information, menu, droit retiré ; allemand seul ; données et serveur intouchés ; les bancs de qualité verts). Se synchroniser au concept, c'est se synchroniser à ces invariants aussi.

### 13.2 La règle pour toute fenêtre, dès la publication

Dès que ce document est au socle (train 12, §13.4), toute fenêtre qui touche au front obéit aux douze lignes ci-dessous. Elles sont la forme du brief ; le fond est dans le chapitre que le lot cite.

| N° | Règle | Mesure qui la tient |
| --- | --- | --- |
| 1 | Lire le §12 en entier, puis prendre UN lot, par son numéro (L0 à L30). Un lot non listé n'existe pas : il se demande à la coordinatrice, qui l'ajoute au §12 avec sa date. | le RENDU cite « L<n> · §<section> » |
| 2 | N'écrire que les fichiers du lot (§12 : fichiers DISJOINTS). `src/legacy/App.jsx` se prend par jeton, un lot à la fois, et ses trois points d'insertion nommés (§10 : `return(<div className="shell">` l.5219 ; `maxH` l.11950 ; l'en-tête/barre MA) sont les seuls autorisés. | `git diff --stat` ⊆ liste du lot ; App.jsx = 22 520 lignes ou le banc d'épingle révisé dans le même commit |
| 3 | Employer les Bausteine dès qu'ils existent (§6) : plus aucun `.sec`, `.kpi`, `.btn-*`, `.kf-item`, `.drow`, `.hint`, `.okrow` NEUF dans un écran migré ou dans un écran neuf. Un écran non encore migré garde les siens tels quels (il n'en ajoute pas). | compteur à cliquet d26 : occurrences de ces classes dans `src/` ne peuvent que baisser |
| 4 | Aucune couleur en dur hors `src/styles/grund/tokens.css` : ni hexadécimal, ni `rgb()`, ni `color-mix()` sur un littéral. | d26 : 0 hex hors tokens ; plafonds `p2` (1 742 / 99 / 178) et `wortlaut-444` (hex ≤ 3 843, 900 ≤ 135) jamais dépassés |
| 5 | Aucun `[data-theme=dark]` hors `tokens.css`. Un Baustein ou une feuille de Ressort parle en jetons et ne connaît pas le thème. | d26 : 0 occurrence dans `src/bausteine/**` et `src/zentralen-css/**` |
| 6 | **La chaîne est gelée** : aucune nouvelle couche `src/styles/*.js` (31 fichiers mesurés le 05.11, `tokens.js` compris), aucun ajout dans `qualitaet.js:178`. Tout style neuf va dans un Baustein (`src/bausteine/<Name>/<Name>.css`) ou dans `src/zentralen-css/<ressort>.css`. Les couches existantes se vident lot par lot (§9), jamais ne grossissent. | `ls src/styles/*.js | wc -l` = 31 ; octets de `styles.js` + `src/styles/*.js` ne montent pas |
| 7 | Aucun `@media` hors coque ; dans un Baustein c'est `@container` ; les six seuils nommés `BP = {430, 620, 820, 1020, 1280, 1600}` sont les seuls. | d26 : compteur `@media` à cliquet |
| 8 | Aucune graisse 500 / 650 / 700 / 750 / 850, aucune taille hors `--fs-*`, aucune police hors Inter ; aucun emoji à une position d'icône dans une couche neuve. | d26 ; `wortlaut-444` |
| 9 | Chaque Baustein interactif a `:focus-visible`, une cible ≥ 44 px au téléphone, un `data-anker`, deux thèmes, et rend sans effet au montage (429 bancs rendent par `renderToStaticMarkup`). | d26 ; bancs C (contrastes, sonde a9) |
| 10 | Les bancs Q (qualité) du lot sont joués sur les DEUX coques (`josan.schale=alt` et `=2026`), au code de sortie nu, avant le RENDU. Un banc révisé l'est en connaissance de cause, nommé (§10 : liste des bancs à réviser), dans le même commit que son document. | deux codes de sortie dans le RENDU |
| 11 | Le RENDU tient en 12 lignes (forme LAUF 4, `LANCEMENT-CLOUD-LAUF-4.md` §4.5), plus trois mentions propres au front : la section du concept servie, les quatre planches (1440 et 390, clair et sombre) de l'écran touché, et la ligne « Abweichung : keine » ou l'entrée du registre (§13.5). | lecture du RENDU par la coordinatrice |
| 12 | Pas de « ··· » pour un geste que le propriétaire a nommé ; pas de couleur ni de police neuve ; « nicht gemessen » jamais 0 ; rien de religieux à l'écran sans son mot. | relecture + banc Lumière + banc Zähler |

Une fenêtre qui ne peut pas tenir une de ces lignes n'écrit pas : elle rend « BLOQUÉ » avec la ligne et la question exacte. C'est la règle du LAUF 4, inchangée.

### 13.3 Ce que deviennent les travaux en cours connus

Lu dans `docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU-DES-FENETRES.md` (tours 1 à 4, 13.10), `LANCEMENT-CLOUD-LAUF-4.md` (14-15.10, §3 : 26 agents), les pages `TABLEAU/*.md`, et dans les branches du dépôt au 05.11 (tête de l'app : `origin/audit/integration-20261104`, train 11, `3028c797`). Chaque chantier a une ligne : ce qu'il est, où il se range.

| Chantier | Ce qu'il porte (mesuré) | Où il se range |
| --- | --- | --- |
| **Tutoriel intégré** (K16 phase 1, concept 12.10 ; K16V animé, concept 12.10) | Phase 1 fondue au socle sous drapeau fermé `josan:tutorial:integriert` (`sichtRegister.js:25`) ; `TutorialAnstoss` rend null (`App.jsx:615`, monté l.5550 bureau et l.19802 MA) ; 82 chapitres, 271 ancres, lecteur sur l'écran réel. | **Libre.** Il reprend APRÈS la publication et se pose sur la coque neuve : son amorce bureau est le bouton « Hilfe » de la Kopfleiste (§3.2, pièce 4 : l'amorce de CET écran avec son compte de chapitres), son amorce MA la tête MA (§7). Il lit les ancres telles que les chapitres de ce concept les posent. Aucun lot du §12 ne l'attend ; il n'attend aucun lot pour continuer à écrire ses chapitres (données pures). |
| **`claude/refonte-frontend-2026`**, « Rendu, lot 1 » (`57fdde80`, 05.11, +75 lignes dans `breiteFein.js`) | Têtes de module chauffées d'or (liseré, halo d'angle en ombres internes), hauteurs égales des tuiles du Ressort et des Bereiche, `line-clamp`. Mot servi : « corriger et améliorer le rendu de l'existant, sans changer le fond ». | **N'est pas fusionné tel quel.** La partie A contredit §8.1 (le halo-cercle disparaît ; une scène bleu nuit par écran) et la règle 6 du §13.2 (la chaîne est gelée). La partie B (hauteurs égales, phrase lisible en entier) est juste et va dans le Baustein `Karte` et la Ressortseite (L4, L15 et suivants). La fenêtre prend un lot du §12 ; sa branche est fermée avec son motif au registre. |
| **`claude/design-haut`**, `hautDeGamme.js` (03.11, `DESIGN-KONZEPT-HAUT-2026-11.md`) | Déjà dans la chaîne (`qualitaet.js:178`) : jetons `--hg-*`, graisses 650 / 700, verset du jour, ombres longues. | **Gelé.** Ses jetons `--hg-r-*` / `--hg-sh-*` reçoivent en L0 les alias vers `--r-*` / `--sh-*` sur la valeur gagnante (§9, jamais de retrait) ; ses graisses 650 / 700 ne sont pas reprises (§8 : 400 / 600 / 800 / 900) ; le verset du jour est la question Q11. La couche se vide à L30. |
| **`kopfPremium.js`** et **`wochenplanPremium.js`** (débranchés le 05.11, 05 h 20, `60171c93` ; `breiteFein.js:43,45`) | « Non retenus par le propriétaire, refonte front-end dédiée en cours » ; fichiers gardés. | `wochenplanPremium.js` est **repris et fini par L6** (§5 : hauteur naturelle, sous-grille, liseré d'état). `kopfPremium.js` reste débranché (rails d'or, soleils, halos : rejetés le 05.11) et est vidé à L30 avec les autres couches gelées. |
| **`claude/serene-cray-0ys45e`** (audit E6 ; `af001d66`, 05.11 : `src/modules/verwaltung/logic.js`, deux migrations SQL, bancs pglite) | Notifications, paie, renouvellement ordre-indépendant : rien dans la coque ni dans les feuilles. | **Continue** par le train comme aujourd'hui. Si un de ses lots touche `App.jsx`, il prend le jeton (§13.2 règle 2) et ne touche aucun des trois points d'insertion ; s'il ajoute un écran, l'écran naît en Bausteine. |
| **Gate-sweep et ancres d'écran** (trains 10-11 : ancres Kasten `kasten-titel`, `kasten.tag`, `kasten.mitarbeiter-plus` ; Kraftstoff ; `data-baustelle` / `data-uhrzeit` sur MaPlan ; lots ANC1-3 du LAUF 4, forme K16 ④ : `data-anker` stable + `data-id`) | Posent des ancres dans les écrans d'aujourd'hui, par fichiers disjoints, « lignes inchangées ». | **Continuent.** La coque neuve reproduit à l'identique les ancres de coque (`lage.tor`, `konto.schirm`, `zentrale.<id>.<view>`, `menue-*`, `mobbar-*`, `schale-*`) : c'est la condition des bancs Q sur les deux coques. Une ancre posée après la publication dans une zone qu'un lot du §12 migre est annoncée au registre, et le lot la porte. |
| **LAUF 4, agents hors front** (K1 liens, K2 banc, K3 oracle, K4 kontrollen, K7 lecteurs, M4, D1-D3, D-IDEM, CET + S1-S3, K12, K13 ; `LANCEMENT-CLOUD` §3) | Données, portes, Drehbuch, bancs : aucun fichier du §12. | **Inchangés.** Ils ne lisent pas ce chapitre, sauf la règle 2 (jeton App.jsx) quand un correctif D1-D3 touche l'écran. |
| **LAUF 4, écran** (K9 exécuteur, E1, F-COND / F-CLASS ; recettes `rz-*` : `rz-ma-anwesenheit`, `rz-ks-freigabe`, `rz-el-schicht` au train 11 ; M3 écran à blanc ; M7 invariants) | Jouent les gestes à l'écran par `data-anker`, sur l'app servie. | **Jouent sur `josan.schale=alt` jusqu'à L30**, puis sur 2026. Les ancres d'écran (hors coque) ne bougent pas pendant la migration (strangler fig : les écrans d'aujourd'hui sont enveloppés, pas réécrits) ; les ancres de coque sont reproduites. Un rouge d'écran qui apparaît seulement sur 2026 est un défaut du lot de coque, pas de l'écran. |
| **Lot « Bilanz · QM · Breite »** (04.11, tête de `breiteFein.js`) | Wochenbilanz défilable par bloc, QM pleine largeur par `@container` : la lettre de 457 et du 04.11. | **Reste** tel quel jusqu'à ce que L15 (Disposition hors Wochenplan) et L27 (QM) reprennent ces écrans en `Tafel` et `Raster` ; ses règles sont alors vidées dans le même lot. |
| **Concept « Geist »** (autre identité, 05.11 matin) | Refusé par le propriétaire. | Clos. Rien n'en est repris (§0). |
| **Production** (`main`, `npm run deploy:beide`, Wilfrid seul) | Hors de tout tableau. | Inchangé. La bascule par défaut (L30) est un déploiement comme un autre, précédé d'une note de déploiement. |

Deux fenêtres ne doivent plus se partager un écran : à partir de la publication, la coordinatrice attribue les lots du §12 et tient le jeton `App.jsx` ; une fenêtre qui veut « améliorer un rendu » sans lot n'a pas de fichier où écrire.

### 13.4 Les trains : où se fusionne quoi, et dans quel ordre les portes

**Les branches.**

| Branche | Rôle | Qui écrit |
| --- | --- | --- |
| `claude/konzept-frontend-refonte-2026-11` | Le concept (ce document), ses rapports, ses planches, ses maquettes : `docs/KONZEPT-FRONTEND-REFONTE-2026-11-05/`. Rien dans `src/`. | La fenêtre du concept, jusqu'à la publication ; ensuite le registre des décisions (§13.5) seulement. |
| `claude/refonte-<lot>` (ex. `claude/refonte-L4-schale`) | Une branche par lot du §12, partie de la tête du train d'intégration au moment de l'ouverture (hash cité dans la page d'état du lot). | La fenêtre du lot, et personne d'autre. |
| `origin/audit/integration-20261104` (train 11, `3028c797`, 05.11) | La branche de train de l'app : c'est là que les lots sont posés, par la coordinatrice seule, train après train (train 12 = le concept ; puis la vague 0). | La coordinatrice. |
| `v2-socle` (branche de train du LAUF 4 : 74 trains au 14.10) | Non visible dans le clone du 05.11 (`origin` ne porte que `main`, `audit/integration-20261104`, `claude/serene-cray-0ys45e`, `claude/refonte-frontend-2026`) : à vérifier au premier `git fetch --prune` de la coordinatrice. Si elle vit, elle reçoit le train d'intégration APRÈS lui, dans cet ordre, jamais l'inverse. | La coordinatrice. |
| `main` | La production. | Wilfrid seul (`npm run deploy:beide`). |

**L'ordre des portes d'un train** (le train du LAUF 4, `lauf4-train`, reste : fetch, `merge-tree`, chaîne LAUF 4 quand `src/` bouge, les deux portes en clair, le banc au code de sortie nu, build, push ; les portes du concept s'insèrent après son étape 6 et avant le build) :

| Ordre | Porte | Ce qu'elle mesure | Verte quand | Naît au lot |
| --- | --- | --- | --- | --- |
| 1 | **Q sur `alt`** | Les bancs de qualité d'aujourd'hui (4 331 fichiers, ≈ 45 000 cas) avec `josan.schale=alt` : rien de ce qui existe n'a bougé. | code de sortie 0 | existe |
| 2 | **Q sur `2026`** | Les mêmes bancs qui rendent la coque (`agenten-responsive-shell`, `wortlaut-556`, `harmonie-mobbar`, `wochenplan-schirm-bank`, `wortlaut-474-portrait`, les 24 bancs du fil, les ~30 bancs `max-height/457`, les recettes `rz-*`), avec `josan.schale=2026`. Un banc révisé l'est nommément (§10). | 0 | L4 (coque), L6 (Wochenplan) |
| 3 | **d26** (`src/__tests__/d26.design-2026.test.js`, lit `dist`) | 0 hex hors `tokens.css` ; rayons, ombres, graisses par jeton ; deux thèmes par Baustein ; `:focus-visible` et `data-anker` par Baustein interactif ; compteurs à cliquet (hex, `!important`, emoji-icônes, `@media`, rayons et ombres littéraux). | 0, et aucun compteur ne monte | L5a |
| 4 | **Falz** | Première ligne de données ≤ 360 px au bureau, ≤ 420 px au téléphone ; zéro défilement imbriqué au téléphone ; 69 écrans × 2 largeurs × 2 thèmes. Wochenplan : `y` de la première `.wm-card` ≤ 320 / 300. | 0 | L5a (le banc), vert écran par écran à mesure des lots |
| 5 | **Lumière** (`scripts/design-haut/messen.cjs` étendu) | Par capture et thème : surfaces navy ≤ 1 bloc soudé (+ la barre) ; aplats or plein ≤ 2 ; pastilles rouges = dangers renvoyés par `lib/zaehler-ton.js` ; prénom salué = 1. | 0 | L5a, L1 (`zaehler-ton`) |
| 6 | **Zähler** | Lage + barre + cloche + J + Koordination sur UN jeu de données : un seul nombre par fait ; « nicht gemessen » jamais 0. | 0 | L9 |
| 7 | **Build** | `npm run build` vert ; à partir de L14 : budget 600 Ko gz au premier clic MA (`scripts/r355/ma-boot-bank.mjs`) ; avant L14 : le poids ne monte pas. | 0 | existe / L14 |

Une porte qui n'existe pas encore (d26 avant L5a) est « nicht gemessen », écrit tel quel dans le message du train ; jamais un vert supposé. Un train qui pose un lot de vague 0 ou 1 est poussé sur l'intégration avec le compte des portes dans son message (forme du LAUF 4 : le triplet, les rouges qui restent et leur propriétaire). La **vitrine** (Lage + Wochenplan + un Ressort, sous `?schale=2026`) est le premier train que le propriétaire regarde sur son téléphone (Q17) ; aucun lot de vague 2 n'est fusionné avant son mot.

### 13.5 Le registre des décisions

Ce document est le registre. Il tient en trois règles.

1. **Chaque lot cite sa section.** Le nom de la branche porte le lot ; le message de fusion de la coordinatrice porte « L<n> · §<section> » ; le RENDU cite la même chose. Une ligne de code qui ne peut pas citer une section du concept est hors lot et ne se fusionne pas.
2. **Une déviation est une entrée datée, jamais un silence.** Quand un lot ne peut pas faire ce que sa section dit (une mesure qui contredit un chiffre du concept, un banc qu'il faut réviser autrement, un coût mal estimé, une ancre à renommer), il écrit UNE ligne dans `docs/KONZEPT-FRONTEND-REFONTE-2026-11-05/ENTSCHEIDUNGSREGISTER.md`, dans le même commit : date · lot · section · ce que le concept dit · ce que le lot fait · pourquoi (la mesure, `fichier:ligne`) · qui a décidé (la coordinatrice, ou le mot du propriétaire avec sa date) · les bancs touchés. Une déviation qui change la forme à l'écran (une dimension, une place, une couleur par jeton) est aussi une question Q<n+> pour le propriétaire, posée une fois, avec recommandation, par la coordinatrice seule.
3. **Le concept se corrige par ses chapitres, pas par les lots.** Si une déviation est acceptée, la section du concept reçoit un alinéa daté « Geändert am … (L<n>) » ; le texte d'origine reste lisible (barré ou cité). Les chiffres mesurés du §1 ne se corrigent jamais : ils datent, on ajoute une mesure, on ne remplace pas.

Ce qui n'est pas une déviation et ne s'inscrit pas : un détail que la section laisse ouvert (« à mesurer »), le choix d'une valeur entre deux jetons existants, l'ordre interne des commits d'un lot.

### 13.6 Ce que la coordinatrice vérifie à chaque train

Dix points, tous mesurables, dans cet ordre ; un seul rouge arrête le train.

| N° | Point | Mesure | Attendu |
| --- | --- | --- | --- |
| 1 | Le lot est un lot du §12 et ses fichiers sont les siens | `git diff --stat <base>..<tête>` contre la liste du lot | aucun fichier hors liste ; `App.jsx` seulement avec le jeton |
| 2 | Les épingles tiennent | `wc -l src/legacy/App.jsx src/styles.js` ; sha du texte de `styles.js` | 22 520 / 21 440, texte de `styles.js` inchangé — ou le banc d'épingle révisé dans le même commit avec son entrée au registre |
| 3 | La chaîne est gelée | `ls src/styles/*.js \| wc -l` ; octets de `qualitaet.js` | 31 ; `qualitaet.js:178` inchangé |
| 4 | Les plafonds ne montent pas | `p2.phasec-premium` (hex 1 742, `!important` 99, dégradés 178), `wortlaut-444` (900 ≤ 135, hex ≤ 3 843) | verts ; si un lot en retire, `DESIGN-PREMIUM.md` et le banc sont dans le même commit |
| 5 | La couche neuve est propre | d26 sur `dist` | 0 hex hors tokens, 0 `[data-theme=dark]` hors tokens, 0 `@media` dans `src/bausteine/**`, compteurs à cliquet en baisse ou égaux |
| 6 | Rien d'aujourd'hui n'a bougé | bancs Q du lot sur `alt`, au code de sortie nu | 0 |
| 7 | La coque neuve tient ce qu'elle enveloppe | les mêmes bancs sur `2026` | 0 (ou le banc révisé est nommé au §10 et au registre) |
| 8 | Le pli, la lumière, les chiffres | Falz, Lumière, Zähler (dès qu'ils existent) | 0 ; « nicht gemessen » écrit tel quel pour une porte qui n'existe pas encore |
| 9 | Le RENDU est complet | 12 lignes, la section citée, les quatre planches 1440 / 390 × clair / sombre, « Abweichung : keine » ou l'entrée du registre | présent ; une planche manquante = BLOQUÉ, pas un train |
| 10 | Le poids | `npm run build` ; à partir de L14 `ma-boot-bank.mjs` | vert ; ≤ 600 Ko gz au premier clic MA, ou « ne monte pas » avant L14 |

Et deux points de conduite, non mesurables mais tenus : une seule question au propriétaire à la fois, avec sa recommandation (forme du §14) ; aucune pose sur l'intégration d'un lot de vague 2 avant le mot du propriétaire sur la vitrine.

## 14 Les questions au propriétaire (die Fragen an den Inhaber)

Dix-sept questions, dans la forme que tu as acceptée le 07.10 (clause 417 : « 1A 2B 3A … »). Chacune porte une recommandation et son coût ; chacune a un défaut : **si tu ne réponds pas, le défaut s'applique** et le lot concerné est codé ainsi. Un mot par réponse suffit : « d'accord », ou « d'accord sauf Q7 B, Q11 B ».

**Q1 — La bande du Ressort : une Leiste de 56 px ou la scène pleine sur chaque écran ?**

Mesuré : la bande occupe ≈ 240 px au bureau et ≈ 150 px au téléphone sur chaque écran du Ressort (Fuhrpark : 383 px, 11 tuiles sur trois rangées) ; Leistungsnachweise ≈ 700 px avant la première donnée, Wochenplan 2 120 px avant la première case (§1.2, §5). Dans les deux cas la scène pleine reste sur la page du Ressort (§3.3).

| Option | Ce que tu vois | Coût | Mot du propriétaire qui plaide |
| --- | --- | --- | --- |
| **A (défaut)** Ressort-Leiste bleu nuit 56 px (48 au téléphone) sous la Kopfleiste : « ‹ Disposition » + tous les modules en pastilles de texte, l'active en or ; la scène pleine sur UNE page par Ressort ; réglage Mein Konto « Ressortband : Leiste (Standard) · volle Szene » | Le contenu commence à 112 px ; un clic passe d'un module à l'autre ; la scène ne se répète plus | moyen (L4) | 03.11 « la même bande montre tous ses modules, un clic passe de l'un à l'autre » ; 01.11 « il doit pouvoir voir tout son plan d'un coup d'œil, ne pas trop scroller » ; 03.11 « il ne doit plus y avoir trop de menus à cliquer » |
| **B** La scène pleine (icône 56, titre 26, phrase, tuiles) sur chaque écran du Ressort, redessinée sur navy, un seul bleu nuit par écran | Comme aujourd'hui, plus propre ; ≈ 240 px avant le contenu sur 69 écrans | petit (L4, moins à faire) | 03.11 « en tête de chacun de ses écrans » |

Défaut A : la lettre du 03.11 (« tous ses modules », « un clic ») est tenue par la Leiste ; la scène ne disparaît pas, elle a une page et un réglage. Sans réponse : A.

**Q2 — Les modules sous le Ressort, dans la barre et le tiroir : dépliés ou non ?**

| Option | Ce que tu vois | Coût | Mot du propriétaire qui plaide |
| --- | --- | --- | --- |
| **A (défaut)** Non : la barre montre les Ressorts seuls (8 à 18 lignes selon le profil) ; les modules sont dans la Ressort-Leiste | Une barre courte ; deux clics pour atteindre un module depuis un autre Ressort (Ressort, puis module) | petit | 03.11 « rien que les Zentralen ont le droit d'y être » (lecture stricte) |
| **B** Oui : le Ressort ouvert déplie ses modules en lignes de 36 px indentées, dans la barre et le tiroir ; les autres Ressorts restent repliés | Un clic de moins ; la barre s'allonge (Disposition : 7 modules, + 252 px) ; les 68 boutons `NAVG` déjà dans le DOM changent de lecture, pas de contenu | petit à moyen (L4) | 03.11 « tout ce qui est sur la barre de navigation doit être soit inclus dans une Zentrale, soit être une Zentrale lui-même » (lecture souple : un module « inclus » peut se lire sous sa Zentrale) |

Défaut A : la lecture stricte est la plus sûre face au mot « rien que » ; B ne retire rien et peut venir après sans défaire A. Sans réponse : A.

**Q3 — Le titre au téléphone : ellipse avec `title`, ou deux lignes sans coupure ?**

Mesuré : « Koordinati / on », « Entscheidu / ngen », « Mitteilunge / n » coupés en milieu de mot sur les planches M01-M17. Largeur restant au titre à 390 px : 390 − 44 (☰) − 3 × 44 (loupe, cloche, compte) − marges ≈ 190 px, à mesurer.

| Option | Ce que tu vois | Coût | Mot du propriétaire qui plaide |
| --- | --- | --- | --- |
| **A (défaut)** Une ligne : le titre descend au cran `--fs-md`, puis s'ellipse ; le mot entier dans le `title` et dans le fil « ‹ Disposition » | La Kopfleiste reste à 56 px ; « Leistungsnachweise » se lit « Leistungsnach… », entier au survol / appui long | petit (L4) | 03.11 « les écritures débordent le cadre » ; règle 2.4 bis « on s'ellipse avec un title, ou on passe à la ligne sans » |
| **B** Deux lignes, coupure au mot seulement, jamais dans un mot | Tout se lit ; la Kopfleiste passe à 76 px quand le titre est long (contredit « 56 px, jamais sur deux lignes », §3.2) | petit (L4), mais le banc `agenten-responsive-shell` (Kopfleiste 56) est révisé | 270 ③ « pas d'ellipse » |

Défaut A : 270 ③ visait la coupure muette ; la coupure en milieu de mot d'aujourd'hui est pire que l'ellipse avec son `title`. Sans réponse : A.

**Q4 — La barre du pouce : combien de cases, et où va le J ?**

Mesuré : aujourd'hui deux cases + « Mehr » à ≤ 430 px seulement, rien entre 431 et 1020 ; le J flottant chevauche la barre (planche M05).

Q4a, les cases :

| Option | Ce que tu vois | Coût | Mot du propriétaire qui plaide |
| --- | --- | --- | --- |
| **A (défaut)** Quatre cases + « Mehr » (Lage, écran de départ du métier, Mitteilungen, l'écran courant ou le Ressort le plus utilisé), ≤ 820 px, règle déclarée dans `schale/mobbar.js`, jamais recalculée sous le pouce | Une barre qui sert : 4 destinations stables | moyen (L4 ; `mobbar.js` existe, non branché) | 08.10 « en bas c'est moche et surchargé » (la refaire) ; 453 « intuitive », « consistante » |
| **B** Deux cases + « Mehr », redessinées | Comme aujourd'hui, plus propre | petit | 07.10 (8A) « barre du bas inchangée » |

Q4b, le J :

| Option | Ce que tu vois | Coût | Mot du propriétaire qui plaide |
| --- | --- | --- | --- |
| **A (défaut)** Flottant, à droite, AU-DESSUS de la barre (`bottom` = barre + 12 px), avec son compteur | Plus jamais sur la barre ; la bande « Josan denkt mit » reste en bas de page | petit | 01.11 « Josan ne doit jamais être en début de page. Jamais » (il reste en bas, visible) |
| **B** Une case de la barre | Cinq cases + « Mehr » : chaque case passe sous 44 px de large à 360 px, à mesurer | petit | — |
| **C** Dans la Kopfleiste, à côté de la cloche | Josan en haut de l'écran : contre 556 | petit | — (contre 01.11) |

Défaut A/A : 8A disait « inchangée » quand elle avait deux cases par défaut d'usage mesuré ; quatre cases ne changent pas sa nature (des écrans + « Mehr »), seulement son utilité. Sans réponse : A/A.

**Q5 — Le Kasten incomplet : fond pâle + liseré, liseré seul, ou fond plein ?**

Mesuré : aujourd'hui `--bordeauxPale` + `inset` (fond pâle + liseré) ; 15 Schichten unvollständig sur KW 45.

| Option | Ce que tu vois | Coût | Mot du propriétaire qui plaide |
| --- | --- | --- | --- |
| **A (défaut)** Fond pâle `--st-gefahr-fl` + liseré gauche 3 px bordeaux + pastille « 2 fehlt » | Comme aujourd'hui ; lisible en Übersicht ; le bordeaux reste rare parce qu'il n'y a que trois états | petit (L6) | 06.10 (374) « rouge foncé » ; concept 374 §6 « sur toute la case » ; 400 / 406 « une marque fine » (les deux tenus) |
| **B** Liseré 3 px + pastille seulement, fond blanc | Plus calme ; en Übersicht (56 px) la case incomplète se distingue moins | petit | 03.11 « très peu de couleurs » |
| **C** Fond plein bordeaux, texte ivoire | 15 blocs sombres sur la grille ; contraste des 11 px à mesurer | petit | 374 « rouge foncé » (lettre) |

Défaut A : c'est ce que la case fait aujourd'hui et ce que les deux clauses demandent ensemble. Sans réponse : A.

**Q6 — La hauteur du Kasten : naturelle plafonnée par Spur, ou fixe par densité ?**

Mesuré : hauteur fixe 150 / 122 / 64 px aujourd'hui ; `overflow: hidden` (`styles.js:15044`) coupe l'équipe en silence à partir de la septième personne.

| Option | Ce que tu vois | Coût | Mot du propriétaire qui plaide |
| --- | --- | --- | --- |
| **A (défaut)** Hauteur naturelle, plafonnée par densité (`--wm-karte-max`), sous-grille par Spur : toutes les Früh d'une ligne ont la même hauteur, toutes les Nacht aussi ; au-delà « + 4 weitere » cliquable | Des lignes de hauteurs différentes (6 MA plus haut que 2 MA) ; personne n'est coupé ; la Nacht du mardi à la hauteur de la Nacht du lundi | moyen (L6 ; repli `align-items: stretch` sans sous-grille) | 374 « c'est très très important de garder cet alignement » ; « jamais un zéro inventé » (une personne coupée est un zéro) |
| **B** Fixe par densité, comme aujourd'hui, avec « + n » quand ça déborde | Toutes les cases de la même hauteur partout ; « + n » dès la 4e personne en Normal | petit | 399 / 406 « toutes les miniatures ont la MÊME hauteur » (lettre) |

Défaut A : la même hauteur par Spur et par ligne tient l'alignement de 374 sans couper personne ; B oblige à déplier presque chaque case pleine. Sans réponse : A.

**Q7 — Les analyses du Wochenplan au bureau : une Werkbank à droite, ou des pastilles repliées au-dessus ?**

Mesuré : 13 analyses (`DISPO_FALTEN`) au-dessus du plan, 2 120 px avant la première case ; à 1440 px avec Werkbank 300 et rail 72 : 836 px pour sept jours, 119 px par colonne (§5.2). Au téléphone la question ne se pose pas : les Falten restent après la grille (474).

| Option | Ce que tu vois | Coût | Mot du propriétaire qui plaide |
| --- | --- | --- | --- |
| **A (défaut)** Werkbank : colonne de 320 / 300 px à droite, 13 lignes de 44 px avec nom et chiffre, un panneau ouvert à la fois, épingle ; la barre latérale passe au rail de 72 px sous 1600 ; Josan dernière ligne ; Instrumentenzeile de 36 px au-dessus de la grille | Le plan entier reste visible pendant qu'on lit une analyse ; première case à ≈ 280 px | moyen à grand (L7 : mode `werkbank` de `DispoFalten.jsx`, drapeau, banc 474 révisé) | 04.11 « tous les écrans doivent bien s'élargir et bien prendre la largeur » ; 03.11 « menus ultra détaillés, pas contractés » (chaque analyse nommée, chiffrée) |
| **B** Pastilles repliées (une rangée de 36 px) au-dessus de la grille ; une pastille ouvre son panneau sous la rangée | Première case à ≈ 300 px fermé ; chaque consultation repousse le plan de la hauteur du panneau | petit à moyen | 338 / 343 / 344 (plus anciennes : les panneaux au-dessus) |

Défaut A : au bureau l'écran est large et le plan est haut ; B repousse le plan à chaque lecture. Sans réponse : A.

**Q8 — Une tête bleu nuit sur la Schichtkarte du Mitarbeiter ?**

Mesuré : le « Billet » à tête navy a été construit le 01.11 et reverté le même jour ; le Plan MA montre jusqu'à 6 cartes de Schicht par semaine.

| Option | Ce que tu vois | Coût | Mot du propriétaire qui plaide |
| --- | --- | --- | --- |
| **A (défaut)** Non : carte blanche à haarlinie, liseré d'état 3 px, heure + Spur en première ligne ; la seule scène navy de Heute est la tête MA | Une scène bleu nuit par écran ; la carte rouge « Nächste Schicht » reste la seule masse colorée | petit (L12) | 01.11 « Heldenkarte wieder rot », « en vertical c'était mieux » (ce qu'il a gardé) ; §8 « une scène bleu nuit par écran » |
| **B** Oui : tête navy de 44 px (heure, Spur en or de nuit) sur chaque carte | Six masses navy sur Plan ; exception à inscrire au banc Lumière | petit | — (le Billet du 01.11, reverté) |

Défaut A : le propriétaire a défait B le jour même. Sans réponse : A.

**Q9 — L'invitation Push du Mitarbeiter : en fin de page, en Blatt après le premier geste, ou inchangée ?**

Mesuré : la bannière Push est le 4e des 12 blocs de Heute (3 447 px).

| Option | Ce que tu vois | Coût | Mot du propriétaire qui plaide |
| --- | --- | --- | --- |
| **A (défaut)** En DERNIER sur Heute, après « Abweichung melden » ; même texte, même geste | Heute commence par la Schicht et « Jetzt zu tun » ; l'invitation reste visible pour qui descend | petit (L12) | 03.11 « même l'app Mitarbeiter sur mobile est trop touffue » ; 453 « rassurante » |
| **B** Un Blatt (feuille du bas) une seule fois, après le premier Bestätigen réussi, mémorisé par appareil ; plus de bannière | Rien sur Heute ; une demande au bon moment | moyen (L12 : logique + mémoire `josan:ma:push-angeboten`) | 453 « guidée », « contextuelle » |
| **C** Inchangée (4e bloc) | Comme aujourd'hui | 0 | — |

Défaut A : rien de nouveau à écrire, l'ordre seul change ; B peut venir après A. Sans réponse : A.

**Q10 — Saisir l'Ist-Zeit depuis l'onglet Stunden ?**

| Option | Ce que tu vois | Coût | Mot du propriétaire qui plaide |
| --- | --- | --- | --- |
| **A (défaut)** Non : Stunden reste LECTURE (chiffre d'abord, semaines en lignes de 52 px) ; la saisie reste dans la Schichtkarte, niveau 2 « Zeiten erfassen », et dans la phase Danach | Un seul endroit pour écrire ses heures | 0 | clause 303 ⑳ (Stunden = lecture) |
| **B** Oui : sur chaque ligne de semaine un ghost « Zeiten erfassen » qui ouvre le même Blatt que la carte (même porte d'écriture, aucune neuve) | Deux chemins vers la même saisie | petit à moyen (L13) ; rouvre 303 | 11.08 « plus de clic en silence » (le chiffre cliqué mène à sa saisie) |

Défaut A : 303 est un ordre écrit ; B ne se code que sur un nouveau mot. Sans réponse : A.

**Q11 — Un verset du jour à l'écran ?**

Rejeté le 03.11 par la coordination ; aucun mot du propriétaire ne l'a demandé pour l'écran. Son mot du 03.11 : « N'oublie pas que c'est une application consacrée au Seigneur Jésus-Christ ». Invariant 446 : rien de religieux à l'écran sans son mot.

| Option | Ce que tu vois | Coût | Mot du propriétaire qui plaide |
| --- | --- | --- | --- |
| **A (défaut)** Non | Rien de plus | 0 | 446 (rien sans son mot) |
| **B** Oui : une ligne de 13 px sous la salutation (Lage, Heute MA), Lutherbibel 1912, désactivable dans Mein Konto | Une ligne de texte ; un fichier de 365 versets (poids à mesurer) | petit (L10, L12) | 03.11 « consacrée au Seigneur Jésus-Christ » |
| **C** Seulement au Feierabend, en un mot de bénédiction dans l'okrow | Une ligne, le soir | petit (L10) | idem |

Défaut A : la décision du 03.11 tient jusqu'à un mot contraire. Sans réponse : A.

**Q12 — `MaSchlank` allumé en production ?**

Mesuré : boot MA 14,4 s à froid (28.10), 2,1 Mo gz, 5,26 s à 390 px (audit K4, 30.10) ; prod 01.11 « 12-20 s » ; `MaSchlank` mesuré à 2,2 s. La décision #20 est à rouvrir : son motif est à relire avant d'allumer.

| Option | Ce que tu vois | Coût | Mot du propriétaire qui plaide |
| --- | --- | --- | --- |
| **A (défaut)** Oui, dès que le banc `ma-boot-bank.mjs` confirme la mesure sur la build du train, et après relecture du motif de #20 | Le Mitarbeiter voit son Heute en quelques secondes | petit (drapeau ; L14 pour le reste) | 16.10 « la main qui travaille retient le rechargement » ; 453 « rapide » |
| **B** Non : attendre L14 (chunks par Ressort, feuille legacy hors du JS) | Rien ne change avant la vague 2 | 0 | — |

Défaut A : le chiffre est mesuré, pas supposé ; la relecture de #20 est la condition. Sans réponse : A.

**Q13 — La cloche compte les devoirs (or) et les infos (gris) à part ?**

Mesuré : cloche 67, bouton J 18 / 24 / 47, barre 21 / 9 / 3 / 4 / 12 / 1 / 25 pour les mêmes faits (§1.2).

| Option | Ce que tu vois | Coût | Mot du propriétaire qui plaide |
| --- | --- | --- | --- |
| **A (défaut)** Deux onglets « Zu erledigen (n) · Infos (m) » ; la pastille de la cloche = n en or ; l'infobulle montre les deux ; la classification lit `notifications/logic.js aktionenFuer` (une notification qui sait bestätigen / ablehnen / snooze / antworten est un devoir), aucune règle neuve | Un chiffre qui dit ce qui m'attend, un autre ce que je peux lire | moyen (L11) | 453 « smart », « prédictive » ; « jamais un zéro inventé » (les sources hors file gardent leur chiffre, en Herkunft) |
| **B** Un seul compte, comme aujourd'hui | 67 | 0 | — |

Défaut A. Sans réponse : A.

**Q14 — Le glisser-déposer dans le Wochenplan : plus tard, jamais, ou dans le socle ?**

| Option | Ce que tu vois | Coût | Mot du propriétaire qui plaide |
| --- | --- | --- | --- |
| **A (défaut)** Plus tard : lot facultatif L29, après L6-L8 bancés, avec aperçu fantôme, refus expliqué avant d'écrire, Rückgängig 10 s, jamais au téléphone sans test à 390 | Rien dans la vitrine ; le tiroir, le clavier, la feuille Duplizieren et « ⧉ Übernehmen » couvrent les mêmes tâches en deux gestes | grand, plus tard | 374 « dupliquer complètement » (déjà couvert) ; 16.10 « la main qui travaille retient le rechargement » (aucune écriture involontaire) |
| **B** Jamais | idem, sans L29 | 0 | — |
| **C** Dans le socle (L6) | Glisser une personne vers une case ; risque d'écriture involontaire sur un plan de paie ; conflit avec le défilement horizontal de 348 au téléphone | grand, maintenant | — |

Défaut A. Sans réponse : A.

**Q15 — Un réglage de densité global (Dichte-Schalter) dans Mein Konto ?**

| Option | Ce que tu vois | Coût | Mot du propriétaire qui plaide |
| --- | --- | --- | --- |
| **A (défaut)** Non : la densité reste propre au Wochenplan (Übersicht / Normal / Detail) ; le zoom de la barre latérale (« − 100 % + ») reste le réglage global | Pas de réglage de plus à retenir | 0 | 453 « cohérence absolue » ; §5.6 « deux réglages concurrents seraient le contraire de cohérence absolue » |
| **B** Oui : « Dichte : Kompakt · Standard », bureau seulement (au téléphone les cibles de 44 px interdisent le compact) ; `Zeile` 56 → 48, `Tafel` 48 → 40, `Kennzahl` 72 → 60 | Plus de lignes par écran pour Lohn et LN | moyen (jeton `--dichte` dans les Bausteine, bancs 44 px) | 453 « personnalisable » ; 08.10 « je trouve le menu mobile trop serré » (contre le compact au téléphone) |

Défaut A. Sans réponse : A.

**Q16 — La page du Ressort (Ressortseite) dans le lot de la coque (L4) ?**

| Option | Ce que tu vois | Coût | Mot du propriétaire qui plaide |
| --- | --- | --- | --- |
| **A (défaut)** Oui, minimale : la scène pleine (icône 56, titre 26, phrase, tuiles des modules avec compteurs) sur une page par Ressort, `/ressort/<id>` ; les faits ouverts, les chiffres et les trois dernières choses viennent en vague 2 après L9 | La scène d'aujourd'hui a un lieu dès la vitrine ; un clic sur le Ressort dans la barre l'ouvre | moyen (L4) | 03.11 « crée une Kraftstoff-Zentrale… regrouper les modules séparés en une centrale » ; « la même bande montre tous ses modules en cartes » |
| **B** Complète dans L4 (avec la Lage du Ressort) | Plus riche tout de suite ; L4 attend L9 (Arbeitsvorrat) | grand | — |
| **C** Pas de Ressortseite : le Ressort ouvre son premier module, comme aujourd'hui | La scène pleine n'a plus de lieu : la Leiste seule porte les modules (régression de forme sur le mot du 03.11) | petit | — |

Défaut A. Sans réponse : A.

**Q17 — Le drapeau `josan.schale` : qui bascule, et quand ?**

| Option | Ce que tu vois | Coût | Mot du propriétaire qui plaide |
| --- | --- | --- | --- |
| **A (défaut)** Vitrine (Lage + Wochenplan + un Ressort) sur TON téléphone par `?schale=2026`, puis ton bureau, puis la bascule par défaut pour tous (L30) avec le réglage Mein Konto « Oberfläche : 2026 (Standard) · alt » gardé deux trains | Tu vois un écran complet tôt ; chacun peut revenir à l'ancienne coque pendant deux trains | petit (le drapeau par appareil est dans L4) | 05.11 « c'est moi qui ai fait ce qui est là, va dans le même sens » ; 05.11 « ça ne vaut pas la peine » (la vitrine est la réponse) ; « non régressif » |
| **B** Tous d'un coup à L30, sans vitrine | Personne ne voit rien avant la fin de la vague 2 | 0 | — |
| **C** Par profil : les Mitarbeiter d'abord (L12-L14), le bureau après | Deux coques en production pendant la vague 2 ; le drapeau lit le rôle en plus de l'appareil | moyen | 03.11 « tout le profil du Mitarbeiter haut de gamme » |

Défaut A. Sans réponse : A.

### 14.1 Réponses par défaut (pour répondre « d'accord sauf Q… »)

1. Q1 A — Ressort-Leiste 56 / 48 px, scène pleine sur la page du Ressort, réglage « volle Szene » dans Mein Konto.
2. Q2 A — Pas de modules dépliés dans la barre ni le tiroir (« rien que les Zentralen »).
3. Q3 A — Titre téléphone sur une ligne, réduit puis ellipsé avec `title`.
4. Q4 A/A — Daumenleiste quatre cases + « Mehr » ; J flottant au-dessus de la barre.
5. Q5 A — Kasten incomplet : fond pâle + liseré bordeaux + pastille, comme aujourd'hui.
6. Q6 A — Hauteur du Kasten naturelle, plafonnée, alignée par Spur et par ligne.
7. Q7 A — Werkbank à droite au bureau ; Falten après la grille au téléphone (474).
8. Q8 A — Pas de tête bleu nuit sur la Schichtkarte.
9. Q9 A — Invitation Push en dernier sur Heute.
10. Q10 A — Pas de saisie d'Ist-Zeit depuis Stunden (303).
11. Q11 A — Pas de verset du jour.
12. Q12 A — `MaSchlank` en production, après le banc et la relecture de #20.
13. Q13 A — Cloche en deux comptes : « Zu erledigen » (or) et « Infos » (gris).
14. Q14 A — Glisser-déposer en lot facultatif de deuxième vague (L29).
15. Q15 A — Pas de réglage de densité global.
16. Q16 A — Ressortseite minimale dans L4, enrichie après L9.
17. Q17 A — Vitrine sur ton téléphone, puis ton bureau, puis tous (L30), retour possible deux trains.


## 15 Les maquettes (die Entwürfe)

Douze rendus de la maquette HTML (`maquetten/maquetten.html`, tokens P0 clair et sombre, Inter servie localement), capturés à l'échelle 2. Ce sont des dessins, pas des écrans codés : les chiffres y sont ceux de la démo du 05.11.

### bureau-lage

La Lage au bureau (1440 × 900) : la barre aux seuls Ressorts, la salutation première, les quatre portes, Heute im Einsatz, Jetzt erledigen, la bande Josan en bas.

![bureau-lage](./KONZEPT-FRONTEND-REFONTE-2026-11-05/bilder/bureau-lage.png)

### bureau-lage-dunkel

La même Lage en thème sombre : coque #0C1826, contenu sur ses trois paliers, or de nuit.

![bureau-lage-dunkel](./KONZEPT-FRONTEND-REFONTE-2026-11-05/bilder/bureau-lage-dunkel.png)

### bureau-ressort

La page du Ressort Disposition : la seule scène bleu nuit pleine, les sept modules avec leurs compteurs, ce qui compte aujourd'hui, le dernier mouvement du Ressort.

![bureau-ressort](./KONZEPT-FRONTEND-REFONTE-2026-11-05/bilder/bureau-ressort.png)

### bureau-plan

Le Wochenplan au bureau, rail étroit et Werkbank épinglée : Ressort-Leiste bleu nuit, Kopfzeile, Werkzeugleiste en clair, Instrumentenzeile, grille à colonne Baustelle collante, onze commandes visibles, Kasten en quatre zones et trois états.

![bureau-plan](./KONZEPT-FRONTEND-REFONTE-2026-11-05/bilder/bureau-plan.png)

### bureau-plan-dunkel

Le Wochenplan en thème sombre.

![bureau-plan-dunkel](./KONZEPT-FRONTEND-REFONTE-2026-11-05/bilder/bureau-plan-dunkel.png)

### bureau-ln

Un Ressort à un seul module (Leistungsnachweise) : le Kopf de module soudé à 72 px sur bleu nuit, les Kennzahlen, les Bereiche en onglets soulignés d'or, la Tafel.

![bureau-ln](./KONZEPT-FRONTEND-REFONTE-2026-11-05/bilder/bureau-ln.png)

### telefon-lage

La Lage au téléphone (390 × 844) : Kopfleiste d'une ligne, salutation, Nächster Schritt, Daumenleiste à quatre cases plus Mehr, J au-dessus de la barre.

![telefon-lage](./KONZEPT-FRONTEND-REFONTE-2026-11-05/bilder/telefon-lage.png)

### telefon-plan

Le Wochenplan au téléphone : Ressort-Leiste de 48 px, ‹ KW ›, outils en pastilles, sept colonnes avec étiquette collante de 92 px, Falten après la grille.

![telefon-plan](./KONZEPT-FRONTEND-REFONTE-2026-11-05/bilder/telefon-plan.png)

### telefon-lage-dunkel

La Lage téléphone en thème sombre.

![telefon-lage-dunkel](./KONZEPT-FRONTEND-REFONTE-2026-11-05/bilder/telefon-lage-dunkel.png)

### ma-heute

L'app Mitarbeiter, Heute : tête bleu nuit avec date · KW et bouclier Notfall, salutation une seule fois, la carte rouge de la prochaine Schicht, Jetzt zu tun, les sept onglets.

![ma-heute](./KONZEPT-FRONTEND-REFONTE-2026-11-05/bilder/ma-heute.png)

### ma-plan

L'app Mitarbeiter, Plan : Deine Woche collante, la carte de Schicht en quatre zones à la verticale, le tri-état en texte, un seul bouton plein.

![ma-plan](./KONZEPT-FRONTEND-REFONTE-2026-11-05/bilder/ma-plan.png)

### ma-heute-dunkel

Heute en thème sombre.

![ma-heute-dunkel](./KONZEPT-FRONTEND-REFONTE-2026-11-05/bilder/ma-heute-dunkel.png)

## 16 Les annexes (die Anlagen)

Tout est dans `docs/KONZEPT-FRONTEND-REFONTE-2026-11-05/` :

- `ENTSCHEIDUNGEN.md` — la colonne vertébrale des décisions, telle qu'elle a gouverné la rédaction.
- `rapports/` — les dix lectures du front actuel (coque et navigation, feuille et jetons, Wochenplan, app Mitarbeiter, écrans de module, données et performance, formulaires et dialogues, Wortlaut et doctrine, bancs et contraintes, typographie et icônes), chacune avec ses mesures et ses commandes.
- `esquisses/` — les six esquisses indépendantes (le contenu d'abord, la tâche d'abord, le téléphone d'abord, le système, le Wochenplan comme instrument, la chaleur et la lumière).
- `jugements/` — les dix-huit jugements (œil du propriétaire, ingénieur de la maison, utilisateurs sur place) qui ont trié les esquisses.
- `bilder/` — les douze rendus ; `maquetten/` — la maquette HTML qui les produit et son script de rendu.
- `captures/` — un échantillon de l'app actuelle (planches) qui fonde le §1.
