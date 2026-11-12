# KONZEPT Le Wochenplan en lignes : une Baustelle, une ligne, trois Schichten

Version 1 du 06.10.2026, clause 374. Proposition de conception et d'architecture : ce qui est décrit comme cible reste à construire, et ce document ne construit rien. Il attend l'accord de le propriétaire et la réponse aux six questions du §11.

## 0 Le Wortlaut qui fait foi

Wortlaut 374 (06.10.2026), premier message, mot pour mot :

« le wochenplan doit etre restructuré. ca doit etre un baustelle par zeile. donc lorsquon programme un baustelle..le meme baustelle doit avoir toute la ligne vide. quand un baustelle est programmer sur plusieurs jour on doit avoir la possibilité de dupliquer completement toutes ls infos du baustellekasten pour le jour suivant.( mitarbeiter , ansprechspartner , nom du baustelle , A-nummer , materiel  usw) bref la duplication 100% du jour concerné doit etre possible. avant maintenant d adapter ou de modifier le jour dupliqué selon la convenance. et un baustelle doit etre sur  une meme horizontal quelquen soit sa longueur( le nombre de miarbeiter)..un meme bautelle etant sur un meme zeile doit etre sur une meme Horizontal. le baustelle doit egalement avoir une option Rum und die uhr ( sur 2 ou 3 schicht) et on doit aussi pourun meme baustelle pouvoir programmer le fruhschicht , spaetschicht et nachschicht . c est tres tres important de garder cet alignement. et lorsqu on veut creer un nouveau baustelle l heure doit venir non remplie..sinon ca peut creer des erreurs..c est tjrs a nous meme de meme l heure. L orsque un baustelle n est pas completement remplie..genre on a mis une fonction sans nom ou il ya des details qui manquent , il doit avoir une couleur forte qui caracterise et localise ces chantiers la a premiere vue d oeil..peut etre rouge foncé.. ..la vue du wochenplan dans la version mobile doit egalement etre optimisé.. propose moi dabord un concept melleur et optimisé du wochenplan »

Second message, le même jour, mot pour mot :

« donne moi un concept meilleur qui repond a toutes ces attentes et a d autre dont je n ai meme pas penser »

Les ordres déjà en vigueur que ce concept ne touche pas : la clause 348 (au téléphone, le plan reste horizontal, sept colonnes côte à côte, jamais un jour par rangée) ; les clauses 338, 343 et 344 (au téléphone, tous les blocs d'analyse et le Planungsassistent restent au-dessus du plan) ; la règle des menus (aucune entrée existante n'est retirée ni renommée, « Team vom Vortag » reste).

## 1 Ce qui se passe aujourd'hui, mesuré dans le code

Le modèle de données est déjà le bon : un Kasten (`week.blocks[bi]`) est UNE Baustelle pour toute la semaine, avec sept jours (`days[0..6]`), ses lignes de personnel (`pers[pi].perDay[0..6]`) et son matériel (`mat`, chaque ligne portant son jour). C'est l'affichage qui défait cette unité.

