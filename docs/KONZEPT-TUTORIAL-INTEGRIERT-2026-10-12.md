# KONZEPT Tutorial intégré : plus de page à part, un tutoriel interactif par module, sur chaque écran

12.10.2026, LAUF 4, lot K16, phase 1. Proposition de conception : la phase 1 ne supprime rien et ne montre rien (mécanisme sous drapeau fermé) ; la suppression des pages et la pose écran par écran sont la phase 2, après revue de la coordination, pour ne pas secouer les écrans pendant l'audit d'harmonie (lot M3). Base : `origin/v2-socle` d817a97a1, branche `lauf4-k16-tutorial`. L'inventaire mesuré qui porte ce concept : `docs/AUTOPILOT/VT2609/LAUF-4/TUTORIAL-INVENTAR.json` (82 chapitres, 28 vues, 34 modules, 16 profils, 690 textes en six langues).

## 0 Le Wortlaut qui fait foi

Ordre de le propriétaire (12.10.2026, avec capture de la page « Dein Profil in fünf Minuten · Administrator », 82 Kapitel), mot pour mot :

« Ces pages de tutoriel doit etre totalement supprimé de chaque profil et doit etre remplacer par un tutoriel interactif integrer a chaque ecrant.. »

Précision du même jour, mot pour mot :

« A chaque module il doit avoir un tutoriel interactif..avec des animations...bref moderne..voire video..bref un bon truck moderne »

Quatre exigences en sortent : la page disparaît de chaque profil (§4), le tutoriel vit sur chaque écran et s'organise par module (§2), il est animé et moderne au sens mesurable (§3, §5), un emplacement vidéo par module est prévu (§6).

## 1 Ce qui existe, mesuré dans le code

La page Tutorial d'aujourd'hui n'est pas une vue de la matrice : c'est une feuille posée sur le corps de la page (`createPortal`), ouverte par l'onglet « Tutorial » du menu de chaque profil du bureau (`menue-tutorial`, App.jsx:5227) et par le bouton 🎓 de la tête du Mitarbeiter (`ma-tutorial`, App.jsx:19331). Elle liste TOUS les chapitres du profil (`TutorialStart.jsx`), et l'Administrator et la Geschäftsführung y voient ceux des seize profils (Wortlaut 360).

Trois briques sont déjà de la bonne forme pour la cible, et se CONSERVENT :

1. Le registre : 82 chapitres, chacun une donnée `{ id, profil, modul, sicht, schritte, merke, fehler }`. Règle de la maison : un chapitre vit sur UNE seule vue (`sicht`). C'est ce qui rend le remappage naturel : la carte vue → chapitres se DÉRIVE du registre, aucune matière n'est réécrite.
2. Le lecteur (`TutorialSpieler.jsx`) : il joue déjà SUR l'écran réel du module (voile, halo sur le `data-anker`, carte de la phrase, « Zeig es mir » et « Ich probiere es »). Il ne connaît aucun écran : il est déjà « intégré à l'écran », seule son ouverture passe encore par la page.
3. Le monde d'exercice (`lib/tutorial/welt.js`) : ordre de mission (`josan_tutorial`), mode de démonstration (`josan_demo`), rechargement, rôle d'exercice. INVARIANT À CONSERVER, extrait de la source en toutes lettres : « Jedes Kapitel läuft im Übungsmodus mit Beispieldaten. Nichts wird gespeichert, niemand bekommt eine Meldung. » (TutorialStart.jsx:120) et « Übungsmodus: Beispieldaten, nichts wird gespeichert. » (TutorialHost.jsx:35).

La progression vit par appareil sous `josan:tutorial:fortschritt` (`{ [kapitelId]: { gesehen, zuletzt } }`). Les identifiants de chapitres ne changent pas : la progression se conserve telle quelle.

## 2 La cible : un tutoriel par module, amorcé sur chaque écran

