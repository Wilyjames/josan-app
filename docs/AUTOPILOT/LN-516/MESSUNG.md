# Wortlaut 516 · en production, sur les vraies données, il n'y avait toujours pas d'écran pour signer (08.10.2026)

Les mots de le propriétaire, 17 h 25 : « ouvre le server...tume montre comment unterschreiben..il ya pasl ecran....ce que u vois n est que pour la demo.. » puis « montre moicomment on signe ».

Ce que la coordination a vu sur le serveur local relié à la production, session Disposition : écran Leistungsnachweise, KW 42, 35 Schichten, bandeau « 35 Schicht(en) OHNE Leistungsnachweis », « 35 OHNE LN », « 0/35 KOMPLETT », onglet Dateien « Keine LN-Dateien gespeichert ».

## 1. La mesure, grappe par grappe, sur la COPIE de la KW 42

Source : la sauvegarde de la clause 377 (CLAUSE-377-SAUVEGARDE-prod-2026-10-07T21-29-53-262Z.json, semaine 12.10-18.10.26, 11 Kästen), relue par `unpackWeek`, rejouée par `planAbleiten` et `planFolgen` avec une porte-doublure qui compte (banc wortlaut-516-messung-echte-daten, sonde). Aucune écriture en production. Aucun nom de personne : les fonctions seulement.

Avant la correction, dix grappes :

| Baustelle | Kunde dans le plan | Décision Kunde | A-Nummer | Fonctions des Schichten | Sakra | Résultat |
| --- | --- | --- | --- | --- | --- | --- |
| ( FSG ) Ludwigshafen | aucun (« ohne Kunde ») | non réglé (kein_kunde) | aucune | 150 SA, 300 SAS, 400 ATWS BED, 425 WS HFE | oui | PASSÉE : kunde_nicht_geregelt, checkliste_anr_0 |
| Main KORIDOR | une Arge (nom sans sigle) | non réglé (kunde_nicht_geregelt) | aucune | 375 HIB | non (équipe) | PASSÉE : kunde_nicht_geregelt, checkliste_anr_0 |
| ( FSG ) Karlsruhe | FWD | réglé par le nom, FWD | 1 | 150 SA, 300 SAS, 200 ARB | oui | LN + Checkliste |
| Lohr Am Main | Infrago | réglé par le nom, InfraGO | 1 | 150 SA, 100 SI | oui | LN + Checkliste |
| Göppingen-Süßen | Infrago | InfraGO | 1 | 150 SA, 100 SI | oui | LN + Checkliste |
| Kaiserslautern | Infrago | InfraGO | 1 | 150 SA, 100 SI | oui | LN + Checkliste |
| Kirch Göns | Infrago | InfraGO | 1 | 150 SA, 300 SAS, 250 BAE | oui | LN + Checkliste |
| Neustadt ( Hessen ) | Infrago | InfraGO | 1 | 150 SA | oui | LN + Checkliste |
| Bf Bad Friedrichshall | Infrago | InfraGO | 1 | 150 SA | oui | LN + Checkliste |
| Pforzheim Bf | Infrago | InfraGO | 1 | 150 SA | oui | LN + Checkliste |

Bilan avant : grappen 10, ln angelegt 8, checkliste angelegt 8, uebersprungen 4 (les deux grappes ci-dessus, deux motifs chacune). Même résultat avec les Stammdaten de la démo ou sans Stammdaten : les vrais Kunden du plan sont réglés PAR LE NOM (« Infrago », « FWD »), pas par une fiche ; la porte `nachfuehren` n'a rien refusé (0 refus) ; chaque Schicht porte sa date (0 jour sans date) ; les Sakras sont reconnues par le code 150 SA.

La coordination l'a confirmé sur la production même : « grappen 10, ln unveraendert 8, uebersprungen : ( FSG ) Ludwigshafen: kunde_nicht_geregelt, checkliste_anr_0 ; Main KORIDOR: kunde_nicht_geregelt, checkliste_anr_0 ». Et sur un Kasten neuf avec un Kunde quelconque (« DB Bahnbau ») : kunde_nicht_geregelt.

## 2. Les deux causes

CAUSE ① : la dérivation PASSAIT une grappe au lieu de faire naître le document. Un Kunde sans LNW-Typ réglé (une Arge, un Kunde absent du plan, « DB Bahnbau ») était « jamais deviné » (kundeEntscheidung), donc aucun document, donc rien à signer. Même règle pour une grappe sans Sakra (keine_sakra) et pour une Checkliste sans A-Nummer (checkliste_anr_0).

CAUSE ② : l'écran Leistungsnachweises (LnManagementView, `lnManagementListe` et `lnBaustellenboxen`) ne lisait que state:ln, le magasin des FICHIERS déposés par la Sakra (l'ancien modèle : upload, Zeitraum « angenommen »). Les huit Leistungsnachweise dérivés (507) existaient dans la Dokumentenablage et l'écran disait « 35 OHNE LN », « Keine LN-Dateien gespeichert », « Wartet auf den Leistungsnachweis des Sakra » avec les trois gestes de l'upload. Le Baustellen-Postfach (`postfachLn`) lisait pareil.

Ce qui n'était PAS la cause : la dérivation part bien au chargement (l'effet de App.jsx part quand `data.weeks` passe de rien à lu, puis à chaque changement) ; la porte ne refuse pas le profil ; les Kunden réels sont déduits de leur nom ; les Kästen ont une Sakra et un Zeitraum.

## 3. Ce qui change (décisions 456, motifs écrits)