| Constat | Où | Effet à l'écran |
| --- | --- | --- |
| La grille est faite de sept colonnes indépendantes ; chaque jour empile ses propres cartes, dans l'ordre où il les trouve actifs. | `WochenboardGrid`, App.jsx l. 5553, `grid=days.map(...)` | Une Baustelle active lundi et mardi tombe en 1re position le lundi et en 3e le mardi dès qu'une autre commence le mardi. L'œil perd la ligne. |
| La carte a une hauteur fixe. | styles.js l. 537, `.wm-card{height:152px; overflow:hidden}` | Au-delà de trois ou quatre personnes, l'équipe est coupée sans le dire. |
| Une nouvelle Baustelle reçoit une heure qu'on n'a pas tapée. | App.jsx l. 6873 (`addForDay`) et l. 7339 (réactivation d'un jour) : `uhrzeit="07:00-15:00"` | Une heure fausse passe pour une heure planifiée et part au Lohn, au Leistungsnachweis et chez le Mitarbeiter. |
| Un jour ne porte qu'une heure par Kasten. | `leererTag()`, woche.js l. 523 | Früh, Spät et Nacht d'une même Baustelle ne peuvent vivre que dans des Kästen séparés, posés n'importe où dans la grille. |
| La duplication existe pour le Kasten entier (nouveau Kasten à côté), et « Team vom Vortag » copie fonctions et noms sans rien écraser. | App.jsx l. 7025 (`dupB`) et l. 6645 | Rien ne copie UN jour complet (nom, Kunde, A-Nummer, Ansprechpartner, Treffpunkt, Material, équipe) sur le jour suivant. |
| Rien ne signale un Kasten incomplet. La couleur de la carte suit le statut (`wbStatus`, l. 5540) : vert, bleu, ambre, rouge pour « kritisch » ou « Ausfall ». | App.jsx l. 5540 | Une fonction sans nom, une heure vide ou une A-Nummer manquante ne se voient qu'en ouvrant le Kasten. |
| Au téléphone, la grille garde une largeur minimale de 1080 px. | styles.js l. 529 | On défile beaucoup, sans repère de la Baustelle ni du jour. |

## 2 Le principe : la Baustelle est une ligne, le jour est une colonne

Le Wochenplan devient un tableau à deux entrées. Chaque Baustelle occupe sa ligne pour toute la semaine ; chaque jour est une colonne. Une case vide d'une ligne reste à SA Baustelle : aucune autre ne vient s'y loger. C'est la lecture littérale de « le meme baustelle doit avoir toute la ligne vide ».

```
            │ Mo 05 │ Di 06 │ Mi 07 │ Do 08 │ Fr 09 │ Sa 10 │ So 11 │
────────────┼───────┼───────┼───────┼───────┼───────┼───────┼───────┤
Köln Hbf    │ ████  │ ████  │ ████  │   ＋  │   ＋  │       │       │
A-4711 · DB │ 6 MA  │ 6 MA  │ 5 MA  │       │       │       │       │
────────────┼───────┼───────┼───────┼───────┼───────┼───────┼───────┤
Bonn Beuel  │       │ ████  │ ████  │ ████  │ ████  │       │       │
A-4720 · DB │       │ 3 MA  │ 3 MA  │ 3 MA  │ 3 MA  │       │       │
────────────┼───────┼───────┼───────┼───────┼───────┼───────┼───────┤
Siegburg ◷  │ F ███ │ F ███ │ F ███ │ F ███ │ F ███ │       │       │
rund um die │ S ███ │ S ███ │ S ███ │ S ███ │ S ███ │       │       │
Uhr · 3×8 h │ N ███ │ N ███ │ N ███ │ N ███ │ N ███ │       │       │
```

Quatre règles tiennent l'alignement, quelle que soit la longueur de l'équipe.

2.1 La grille est UNE seule grille CSS (`display:grid`), une colonne d'étiquette puis sept colonnes de jour, et non plus sept piles indépendantes. Toutes les cases d'une ligne partagent la même hauteur : celle du jour le plus chargé de cette ligne. Une Baustelle de douze personnes fait une ligne haute, ses sept cases restent sur la même horizontale.

2.2 La hauteur fixe de 152 px tombe. La case montre toute l'équipe. Pour les très grandes équipes, un réglage de densité (§9.4) passe chaque personne sur une ligne fine « SA · Kowal » ; rien n'est jamais coupé en silence. Si un affichage abrège, il le dit (« + 4 weitere »).

2.3 La colonne d'étiquette reste collée à gauche quand on défile vers la droite, et la ligne des jours reste collée en haut quand on défile vers le bas. On sait toujours quelle Baustelle et quel jour on regarde. Elle porte le nom, l'A-Nummer, le Kunde, le nombre de Schichten de la semaine, la marque d'incomplétude de la ligne (§6) et le menu de la ligne (dupliquer la semaine, ajouter une Schicht, supprimer).

2.4 L'ordre des lignes est stable. Une Baustelle qui continue la semaine suivante y garde sa place (§8.2). Par défaut, les lignes se rangent par premier jour d'activité ; le planificateur peut les déplacer à la main, et cet ordre est retenu.

## 3 Früh, Spät, Nacht et « rund um die Uhr » : les Schichtspuren

Une même Baustelle peut porter jusqu'à trois Schichten par jour. Dans sa ligne, chaque Schicht est une **Spur** (une sous-ligne) : F pour Frühschicht, S pour Spätschicht, N pour Nachtschicht, T pour une Tagschicht de douze heures. Les Spuren d'une Baustelle sont empilées dans sa ligne, toujours dans le même ordre (F, S, N), et alignées d'un jour à l'autre : la Nacht du mardi est exactement à côté de la Nacht du lundi. C'est le « c est tres tres important de garder cet alignement ».

3.1 **Le menu de la ligne** offre « Schicht hinzufügen » avec Früh, Spät, Nacht ou Tag, et l'option **Rund um die Uhr** :
2 Schichten (Tag et Nacht, deux fois douze heures) ou 3 Schichten (Früh, Spät, Nacht, trois fois huit heures). L'option crée les Spuren manquantes sur les jours actifs de la Baustelle, avec le nom, l'A-Nummer, le Kunde, l'Ansprechpartner et le Treffpunkt de la Baustelle, et **sans heure ni personne** : ni l'heure ni l'équipe ne se devinent.

3.2 **L'heure n'est jamais posée par l'app** (§4). Pour ne pas la retaper chaque jour, la Spur offre des pastilles de proposition, par exemple « 06:00-14:00 », « 14:00-22:00 », « 22:00-06:00 ». Elles ne remplissent rien d'elles-mêmes : c'est le clic du planificateur qui écrit l'heure, et le clic est enregistré au Verlauf comme sa saisie. (Question 2 du §11.)

3.3 **La couverture des 24 heures se contrôle.** Quand une Baustelle est en « rund um die Uhr », l'app compare les heures des Spuren du jour : un trou (« 22:00 bis 22:30 unbesetzt ») ou un chevauchement (« Spät und Nacht überlappen 30 Min ») s'affiche sur la ligne. C'est un avertissement, pas un refus : une passation de trente minutes peut être voulue.

3.4 **La Nacht est rangée au jour où elle commence.** Une Nacht de « 22:00-06:00 » le lundi est dans la case du lundi, avec la mention « bis Di 06:00 ». Le calcul existe déjà (App.jsx l. 6539, le passage de minuit) ; seul l'affichage le dit désormais.

3.5 **Les gardes entre Spuren.** La même personne en Spät le lundi puis en Früh le mardi n'a que huit heures de repos : la règle des onze heures (`ruheVerstoesse`, déjà dans la maison) le signale sur les deux cases. La même personne dans deux Spuren du même jour est une Doppelschicht et se signale de même. Ces gardes jouent aussi au moment de la duplication (§5.4).

3.6 **Pourquoi une Spur est un Kasten, techniquement.** Chaque Schicht a sa propre équipe, ses heures, son Leistungsnachweis, ses confirmations, son chat et sa paie. Toutes ces chaînes sont aujourd'hui accrochées au Kasten (`week.tag_bi_d_pi` pour la confirmation, `sid` pour l'identité de la Schicht). Faire de chaque Spur un Kasten à part entière, rattaché à sa ligne par deux clés nouvelles, garde intacte toute la maison : Lohn, LN, Bestätigung, Durchführung, Datencenter. Les deux clés (§10) ne sont posées que lorsqu'elles existent : une semaine ancienne se relit à l'identique, chaque Kasten y devient simplement sa propre ligne. Les Spuren nouvelles sont ajoutées en fin de liste et regroupées à l'affichage, ce qui évite la renumérotation que la duplication actuelle doit annoncer (App.jsx l. 7027).

