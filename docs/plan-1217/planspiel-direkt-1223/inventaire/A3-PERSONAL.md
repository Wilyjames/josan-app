# A3-PERSONAL : Personal, Verwaltung, Abwesenheit, Stammdaten, Konten, droits, Dokumente (23.12.2026)

**Lots 1 à 4 : 41 défauts corrigés. Les deux plus graves : des motifs privés, santé comprise, étaient lisibles par des profils qui n'y ont pas droit (la migration est à poser) ; et changer l'année d'un compte de congés à la main doublait le report et effaçait les jours déjà pris.**

Mesures : app montée sur le banc `planspiel-abnahme-1222` (monde inventé, clés de la production), base 630a1ddafe2 (h96e). « Rouge avant » = le test échoue sur cette base et passe sur `c4/app-a3-personal-1223`. Images : `a3/lot1-*.jpg`, avant à gauche, après à droite.

| # | Défaut | Preuve avant | Correction | Preuve après | État |
|---|---|---|---|---|---|
| 1 | Changer le « Kontojahr » à la main : report 4 → 8, jours pris 2 → 0 | Rouge avant | Les nombres tapés valent pour l'année choisie | Test vert | FAIT |
| 2 | Un Nachweis enregistré à deux endroits compte double : 4 Nachweise et 30 Schichten au lieu de 2 et 15 | Vu, `lot1-dokumente` ; rouge avant | Un seul dossier par Nachweis, ses Schichten réunies | Vu : 2 et 15 | FAIT |
| 3 | Dossier : « Übertrag 1 » alors que ce report est déjà perdu ; la liste disait autre chose | Vu, `lot1-urlaubverw` | « Übertrag: 0 (verfallen: 1) » | Vu | FAIT |
| 4 | PSA : annuler une remise puis la refaire crée du stock qui n'existe pas | Rouge avant | Le manque d'origine est retenu | Test vert | FAIT |
| 5 | Matrice verte pour un document non vérifié ou refusé | Lu dans le code | Vert seulement si le document vaut | Lu dans le code | FAIT |
| 6 | Cloche « nicht mehr planbar » pour un document qui ne bloque rien | Rouge avant | Seulement si le document bloque vraiment | Test vert | FAIT |
| 7 | Après « Abbrechen » (Kosten, Medizinisch, PSA, Bestellung), la saisie suivante était avalée sans un mot | Lu dans le code | La clé d'envoi repart à zéro | Lu dans le code | FAIT |
| 8 | Changement d'année : une lecture ratée passait pour « aucun compte » et on écrivait dessus | Lu dans le code | Lecture ratée = rien n'est écrit | Tests adaptés, verts | FAIT |
| 9 | « laut Register » comptait une demi-journée pour une entière | Rouge avant | 0,5 | Test vert | FAIT |
| 10 | Liste médicale : rien ne disait qu'une pièce est échue | Vu, `lot1-medizinisch` | « abgelaufen · 3 Tage überfällig », « läuft heute ab » | Vu | FAIT |
| 11 | « Keine Vorsorge … fällig » au-dessus d'une Vorsorge échue | Vu | « Keine Schicht durch fehlende Vorsorge gesperrt » | Vu | FAIT |
| 12 | « läuft ab · 0 Tage » ; « LÄUFT DEMNÄCHST AB » pour des pièces déjà échues | Vus | « läuft heute ab » ; « ABGELAUFEN ODER BALD ABLAUFEND » | Vus | FAIT |
| 13 | « 1 Urlaubskonten stehen » et autres pluriels faux | Vus | Singulier et pluriel justes | Vus | FAIT |
| 14 | AU manquante : une phrase cassée sur quatre lignes | Vu, `lot1-abwesenheiten` | Une ligne par personne | Vu | FAIT |
| 15 | Sélecteur de mois du navigateur, sans indication | Vu | Le champ de mois de l'app, « Monat wählen » | Vu | FAIT |
| 16 | Qui ne voit pas la raison lisait « KRANK (BESTÄTIGT) (0) · Niemand » : faux | Vu, Unterkunft | Ce bloc n'existe plus pour ce profil ; « ABWESEND (GRUND FÜR DEIN PROFIL NICHT SICHTBAR) ». Aucune raison montrée en plus | Vu | FAIT |
| 17 | Remise PSA : « ohne Unterschrift » ne comptait que les 50 premières | Lu dans le code | Toutes ; « — » si non lu | Lu dans le code | FAIT |
| 18 | Un code brut à la place du nom d'une personne partie | Lu dans le code | « Ausgeschiedene Person » | Lu dans le code | FAIT |
| 19 | Cloche « Urlaub storniert » avec des dates 2026-12-23 | Rouge avant | 23.12.2026 | Test vert | FAIT |
| 20 | Code technique dans un message d'erreur | Lu dans le code | « Details stehen im Verlauf » | Lu dans le code | FAIT |
| 21 | Chantier archivé affiché comme actif | Lu dans le code | « archiviert » | Lu dans le code | FAIT |
| 22 | Papierkorb : « Lädt … » à côté d'une erreur | Vu | L'erreur seule | Lu dans le code | FAIT |
| 23 | Recherche : même titre trompeur que la ligne 16 | Lu dans le code | Même phrase que l'écran | Lu dans le code | FAIT |
| 24 | Cloche et dossier parlaient de « 1 Nachweise » | Vus | Singulier | Vu | FAIT |
| 25 | **Motif privé rendu à qui n'a pas le droit de le lire** : liste des demandes, et Verlauf. Einsatzleiter, Lohn, Verwaltung et LN-Manager, chacun pour certains types | Rouge avant, PGlite, 15 profils | Migrations 20261223520000, 20261223520100 et 20261223520200, écran et cloche. Branche à part `c4/fix-urlaubsgrund-1223` | Tests verts ; vu, `lot2-*` | FAIT, à poser |
| 26 | La cloche « Neu: Sonstiger Antrag » portait le texte privé entier | Lu dans le code (fonction neuve : le test ne peut pas passer avant) | Le motif seulement pour qui peut le lire | Test vert | FAIT |
| 27 | Congé raccourci ou rouvert : la Freigabe de l'Einsatzleitung n'était plus redemandée ; la personne lisait « Urlaub storniert » | Rouge avant | Freigabe redemandée ; « Urlaub verkürzt » | Test vert | FAIT |
| 28 | Relance d'AU envoyée à la mauvaise personne quand deux portent le même nom | Rouge avant | Par la fiche ; si on ne sait pas qui, rien ne part | Test vert | FAIT |
| 29 | Un fichier absent bloquait la décision d'un Tausch ou d'un Vorschuss | Lu dans le code | La décision passe | Lu dans le code | FAIT |
| 30 | Demande de changement d'un congé accordé : aucun bureau n'est prévenu | Lu dans le code | Cloche derrière `abwesenheit:aenderung_glocke_1223`, AUS | Test vert | FAIT, clé éteinte |
| 31 | Comptes : un état non lu passait pour « Eingeladen », et l'invitation en masse visait des personnes déjà actives | Rouge avant | « Stand nicht gelesen », ces personnes ne sont plus visées | Test vert | FAIT |
| 32 | Mot de passe remis à zéro sans réponse du serveur : l'écran disait « échec » alors qu'il a pu changer | Lu dans le code (fonction neuve : le test ne peut pas passer avant) | Le message dit que ce n'est pas sûr | Test vert | FAIT |
| 33 | Tausch proposé avec un collègue absent, sans le dire | Rouge avant | « Abwesend », sans la raison ; rien n'est bloqué | Test vert | FAIT |
| 34 | Resturlaub : deux écrans, deux calculs | Rouge avant | Même calcul ; « — » si non lu ou deux personnes du même nom | Test vert | FAIT |
| 35 | Réimporter le même Excel doublait les lignes | Rouge avant | Pas de doublon | Test vert | FAIT |
| 36 | Personnes parties encore dans « nicht planbar », « läuft ab » et le livre Verwaltung | Rouge avant | Hors des listes | Test vert ; le livre : lu dans le code | FAIT |
| 37 | BG-Anzeige enregistrée sans date choisie | Lu dans le code | La date se choisit | Lu dans le code | FAIT |
| 38 | Lecture ratée affichée comme une liste vide (5 endroits, et les droits par compte) | Lu dans le code | L'écran dit que la lecture a échoué | Lu dans le code | FAIT |
| 39 | Stammdaten : une saisie refusée restait à l'écran comme enregistrée | Lu dans le code | Le champ revient à sa valeur | Tests adaptés, verts | FAIT |
| 40 | Protocole des check-ins : le jour sans l'heure ; une correction se lisait « 23.12 → 23.12 » | Rouge avant | « 23.12.2026, 07:10 → 23.12.2026, 06:00 » | Test vert | FAIT |
| 41 | Changement de nom refusé par le serveur : rien ne disait que le plan garde l'ancien nom | Rouge avant | Le message le dit, et quoi faire | Test vert | FAIT |
| 42 | « 1 Schicht(en) » dans plusieurs messages | Lu dans le code | Pas touché : phrase partagée par beaucoup d'écrans et de tests | | LAISSÉ |
| 43 | R12 (en production aussi) : au changement d'année du compte de congés, taper le même nombre de jours pris enregistrait 0 | Rouge avant | Le formulaire montre tout de suite les valeurs de l'année choisie. Ce qui est à l'écran est enregistré | Test vert, 4 cas | FAIT |
| 44 | Jours déjà réservés dans la nouvelle année : une correction tapée était ignorée sans le dire | Rouge avant | La correction est enregistrée, l'ancienne année garde ses jours | Test vert | FAIT |
| 45 | Le motif d'un refus ou d'une annulation partait dans le chat, lu par tout le bureau | Vu sur le banc | « Grund steht im Antrag » ; la personne le lit dans son Antrag et dans sa cloche | Test vert | FAIT |
| 46 | Le Verlauf gardait en clair l'anniversaire, l'adresse, le téléphone et l'e-mail d'avant et d'après, pour six profils | Rouge avant, vraies sessions | « Telefon geändert » : qui et quand, sans la valeur, pour tous | Test vert, retour à l'octet | FAIT, clé AUS, migration 20261223520300 |
| 47 | Congé de décembre corrigé en janvier : le report ne bougeait pas | Test clé AUS | Le report suit | Test vert | FAIT, clé AUS |
| 48 | Après une année d'entrée incomplète, le petit nombre de jours était recopié | Test clé AUS | On repart du droit entier de la fiche | Test vert | FAIT, clé AUS |
| 49 | Un report négatif tapé était refusé, alors que la règle du 30.11 le permet | Test clé AUS | Accepté, compté, dit à l'écran | Test vert | FAIT, clé AUS |
| 50 | Congé au prorata : 24 jours, entrée le 15.03, donnait 18, sous le minimum légal | Rouge avant | Jamais sous le minimum légal (§§ 3 à 5 BUrlG) : 23 | Test vert, 17 cas et tous les jours de l'année ; relecture A6 demandée | FAIT, clé AUS |
| 51 | Une maladie de décembre déclarée en janvier ne corrigeait pas le report | Test clé AUS : report 20 au lieu de 22 | Calculé à la lecture, dit à l'écran sans la raison ; un report négatif tapé reçoit juste les jours rendus | Test vert, 6 cas ; 3 025 tests voisins verts | FAIT, clé AUS |