L'unité d'organisation est LE MODULE (précision du 12.10) : Konten, Wochenplan, Lohn, Leistungsnachweis, Kraftstoff, Unterkunft, Verlauf, et les autres ; 34 modules mesurés dans le registre (champ `modul` de chaque chapitre). Le tutoriel d'un module est la suite de ses chapitres, dans l'ordre du registre ; chaque chapitre se joue sur SA vue, comme aujourd'hui.

L'amorce vit sur chaque écran : un déclencheur discret (un bouton 🎓 dans le coin de l'écran, pas une page), qui dit combien de chapitres expliquent CET écran et où l'on en est. Un toucher ouvre une petite feuille locale : les chapitres de cette vue, le module auquel ils appartiennent, la progression, et « Diese Seite erklären » comme premier geste. Choisir un chapitre fait ce que la page fait aujourd'hui : poser l'ordre de mission, lever le monde d'exercice, recharger, jouer sur place. Rien de ce chemin ne change.

La matière des 82 chapitres est REMappée, pas réécrite : la carte vue → chapitres et la carte module → chapitres se dérivent du registre à la course (phase 1 les livre : `sichtRegister.js`). Interdit de la phase 1, tenu : aucun texte de chapitre modifié.

## 3 Les animations

Le guidage pas à pas est animé sur l'écran réel, dans le monde d'exercice :

1. Le halo GLISSE d'un élément au suivant (transition douce de position et de taille) au lieu de sauter ; la carte de la phrase suit.
2. La progression est visible en permanence (la barre « 3 / 6 » du lecteur, déjà là, reçoit une transition de largeur).
3. Le doigt du geste (👆, ✍️) pulse doucement sur l'élément à toucher.
4. `prefers-reduced-motion` est respecté : avec lui, tout redevient instantané, rien ne pulse. Aucune dépendance neuve : des transitions CSS dans `styles.js`, rien d'autre.

## 4 Le plan de suppression des pages (phase 2, après revue)

Changer une forme de stockage ou une ancre cherche TOUS ses lecteurs. Les voici, nommés depuis l'inventaire (section `speicher` et ancres) :

| Ce qui part | Ses lecteurs et joueurs d'aujourd'hui | Ce qui le remplace |
|---|---|---|
| L'onglet « Tutorial » du menu (`menue-tutorial`, App.jsx:5227) | le Drehbuch LAUF 4 du 29.11 (`drehbuch/2026-11-29.v3.json` le joue), APP-STRUKTUR, DECKUNG-PLAN, outils K5 (`anker-welt.txt`) | l'amorce sur chaque écran |
| Le bouton 🎓 du Mitarbeiter (`ma-tutorial`, App.jsx:19331) | le Drehbuch du 04.12 (`2026-12-04.v3.json`) | l'amorce sur chaque onglet |
| La page d'accueil `TutorialStart.jsx` (ancres `tutorial.start`, `tutorial.kapitel`, `tutorial.leitsatz`, et les autres) | le Drehbuch du 29.11, le banc n301 (portal), le banc des cinq langues (exactement trois .jsx sous `modules/tutorial`), `scripts/tutorial/texte.mjs` (la liste unique des textes) | la feuille locale de l'amorce (les mêmes textes, remappés) |
| La vue des seize profils chez Master et Chefin (Wortlaut 360) | `TutorialHost.jsx` (`ALLES_SEHEN`, `weitere`) | question ouverte n°3 |
| L'invitation de la première fois (`josan:tutorial:angeboten`, TutorialHost) | welt.js, TutorialHost, le banc du moteur | question ouverte n°5 |