## 4 Une nouvelle Baustelle naît sans heure

Les deux poses de « 07:00-15:00 » disparaissent : à la création (`addForDay`) et à la réactivation d'un jour (l. 7339). Le champ Uhrzeit arrive vide, avec son exemple en filigrane (le placeholder existe déjà). Une Schicht sans heure compte zéro heure : elle est donc incomplète et se voit en rouge foncé (§6) tant que l'heure n'est pas tapée. L'erreur que tu décris (une heure supposée qui part au Lohn) devient impossible, et l'oubli devient visible.

## 5 Dupliquer un jour à 100 %, puis l'adapter

5.1 **Le geste.** Chaque case porte un bouton « ⧉ → » (« Tag auf den Folgetag duplizieren »). Au téléphone, il est dans le menu de la case. Au clavier, sur ordinateur, Ctrl+D sur une case sélectionnée fait la même chose.

5.2 **Ce qui est copié, intégralement**, du jour J vers le jour J+1, dans la même ligne et la même Spur :
le nom de la Baustelle du jour, l'Uhrzeit, le Kunde, l'A-Nummer, la Projekt-Nr, la Share-ID, la SAP-Nr, le Treffpunkt, l'Ansprechpartner, le Zusatz de la case ; chaque ligne de personnel avec sa Funktion, sa Zweitfunktion, le nom gemeldet et son identifiant, le nom abgerechnet et son identifiant (c'est l'homme qui va au chantier, clauses 376 et 378), la case « mit Auto », la lettre du Leistungsnachweis ; chaque ligne de matériel du jour, avec quantité, unité, Box, destinataire.

