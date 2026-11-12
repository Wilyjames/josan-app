# Unterschrift auf dem Leistungsnachweis, Wortlaut 448 bis 452

Ordre de le propriétaire (08.10.2026, 0 h 22) : « peut on deja unterschreiben de l app directement sur les eistungsnachweis? » puis « ca doit etre fait... ».
Précisions du même soir : 449 « la version  du leistungsnachweis est uniquement celui du template que j ai donné...les template du leistungnacweis fait par le systeme lui meme dit etre ignorer. » ; 450 « Ceci n a pas sa place » (sur la feuille « Beiblatt zur Vorbereitung ») ; 451 « Ca ne doit pas etre parmis les document des leistungsnachweis » ; 452 « c est le dernier etat de modification qui est reel ».

Branche w448-unterschrift. Chaque ligne dit existe, manque ou cassé, avant et après ce lot, avec sa preuve.

## Les zones du Leistungsnachweis

Source unique des zones : `src/lib/lnwVordruck.js` (`FWD_UNTERSCHRIFTEN` l. 267, `INFRAGO_UNTERSCHRIFTEN` l. 297). Cases relevées sur l'original : `src/lib/dokument/original/unterschriftFelder.js` (`infrago` l. 26, `fwd` l. 30). Porte pure : `src/lib/dokument/unterschrift.js` (`darfZoneUnterschreiben` l. 232, `unterschreiben` l. 419). Porte du magasin : `dokumentAblage.unterschreiben` (`src/lib/dokument/ablage.js` l. 1824), trace `ausgangsdokument_unterschrieben` (l. 1925).

### InfraGO, zone « sakra » (Sachlich richtig durch SAKRA)

Qui signe : la personne planifiée sur les Schichten du document avec 150, 175, 325 ou 350 (`recht: funktion`). Personne d'autre : la Dispo connectée en Administrator reçoit le refus nommé « Diese Zone unterschreibt nur die Person, die sie auf diesem Dokument betrifft. » avec les noms des Sakra (mesure navigateur, 1280 x 900).
Écran : le Mitarbeiter, par sa Mappe (« Zur Unterschrift », ancre `sakra-mappe-zu-oeffnen`) puis MaDokument et DokumentAnsicht, bouton « In der App unterschreiben » (`dokument.unterschrift-oeffnen`, 44 px mesurés à 375 px).
Geste : pad à la main, au doigt ou à la souris (`SignaturPad.jsx`, événements pointer), la feuille de l'original au-dessus avec la case en évidence (`VorlageUnterschrift.jsx`, DokumentAnsicht l. 1273).
Case relevée : oui (546, 479, 126 x 23 pt).
PDF : le trait est posé dans sa case, la date et le nom en Blockschrift dessous (`original/lnw.js`, `unterschrift.sakra.*`) ; banc wortlaut-448-451 et wortlaut-336-337.
Avant : existe. Après : existe, et ne se signe plus sur une version que le plan a dépassée (452).

### InfraGO et FWD, zone « auftraggeber » (Nr. 12, Bauüberwacher, le client)

Qui signe : le client, sous le nom qu'il tape, sur l'appareil du Sakra de la Schicht ; la signature porte « auf dem Gerät des Sakra <nom> » (`GERAET_DES_SAKRA`). Jamais un compte de la maison.
Écran : chez le Sakra, « Bauüberwacher unterschreiben lassen » (`dokument.kundenmodus-oeffnen`) ouvre le mode client (`KundenModus.jsx`) : nom, organisation, pad sur la feuille, « Unterschrift bestätigen · Version n » (`kundenmodus.bestaetigen`). Côté Dispo, la zone dit pourquoi elle ne s'ouvre pas (personne n'y tient l'appareil du Sakra).
Case relevée : oui (InfraGO 683, 479, 124 x 23 ; FWD 690, 448.5, 41 x 17).
PDF : trait, date, et Blockschrift de ce que le client a déclaré (organisation et nom), rien de déduit.
Mesure navigateur (375 x 812, compte de démo du Sakra) : la signature est rangée avec zone, nom tapé, heure du geste, appareil du Sakra, version 1 ; le PDF tiré sur l'original porte 2 images sur sa page (le logo du vierge et le trait) et les trois écritures `unterschrift.auftraggeber.bild`, `.datum`, `.name`, sans aucune feuille annexe.
Avant : existe. Après : existe, et refusée sur une version dépassée (452).

### FWD et FSG, zone « vorgesetzter » (Firmenintern geprüft)

Qui signe : un compte Einsatzleiter, Teamleiter ou Chefin (`recht: profil`). Un Administrator ou un Mitarbeiter reçoit « nicht_zustaendig » avec le rôle attendu.
Écran : la Disposition, DokumentAnsicht ouvert par le Postfach ou la Vorbereitung (PhaseCSchirme, `unterschriftFuer`).
Case relevée : oui (678, 51, 122 x 26).
Avant : existe. Après : existe, refusée sur une version dépassée (452).