Ce qui RESTE : le registre et ses 82 chapitres, le lecteur (`TutorialSpieler.jsx`), le monde d'exercice et ses clés (`josan_tutorial` : 5 fichiers lecteurs ; `josan_demo` : 26 fichiers, il précède le Tutorial), la progression (`josan:tutorial:fortschritt` : 3 lecteurs, conservée à l'identique), le bandeau `TutorialLeiste` (la sortie du monde d'exercice, Wortlaut 357). La liste complète des fichiers lecteurs de chaque clé est dans l'inventaire, champ `leserUndSchreiber`.

## 5 « Moderne », en critères mesurables

1. Deux gestes au plus de n'importe quel écran au premier pas d'un chapitre (l'amorce, puis la carte du chapitre).
2. Abandon possible à tout moment, sans trace : « Beenden » du bandeau ramène le vrai monde par rechargement, rien n'est écrit ailleurs que la progression.
3. Reprise où l'on s'est arrêté : la feuille locale montre l'état de chaque chapitre (offen, gesehen, wiederholt) et propose d'abord le premier non vu.
4. Aucune page à part : tout se joue sur l'écran que la personne a déjà ouvert.
5. Le temps d'un chapitre reste d'une à trois minutes (borne déjà au banc).

## 6 La vidéo

NOTE DU 12.10.2026, POSTÉRIEURE À CETTE SECTION : ordre de le propriétaire, mot pour mot : « non pas de video pour le tutoriel ca va trop peser... ca va prendre de l espace pour rien...le tutoriel doit etre interactif..et pedagogique..directement lier au modul et a l ecran... il doit etre animé..mais pas de video... ». Cette section est donc DÉPASSÉE : aucun clip, aucun emplacement vidéo, aucune chaîne de production. La mécanique retenue (animations CSS et JS seules, zéro actif binaire, accrochage par les `data-anker` du registre de ce lot : 82 chapitres, 34 modules, 271 ancres de pas, comptes relus et confirmés par le lot K16V) vit dans `docs/AUTOPILOT/VT2609/LAUF-4/K16V-TUTORIAL-ANIMIERT.md` (branche `lauf4-k16v-video`). Le texte d'origine reste ci-dessous pour le chemin de la décision.

Mesuré dans le code : la maison a une chaîne de CAPTURES d'écran pilotées (`scripts/handbuch/aufnehmen.mjs`, Puppeteer sur le monde de démonstration, sorties .webp pour les notices). Aucune chaîne vidéo nommée n'a été trouvée dans le dépôt (pas de `video-*.mjs`, pas de film « Eine Woche mit Josan ») ; si elle existe ailleurs, elle n'est pas dans ce code. Le concept prévoit donc :

1. La feuille locale de chaque module porte un EMPLACEMENT de clip court (le champ `video` du registre du module, `null` aujourd'hui) : absent, rien ne se montre, aucun cadre vide.
2. Pour produire les clips, le chemin le plus court est d'étendre la chaîne de captures existante : le même Puppeteer rejoue un chapitre dans le monde d'exercice et enregistre l'écran (screencast), une fois par langue. Phase 1 n'en produit AUCUN ; la décision de produire est la question ouverte n°4.

## 7 La bascule

Le drapeau `josan:tutorial:integriert` (localStorage, sous le préfixe béni `josan:tutorial:` du schéma des clés), FERMÉ par défaut. Fermé, l'amorce rend null : le rendu de chaque écran est inchangé au banc, l'audit d'harmonie (M3) ne voit rien bouger. La phase 2 l'ouvre après revue, puis supprime les pages ; le drapeau tombe avec elles.

## 8 Ce que la phase 1 construit

1. `src/lib/tutorial/sichtRegister.js` : vue → chapitres et module → chapitres, DÉRIVÉS du registre à la course ; le lecteur du drapeau (stockage injecté).
2. `src/modules/tutorial-integriert/TutorialAnstoss.jsx` : l'amorce d'écran, branchée au registre dérivé, montée aux deux points où la vue courante est connue (le bureau et l'app Mitarbeiter) ; drapeau fermé, elle rend null. Elle n'emploie que des textes DÉJÀ traduits : aucune clé i18n neuve, donc aucune clé morte.
3. Les bancs : chaque chapitre vise une vue existante de l'inventaire des vues ; aucun chapitre orphelin ; aucune clé i18n morte créée ; drapeau fermé, rendu inchangé (preuve par banc de rendu, `renderToStaticMarkup`).

## 9 Questions ouvertes pour le propriétaire

TRANCHÉES le 12.10.2026, toutes les cinq, par DEUX voies du même jour : le propriétaire a répondu directement à cette session (§10, « tranche tout selon tes vorschlag..le 4 doit etre sur tout appareil »), et il a délégué les mêmes questions à la coordination (« Les 4 question tutoriel tranche toi mm »), qui a tranché dans `docs/AUTOPILOT/VT2609/LAUF-4/K16-PHASE2-ENTSCHEIDUNGEN.md`, au socle. Le §11 compose les deux et NOMME les deux écarts, au lieu d'en effacer un. Les questions restent écrites ici pour le chemin de la décision.

1. Le Drehbuch du LAUF 4 joue la page actuelle les 29.11 et 04.12. La suppression (phase 2) vient-elle avant le LAUF 4 (alors ces deux journées se réécrivent sur la forme intégrée) ou après le 16.12 ?
2. L'anneau de progression du profil entier (« Alle Kapitel gesehen ») : où vit-il sans la page ? Proposition : dans la feuille locale, une ligne « ton profil : x / y » qui ouvre la liste des modules.
3. Master et Chefin voient aujourd'hui les chapitres des seize profils sur une seule page (Wortlaut 360). Cette vue transversale doit-elle survivre, et où ?
4. TRANCHÉE le 12.10.2026 par le propriétaire : pas de vidéo (voir la note du §6 ; la mécanique animée retenue est au document K16V). La question d'origine, pour le chemin de la décision : les clips vidéo, produits par la chaîne de captures étendue, ou tournés autrement ?
5. L'invitation de la première fois (une fois par appareil, sur josan-cockpit.de) : reste-t-elle, posée sur l'amorce du premier écran ouvert ?

## 10 Les réponses de le propriétaire (12.10.2026)

Ordre, mot pour mot : « tranche tout selon tes vorschlag..le 4 doit etre sur tout appareil ».

LECTURE DU « 4 », écrite pour qu'elle se vérifie. La liste remise à le propriétaire ne portait que les questions RESTANTES (1, 2, 3 et 5 ; la 4, la vidéo, avait été tranchée le même jour par « pas de video »). Son « 4 » est donc la quatrième de cette liste, c'est à dire la question n°5 de ce document : l'invitation de la première fois. « Sur tout appareil » ne peut viser qu'elle, puisque la n°4 ne demande plus rien.

1. LE CALENDRIER (question 1) : la suppression des pages vient APRÈS le 16.12.2026, à la fin de la fenêtre du LAUF 4. Pendant le test, le drapeau reste fermé et le Drehbuch des 29.11 et 04.12 joue la page actuelle, inchangée. Raison : le LAUF 4 mesure l'app telle qu'elle est ; changer la porte du Tutorial en pleine fenêtre réécrirait deux journées du scénario et mêlerait deux causes dans une même mesure.
2. L'ANNEAU DE PROGRESSION (question 2) : il vit dans la feuille locale de l'amorce, en une ligne « ton profil : x / y » qui ouvre la liste des modules du profil. Aucun compte inventé : progrès illisible, la ligne ne se montre pas (la règle des trois états tient).
3. LA VUE TRANSVERSALE DE MASTER ET CHEFIN (question 3) : elle survit, et sans page. Depuis l'amorce de leur écran d'entrée (`gfcockpit` pour les deux, mesuré dans `KOMPASS_HEIMAT`), une entrée « Alle Profile » ouvre la liste des modules des seize profils, chacun joué dans le rôle de son profil, comme aujourd'hui. Le Wortlaut 360 est tenu.
4. L'INVITATION DE LA PREMIÈRE FOIS (question 5) : elle reste, et elle vaut sur TOUT APPAREIL. La restriction au seul hôte `josan-cockpit.de` tombe ; l'invitation se montre une fois par appareil, posée sur l'amorce du premier écran ouvert.
   RÉSERVE MESURÉE, qui va avec cette décision : les joueurs automatiques doivent pouvoir l'éteindre, sinon une feuille surgie masque les écrans qu'ils mesurent (c'est la raison écrite de la restriction d'aujourd'hui, `TutorialHost.jsx`, `erstesMalHier`). Les recettes d'écran ouvrent `http://localhost:4173`, ou `https://josan-cockpit.de` en `--produktion` (`scripts/v10/schirm/schirm.mjs`, `BASE`). La règle devient donc : l'invitation se montre PARTOUT, sauf si l'adresse porte `?tutorial=aus`, que les joueurs posent. Un seul critère, lisible, et un banc peut le vérifier.

Les quatre décisions s'exécutent en PHASE 2 : la phase 1 ne touche pas l'invitation d'aujourd'hui, drapeau fermé et rendu inchangé pendant l'audit d'harmonie (lot M3).

## 11 La composition des deux décisions (12.10.2026)

Deux décisions du même jour, toutes deux de le propriétaire : la sienne, dite à cette session (§10), et celle qu'il a déléguée à la coordination (`K16-PHASE2-ENTSCHEIDUNGEN.md`). Elles concordent sur l'essentiel ; ce qui diverge est nommé ici, sans qu'aucune parole soit effacée.

CE QUI CONCORDE, et qui est donc arrêté :

1. La phase 2 ne s'ouvre pas pendant le LAUF 4. La coordination précise le déclencheur, ADOPTÉ : la vague d'après-test (`APRES-TEST-WELLE.md`, famille 8), rien avant le bilan de K13. Motif identique au §10 : le test mesure des écrans ; déplacer l'amorce sous les instruments mêlerait deux causes.
2. La vue d'un profil se DÉRIVE du registre, aucune liste écrite à la main. C'est déjà le mécanisme livré en phase 1 (`src/lib/tutorial/sichtRegister.js`), et son banc le prouve chapitre par chapitre.
3. L'aide se montre au point d'aide du module, jamais en chrome permanent sur l'écran de travail. La coordination ajoute deux précisions, ADOPTÉES : l'anneau est par MODULE, et il DISPARAÎT à 100 pour cent, parce qu'un tutoriel fini ne décore pas.
4. L'invitation de la première fois est un PULSE sur le bouton d'aide, jamais un modal ; ignorée une fois, elle s'éteint. Précision ADOPTÉE, et elle résout la réserve du §10 : un halo sur un bouton ne masque aucun écran, donc les joueurs de recette ne sont plus aveuglés par une feuille surgie, et le frein `?tutorial=aus` n'est plus nécessaire pour l'invitation (il reste utile pour éteindre toute animation dans une mesure d'harmonie).

LES DEUX ÉCARTS, nommés pour que le propriétaire les réduise s'il le veut :

5. LA GESCHÄFTSFÜHRUNG. Le §10 garde la vue transversale pour le master ET la chefin ; le document de la coordination ne la donne qu'au master. Le code d'aujourd'hui donne les deux (`ALLES_SEHEN = ["master", "chefin"]`, TutorialHost.jsx:43), au titre du Wortlaut 360. TENU EN ATTENDANT : les deux, comme le code et comme le §10 ; retirer la chefin retirerait un Wortlaut, ce qu'un lot ne fait pas de lui-même.
6. LA PORTÉE DE « POUR CE COMPTE ». La coordination veut l'invitation éteinte « pour ce module pour ce compte » ; le propriétaire veut l'invitation « sur tout appareil ». Mesuré : la mémoire d'aujourd'hui est une clé d'appareil (`josan:tutorial:angeboten`, localStorage, welt.js:21), et le Tutorial n'écrit RIEN vers le serveur (invariant du mode Übung). La forme retenue est donc une clé par module et par compte, SUR CET APPAREIL : le pulse se montre sur chaque appareil que la personne ouvre, et s'éteint là où elle l'a ignoré. Dire « éteint pour toujours » sans nommer l'appareil serait promettre une écriture serveur que l'invariant interdit.