## Pour d'autres fenêtres

| Pour | Défaut (lu dans le code) |
|---|---|
| Projekte | Un cercle d'imports neuf entre `alarmZentrale.js` et `nachtragModell.js` : `cycles-scenes-1219` est rouge sur la tête fa6f4e231a9 (2 tests) |
| MA-TELEFON | Accidents non lus affichés comme « aucun accident » ; le lien perdu ne se dit pas (MaC2Antrag, KrankUnfallFeld) |
| MA-TELEFON | « 📎 AU » affiché pour n'importe quelle pièce jointe (App.jsx, vers 21550) |
| MA-TELEFON | Le Mitarbeiter ne peut pas répondre à une Rückfrage sur un Tausch ou un Vorschuss |
| MA-TELEFON | Son check-in montre le jour, pas l'heure (MaSonstigeAntraege.jsx, `tagLbl(ci.am)`) |

## Reste à voir

Les profils un par un sur tous les écrans, les largeurs, la vitesse.

**Boutons refusés à la GF : lu, rien trouvé.** L'écran et le serveur demandent le même droit. Les droits qui lui manquent (`personal.write`, `urlaub.write`, `dokumente.write`, `schulungen.write`) ne gardent que des tables miroir que l'app n'écrit pas en production. Reste à le voir au banc.