### FWD et FSG, colonne « Unterschrift Mitarbeiter » (chaque salarié sa ligne)

Obligation papier déclarée (`papierpflicht` sur la colonne), comptée dans « dossier vollständig », jamais signable dans l'app : aucune case n'est relevée par ligne dans `unterschriftFelder.js`, et ce lot n'en invente pas.
Avant : papier seulement. Après : papier seulement. À le propriétaire de dire s'il la veut signable dans l'app (il faudra alors relever les cases ligne par ligne sur le vierge FB B1-02-01).

### Zones « Blockschrift » et « OE, Datum »

Ce ne sont pas des zones de signature : des lignes de nom écrites après la signature correspondante (`kennung`), et la case « OE, Datum » que le Bauüberwacher écrit à la main (`papier`). L'écran les dit « Diese Zone wird auf dem Papier unterschrieben. ».
Avant : existe. Après : inchangé.

### « Unterschrift Kontrolleur »

Elle n'est pas sur le Leistungsnachweis : elle appartient à la Baustellenkontrolle (`unterschriftFelder.js` `kontrolle`, clause 393). Le lot Checkliste et Kontrolle la tient ; ce lot n'y touche pas.

### Une zone que la Vorlage ne relève pas

`unterschriftFeld()` rend `null` : l'écran montre le pad seul, sans feuille, et le PDF ne pose aucun trait hors d'une case relevée. Le banc vérifie que le FWD n'a pas de case « sakra » et qu'aucune n'est créée.

## La chaîne autour de la signature

Libération avant signature : une obligation ouverte bloque la signature tant que le LN-Manager n'a pas libéré la version (`pflicht_vor_unterschrift`, unterschrift.js l. 260 ; décision de le propriétaire du 02.10). Mesuré : avant « Zur Unterschrift freigeben », chaque zone dit « Solange Pflichtangaben fehlen, wird nicht unterschrieben. » ; après, la zone dit qui la signe. Existe.

