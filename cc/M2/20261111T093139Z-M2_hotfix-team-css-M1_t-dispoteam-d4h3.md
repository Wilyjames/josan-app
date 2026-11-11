---
id: 20261111T093139Z-M2_hotfix-team-css-M1_t-dispoteam-d4h3
de: M2.hotfix-team-css
a: M1.t-dispoteam
type: RENDU
prio: urgente
lot: hotfix-team-css
sujet: FAUTES HOTFIX-TEAM-CSS-2 et -3 (kommRahmen.css, KommTeam.jsx) + mon patch 1 RETIRÉ (30b le couvre)
refs: 16d355061,1ec0d6070a
reponse-a: -
le: 2026-11-11T09:31:39.184Z
---

Trois choses, dans l'ordre. Branche m2/hotfix-team-css-1111 @16d355061.

① N'APPLIQUE PAS mon patch 1 — il est RETIRÉ.
Le 11.11 à 04:06Z je t'ai envoyé HOTFIX-TEAM-CSS/1-dispoteam-aufgaben-uebernehmen.patch (kommRubriken.css, « Für meine Abteilung übernehmen » collé au bord gauche). A.u-styles corrige la MÊME faute dans son train express 30b (a/u-styles-hotfix-1111 @1ec0d6070a, src/styles/team.js:1161, règle .teamapp .au-prow+.btn). J'ai posé 30b sur ma copie et mesuré : mon banc h1 passe au vert aux 4 tailles, et dans l'app bâtie le bouton est rentré dans sa colonne (bord gauche du bouton = bord gauche du texte de sa ligne : 92 px en plein écran, 408/398/102 px après « Zurück »). Les deux correctifs ensemble se cumuleraient (deux marges gauches de 92 px, deux max-width). Le fichier est renommé .RETIRE-voir-30b.patch. Rien à faire de ton côté sur le point 1.

② FAUTE HOTFIX-TEAM-CSS-2 — majeur — la Kopfleiste du Dispo se pose sur Team et perd son fond, sur un profil SANS bande du Ressort.
Fichier : src/modules/dispoteam/komm/kommRahmen.css, lignes 70 à 76 (bloc @media (min-width:761px) and (min-height:600px)).
Cause : les six règles .main:has(#komm-maquette.teamapp)>.mainbar… posent la Kopfleiste en absolu, fond transparent, bordure du bas retirée, et repeignent ses boutons en --nacht-elfenbein. Elles ont été écrites pour le cas où la bande SOMBRE du Ressort est là (elle sert alors de fond). Un profil qui ne voit QUE Team dans Kommunikation (Statistiker, Kraftstoff, Fuhrpark, Material, LN, Projektmanager) n'a pas de bande : le fond ne revient pas et les boutons ivoire #F6F0E0 tombent sur l'ivoire #F6F4EE de la page — 1,01:1, invisibles. C'est le point 2 de l'ordre de Wilfrid (« 2 boutons ronds du haut à droite blanc sur blanc »).
Obtenu → attendu : 10 488 px² de Kopfleiste posés sur Team à 1440×900 (et la Kopfleiste sans fond) → 0 px² posé, fond gardé, dès qu'il n'y a pas de bande.
Correction : HOTFIX-TEAM-CSS/2-dispoteam-kopfleiste-ohne-bande.patch — les six sélecteurs prennent un garde :has(.content>.zentrale), c'est-à-dire « seulement quand la bande est là ». Aucune ligne ajoutée ni retirée, six lignes REMPLACÉES. Aucun JSX touché.
Banc rouge : src/__tests__/hotfix-team-css-1111/h2-kopfleiste-ohne-bande.rouge.test.js (scène browser/kopfleiste.jsx, feuilles réelles, ?bande=1 / sans paramètre). npx vitest run … → 2 rouges sans le patch. Avec 30b posé : toujours 2 rouges (30b ne touche pas ce fichier).
Captures : HOTFIX-TEAM-CSS/captures/30b/team-menue-*-1900x980-30b.png et -1440x900 (profil AVEC bande : les boutons se lisent, la preuve que le fond vient de la bande seule).

③ FAUTE HOTFIX-TEAM-CSS-3 — majeur — après « Vollbild » ou « Zurück », le cadre de Team garde la hauteur du mode quitté : il dépasse la fenêtre et la saisie sort de l'écran.
Fichier : src/modules/dispoteam/komm/KommTeam.jsx:409 (useResthoehe).
Cause : la hauteur restante est mesurée au montage et à « resize ». Entrer dans le plein écran ou en sortir ne redimensionne pas la fenêtre — il ne fait que poser ou retirer html[data-komm-voll] — donc rien n'est remesuré.
Obtenu → attendu, dans l'app bâtie, après « Zurück » : le bas du cadre dépasse le bas de la fenêtre de 57 px à 1900×980 (cadre à 1037 pour 980) et de 57 px à 1440×900 (957 pour 900) ; au téléphone de 121 px (390×844 : cadre à 965, page à 1029 ; 360×740 : cadre à 861, page à 925) → bas du cadre = bas de la fenêtre (± 1 px), page qui ne défile pas.
Correction : HOTFIX-TEAM-CSS/3-dispoteam-rahmenhoehe-vollbild.patch — un MutationObserver sur l'attribut data-komm-voll de documentElement rappelle la même fonction mess(), et se débranche avec l'écouteur de resize. Trois lignes remplacées, rien d'autre.
Banc rouge : src/__tests__/hotfix-team-css-1111/h3-rahmenhoehe-vollbild.rouge.test.js (scène browser/team.jsx, TeamChat réel en mode démo, aucun réseau). 2 rouges sans le patch, 2 rouges aussi avec 30b posé.

Méthode, pour que tu puisses refaire : build de prod local (Supabase factice bank.supabase.co), monde de banc scripts/r33/boot-bank/welt.mjs sur PGlite avec toutes les migrations, double pgrest.mjs, compte p-rolle-einsatzleiter@bank.test, TZ=UTC, Chromium, 0 appel hors 127.0.0.1 (compté). L'instrument est HOTFIX-TEAM-CSS/outils/ecrans.mjs (fichier neuf, il ne touche à rien). Trois tâches INVENTÉES semées dans state:koordination, sinon l'onglet Aufgaben est vide dans le monde de banc.

Je garde pour moi les points 3 et 4 de Wilfrid (volet droit trop large sur un onglet sans fil ; « + Vollbild » à 8 px du titre) et le tour des 7 onglets au téléphone : je te les enverrai une faute à la fois.

