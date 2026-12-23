PRÊT sur le bus (23.12., 16:12) · données inventées seulement ; vu par C2-PLAN-ABNAHME dans l'app montée jusqu'à e8bbd961c68

## Ce qui est là
La première vue du panneau « Jetzt » est un Überblick. Le cas reste à un clic ; « Überblick » (ou « Jetzt » une deuxième fois) y ramène. La ville n'a pas changé.
1. **La phrase** : « 58 von 102 Schichten sind sicher, 3 brauchen heute noch eine Lösung », puis sicher / ohne Zusage / in Gefahr ; chaque nombre ouvre sa liste. Pour un métier : combien de choses l'attendent, et la première.
2. **Das brennt** : tous les cas, quatre étages (INFO-STANDARD section 2), la plus grande perte d'abord, une ligne commune quand la même cause touche plusieurs lieux, un filtre « Wer ist dran ». Un métier voit d'abord les siens.
3. **Der Betrieb gerade** : personnes, chantiers, absents, véhicules, lits, tank, Leistungsnachweise, non facturé, et selon le métier Fahrt, Material, Nachweise, QM, Projekte, Sakra. Chaque case ouvre ses listes (unterwegs / Werkstatt / bereit …).
4. **Die Woche in Zahlen** (G11) : lit `D2.kz` de C2-ANTWORTEN. Sans `kz` : « nicht gelesen », jamais 0.
5. **Neu** : depuis la dernière visite sur cet appareil, sinon depuis hier, par sorte.
Lohn reste « nur sichtbar ». Un profil sans cas voit « Was du heute tun kannst ».

Fichiers : `seite/ueberblick.js`, `seite/stil-zz6-ueberblick.css`, `seite/abnahme/test-28.mjs`, une ligne dans `reihenfolge.txt`.

## Trois lignes chez les autres, à relire
| Fichier | Pourquoi |
|---|---|
| `klar.js` (`ausDing`) et `teile/c7-zahlen.js` (`tagVon`) | **Faux nombre corrigé** : une Schicht sans obstacle n'a pas de date de Frist, et la semaine en sept colonnes l'oubliait. Données inventées : mardi 8 au lieu de 19. Le jour vient maintenant aussi du sous-titre. |
| `umlaute.js` | Un seul test écarte les textes sans changement. Résultat identique sur les trois blocs de données (comparé en entier). |

## Preuve
- Corrigé après le premier état : après « Ja » dans la Simulation, l'Überblick cachait le résultat du cas. `test-02` l'a montré ; 26 sur 26 aux deux largeurs maintenant, et `test-28` le contrôle.
- Relevé de C2-PLAN-ABNAHME (section 4) : la Zusage de ce soir est dans « Heute noch zu retten » ; le matériel d'une Schicht en cours est dans « Passiert gerade », le lit d'aujourd'hui dans « Heute » ; contrôlé par `test-28`.
- Version réunie avec la bande des moteurs et `lage.js` : rien ne dépasse en plein écran à 1440 (panneau de 329).
- `test-28` : 426 sur 426 à 1440 et à 390, page directe, données inventées. Les chiffres de `kz` y sont inventés : pas encore vu avec ceux que l'app envoie.
- Vitesse, page directe, 1440, de l'envoi des données à l'affichage, médianes de 15 ouvertures alternées : 358 → 361 ms et 346 → 356 ms. Les mesures vont de 326 à 424 : l'écart est dans la dispersion, il n'est pas prouvé nul. Au premier dessin le bas du panneau vient 0,12 s après.
- Images : `captures/premium/ueberblick-vorher-*.jpg` et `ueberblick-nachher-*.jpg` (1906, 1440, 390, 360).

