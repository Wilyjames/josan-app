**lentille**: Ingénieur de la maison — faisabilité réelle dans le dépôt (App.jsx 22 520 l., 4 332 fichiers de test / ≈49 600 cas, 3 465 ancres data-anker), risque de régression, coût en lots parallèles, performance.
**esquisse**: « La tâche d'abord » (rapport-entwerfen-aufgabe-zuerst.json) — un objet unique « Arbeitsvorrat » cité par cinq surfaces, carte « Nächster Schritt » en tête de la Lage, geste de règle armé dans la ligne (REGEL_GESTE), cloche Zu erledigen/Infos, feuille Später unique, rythme Morgen/Arbeit/Feierabend, Stapel téléphone, table dense Entscheidungen, rail de Zentrale 56 px, Wochenplan avec rail Analyse replié ; 22 propositions.

## notes
**fidelite_proprietaire**: 7
**non_regression**: 6
**impact**: 8
**faisabilite**: 6
**coherence**: 8

## a_garder

### [1]
**idee**: P1 · « Arbeitsvorrat » — un module pur src/lib/smart/vorrat.js calculé une fois par tic et cité par salutation, portes, barre latérale, cloche, J ; plus une « Zähler-Bank » qui rougit si deux surfaces impriment deux nombres pour un fait.
**pourquoi**: Vérifié sur pièces : d-lage.png montre bien 5 · 33 · 24 · 55 · 67 · 8 pour « combien m'attend » ; le code confirme trois sources (startTag.js l.110-137 dispoErledigen lit bestaetigung/lnOffen/antraegeOffen/ungelesen alors que son commentaire promet « dieselbe wie das Abzeichen des Menüs » ; Lage.jsx l.233 compte des lignes ; zaehlerFuerMenue l.1349 abStichtag). Le point d'accroche existe déjà : App.jsx l.4578 menueTaktFrage recalcule une signature zaehlerFuerMenue + entscheidungenFuer par minute — le vorrat s'y greffe sans nouveau tic ni re-rendu. Lot isolé (src/lib/smart + __tests__), zéro JSX, zéro droit. C'est le seul « concept repensé » de l'esquisse qui touche vraiment le subconscient : un seul chiffre qu'on finit par croire.

### [2]
**idee**: P2 · carte « Nächster Schritt » en tête de la Lage, invitation push descendue, portes devenues lignes de 56 px avec la première ligne de la file.
**pourquoi**: Mesure juste (première carte à 48 % bureau, 63 % téléphone ; PushEinladung l.241 de Lage.jsx juste sous l'en-tête, servie aux 15 profils). Lage.jsx fait 372 lignes dans src/modules/smart, enveloppé par <MinutenTakt> (App.jsx l.5683) : la carte est un composant frère, les ancres start.* restent, les bancs r3638-startseite-warm et design-0311/lage-real se reprennent. Coût réel : petit-moyen, une fenêtre. Mais le geste or de la carte doit d'abord être « Öffnen → ancre », pas un geste d'écriture (voir P3 rejeté en l'état).

### [3]
**idee**: P21 · la bande de la Zentrale pleine à l'arrivée, rail collé de 56 px après défilement, « ⌄ » redéploie.
**pourquoi**: 302 px sur 900 (d-plan) est confirmé sur D06 (Datencenter, Notation : la bande à 7 tuiles occupe un tiers). ZentraleBand.jsx = 50 lignes, data-kompakt existe déjà pour EIGENER_KOPF (zentralen.js l.225) ; un IntersectionObserver + une classe dans src/styles/zentraleV2.js suffit, zentralen.js intouché, mêmes glieder, mêmes go. Répond directement à « ne pas trop scroller » sans contredire « rien que les Zentralen ». Petit lot, un fichier + une couche de style.

### [4]
**idee**: P8 · les portes mènent à la ligne : {view, anker, id}, défilement, anneau or qui respire une fois, focus sur le geste, fil d'Ariane avec la chose ouverte.
**pourquoi**: zielMitAnker existe (koordination/sichten.js, importé par kompass.js l.49), ZentraleBand fait déjà scrollIntoView (l.21), 3 465 ancres sont posées. C'est de la navigation pure (N1/N2), réutilise l'infrastructure LAUF 4 au lieu de la contourner, aucune écriture. Coût petit, impact fort au quotidien (Bestätigungen 2 671 px et on cherche Timon).

