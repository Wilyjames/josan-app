# C2-MOTOREN-VORNE — les neuf moteurs, devant (23.12.2026)

Fenêtre C2-MOTOREN-VORNE, compte 2. Demande du Chef, 14:05 : « les fonctionnalités des 9 moteurs sont cachées.. toutes les fonctionnalités doivent être rapidement accessibles ».

## Ce qui est là
- **La bande** sous la tête, dès l'ouverture, en plein écran aussi : neuf plaques, chacune avec son nom, un nombre du moment, ce qu'il veut dire et son état (ruft dich, rechnet, ruhig, fehlt).
- **Un clic** ouvre le moteur. Sous le titre : toutes ses fonctions, une ligne chacune, à gauche le nom, à droite la valeur de maintenant. **Le deuxième clic** arrive à l'endroit, ouvert et marqué. « Übernehmen » reste le geste existant.
- **Montré pour la première fois** (l'app le livrait, la page ne le disait pas) : l'ordre écrit de l'app (moteur 1), toutes les affaires avec délai et les Abläufe qui attendent (3), la crise du jour (4).
- **La fenêtre « Die neun Motoren »** commence par la même phrase que la plaque. Pour le but, les suites et le plan, un deuxième compte donnait un autre nombre (47 au lieu de 41 ; 15,7 Std. au lieu de 22 Std.) : cette phrase est remplacée, une question a une réponse.
- Clavier : flèches, Début, Fin, Entrée. Aucune boucle d'animation. Un profil sans droit aux montants voit des kilomètres.
- Téléphone : une ligne à glisser, nom et nombre (hauteur et place : C2-PREMIUM-TELEFON). Le sens du nombre est dans la vue et pour la voix, pas dans la bande.

## Fichiers
À moi : `seite/motoren-vorn.js`, `seite/stil-zz5-motoren.css`, `seite/abnahme/test-27.mjs`, une ligne dans `reihenfolge.txt`.
Touché chez d'autres, une ligne chacun :
- `teile/b9-sim.js` (« Vom Ziel her ») : un Nachweis absent n'écarte plus personne dans le texte, sauf avec la Sperre (ordre du Chef, 14:00). C'est le texte ; le calcul est à C2-SPERRE.
- `teile/a3-karte.js`, `lageMass()` : en plein écran, la hauteur de la bande compte dans la marge du haut.
- `teile/b10-voraus.js`, `ausFristen()` : chaque délai porte aussi son premier jour (`ab`), pour que la plaque « Was kommt? » compte les jours.

Vorschau et Autopilot ont la rangée de C2-PREMIUM-MODI : la mienne n'y montre que ce qui manque. Gelernt : seulement la leur. « Alle Rechnungen » est en bas de chaque vue sous « Andere Rechnungen » ; rien n'est retiré.

## Preuves (données inventées)
- **Épreuve `test-27.mjs`** : 38/38 à 1440 et 390 (nombre de la plaque = nombre de la vue, un clic ouvre, chaque fonction au deuxième clic, clavier, calme, profil sans montants). `test-07` : 78/78 aux deux tailles.
- **Toutes les autres épreuves**, la page avec et sans mes fichiers : aucune différence. 09, 10, 12, 20, 23 donnent des erreurs, 06, 13-zeit, 21, 24, 26-projekt, 29-leiste, 30, 32, 34 s'arrêtent avant la fin, dans les deux cas de la même façon. Ce qu'elles auraient vérifié après l'arrêt n'est donc pas prouvé. Comparé avant les derniers petits changements (Etappe, avancement, texte de la Sperre, deux lignes de fonctions) ; depuis : test-27, et test-07 avant les deux lignes.
- **Compteur des 111 fonctions** (1440, clic sur la plaque, puis un clic) : 0 clic, neuf résultats ; 1 clic, 72 ; 2 clics, 33 ; restent 6. Trois sont là, mais le compteur cherche un ancien mot ou un ancien bouton (Ziel wählen, Fertiger Auftrag, Vorhersage gegen Ist). « Stimmen die Schätzungen? » manque dans les données inventées. Les deux dernières (vrai stop par Bereich, Ja / Nein / Einspruch, moteur 9) sont maintenant des lignes de la vue, à deux clics ; elles n'apparaissent que reliées à l'app, donc pas vues ici. Avant : 0, 13, 61, 25 à trois, 6 à quatre, 6 jamais. Le compteur a été adapté : il part de la bande et essaie chaque ligne.
- **Ouverture à 1440** (deux fois chacune) : sans la bande 733 et 838 ms, avec 799 et 662 ms. Huit plaques remplies après 2,3 à 2,4 s, la neuvième (« Was hält es aus? ») après 13 s, avec son avancement.
- **Images** : `captures/premium/motoren-vorher|nachher-{1906,1440,390,360}.jpg`, `motoren-ansicht-{1440,390}.jpg`. 1024, 768 et couché (844×390) regardés aussi, sans image déposée.

## Ouvert
- « Defizit vermutet » (demande de COORD2) : pas trouvé dans les textes de la page, rien changé.
- Au téléphone, l'ordre des plaques reste fixe : « ruft dich » d'abord ferait sauter les plaques pendant le calcul.
- Trois gestes demandés n'existent pas dans l'app : « Verwaltung fragen », « Reserve anfragen », « Preis eintragen ». Je n'ai pas mis de faux bouton.
- Les affaires (moteur 3) arrivent sans lieu et sans heures : la vue le dit.
- « Was hält es aus? » reste sur « rechnet » plus longtemps que les autres : 33 pannes se calculent une à une. Avec des hypothèses, il ne recalcule qu'à l'ouverture de sa vue.
- « Stimmen die Schätzungen? » n'apparaît que si l'app livre la comparaison ; pas vu avec les données inventées.
- Pas essayé sur un vrai téléphone ni avec les vraies données.

# Point 23 : tailles et texte à 200 % (même fenêtre)
- **Trouvé** : sous 420 de large, à 951 et à 200 % (720 × 450), le texte de l'état dans la tête (« nichts wird geändert », heure de la copie, « Nicht verbunden ») se posait sur « Tour » ou sur « Vorschau ». Rien ne sortait de l'écran sur le côté.
- **Corrigé** dans un fichier à moi, `seite/stil-zz9-z-groessen.css`. Sous 345, l'heure de la copie n'est plus dans la tête : un doigt sur le point la montre, la voix la lit.
- **Épreuve** `abnahme/test-39-groessen.mjs`, huit tailles et six vues : 132/152 avant, 152/152 après. `test-15` 54/54 et 36/36, `test-31` 156/156. Image : `captures/premium/groessen-kopf.jpg`.
- **Pas prouvé** : 200 % est mesuré avec le zoom du navigateur ; l'agrandissement du texte seul (réglage du téléphone) n'a pas pu être simulé ici. Parcours au clavier : `test-30-tastatur` cherchait l'ancien bouton « Der beste Plan » du tableau, remplacé par la bande ; épreuve adaptée, 8/8 à 1440 et 390 (elle ne demande donc pas les données de l'app, comme je l'avais écrit). Pas vu dans la page reliée à l'app.

# Point 25 : une correction tardive n'écrase plus l'ancienne valeur (même fenêtre)
- **Deux parties, à poser ensemble** : la page (ici) et l'app, branche `c2/korrektur-1223`, 45b991c601e (base `reprise/c2-h97-tete-1223`, ni clé ni migration, 102 tests, 9 fichiers). Sans la partie de l'app, la page dit : « Die App liefert den Wert von vorher noch nicht ».
- **Ce que la page montre** : l'ancienne valeur, la nouvelle, qui, quand, et combien de jours après la Schicht. À trois endroits : onglet « Korrekturen » du Verlauf, détail d'une ligne du Verlauf, bloc « Korrigiert » de la carte d'une Schicht.
- **D'où ça vient** : du journal que l'app tient déjà. Rien n'est recalculé, rien n'est écrit. Seuls passent l'heure et le Status d'une Schicht et les corrections de la Durchführung. Jamais : Lohn, Anträge, données d'une personne, motifs.
- **Limites** : les heures réelles corrigées dans le Lohnbereich, le Tank et les autres champs ne sont pas montrés. Une correction que l'app n'a pas mise à son journal ne se voit pas.
- **Épreuve** `test-40-korrektur.mjs` 9/9 à 1440 et 390, données inventées. Pas vu dans la vraie app.

# Les quatre phrases de chaque moteur
- En haut de la vue de chaque moteur : « Das weiß ich », « Das fehlt mir », « Mein Vorschlag », « Seit wann ». Les nombres viennent du même calcul que la plaque et la vue (`seite/motoren-wissen.js`).
- **Épreuve** `test-46-wissen.mjs` 32/32 à 1440 et 390 : données complètes, puis Vorgänge, Fristen, Antworten et Aufträge absents, puis Wochenplan non lu. Dans chaque cas la phrase dit ce qui manque, sans zéro inventé.
- **Trouvé par l'épreuve et corrigé** (`teile/a2-szene.js`, `ZIEL`) : sans Wochenplan, « Vom Ziel her » restait pour toujours sur « rechnet ». Il dit maintenant pourquoi il ne calcule pas.
- **Fichiers d'autres fenêtres touchés** : `teile/a2-szene.js` (une fonction), `teile/b8-verlauf.js` (onglet et détail), `faktdaten.js` (un bloc), `dingkarte.js` (l'ordre d'un bloc).
- « Änderungen ansehen » : la correction de SEITE tient avec la bande. À 1906, 1440, 1280 et 1024, un bouton posé à cette place ne touche ni nombre, ni outil, ni plaque.

# Point 22 : le doigt sur la carte, tourner le téléphone (même fenêtre)
- **Le doigt** : rien à corriger. La page n'est jamais plus haute que l'écran ; la carte suit le doigt, et le tableau défile juste après, debout et couché. Mesuré avec des gestes tactiles.
- **Tourner** : la vue, l'objet ouvert, la maison, la fenêtre et un texte commencé restaient déjà. Ce qui se perdait : l'endroit lu, dans quatre vues sur sept, parce que le texte se coupe autrement. `seite/drehen.js` garde la ligne du haut et la remet en place.
- **Épreuve** `test-47-drehen.mjs` : 35/41 sans, 41/41 avec (deux des six rouges d'avant venaient de l'épreuve elle-même, qui touchait la barre d'outils). `test-31` 156/156 et `test-30` 8/8 à 390.
- **Pas prouvé** : tourner un vrai iPhone ou un vrai téléphone Android ; la page dans l'app.

# La question du matin, et la réponse qui dit quoi faire (même fenêtre)
« Mein Vorschlag » décrivait (« Zuerst, was heute fehlt »). Il dit maintenant quoi, qui et jusqu'à quand. Exemples avec les données inventées :

| Moteur | La question du matin | Avant | Maintenant |
|---|---|---|---|
| Vom Ziel her | Qu'est-ce que je dois décider maintenant ? | 18 Schritte: 2 Personen und 2 Fahrzeuge. | Frag (Person) für „Baustelle IL“, die Schicht läuft schon: jetzt gleich. Dran: Einsatzleitung. Danach folgen 17 Schritte. |
| Geht es auf? | Qu'est-ce qui bloque la semaine ? | 2 Personen springen ein … | Prüf den Nachweis von (Person): jetzt gleich. 6 Schichten hängen davon ab. Dran: Verwaltung. |
| Was folgt? | Qu'est-ce qui est resté en plan ? | Zuerst die überfälligen Vorgänge. | Heute noch abschließen: „Planänderung“, überfällig seit 14.12.2026. Dran: Fahrgemeinschaft. |
| Der beste Plan | Quel plan je prends ? | 2 Personen springen ein … | Entscheide dich jetzt gleich für den besten Plan: … Dran: Einsatzleitung. |
| Was hält es aus? | Qui ne doit pas manquer ? | Für jeden Ausfall gibt es Ersatz, frag ihn vorher. | Frag vor Di 22.12., 15:00 Uhr den Ersatz für (Person): 6 Schichten hängen daran. Dran: Einsatzleitung. |
| Was kommt? | Qu'est-ce qui arrive en premier ? | Zuerst, was heute fehlt. | Frag (Person) für „Baustelle IL“ …: jetzt gleich. Dran: Einsatzleitung. |
| Was kostet es? | Est-ce que ça vaut le prix ? | 2 Personen springen ein … | Entscheide jetzt gleich, ob mindestens (Betrag) für bis zu 87,9 Std. gerettete Arbeit in Ordnung sind. Dran: Geschäftsführung. |
| Gelernt | Sur qui je peux compter ? | Kein Vorschlag ändert sich dadurch. | Ruf (Person) selbst an, bis Sa 26.12., 03:54 Uhr: … noch keine Antwort aus früheren Schichten. Dran: Einsatzleitung. |
| Autopilot | Qu'est-ce qui attend mon oui ? | Sag zuerst zu den ältesten Ja oder Nein. | Prüf „…“: Einspruch geht nur bis 23.12.2026, 00:47 Uhr, danach läuft es von allein. Außerdem warten 119 auf dein Ja. |

- **Épreuve** `test-46-wissen` 42/42 aux deux tailles : chaque proposition a une action, une personne ou un service, et un moment ; la date de « Vom Ziel her » est celle de la plaque.
- **Pas fait** : la lecture avec les vraies données du jour. Je n'ai pas de session ouverte dans l'app et je ne me connecte pas de moi-même ; question posée à COORD2.
- « Dran » (Einsatzleitung, Verwaltung, Fuhrpark, Geschäftsführung) est écrit par la page pour les moteurs 1, 2, 4, 5, 7 et 8 ; pour « Was folgt? » et les Fristen de « Was kommt? » il vient de l'app.
- **« Stimmen die Schätzungen? »** : l'app livre déjà la comparaison (`teile/kosten.js`, bloc `vergleich`), rien à brancher. Il lui faut des Tankanfragen approuvées avec un Beleg lisible et un montant proposé, et des séjours terminés avec montant payé et coût estimé. L'exemplaire d'essai porte maintenant ce bloc (inventé). Combien de comparaisons il y a en vrai : pas vu.
- **111 fonctions** : `FONCTIONS-111-1223.md`.

# Deux défauts vus par C2-PLAN-ABNAHME (même fenêtre)
- **Les plaques** (« 0 € », « 0 km », fausse « Pause ») : corrigées par SEITE en même temps que moi ; sa version est gardée.
- **Les quatre phrases** avaient les mêmes deux défauts : corrigées ici (`motoren-wissen.js`). Sans distance connue, la proposition est de l'entrer ; sans le droit, le moteur 9 dit qu'il n'est pas visible pour ce profil.
- **Épreuve** `test-46-wissen` 50/50 à 1440 et 390 (blocs G et H, pour les plaques et les phrases). Pas rejoué dans l'app d'essai de C2-PLAN-ABNAHME.
- **Lire la vraie page** : `seite/abnahme/neun-saetze.mjs` reçoit une page déjà ouverte, rend plaque et phrases, noms et montants masqués avant de sortir du navigateur. COORD2 le joue.

# « Der beste Plan » : un seul nombre d'heures (même fenêtre, vu par C2-PLAN-ABNAHME)
- La phrase du haut additionnait les minutes des étapes ; le Streifen limite chaque Schicht à ce qui y est ouvert. Dans l'app d'essai : 112,5 Std. en haut, 67,5 en dessous. Les deux lisent maintenant la même fonction (`teile/a2-szene.js` KOMB, `stunden.js`), et la plaque avec eux.
- « ohne Vorschlag » est remplacé par la raison, quand elle est la même pour toutes les Schichten du reste ; sinon la phrase renvoie à « Schicht für Schicht ».
- **Épreuve** : `test-46-wissen` 54/54 à 1440 et 390 (bloc J, avec une étape gonflée exprès). 07, 08, 11 verts à 1440, 27 aux deux tailles.
- **Cause, donnée par C2-PLAN-ABNAHME** : le plan avait 3 étapes cette semaine (67,5 Std.) et 2 la semaine suivante (45 Std.). Les deux totaux étaient égaux par hasard. Le bon nombre est 67,5.
- Les étapes d'après dimanche restent visibles : « Für die Zeit nach Sonntag enthält der Plan noch … Sie zählen oben nicht mit. » (`STUNDEN.danachT`).

# Moteur 2 : plus de « Ja » quand une Schicht est en danger (demande de COORD2, avec C2-UEBERBLICK)
- `STUNDEN.gefahr()` lit `UEBER.lage()`, la même liste que « in Gefahr » dans l'Überblick. La lisent : la plaque et la vue du moteur 2, celles du moteur 4 quand rien n'est ouvert, et « Was du tun kannst ».
- Pas lu → « nicht gelesen ». En danger → « Nein, 1 Schicht: <raison> ». Zusage manquante → « noch ohne Zusage ». « Ja » seulement si rien ne reste.
- Une Schicht déjà « gesichert » dans la Probe ne compte plus.
- **Épreuve** : `test-46-wissen` 61/61 à 1440 et 390 (blocs K et L).
- Page d'avant la dernière réunion : 07, 08, 11, 20, 27 verts à 1440 et 390. Page réunie (d6b2cd1b26d) : 27 (38/38), 30 (8/8) et 46 (61/61) verts aux deux tailles ; 07, 08, 11, 20 pas rejoués dessus.

# Pour SEITE : poser sur une page gelée (gel-2-fix, h-zwei)
- `python3 prets/C2-MOTOREN-VORNE-wahre-zahl.py <dossier seite>` : 16 endroits dans 5 fichiers. Tout ou rien, et sans effet la deuxième fois. Puis copier `abnahme/test-46-wissen.mjs`, bâtir, le jouer.
- Essayé sur trois états de la branche : le résultat est identique, octet pour octet, à la version de la branche. Pas essayé sur 4300cb6 ni h-zwei : ces commits ne sont pas sur GitHub.

# FINI le 23.12.2026 : ce qui reste ouvert
- Neuf phrases avec les données de production : COORD2 les lit.
- Rien de ce soir n'a été vu dans l'app elle-même (moteur 2, « Der beste Plan ») : C2-PLAN-ABNAHME après la pose.
- Moteur 2 pour tous les profils : l'épreuve est chez C2-UEBERBLICK.
- `test-28` s'arrêtait à la ligne 77 (bouton `uebS` absent), aussi sans mes changements : C2-UEBERBLICK. Pas rejoué depuis.
- Point 17 (Lohn) : attend trois réponses du Chef. Point 21 : demande un vrai téléphone.