## Questions tranchées le 23.12 (DECISIONS-1223.md)

Les six questions ont leur réponse. Faites : lignes 45 à 49. Le prorata attend ses nombres : `prets/A3-PRORATA-ZAHLEN.sql`, à jouer par COORD2.

## INFO-STANDARD (ordre du Chef, 23.12.) : la première vue de quatre écrans

Clé `personal:lage_zuerst_1223`, livrée AUS. Fiche : `docs/schalter/personal-lage-zuerst-1223.md`. Banc, personnes inventées, clés de production.

**Avant :** aucune phrase de situation. La même cause (un Nachweis périmé) était dans quatre listes de l'écran Dokumente. **Après :** la situation en une phrase, puis au plus cinq causes, la plus pressée d'abord.

### Dix lignes, les sept réponses comptées (à la lecture)
Les lignes d'avant sont celles qui portaient le même fait, sur le même écran. « Woher » et « Warum » s'ouvrent au toucher.

| Fait | Avant | Après |
|---|---|---|
| Nachweis périmé, 10 Schichten | 4 (quoi, qui, depuis quand, geste) | 7 |
| Nachweis qui expire avant une Schicht | 4 | 7 |
| Nachweis périmé, aucune Schicht touchée | 4 | 7 |
| Pièce cachée à QM | 2 | 7, et la phrase dit qu'elle est cachée |
| Absent encore dans le plan | 2 (qui, quand) | 7 |
| Krankmeldungen sans AU | 4 | 7 |
| Demande sans réponse, avec Schichten | 3 | 7 |
| Demande sans réponse, sans Schicht | 3 | 7 |
| Comptes sans droit inscrit | 2 (24 lignes « nicht erfasst ») | 7, une seule ligne |
| Personnes du plan sans e-mail | 1 | 7 |

