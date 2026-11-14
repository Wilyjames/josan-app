# nav37 — mesures A11Y-TUTO (P99) sur candidat 40 v2 (local, jamais staging/prod, tentatives sortantes : 0)
Mesures brutes : mesures.json (champ `mess`), captures clair dans png/ (sombre aussi dans mesures, non copiées).
## ② Panneau de la cloche, paysage
Sélecteur : `[data-anker="schale-glocke-panel"]`, classe `.nbell-panel` (styles.js l.2462 ; repli téléphone l.2559 `@media(max-width:620px)`).
- 667×375 et 844×390 : au-dessus de 620 px de large → `position:absolute; top:calc(100% + 9px); width:384px`, hauteur 304 px (MA) / 465-473 px (Zentrale) ; le bas du panneau tombe à y=416 (MA) et 526-532 (Zentrale) alors que la fenêtre fait 375 / 390 : il dépasse sous le bord.
- 568×320 et 600×960 : ≤ 620 px → `position:fixed` (top 60, left/right 10), hauteur 192 (568×320, bas à y=252, dans la fenêtre) / 304-521 (600×960, dans la fenêtre).
## ③ Barre du bas cachée
- Zentrale (et teamleiter, même coque `.shell` dans le monde local) : `nav.mobbar.no-print` (enfant de `div.shell`), `display:none` à 568×320, 600×960, 667×375, 844×390 et 1440. La règle qui l'affiche (styles.js l.9830) est sous `@media(max-width:430px)` : la barre n'existe qu'à ≤ 430 px de large. À 568×320 la `nav.side-nav` (barre latérale) n'a que 8 px de haut, à 600×960 elle en fait 587.
- MA : `nav.mx-tabbar[data-anker="ma-tabbar"]` (dans `.maapp`), visible à tous ces formats : position fixed, 60 px de haut, bas = bas de la fenêtre (568×320 : y 260 ; 600×960 : y 900). À 1440 le MA a `aside.mx-side` à la place.
- teamapp (monde propre) : non distingué dans ma graine locale ; le profil teamleiter y ouvre la même coque `.shell`. À mesurer si le monde teamapp est à part (dis-moi son point d'entrée).
## ① Toast « Neue Benachrichtigung » ≥ 1440 dans la Zentrale
PAS FAIT : il faut une notification qui arrive pendant la session (NotificationBell, `.nbell-ruf`, 9 s). Je l'ajoute à la harness ; résultat dans le prochain état. Constat de code seul (non mesuré) : `.nbell-ruf` est en `position:absolute` au bureau.

## ① MESURÉ — toast « Neue Benachrichtigung », Zentrale 1440×900 clair (candidat 40 v2)
Notification insérée pendant la session (monde local), toast `.nbell-ruf[data-anker="schale-glocke-ruf"]` : `position:absolute`, z-index 44, rectangle x=780 y=57 300×54 px.
Recouvre, sous lui : la rangée d'onglets `nav.zentrale-glieder` de `section[data-anker="zentrale.kommunikation"]` — les boutons `button[data-anker="zentrale.kommunikation.antr"].zentrale-glied` et `button[data-anker="zentrale.kommunikation.abwesenheiten"].zentrale-glied.an` (onglet actif) ; à droite le bord de `div.content`. Capture : png/ein-a11y-toast-zentrale-1440-hell.png.
Limites : à 1920 le toast n'est pas apparu dans la fenêtre d'attente de 40 s (aucune mesure à 1920) ; l'écran « dispo » de départ non plus (da:false) — non mesurés, pas de conclusion.

(NB : le dossier png/ a été retiré, les captures montraient un prénom fictif ; mesures.json et mesures-toast.json restent. Le toast 1440 : voir texte ci-dessus.)

## .wis-kopf / fil — Wirtschaft (view « defizit », candidat 40 v2 @5ac1e98bc5, local, 0 sortie) — mesures-wis.json
| largeur | `.nav-faden` | `.wis-kopf` |
|---|---|---|
| 320×640 | x0 y61, 320×55, position static ; deux éléments seulement : « ‹ Controlling » (bouton 44 px) | x22 y256, 276×320, **static** (top:0 z:3 mais pas sticky) |
| 390×844 | 390×55, static ; « ‹ Controlling » 44 px | x22 y256, 346×288, static |
| 1440×900 | 0×0 (le fil n'occupe aucune place dans ce layout) ; liens « ‹ Controlling » 0 px, « Controlling » 24 px | x306 y203, 1108×226, **sticky top:0 z:3** |
Chevauchement fil/kopf : 0 px aux trois largeurs, et après défilement de 400 px (le fil ne bouge pas : static ; le kopf n'est sticky qu'à 1440).
Constat : dans cette vue le fil n'a que DEUX niveaux (« Controlling › Wirtschaft », affiché « ‹ Controlling »), pas trois ; je n'ai pas trouvé de vue où le fil a 3 niveaux dans ma graine locale.
## Abteilung à 320 (MA › Team › Abteilungen › première rangée)
Ouvre le fil « Disposition » : l'en-tête montre « Disposition / Allgemein » sans le mot « Mitglieder » — la coupure « Mitglie-der » n'est PAS reproduite (aucun élément contenant « Mitglie » dans la page, docScroll 320 = pas de débordement). Elle vient d'un autre écran (en-tête d'un groupe avec compteur de membres ?) — dis-moi lequel.

## (c) En-tête de groupe de chat à 320 px — `.tg-kopf` / `.tg-chip` / `.tg-chip-u` (mesures-tg-320.json ; pilote tg-320.pilote.txt)
Méthode : maquette HTML au balisage exact de TeamGruppen.jsx (fenêtre `.modal.tg-fenster > .modal-h > b.tg-fenster-t > span.tg-kopf`, puce `.tg-chip` de la bande) + CSS RÉEL de l'app (`css` de styles.js), Chromium headless-shell 1248, lang="de", 320 et 360 px, clair/sombre, candidat 40 v2 @5ac1e98bc5, 0 sortie. PAS le vrai écran : les groupes passent par des RPC team_gruppe_* que ma graine locale n'a pas semés.
- Place d'image : `GruppenBild` fait **32×32** dans l'en-tête et **36×36** dans la puce (style en ligne, groesse=32/36). Je n'ai trouvé AUCUNE place de 72 px dans TeamGruppen.jsx ni baustellenChat.js (grep « 72 » : rien) — la valeur 72 de l'énoncé n'existe pas dans ce code.
- Largeur utile de `.tg-kopf` à 320 px : fenêtre 304 px → `.tg-kopf` **204 px** (le reste : paddings + bouton ×). À 360 : 244 px. Pas de débordement (scrollWidth = clientWidth ; page 320 = 320).
- Sous-titre `.tg-chip-u` « Unterweisung · 1234 Mitglieder » : **2 lignes à 320** (1 ligne à 360 et pour « Allgemein · 3 »). Coupé entre les mots, pas dans « Mitglieder » dans ma mesure.
- Nom long (80 car.) : 5 lignes à 320 (4 à 360) dans l'en-tête ; « Arbeitssicherheit », « Baustelle » coupés en plein mot (overflow-wrap:break-word). Dans la puce (max 300 px/80vw) : 1 mot coupé (« Hauptbahnhof »).
- « Mitglie-der » : `.tg-kopf-t` et `.tg-chip-t` portent `hyphens:auto` (baustellenChat.js l.80 et .tg-chip-t) et `.tg-chip-u` en hérite : sur un navigateur avec dictionnaire allemand (Chrome Android, Safari), un sous-titre de 2 lignes à 320 px PEUT se couper en « Mitglie-der ». Le Chromium sans interface de ce conteneur n'a pas ce dictionnaire : la coupure à trait d'union n'est donc ni confirmée ni exclue ici. Conséquence possible : `hyphens:manual` (ou none) sur `.tg-chip-u`, à vérifier sur un vrai téléphone.