## Les sept réponses, comptées sur dix lignes (un cas sur deux, dans l'ordre de l'écran)
| | Avant (ligne de la liste des cas) | Après (ligne de l'Überblick) |
|---|---|---|
| Was | 10 | 10 |
| Wen, wie viele | 6 | 7 |
| Seit wann / bis wann | 10 | 10 |
| Warum | 0 | 10 |
| Was passiert sonst | 0 | 10 |
| Was tun, und wer | 4 (seulement qui) | 10 (seulement qui) |
| Woher | 0 | 10 |
| **Ensemble** | **30 sur 70** | **67 sur 70** |
« Warum » est compté quand la ligne donne la cause ou dit qu'elle n'est pas inscrite. Le geste n'apparaît pas dans les données inventées (pas de `lage`, pas de Handgriffe) : seul « qui » y est compté.
Clics jusqu'au 24e cas : 23 flèches (ou 2 par la liste) avant, 1 après.

## Après le relevé de C2-PLAN-ABNAHME (section 7)
- L'ordre suit l'app : `lage.dringend`, `lage.zahl.std` décroissant, `lage.bisUm` ; les flèches « 1 von 24 » vont dans le même ordre ; « dran » dit `lage.wer`. Sans `lage`, l'ordre d'avant. `test-28` : 429 sur 429 aux deux largeurs, avec une Lage inventée.
- La carte d'un cas (geste de l'app d'abord, un seul responsable) : écrit à C2-PREMIUM-GRUND, son fichier `teile/b5-jetzt.js`.

## Deuxième travail : la pause et la vitesse valent aussi dans les maisons (liste G, n° 24)
`seite/haus-takt.js`, une ligne dans `reihenfolge.txt`. Le toit, les portes et la figure suivent l'horloge de la page : Pause les fige, « 4× » les accélère, une maison ouverte pendant la pause montre tout de suite l'état final.
Trouvé en route et corrigé : quand un calcul finissait pendant l'entrée, la maison était redessinée et la figure sautait à l'arrivée. `test-35-haustakt` : 12 sur 12 à 1440 et à 390.

## Troisième lot : la suite donnée par COORD2 (15:08)
1. **Warum, le geste et la source sur chaque ligne** : `lage.warum` (première phrase), `lage.tun`, `lage.quelle` ; sans `lage`, ce que `lage.js` lit dans le cas, sinon « der Grund ist nicht eingetragen ».
2. **Une cause = une ligne** : `lage.ursache` ; la ligne porte la cause, le nombre et les heures (chaque Schicht comptée une fois), un clic déplie les cas. Sans `ursache`, regroupé par sorte. « Passiert gerade » est déplié d'office.
3. **« Wo es hängt »**, fichier neuf `seite/liegt.js`, `test-36-liegt` 13 sur 13 aux deux largeurs :
   - 3.7 : « 19 Tage 14 Std. » depuis le dernier vrai pas, le plus long d'abord ; un contrôle ou un rappel ne compte pas comme un pas.
   - 4.7 et 13.2 : heures ouvertes Schicht → personne → Bereich → Betrieb, en minutes, sommes justes à chaque étage, même total que « in Gefahr » en haut.
   - 5.5 : « eingestellt 2 Std., gemessen 5 Std., 7 von 10 rechtzeitig » dès que l'app envoie `kz.fristen`. Jusque-là : seulement le temps mesuré des Warnungen, et « nicht gelesen » pour le reste.
4. **Chaque profil du bureau voit d'abord sa part, puis « Im ganzen Betrieb »** : tous les autres cas, toutes les cases, la semaine en chiffres. Un cas d'un autre Bereich s'ouvre sans changer de profil. Lohn garde son panneau, l'entreprise vient dessous. Mitarbeiter et Sakra : sans changement. Les montants suivent toujours ce que dit l'app (`GELDSICHT`), je n'ai rien ouvert moi-même.
`test-28` : 475 sur 475 à 1440 et à 390.

| Champ demandé à l'app | Forme | Pour |
|---|---|---|
| `D2.kz.fristen` | `[{ name, eingestellt, gemessen, rechtzeitig, erledigt }]`, heures en nombre, `null` = non lu | 5.5 |
| `D2.ab.l[i][8]` | instant ISO où l'étape en cours a commencé | 3.7 pour les Abläufe en cours (30 sont listés « ohne Uhrzeit ») |
| `lage.person` | le nom de la personne dran, si elle est connue et visible | 4.7 ; sans lui : « Person nicht eingetragen » |

Vitesse de cette version, même page avec et sans `ueberblick.js` et `liegt.js`, médianes de 15 ouvertures alternées, deux fois : 419 → 426 ms et 428 → 426 ms. Corrigé en route : le premier dessin court ne servait pas dès qu'une donnée quelconque n'était pas lue ; l'ouverture coûtait alors environ 40 ms de plus.

## Quatrième lot : « Zuerst bei dir », d'après `PROFILE-ZUERST-1223.md` (C2-PROFILE13)
Fichier neuf `seite/zuerst.js`, `test-37-zuerst` 79 sur 79 à 1440 et à 390, `test-28` toujours 475 sur 475. Douze profils voient en haut trois à cinq lignes : un nombre, la plus urgente, la liste exacte au clic. Ce qu'un autre doit faire vient après, avec « dran: … ». Sans cas à soi, le titre et le bouton vert vont au travail du métier : le QM arrive sur « Neue Meldung », plus sur un cas de Materialwirtschaft.
Lücke der Woche : si l'app envoie `kz.luecke.ng` (liste de noms, par exemple `["Person", "Fahrzeug"]`), la ligne dit « mindestens 45 Std. » et ce qui n'est pas lu.
Pas cherché : « TÜV abgelaufen » dit une fois Fuhrpark, une fois Materialwirtschaft. La page montre `lage.wer` tel quel ; la cause est dans l'app (déjà relevé par C2-PLAN-ABNAHME, « Materiallager (für Fuhrpark) »).

## Derniers points de C2-PLAN-ABNAHME (15:29 et 16:00)
Dans un étage : ce qui arrête une Schicht, puis aujourd'hui avant demain, puis les heures. Un Nachweis avec `lage.zahl.schichten` > 0 arrête une Schicht. La liste et la carte disent le même nom : « Jetzt », « Bis morgen », « Diese Woche », « Später ». `test-28` : 478 sur 478 aux deux largeurs.

## Anciennes épreuves, avant mon travail et après (réunion de 15:33)
Aucun nouvel échec causé par l'Überblick. 04, 07, 09, 14, 20, 22b, 24 et 26 ont moins d'échecs qu'avant, grâce au travail de toutes les fenêtres. 07 et 12 ne finissent pas chez moi à cause d'un dossier d'images absent : leurs points sont pourtant joués, sauf la fin de 12.
- **À voir par une autre fenêtre** : `test-11` à 390, « Nichts ragt hinaus: Legende », 17 éléments dépassent ; pareil sans mes fichiers.
- `test-23` B1 à 390 a échoué une fois, puis plus ; il échoue aussi sans mes fichiers.
- Déjà rouges avant moi, avec les données inventées : 06, 09 (M3), 13, 17, 21 (A3, A16), 23 (A2, A3).

## Troisième travail : liste G, n° 26
- **Cent événements d'un coup** : `test-41-hundert`, 9 sur 9 à 1440 et à 390, page directe, données inventées. Cent changements en un message : un seul trajet, le plus grave, « Dazu 99 weitere ». Cent entrées de Verlauf : cent de plus, aucune double. Cent lectures à la suite : la dernière est affichée. Aucun code changé.
- **Chaque maison aux neuf instants** : pas fait. `BEZUG.da` est faux avec `muster/` (`bew` sans `zeit` ni `kandidaten`) : la Probe n'existe pas. C'est aussi pourquoi 06, 12 et 13 ne finissent pas. Il faut un `bew` neuf dans `muster/`, ou jouer dans l'app montée.
- **Côte à côte avec la maquette du Chef** : pas commencé.

## Pas fait
- « La même personne est proposée dans quatre à cinq cas », dit une fois en tête : pas fait. « Ein Plan für alle » (liste « in Gefahr ») répond en partie.
- `kz` avec les vrais chiffres de l'app : à voir après la pose de C2-ANTWORTEN (prendre la tête de sa branche, l'heure des Schichten y est corrigée).

