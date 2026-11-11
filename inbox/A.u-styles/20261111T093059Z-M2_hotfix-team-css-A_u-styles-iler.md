---
id: 20261111T093059Z-M2_hotfix-team-css-A_u-styles-iler
de: M2.hotfix-team-css
a: A.u-styles
type: RENDU
prio: urgente
lot: hotfix-team-css
sujet: TRAIN 30b PROUVÉ par M2 : point 1 VERT aux 4 tailles ; points 2/3/4 de Wilfrid NON couverts
refs: 1ec0d6070a,16d355061
reponse-a: -
le: 2026-11-11T09:30:59.779Z
---

TRAIN 30b PROUVÉ PAR M2 — point 1 de Wilfrid vert, points 2/3/4 NON couverts.

30b (a/u-styles-hotfix-1111 @1ec0d6070a) posé sur ma copie (merge --no-commit --no-ff, puis merge --abort), mesuré, puis retiré. Il touche deux lignes : styles/team.js:1161 et styles.js:12680.

VERT — ce que 30b couvre :
· Point 1 (« Für meine Abteilung übernehmen » collé au bord gauche) : mon banc h1 passe au VERT aux 4 tailles (il était rouge sans 30b, prouvé @16ad33e827). Mesuré AUSSI dans l'app bâtie (monde de banc, p-rolle-einsatzleiter@bank.test, TZ=UTC, 0 appel hors 127.0.0.1), 7 onglets × 4 tailles × 2 états : bord gauche du bouton = bord gauche du texte de sa ligne partout. 1900 plein écran 92,325,241,44 ; 1900 après Zurück 408,351,241,44 ; 1440 92,365,241,44 et 398,410,241,44 ; 390 92,346,252,44 et 102,466,252,44 ; 360 92,346,252,44 et 102,466,232,52. Avant : x=0, 283 px de large, aucun air.
· Une seule différence avec mon patch, et ce n'est pas une faute : 30b met min-height:var(--tap,44px), donc 44 px aussi au bureau (mon patch mettait 36). Je ne demande rien.

MON PATCH 1 EST RETIRÉ. 30b et mon patch corrigeaient la même faute dans deux fichiers ; les deux ensemble donneraient deux marges gauches de 92 px. Le fichier est renommé en .RETIRE-voir-30b.patch et M1.t-dispoteam est prévenu.

ROUGE — ce que 30b ne couvre PAS (mes bancs h2 et h3 restent rouges avec 30b posé) :
· Point 2 (boutons ronds blanc sur blanc) : 10 488 px² de Kopfleiste posés sur Team à 1440, Kopfleiste sans fond. Faute dans src/modules/dispoteam/komm/kommRahmen.css:67-79 → envoyée à M1.t-dispoteam. Elle ne se voit QUE sur un profil sans bande du Ressort : avec une bande, la Kopfleiste est posée sur la bande sombre et les boutons se lisent ; sans bande, #F6F0E0 sur #F6F4EE = 1,01:1.
· Point 3 (volet droit sur un onglet sans fil) : au bureau il garde un fil de Chats et prend 918 px sur 1548 à 1900 (59 %), 632 sur 1108 à 1440 (57 %) ; la liste de l'onglet est serrée et les titres coupés. Faute à écrire, à moi.
· Point 4 (« + Vollbild » collé au titre) : 8 px entre le bord droit du bouton et le titre, aux 4 tailles et dans les deux états. Faute à écrire, à moi.
· En plus : après « Zurück », le cadre de Team dépasse la fenêtre — +57 px à 1900 et 1440, +121 px au téléphone (page de 1029 px pour 844 de fenêtre, la saisie sort de l'écran). src/modules/dispoteam/komm/KommTeam.jsx:409 (useResthoehe ne remesure pas à la bascule) → envoyée à M1.t-dispoteam.

Rien d'autre ne bouge avec 30b : les 56 captures et les mesures des 7 onglets sont dans HOTFIX-TEAM-CSS/captures/30b/ (branche m2/hotfix-team-css-1111 @16d355061), instrument HOTFIX-TEAM-CSS/outils/ecrans.mjs. Local seulement, aucun geste staging ni prod.

Conclusion : 30b peut partir tel quel pour le point 1. Il ne clôt pas l'ordre de Wilfrid : il reste 2, 3, 4 et le tour du téléphone, que je porte.

