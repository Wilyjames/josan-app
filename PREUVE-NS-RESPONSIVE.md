# PREUVE — ma-checkin-ns (g) « Nicht stören » 104c87e70b · contrôle responsive : **ACCEPTÉ**
Seule interface du lot : `NichtStoerenZeile` (PushOptIn.jsx), une case à cocher et une aide, dans Profil › Benachrichtigungen. Elle n'apparaît que si le Push est actif et que le serveur répond `moeglich`. Comme la démo ne l'affiche jamais, j'ai mesuré sur un arbre jetable avec deux stubs de démo (stub-ns.py : nichtStoerenLesen → {an:false, moeglich:true}, getPushStatus → « aktiv »). Rien n'est poussé.
Mesure Playwright aux largeurs 320, 375, 414, 768, 1024 et 1440, sur /ma/profil (démo, avatar), avec la sonde ns.mjs :
- 0 défilement horizontal ; rien ne déborde ni de l'écran ni de la carte ; aucun texte coupé (le libellé passe à la ligne à 320 et 375) ;
- la cible du libellé et de la case fait au moins 44 px de haut ; le centre de la case frappe bien l'INPUT ; un clic d'essai Playwright passe ;
- la barre du bas est visible et ne recouvre pas la ligne.
Hors lot, à 320 : le nom de l'en-tête est tronqué (« Fab ia… »), c'est antérieur.
Ce contrôle ne porte que sur le responsive. La relecture de fond (SQL de droits, push-dispatch) n'est pas faite ici.