### Les autres preuves
| Règle | Résultat |
|---|---|
| Nombre = liste ouverte | égal sur les 8 listes des 4 écrans, et exigé par le test pour toute ligne |
| Clics jusqu'au geste, depuis l'écran (après : joué au banc ; avant : compté à la lecture) | Nachweis demandé : 1 (avant 1, sous le bord) ; Schicht d'un absent dans le bon Wochenplan : 1 (avant 3 et chercher la semaine) ; demande à décider : 1 (avant 2) ; droit à inscrire : 1 |
| Images | `inventaire/a3/info-vor-*`, `info-nach-*`, 1440 et 390 ; rien ne dépasse à 390, 768, 1440 ; boutons ≥ 44 au téléphone |
| Vitesse, médiane de 5, deux passages (ms, AUS puis AN) | Dokumente 178/159 puis 163/157 ; Urlaub 112/111 puis 119/116 ; Stammdaten 190/186 puis 199/190 ; Abwesenheiten 175/122 puis 143/150 |
| Profils | Einsatzleitung, Teamleitung, GF, Lohn, QM, Verwaltung, Unterkunft : chacun ne voit que le bouton qu'il a le droit d'utiliser. QM et Unterkunft lisent « Abwesenheit », jamais « Krankmeldung » |

**Reste :** Schulungen, PSA, Bestätigungen, Kosten n'ont pas encore leur première vue. Les listes d'avant restent dessous : le même Nachweis y est encore répété, et le panneau du Zwilling aussi (fenêtres Zwilling).

## Ohne Sperre kein Blockieren (ordre du Chef, 23.12.) : mes lignes de C2-SPERRE

`c4/app-a3-personal-1223` @ 595b9f5e71d, sans clé (ordre du Chef). Aucun calcul ni réglage changé.

| Ligne | Trouvé | Fait |
|---|---|---|
| 3 Tausch | déjà juste depuis le lot 1 de C2-SPERRE : « Tausch gesperrt » seulement avec une Sperre activée ou une fonction absente | rien à changer |
| `VerwaltungBereich` 299, 1266, `logic.js` 424, `regimeVorschau.js` | la question passe déjà par la porte du plan (`maPlanbar`) | mots justes ; la phrase vide dit maintenant « Keine eingeschaltete Sperre greift » |
| Listes et tableau des Nachweise | tout papier échu était rouge | rouge avec Sperre ; sinon orange, « Erinnerung, kein Sperrgrund: bitte erneuern » ; pièce cachée au profil : aucun jugement, couleur d'avant |
| 795, « Pflicht » | promettait une Sperre même quand l'interrupteur général est éteint | une phrase le dit quand il est éteint |
| 1667, Schulung en cours | ce n'est pas un papier : la personne est en cours | rien à changer |
| `StammdatenSchirm` 189, 1046 | « nur ein abgelaufener Nachweis sperrt » | « mit eingeschalteter Sperre » |
| Ma première vue | disait « gesperrt » pour un papier échu sans Sperre : **mon erreur** | deux lignes séparées, avec et sans Sperre |
| 7, 13, 15 | faits par C2-SPERRE (lots 3 et 5), pas encore dans la tête réunie | à relire à l'écran après la réunion |