### [5]
**idee**: P7 · SpaeterBlatt — une seule feuille motivée pour Später / Vertagen / Erinnerung / Frist verlegen, retour anticipé visible (« Zurück : der Sachverhalt hat sich geändert »).
**pourquoi**: AUFSCHUB_ART, faktAbdruck (l.249), faktHatSichGeaendert (l.285) existent dans kompass.js ; les données ne changent pas, seule la forme s'unifie. Rend visible une mécanique déjà payée et respecte « le refus s'explique ». Un composant dans src/modules/smart/components, appelé par la cloche (erinnerungMarkieren, logic.js l.374) et les todos. Petit lot.

### [6]
**idee**: P5 · règle de maison « ≤ 1 .btn-prim par région data-anker, jamais deux adjacents » avec un BANC de comptage, le vert réservé aux états.
**pourquoi**: Sur pièces : d-entscheidungen 5 boutons égaux, GfCockpit 4 « Öffnen » or empilés, ma-heute 3 or ; .btn-prim apparaît 103 fois dans styles.js. Un banc DOM par écran (jsdom sur les 69 vues × 15 profils) est exactement le type de garde que la maison sait écrire (31 000+ bancs). Mais à faire en DERNIER lot, module par module, car il touche les 48 modules et entre en conflit avec toutes les autres fenêtres.

### [7]
**idee**: P4 · cloche à deux onglets « Zu erledigen (n) / Infos (m) », hauteur fixe + défilement intérieur, zone unique des toasts bas-centre avec marge droite 88 px.
**pourquoi**: Le chevauchement toast/J est mesuré (p-lohn) ; .toast est défini 3 fois dans styles.js (l.172, 1331, 5558) — une couche unique corrige la zone. NotificationBell.jsx = 302 lignes, handleAktion existe (l.142-160). GARDER le panneau et la zone des toasts ; le changement de SENS de la pastille (devoirs au lieu de non-lus) est à faire en deuxième temps, derrière l'infobulle double, car zaehleUngelesen est documenté « l'unique autorité de cette règle » (logic.js l.459) avec bancs n191/agenten-r17.

### [8]
**idee**: P9 · pastille bordeaux seulement si un fait « rot », point or 6 px devant la Zentrale du prochain pas, sinon pilule encre douce.
**pourquoi**: Sur D01/D06, 8 pastilles bordeaux identiques pour 1 et 21 : aucune hiérarchie. gruppenZaehler (App.jsx l.5296/5356) rend déjà la somme ; il ne manque qu'un drapeau rot dans le retour de zaehlerFuerMenue et une classe. Mêmes entrées, même ordre (n°60). Coût petit, et c'est l'un des rares points de l'esquisse qui améliore l'ESTHÉTIQUE (moins de rouge, « très peu de couleurs »).

### [9]
**idee**: P17 · « Nicht gemessen » replié en ligne fantôme de 40 px, dépliable, « — » jamais 0.
**pourquoi**: Le bloc beige de 120 px et le nuage de 22 pastilles sont réels ; replier sans rien retirer respecte « jamais un zéro inventé » et 453 #12. Attention : garder le mot visible dans la ligne repliée (le propriétaire tient à l'honnêteté affichée), pas seulement un chevron.