5.3 **Ce qui n'est pas copié**, parce que cela appartient au jour vécu et non au jour prévu : le statut (Erfolgreich, Problem, Ausfall), la marque « kritisch », les coches LN, RE, LO, les confirmations des Mitarbeiter, les Ist-Zeiten, les scans QR du matériel (ce qui est physiquement sorti). Chaque case copiée reçoit un nouvel identifiant de Schicht (`sid`), comme le fait déjà la duplication du Kasten. (Question 3 du §11.)

5.4 **Les gardes jouent avant d'écrire.** Pour chaque personne copiée, la porte qui décide déjà de la duplication du Kasten (`tuerFuerName`) est interrogée pour le jour J+1 : absence, Urlaub, certificat expiré ce jour-là, repos de onze heures, Doppelschicht. Une personne refusée n'est pas copiée ; sa fonction reste, sans nom, donc en rouge foncé, et le message dit qui et pourquoi (« ⛔ Kowal kann am Mi nicht eingeplant werden, Urlaub »).

5.5 **Si le jour suivant est déjà rempli**, rien n'est écrasé sans question. Trois réponses : « Überschreiben », « Nur leere Felder ergänzen », « Abbrechen ». (Question 4 du §11.)

5.6 **Dupliquer sur plusieurs jours d'un coup.** Le menu de la case offre aussi « Duplizieren bis … » : jusqu'à vendredi, jusqu'à dimanche, ou sur les seuls jours ouvrés. Le dimanche dupliqué « vers le lundi » passe dans la semaine suivante, à la même ligne (§8.2).

5.7 **Ce qui est copié se voit comme copié.** Une case dupliquée porte la petite mention « ⧉ von Mo » jusqu'à ce que le planificateur y change quelque chose ou la valide d'un clic. On voit d'un regard les jours qui n'ont pas encore été adaptés, ce qui répond à « avant maintenant d adapter ou de modifier le jour dupliqué ».

5.8 **Annuler.** Pendant dix secondes, le message de la duplication porte « Rückgängig ». Et le Verlauf garde l'acte (« Tag dupliziert, Mo → Di, Köln Hbf, 6 Personen, 2 abgewiesen »).

5.9 **Un seul message par personne.** Un Mitarbeiter copié sur quatre jours reçoit une seule notification groupée (« Köln Hbf, Di bis Fr, bitte bestätigen »), et non quatre. Le regroupement existe déjà (`benachrichtigungenBuendeln`).