Preuve : `a3-sperre-farbe-1223.test.js`, et au banc (images `inventaire/a3/sperre-nach-1440`, `-390`) : même jour, SiPo échu avec Sperre = rouge ; Erste Hilfe échue sans Sperre = orange.

## INFO-STANDARD, suite : Schulungen et PSA & Kleidung (`c4/app-a3-personal-1223` @ 010c3ac1e7b, même clé, AUS)

Trouvé : **aucun écran ne permet de saisir la fin de validité d'une Unterweisung** (depuis le n°72 une Schulung est une période). La ligne « Unterweisung gilt nicht mehr » ne peut donc venir que d'anciennes données. À décider par le Chef ; rien n'est inventé.

| Fait (données inventées) | Réponses avant | Après |
|---|---|---|
| Une personne en Schulung est quand même dans le plan | 0, l'écran ne le disait pas | 7 |
| Une Unterweisung finie avant des Schichten, 15 personnes | 2, une ligne par personne dans le panneau du Zwilling | 7, une seule ligne |
| Personnes du plan sans aucun enregistrement | 2, une ligne par personne dans le panneau du Zwilling | 7, une seule ligne |
| Article PSA sous le minimum, rien de commandé | 2 (quoi, combien) | 7 |
| Article PSA sous le minimum, commande en cours | 2 | 7 |

Les réponses « avant » sont comptées à la lecture. Nombre = liste sur les 5 listes ouvertes. Un clic : bon Wochenplan, bouton « Schulung », bloc « Bestellungen ». QM voit les lignes, sans bouton d'écriture. Rien ne dépasse à 390 et 1440, boutons à 44.

**Vitesse, médiane de 5, deux passages (ms, AUS puis AN) :** Schulungen 349/357 puis 350/368 ; PSA 451/462 puis 446/493. Donc 8 à 18 ms de plus pour Schulungen, 11 à 47 pour PSA : la règle « pas plus lent » n'est pas tout à fait tenue. PSA ne juge déjà plus que ses Quittungen.

Tests voisins : 3 024 verts, 0 rouge. Pas joué : la grande série sur ce sha. Bestätigungen : chez A1. Kosten : chez A6.

## INFO-STANDARD, suite : Verwaltung & System (`c4/app-a3-personal-1223` @ 641aa68b8ec, même clé, AUS)

- **System-Health** : une phrase (« 6 von 10 Prüfungen sind in Ordnung, 2 weitere konnten nicht laufen »), puis les contrôles qui ont trouvé quelque chose, avec leur suite et qui s'en occupe. Avant : quoi et geste, 2 réponses sur 7 ; après : 7, « seit wann » étant dit non inscrit quand le contrôle ne le sait pas. Nombre = liste sur 4 listes, 1 clic jusqu'au contrôle, rien ne dépasse à 390 et 1440. Le jugement reste celui de `diagnose()`. Vitesse : pas mesurée sur cet écran.
- **Speicher** : rien ajouté, exprès. Son geste efface pour toujours les fichiers des Leistungsnachweise ; le mettre en premier pousserait à effacer des preuves. **Question au Chef : combien de temps ces fichiers doivent-ils être gardés, et faut-il bloquer « Dateien freigeben » avant ?**
- **Speicher, semaines mal rangées** (02.11., 03.08., 05.10. …) : déjà corrigé par C2-JAHRESWECHSEL, pas encore dans la tête réunie du compte 4.
- **Mein Konto** : que des réglages de sa propre personne, rien d'urgent à remonter. Pas de carte.
- « Vollbackup vorher: — » et la phrase en français de la Divergenz viennent des données du banc, pas de l'écran.

