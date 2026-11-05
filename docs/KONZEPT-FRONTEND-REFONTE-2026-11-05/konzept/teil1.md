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
