# KONZEPT — Le Leistungsnachweis-Postfach (clause 266)

Wortlaut 266 (30.09.2026, entre 19h25 et 19h45), mot pour mot : « les lnachweissignerdigitalement ou sur papier form et upload et envoyer au ln manAGERdoivent pouvoir etre ranger ds l app par kalenderwoche...donc il faut creer une sorte de leistungsnachweis postfach » ; « qui sera naturellement lier au baustelle postfach » ; « non pas seulement par kalenderwoche..le sortierung pourra se faire pro tag , pro woche , pro monat ou pro jahr » ; « et cadoit etre completemnt lier au baustellepostfach...si le zuordnung est fait ds l un des 2 module..le sortierung se fait automatiquement dans lautre » ; « donc sort un concept pour ce nouveau module ».

## 1. Le fait, mesuré sur la tête du 30.09 (d88dba59)

1. Un Leistungsnachweis vit aujourd'hui dans DEUX mondes. Le flux classique (`state:ln`, une entrée par Schicht « semaine, Kasten, jour », état hochgeladen, digital, whatsapp, geprüft, abgelehnt, excel) avec son scan rangé dans le Baustellen-Postfach ; et le monde des documents (`lib/dokument`, magasin `state:dokumente`) où le LN vorbereitet est un document versionné : gabarit LNW-FWD, LNW-FSG ou LNW-INFRAGO, état (Entwurf, zu ergänzen, gesendet, zurück erhalten, unterschrieben, abgelehnt, archiviert), signatures dans l'app (260, 263), pièce de retour papier (Rückgabe), PDF tiré (Ausgabe), Baustelle (« semaine|Kasten »), Leistungszeitraum (von, bis), Schichten (sids).
2. Le Baustellen-Postfach (P6) regroupe par chantier ce qui le concerne (LN classique, factures, Tankbelege, matériel, photos, Ereignisse, communication), en lecture ; il ne lit pas encore le monde des documents.
3. Le LN-Dossier (E3, update 11) suit UN LN de la préparation à la facture ; le LN digital (L2, clause 263) fait corriger, envoyer, signer et revenir le LN.
4. Il manque un endroit unique où TOUS les LN reçus par le manager se rangent par période, et l'osmose entre ce rangement et le chantier.

## 2. Le module en une phrase

Le Leistungsnachweis-Postfach est une VUE de lecture et de rangement sur UNE SEULE source de Leistungsnachweise, où le manager reçoit, ouvre, range (Zuordnung) et suit chaque LN, digital ou papier, trié par jour, semaine, mois ou année ; le Baustellen-Postfach lit la même source par chantier ; ce qui est rangé d'un côté l'est de l'autre, parce qu'il n'y a qu'un côté.

## 3. Une seule source : chaque LN est un document

1. Un LN digital naît de la LN-Vorbereitung comme document du monde `lib/dokument`, avec son gabarit, sa Baustelle, son Leistungszeitraum et ses Schichten. Il est rangé dès sa naissance.
2. Un LN papier qui arrive scanné et qui n'a pas de document (le flux classique, un LN fait à la main sur le chantier) naît comme document « Papier-LN » : sa pièce est sa Rückgabe, son état est « zurück erhalten », sa Baustelle et sa période sont posées par la Zuordnung. Sans Zuordnung, il est « nicht zugeordnet » : il se range sous sa date de réception, marqué, et la file de décision le réclame ; rien n'est deviné d'après un nom de fichier.
3. Le flux classique `state:ln` n'est pas cassé (anciens liens, noms, droits et exports préservés) : une passerelle de lecture présente ses entrées comme des LN papier du Postfach, avec la table d'états ci-dessous ; à terme, décision de Wilfrid, le flux classique écrit dans la même source et la passerelle disparaît.
4. La Zuordnung est UNE porte : `zuordnen(id, { baustelle, zeitraum, kunde })`, sérielle, tracée au Verlauf avec son code d'action, appelée aussi bien depuis le Leistungsnachweis-Postfach que depuis le Baustellen-Postfach. Le tri et l'affichage en découlent des deux côtés, automatiquement : aucun des deux modules ne possède un champ à lui. C'est l'osmose demandée, et c'est aussi ce qui rend la chose vraie pour un auditeur : un LN n'a qu'un rangement.

## 4. Le tri : Tag, Woche, Monat, Jahr

1. L'axe du tri est le Leistungszeitraum du LN (von … bis). « Pro Tag » : le LN apparaît sous chaque jour qu'il couvre, avec la mention de sa période (un LN de trois jours se lit sous ses trois jours, pas seulement sous le premier). « Pro Woche » : sous la Kalenderwoche de son début, avec la mention « bis KW … » s'il déborde. « Pro Monat » : sous le mois de son début, avec la même mention. « Pro Jahr » : sous son année.
2. Un LN non zugeordnet se range sous sa date de réception, en tête de groupe, marqué « nicht zugeordnet », avec le geste de Zuordnung à portée de main.
3. Filtres : Baustelle, Kunde, type (FWD, FSG, InfraGO, Papier), état, signé dans l'app ou revenu sur papier, recherche (Baustelle, A-Nummer, Kunde, numéro de LN). Tri second : Baustelle puis version.
4. Chaque groupe dit ses comptes : combien de LN, combien signés, combien revenus, combien ouverts, combien non zugeordnet. Un groupe vide dit « aucun LN », et une source non lue dit « nicht gemessen », jamais zéro.