## Soir du 23.12. : reste chez A3
Anträge avec h96g à l'écran ; profils et largeurs sur les écrans pas encore ouverts ; deux nombres de personnes dans Stammdaten ; corbeille des pièces médicales ; Fuhrpark, phrase et photo ; relire C2-SPERRE lots 3 et 5 après la réunion ; la grande série sur la tête finale.

## Les deux décisions de 16:04, appliquées (`c4/app-a3-personal-1223` @ 97093dfbfda, réunie avec `c4/app-gesamt-1223` @ 897d6e0751c)

Sans clé, puisqu'elles sont tranchées. Aucune migration.

- **Unterweisung, « Gültig bis (optional) »** à la saisie. Le magasin gardait déjà cette date et ses lecteurs la lisaient (première vue, profil, Personalbuch, Josan). La liste la dit à côté du Zeitraum, en orange à 30 jours ou passée, jamais rouge : le plan ne bloque pas. Sans date, rien ne change. Corrigé : « Ablaufdatum liegt vor dem Kursdatum » ne se déclenchait jamais sur une nouvelle Schulung.
  Limite : une Schulung d'un mois clos ne peut pas recevoir la date après coup, car un mois clos ne change jamais.
- **Speicher** : le bouton de masse prenait les Leistungsnachweise d'office. Il y a maintenant une case, jamais cochée d'avance ; sans elle, ils restent. Les deux questions disent « Leistungsnachweise sind die Beweise für die Abrechnung. Das Löschen ist endgültig ». Aucun blocage ajouté.
- Joué au banc, données inventées : date saisie, enregistrée, relue ; sans la case, rien d'effacé ; avec, la question compte les Leistungsnachweise.
- Tests : 7 333 verts, 16 rouges : 15 sont les mêmes sur la base neuve, le 16e est vert trois fois sur trois joué seul. L'un des 15 (`e1-stammdaten`, « Reset ») est depuis réglé. Pas joué : la grande série.

## Anträge, à l'écran, avec la base neuve
360, 390, 768, 1024, 1440, 1906, clair et sombre ; Verwaltung, Teamleitung, Einsatzleitung. Rien ne dépasse, aucune carte à côté d'une rangée de boutons, 0 erreur.
**Pour CSS-TELEFON :** de 360 à 768, les zones tactiles de « → ablehnen » et « → genehmigen » (`.antrag-btns .linkbtn`) se recouvrent de quelques points ; un doigt peut toucher la mauvaise. L'écart de 6 est écrit dans App.jsx.

## Soir du 23.12., suite (`c4/app-a3-personal-1223`, réuni avec `c4/app-gesamt-1223` @ 367ea6fcb8e)

| Trouvé | Corrigé |
|---|---|
| La corbeille d'une pièce médicale s'affichait aussi à qui ne peut pas écrire | même garde que « Speichern » ; « Öffnen » reste |
| Verbandbuch : « Nur Verwaltung und Lohn sehen diese Liste », faux | la phrase nomme les quatre profils qui la lisent |
| PSA : avant la lecture des droits, la direction n'était pas reconnue (noms du serveur au lieu de ceux de l'écran) | bons noms, les mêmes trois profils que la production |
| Stammdaten montrait « ohne_funktion », un nom de code | « ohne Funktion » |
| Un test rouge du Verbandbuch, que j'avais classé « déjà rouge avant » | il venait de mon lot 3 (date obligatoire) ; l'écran était juste, le test est mis à jour |

**Écrans relus**, 13 écrans, 14 profils, 360 à 1906 (toutes les largeurs pas pour tous) : rien ne dépasse, aucun « NaN » ni « undefined ». À 768, des boutons de l'en-tête font 40 au lieu de 44 : ligne pour CSS-TELEFON.

**Grande série** : arrêtée à 8 parts sur 60 (13 417 verts, 20 fichiers avec un rouge, pas encore triés), parce que la tête changeait. À rejouer sur la version finale.

## La journée entière de la Verwaltung, jouée dans l'app montée (`c4/app-a3-personal-1223` @ 976d306c5db)

Personnes inventées. Fiche créée, remplie, invitation, première connexion ; congé demandé puis accordé ; Krankmeldung envoyée puis confirmée ; départ. Sans clé et sans migration, sauf mention.