Stockage : `dokument.unterschriften[]`, une entrée par zone (zone, nom, maId, heure du geste, heure de réception, trait PNG, appareil, empreinte du contenu présenté, identifiant d'événement), une seule signature par zone, la version de la fiche ne se réécrit plus dès la première (`inhaltGesperrt`). Existe.

Verlauf : `ausgangsdokument_unterschrieben` avec zone, nom, appareil, heure du geste, heure de réception, empreinte, et pour le client l'acteur « Kunde » et le Sakra nommé à part. Existe.

Archive et version : la dernière zone signable signée fait passer la version « unterschrieben » et part seule au LN-Manager avec le PDF tiré sur l'original (`rueckmeldungVorbereiten`, ablage.js l. 1894), rangé avec sa version. Avant : la pièce rangée ne disait pas sur quel papier elle était sortie. Après : chaque pièce rangée porte `original` et `beiblattSeiten` (ablage.js `pdfAblegen`, et le retour au manager aussi).

Postfach : avant, il disait seulement « Es fehlt die Unterschrift » ; il ne montrait ni qui avait signé ni quand. Manque. Après : une ligne par signature de la version, zone du modèle, nom, heure de Berlin, version (`ln-postfach.unterschriften`, LnPostfach.jsx, `postfach.js` `nachweise.unterschriften[].label`).

Dernier état (452) : avant, une version signable restait signable même quand le Wochenplan avait changé après elle. Manque. Après : `src/lib/dokument/fassungStand.js` lit la fonction commune du lot 410 (`lnwStand.js#dokumentLetzterStand`) sur les Kästen du document ; un plan daté après la version refuse la signature (`fassung_vom_plan_ueberholt`, avec l'heure et l'auteur du changement) côté Sakra, mode client et Dispo. Un plan sans date ne bloque rien. La version signée reste telle quelle ; la suivante naît non signée (`neueVersion`, banc).

## 449, 450, 451 : l'original de le propriétaire seul

Beiblatt (450) : avant, chaque Leistungsnachweis sortait sur l'original suivi d'une feuille « Beiblatt zur Vorbereitung · nicht Teil der Vorlage » (« Noch zu ergänzen », avertissements de la maison, matériel, pied « automatisch erzeugt aus dem Josan-Cockpit »), dans le PDF vu, téléchargé, envoyé et archivé. Cassé au regard de 450. Après : le Leistungsnachweis entre dans la règle commune `src/lib/dokument/nurOriginal.js` (posée par le lot Checkliste et Kontrolle) ; `dokumentPdfAusgabe` ne joint plus de feuille (pdf.js l. 783). Mesuré : 1 page, `beiblattSeiten` 0, aucun des trois textes. Le manque reste dit à l'écran (Vorbereitung, DokumentAnsicht « Noch zu ergänzen », Postfach).

Gabarit de la maison (449) : avant, un modèle LNW sans original (le Papier-LN, un identifiant inconnu) serait sorti sur la feuille dessinée par le code. Après : `nurOriginalGabarit` couvre tout `LNW-…`, la sortie refuse avec `KEIN_ORIGINAL_TEXT`. La grille de saisie à l'écran (DokumentAnsicht) reste : ce sont les données du document, pas une Vorlage ; la vue « Formular im Original » s'ouvre d'elle-même.

Pièces engendrées (451) : avant, une pièce tirée avant ce jour (sans marque, ou avec Beiblatt) figurait parmi les documents. Après : au Datencenter elle passe sous la rubrique « Vom System erzeugt » (même code que la Checkliste et la Kontrolle) ; au Postfach elle n'est plus la pièce du dossier, qui le dit (`ln-postfach.ausser-kategorie`) ; dans la dimension « Rückgabe », la pièce du retour n'est plus désignée si elle n'est pas l'original. Rien n'est effacé.

## Mesures au navigateur (08.10.2026, démo locale, Vite 5231, Chrome headless)

Une seule session, éteinte à la fin. Démo `?dev=dispo` en Administrator, puis `?dev=ma&mid=fabian-nack` (le Sakra planifié) et `mid=dorian-hellmann` (un Mitarbeiter qui ne l'est pas sur ce LN). La démo renaît à chaque chargement : la libération faite côté Dispo ne survit pas au passage au compte Mitarbeiter ; côté Mitarbeiter, la même porte `dokumentAblage.freigeben` a libéré le LN semé de la démo au nom d'un LN-Manager fictif (semis de sonde, nommé ; aucune signature n'est posée par ce semis).

Dispo, 1280 x 900 et 375 x 812 : la Vorbereitung de Kaiserslautern Hbf se crée par « Vorbereitung anlegen » et s'ouvre ; la vue « Formular im Original · 1 Seite » s'ouvre d'elle-même ; avant libération chaque zone dit « Solange Pflichtangaben fehlen, wird nicht unterschrieben. » ; « Zur Unterschrift freigeben » (46 px) puis « Jetzt freigeben » ; après, les zones disent « Diese Zone unterschreibt nur die Person, die sie auf diesem Dokument betrifft. » avec les noms des deux Sakra : l'Administrator ne signe pour personne. PDF tiré : 1 page de l'original, `beiblattSeiten` 0, aucun texte de feuille annexe. Clichés `dispo-zonen-*`.

Mitarbeiter non concerné (375 x 812) : la Mappe montre le LN « Nur zur Information », et l'écran refuse les deux zones avec les noms des personnes compétentes.

Sakra, 375 x 812 et 1280 x 900 : Mappe « Zur Unterschrift », « Öffnen und unterschreiben », zone « sakra » : « In der App unterschreiben » (44 px), la feuille de l'original avec la case en évidence à 64,9 % et 15,7 % de la page, trait à la souris sur le pad (303 x 180 au téléphone, 1068 x 180 au bureau), « Unterschrift speichern » ; la fiche porte la zone « sakra », le nom du Sakra, l'heure du geste, sans appareil tiers. Puis « Bauüberwacher unterschreiben lassen » : mode client, nom et organisation tapés, trait (319 x 180 et 720 x 180), « Unterschrift bestätigen · Version 1 » ; la fiche porte la zone « auftraggeber », le nom tapé, « auf dem Gerät des Sakra » suivi du nom du Sakra. La version passe « unterschrieben » ; le retour au LN-Manager part seul, sa pièce rangée porte `original: lnw-infrago`, `beiblattSeiten: 0`, version 1. Le PDF relu : 1 page, 3 images peintes (le logo du vierge et les deux traits), les six écritures `unterschrift.sakra.*` et `unterschrift.auftraggeber.*`, aucune feuille annexe. Clichés `ma-mappe-*`, `ma-pad-*`, `kundenmodus*`.

Deux constats de la session, sans défaut de ce lot : l'accueil du premier lancement (langue, anniversaire) couvre l'app d'un Mitarbeiter qui ne l'a pas encore fait, la sonde le remet à plus tard comme la personne le ferait ; et le verrou du mode client survit au rechargement (« Kundenmodus GESPERRT » jusqu'au mot de passe du Sakra), ce qui est voulu.

## Ce qui reste à le propriétaire

Quelles zones il veut signables dans l'app : aujourd'hui « sakra » (InfraGO), « auftraggeber » (les trois modèles) et « vorgesetzter » (FWD et FSG). La ligne « Unterschrift Mitarbeiter » de chaque salarié sur le FWD et le FSG reste au papier ; la rendre signable demande de relever une case par ligne sur le vierge.
Qui signe « Firmenintern geprüft » : Einsatzleiter, Teamleiter, Chefin ; ni l'Administrator ni la Geschäftsführung ne sont dans la liste.
Le matériel et les avertissements que la feuille annexe portait ne sortent plus dans la pièce (450) : s'il veut l'un d'eux sur le papier, il faut une case de l'original qui le reçoive.