## 6 Le rouge foncé : ce qui manque se voit au premier coup d'œil

6.1 **La règle de complétude**, appliquée à chaque Schicht (une case d'une Spur). Une Schicht est complète quand elle porte : le nom de la Baustelle, une Uhrzeit au bon format, le Kunde, l'A-Nummer, l'Ansprechpartner, au moins une personne, et, pour chaque ligne de personnel, une Funktion ET un nom. (Question 1 du §11 : la liste exacte des champs obligatoires est la tienne.)

6.2 **La couleur.** Une Schicht incomplète est peinte en rouge foncé, bordeaux (`#7F1D1D`), sur toute la case et non sur un simple liseré, avec la mention en clair « UNVOLLSTÄNDIG · 2 fehlen ». Ce rouge est distinct du rouge actuel de « kritisch » et « Ausfall » (un liseré rouge vif), pour que les deux sens ne se confondent jamais. La mention écrite et le pictogramme ⛔ restent pour les personnes qui distinguent mal les couleurs, et pour l'impression.

6.3 **Ce qui manque est nommé, à sa place.** Dans la case, le champ manquant est montré là où il devrait être : la ligne « SIPO · (Name fehlt) », l'heure « ⏱ Uhrzeit fehlt ». Au survol (ou d'un appui au téléphone), la liste complète : « Uhrzeit, Ansprechpartner ». Un clic ouvre le Kasten directement sur le premier champ manquant.

6.4 **La ligne et la semaine le disent aussi.** L'étiquette de la ligne porte un point bordeaux et le nombre de Schichten incomplètes de la Baustelle. L'en-tête de la semaine porte un compteur « 5 Schichten unvollständig » ; un clic filtre la grille sur elles, un second saute de l'une à la suivante.

6.5 **Deux niveaux, pour que le rouge garde sa force.** Le rouge foncé est réservé à ce qui empêche la Schicht de se dérouler ou d'être payée. Ce qui est souhaitable sans être bloquant (pas de matériel, pas de véhicule, Nachweis-Template non choisi) reste en ambre discret. Si tout devenait rouge, plus rien ne le serait.

## 7 Le téléphone

La clause 348 tient : le plan reste horizontal, sept jours côte à côte, jamais un jour par rangée ; et les blocs d'analyse restent au-dessus. Dans ce cadre, cinq changements.

7.1 **La colonne d'étiquette devient étroite et collée** (environ 92 px) : nom abrégé de la Baustelle sur deux lignes, A-Nummer, point bordeaux. Quand on fait défiler les jours, on sait toujours de quelle Baustelle on parle.

7.2 **Une colonne de jour fait environ 78 % de la largeur restante**, avec accrochage au jour (`scroll-snap`) : on voit un jour en entier et le bord du suivant, et un balayage passe d'un jour au suivant sans s'arrêter entre deux.

7.3 **Une barre des jours collée en haut** : sept pastilles « Mo 05 … So 11 », chacune avec son nombre de Schichten et un point bordeaux s'il y a de l'incomplet ce jour-là. Un appui saute au jour. À l'ouverture, la grille se place sur aujourd'hui.

7.4 **La case est compacte par défaut** : heure, Funktion et nom sur une ligne chacun, pastilles F, S, N lisibles. Les zones d'appui font au moins 44 px. Le bouton « ⧉ → » et les autres gestes passent dans un menu ouvert par appui long ou par le bouton « ⋯ » de la case.

7.5 **Le Kasten s'ouvre en tiroir depuis le bas**, comme le Planungsassistent du lot I, au lieu de pousser la grille vers le bas : on garde la ligne sous les yeux pendant qu'on la remplit.

## 8 Ce à quoi tu n'as pas encore pensé

8.1 **La Sollbesetzung de la Baustelle.** On décrit une fois l'équipe requise (« 1 SAKRA, 2 SIPO, 1 BÜP ») sur la ligne. Chaque Schicht se compare à elle : une fonction requise absente rend la Schicht incomplète, une fonction en trop se signale en ambre. La règle du §6 devient alors exacte au lieu d'être générale.

