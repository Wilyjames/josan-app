# t-4 MJ-T2 corrigé, tête 37f95c22b0 — REJETÉ (MJ-T3 : ➤ sous le bouton Josan sur téléphone)

## Ce qui est levé
- MJ-T2 : 1024×768, 1280×800, 1440×900, 1920×1080, 768×1024 et paysages verts à l'ouverture, clair et sombre
  (tete.log ; contre-preuve 88a4a3ed5a : 20 rouges sur 28 à l'ouverture, avant.log).
- Ouverture depuis une liste défilée : verte à 1024, 1280, 1440, 390, 320 (LISTE dans tete.log).
- Arrivée de messages : la page ne bouge pas (dScroll 0), la rangée reste visible (MSG).
- ESLint . = 200 (180 + 20) = base ; 0 sur les fichiers touchés.

## MJ-T3 (régression de ce correctif)
Portrait téléphone (320×568, 360×640, 375×667, 390×844, 414×896), clair et sombre : 10 rouges sur 28.
fadenEndeZeigen pose la rangée juste au-dessus de la barre d'onglets ; c'est la place du bouton flottant
Josan (`[data-anker=josan-knopf]`, fixed, z 35). 390×844 : ➤ 329,729–376,777, Josan 330,724–378,772.
Vrai tap (texte saisi, page.mouse.click au centre de ➤) : PAS ENVOYÉ aux 5 tailles, l'écran part sur
« Heute » (tap-5381-390.png). À 1024 et 1280 : ENVOYÉ.
Origine : ce lot. En base (88a4a3ed5a, et la tête), page défilée jusqu'en bas, ➤ est à 519–567 (390×844)
et libre (t2base.mjs) ; le recouvrement n'apparaît qu'avec le placement « au plus juste » du correctif.
Le banc de B.ma2 ne l'a pas vu (cible au centre de ➤ jugée sur la barre seule ?).

Correctif suggéré : dans fadenEndeZeigen (et --ma-tabbar-h), prendre comme bas utile
min(haut de la barre, haut de josan-knopf s'il chevauche la rangée en x), ou réserver la place du
bouton dans .chat-send-row en mobile ; ajouter josan-knopf aux recouvrements du banc + un vrai tap.
