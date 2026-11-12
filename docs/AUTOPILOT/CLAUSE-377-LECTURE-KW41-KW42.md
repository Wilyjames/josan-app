# Clause 377 : la lecture du classeur de la Dispo pour les KW 41 et 42

Écrit le 07.10.2026 par la fenêtre « Tâches manquantes depuis lundi », worktree
`Temp/josan-inv`, branche `inv-377-hotfix`, sur `48ddd0f7`. Rien n'est écrit
dans l'application par ce document : il ne contient qu'une LECTURE, mesurée, et
les défauts qu'elle a montrés.

## 0. Le Wortlaut qui fait foi

Clause 377 (07.10.2026), mot pour mot :

« @"C:\Users\wilfr\Downloads\Einsatzplanung Dispo 2026 (3).xlsx" ensuite tu dois
planifier le woche du 05 et du 12 dans l application en conformité avec tout les
anforderungent...Quelquen soit la longueur d un schicht tout la ligne doit etre
sur la meme horizontal . tu vas uniquement planifier le kw 41 et 42.. tu n
oublie aucun detail...tu prend la planification dans l excel...tu le fais
uniquement quand tu as tout corriger »

Deux conditions en sortent, et elles sont tenues ici : la planification n'entre
dans l'app que « quand tout est corrigé », donc après la grille en lignes de la
clause 374, que porte la fenêtre « Wochenplan restructuring » ; et « aucun
détail » ne doit se perdre, ce qui exige de savoir AVANT ce que le lecteur de la
maison ne sait pas encore placer.

## 1. Comment la lecture a été faite

Par l'adaptateur de la maison, `src/lib/dispoImport.js`, fonction `dispoLesen`,
avec la fenêtre obligatoire de la règle 31 (clause 223) : `von 2026-10-05`,
`bis 2026-10-18`. Le classeur a été lu par `xlsx` en lecture seule. Aucun
`dispoZusammenfuehren`, aucune écriture, aucun geste dans l'app.

Les deux onglets retenus sont « 05.10.26-11.10.26 » (KW 41, lundi 2026-10-05) et
« 12.10.26-18.10.26 » (KW 42, lundi 2026-10-12). Les soixante-cinq autres
onglets du classeur sont hors fenêtre et n'ont pas été touchés.

Ce que le lecteur rend, en nombres : 1 413 cellules lues, 987 affectées, 262
proposées, 145 inconnues, 416 de structure, 10 sans cible, 70 doublons. Côté
contenu : 19 Kästen pour la KW 41, 7 pour la KW 42.

## 2. La grammaire mesurée de ces deux onglets

Sept blocs de six colonnes, un par jour : A à F lundi, G à L mardi, M à R
mercredi, S à X jeudi, Y à AD vendredi, AE à AJ samedi, AK à AP dimanche. Dans
chaque bloc, la première colonne porte le nom de la Baustelle puis les fonctions
du personnel, les trois suivantes les marques LN, LO et RE, la cinquième
l'Uhrzeit puis les noms « gemeldet als », la sixième le Kunde avec sa A-Nummer
puis les noms « abgerechnet als ». Les lignes nommées « Ansprechpartner » et
« Treffpunkt » portent leur valeur dans la cinquième colonne du même bloc ; le
matériel (« FA 55 M », « ATWS 400 M », « 4 X Sh2 Scheiben », « 2 X Büp
Material ») s'écrit dans la première ; « SAP: », « Share-ID: » et la mise en
garde « ACHTUNG MAßNAHME IST NICHT VON JOSAN » s'écrivent au même endroit.

## 3. Les quatre défauts mesurés avant d'écrire quoi que ce soit

**① Les absences de la KW 41 ne sont lues par personne.** L'onglet porte en tête
un bloc « Mitarbeiter Abwesendheit » (lignes 3 à 7) : « Boris Mbatchou
06.10.2026 Bahnarzt », « Fabian Manga 06.10.2026 Bahnarzt », « Noute Michel
06.10.2026 Bahnarzt », chacun avec « 13h » en colonne D et « In frankfurt » en
colonne E, plus une ligne « Hermann ». `dispoLesen` rend `absenzen: []`. La
cause est nommée : `ABSENZ_MUSTER` (dispoImport.js ligne 418) n'accepte que la
forme « Nom : von JJ.MM.AAAA bis JJ.MM.AAAA », alors que ces lignes portent UNE
date, une heure et un motif. Les dix cellules reviennent en « unbekannt / kein
Kasten ». Trois hommes en rendez-vous Bahnarzt le mardi 06.10 à 13 h à Francfort
seraient donc planifiés sur un chantier si l'on écrivait en l'état.

**② Le mercredi de la KW 41 est coupé en deux Kästen.** Le Kasten
« Niederbrechen/Bad Camberg » commence ligne 9 en colonne M, avec son Uhrzeit
22:00-06:00 et son Auftrag Infrago A837457, et ses cinq premières personnes
(lignes 10 à 14). À partir de la ligne 15, le même mercredi continue (BÜP Timon
Neuber, BÜP Dylan Rühl, HIBA Yannick Fongang, HIBA, BED Yves Mendoza, HFE Fahad
Ahmad, HFE Evrey Vaneck Nya, Fahrer Foko Yannick), mais ces lignes tombent dans
le Kasten ancré sur le MARDI (« ( FSG ) Bf Lambrecht (Pfalz) », ligne 15 colonne
G). Mesuré dans le rendu du §4 : le Kasten 2 porte un mercredi qui n'est pas le
sien, et son Ansprechpartner « 4.2 : Nico 015116576577 » part dans le Kasten 3.
L'équipe du mercredi se retrouve ainsi partagée entre trois Kästen.