8.2 **La ligne traverse les semaines.** Une Baustelle qui continue la semaine suivante y garde sa place et son identité de ligne. « Woche kopieren → +7 Tage » emporte les lignes avec elles, et la vue « Wochen-Übersicht » peut lire une Baustelle sur plusieurs semaines comme une seule bande.

8.3 **Les jours sans Schicht d'une Baustelle en cours se distinguent.** Entre le premier et le dernier jour d'une Baustelle, une case vide est grisée et hachurée (« kein Einsatz ») ; avant et après, elle est simplement vide. On voit d'un regard une interruption, prévue ou oubliée.

8.4 **Le réglage de densité.** Trois tailles d'affichage, retenues sur l'appareil (la même mémoire que l'affichage existant, `josan:anzeige`) : « Übersicht » (nombre de personnes et fonctions manquantes seulement), « Normal », « Detail » (toute l'équipe, matériel, Treffpunkt).

8.5 **L'impression et le PDF suivent la même grille.** Le plan imprimé pour une Baustelle ou pour la semaine garde une Baustelle par ligne et les Spuren alignées, avec la mention « UNVOLLSTÄNDIG » lisible en noir et blanc.

8.6 **La Baustelle se suit dans la grille par la recherche.** La recherche et les filtres existants (Kunde, Mitarbeiter, Funktion, Auto, Status) gardent les lignes en place et estompent ce qui ne correspond pas, au lieu de faire disparaître des cartes : l'alignement survit au filtre.

8.7 **Le Lohn n'est pas touché.** La Spur (F, S, N, T) est une étiquette de planification. La paie continue de se calculer sur les heures saisies et sur les règles existantes (nuit, dimanche, jour férié), qui lisent l'heure et non l'étiquette. Aucune règle de paie ne change par ce concept.

8.8 **Les profils en lecture seule** voient exactement la même grille, sans boutons d'écriture. Le Mitarbeiter garde sa colonne « mit Auto ».

## 9 Les lots, dans l'ordre de construction

| Lot | Contenu | Pourquoi dans cet ordre |
| --- | --- | --- |
| A | La grille en lignes (§2), la hauteur libre, les colonnes collées, l'ordre stable ; l'heure qui naît vide (§4). | C'est le cœur de la demande et la base de tout le reste. |
| B | Le rouge foncé (§6) avec la règle de complétude, le compteur, le filtre et le saut. | Dès que l'heure naît vide, il faut que l'oubli se voie. |
| C | La duplication à 100 % (§5), avec ses gardes, « bis … », l'annulation et le message groupé. | Elle s'appuie sur la ligne (A) et produit des cases à contrôler (B). |
| D | Les Spuren F, S, N, T et « rund um die Uhr » (§3), la couverture des 24 h, les gardes de repos. | Le changement de modèle le plus profond, posé sur une grille déjà stable. |
| E | Le téléphone (§7). | Il reprend la grille A à D et l'adapte. |
| F | La Sollbesetzung, la ligne à travers les semaines, la densité, l'impression (§8) ; le Tutorial, les cinq langues, les bancs. | Les compléments, une fois le socle vérifié. |

Chaque lot se vérifie dans le navigateur, en local puis sur le staging, sur ordinateur et à 375 px, avant d'être déclaré livré. Les ancres d'écran existantes (`wochenplan.raster`, `wochenplan.karte`, `wochenplan.besetzung`, `wochenplan.fuss`) sont conservées, parce que les sondes et le Tutorial les visent.

## 10 Le modèle de données, en deux clés

Deux clés nouvelles sur le Kasten, sur la doctrine de `n` (Nachweis) et `e` (Eigentum) : elles ne sont posées que lorsqu'elles existent, et une semaine ancienne se relit sans rien perdre ni rien gagner.

