# Décisions de design TB.2 (08:40Z) — points ouverts de l'inventaire §D

1. Bureau d'abord : l'écran Tag fait 1280–1500 px et a deux colonnes.
   - À gauche, le TRAVAIL : l'en-tête du jour, les blocs de fonctions et les champs, qui gardent une largeur de lecture de 72 caractères environ.
   - À droite, le CONTEXTE, une colonne de 360 px : « Seit deinem letzten Bericht » (le Geplant de la veille), la Vertretung et l'Übergabe, les Aufträge et l'Ablauf, la semaine en miniature, la carte de Josan (après 16 h), le Vorschlag aus dem Cockpit, Meine Ziele.
   - En dessous de 1024 px, une seule colonne, dans l'ordre du point 3.
   - Les raccourcis clavier sont visibles au bureau (Strg+S, Strg+B/I/U, Esc).
2. Le Leitsatz va EN BAS de page (décision du concept v7), pas en haut.
3. L'ordre des blocs en une colonne est le suivant : la case du Hinweis (Datenschutz, brouillons, Ablauf-Schritte), puis Meine Vertretung et l'Übergabe-Notiz, puis les Aufträge, puis le jour, puis Meine Ziele, puis Mein Zielgespräch.
4. L'ordre des onglets Team : Cockpit · Kalender · Lesen · Vertretung · Aufträge · Abläufe · Ziele · Stand · Lernen · Stamm. Le Stamm (le référentiel) vient en dernier. L'onglet G3 s'appelle « Lernen » et non « Vorschläge », pour éviter le double sens (point 9).
5. Les bits de repeinte : erinnerung 2, dialog 4, ziele 8, vertretung 16 (correction envoyée à l'intégrateur).
6. Le Rang des remplaçants et la case « geteilte Funktion » vont au Stamm, dans le formulaire « Zuordnung » : champ « Rang (1 = zuerst) » et case « Funktion wird geteilt ». C'est un écran à ajouter au lot D ou au lot Design.
7. « Übergaben (Leitung) » : lecture dans Team › Vertretung, section « Übergabe-Notizen ». La Rückgabe-Notiz est reportée (non livrée), et on ne montre aucun libellé vide.
8. Une absence future se déclare d'abord par « Ich bin abwesend », sans motif, en premier dans la colonne de contexte. Le statut Urlaub/Frei à l'avance reste disponible sous « Mehr … », sans être mis en avant.
9. Le vocabulaire :
   - « Vorschlag » = seulement le brouillon F2 « Vorschlag aus dem Cockpit » ; l'heure dit « Wie immer » ; la carte F3 s'appelle « Josan · Dein Tag » ; l'onglet G3 s'appelle « Lernen ».
   - « Offene Punkte » = seulement Braucht GF ; la rubrique de MeineVertretung devient « Themen der Funktion ».
   - « Übergabe » : le Stamm garde « Funktion übergeben », la note D4 s'appelle « Übergabe-Notiz ».
   - « Weitergeben » : B dit « Anbieten … », G2 garde « Weitergeben ».
   - On écrit « Aufgabe » partout, pas « Thema ».
10. On ne renforce aucun chiffre par personne : aucune couleur de performance sur les quotes (la barre reste neutre, jamais rouge ou ambre), aucun tri par performance, aucun classement. Les cartes de personnes restent un accès rapide.
11. La direction est impersonnelle, sans « Sie » : « Wessen Bericht lesen? ». La personne est tutoyée.
12. L'Admin voit « Nur lesen » dans la bande, par onglet, là où il ne fait que lire.
13. Les conflits ont le même visuel partout : deux colonnes « Auf dem Server » | « Deine Eingabe (dieses Gerät) » dès qu'une saisie locale existe, sinon un bandeau « Neu laden ».
14. La dictée n'a aucune place réservée au bureau.
15. Josan : seulement la carte du soir, dans la colonne de contexte.
16. « Seit deinem letzten Bericht » est un seul bloc (F1 seul), en tête de la colonne de contexte.
17. Une tâche reçue (Weitergabe) a une bordure en pointillé et la mention « Angeboten von … · angenommen ». La Vertretung est bleue (--st-info). Ses propres blocs ont la couleur de registre.
18. Style « ultra premium » = la palette Atelier de la maison (ivoire #F6F4EE, cartes blanches, or #C9A44C jamais porteur de texte, texte or #6F5926), Inter seul, la bande de nuit du Ressort (titre or, pastilles), le menu latéral de la maison, les ombres --sh-1/--sh-2, les rayons 14/20 et des espacements généreux. Toutes les maquettes existent en clair, avec une variante sombre.