**③ « BETRA » est lu comme une Uhrzeit.** Ligne 29, bloc du mardi : la cinquième
colonne porte « BETRA » là où elle porte ailleurs une heure. Le lecteur l'écrit
dans `days[].uhrzeit` (voir Kasten 4, mardi, « Uhrzeit BETRA »), alors que la
clause 247 veut la Betra dans le Schicht-Detail, et que `dispoZusammenfuehren`
connaît déjà un champ `betra` (ligne 945). Une Schicht entrerait donc sans heure
et avec une fausse heure.

**④ Ce que les nombres disent encore.** 145 cellules « unbekannt » et 70
« duplikate » sur les deux semaines. Les doublons viennent des noms répétés
d'une ligne à l'autre (le même homme sur plusieurs postes) et ne sont pas
inquiétants ; les inconnues, elles, demandent le même traitement que le ① avant
toute écriture.

## 3 ter. Les 145 inconnues ouvertes, et ce qu'elles coûtent à ce document

Le 07.10 en fin d'après-midi, la fenêtre « Wochenplan restructuring » a fait ce
que le ④ se contentait de réclamer : elle a fait tourner le lecteur à blanc sur
le classeur et comparé CELLULE PAR CELLULE. Les 145 inconnues avaient un
contenu, et le voici, dans ses mots :

« tous les postes ouverts (fonction sans nom). Ludwigshafen, Kaiserslautern,
Neustadt et Göppingen arrivent sans un seul poste » ; « SA ( KOORDINATOR ) :
Antoine Kamdem disparaît de Lohr am Main (A639419) » ; « Fahrer Foko Yannick
(Niederbrechen), Scheibensteller ? Blend Lushaku, BED Zöllner Honore Kaptuemen
Nzoupet : trois personnes perdues » ; « une heure saisie en heure Excel
(Offenbach, E30) arrive en 0.875 » ; « FA 55 M, FA 60 M, FA 300 M et ATWS 60 M
ne deviennent pas du matériel » ; « SAP, Share-ID et Projekt Nr finissent en
remarques au lieu de leurs champs ».

le propriétaire l'avait dit avant nous : le lecteur ne lit pas correctement CE fichier.

**CE QUE CELA FAIT AU §5 DE CE DOCUMENT, ET IL FAUT LE DIRE SANS L'ADOUCIR.**
Le plan lu au §5 a été produit par CE lecteur, celui-là même. Ce n'est donc plus
une référence : c'est le PROCÈS-VERBAL DE CE QUE LE LECTEUR CASSÉ RENDAIT le
07.10 à midi. Quatre Baustellen y figurent sans un seul poste, trois personnes
n'y sont pas, une heure y est un nombre, et du matériel y est absent.

Le pas 5 de la procédure disait « comparer au plan lu au §5 ». Tel quel, ce pas
était un piège PARFAIT : l'import aurait reproduit fidèlement la perte, la
comparaison aurait collé sur tous les points, et le rapport aurait conclu à la
réussite. Un verdict vert qui prouve que le défaut a bien été recopié.

Le pas 5 est donc corrigé ci-dessous : la référence est le CLASSEUR, relu par le
lecteur CORRIGÉ, et le §5 ne sert plus qu'à une seule chose, qui reste utile —
montrer, par différence, que les sept pertes ont bien disparu.

Les deux conditions du feu vert sont maintenant trois, et elles tiennent
ensemble. La fenêtre qui coordonne a tranché le 07.10 : la chaîne part SANS le
correctif du lecteur, cette bascule est l'INTERMÉDIAIRE de la clause 392, et le
lecteur corrigé entre dans la FINALE. L'import ne tombe donc pas entre les deux
bascules, il attend la seconde.
1. la production sert un morceau qui porte `wm-zeilen` (la grille en lignes) :
   c'est la bascule intermédiaire ;
2. le lecteur corrigé est déployé, avec son banc construit sur les cellules
   exactes de ces deux onglets : c'est la bascule finale. La fenêtre Wochenplan
   ne pose son correctif sur `v2-socle` qu'après le verdict de la suite de
   Responsive et après le « chaîne finie » de la coordination, sinon la tête
   bouge sous la suite ;
3. une relecture à blanc du classeur par le lecteur corrigé rend les quatre
   Baustellen avec leurs postes, les trois personnes retrouvées, l'heure
   d'Offenbach en heure, le matériel en matériel, et SAP, Share-ID et Projekt Nr
   dans leurs champs. Tant que cette relecture n'est pas FAITE et LUE, rien ne
   se supprime et rien ne s'importe.

## 3 quater. La nouvelle référence du pas 5, et d'où elle vient

Le lecteur corrigé est vert sur `origin/dispo-dieses-blatt` (`fc3fa6ee`), sous
la clause 396, qui porte le Wortlaut de le propriétaire : « le probleme c est que le
lecteur import n etait pas adapter pour ce fichier excel ». Il entre dans la
bascule FINALE, pas avant.

**CE QUE LE LECTEUR CORRIGÉ REND SUR LE VRAI FICHIER**, fenêtre 05.10 au 18.10,
mesuré par la fenêtre Wochenplan. Ce sont ces nombres, et non ceux du §5, que le
pas 5 doit retrouver après l'import :

| | KW 41 (05.10) | KW 42 (12.10) |
| --- | --- | --- |
| Kästen | 20 | 7 |
| Schichten | 55 | 16 |
| Absences | 4 | 0 |

Le §5 de ce document disait **19** Kästen pour la KW 41. L'écart d'un Kasten
n'est pas du bruit : c'est le défaut ② réparé, le mercredi qui tombait dans le
Kasten du mardi. Et les quatre absences sont le défaut ① réparé, les trois
rendez-vous Bahnarzt du 06.10 plus la ligne « Hermann » que `dispoLesen`
rendait en liste vide.

**DEUX CHOSES QUI ONT L'AIR DE DÉFAUTS ET N'EN SONT PAS**, écrites ici pour que
personne ne les « corrige » :
- Le Fahrer Foko Yannick (Niederbrechen) et le « Scheibensteller ? » Blend
  Lushaku entrent SANS fonction, et leur Schicht est rouge foncé. C'est voulu :
  une fonction ne s'invente pas, et un rouge qui dit « je ne sais pas » vaut
  mieux qu'une fonction devinée.