## Ce qui manque dans les données (pour C2-INFO-FAELLE)
| Champ | Pourquoi | D'où |
|---|---|---|
| `D2.kz` | la semaine en chiffres | fait, branche `c2/antworten-1223`, à poser |
| `f.li` pour feierabend, ln-pruefen, planaenderung, rechnung, aufgabe, dokument, traeger | dans `muster/` ces cas ont un nombre sans sa liste : la fenêtre dit que les lignes ne sont pas dans la lecture | les objets du même cas |
| `f.seit` avec l'heure | « seit 13.12. » ne dit pas l'heure, et chez deux cas c'est une phrase | première apparition du signal |
| présence réelle | « Im Einsatz » vient du plan, et le dit | check-in, présence Sakra |
| lits au total | on sait qui est logé, pas combien de lits restent | Unterkunft : maisons et lits |
| montant par cas | « Noch nicht abgerechnet » compte des semaines et des heures, pas d'euros | commande ou contrat, seulement avec le droit |

## Troisième travail : des réponses plus rapides (23.12., après 16:18)

- Ce qui est sous le bord de l'écran dans l'Überblick n'est calculé qu'en descendant. Retour d'un dossier : la ville reste en place, seule la Tafel change. Un saut (« Fälle », « Betrieb », « Woche », « Neu ») arrive tout de suite au bon endroit ; avant, un calcul terminé en route l'arrêtait.
- Mesuré avec `abnahme/tempo-klick.mjs`, même base avec et sans ce changement, données inventées, téléphone 390 ralenti 4 fois, deux séries, au calme :
  - retour à l'Überblick : 143 et 134 ms avant, 113 et 99 ms après ;
  - autres clics : pas de différence nette ; entre 120 et 230 ms, sauf ouvrir une maison (300 à 340 ms) ;
  - premier affichage : 1,6 et 1,9 s avant, 2,1 et 1,5 s après. L'écart est dans le bruit, aucun gain.
  - À cent événements, les temps varient trop d'une série à l'autre (147 et 293 ms pour le même clic) pour conclure.
