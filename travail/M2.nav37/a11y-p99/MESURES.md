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