- Vingt et une remarques libres restent « à classer » dans le détail de la
  Schicht. La clause 396 le prescrit : « Les remarques libres (Abnahme,
  Gültigkeit, km, Strecke, description des travaux) vont dans le détail de la
  Schicht, à classer ». En revanche SAP, Share-ID et le numéro de projet ne
  sont PAS des remarques libres : la même clause les veut dans leurs champs, et
  la recette le contrôle.

La relecture à blanc se joue par l'outil de la fenêtre Wochenplan, qui n'écrit
rien :
`node scripts/dispo-trockenlauf.mjs <fichier> 2026-10-05 2026-10-18 <sortie.json>`.
La recette des sept pertes, elle, se joue par
`node scripts/dispo/kw41-42-abnahme.mjs <fichier>` : code de sortie 0 si les
sept ont disparu, 1 sinon AVEC son motif, 2 si le classeur n'a pas pu être lu.
Les deux sont des lectures : aucune n'écrit dans une base.

## 3 bis. La décision de le propriétaire du 07.10 : on supprime, mais on sauvegarde avant

Question posée : la fusion d'un import reconnaît un Kasten par ses titres sur
les sept jours. Si la production porte déjà, pour les semaines du 05.10 et du
12.10, des Kästen venus d'un import plus ancien avec l'autre découpage, un
nouvel import ne les fusionnerait pas : il en poserait d'autres à côté, et la
semaine serait doublée.

Réponse de le propriétaire, mot pour mot : « on supprime mais avant on sauvegarde ».

La marche à suivre, dans cet ordre, et aucun pas ne se saute :

1. LIRE l'état de production des deux semaines et l'écrire dans un fichier
   daté, hors de l'app : la semaine entière, Kasten par Kasten, avec ses
   personnes, son matériel et ses marques. Ce fichier est la sauvegarde, et il
   est relu et compté avant tout le reste.