| Trouvé | Corrigé |
|---|---|
| Un congé de janvier 2027 accordé en décembre : la question parlait du compte 2026 sans dire que rien n'y bouge | « 5 Urlaubstage vom Konto 2027 · Konto 2026 bleibt gleich », et une marque « +5 für 2027 » dans le compte |
| Changer d'écran gardait la hauteur de l'écran d'avant | chaque écran s'ouvre en haut ; « Retour » rend la place |
| Abwesenheiten : « Resturlaub 28 » à côté d'un congé de 2027, alors que 28 est le compte 2026 | « 28 (2026) » quand les années diffèrent (testé, pas encore revu à l'écran) |
| Krankmeldung confirmée, l'app disait « Antrag genehmigt » | « Krankmeldung bestätigt » |
| Après un départ, la personne restait dans Abwesenheiten, avec « AU nachreichen », tant qu'on ne rechargeait pas (ou jusqu'au rattrapage, prévu toutes les deux minutes) | l'écran relit tout seul après environ 2 secondes ; revu à l'écran |
| La boîte du départ disait que les « Nachweise » restent : ils sont archivés | « Seine Dokumente, Nachweise und Abwesenheiten werden archiviert … Leistungsnachweise und der Verlauf bleiben » |

**Vu juste, rien à corriger :** la Verwaltung ne confirme pas une Krankmeldung (Einsatzleitung, direction) et l'écran le dit ; la semaine de la personne montre « Krank » ; après le départ son accès est fermé ; avec `stammdaten:austritt_schichten_1223`, les 12 postes restent au plan, la première vue les annonce et l'Einsatzleitung reçoit « 12 Schichten neu besetzen ».

**Le nombre du menu « Personal » qui saute entre 59 et 3 :** l'écran prend la liste du serveur dès qu'elle est lue, la sienne avant. L'explication probable est le banc, dont le serveur ne garde pas ce que l'app publie. Pas prouvé en vrai. Pour Z0/Z1 : à vérifier sur la vraie app, juste après l'ouverture.

**Chez d'autres :** Urlaub, l'en-tête « Mitarbeiter » passe sous la première colonne (CSS-BUERO) ; la feuille Krankmeldung nomme deux fois les destinataires (MA-TELEFON).

**Tests :** 502 verts autour de Stammdaten, 562 autour d'Abwesenheit. Pas joué : la grande série sur ce sha.

## C2-SPERRE, lots 3 et 5, relus à l'écran (23.12. au soir)

**D'abord une correction :** j'avais compté ces lots dans la tête réunie du compte 4. Ils n'y sont pas. Absents de `c4/app-gesamt-1223` @ 59649526113, présents sur `c2/sperre-1223` seulement :

| Lot | sha | Contenu |
|---|---|---|
| 2 | a9366d5c1a8 | propositions, Machbarkeit, prévision |
| 3 | b44508128b0 | interrupteur « Plansperre: aus / ein », serveur et écran (migration 20261223152000) |
| 4 | 8e800b513f1 | Planspiel, départ, remplaçants, app Mitarbeiter |
| 5 | 176d3ebe0fb | cloches d'échéance, phrases (migration 20261223152100) |
| 6 | 9862e67f368 | Notation |

Relu donc dans l'app construite sur `c2/sperre-1223` @ 623b79b8253, personnes inventées, base d'essai :

| Ligne | Vu |
|---|---|
| 7, l'interrupteur | direction et Verwaltung : le bouton ; QM : la phrase seule. Coupé après une question claire. « Heute gesperrt: 1 Person, in 30 Tagen: 2 » |
| 13, la prévision | interrupteur coupé : « abgelaufen seit … — Schicht … » disparaît de Stammdaten, le rappel « 2 Nachweise laufen … ab » reste. Chez la Teamleitung, le manque de la prévision passe de 9 à 3 |
| 15, la tuile Verwaltung | elle est dans le Zahlen-Cockpit de la direction (pas chez la Teamleitung). Interrupteur coupé : « nicht planbar » passe de 1 à 0, le rappel « Doku läuft ab / abgelaufen: 3 » reste. La couleur orange au lieu de rouge n'a pas été regardée, elle est tenue par le test n335 |

Interrupteur coupé, la branche du compte 2 dit encore « kein Voraussetzungs-Dokument abgelaufen », ce qui est faux (deux le sont). Au compte 4 la phrase est déjà juste (« Keine eingeschaltete Sperre greift »). **À la réunion, garder la phrase du compte 4.**