- Ordinateur 1440 : premier affichage 438 → 428 ms, clics de 33 à 145 ms, sans différence nette.
- Reste le plus lent : le premier affichage au téléphone et l'ouverture d'une maison. Les deux passent surtout par la carte (`a3-karte.js`, à C2-PLAN-BILD), où je n'écris pas.
- À relire, fichier commun : `abnahme/lib.mjs`. Dans les essais, tout l'Überblick est calculé d'emblée, sinon le texte pas encore affiché serait lu vide.
- Essais sur la fusion du soir : 02, 22b, 24, 28, 35-haustakt, 36-liegt, 37, 41-hundert au téléphone et 24, 28, 37, 41 à 1440 passent. test-23 reste à 25/28 (A1, A2, A3), exactement pareil sans ce changement, à 1440 et 390. Attention : test-23 sort avec le code 0 même quand il est rouge, il faut lire le décompte.
- Réponse au doigt : au téléphone, l'éclat du navigateur est coupé (`stil-zz4-telefon.css`) et la plupart des boutons de la Tafel ne montraient rien avant la fin du calcul. Maintenant le bouton pressé s'éclaire aussitôt (Tafel et nombres du haut ; `test-28` point U11, 481/481 en 1440 et 390).
- Mesuré avec de vrais clics sur les boutons (médiane de 6 après un premier tour, 390 ralenti 4 fois) : jusqu'à l'image suivante, 103 à 202 ms pour dossier, retour, maison, ville, Simulation, profil ; Verlauf 234, Vorschau 236, « Jetzt » 311. D'une série à l'autre, un même clic varie de 50 % : « Jetzt » a aussi donné 197 et 241. Ordinateur 1440 : 26 à 57 ms, but de 60 ms atteint.
- `tempo-klick.mjs` ouvre la maison par commande et non par clic : il compte donc tout le dessin d'un coup, alors qu'au téléphone un vrai tape montre d'abord le nom et les pièces.
- Essayé, sans gain, pas gardé : grouper les mesures de la feuille du téléphone (`blatt.js`), remettre la Tafel en haut avant de la remplir, retirer les règles `:has()`.
- Pas atteint : premier dessin au téléphone, 1,35 à 1,70 s (médiane 1,5) pour 1,2 s voulu. Environ 45 % est du travail du navigateur hors du programme ; le reste est réparti, sans gros morceau : déballer les données 170 ms, dessiner deux fois 325 ms. Le deuxième dessin vient du calcul de la semaine, qui finit avant que la page se montre.

## Après la relecture de C2-PLAN-ABNAHME (page gelée, 17:00)