Une précondition qui manque ne refuse plus le document, elle s'écrit dedans (« Noch zu ergänzen », décision du 02.10 : une Pflichtangabe ouverte ne refuse pas ; 514 : avertir, ne pas bloquer) :

· Kunde sans LNW-Typ réglé : le gabarit vient du nom (InfraGO, FWD, FSG, et « Fahrwegdienste » qui EST le FWD), sinon le gabarit FWD par défaut, parce qu'il est le seul dont l'Auftraggeber est un champ libre (le gabarit InfraGO imprime « DB InfraGO » en dur ; un gabarit inconnu n'existe pas, clause 449). Le document naît avec la Pflichtangabe « LNW-Typ des Kunden bestätigen » ; un Kunde absent du plan ouvre « Auftraggeber » en plus.
· Grappe sans Sakra : le document naît pour toute l'équipe (`dokumentEmpfaenger`), avec « Sakra » ouvert.
· Checkliste sans A-Nummer : elle naît avec son manque (que `checklisteEntwurf` écrit déjà) ; à plusieurs A-Nummern, une fiche par A-Nummer (246).
· Le `sid` de chaque Schicht voyage avec l'Einsatz dérivé (il ne voyage pas avec `weekEinsaetze`, F1) : c'est par lui que les écrans retrouvent la pièce.
· L'hôte : toute session de la Disposition dérive (PIN master compris), plus de garde sur `account.role` ; la porte juge le droit.
· Les écrans : `lib/dokument/abgeleitet.js` (pur) indexe les Leistungsnachweise de la Dokumentenablage par `sid`, dernière version en tête ; `lnManagementListe`, `lnBaustellenboxen` et `postfachLn` le lisent (clé de cache `["dokumente"]`, invalidée par la porte). Deux états neufs : « abgeleitet » (Zur Unterschrift) et « unterschrieben » ; un rec de state:ln garde la main. « Ohne LN » ne compte plus une Schicht dont le document est né (`lnVorhanden`). La carte du Kasten dit « Leistungsnachweis abgeleitet · Version n · Zur Unterschrift », ouvre le document par la porte Phase C, et les trois gestes de l'ancien modèle ne restent que sans document. L'onglet Dateien liste les pièces dérivées.

Rien n'est libéré ni envoyé au client (507). Idempotence : la porte `nachfuehren` ne réécrit pas un contenu égal.

## 4. Après, sur la copie de la KW 42

Bilan : grappen 10, ln angelegt 10, checkliste angelegt 10, uebersprungen 0 ; deux grappes nées avec Pflichtangabe ouverte (Ludwigshafen : auftraggeber, lnwTyp ; Main KORIDOR : lnwTyp, sakra), gabarit standard pour les deux. Rejoué : ln unveraendert 10, rien de neuf.

Compteurs de l'écran Leistungsnachweise sur la copie (banc ④) : avant 35 ohne LN sur 35 ; après 0 ohne LN, 35 Schichten « abgeleitet » (Zur Unterschrift), chaque Kasten « abgeleitet » avec sa pièce ; Baustellen-Postfach : chaque Kasten passe de « ohne LN > 0 » à 0. « Komplett (LN & RE) » reste à 0/35 : la Rechnung (RE) manque toujours, ce compteur la compte aussi.

## 5. Preuve au navigateur (harnais local, démo ; captures dans ce dossier)

scripts/handbuch/ln-516/beweis-dispo-sakra.mjs, Vite du worktree sur 5282, un Chrome. Le harnais ne charge pas la copie de la production (aucun lecteur de `__WELT511` n'existe dans l'app) ; la copie est mesurée au banc, le geste est prouvé sur la démo.

Disposition, 1 280 x 900 : console « [planFolger] grappen 11, ln angelegt 10, unveraendert 1, checkliste angelegt 12, uebersprungen [] » (507 passait 5 grappes sur 11). KPI « 5 OHNE LN · 17 OHNE RE · 2 ZU PRÜFEN · 0/17 KOMPLETT » ; 10 cartes « Leistungsnachweis abgeleitet · Version 1 · Zur Unterschrift · Dokument öffnen », deux avec « Noch zu ergänzen » ; 2 cartes de l'ancien modèle restent ; onglet Dateien : 8 pièces dérivées listées (captures 10 à 12). Les 5 Schichten encore « ohne LN » de la démo, mesurées : quatre Ausfallschichten (payée ou décision ouverte) et un jour sans équipe ; un Ausfall n'a pas de ligne dans le Leistungsnachweis, donc pas de `sid` dans la pièce, et reste dû (508/509). Reste dit, non tranché ici.

Sakra, 390 x 844 (profil de la démo) : « Zur Unterschrift » porte le Leistungsnachweis, la Checkliste et la Kontrolle (capture 20) ; ouverture, « Tout lire et signer » ouvre le lecteur 475 (22), « Hier unterschreiben » ouvre le pad, trait au doigt (23), « Enregistrer » : « 1 / 2 SIGNÉ · 08.10.2026, 18:36 » (24).

## 6. Bancs

wortlaut-516-ln-aus-echten-daten (14) : la loi sur la copie de la KW 42 (chaque grappe a son LN et sa Checkliste, préconditions ouvertes et non bloquantes, gabarit par défaut, idempotence, compteurs avant et après, Postfach, carte et onglet). 507 adapté avec motif (une grappe sans Kunde ou sans Sakra n'est plus passée). Module ln, module dateien, i18n coverage, doublons, logik, p0, audit-schirm-rendu, schirme-nach-abbildung ; eslint zéro.
