# L6 : le stockage local du LN digital hors ligne, conçu avant le code

Écrit le 01.10.2026 par l'agent L6, à faire valider par la fenêtre 1. Textes qui font foi : concept LN digital v1, §8 et §12 palier 4 ; concept entreprise vivante v1, §13 ; mission `mission-l6-offline-ln.md`. Le code de L6 suit ce document mot pour mot ; un écart entre les deux est un défaut du code.

## 1. Ce que les textes demandent

Le §13 du concept entreprise vivante : « Le téléphone peut disposer du plan, des contacts et des pièces utiles en lecture hors ligne, avec leur date d'actualisation. Les gestes pris en charge hors ligne restent “en attente” jusqu'au résultat de la synchronisation ; ils conservent l'heure du geste et celle de la réception serveur. Les conflits passent par un réexamen explicite. »

Le §8 du concept LN digital : le geste local garde l'instantané, la zone, l'hôte et l'heure de l'appareil ; son statut reste « lokal erfasst, Synchronisierung ausstehend » ; la synchronisation contrôle les droits et la version ; un conflit va au manager, sans application automatique à un autre contenu ; une signature locale en attente ne déclenche ni retour automatique complet ni PDF présenté comme confirmé par le serveur. Le même paragraphe exige une conception du stockage local, de sa protection et de la durée de validité : la voici.

## 2. Ce que l'appareil garde : la Mappe du jour

L'appareil garde UNE copie, la Mappe du jour de la personne connectée, sous la clé locale `unterwegs:mappe`. Elle contient, et rien d'autre :

1. le compte (`konto`) et la personne (`name`, `maId`) pour qui elle a été préparée ;
2. le jour (`tag`, date ISO de Berlin) et l'instant de lecture (`gelesenAm`), c'est-à-dire l'heure de la lecture FRAÎCHE du serveur dont la copie est tirée ;
3. la révision du magasin `state:dokumente` lue à cet instant (`revision`, celle du compare-and-swap n°428), ou `null` quand elle n'était pas connue ;
4. pour chaque Schicht du jour de cette personne : l'Einsatz tel que `sakraMappe` le rend (chantier, client, A-Nummer, fonction, horaire, Treffpunkt, Ansprechpartner), ses contacts et ses consignes ;
5. les documents de ces Schichten, dans leur version courante seulement (celle que `dokumenteDerSchicht` retient), en fiche complète normalisée par `normDokument`.

Le plan de la semaine, le plan des autres, les Stammdaten et les documents d'autres Schichten n'y entrent pas. La règle de sélection n'est pas recopiée : la copie se compose avec `sakraMappe` et `dokumenteDerSchicht`, les deux fonctions qui composent déjà l'écran en ligne. La copie ne contient donc jamais plus que ce que la personne voit en ligne ce jour-là.

Le PDF n'est pas stocké : il se tire sur l'appareil depuis la fiche, comme `MaDokument` le fait déjà en ligne. Pour qu'il se tire hors ligne, la préparation de la copie charge une fois le morceau `jspdf`, que le Service Worker garde alors en cache (stratégie réseau d'abord, cache en secours).

## 3. Ce que l'appareil ne garde jamais dans cette copie

Aucun document d'une Schicht qui n'est pas celle de la personne ce jour-là. Aucune version archivée ou remplacée. Aucune copie préparée pour un autre compte : à la lecture, une copie d'un autre compte est effacée et rendue comme absente. Aucune pièce binaire (`file:<id>`).

## 4. Où, et ce qui arrive quand la place manque

`localStorage`, deux clés : `unterwegs:mappe` (la copie) et `unterwegs:gesten` (la file des gestes). Une troisième, `unterwegs:papierkorb`, garde les gestes écartés par un humain. Une copie du jour pèse quelques dizaines de kilo-octets par document ; une signature, son trait PNG compris, quelques dizaines aussi.

Le quota d'environ 5 Mo est partagé avec le miroir P8 de `storage.js`. Une écriture refusée par le quota n'est jamais tue : la préparation de la copie rend `{ gespeichert: false, grund: "speicher_voll" }`, et l'enregistrement d'un geste se REFUSE en le nommant (`geste_nicht_gespeichert`), le trait restant à l'écran pour un nouvel essai ou pour le papier. Un geste ne s'annonce « erfasst » que s'il est sur le disque.

## 5. L'effacement

La copie de lecture s'efface :

1. à la fin de la journée : une copie dont le `tag` n'est pas le jour courant est effacée à la première lecture et rendue comme absente ;
2. à la déconnexion : l'hôte appelle `mappeVerwerfen()` dans le geste « Abmelden » ;
3. au changement de compte : une copie d'un autre compte est effacée à la lecture.

La file des gestes, elle, NE S'EFFACE PAS à la déconnexion ni à minuit. C'est la doctrine B : une écriture faite hors ligne est une file qui réessaie, jamais une écriture perdue en silence. Un geste en attente porte le trait d'un signataire et l'heure de son geste ; le jeter parce que la journée est finie serait détruire une preuve. Chaque geste porte son compte : il n'est jamais montré ni envoyé sous un autre compte (même règle que `ausstand:fremd`, R24/A10⑧). À la déconnexion, l'hôte dit combien de gestes attendent avant de laisser partir, comme il le fait déjà pour la file P8. Un geste ne quitte la file que de deux façons : confirmé par le serveur, ou écarté par un humain avec un motif, vers `unterwegs:papierkorb`, d'où il revient.

## 6. La lecture hors ligne

`anzeigeDokumente` rend trois états, et jamais un quatrième :