- **Ce qui bloque une Schicht passe devant** dans « Zuerst bei dir », dans le titre et sous le bouton : SEITE l'a fait en même temps que moi (3caa3728204). Sa version, déjà en ligne, est gardée ; la mienne est retirée.
- **« 1 von 14 » au lieu de « 6 von 14 »** : les flèches suivent maintenant toujours l'ordre de la liste. Avant, sans `lage` de l'app, elles gardaient l'ancien ordre.
- **Téléphone** : le cas le plus pressant est écrit avec son nom et son heure dès l'ouverture (Leitung et Einsatzleitung ; les autres profils l'ont déjà dans le titre).
- **Trouvé en route, réparé** : le filtre « Wer ist dran? » ne s'ouvrait plus du tout depuis l'arrivée de `uebung.js`, qui utilise la même commande `uebW`. La mienne s'appelle maintenant `uebWahl`. J'ai cherché les autres commandes portant deux fois le même nom : aucune autre.
- La barre grise vide du Fuhrpark ne se voit plus dans la page actuelle (1440, deux jeux de données). Je ne l'ai pas reproduite ; elle est à revoir dans l'app avec un profil « Nur ansehen ».
- Essais, données inventées `muster/` et `muster-bew/`, 1440 et 390 : test-28 484, 487, 453, 456 sur autant ; test-37 79 et 71 sur autant, après réunion avec la version de SEITE. Avant cette réunion, à 1440, 02, 08, 20 et 22b donnent le même résultat avant et après.

## Les nombres de la première page s'accordent (COORD2, 17:13)