## Tête réunie reprise : `c4/app-a3-personal-1223` @ 817eaa67817 (avec 59649526113)

Voisins : 2 943 verts, 2 rouges. L'un était à moi (un test qui tenait l'ancienne phrase du départ), mis à jour et vert. L'autre, `importe-aufgeloest`, est rouge aussi sur la tête réunie seule : `src/legacy/bueroTor.jsx` importe `bueroTeile.gebaut.js`, que seule une construction crée (commit 26548733537). Grande série : jouée par Z2 sur la tête réunie, la mienne est arrêtée (décision de COORD4).

## Vitesse, au banc (23.12., 1440, médiane de 6, version 817eaa67817)
- **System-Health** : 0,9 s chez l'administrateur (aussi à 390), 0,7 s chez QM, lecture comprise. Rien à corriger.
- **Dokumente** : l'écran est là en 0,1 s. Le mot « Lädt … » reste 3 s dans la corbeille : le serveur du banc refuse cette lecture (`daten->>vorlage`) et l'app réessaie. Limite du banc, pas mesuré en vrai.

## Le nombre du menu « Personal » : réglé par Z0
Même parcours, profil Verwaltung, base d'essai. Sur `c4/sperre-next-1223` : 59 puis 57 après rechargement. Sur `c4/h98-pflichten-1223` @ 5153e2e0069 : 3 tout de suite, encore 3 sur six écrans et une minute plus tard. J'avais supposé une limite du banc : c'était faux, le défaut était dans l'app.
**Pour Z0, pas prouvé en vrai :** quand la liste du serveur part vide, le menu ne montre aucun nombre pendant la première minute. L'app publie à 57 s et relit aussitôt, mais le nombre n'arrive qu'au rechargement suivant (vu jusqu'à 80 s). En production la liste n'est pas vide au départ.

## Une source tombée ne dit plus « 0 » (23.12., soir) : `c4/app-a3-nichtgelesen-1223`

Base `c4/app-gesamt-next-1223` @ 6a34d38bd87, avec les deux commits de Z3 (d152033adde, bf79ced13ce) réunis.

**Comment c'est vu** : base d'essai, personnes inventées, le serveur répond 503 depuis le départ. Douze profils à 1440 : tous les écrans du menu, lus une fois avec le serveur, une fois sans, et les deux textes comparés. Deux coupures : « tout », et « les états seulement » (le plan arrive, pas les réponses, demandes, documents).

| Écran | Avant | Après |
|---|---|---|
| Anträge | OFFEN (0), GENEHMIGT (0) | OFFEN (–) |
| Dokumente, Plansperre | Heute gesperrt: 0 Personen | Gerade nicht gelesen … ; le bouton reste |
| Dokumente, Medizin, Büro-Personal | Noch kein … | Gerade ist nicht alles geladen |
| Bestätigungen | 0/5 · 5 offen pour chacun, « Alle erinnern » prêt à partir | Die Antworten … konnten nicht gelesen werden |
| WhatsApp | « Noch nicht bestätigt » dans le texte envoyé, Unbestätigte erinnern (15) | la phrase et le bouton attendent |
| Tagesübersicht, Zahlen-Cockpit | 0 von 255 Std. bestätigt ; 255 Std. fehlen | Bestätigung nicht gelesen |
| LN-Postfach | 137 LN noch nicht da (liste inventée) | le panneau se tait, les comptes disent « — » |
| Assistent | keine Abwesenheit an diesem Tag | Die Abwesenheiten wurden nicht gelesen |
| Koordination, Entscheidungen, Kompass, QM, Datencenter, Verlauf, Kosten-Zuordnung, Tagesberichte | 0 | – |

**Pas fait, chez d'autres**
- Finanzen, Rentabilität, Wirtschaft (A6) : « kein Erlös », « 0 Tage geplant » quand les factures ou le plan ne sont pas lus.
- Lohn-Monat (P7) : la ligne « Summe 0 · 0:00 · 0,00 € ».
- Zahlen-Cockpit (Z) : « Umfang: 0 Einsätze dieser Woche », « 0 blockiert · 0 bereit », « Meine Aufgaben heute 0 » à côté de « noch nicht vollständig geprüft ».

**Pas vu** : le téléphone du Mitarbeiter (MA-TELEFON) et les autres profils à 390 ; ces écrans partagent le même code.