2. COMPTER ce qui va disparaître, et le dire : combien de Kästen, combien de
   personnes posées, et si l'un d'eux porte déjà un acte vécu (une
   confirmation, une Ist-Zeit, un scan). Un Kasten qui porte du VÉCU ne se
   supprime pas sans que le propriétaire le voie nommé : la clause 375 dit que le vécu
   ne se copie pas, et il ne s'efface pas davantage par commodité.

   L'outil : `node scripts/dispo/gelebtes-nennen.mjs <sauvegarde.json>`. Il
   nomme chaque Kasten et ce qu'il porte, en clair. Codes de sortie : 1 si du
   vécu est trouvé (la suppression s'arrête et remonte à le propriétaire), 0 si les
   cases sont nettes, 2 si le fichier n'est pas lisible.

   **AUCUN DE SES CODES NE VEUT DIRE « VAS-Y », ET IL FAUT LE SAVOIR AVANT DE
   LE JOUER.** Le vécu ne vit pas tout entier dans la cellule :
   `tagDuplizieren.js` le dit, « les confirmations et les Ist-Zeiten ne vivent
   pas dans la cellule ». Un 0 signifie donc « rien DANS LES CASES », et l'outil
   nomme lui-même les trois sources qu'il n'a pas lues. Elles se vérifient à la
   main.

   **UNE CROIX IMPORTÉE ET UNE CROIX COCHÉE À LA MAIN SE RESSEMBLENT**, mesuré
   le 07.10 sur le vrai classeur : l'outil nomme « Lohr Am Main », lundi et
   mardi, coche LN = « X ». Ces croix viennent du CLASSEUR, donc les supprimer
   et réimporter les rendrait à l'identique ; une croix cochée DANS L'APP après
   l'import, elle, serait perdue. Le CHAMP ne porte aucune provenance.

   **MAIS LA SEMAINE, SI**, et la maison le savait avant moi. L'outil qui a
   défait l'import du 16.09
   (`scripts/v10/balayage/excel-import-zuruecknehmen.mjs`) le dit : « aucune
   cellule ne porte d'identifiant Mitarbeiter (`maId`) : c'est la signature
   d'une semaine venue d'Excel et jamais touchée par l'écran ». Le parseur ne
   pose pas d'identifiant, l'écran si — et cet outil en fait un REFUS d'écrire
   dès « une seule cellule avec `maId` ».

   Le raisonnement porte donc sur la SEMAINE et non sur la croix : si personne
   n'a travaillé dans l'écran, personne n'y a coché. La preuve ne vaut que dans
   ce sens, et `gelebtes-nennen.mjs` rend les deux faits CÔTE À CÔTE sans les
   fusionner — des identifiants présents disent seulement que quelqu'un est
   passé, pas quelle croix il a posée. Et la signature ne vaut que sur une
   sauvegarde de la BASE : sur une lecture du classeur elle est vraie d'avance
   et ne prouve rien.

   Ignorer LN pour « réparer » l'outil reviendrait à choisir au hasard de
   perdre la seconde sorte. C'est donc l'outil qui NOMME et le propriétaire qui tranche,
   ce que le pas 2 demande depuis le début — la signature lui donne de quoi
   trancher vite.

   **ET LE GESTE DE SUPPRESSION A DÉJÀ SON PATRON**, éprouvé en production le
   16.09 par ce même outil : deux temps (rien n'est écrit sans `--anwenden`),
   `--welt=prod|staging` obligatoire et jamais de monde par défaut, REFUS si le
   monde n'est plus celui mesuré, PHOTO avant écriture relue dans la base,
   compare-and-swap sur chaque clé, trace au Verlauf, et un chemin de retour
   (`--wiederherstellen=<ts>`). Le pas 3 ne s'invente donc pas : il se calque
   sur ce patron, jusqu'au chemin d'accès (jeton du coffre Windows, référence
   du projet lue dans `.env`).
3. SUPPRIMER les Kästen de ces deux semaines, et seulement ceux-là.
4. IMPORTER depuis le classeur, avec la fenêtre 05.10 au 18.10, ET PAR LA PORTE
   DE L'APP, c'est à dire la Dispo-Vorschau. Ce n'est pas une préférence de
   confort : c'est ce chemin qui appelle `zeilenZuordnen(week)`
   (`dispoImport.js:931`), la fonction qui donne une `zeile` COMMUNE aux Kästen
   de même nom et même A-Nummer — les bandes Früh et Nacht d'une même Baustelle
   — et à chacun sa `spur`, lue sur l'heure de son premier jour (début entre 4 h
   et 11 h : Früh, ou Tag au delà de dix heures ; entre 11 h et 18 h : Spät ;
   sinon Nacht). Deux A-Nummern sous un même nom restent deux lignes, et la
   fusion garde `zeile`, `spur` et `soll`. Un script qui construirait `blocks`
   lui-même devrait appeler `zeilenZuordnen` ou poser les deux clés à la main,
   sans quoi les bandes d'une même Baustelle s'afficheraient sur deux lignes :
   l'import aurait l'air d'avoir réussi et la grille serait fausse.
5. RELIRE les deux semaines et les comparer au plan lu au §5 : même nombre de
   Kästen, mêmes personnes, mêmes heures. Ce qui diverge est nommé.

   DEUX COMPTES, PAS UN. La fenêtre du Wochenplan a nommé le piège le 07.10 :
   « une ligne de la Dispo qui porte Früh et Nacht donne deux Kästen sur la
   même ligne ». Le nombre de LIGNES (zeile, spur) et le nombre de KÄSTEN sont
   donc deux grandeurs distinctes, et un seul des deux comptes peut coller
   pendant que l'autre a perdu une vacation. Les deux se comptent avant la
   suppression (pas 2) et après l'import (ce pas), et les deux se comparent.

   COMMENT SE COMPTE UNE LIGNE, exactement. Un Kasten porte deux clés
   facultatives, `zeile` et `spur` (`zl` et `sp` dans la forme compacte de
   `woche.js`). La grille groupe par `zeile`, et
   `schichtSpuren.js:54` dit ce qu'un Kasten sans clé devient :
   `zeilenSchluessel = (b, bi) => zeileVon(b && b.zeile) || `k${bi}``, donc il
   forme SA PROPRE ligne. Le nombre de lignes est par conséquent le nombre de
   valeurs DISTINCTES de `zeile`, PLUS le nombre de Kästen qui n'en portent
   pas. Compter les valeurs distinctes seules sous-compterait toutes les
   Baustellen solitaires.

La sauvegarde du point 1 n'est pas la sauvegarde automatique de la base (elle
est en pause depuis l'annulation du 01.10) : c'est un fichier à nous, écrit
pour ce geste, et conservé avec le rapport de l'import.

LE SIGNAL QUI OUVRE CE GESTE, mesuré et non supposé. La fenêtre du Wochenplan a
lu le 07.10 à 15:06 le morceau servi par josan-cockpit.de (`App-BUzL-8Vs.js`) :
il ne porte pas `wm-zeilen`. La grille en lignes n'existe donc que sur
`v2-socle` (posée en 33aa6b72, dernier commit qui la touche 4952cb14), et
l'import reste en attente, sans quoi les deux semaines seraient écrites dans
l'ancien découpage. Le feu vert est un FAIT à vérifier, pas un message : la
production sert un morceau qui porte `wm-zeilen`.

Et une inquiétude est levée : rien n'a été semé dans les KW 41 ou 42, ni en
staging ni en production. Les essais de duplication de la fenêtre du Wochenplan
ont tourné dans le monde de démo local (`?dev=dispo`), qui n'écrit dans aucune
base. Les deux semaines à supprimer sont donc des semaines propres, et le pas 2
devrait ne nommer aucun vécu — ce qui ne le dispense pas de regarder.

## 4. Ce qui reste à faire, et dans quel ordre

1. La grille en lignes de la clause 374 doit être commitée, vérifiée et en ligne
   (fenêtre « Wochenplan restructuring »), puisque la clause 377 dit « uniquement
   quand tu as tout corriger » et qu'une ligne par Baustelle sur une même
   horizontale est précisément ce que la 374 construit.
2. Les trois défauts ①, ② et ③ se corrigent dans `dispoImport.js` AVANT l'import,
   sans quoi « aucun détail » ne tient pas.
3. L'import se joue alors par la porte existante, avec son aperçu obligatoire et
   la fenêtre 05.10 au 18.10, puis se vérifie à l'écran, semaine par semaine.

## 5. Le plan lu, Kasten par Kasten et jour par jour

Ce qui suit est le rendu BRUT de la lecture, sans aucune correction : c'est
l'état du classeur tel que le lecteur de la maison le comprend aujourd'hui, avec
les défauts ① à ③ encore dedans. Il sert de référence pour comparer, après
import, ce que l'app montrera.

### Semaine 05.10-11.10.26 (onglet « 05.10.26-11.10.26 », lundi 2026-10-05) : 19 Kästen

**Kasten 1 : Niederbrechen/Bad Camberg**

Mi · Niederbrechen/Bad Camberg
: Uhrzeit 22:00-06:00 ; Kunde Infrago ; A-Nummer A837457
: personnel SA : Alain Nguemnang
: personnel SIPO : Annie Begue
: personnel SIPO : Yaffo Thierry
: personnel SIPO : Diffo Eya´ane Lili Nidelle
: personnel SIPO : Marc Wandji

**Kasten 2 : ( FSG ) Bf Lambrecht (Pfalz)**

Di · ( FSG ) Bf Lambrecht (Pfalz)
: Uhrzeit 21:30 - 05:30 ; Kunde FWD ; A-Nummer A830746 ; Ansprechpartner Jung, Sebastian :0170 - 7908400
: personnel SA : Alain Nguemnang
: personnel HELFER : Noute Michel
: personnel HELFER : Foko Yannick

Mi 
: personnel BÜP : Timon Neuber
: personnel BÜP : Dylan Rühl
: personnel HIBA : Yannick Fongang
: personnel 400 ATWS B : Yves Mendoza
: personnel HFE : Fahad Ahmad

**Kasten 3 : ( FSG ) NAH**

Mi 
: Ansprechpartner 4.2 :Nico 015116576577
: personnel HFE : Evrey Vaneck Nya

Do · ( FSG ) NAH
: Uhrzeit 22:00 - 5:00 ; Kunde FWD ; A-Nummer A832515 ; Ansprechpartner Sarkis 0151-46300563
: personnel SA : Alain Nguemnang
: personnel Helfer : Noute Michel
: personnel Helfer : Nabil Laamimach

**Kasten 4 : Bf Einsiedlerhof / FSG (Karlsruhe)**

Di · Bf Einsiedlerhof
: Uhrzeit BETRA ; Kunde Infrago ; A-Nummer A748651

Fr · FSG (Karlsruhe)
: Uhrzeit 21:00 - 06:00 ; Kunde FWD ; A-Nummer A831300

**Kasten 5 : Bf Offenbach (Main) Hbf**

Mo · Bf Offenbach (Main) Hbf
: Kunde Infrago ; A-Nummer A757260

Fr 
: personnel SA : Marc Aurel Tatchim Kamgne

**Kasten 6 : Niederbrechen**

Mo 
: personnel SA : Alain Nguemnang

Mi · Niederbrechen
: Uhrzeit Ab 14h00 ; Kunde Infrago ; A-Nummer A837457

Fr 
: personnel SIPO : Simon Ntoumba

**Kasten 7 : FSG (Erzhausen)**

Mo 
: Ansprechpartner Herr M. Debbo +49 151 29 25 27 37 ; Treffpunkt Am Alten Güterbahnhof, 63075 Offenbach am Main
: personnel SIPO : Marc Wandji
: personnel 400 ATWS B : Yves Mendoza
: personnel HFE : (vide) (abgerechnet als Brice Tchouami)
: personnel HFE : Evrey Vaneck Nya

Mi 
: Treffpunkt Niederbrechen
: personnel BÜP : Timon Neuber
: personnel BÜP : Dylan Rühl

Fr 
: Ansprechpartner Lars Kopka: 0160 97494887 / Adem Dag 015233331126
: personnel SIPO : Yves Mendoza
: personnel SIPO : Aziz Daoudi
: personnel SIPO : (vide) (abgerechnet als saron?)

Sa · FSG (Erzhausen)
: Uhrzeit 21:00 - 05:00 ; Kunde FWD ; A-Nummer 833357
: personnel SA : Alain Pierre Nguemnang
: personnel SAS : Marc Wandji
: personnel 250 BE : Yves Mendoza
: personnel 400 ATWS B : Diffo Eya´ane Lili Nidelle
: personnel Helfer : Ngankam Hendji Valery
: personnel Helfer : Noute Michel
: personnel Helfer : Nabil Laamimach

**Kasten 8 : Lohr Am Main**

Mo · Lohr Am Main
: Kunde Infrago ; A-Nummer A463666 ; LN X
: personnel SA : Ephraim Okbai

Di · Lohr Am Main
: Uhrzeit 08:00 - 17:00 ; Kunde Infrago ; A-Nummer A463666 ; LN X
: personnel SA : Ephraim Okbai

**Kasten 9 : Karlsruhe West**

Mo 
: Ansprechpartner H. Heumuller 015122940373 ; Treffpunkt Am Dietelrasen 5, 36381 Schüchtern
: personnel SIPO : Rudolf Danton, Sihombing

Di 
: Ansprechpartner H. Heumuller 015122940373 ; Treffpunkt Am Dietelrasen 5, 36381 Schüchtern
: personnel SIPO : Rudolf Danton, Sihombing

Mi · Karlsruhe West
: Uhrzeit 07.30 - 16.30 ; Kunde Infrago ; A-Nummer A661084 ; Ansprechpartner Hugues Gabin Tchinda :+49 151 702 212 72
: personnel SA : Ephraim Okbai

Sa 
: Ansprechpartner Hasanovic Arzet 0160 6974108

**Kasten 10 : Lohr Am Main**

Mo · Lohr Am Main
: Uhrzeit 21:00 - 07:45 ; Kunde Infrago ; A-Nummer A639419 ; Ansprechpartner Fabian Salomo : +49 1512 740 4444 ; Treffpunkt 49.821501, 9.879288
: personnel SA : Reza, Ansari
: personnel SA : Emmanuele Waffo
: personnel SIPO : Mustafa Al Baroodi
: personnel SIPO : Mohammed Saad
: personnel SIPO : Diffo Eya´ane Lili Nidelle
: personnel SIPO : Aziz Daoudi
: personnel SIPO : Fahad Ahmad
: personnel SIPO : Saron Afewerki
: personnel SIPO : Kamal Soulimani

Di · Lohr Am Main
: Uhrzeit 21:00 - 07:45 ; Kunde Infrago ; A-Nummer A639419 ; Ansprechpartner Fabian Salomo : +49 1512 740 4444 ; Treffpunkt 49.821501, 9.879288
: personnel SA : Reza, Ansari
: personnel SA : Emmanuele Waffo
: personnel SIPO : Fabian Manga Ndi
: personnel SIPO : Kamal Soulimani
: personnel SIPO : Diffo Eya´ane Lili Nidelle
: personnel SIPO : Aziz Daoudi
: personnel SIPO : Fahad Ahmad
: personnel SIPO : Saron Afewerki

Mi · Lohr Am Main
: Uhrzeit 21:00 - 07:45 ; Kunde Infrago ; A-Nummer A639419 ; Ansprechpartner Fabian Salomo : +49 1512 740 4444 ; Treffpunkt 49.821501, 9.879288
: personnel SA : Reza, Ansari
: personnel SA : Emmanuele Waffo
: personnel SIPO : Fabian Manga Ndi
: personnel SIPO : Kamal Soulimani
: personnel SIPO : Nya Wilfried (abgerechnet als Noute Michel)
: personnel SIPO : Aziz Daoudi
: personnel SIPO : Brice Tchouami
: personnel SIPO : Saron Afewerki

Do · Lohr Am Main
: Uhrzeit 21:00 - 07:45 ; Kunde Infrago ; A-Nummer A639419 ; Ansprechpartner Fabian Salomo : +49 1512 740 4444 ; Treffpunkt 49.821501, 9.879288
: personnel SA : Reza, Ansari
: personnel SA : Emmanuele Waffo
: personnel SIPO : Fabian Manga Ndi
: personnel SIPO : Kamal Soulimani
: personnel SIPO : Diffo Eya´ane Lili Nidelle
: personnel SIPO : Aziz Daoudi
: personnel SIPO : Fahad Ahmad
: personnel SIPO : Saron Afewerki

**Kasten 11 : Main KORIDOR**

Mo · Main KORIDOR
: Uhrzeit 06:00-18:00 ; Kunde Arge Stölting ; Ansprechpartner Mehrabiy 016091197934 ; Treffpunkt BÜ - km 126.591 in Leutesdorf
: personnel HIBA : Timon Neuber

Di · Main KORIDOR
: Uhrzeit 06:00-18:00 ; Kunde Arge Stölting ; Ansprechpartner Mehrabiy 016091197934 ; Treffpunkt BÜ - km 126.591 in Leutesdorf
: personnel HIBA : Timon Neuber

Mi · Main KORIDOR
: Uhrzeit 06:00-18:00 ; Kunde Arge Stölting ; Ansprechpartner Mehrabiy 016091197934 ; Treffpunkt BÜ - km 126.591 in Leutesdorf
: personnel HIBA : Bashar Alsaleh

Do · Main KORIDOR
: Uhrzeit 06:00-18:00 ; Kunde Arge Stölting ; Ansprechpartner Mehrabiy 016091197934 ; Treffpunkt BÜ - km 126.591 in Leutesdorf
: personnel HIBA : Bashar Alsaleh

Fr · Main KORIDOR
: Uhrzeit 06:00-18:00 ; Kunde Arge Stölting ; Ansprechpartner Mehrabiy 016091197934 ; Treffpunkt BÜ - km 126.591 in Leutesdorf
: personnel HIBA : Reza, Ansari

Sa · Main KORIDOR
: Uhrzeit 06:00-18:00 ; Kunde Arge Stölting ; Ansprechpartner Mehrabiy 016091197934 ; Treffpunkt BÜ - km 126.591 in Leutesdorf
: personnel HIBA : Reza, Ansari

So · Main KORIDOR
: Uhrzeit 06:00-18:00 ; Kunde Arge Stölting ; Ansprechpartner Mehrabiy 016091197934 ; Treffpunkt BÜ - km 126.591 in Leutesdorf
: personnel HIBA : Reza, Ansari

**Kasten 12 : Main KORIDOR**

Mo · Main KORIDOR
: Uhrzeit 18:00-06:00 ; Kunde Arge Stölting ; Ansprechpartner Mehrabiy 016091197934 ; Treffpunkt BÜ - km 126.591 in Leutesdorf
: personnel HIBA : Keitchoum Lutrin

Di · Main KORIDOR
: Uhrzeit 18:00-06:00 ; Kunde Arge Stölting ; Ansprechpartner Mehrabiy 016091197934 ; Treffpunkt BÜ - km 126.591 in Leutesdorf
: personnel HIBA : Keitchoum Lutrin

Mi · Main KORIDOR
: Uhrzeit 18:00-06:00 ; Kunde Arge Stölting ; Ansprechpartner Mehrabiy 016091197934 ; Treffpunkt BÜ - km 126.591 in Leutesdorf
: personnel HIBA : Keitchoum Lutrin

Do · Main KORIDOR
: Uhrzeit 18:00-06:00 ; Kunde Arge Stölting ; Ansprechpartner Mehrabiy 016091197934 ; Treffpunkt BÜ - km 126.591 in Leutesdorf
: personnel HIBA : Keitchoum Lutrin

Fr · Main KORIDOR
: Uhrzeit 18:00-06:00 ; Kunde Arge Stölting ; Ansprechpartner Mehrabiy 016091197934 ; Treffpunkt BÜ - km 126.591 in Leutesdorf
: personnel HIBA : Bashar Alsaleh

Sa · Main KORIDOR
: Uhrzeit 18:00-06:00 ; Kunde Arge Stölting ; Ansprechpartner Mehrabiy 016091197934 ; Treffpunkt BÜ - km 126.591 in Leutesdorf
: personnel HIBA : Bashar Alsaleh

So · Main KORIDOR
: Uhrzeit 18:00-06:00 ; Kunde Arge Stölting ; Ansprechpartner Mehrabiy 016091197934 ; Treffpunkt BÜ - km 126.591 in Leutesdorf
: personnel HIBA : Bashar Alsaleh

**Kasten 13 : Bf Bad Friedrichshall**

Mo · Bf Bad Friedrichshall
: Uhrzeit 08:00 - 17:00 ; Kunde Infrago ; A-Nummer A649170 ; Ansprechpartner Maximilian Nai : +49 151 590 782 33 ; Treffpunkt M. Beyrer Tel.: 0163 4007717
: personnel SA : Juri Karavasileiadis Georgios

Di · Bf Bad Friedrichshall
: Uhrzeit 08:00 - 17:00 ; Kunde Infrago ; A-Nummer A649170 ; Ansprechpartner M. Beyrer Tel.: 0163 4007717 ; Treffpunkt Maximilian Nai : +49 151 590 782 33
: personnel SA : Juri Karavasileiadis Georgios

Mi · Bf Bad Friedrichshall
: Uhrzeit 08:00 - 17:00 ; Kunde Infrago ; A-Nummer A649170 ; Ansprechpartner M. Beyrer Tel.: 0163 4007717
: personnel SA : Juri Karavasileiadis Georgios

Do · Bf Bad Friedrichshall
: Uhrzeit 08:00 - 17:00 ; Kunde Infrago ; A-Nummer A649170 ; Ansprechpartner Dorian Winter : 0151 524 779 45
: personnel SA : Juri Karavasileiadis Georgios

Fr · Bf Bad Friedrichshall
: Uhrzeit 08:00 - 17:00 ; Kunde Infrago ; A-Nummer A649170 ; Ansprechpartner Dorian Winter : 0151 524 779 45
: personnel SA : Juri Karavasileiadis Georgios

Sa · Bf Bad Friedrichshall
: Uhrzeit 08:00 - 17:00 ; Kunde Infrago ; A-Nummer A649170 ; Ansprechpartner Joachim Idasiak : 0175 679 195 8
: personnel SA : Juri Karavasileiadis Georgios

So · Bf Bad Friedrichshall
: Uhrzeit 08:00 - 17:00 ; Kunde Infrago ; A-Nummer A649170 ; Ansprechpartner Joachim Idasiak : 0175 679 195 8
: personnel SA : Juri Karavasileiadis Georgios

**Kasten 14 : FSG (NW)**

Mo · FSG (NW)
: Uhrzeit 21:00 - 06:00 ; Kunde FWD ; A-Nummer A831495 ; Ansprechpartner Dylla Krzystof 0178-3830756/ Kujenya Idris 01707908432
: personnel SA : Behzad

Di · FSG (NW)
: Uhrzeit 21:00 - 06:00 ; Kunde FWD ; A-Nummer A831495 ; Ansprechpartner Dylla Krzystof 0178-3830756/ Kujenya Idris 01707908432
: personnel SA : Behzad

**Kasten 15 : ( SAG ) Rastatt**

Di · ( SAG ) Rastatt
: Uhrzeit 22:00 - 06:00 ; Kunde Infrago ; A-Nummer A650864 ; Ansprechpartner Chris 0176 41852334
: personnel 250 BE : Mustafa Al Baroodi
: personnel 250 BE : Mohammed Saad

Mi · ( SAG ) Rastatt
: Uhrzeit 22:00 - 06:00 ; Kunde Infrago ; A-Nummer A650864 ; Ansprechpartner Chris 0176 41852334
: personnel 250 BE : Mustafa Al Baroodi
: personnel 250 BE : Mohammed Saad

Do · ( SAG ) Rastatt
: Uhrzeit 22:00 - 06:00 ; Kunde Infrago ; A-Nummer A650864 ; Ansprechpartner Chris 0176 41852334
: personnel 250 BE : Mustafa Al Baroodi
: personnel 250 BE : Mohammed Saad

Fr · ( SAG ) Rastatt
: Uhrzeit 22:00 - 06:00 ; Kunde Infrago ; A-Nummer A650864 ; Ansprechpartner Chris 0176 41852334
: personnel 250 BE : Mustafa Al Baroodi
: personnel 250 BE : Mohammed Saad

**Kasten 16 : (FSG) Gelnhausen 5.17 / (FSG) Gelnhause 5.17**

Mo · (FSG) Gelnhausen 5.17
: Uhrzeit 06:30 - 18:00 ; Kunde Projekt ; Ansprechpartner Chris Spreewald 0173 6542611
: personnel SA : Yusuf Maslah

Di · (FSG) Gelnhause 5.17
: Uhrzeit 06:30 - 18:00 ; Kunde Projekt ; Ansprechpartner Chris Spreewald 0173 6542611
: personnel SA : Yusuf Maslah

Mi · (FSG) Gelnhause 5.17
: Uhrzeit 06:30 - 18:00 ; Kunde Projekt ; Ansprechpartner Chris Spreewald 0173 6542611
: personnel SA : Yusuf Maslah

Do · (FSG) Gelnhause 5.17
: Uhrzeit 06:30 - 18:00 ; Kunde Projekt ; Ansprechpartner Chris Spreewald 0173 6542611
: personnel SA : Yusuf Maslah

**Kasten 17 : (FSG) Hanau Gelnhausen**

Di · (FSG) Hanau Gelnhausen
: Uhrzeit 22:00 - 5:00 ; Kunde Projekt
: personnel SA : Yannick Fongang
: personnel 400 ATWS B : Yves Mendoza
: personnel HFE : Evrey Vaneck Nya
: personnel HFE : (vide) (abgerechnet als Brice Tchouami)

**Kasten 18 : (FSG) Hochseyer**

Di · (FSG) Hochseyer
: Uhrzeit 07:00 - 17:00 ; Kunde Projekt
: personnel SA : Yasar Yaman

Mi · (FSG) Hochseyer
: Uhrzeit 07:00 - 17:00 ; Kunde Projekt
: personnel SA : Yasar Yaman

Do · (FSG) Hochseyer
: Uhrzeit 07:00 - 17:30 ; Kunde Projekt
: personnel SA : Yasar Yaman

**Kasten 19 : (FSG) ESTW Landstuhl**

Mo · (FSG) ESTW Landstuhl
: Uhrzeit 08:00 - 17:00 ; Kunde Projekt
: personnel SA : Khodr Khodr

Di · (FSG) ESTW Landstuhl
: Uhrzeit 08:00 - 17:00 ; Kunde Projekt
: personnel SA : Khodr Khodr
: personnel SA : Behzad
: personnel SA : Patrick fandio (abgerechnet als Pat fandio)
: personnel SIPO : Blend Lushaku

Mi · (FSG) ESTW Landstuhl
: Uhrzeit 08:00 - 17:00 ; Kunde Projekt
: personnel SA : Khodr Khodr
: personnel SA : Behzad
: personnel SA : Patrick fandio (abgerechnet als Pat fandio)
: personnel SIPO : Blend Lushaku

Do · (FSG) ESTW Landstuhl
: Uhrzeit 08:00 - 17:00 ; Kunde Projekt
: personnel SA : Khodr Khodr
: personnel SA : Behzad
: personnel SA : Patrick fandio (abgerechnet als Pat fandio)
: personnel SIPO : Blend Lushaku

Fr · (FSG) ESTW Landstuhl
: Uhrzeit 08:00 - 17:00 ; Kunde Projekt
: personnel SA : Khodr Khodr
: personnel SA : Behzad
: personnel SA : Patrick fandio (abgerechnet als Pat fandio)
: personnel SIPO : Blend Lushaku


### Semaine 12.10-18.10.26 (onglet « 12.10.26-18.10.26 », lundi 2026-10-12) : 7 Kästen

**Kasten 1 : ( FSG ) Karlsruhe**

Sa · ( FSG ) Karlsruhe
: Uhrzeit 08:00 - 16:00 ; Kunde FWD ; A-Nummer A832678
: personnel SA : Fabian Nack
: personnel SAS : Yves Mendoza
: personnel HELFER : Noute Michel
: personnel HELFER : Mbatchou Boris
: personnel HELFER : Ngankam Hendji Valery

So · ( FSG ) Karlsruhe
: Uhrzeit 08:00 - 16:00 ; Kunde FWD ; A-Nummer A832678
: personnel SA : Fabian Nack
: personnel SAS : Yves Mendoza
: personnel HELFER : Noute Michel
: personnel HELFER : Mbatchou Boris
: personnel HELFER : Ngankam Hendji Valery

**Kasten 2 : Kirch Göns**

Mi · Kirch Göns
: Uhrzeit 22:00-05:00 ; Kunde Infrago ; A-Nummer A791657 ; Ansprechpartner Anton Kulesch :01523 7445061
: personnel SA : Fabian Nack
: personnel SAS : Medard Keitchoum Nyanda
: personnel 250 BE : Demeuni Prado Dimitri

Sa 
: Ansprechpartner Müller, Peter : 0160-97445792
: personnel HELFER : Simon Ntoumba
: personnel HELFER : Nabil Laamimach

So 
: Ansprechpartner Müller, Peter : 0160-97445792
: personnel HELFER : Simon Ntoumba
: personnel HELFER : Nabil Laamimach

**Kasten 3 : ( FSG ) Ludwigshafen**

Di · ( FSG ) Ludwigshafen
: Uhrzeit 22:00 - 05:00

Mi · ( FSG ) Ludwigshafen
: Uhrzeit 22:00 - 05:00

**Kasten 4 : Kaiserslautern**

Do · Kaiserslautern
: Uhrzeit 07:00 - 18:00 ; Kunde Infrago ; A-Nummer A748651

Fr · Kaiserslautern
: Uhrzeit 07:00 - 18:00 ; Kunde Infrago ; A-Nummer A748651

**Kasten 5 : Neustadt ( Hessen )**

Di · Neustadt ( Hessen )
: Uhrzeit 09:00 - 20:00 ; Kunde Infrago ; A-Nummer A791627

Mi · Neustadt ( Hessen )
: Uhrzeit 07:00 - 18:00 ; Kunde Infrago ; A-Nummer A791627

Do · Neustadt ( Hessen )
: Uhrzeit 07:00 - 18:00 ; Kunde Infrago ; A-Nummer A791627

**Kasten 6 : Lohr Am Main**

Mi · Lohr Am Main
: Uhrzeit 22:00-06:00 ; Kunde Infrago ; A-Nummer A639419 ; Ansprechpartner Fabian Salomo : +49 1512 740 4444 ; Treffpunkt https://maps.app.goo.gl/Vph7QvFb3r7uhS1V9
: personnel SA : Fabian Nack
: personnel SA : Timon Neuber
: personnel SIPO : Hononore Nzoupet
: personnel SIPO : Yves Mendoza
: personnel SIPO : Fahad Ahmad
: personnel SIPO : Mustafa Al Baroodi
: personnel SIPO : Mohammed Saad

Do · Lohr Am Main
: Uhrzeit 22:00-06:00 ; Kunde Infrago ; A-Nummer A639419 ; Ansprechpartner Fabian Salomo : +49 1512 740 4444 ; Treffpunkt https://maps.app.goo.gl/Vph7QvFb3r7uhS1V9
: personnel SA : Fabian Nack
: personnel SA : Timon Neuber
: personnel SIPO : Hononore Nzoupet
: personnel SIPO : Yves Mendoza
: personnel SIPO : Fahad Ahmad
: personnel SIPO : Mustafa Al Baroodi
: personnel SIPO : Mohammed Saad

**Kasten 7 : Göppingen-Süßen**

Mo · Göppingen-Süßen
: Uhrzeit 22:00-06:00 ; Kunde Infrago ; A-Nummer A720904 ; Ansprechpartner Lukas Janitschke :+49 174 2808030 ; Treffpunkt Salacher Str. 19 / Parkplatz Bahnhof 73079 Süßen

Di · Göppingen-Süßen
: Uhrzeit 22:00-06:00 ; Kunde Infrago ; A-Nummer A720904 ; Ansprechpartner Lukas Janitschke :+49 174 2808030 ; Treffpunkt Salacher Str. 19 / Parkplatz Bahnhof 73079 Süßen

Mi · Göppingen-Süßen
: Uhrzeit 22:00-06:00 ; Kunde Infrago ; A-Nummer A720904 ; Ansprechpartner Lukas Janitschke :+49 174 2808030 ; Treffpunkt Salacher Str. 19 / Parkplatz Bahnhof 73079 Süßen

Do · Göppingen-Süßen
: Uhrzeit 22:00-06:00 ; Kunde Infrago ; A-Nummer A720904 ; Ansprechpartner Lukas Janitschke :+49 174 2808030 ; Treffpunkt Salacher Str. 19 / Parkplatz Bahnhof 73079 Süßen