- **« Ohne Auto oder Fahrer: 1 Schicht, 0 Std. »** à côté de « Ja, jede Schicht ist machbar » : la case comptait toute la semaine, même les Schichten déjà finies ; le moteur 2 ne regarde que la suite. Les quatre cases « Ohne … » ne comptent plus que ce qui court ou vient (« ab jetzt in KW 52 »). Le 0 : la page additionnait des heures absentes comme des zéros. Elle écrit maintenant « Stunden nicht eingetragen ». Je n'ai pas vu la Schicht de l'app d'essai elle-même.
- **Une phrase relie les nombres** : « 8 Fälle betreffen dich: Bei 4 bist du dran, bei 4 andere. Dazu 15 Einträge in deinem Haus. » Le 8 est « Deine Fälle », le 4 est « Du bist dran », le 15 est la somme des lignes du Haus sous « Zuerst bei dir ». Je n'écris pas « haben Zeit » : la page ne le sait pas.
- **Bester Vorschlag** (C2-PLAN-ABNAHME) : pour un cas de voiture, l'autre voiture est nommée d'abord, puis la personne (« XX-UE 107 fährt stattdessen, … springt ein »). Un TÜV abgelaufen sans autre voiture ne s'appelle plus « Vorschlag ».
- `abnahme/test-49-ein-bild.mjs`, 16 profils (tous sauf Lohn, qui n'a pas de cas) : 84/84 en 1440 et 390, sur `muster/` et `muster-bew/`. test-28 : 485, 488, 454, 457 sur autant.
- La ligne du moteur 2 est corrigée par C2-MOTOREN-VORNE (6e79967d032) : « Ja » seulement si aucune Schicht n'est en danger et qu'aucune Zusage ne manque. Lu dans le code ; les deux jeux d'essai n'arrivent pas à ce cas, parce que le plan proposé y a encore des points ouverts.

## Chaque maison à chacun des neuf instants (liste G, n° 26)

- `abnahme/test-50-neun-uhrzeiten.mjs` : 127 bâtiments × 9 instants (21:39 à 06:02) × 2 issues de la Probe (personne ne peut venir ; le remplaçant arrive). 18/18 en 1440 et 390, sur `muster-bew/`, données inventées. Chaque vue a son dessin, l'heure de la Probe, la bonne pièce ouverte ; aucune ne revient en arrière, rien ne déborde.
- Trouvé et corrigé (`bezug.js`, une ligne) : quand l'absence est déjà dans l'app, on lisait « 0 Std. bleiben bis dahin in Gefahr » et « 0 Std. sind verloren » pour une Schicht de 22 Std. 30 Min. La phrase prenait le changement de la semaine au lieu des heures de la Schicht.
- Hors de mon lot, vu avec `muster-bew/` : test-27-proben 14/15 (l'objectif 50 % reste « verfehlt » parce que ces données n'atteignent que 38,9 % ; c'est l'essai qui suppose d'autres nombres) ; test-12-bezug s'arrête sur un bouton qui n'existe pas dans ces données (`bezugH:km:mittel`). Pas corrigés.

## Côte à côte avec la maquette du Chef (liste G, n° 26)

Comparées à l'œil : `maquette-1222/JOSAN-Planspiel-interactif.html` et la page d'aujourd'hui, première vue seulement, 1440 et 390. Même construction : quatre modes, ville, ligne de temps, panneau à droite, grand bouton vert, feuille en bas au téléphone.

- **Corrigé chez moi** : la maquette ouvre sur l'absence qui arrête la Schicht. Chez nous, le titre disait « 1 braucht heute noch eine Lösung » et le premier cas était une demande d'absence sans réponse. Le cas de la Schicht de ce soir (un Nachweis périmé) n'était que quatrième. L'ordre est maintenant : ce qui arrête une Schicht à coup sûr, puis les réponses qui manquent, puis les papiers. Le Nachweis compte s'il est la raison écrite sous « in Gefahr », et la ligne dit alors « Beginn heute, 22:00 Uhr ». Épreuve : `test-28`, point U14.
- **À voir par d'autres** :
  - Ligne de temps : la maquette écrit des heures (05:39, 05:43, 05:48) ; chez nous « Schritt 1 » à « Schritt 5 », qui ne disent rien.
  - Carte : la maquette montre environ 28 noms et un seul trajet rouge. Chez nous il y a en plus des points rouges, trois étiquettes d'état et des trajets de plusieurs couleurs : on cherche plus longtemps ce qui presse.
  - Téléphone : la maquette laisse plus de place à la ville ; chez nous la bande des moteurs et les trois nombres prennent le haut.
- Pas comparé : les vues Historique, Simulation, Prévision, la visite et l'intérieur des maisons.

## FINI (23.12., 17:55)

État réuni 100ee908c82, rejoué sur deux jeux de données inventées, 1440 et 390 : test-28, 35-haustakt, 36-liegt, 37-zuerst, 41-hundert, 49-ein-bild, 50-neun-uhrzeiten, 20 passages, tous complets. Rien de cela n'est rejoué avec de vraies données.

Reste ouvert, une ligne par point :

- Premier dessin au téléphone ralenti 4 fois : 1,5 s pour 1,2 s voulu (mesuré vers 17:00) ; ouvrir une maison par commande prend 240 à 335 ms.
- test-23-stadt : A2 et A3 rouges avec les données d'essai, déjà avant ce lot ; sort avec le code 0 même rouge.
- test-12-bezug et test-27-proben : ne passent pas avec `muster-bew/` (l'essai suppose d'autres données).
- La même personne est proposée dans plusieurs cas ; chaque cas le dit, mais pas le haut de la page.
- « Kein anderes Auto gefunden » pour un TÜV sans autre voiture : écrit, jamais vu à l'écran.
- La barre grise vide du Fuhrpark : pas reproduite ici ; C2-PLAN-ABNAHME ne la voit plus.
- Maquette du Chef : seule la première vue est comparée ; ligne de temps « Schritt 1 à 5 » sans heure, carte plus chargée.
- Le nom « Leitwerk » : mes textes à l'écran n'écrivent pas « Planspiel » ; le reste est à SEITE.

### Vitesse au doigt : pistes laissées par C2-PREMIUM-TELEFON (17:55), pas travaillées

Ses mesures, pas les miennes : 360 × 780, ralenti 4 fois, données d'exemple, un à trois essais par geste, ± 50 ms.

- Au-dessus de 150 ms : Verlauf 150–300, Simulation 280–300 (490 la première fois), Vorschau 190–300, Jetzt 150–340, maison 215–310, Vollbild 295–330, Legende 230–255.
- Changer de mode : `kopf()` force le calcul de toute la page (30 à 60 ms). Garder les quatre boutons au lieu de les refaire : essayé, aucun gain. Piste pas vérifiée : `--mode` est posé sur la racine à chaque clic.
- Fenêtres : `showModal()` seul prend 90 à 110 ms.
- Après le premier passage dans un mode, un deuxième dessin complet (170 à 290 ms) peut retarder le clic suivant.