| Clé stockée | Champ | Sens |
| --- | --- | --- |
| `z` | `zeileId` | L'identifiant de la ligne (de la Baustelle). Les Kästen qui le partagent sont les Spuren d'une même ligne. Absent : le Kasten est sa propre ligne. |
| `s` | `spur` | « F », « S », « N » ou « T ». Absent : Schicht unique, sans étiquette. |

L'ordre manuel des lignes est un tableau d'identifiants de ligne porté par la semaine (`reihenfolge`), posé lui aussi seulement s'il existe. Aucune donnée existante n'est migrée : la semaine actuelle s'affiche dans le nouvel écran dès le lot A, chaque Kasten sur sa propre ligne.


## 11 Les six réponses de le propriétaire, et ce qu'elles changent

Wortlaut 375 (06.10.2026), mot pour mot : « 1 ) toutes les infos 2 ) heures vides 3 ) non 4)ca doit etre le plus confortable possible on doit avoir tout les outils a notre dispo  5) au choix ..ca peut aller meme a 3 schicht avec le nachtschicht  6) oui ». Le « non » du point 3 a été précisé le même jour, par la question posée en retour : « Ne pas copier le vécu ».

| Question | Réponse | Ce qui change dans le concept |
| --- | --- | --- |
| 1 Champs obligatoires | « toutes les infos » | Une Schicht n'est complète que si elle porte TOUT : le nom de la Baustelle, l'Uhrzeit au bon format, le Kunde, l'A-Nummer, l'Ansprechpartner, le Treffpunkt, au moins une personne, une Funktion et un nom sur chaque ligne de personnel, le matériel, l'Anfahrt. Le niveau ambre du §6.5 disparaît : tout manque est rouge foncé. Pour qu'une Schicht qui n'a réellement besoin d'aucun matériel ou d'aucun véhicule puisse être complète, le Kasten porte deux cases explicites, « Kein Material nötig » et « Ohne Fahrzeug » ; cocher l'une d'elles EST l'information. Le vide, lui, ne vaut jamais réponse. |
| 2 Rund um die Uhr | « heures vides » | Aucune pastille de proposition (le §3.2 tombe). L'heure de chaque Spur se tape à la main. |
| 3 Ce que la copie ne reprend pas | « non », précisé : ne pas copier le vécu | Le §5.3 tient, à une exception près fixée le lendemain par la clause 378 : le nom de « abgerechnet als » est copié, parce que c'est l'homme qui va au chantier (clause 376). Statut, kritisch, LN/RE/LO, abgerechnet, confirmations, Ist-Zeiten et scans QR ne sont jamais copiés. |
| 4 Jour suivant déjà rempli | « le plus confortable possible, tous les outils à notre dispo » | La duplication ouvre une feuille complète : choix des jours cibles (le suivant, plusieurs, jusqu'à une date, jours ouvrés seulement, au-delà du dimanche) ; choix de ce qui part (Infos de la Baustelle, Team, Material, cochés tous par défaut) ; pour chaque jour cible déjà rempli, l'aperçu de ce qui s'y trouve et trois réponses, « Überschreiben », « Nur leere Felder ergänzen », « Diesen Tag überspringen ». Le geste rapide « ⧉ → » reste pour le cas simple (jour suivant vide), sans feuille. Annulation pendant dix secondes. |
| 5 Deux Schichten | « au choix », jusqu'à trois avec la Nacht | « Rund um die Uhr » offre le choix libre : deux Schichten parmi Früh, Spät, Nacht et Tag (Tag et Nacht, Früh et Spät, Früh et Nacht, Spät et Nacht), ou trois (Früh, Spät, Nacht). Une Spur peut aussi s'ajouter ou se retirer seule plus tard. |
| 6 Envoi d'une Schicht incomplète | « oui » | Le rouge foncé n'empêche aucun envoi : notification et demande de confirmation partent comme aujourd'hui. Le rouge reste visible pour le bureau jusqu'à ce que tout soit rempli. |

Le concept est accepté avec ces réponses ; la construction commence par le lot A.