### [10]
**idee**: P13 · le « Stapel » téléphone : carte Nächster Schritt pleine largeur sous la salutation, compteur 1/24, rail de pastilles des portes — SANS le balayage.
**pourquoi**: m-lage à 63 % et « Jetzt erledigen » à 2 100 px sont vrais ; la forme carte verticale empilée est dans le goût du propriétaire (« en vertical c'était mieux »). La barre du bas reste inchangée (Q8 → A). Le balayage est rejeté (ci-dessous).

### [11]
**idee**: P20 · « Aufgabe 1/24 ‹ › » dans la ligne du fil d'Ariane et un groupe « Nächste Schritte » en tête de la loupe Ctrl+K.
**pourquoi**: Pure navigation (N2/N3), favoris et G+lettre inchangés, répond à « navigation très poussée » (07.10). Petit lot dans la coque, une fois le vorrat livré.

## a_rejeter

### [1]
**idee**: P3 · REGEL_GESTE en entier — geste d'ÉCRITURE inline depuis la carte Nächster Schritt, les portes, Deine Aufgaben, la cloche, la bande Josan, la table Entscheidungen et le MA « Jetzt zu tun » (12 règles → Erinnern, Genehmigen, Freigeben 24,80 €, Annehmen, Ausgabe buchen, Zuordnen…).
**pourquoi**: C'est le lot le plus risqué et il est noté « grand » à tort : il est très grand. Les handlers d'écriture vivent dans la fermeture d'App.jsx (bestätigen, Anträge, Kraftstoff-Freigabe, Material-Ausgabe, Unterkunft-Zuordnung — chacun avec ses gardes, ses RPC et ses toasts) ; les surfaces visées (Lage, cloche, bande, Entscheidungsfeld) ne reçoivent aujourd'hui que des props de LECTURE + onGehZu. Faire passer 12 handlers à 6 surfaces = 12 × 6 points de câblage dans App.jsx, pas zeilenneutral, et chaque geste devient un chemin d'écriture parallèle à l'écran du module (règle n°302 « sans handler pas de bouton », bancs rechte-leben). darfSchreiben n'existe que dans einsatzsteuerung — il n'y a PAS de garde générique sur laquelle s'appuyer. À réduire à : « Öffnen → ancre » partout (P8) + les trois gestes que la cloche exécute DÉJÀ (bestaetigen/ablehnen/snooze via onEntscheidung) ; un geste d'écriture nouveau par trimestre, chacun avec son banc.

### [2]
**idee**: P13 · balayage gauche/droite sur la carte Stapel au téléphone.
**pourquoi**: Le propriétaire n'a jamais demandé de geste de balayage, l'app n'en possède aucun (le Wochenplan téléphone défile horizontalement, clause 348) ; un geste invisible contredit « intuitive, guidée, tolérante » et impose reduced-motion + bancs tactiles neufs. Les boutons restent de toute façon : le balayage n'apporte rien et coûte un risque.

### [3]
**idee**: P22 · déplacer « Frage an Josan » dans la bande du bas et poser des gestes au survol dans chaque Kasten du Wochenplan (« Erinnern », « Team vom Vortag », « ⧉ → nächster Tag »).
**pourquoi**: Le Wochenplan est le cœur du monolithe (clauses 338/343/344/348/374, bancs lot10, S095/S096, horloge-portée) ; le champ Josan et les blocs d'analyse sont du JSX inline dans App.jsx. Le rail « Analyse » replié est faisable en enveloppant les blocs existants (un composant <Aufklapp> autour), mais déplacer le champ et ajouter des gestes de Kasten = réécriture de la grille, régressions quasi certaines sur les bancs 374 (incomplet en rouge foncé, heure vide). Garder seulement : rail Analyse replié + barre d'outils avec un seul or ; le champ Josan reste où il est tant qu'un lot dédié ne le descend pas.

### [4]
**idee**: P19 · okrow vert de 10 minutes quand « le fait se ferme », compté dans le Feierabend.
**pourquoi**: Détecter la fermeture d'un fait exige de conserver l'état précédent du vorrat entre deux tics et de corréler avec le Verlauf — état transitoire dans la coque, re-rendus, et un faux vert dès qu'une source passe « nicht gemessen » (le fait disparaît sans être réglé). Contre « jamais un faux vert ». Remplacer par : la ligne du Verlauf existante (« 139 HEUTE ») citée sans animation.

### [5]
**idee**: P18 · « An … delegieren » avec présence « online » et notification porteuse du geste inline.
**pourquoi**: Nouveau chemin d'écriture (tâche + notification) hors des portes existantes, dépend de P3 ; uebernahmeAufgabe (entscheidungen.js l.1392) existe mais Delegieren passe aujourd'hui par l'écran Entscheidungen. Hors périmètre d'une refonte FRONT non régressive ; à garder pour PLAN-V2 §5.

### [6]
**idee**: P6 · « Tag abschließen » qui écrit une ligne de Verlauf, et Feierabend calculé sur le Verlauf du jour.
**pourquoi**: Écriture nouvelle (même facultative) et lecture du Verlauf complet à chaque tic pour compter erledigt/vertagt — coûteux sur le MA (boot 14 s à froid mesuré, 1,2 Mo geteilt). Garder seulement la fonction pure tagesphase() et les trois TÊTES (brief du matin sur le vorrat, carte, okrow « Alles erledigt » sur vorrat.naechsteFrist) ; pas de compteur du soir tant que le Verlauf n'est pas indexé par jour.

### [7]
**idee**: P1 (partie) · règle nouvelle « nachricht_unbeantwortet » avec ABSCHLUSS_BEDINGUNG pour absorber les non-lus dans la file.
**pourquoi**: C'est une règle métier (entscheidungen.js, 15 règles + Vorschau, bancs du Kompass), pas du front ; la décider dans une refonte visuelle fait entrer les données dans le périmètre. La porte « Nachrichten » garde sa source et la dit en Herkunft — l'esquisse le prévoit elle-même comme repli : en faire la règle.

### [8]
**idee**: P15 (partie) · fenêtre « Willkommen » différée « après le premier devoir vu » et tuiles Anträge en 3 colonnes de 96 px.
**pourquoi**: La fenêtre d'accueil est un onboarding voulu (push, anniversaire) ; en conditionner l'ouverture à un événement de lecture crée un état par appareil difficile à tester et à expliquer. Les 9 tuiles en 96 px : cibles juste au-dessus de 44 px mais le texte à deux lignes (« Sonstiger Antrag ») ne tient pas à 11 px — à vérifier avant d'imposer. Garder l'ordre Heute (rouge d'abord, un seul or) et « Deine Anträge » au premier écran.

## angles_morts
- La BEAUTÉ, qui est la demande n°1 du propriétaire (« tout doit être très beau », « finitions pas raffinées », « grossier et mal aligné », « spectaculaire ») : l'esquisse ne dit rien de l'échelle typographique, des rythmes d'espacement, de l'alignement des colonnes, des cartes, des icônes, des états survol/focus, des ombres — c'est une refonte de l'architecture de l'information, pas du rendu. Elle doit être GREFFÉE sur une esquisse esthétique, pas la remplacer.
- Le mode sombre est traité en une phrase (« mêmes jetons ») alors que le propriétaire veut « tout en dark mode, raffiné et premium » ; aucune planche K01-K03 n'est citée.
- Couverture : 4 écrans sur 69 sont dessinés (Lage, Entscheidungen, Wochenplan, MA Heute) ; les tables, formulaires, modales, Lohn, Fuhrpark, QM, Dokumente (119 ancres, le plus gros module) ne sont pas regardés — la règle 457 « taille fixe + scroll » n'est appliquée qu'à Entscheidungen.
- La barre du bas téléphone, jugée « moche et surchargée » par le propriétaire, est déclarée « inchangée dans sa forme » ; aucune proposition. Et l'empilement bas de l'écran 390 (bande Josan 2 lignes + barre du bas + safe-area + bouton J + zone de toasts) n'est pas mesuré : il peut manger 180 px sur 844.
- Les 15 profils : la carte Nächster Schritt suppose un Schwerpunkt par profil (kompass.js l.148) — rien n'est dit pour Statistiker, Projektmanager, Kraftstoff, Fuhrpark, Material, QM dont la file est souvent vide ou « nicht gemessen » ; la tête de la Lage serait alors un okrow « Alles erledigt » trompeur ou un vide.
- Le Tutorial intégré (58 ancres tutorial.*) et les ancres lues par les recettes LAUF 4 : le risque est nommé (risque 8) mais sans plan — chaque composant nouveau doit annoncer ses ancres avant le lot, et les étapes du Tutorial qui pointent sur « Jetzt erledigen » ou la cloche doivent être réécrites.
- Le chiffrage : « moyen / petit / grand » sans fenêtres ni ordre ; or P1 est un prérequis de P2, P4, P9, P12, P13, P14, P20, P21 (chaîne), et P5 entre en conflit avec toutes les fenêtres. Ordre réaliste : Lot A vorrat.js + Zähler-Bank (pur) → en parallèle sur fichiers disjoints : Lot B Lage/NaechsterSchritt + SpaeterBlatt (modules/smart), Lot C rail de Zentrale (gemeinsam + zentraleV2.js), Lot D cloche/toasts (notifications + couche toast), Lot E Entscheidungsfeld table (koordination), Lot F LageMitarbeiter (MA) → Lot G Wochenplan rail Analyse (App.jsx, SEUL lot sur le monolithe, en série) → Lot H balayage « un seul or » + banc (dernier).
- Le volume de bancs est sous-estimé par le cadrage lui-même : 4 332 fichiers de test, ≈49 600 cas (pas 31 000) ; les bancs qui lisent littéralement « N Punkte warten » ou le chiffre de la cloche (e5-heute-und-antraege-zaehlen-gleich, n191, agenten-r17, r3638-startseite-warm, design-0311) rougiront et doivent être repris sciemment, pas contournés.
- Performance : un VorratProvider au niveau .shell (App.jsx l.5219) qui change d'objet chaque minute re-rend barre latérale + barre du haut + bande + contenu ; il faut découper la valeur du contexte par tranche (jeTuer stable par égalité structurelle, erste séparée) ou s'appuyer sur GemerkterTeil — l'esquisse le nomme (risque 3) sans dire comment.
- Le J et la bande Josan existent déjà pour « le prochain pas de cet écran » (josanZahlHier, beifahrer) ; l'esquisse ajoute une troisième surface (carte Nächster Schritt) qui dit la même chose — à unifier, sinon on recrée la confusion des chiffres qu'on voulait supprimer.
**verdict**: L'esquisse est la plus solide des angles sur le FOND : ses diagnostics sont exacts au pixel et au numéro de ligne (vérifiés : startTag.js l.110-137, Lage.jsx l.233/241, zaehlerFuerMenue l.1349, kompass.js l.73/148/249/285, zentralen.js l.225, App.jsx l.4578/5683), et l'objet « Arbeitsvorrat » + Zähler-Bank est l'idée qui donne enfin à l'app un chiffre auquel on croit — c'est bien « le concept repensé » demandé le 03.11. Elle est en revanche presque muette sur ce que le propriétaire a demandé en premier — la beauté, le raffinement, le sombre premium, l'alignement — et ne couvre que 4 écrans sur 69 : elle doit être greffée sur une esquisse esthétique, pas lui tenir lieu. Sa pièce centrale REGEL_GESTE (écritures inline depuis six surfaces) est irréaliste dans ce dépôt sans garde d'écriture générique et sans toucher App.jsx à des dizaines d'endroits ; réduite à « Öffnen → ancre » + les trois gestes que la cloche sait déjà exécuter, elle devient livrable. À garder tels quels : vorrat pur, carte Nächster Schritt, rail de Zentrale, ancres avec respiration, SpaeterBlatt, pastilles par gravité, nicht gemessen replié, Stapel sans balayage, ‹ › de fil d'Ariane, règle « un seul or » comme banc final ; à rejeter : balayage, gestes de Kasten et champ Josan déplacé dans le Wochenplan, okrow de clôture automatique, délégation avec présence, écriture « Tag abschließen », règle métier nouvelle. Coût réaliste : un lot pur préalable puis cinq fenêtres parallèles sur fichiers disjoints (smart, gemeinsam, notifications, koordination, MA), un seul lot en série sur App.jsx (rail Analyse), et le balayage des boutons or en dernier — à condition de reprendre explicitement les bancs qui lisent les chiffres actuels et de découper le contexte du vorrat par tranche pour ne pas re-rendre la coque chaque minute.