1. lecture fraîche : la liste du magasin, `quelle: "live"` ; la copie du jour est rafraîchie au passage ;
2. lecture tombée et copie du jour présente : les documents de la copie, `quelle: "geraet"`, avec `gelesenAm`. L'écran écrit « gelesen am » et la date ;
3. lecture tombée et aucune copie : `dokumente: null`. L'écran écrit « nicht gelesen » et pourquoi, jamais « aucun document ».

Le troisième état écarte volontairement le miroir P8 : il porte tout le magasin, sans date, et une liste vide qu'il rendrait serait lue comme « rien à signer ».

## 7. Les gestes hors ligne

Deux gestes : signer une zone (`unterschreiben`), rendre au manager (`zurueck`). Quand la lecture n'est pas fraîche, l'hôte les confie à `gesteErfassen` au lieu de la porte. Le geste n'est PAS appliqué à la fiche locale : la fiche reste celle du serveur, et le geste vit à côté, dans la file.

Chaque geste porte : un identifiant d'événement (`ereignisId`, tiré une fois à l'enregistrement, qui rend la synchronisation idempotente par la règle du §6.3 déjà tenue dans `unterschrift.js`), le document, sa racine et sa version, l'empreinte de contenu au moment du geste, l'empreinte du PDF présenté, la révision du magasin de la copie, la zone, le trait, la personne connectée, le nom tapé du client et ses données déclarées, l'heure de l'appareil au geste (`gesteAm`) et le compte.

Les états, chacun avec sa phrase allemande :

1. `ausstehend` : « Lokal erfasst, Synchronisierung ausstehend. » ;
2. `bestaetigt` : la fiche lue au serveur porte la signature de cet `ereignisId` ; l'heure de réception (`empfangAm`) est celle que la porte a posée ;
3. `reexamen` : le document a changé entre le geste et la synchronisation ; le motif est nommé ; rien n'est appliqué ;
4. `abgelehnt` : la porte a refusé, avec son motif à elle (droit, zone, état) ;
5. écarté : dans `unterwegs:papierkorb`, avec qui, quand et pourquoi.

## 8. La synchronisation

Ce qui la lance : l'événement `online` du navigateur, l'ouverture de l'app, et le bouton « Jetzt übertragen ». Les trois passent par le même verrou : un seul passage à la fois.

Le passage commence par une LECTURE du magasin. Si elle n'est pas fraîche (`frischGelesen` faux), ou si la file P8 tient encore une écriture de `state:dokumente`, rien n'est tenté : la lecture servirait la valeur locale en attente, pas celle du serveur. Les gestes restent `ausstehend`.

Puis chaque geste du compte connecté, dans l'ordre de leur heure :

1. la fiche porte déjà une signature de cet `ereignisId` : `bestaetigt` (un passage précédent a abouti) ;
2. la révision n°428 du magasin n'a pas bougé depuis la copie : rien n'a changé, le geste part ;
3. la révision a bougé : on regarde LE document. Le magasin est un seul tableau pour toute la maison, et sa révision monte à chaque écriture de n'importe qui ; juger sur elle seule enverrait en réexamen tout geste d'une journée active. On compare donc ce qui fait le contenu attesté : version courante de la chaîne (`neue_version`), empreinte du contenu, champs et tables (`inhalt_geaendert`), empreinte du PDF présenté (`freigabe_geaendert`), état clos ou refusé (`nicht_mehr_unterschreibbar`), zone déjà signée par un autre geste (`zone_inzwischen_unterschrieben`). Une signature ajoutée sur une AUTRE zone n'est pas un changement de contenu (§6.1 : les preuves s'ajoutent sur un contenu figé) ;
4. un geste dont un geste antérieur du même document n'est pas confirmé attend (`wartet_auf_vorherige_geste`) ;
5. le geste part par la porte existante, `dokumentAblage.unterschreiben` ou `dokumentAblage.anManagerZurueck`, avec la révision fraîche, l'`ereignisId` et l'heure du geste. La porte rejuge le droit et la zone. Si l'écriture retombe dans la file P8 (le réseau tombe entre la lecture et l'écriture), le geste reste `ausstehend` : seule une lecture fraîche qui porte l'`ereignisId` le confirme.

Le réexamen va au manager : une cloche par profil qui tient la vue « ln », d'identifiant déterministe par geste, avec une phrase allemande qui nomme le document, la zone, le signataire, l'heure du geste et le motif ; une ligne au Verlauf (`ln_unterwegs_geste_reexamen`). Sa sortie est nommée sur l'appareil : « Neu lesen und erneut unterschreiben lassen » après avoir écarté le geste avec un motif (Verlauf `ln_unterwegs_geste_verworfen`), ou le papier.

## 9. Ce que L6 a constaté dans l'existant, et ne change pas seul

1. Le miroir P8 (`spiegel:` dans `storage.js`) recopie sur l'appareil chaque clé lue, `state:dokumente` entier compris, et les semaines du plan. Sur le téléphone d'un Mitarbeiter, il y a donc déjà les documents de toute la maison et le plan de tous. C'est contraire à « jamais les documents d'autres personnes ». Le retirer (ajouter `state:dokumente` à `SPIEGEL_NUR_SERVER`) retire aussi la lecture hors ligne du magasin entier au bureau : c'est une décision de le propriétaire.
2. `ausstandBestaetigen` d'une entrée P8 retenue pour collision renvoie le tableau entier tel qu'il était, sans condition. Sur `state:dokumente`, cela peut effacer une signature posée ailleurs pendant la coupure. Les gestes de L6 ne passent jamais par ce chemin.
3. `empfangAm` est posé par la porte, qui tourne dans le navigateur : c'est l'heure de l'appareil à la synchronisation, pas une heure lue au serveur. Le code la nomme ainsi ; une vraie heure serveur demande une colonne posée par la base.