## 5. Les états, un seul vocabulaire (celui du document)

vorbereitet (Entwurf, zu ergänzen) ; bereit (corrigé par le manager, conforme, prêt à partir, clause 263 ② : ce mot est à confirmer par Wilfrid) ; gesendet ; unterschrieben (digital, toutes les zones signables) ; zurück erhalten (papier signé revenu) ; abgelehnt ; archiviert. La passerelle du flux classique lit : hochgeladen et digital comme « zurück erhalten, zu prüfen » ; geprüft, whatsapp et excel comme « akzeptiert » (la phase du LN-Dossier) ; abgelehnt comme « abgelehnt ».

## 6. Les gestes (chaque geste est une porte qui existe ou qui est nommée)

Öffnen (l'écran du document, avec ses versions et ses zones de signature) ; PDF ansehen et herunterladen ; senden (dans l'app, WhatsApp) ; Rückgabe hochladen (le papier signé, scanné, sur le document existant) ; Papier-LN anlegen (un scan sans document, avec sa Zuordnung : porte neuve) ; zuordnen et umordnen (la porte unique de la Zuordnung : porte neuve) ; an den Manager zurück (263 ⑥) ; archivieren (une transition d'état existante). Un geste refusé dit pourquoi (droit, état, pièce manquante).

## 7. Où il vit, et la liaison

1. L'écran : PLANUNG > Leistungsnachweise > onglet « Postfach », à côté de Klassisch, LNW-Vorbereitung, Dossier (E3) et Präsenz ; aucune entrée de menu neuve (les menus sont sacrés, n°60), sauf décision contraire de Wilfrid.
2. Le Baustellen-Postfach : sa section « Leistungsnachweise » lit la même source par chantier (`fuerBaustelle`), avec les mêmes états et les mêmes gestes ; déposer un scan là pose la Baustelle d'avance dans la Zuordnung ; ranger là, c'est ranger dans le Postfach.
3. La Sakra-Mappe (M1) : la Sakra voit ses LN à signer ; après signature, le LN revient au manager et paraît « unterschrieben » dans le Postfach, sous sa semaine.
4. Le Datencenter (clause 267) est la source de tous les documents : le Leistungsnachweis-Postfach est l'une de ses vues, spécialisée sur les LN et leur période ; il ne copie rien.

## 8. Qui voit quoi, qui fait quoi

Voient le Postfach les profils qui ont la vue « ln » (Leistungsnachweise) : lnb, einsatzleiter, teamleiter, chefin, master, verwaltung. Rangent (zuordnen, Papier-LN anlegen, archivieren) ceux qui ont le droit d'écrire les documents (domaine « dateien ») ; la porte refuse les autres en le disant. La Sakra ne voit que les siens, dans sa Mappe.

## 9. Ce qui n'est pas inventé

Les dates viennent du LN lui-même, jamais du nom d'un fichier ; aucune Zuordnung n'est devinée ; une source non lue se dit « nicht gemessen » ; aucune signature ni aucun état n'est fabriqué ; le papier reste un chemin entier.

## 10. Bancs et preuve

Unité : le tri par les quatre axes, le LN sur plusieurs jours, le LN non zugeordnet, la table d'états du flux classique, l'osmose (zuordnen d'un côté, lecture de l'autre). Chaîne : la vraie porte de Zuordnung et la vraie Rückgabe contre le vrai magasin en mémoire. Rendu : ancres, S38, cinq langues, une colonne sous 390 px. Registre des écrans et Gate Sweep pour les deux portes neuves. Puis les recettes rejouées sur staging.

## 11. Décisions pour Wilfrid

1. L'endroit : onglet « Postfach » dans Leistungsnachweise, ou une entrée de menu propre ?
2. Le mot « bereit » pour le LN corrigé et conforme, prêt à partir ?
3. Le flux classique : le laisser lire par la passerelle, ou le faire écrire dans la source unique dès maintenant ?
4. Un LN de plusieurs jours en tri « pro Tag » : sous chaque jour (proposé), ou sous le premier seulement ?
5. L'archivage : après quel délai, ou quel état (facture payée) ?
6. Qui peut créer un Papier-LN sans document : le LN-Manager seul, ou tous les profils qui écrivent les documents ?

## 12. Livraison

Mission L3, un agent Opus 5 dans un arbre séparé, APRÈS L2 (le LN digital, même module) : la source unique et ses deux portes, la vue triée, la section du Baustellen-Postfach, les bancs, le registre ; puis l'intégration de l'onglet, la chaîne et le déploiement des deux mondes.
