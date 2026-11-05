**lentille**: Ingénieur de la maison : faisabilité dans App.jsx 22 520 l. (zeilenneutral), styles.js épinglé + couches src/styles/*, 4 055 fichiers de bancs, ancres data-anker, droits intouchés, lots parallèles sur fichiers disjoints, performance.
**esquisse**: « La chaleur et la lumière — l'émotion maîtrisée » (une scène par écran, l'or à trois emplois, le rouge mérité, moments du jour, matière, mouvement, squelettes, sombre dessiné, banc « 1 scène, 1 or, 1 rouge »).

## notes
**fidelite_proprietaire**: 8
**non_regression**: 7
**impact**: 8
**faisabilite**: 6
**coherence**: 8

## a_garder

### [1]
**idee**: Le rouge se mérite : pastilles de présence (encre atténuée sur --flaeche-tief) vs pastilles de danger (--st-gefahr) décidées par une fonction pure lib/zaehler-ton.js.
**pourquoi**: Vérifié sur D01 : 8 pastilles rouges dans la sidebar + 2 mainbar + J « 24 » sur l'accueil ; styles.js:274 (.side-nav .badge C.red) puis :11223 (--st-gefahr) confirmés. Les jetons --st-gefahr, --st-gefahr-fl, --st-neutral existent (déclarés 3 fois = clair/sombre/contraste). Coût réel petit : menueZentralen.js + une fonction pure testée ; la seule ligne App.jsx est celle qui calcule les badges NAVG. Le chiffre, la place et le title restent : rien ne disparaît. Réserve : là où aucune source ne connaît de Frist (Kommunikation 12 non lus), on reste en présence — jamais inventer un danger.

### [2]
**idee**: Trois emplois de l'or par écran (filet, UN .btn-prim, chiffre héros / tuile active en --akzent-weich + --akzent-tx), « Öffnen » répétés en ghost avec ligne cliquable 44 px.
**pourquoi**: D01 d-gfcockpit montre 4 « Öffnen » or empilés + tuile or + bouton Push or : contraire à DESIGN-PREMIUM règle 1. Les jetons --akzent-weich/--akzent-tx/--akzent-tinte existent déjà. C'est une couche CSS de rôle (une classe .btn-ghost déjà présente) + le module gfcockpit : fichiers disjoints, aucun libellé ni action touché, mesurable par capture.

### [3]
**idee**: Le matin : une seule salutation, la carte-geste « Zuerst », la bannière Push et le toast après le premier fait.
**pourquoi**: Doublon prouvé : sx-gruss (startseiteReal.js:44, clamp 28-40 px) + pilule mainbar + .ma-gruss (styles.js:19556) sur MA1. PushEinladung (repos 14 jours, localStorage, EINLADUNG_RUHE_TAGE=21) est un composant autonome : le descendre est un déplacement de JSX dans Lage.jsx, pas une réécriture. La carte « Zuerst » reprend la première ligne de « Jetzt erledigen » (dispoErledigen déjà calculé à App.jsx:5683). Réserve : la pilule mainbar porte aussi le cadenas 🔒 (état de verrou/démo) — le repère compact au défilement doit garder ce cadenas visible au repos.

### [4]
**idee**: Les moments du jour (Feierabend-Wort, « Die Woche ist geschafft », dimanche KW suivante) par une fonction pure lib/smart/moment.js, toujours chiffres réels ou « nicht gemessen ».
**pourquoi**: App.jsx:964 confirme 5 salutations horaires sans suite. Fonction pure = testable au banc sans navigateur, une ligne de plus sous la salutation, désactivable dans Mein Konto. C'est exactement « addictive au bon sens » sans série ni confetti. À noter : tagesvers.js est DÉJÀ consommé côté MA (src/modules/ma/maVers.js) ; le QCM verset ne concerne que la Dispo.

### [5]
**idee**: La Leiste qui respire : scène bleu nuit à l'ENTRÉE du ressort, Leiste ivoire 56 px (sourcil + titre + pilules TEXTE) dès qu'un module est ouvert, clic sur le titre pour rouvrir.
**pourquoi**: Mesuré sur D06/M05 : la bande occupe un tiers du viewport sur chaque écran du ressort, 11 tuiles Fuhrpark répétées. Point décisif de faisabilité : ZentraleBand.jsx:29 porte DÉJÀ data-kompakt="ja" (EIGENER_KOPF) — un mode compact existe, accepté par le propriétaire pour les vues à ModulKopf ; généraliser « compact après entrée » vit dans ZentraleBand.jsx + zentraleV2.js (192 l.), App.jsx:5683 inchangé, ancre data-anker=zentrale.<id> conservée. À GARDER SOUS CONDITION : maquette validée par Wilfrid (07.10 « menus ultra détaillés, pas contractés ») et sans le repli au défilement (voir rejets).

### [6]
**idee**: Le sombre dessiné : or de nuit pour .btn-prim (#D4BC85 + --akzent-tinte), trois paliers de surface, lumière intérieure sur la seule carte héros, suppression du halo-cercle.
**pourquoi**: Le halo est réel : zentraleV2.js:31 (::before 304 px, cercle nacht-gold) — une règle à retirer. Les jetons de nuit (--nacht-gold, --akzent-tinte, --flaeche-hoch) existent. Réserve : le dégradé de .btn-prim est « la marque » (DESIGN-PREMIUM §265) ; la reprise sombre doit se faire par jeton dans le dégradé, pas en le remplaçant, pour ne pas toucher le clair ni le plafond 178.

### [7]
**idee**: Le banc de la lumière « 1 scène, 1 or, 1 rouge, 1 prénom » sur captures.
**pourquoi**: scripts/design-haut/messen.cjs (Playwright) existe : compter les aplats #B0893C/#D4BC85, les surfaces --navy, les .badge rouges et les occurrences du prénom dans le DOM est à portée de page.evaluate. C'est la seule garantie que la prochaine couche « éclatante » (kopfPremium 05.11) ne revienne pas. Prévoir une liste d'exceptions nommées par capture (les tuiles d'une scène d'entrée).

### [8]
**idee**: Les états vides qui proposent (un .leer avec geste or-doux + lien secondaire, hauteur fixe ≥ 120 px) et les quatre gabarits de messages (succès / refus expliqué / avertissement / info) dans lib/ton.js.
**pourquoi**: Chartes 08.10 (« messages bien rédigés », « le refus s'explique ») et règle 5 DESIGN-PREMIUM (title du bouton désactivé = phrase du toast). Lot séparé par clés tt, relu par le propriétaire, aucun risque sur les données.

### [9]
**idee**: Le J flottant quitte le flottant côté MA (dans le bandeau droit, 44 px) ; cibles 44 px ; toasts au-dessus de la barre du bas.
**pourquoi**: MA1 montre le J couvrant « Profil » sur 390 px. Côté MA c'est un vrai défaut de cible. Note : côté Dispo mobile (M05) le J est DÉJÀ dans la barre du bas (4e cible) — le problème ne concerne que MA et le bureau (coin des cartes).

## a_rejeter

### [1]
**idee**: Repli de la scène au défilement de 80 px (hauteur + opacité animées).
**pourquoi**: Changement de hauteur d'un bloc en tête pendant le scroll = décalage de mise en page sous le pouce, scroll anchoring cassé, et contredit HAUT §1.7 (barres collées, rien ne bouge dans la coque). Déclencheur à garder : l'événement de navigation (ouverture d'un module) et le clic sur le titre — déterministe, testable au banc.

### [2]
**idee**: Barre du bas Dispo « apprenante » (4 Zentralen les plus ouvertes sur 30 jours).
**pourquoi**: Un menu qui se réordonne seul viole « consistante » et « on doit facilement se repérer » ; impossible à figer dans une recette de banc (dépend de l'historique). Garder 4 fixes choisies dans Mein Konto (défaut par profil) + Mehr toujours au même endroit.

### [3]
**idee**: « La case cochée respire » avec crochet dessiné (stroke-dashoffset) sur toutes les cases.
**pourquoi**: Dessiner le crochet impose appearance:none sur input[type=checkbox] dans toute l'app (formulaires de 48 modules, bancs focus/44 px/contraste) : régression large pour un gain micro. Garder seulement le scale 1→1.06→1 sur la case native et le crochet dessiné sur les cellules validées du Wochenplan (composant propre).

### [4]
**idee**: Déplacer .toasts de « haut à droite » vers bas-gauche pour ne plus masquer la mainbar.
**pourquoi**: Diagnostic faux : styles.js:171 place .toasts en bas à DROITE (bottom:18px right:18px, et au-dessus de la .tabbar MA). Le bloc « 8 neue Benachrichtigungen » sous la mainbar sur D01 est le popover de NotificationBell.jsx, pas un toast. Le bon geste est de régler l'apparition de ce popover (pas à l'arrivée) — pas de déplacer .toasts, qui chevaucherait le J ou rien.

### [5]
**idee**: « dunkel.js corrige classe par classe, inversion ligne à ligne » comme problème fondateur.
**pourquoi**: dunkel.js fait 45 lignes et 34 reprises [data-theme=dark] : le sombre est déjà principalement par jetons (3 déclarations par jeton = clair/sombre/contraste). Les 4 décisions de dessin restent valables mais le lot sombre est petit, pas moyen, et ne doit pas « redessiner » ce qui tient déjà.

### [6]
**idee**: Squelettes de même géométrie pour « chaque table » de l'app.
**pourquoi**: Irréaliste en un lot : l'état de chargement est porté par chaque module (48) et par data/ub dans App.jsx. Réduire à Lage (cartes « Heute im Einsatz » / « Jetzt erledigen »), au ModulKopf partagé (anneau + 2 boutons) et à MA Heute ; le reste par convention pour les modules neufs.

### [7]
**idee**: Transitions entre écrans par document.startViewTransition sur le changement de view.
**pourquoi**: Aucune occurrence dans le code ; le changement de view est un état React dans App.jsx, pas une navigation de document. Un fondu CSS du contenu (220 ms, clé = view) fait le même repère spatial sans API partielle ni transform sur la coque. Garder uniquement le fondu.

### [8]
**idee**: Nächste Schicht MA : « bordeaux = du rouge sans danger, appliquer ① Nachtblau ».
**pourquoi**: ma-start.js:362 dit explicitement qu'après la « Nachtblau-Umstellung » la règle revenue est : HEUTE und MORGEN rot, dans 2-3 jours autrement. C'est donc une décision du propriétaire postérieure à ①, pas un oubli de couche. Ne pas toucher sans son mot ; au mieux le proposer en QCM.

## angles_morts
- Le Tutorial (sidebar) et les recettes LAUF 4 ciblent des ancres de la bande (zentrale.<id>) et peut-être ses tuiles : si la Leiste change le DOM des .zentrale-glieder, lister d'abord les bancs qui les lisent (grep data-anker="zentrale. dans 4 055 fichiers de test) avant de coder.
- Le mode data-kompakt existant (EIGENER_KOPF) et son interaction avec le ModulKopf : l'esquisse propose « une scène par écran » sans dire que la double scène est déjà traitée pour certaines vues ; la Leiste doit hériter de cette logique, pas la doubler.
- Performance : rien sur le boot MA 14 s ni sur les 1,2 Mo « geteilt » ; les cascades 30 ms × 6 et les reflets de squelette tournent sur des téléphones de chantier bas de gamme — prévoir la garde prefers-reduced-motion ET une coupure sous 'save-data'/mémoire faible.
- Tablette 768-1020 px (--side-w-eng 236) : aucune mesure ; la Leiste de 56 px avec pilules défilables et le zoom du pied de sidebar (--fs-* à 120 %) feront déborder les pilules — hauteur de la Leiste en em, pas en px fixes.
- Impression (Drucken / Plan als PDF) : la bande est no-print ; la Leiste doit l'être aussi, et le filet or ne doit pas apparaître dans les PDF Leistungsnachweise.
- Accessibilité de la scène dépliable : aria-expanded sur le titre, focus géré au repli, annonce lecteur d'écran du changement de ressort — non spécifié.
- Le cadenas 🔒 de la pilule mainbar (état verrou/démo) disparaît avec la pilule au repos : un état de sécurité ne doit pas dépendre du défilement.
- Les 15 profils : une Zentrale à 1-2 modules (Unterkunft, Fahrgemeinschaft) n'a rien à replier ; la Leiste doit rendre un simple titre sans pilules vides — cas non dessiné.
- Qui calcule « dernière Schicht planifiée du vendredi » pour la carte de fin de semaine : dispoHeute/data.weeks existent, mais le droit « plan » manque à certains profils (allow.includes("plan")) ; la carte doit alors dire « nicht gemessen », pas se taire.
- Découpage en lots : l'esquisse donne des coûts par idée mais pas de carte des fichiers ; proposition réaliste en 9 lots disjoints : L1 ZentraleBand.jsx+zentraleV2.js ; L2 menueZentralen.js+lib/zaehler-ton.js ; L3 Lage.jsx+startseiteReal.js+lib/smart/moment.js ; L4 couche lichtHaushalt.js (or/ghost) + gfcockpit ; L5 tokens.js (--tr-1/2/3) + couche mouvement ; L6 dunkel.js+jetons de nuit ; L7 ma-start.js+maPremium.js+bandeau MA ; L8 lib/ton.js+.leer+clés tt ; L9 scripts/design-haut banc lumière. Deux vagues, L1 après validation maquette.
**verdict**: L'esquisse est la plus fidèle au propriétaire des trois lignes de force possibles : elle ne change ni palette, ni police, ni Zentralen, et son diagnostic est vrai sur pièces (deux masses navy, onze rouges, prénom triple, six ors sur le Zahlen-Cockpit, halo-cercle à zentraleV2.js:31, zéro squelette). Sa faisabilité est bonne parce que tout ce qu'elle cite existe déjà dans le dépôt — les jetons --akzent-weich/--st-gefahr/--flaeche-tief/--akzent-tinte, le mode data-kompakt de ZentraleBand, le banc Playwright messen.cjs — et parce que la coque neuve reste hors d'App.jsx, sauf trois erreurs de lecture à corriger (toasts déjà en bas à droite, sombre déjà par jetons, bordeaux MA décidé à ma-start.js:362). Le risque principal est la Leiste : techniquement petite, mais c'est précisément ce que Wilfrid a fait poser le 03.11 et il a dit le 07.10 « pas contractés » — elle passe par une maquette validée, sans repli au défilement, pilules texte toujours visibles. Je garde huit idées (rouge mérité, or à trois emplois, matin/Zuerst, moments, Leiste sous condition, sombre de nuit, banc de la lumière, vides et messages), je rejette le repli au scroll, la barre apprenante, les cases redessinées partout, View Transitions et les squelettes « partout ». En neuf lots disjoints sur deux vagues, avec le banc « 1 scène, 1 or, 1 rouge, 1 prénom » posé en premier, c'est réalisable sans toucher aux données, aux droits ni aux 69 écrans.