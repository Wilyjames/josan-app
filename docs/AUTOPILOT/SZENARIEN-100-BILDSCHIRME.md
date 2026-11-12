# LES ÉCRANS DES 100 SCÉNARIOS — audit du 04.09.2026, 02 h 15 → 02 h 55

La question de le propriétaire : « il faut surtout vérifier si tous les écrans sont disponibles dans l'application pour faire toutes les actions des scénarios ; il y a parfois des choses programmées dans le code mais il n'existe pas d'écran pour faire vivre la fonction. » Six auditeurs Opus, lecture seule du dépôt : cinq ont pris les 100 scénarios de terrain, acte par acte (vue, rôle, composant, bouton, porte du dépôt, fichier et ligne) ; le sixième est parti des fonctions du code pour chercher leur écran.

| verdict | scénarios |
|---|---|
| jouables | 14 |
| jouables avec réserve | 16 |
| non jouables | 34 |

Actes qui rendent un scénario non jouable : 42. Fonctions programmées sans écran relevées : 86.

## Les scénarios non jouables, et l'acte qui manque

- S02 — Das Tor der Bestaetigung : acte manquant = « 09:05, Anja Weber ouvre la Personalakte de Piotr et y voit la confirmation par procuration mentionnée comme fait ». Aucun écran de Personalakte ne porte les Bestätigungen (VerwaltungBereich.jsx n'a que Dokumente/Schulungen/Urlaub/Kosten/PSA/medizinisch) et le profil verwaltung n'a pas la vue `verlauf` (src/lib/roles.js:221).
- S03 — Der Kasten, der sich nach der Bestaetigung bewegt : acte manquant = « 16:43, la maison retire la confirmation des quatre Einsätze du jeudi, et de ceux-là seulement ». Le seul retrait est bestaetigungRepository.zuruecknehmen(tag, name) — par HOMME et par SEMAINE ENTIÈRE — appelé uniquement depuis la vue WhatsApp (src/legacy/App.jsx:5905). Aucun écran ne retire la confirmation d'UN JOUR après un changement d'heure.
- S05 — Praesenz-Kontrolle : deux actes manquants = « 06:02, la maison exige un motif ; Kevin met unentschuldigt · nicht erschienen » et « 09:34, le abwesend unentschuldigt se corrige en Krank (AU), le Verlauf garde les DEUX états ». `anwesenSetzen` (src/modules/durchfuehrung/components/PraesenzKontrolle.jsx:237-241) n'écrit que {st, ts, name} : aucun champ de motif, aucun état à corriger, aucun pont entre state:anwesen et state:antraege.
- S06 — Der Leistungsnachweis, den der Kunde zurueckschickt : acte manquant = « 08:40, il exporte le LN en PDF depuis la Vorlage-Nachweis et le dépose dans le Baustellen-Postfach ». Aucune fonction ne fabrique un LN PDF ; le seul geste est le téléversement d'un fichier existant (src/modules/dateien/components/BaustellenPostfach.jsx:352).
- S07 — Stundenzettel und AZK : acte manquant = « 15:10, Marek reçoit sa cloche Stundenzettel September bereit ». Le bouton PDF (src/modules/lohn/components/NachweisTab.jsx:251-259) n'appelle aucun notificationsRepository et ne dépose rien dans une Personalakte.
- S10 — Der Vorschuss, der im September geschnitten wird : acte manquant = « 09:00, la caisse verse ; Anja Weber note le versement dans la Personalakte ». Ni écran de caisse, ni écran de versement, ni Personalakte qui les porte.
- S11 — Der Tankbeleg, der zur Lohnart 2000 wird : acte manquant = « fuelModus bascule tag → woche par Murat pendant l'analyse ». `fuelModus` est une valeur DÉRIVÉE (src/lib/geld.js:288-326), seulement affichée (GfCockpit.jsx:51) ; aucun réglage, aucun bouton pour le profil kraftstoff.
- S13 — Ein geschlossener Monat, den man aufbrechen will : deux actes manquants = « 09:30, Nadine tente de changer l'heure d'une Schicht du 24.09 : refus, mois clos » et « 09:35, elle tente de supprimer un Einsatz du 24.09 : refus ». PlanEdit (src/legacy/App.jsx:2600) n'appelle jamais abschlussRepository.istGeschlossen (src/modules/abschluss/repository.js:199) — la seule occurrence dans App.jsx est un commentaire (l.496).
- S15 — Export unter Beschuss : acte manquant = « 09:40, Irina se voit retirer le droit lohn.export ; sa session vivante doit perdre le bouton immédiatement et l'écran doit dire lequel ». Il n'existe aucun domaine `lohn.export` dans SCHREIB_BEREICHE (src/lib/roles.js:679-756) et les quatre boutons d'export (src/modules/lohn/components/LohnBereich.jsx:431-434) ne consultent aucun droit.
- S16 — Eine Rechnung, eine Baustelle : acte manquant = « 10:15, Tobias établit RE-2026-0912 et l'enregistre dans rechnreg ». `state:rechnreg` n'est alimenté que par l'import du registre dans FinanzenView (src/legacy/App.jsx:8814) et le profil lnb n'a pas la vue `finanzen` (src/lib/roles.js:238) : aucun écran ne crée une facture.
- S18 — Die Richtigstellung, die nichts loescht : acte manquant = « 10:20, Marek consulte le fil de sa Schicht du 10.09 et voit un marqueur discret korrigiert qu'il peut ouvrir ». Aucun écran Mitarbeiter (MaChatSchichten.jsx, MaPlan) ne lit state:eventlog ni richtigstellungenZu().
- S19 — Das entzogene Recht mitten in der Lohnwoche : quatre actes manquants — (1) « le propriétaire retire à Irina le droit lohn.abzuege » : le domaine n'existe pas dans SCHREIB_BEREICHE (src/lib/roles.js:679-756) et l'écran des droits (src/legacy/App.jsx:10001-10018) règle des RÔLES, pas des personnes ; (2) « sa session vivante perd l'écriture, bouton Abziehen retiré, message qui nomme le droit » : LohnabzuegeTab.jsx ne contient aucun appel à darfSchreiben ; (3) « refus côté serveur aussi » : vorschussAbziehen ne reçoit ni rôle ni matrice ; (4) « Kevin Braun demande un Vorschuss POUR Hasan » : antragStellen n'a qu'un appelant, MaSonstigeAntraege.jsx:119, l'écran du salarié.
- S20 — Die Schicht auf der Monatsgrenze : acte manquant = « 09:20, la correction de Marek arrivée sur un mois clos doit ouvrir une Klärung ou aller en octobre, jamais modifier septembre en silence ». saveIst (src/legacy/App.jsx:10593) écrit state:ist sans consulter abschlussRepository.istGeschlossen et sans aucun aiguillage vers lohnKlaerungRepository.
- S24 — Der abgelaufene Schein sperrt die Lohn-Freigabe : l'acte « Freigeben » sur une ligne de paie n'a AUCUN bouton. Le cadenas s'affiche bien (src/modules/lohn/components/LohnBereich.jsx:468), mais rien ne l'ouvre : les champs freigegebenVon / freigabeTs (src/modules/lohn/repository.js:155,165,176) ne sont écrits que par la graine de démo, et lohnRepository (repository.js:131) n'expose aucune freigeben(). Donc ni le refus répété à 09 h 06, ni le montant 2 584,00 € à 11 h 52, ni la ligne DATEV née de la Freigabe ne peuvent être joués.
- S33 — Der Austritt : trois actes de la cascade n'ont ni porte ni écran. (1) Le vidage des trois cases KW40 : mitarbeiterEntfernen (src/lib/stammdaten.js:88-102) ne touche que stammdaten.mitarbeiter et stammdaten.loehne, et del() (src/legacy/App.jsx:9838) n'appelle rien du plan. (2) L'ouverture de la Rückgabe du fourgon : le protocole existe (src/modules/fuhrpark/components/FuhrparkBereich.jsx:980) mais aucune cascade ne l'ouvre au départ de l'homme. (3) Le marquage « Fahrer fehlt » de FG-A2-01 : aucune porte ne retire le conducteur ni ne pose ce statut (src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx).
- S35 — Sonntagabend, 20:40 : l'acte « P-A2-VW bascule le régime documentaire » est impossible. L'écran existe — section « NACHWEISE — SPERRREGEL FÜR DIE PLANUNG » (src/legacy/App.jsx:9984), radios DOKUMENT_REGELN (:9986) — mais il n'est rendu que si darfRegelnAendern (src/legacy/App.jsx:9731), c'est-à-dire DARF_RECHTE_AENDERN = master, chefin, teamleiter (src/lib/roles.js:759). La verwaltung, à qui le métier appartient, ne le voit pas. Second manque du même scénario : la bascule n'écrit aucune ligne de Verlauf (src/legacy/App.jsx:9989 appelle setStammdaten sans logEreignis).
- S38 — Die Matrix wird geregelt : l'acte « TL rafraîchit et confirme pour Yusuf » ne peut pas réussir. La chefin peut bien ajouter teamleiter au domaine bestaetigung (src/legacy/App.jsx:10015 → rechteSetzen, :9754), mais l'écran de confirmation ignore la surcharge : src/modules/bestaetigung/components/UnbestaetigtBoard.jsx:76 appelle rechteDienst.darf("bestaetigung", drole || "") SANS le troisième argument (overrides), et l'hôte ne lui passe pas schreibRechte (src/legacy/App.jsx:2137). darfSchreiben (src/lib/roles.js:776) retombe donc toujours sur la liste standard master/chefin/einsatzleiter (src/lib/roles.js:685).
- S39 — Das Medizinische ist löschbar : deux actes manquent. (1) « P-A2-LOHN voit la ligne ein medizinisches Dokument vorhanden, sans le contenu » — DISPO_ALLOW.lohn (src/lib/roles.js, entrée lohn) ne contient ni dokumente ni medizinisch : la Lohnbuchhaltung n'a aucun écran de Personalakte, donc pas même l'existence ; la mention est rendue ailleurs (src/modules/verwaltung/components/VerwaltungBereich.jsx:488), hors de sa portée. (2) « P-A2-CHEFIN lance un Backup puis une restauration » — backupSpeichern / backupLaden n'existent que dans DiagnoseView (src/modules/diagnose/components/DiagnoseView.jsx:376 et :390), et la vue diagnose est exclusive au master (src/lib/roles.js:139 ; garde double src/legacy/App.jsx:2200).
- S40 — Der Monat schließt über den Männern : deux actes manquent. (1) « P-A2-LOHN donne les Freigaben, une par une » — même manque qu'en S24 : aucun bouton de Lohn-Freigabe par salarié. (2) « P-A2-LNB verrouille les LN des quatre chantiers » — LnManagementView ne connaît que les statuts angefordert / eingereicht / bestätigt / abgelehnt (src/modules/ln/components/LnManagementView.jsx:291, :337, :360, :472) ; il n'existe ni verrou, ni bouton de verrouillage, ni statut gesperrt.
- S43 — Verlust, Schaden und der Abzug am 2. des Monats : l'acte « Ritter propose lohnabzugVorschlagen 148,50 € motif Verlust QR-Einheit » n'a aucun écran (le seul bouton, LeitstandBelege.jsx:381, calcule le montant depuis la dette carburant et fixe le motif « Tankbeleg-Differenz », et le profil `material` n'a pas la vue `fuel` — roles.js:216) ; et l'acte « seconde retenue refusée, mois clos, avec redirection vers 10/2026 » n'existe nulle part (kraftstoff/repository.js n'appelle jamais abschlussRepository.istGeschlossen).
- S44 — Der abgelaufene TÜV sagt nein bis an die Tanksäule : l'acte « Braun scanne le QR du véhicule, refus TÜV abgelaufen seit 31.08.2026 » manque — FahrzeugProtokollSheet.jsx:84-118 ne contrôle que le Führerschein, fahrzeugNutzungssperre (fuhrpark/logic.js:53) n'y est jamais appelée.
- S52 — Rückzahlung, Lohnart 2000 und der geschlossene Monat : l'acte « l'Antrag du Mitarbeiter met UNE retenue en Klärung et pas l'autre » n'a aucun écran (aucun lien Antrag → retenue nommée dans LohnabzuegeTab.jsx / KlaerungTab.jsx) ; et l'acte « troisième retenue refusée mois clos avec redirection en 10/2026 » manque (aucun appel à istGeschlossen depuis kraftstoff).
- S59 — Das Defizit und das entzogene Recht : l'acte « Winter clique vorschlagen, le bouton a disparu et l'appel réseau refuse aussi » manque — StatistikBereich.jsx n'appelle jamais darfSchreiben (les boutons l.346-364 restent armés) et statistik/repository.js n'a aucune garde de rôle ; l'acte « réimputation d'un coût Lohn refusée mois clos avec redirection » manque également.
- S60 — Die ganze Woche KW38 : l'acte « le mois se ferme le 01.10 et refuse ensuite, refus nommé le 02.10 » manque — la fermeture existe (MonatsAbschluss.jsx:156) mais aucune écriture aval (kraftstoff, statistik) n'interroge abschlussRepository.istGeschlossen, donc rien n'est refusé ni nommé.
- S61 — Der Schichtfaden, der niemanden vergisst : l'acte « Nina (einsatzleiter) écrit dans le fil de Schicht depuis la Dispo » et « Silke (material) poste dans le même fil » n'ont AUCUN écran — MaChatSchichten n'est monté que dans la coquille mitarbeiter (src/legacy/App.jsx:11192) ; la vue Dispo « msgs » est MsgsView (App.jsx:6314), le fil MA↔Dispo, pas le fil de Schicht. En plus : le `topic` d'un message de chat n'existe pas dans le modèle (src/modules/chat/logic.js:179 baueChatNachricht).
- S62 — Der Aushang, den drei nicht gelesen haben : trois actes manquent. (a) « Elle coche Lesebestätigung Pflicht » — aucun champ, baueAnschlag ne porte pas de drapeau (src/modules/anschlaege/logic.js:214-229) ; (b) « Meike lit la colonne Wer hat nicht gelesen » — SchwarzesBrett.jsx:179 n'affiche qu'un compte, jamais la liste nominative ; (c) « Elle clique Erinnern » — aucun bouton et aucune porte, le repository n'a que list/lesungen/erstellen/alsGelesen/loeschen (src/modules/anschlaege/repository.js:33,34,37,119,78). Le bandeau « Unterweisung nicht bestätigt » du Wochenplan n'existe pas non plus.
- S63 — Die Glocke des negativen Befunds : l'acte « 07 h 10 — Ionuț doit pouvoir accuser réception ET ÉCRIRE UN MOTIF » manque à moitié. L'accusé existe (src/modules/notifications/logic.js:359, action `ack`), mais aucun écran ne recueille de motif : NotificationBell.jsx:82 appelle `ablehnen(n.id)` sans le 3e argument `grund` que la porte accepte (src/modules/notifications/repository.js:198).
- S65 — Die Note, die einer Entscheidung folgt : l'acte « Mardi 22.09, 06 h 05 — Tomasz répond depuis son téléphone » n'a aucun écran. StellungnahmeBanner.jsx est monté dans le Kasten du Wochenplan Dispo (src/legacy/App.jsx:4023) et n'est qu'un bandeau de lecture, sans champ de réponse ; les six onglets du mitarbeiter (App.jsx:10295) n'en portent aucun. La porte notationRepository.stellungnahmeStatus (src/modules/notation/repository.js:366) n'est appelée que depuis l'écran Dispo.
- S68 — Das Datencenter prüft ein Dokument : l'acte central « 08 h 20 — elle ouvre DokumentPrüfung : statut neu → in_bearbeitung, note ‘Verlängerung angefordert’, elle envoie la demande » n'a aucun écran. DokumentPruefung.jsx:128-210 ne montre que quatre listes en lecture avec un seul bouton « ansehen » ; datencenterRepository.statusSetzen (src/modules/datencenter/repository.js:176) n'est appelée par AUCUN composant du dépôt. La note et l'envoi de la demande n'existent pas non plus.
- S72 — Ein Aushang, der sich ändert : l'acte « 14 h 30 — Silke MODIFIE le texte » n'existe ni en bouton ni en porte. SchwarzesBrett.jsx ne porte que 📎 (:162) et ✕ Löschen (:158) ; anschlaegeRepository n'a pas d'`aendern` (src/modules/anschlaege/repository.js:33,34,37,119,78). Par conséquent la remise à zéro des accusés, la mention « geändert am … » et la cloche de modification n'existent pas non plus.
- S74 — Ein Ziel, das erreicht bleibt : l'acte « Mardi 29.09, 09 h 30 — rien n'est venu de Lukas, l'ESCALADE part : cloche kritisch chez Jörg et chez Sabine, avec le nom de l'objet » n'a aucun émetteur ni écran. Recherche `aufgabe_eskaliert`/`EskalationNotif` dans src/ : 0 occurrence hors tests ; koordination/logic.js:567-591 (`eskalationen`) ne rend que des comptes affichés au radar (« N Aufgabe(n) überfällig »), sans nommer l'objet et sans cloche.
- S77 — Wenn eine Baustelle verschwindet : deux actes manquent. (a) « Le LN accepté est DÉ-COCHÉ : il n'a plus de chantier » — aucun bouton et aucune porte : src/modules/ln/repository.js n'expose que list (:58), einreichen (:66), entfernen (:156) ; pas d'`entkoppeln`. (b) « Les pièces déjà classées passent archiviert et gardent leur origine » — aucun écran ne pose de statut Datencenter (datencenterRepository.statusSetzen, src/modules/datencenter/repository.js:176, sans appelant).
- S82 — Die tote Sitzung mitten in der Lohnrunde : acte manquant = « Petra relit ce qui est en attente marquée sitzung, compte = P-DP-LO » (aucun écran de file : DiagnoseView.jsx n'affiche pas la Warteschlange, OfflineLeiste.jsx:36-37 ne rend qu'un compteur) ; + « correction sur le 08/2026 clos refusée avec motif » (abschlussRepository.istGeschlossen, abschluss/repository.js:199, n'est appelée par aucun écran ni repository de Lohn) ; + « la mort de session figure au Verlauf » (src/lib/sitzung-tot.js n'appelle jamais logEreignis)
- S83 — Ein Recht, das mitten in der Sitzung fällt : acte manquant = « Tobias (teamleiter) ouvre les droits réglables » — la section SCHREIBRECHTE (App.jsx:10005-10018) vit dans la vue `stamm`, absente de DISPO_ALLOW.teamleiter (roles.js:149) ; + « une cloche Recht geändert chez master et chefin » (aucun melde sur un changement de schreibrechte) ; + « le refus de 08:13 est tracé au Verlauf » (aucun refus d'écriture n'écrit au journal)
- S86 — Die Warteschlange gehört dem Konto, nicht dem Telefon : acte manquant = « Osman se déconnecte avec la file pleine, avec avertissement 3 en attente » (App.jsx:2069 « Abmelden » ne lit pas la file) ; + « Ibrahim voit que 3 entrées sont garées au compte d'Osman » (ausstehendeFremdeKonten, storage.js:533, n'est importée par aucun .jsx)
- S88 — Der Service Worker wechselt den Boden unter der Hand : acte manquant = « le SW installe la version mais ne prend pas la main tant qu'une saisie est en cours » puis « le bandeau Nouvelle version disponible apparaît » et « il accepte la mise à jour » — public/sw.js:98 appelle self.skipWaiting() à l'install et l.107 clients.claim(), main.jsx:63 enregistre sans écouter registration.waiting ; aucun bandeau ni bouton d'acceptation. + « la version affichée change dans Diagnose » : DiagnoseView.jsx n'affiche aucune version applicative
- S89 — Die Warteschlange spielt zurück, und der Tunnel bricht mittendrin : acte manquant = « au milieu du rejeu le tunnel se coupe : ce qui reste reste en file, marqué netz, l'écran le dit » (aucun écran ne rend le champ grund de ausstehendeSchreibungen(), storage.js:598-615) ; + « la coupure est tracée au Verlauf » (src/lib/storage.js n'importe pas logEreignis)
- S96 — Werksausgang: was sich einstellt bleibt, was sich einträgt geht : acte manquant = « il lance le Werksreset avec motif » — la boîte DiagnoseView.jsx:546-552 ne porte qu'un mot de confirmation (« WERKSRESET »), aucun champ `eingabe` de motif (comparer DiagnoseView.jsx:414 pour le reset des tableaux), et werksReset(akteur, rolle) (demo/global.js:411) n'accepte aucun paramètre grund ; + « 1 cloche de Werksreset chez la chefin » (werksReset n'appelle pas notificationsRepository.melde)
- S97 — Zwei Hände auf derselben Zelle : acte manquant = « la saisie refusée est gardée en attente au compte de Tobias, marquée verweigert » puis « elle est abandonnée explicitement » — aucun écran ne montre la file (ni la clé, ni le motif, ni le compte) et aucun bouton/porte n'abandonne une entrée retenue (OfflineLeiste.jsx:70-74 ne sait que tout confirmer) ; + « Tobias tente de modifier une case du 31.08 (mois clos) : refusé avec motif » (PlanEdit, App.jsx:2600, ne consulte pas abschlussRepository.istGeschlossen) ; + « le conflit est au Verlauf avec avant/après » (aucune collision journalisée)
- S98 — Dasselbe Bett, derselbe Antrag : acte manquant = « Anja attribue le même lit B3 à Ibrahim — le second geste doit être REFUSÉ avec le motif B3 belegt 14.–18.09 » : le modèle Unterkunft ne connaît que `plaetze` (UnterkunftHaeuser.jsx:295), aucun lit nommé, et unterkunftRepository.belegen (unterkunft/repository.js:178-230) ne refuse pas le sur-effectif — il l'affiche seulement (ueberbelegt/ueberplant, UnterkunftZuordnungen.jsx:139) ; + « deux Antraege Schichttausch miroirs : la maison les relie ou refuse le second » (aucun rapprochement dans antraege/repository.js ni dans SonstigeAntraegeBereich.jsx)
- S99 — Der geschlossene Monat, überall zugleich : actes manquants = les portes ①②③④ et ⑥ des dix essayées. Le verrou du mois (abschlussRepository.istGeschlossen, abschluss/repository.js:199) n'est consulté que par durchfuehrung/repository.js:105,321 : ni le Lohn-Abzug (LohnabzuegeTab.jsx), ni la re-Zuordnung d'un LN (LnManagementView.jsx:363), ni la Freigabe Kraftstoff (LeitstandAnfragen.jsx:195), ni la case du plan (App.jsx:2600 PlanEdit) ne refusent quoi que ce soit. Et le refus au rejeu hors ligne d'Osman n'est dit par aucun écran, dans aucune langue
- S100 — Die ganze Nacht: Panne, Demo, Foto, Werksausgang : actes manquants = « trois files, trois comptes » lues à l'écran (aucun écran de file, ausstehendeFremdeKonten sans consommateur) ; « le compteur réseau montre zéro écriture réelle pendant la démo » (aucun écran de compteur ; lib/sentinelle.js est armé en main.jsx:73 et jamais rendu) ; « Werksreset, motif Ende Baustelle V10 » (aucun champ motif — DiagnoseView.jsx:546-552, demo/global.js:411)

## Les fonctions sans écran

- dateien | dateienRepository.wiederherstellen | src/modules/dateien/repository.js:93 | remet un fichier soft-deleted/archive au statut « neu » (delegue a statusSetzen) | AUCUN appelant dans tout src (grep `.wiederherstellen(` = 0 hors definition) ; le bouton « ↩ Wiederherstellen » de DatencenterView.jsx:217 appelle son propre `wiederherstellen` local (l.67) qui passe par dz.dokumentSetzen(id,{geloescht:false}) — une AUTRE porte, un AUTRE magasin | MANQUE | ecran a creer : bouton « ↩ Wiederherstellen » sur un fichier archive dans Baustellen-Postfach (vue `postfach`, tous profils Dispo) ou dans Datencenter (vue `datencenter`), garde par darfSchreiben("dateien")
- dateien | dateienRepository.statusEntfernen | src/modules/dateien/repository.js:125 | efface l overlay de suivi (statut/bearbeiter/ts de state:dateien_status) des fichiers qui s en vont, idempotent, avec trace n°158 (datei_status_entfernt) | AUCUN appelant (grep `.statusEntfernen(` = 0) ; son propre commentaire l avoue l.121-123 : « Cette porte reste utile aux AUTRES chemins par lesquels un fichier s en va — le Postfach, une suppression a la piece — qui n avaient, eux non plus, rien a appeler ». Consequence : BaustellenPostfach.jsx:594 (fotoLoeschen) laisse « bearbeitet · <nom> » sur une photo qui n existe plus | MANQUE | ecran a creer : pas un ecran neuf — l appel manque dans dateienRepository.fotoLoeschen (repository.js:229) et derriere le bouton 🗑 de BaustellenPostfach.jsx:594 (vue `postfach`)
- fuhrpark | fuhrparkRepository.mitarbeiterEntfernt | src/modules/fuhrpark/repository.js:565 (facade :955) | quand un Mitarbeiter est retire : clot ses periodes de zuordnung ouvertes (bis = maintenant, beendetGrund « Mitarbeiter entfernt »), libere les vehicules qui lui sont attribues (mitarbeiterId = null) et pose deux traces (fahrzeug_freigegeben, fahrzeug_zuordnungen_beendet) | AUCUN appelant : le seul point de retrait, App.jsx:9866, n appelle que verwaltungRepository.mitarbeiterEntfernt, dont la cascade (verwaltung/repository.js:425-487) va aux maDokumente, state:qualis, urlaubFreigaben, antraege et sonstigeAntraegeRepository.mitarbeiterEntfernt (l.479) — JAMAIS au Fuhrpark. Un homme parti garde sa voiture | MANQUE | ecran a creer : aucun — ajouter l appel best-effort dans la cascade verwaltungRepository.mitarbeiterEntfernt (repository.js vers l.479), a cote de celui des Antraege ; visible ensuite dans Fahrzeugliste (vue `fzliste`) et Auto ↔ Mitarbeiter (vue `fzzuord`)
- antraege | sonstigeAntraegeRepository.schichtStorniert | src/modules/antraege/repository.js:717 (facade :900) | fait « entfallen » tous les Tausch/Vorschuss ENCORE OUVERTS attaches a une Schicht annulee, avec motif et cloches | AUCUN appelant (grep `.schichtStorniert(` = definition + facade uniquement). Le code le dit lui-meme l.729-736 : « LA CASCADE QUE PERSONNE N APPELAIT … le grep sur tout src/modules ne lui trouvait AUCUN appelant hors de sa propre definition ». Le contournement retenu est `schichtenAbgleichen` (:757), convergence PARESSEUSE declenchee par uebersicht (:878) — la demande ne se ferme qu au prochain affichage de la liste | MANQUE (fonction couverte de biais par la cascade paresseuse) | ecran a creer : appel direct depuis le Wochenplan (vue `plan`, roles master/chefin/einsatzleiter) a l instant ou une case passe « Storniert », plutot que d attendre la relecture
- einsatzsteuerung | distanzRepository.setzen | src/modules/einsatzsteuerung/repository.js:175 | ecrit UNE case de la matrice des distances ({art, von, nach} → {km, lage, quelle, am}), avec trace distanz_gesetzt | AUCUN appelant : seul `setzenViele` (:194) est appele, par GeoLauf.jsx:191 (runner geo) et saat.js:296. Personne ne peut corriger un km a la main ; la matrice n a qu une source automatique | MANQUE | ecran a creer : champ km editable par ligne dans GeoLauf (module einsatzsteuerung) ou dans les adresses des Stammdaten (vue `stamm`), roles master/chefin/einsatzleiter
- chat | chatRepository.schichtKonvId | src/modules/chat/repository.js:126, :299, :337 | resout l identifiant de conversation d une Schicht cote backend (kv rend schicht.id, tables fait un vrai lookup UUID) | AUCUN appelant : les ecrans passent par la fonction pure `schichtKonvId` de src/modules/chat/logic.js:27 (utilisee logic.js:78, exportee chat/index.js:10). La porte backend est morte — en mode `tables` la resolution UUID n est jamais exercee | MANQUE (porte morte) | ecran a creer : aucun — brancher MaChatSchichten.jsx / useKonversation sur la porte du repository, ou retirer la porte
- lib/sentinelle | liesKonstate | src/lib/sentinelle.js:67 (ecrivain : konstatiere :49) | relit les constats deposes dans state:sentinelle : `schreiben_beim_laden` (:105), `alle_gesperrt` (:122), `lohn_cent` (:189) — c est-a-dire une ecriture pendant le chargement, une porte de planification entierement verrouillee et une divergence au centime sur la paie | AUCUN ecran ne lit : les trois ecrivains sont branches (main.jsx:71 beobachteSchreiben/bewaffneLadewache, planungsAssistent.js:481 meldePlanbarkeit, LohnBereich.jsx:18 meldeLohnDivergenz) mais DiagnoseView.jsx n importe jamais sentinelle.js. La maison constate et personne ne lit | MANQUE | ecran a creer : section « Sentinelle — Konstate » dans System-Health (DiagnoseView.jsx, vue `diagnose`, EXCLUSIF master), avec la date, l art et les details de chaque constat
- lib/fileindex | fileindexAbgleich / fileindexZeilenPruefen / verwaisteDateien | src/lib/fileindex.js:49, :77, :96 | rapprochent state:fileindex et les binaires file:* et NOMMENT les deux ecarts de l invariant R21 (« aucune ligne sans fichier, aucun fichier sans ligne ») ; verwaisteDateien rend {alle, beansprucht, verwaist, text} | AUCUN appelant (grep = definitions seules ; seul FILEINDEX_KEY et fileindexIds sont importes, par baustelleCascade.js:7 et files.js:2). L ecran Speicher (App.jsx:7048-7057, vue `speicher`) relit l index a la main, SAUTE en silence les lignes dont le binaire a disparu (`if(!f||!f.data)continue`) et se contente d un compteur « sonstige » — il ne nomme ni orphelin ni ligne morte, et n offre aucune purge. Or une ligne morte fait echouer une restauration (backup.js:211) | MANQUE | ecran a creer : bloc « Datei-Integritaet » dans System-Health (vue `diagnose`, master) sur le modele du bloc « verwaiste Baustellendaten » deja present (DiagnoseView.jsx:490-505), ou un panneau dans Speicher (roles master/chefin/lnb)
- lib/roles | themenVon | src/lib/roles.js:644 | porte GARDEE des sujets de Mitteilungen d un profil — rend [] pour tout ce qui n est pas un vrai profil, exactement comme ansichtenVon (:256) | AUCUN appelant hors test (agenten-axe-r06-a1-a4-a10-a14-a15-die-matrix.test.js:153) ; l ecran Mitteilungen lit la table BRUTE : App.jsx:1837 `const topics=ROLE_TOPICS[drole]||Object.keys(TOPICS)`. Difference mesurable : pour un drole inconnu, themenVon rend AUCUN sujet, la lecture brute rend TOUS les sujets | MANQUE (porte gardee sans ecran) | ecran a creer : aucun — remplacer App.jsx:1837 par themenVon(drole) ; le comportement change pour la vue `msgs`
- verwaltung | verwaltungRepository.dokumentTypPflichtUmschalten | src/modules/verwaltung/repository.js:315 (facade :1334) | bascule un Dokumenttyp entre « Pflicht » et facultatif — c est ce drapeau qui pilote le blocage planbar J-30/J-7 ; la cible est recalculee dans le repository (serialise par cle) pour survivre a deux clics coup sur coup (n°402 / K-0151) | BOUTON EXISTANT MAIS CASSE : VerwaltungBereich.jsx:317 (`onClick={() => pflichtUmschalten(t)}`, libelle « ⚠ Pflicht » / « · ») appelle pflichtUmschalten (:259) qui appelle `vw.dokumentTypPflichtUmschalten(t.id, verlaufAkteur())` — or useVerwaltung() (src/modules/verwaltung/hooks.js:44-84) N EXPOSE PAS cette action (les 23 autres y sont). Le TypeError est avale par le `catch (e) { toast(tt(e.message)) }` de la ligne 261 : le clic ne fait qu un toast d erreur | PARTIEL | ecran a creer : aucun — ajouter `dokumentTypPflichtUmschalten: aktion((id, akteur) => verwaltungRepository.dokumentTypPflichtUmschalten(id, akteur))` dans src/modules/verwaltung/hooks.js (vue `dokumente`, role verwaltung + master/chefin)
- lib/befehle.metier | schichtAendern | src/lib/befehle.metier.js:48 | commande « Einsatztabelle aendern » : verifie le droit `plan` (rechte.fehler avec overrides) ET porte l effet §3.4 — « Geaenderte Schichten muessen neu bestaetigt werden (Datum, Uhrzeit, Ort, Funktion) » — puis invalide ["bestaetigung",tag] et ["unbestaetigt",tag] | AUCUN appelant (grep sur src hors commentaires = definition seule) ; le Wochenplan ecrit par writeWeek sans passer par la commande. L effet « une Schicht qui bouge se re-confirme » n est donc porte par aucun chemin d ecran | MANQUE | ecran a creer : aucun — brancher l edition du plan (App.jsx, vue `plan`, roles master/chefin/einsatzleiter) sur la commande au lieu de writeWeek nu
- lib/befehle.metier | tankAnfrageEinreichen | src/lib/befehle.metier.js:118 | commande « Kraftstoff-Anfrage einreichen » : controle (maId ou maName obligatoire), effet declare (« Die Anfrage wartet auf den Kraftstoff-Manager ») et invalidation ["kraftstoff"] | AUCUN appelant : KraftstoffAnfrage.jsx passe par kraftstoff/hooks.js:57 → kraftstoffRepository.einreichen en direct. La fonction metier VIT (elle a son ecran), la commande qui la garde est morte | PARTIEL | ecran a creer : aucun — faire passer l ecran par la commande (vue `fuel`)
- lib/befehle.metier | materialAusgeben | src/lib/befehle.metier.js:141 | commande « Material ausgeben » : droit `material`, controles (artikelId, menge > 0), impacts declares (bestand + « Der Mitarbeiter muss den Empfang bestaetigen ») | AUCUN appelant : MaterialLage/MaterialAktionSheet passent par materialRepository.bewegungBuchen en direct. La fonction VIT, la commande est morte | PARTIEL | ecran a creer : aucun — faire passer l ecran par la commande (vues `material` / `matverfolgung`)
- chat | useMaSchichten | src/modules/chat/hooks.js:18 (reexporte src/modules/chat/index.js:7) | rend les Schichten du Mitarbeiter comme unites de chat (maSchichten(data, name, todayMitternacht())) | AUCUN composant ne l utilise (grep = definition + reexport + rien) ; MaChatSchichten.jsx passe par useMaBaustellen (:14) | MANQUE (hook mort) | ecran a creer : aucun — hook a retirer ou a brancher dans MaChatSchichten (vue MA)
- abschluss.abschlussRepository.istGeschlossen (src/modules/abschluss/repository.js:199) — répond « ce mois est-il verrouillé ? », la question posée « partout où l'on s'apprête à modifier quelque chose de daté ». Aucun écran du Wochenplan ne l'appelle : PlanEdit (src/legacy/App.jsx:2600) modifie et supprime librement une Schicht d'un mois clos — aucun bouton, aucun refus pour le rôle einsatzleiter (ni pour master/chefin). La seule occurrence dans App.jsx est un commentaire (l.496).
- roles.SCHREIB_BEREICHE (src/lib/roles.js:679-756) — quinze domaines d'écriture réglables, rendus par l'écran Stammdaten (src/legacy/App.jsx:10001-10018). Deux domaines nommés par les scénarios n'existent pas : `lohn.abzuege` et `lohn.export`. Conséquence : LohnabzuegeTab.jsx (boutons l.251 et l.268) et les quatre boutons d'export de LohnBereich.jsx:431-434 ne consultent aucun droit — aucun écran ne permet au rôle master de les retirer ni de les rendre.
- antraege.sonstigeAntraegeRepository.antragStellen (appelé une seule fois, src/modules/antraege/components/MaSonstigeAntraege.jsx:119) — dépose un Antrag (Tausch / Vorschuss). Un seul appelant, l'écran du salarié : aucun écran pour les rôles teamleiter, einsatzleiter, lohn ou verwaltung, qui ne peuvent donc jamais déposer une demande au nom d'un homme (S19, 09:00).
- bestaetigung.bestaetigungRepository.zuruecknehmen (appelé une seule fois, src/legacy/App.jsx:5905) — retire la confirmation d'un homme pour TOUTE une semaine. Son unique appelant est la case à cocher de la vue WhatsApp (`wa`). Aucun écran ne retire la confirmation d'UN SEUL JOUR après un changement d'heure — aucun bouton pour le rôle einsatzleiter (S03, 16:43).
- geld.fuelModus (src/lib/geld.js:288-326) — dit par quelle règle (`tag` ou `woche`) l'euro carburant d'une semaine a été calculé, et pourquoi. Valeur purement DÉRIVÉE : elle n'est qu'affichée (src/modules/koordination/components/GfCockpit.jsx:51 `kraftstoffModusInfo`, jumeau dans StatistikBereich.jsx). Aucun réglage, aucun bouton de bascule pour le rôle kraftstoff (S11, bord 2).
- lohn `state:lohnabschluss` (écrivain unique : setLohnAb, src/legacy/App.jsx:988) — le verrou de la paie du mois cité par les scénarios. Son seul écran (LohnMonatView, src/legacy/App.jsx:8272) pose une case « abgerechnet » PAR MITARBEITER et ne verrouille aucune écriture ailleurs : il n'existe aucun écran de Lohnabschluss de mois pour le rôle lohn (S13, 09:02).
- verlauf.richtigstellungenZu / richtigstellungsArchiv (src/modules/verlauf) — portent les corrections append-only du journal. Elles n'ont qu'un lecteur, VerlaufView.jsx:363, réservé à master / chefin / teamleiter (src/lib/roles.js:144/145/152). Aucun écran Mitarbeiter (MaChatSchichten.jsx, MaPlan) ne les lit : le marqueur `korrigiert` promis au salarié n'a aucun bouton (S18, 10:20).
- abschluss.abschlussVermerk / VERMERK_SPALTEN (src/modules/abschluss/logic.js:346 et :380) — apposent la mention `vorläufig` sur l'export d'un mois non clos. Un seul appelant : LohnMonatView (src/legacy/App.jsx:8278, colonnes l.8289 et l.8307). Le bouton DATEV de l'autre porte de la paie (src/modules/lohn/components/LohnBereich.jsx:434, celle du profil lohn par défaut) n'en porte aucune trace — deux exports du même mois, un seul dit qu'il est provisoire (S12, 14:08).
- durchfuehrung `state:anwesen` — le fait de présence est écrit sans motif : anwesenSetzen (src/modules/durchfuehrung/components/PraesenzKontrolle.jsx:237-241) n'écrit que {st, ts, name}. Le champ de motif obligatoire existe ailleurs dans le même module (DurchfuehrungBoard.jsx:502-508, « Grund (Pflicht) »), jamais sur l'absence — aucun écran pour le rôle teamleiter (S05, 06:02).
- lohn `sd.loehne[id].std` (src/legacy/App.jsx:6686, section STUNDENLÖHNE) — le taux horaire s'écrit sans date d'effet, et sd.lohnKonfig (KonditionenTab, src/modules/lohn/components/LohnBereich.jsx:921/1054) fixe les pourcentages NZ/SZ/FZ sans date d'effet non plus. Les deux règles se veulent datées dans les scénarios (S08 « 01.09.2026 », S13 « à partir du 01.10.2026 ») : aucun champ, aucun écran, pour les rôles verwaltung et chefin.
- lohn.Freigabe par salarié (src/modules/lohn/repository.js:155,165,176) — les champs freigegebenVon / freigabeTs portent l'acte « cette ligne de paie est libérée », et le module Lohn affiche son cadenas (src/modules/lohn/components/LohnBereich.jsx:468) — aucun écran, aucun bouton pour le rôle lohn ni pour chefin/master : la Freigabe n'est écrite que par la graine de démo.
- antraege.schichtStorniert (src/modules/antraege/repository.js:717) — fait tomber en `entfallen`, avec motif ENTFALLEN_SCHICHT_STORNIERT (:76), toute demande liée à une Schicht annulée — aucun appelant hors du module : l'écran de storno du plan (src/legacy/App.jsx:3662-3695) ne l'appelle pas ; la chute n'arrive qu'au prochain chargement de l'écran Anträge, par schichtenAbgleichen (:757) via uebersicht (:878).
- roles.dokumentRegel — bascule nur_abgelaufen ↔ auch_fehlend, écran présent (src/legacy/App.jsx:9984-9998) mais gardé par darfRegelnAendern (src/legacy/App.jsx:9731 = DARF_RECHTE_AENDERN, src/lib/roles.js:759) — aucun écran pour le rôle verwaltung, qui est pourtant celui qui tient le régime documentaire ; et aucune trace de Verlauf n'est écrite quand il bascule.
- roles.SCHREIB_BEREICHE — l'éditeur des droits d'écriture (src/legacy/App.jsx:10002-10024) vit dans Stammdaten, vue `stamm` — aucun écran pour le rôle teamleiter, qui figure pourtant dans DARF_RECHTE_AENDERN (src/lib/roles.js:759) mais n'a pas `stamm` dans DISPO_ALLOW.
- dienste.rechteDienst.darf — la surcharge stammdaten.schreibrechte est ignorée par quatre écrans qui appellent darf() sans son troisième argument : src/modules/bestaetigung/components/UnbestaetigtBoard.jsx:76, src/modules/durchfuehrung/components/DurchfuehrungBoard.jsx:80, src/modules/durchfuehrung/components/PraesenzKontrolle.jsx:33, src/modules/projekte/components/ProjekteBereich.jsx:88 et :91 ; l'hôte ne leur passe pas non plus schreibRechte (src/legacy/App.jsx:2137, :2140) — un droit ouvert ou retiré à l'écran Schreibrechte n'a aucun effet sur ces écrans, pour aucun rôle.
- backup.backupHerunterladen / backupWiederherstellen (src/lib/backup.js, employées par src/modules/diagnose/components/DiagnoseView.jsx:376 et :390) — sauvegarde et restauration complètes du magasin — aucun écran pour le rôle chefin : la vue `diagnose` est exclusive au master (src/lib/roles.js:139 ; garde double src/legacy/App.jsx:2200).
- verwaltung.istMedizinisch / la mention « 1 medizinisches Dokument » (src/modules/verwaltung/components/VerwaltungBereich.jsx:488) — dit qu'un document médical existe sans en montrer le contenu — aucun écran pour les rôles lohn et statistiker : ni `dokumente` ni `medizinisch` ne figurent dans leurs DISPO_ALLOW, ils ne voient donc même pas l'existence.
- stammdaten.mitarbeiterEntfernen — cascade du départ (src/lib/stammdaten.js:88-102) : elle ne retire que la ligne et son taux ; le plan (state:weeks), le Fuhrpark (Rückgabe à ouvrir), la Fahrgemeinschaft (conducteur manquant), l'Unterkunft (fin de zuordnung) et le Material (Fehlschlag à traiter) n'ont aucune porte de cascade et aucun bouton qui la joue — pour aucun rôle, master compris.
- ln — le verrouillage d'un Leistungsnachweis n'existe ni comme fonction ni comme statut : LnManagementView ne connaît que angefordert / eingereicht / bestätigt / abgelehnt (src/modules/ln/components/LnManagementView.jsx:291, :472) — aucun bouton « sperren » pour le rôle lnb.
- abwesenheit — le refus d'un chevauchement à la saisie bureau : telErfassen (src/legacy/App.jsx:6106) ne contrôle que « Mitarbeiter und Datum wählen » (:6107) et n'appelle ni belegteTageAusFakten ni wirksameUrlaubstage (importées src/legacy/App.jsx:22) — aucun bouton, aucun message ne refuse une période déjà couverte ; seul le compteur reste juste, après coup (:6041).
- stammdaten — la langue d'un Mitarbeiter : le champ `sprache` n'existe que dans les écrans du salarié (src/legacy/App.jsx:11454, :10201) — aucun champ dans Stammdaten (table MITARBEITER, src/legacy/App.jsx:10021-10033) : aucun écran pour master, chefin ou verwaltung.
- lohn — la marque « ausgeschieden <date> » sur une ligne de paie orpheline : aucune occurrence dans le module Lohn (src/modules/lohn/components/LohnBereich.jsx, MonatTab :167) — la ligne survit, mais rien ne dit qu'elle appartient à quelqu'un de parti, et rien ne ferme ses champs par un refus motivé.
- notifications — les cloches uebertrag_verfaellt_bald (S27) et nicht_planbar au changement de régime (S35) n'ont aucun déclencheur monté dans un écran : le seul déclencheur d'échéance branché est vw.dokumentAblaufMelden (src/modules/verwaltung/components/VerwaltungBereich.jsx:1456), qui ne couvre que l'expiration des documents.
- roles.istAdmin (src/lib/roles.js:474 = master ou chefin) — l'attribution d'un profil à un accès (src/legacy/App.jsx:9540-9560) et la bascule Demo-Modus (src/legacy/App.jsx:9925) sont gardées par lui — aucun écran pour le rôle verwaltung, qui joue pourtant l'inscription de l'inconnu dans S32.
- kraftstoff.lohnabzugVorschlagen (src/modules/kraftstoff/repository.js:896) — propose une retenue sur salaire avec maId/monat/grund/betrag ; le seul écran (src/modules/kraftstoff/components/LeitstandBelege.jsx:377-381, bouton « 💶 Vom Lohn abziehen ») n'expose ni montant ni motif ni mois (le montant vient de schuldVon, le motif est figé « Tankbeleg-Differenz ») — aucun écran, aucun bouton pour le rôle material (roles.js:216 : `material` n'a pas la vue `fuel`), donc aucune retenue d'origine matérielle (perte, casse) n'est proposable.
- abschluss.istGeschlossen (src/modules/abschluss/repository.js:199) — dit si un mois de paie est clos ; aucun consommateur hors du module (0 occurrence dans kraftstoff/repository.js et statistik/repository.js) — aucun écran ne refuse une retenue ou une réimputation sur un mois clos, ni ne propose de la porter au mois suivant, pour aucun rôle (kraftstoff, statistiker, material).
- fuhrpark.fahrzeugNutzungssperre (src/modules/fuhrpark/logic.js:53) — refuse un véhicule au TÜV expiré ; appelée uniquement dans FuhrparkBereich.jsx:406 et :839 (Zuordnung) — aucun écran ne l'appelle sur le protocole self-service par QR (FahrzeugProtokollSheet.jsx:84-118 ne juge que le permis) : aucun refus TÜV, aucune date, pour le rôle mitarbeiter au scan du véhicule.
- fahrgemeinschaft.aendern avec fahrerId (src/modules/fahrgemeinschaft/repository.js:442-452, garde du permis incluse) — change le conducteur d'un équipage existant ; le seul appel d'écran (src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx:304) ne passe que {treffpunkt, abfahrtZeit} — aucun champ « Fahrer » sur une Fahrt confirmée, pour le rôle fahrgemeinschaft ; il faut dissoudre et recréer.
- roles.darfSchreiben("kosten", …) (src/lib/roles.js:755, domaine « Kosten-Zuordnung », standard master/chefin/statistiker, réglable dans Stammdaten via App.jsx:9761) — aucun écran ne le consulte : StatistikBereich.jsx ne contient aucune occurrence de darfSchreiben et ses boutons « Vorschlag annehmen » / « Manuell zuordnen » / « Ablehnen → pauschal » (l.346, 351, 364) restent armés quel que soit le droit ; statistik/repository.js n'a aucune garde — le droit retiré n'agit ni à l'écran ni au réseau pour le rôle statistiker.
- dateien — déplacement d'une pièce d'un Postfach à un autre : aucune porte ni aucun écran. BaustellenPostfach.jsx n'offre qu'ajouter (l.288-291) et retirer (l.590/602/618/628) ; DatencenterView.jsx:78 `verschieben` ne réordonne que les catégories — aucun bouton pour les rôles material, teamleiter ou lnb.
- dateien.qualitaet.dubletten (src/modules/dateien/qualitaet.js:63) — reconnaît la dublette économique ; l'écran (src/modules/datencenter/components/DokumentPruefung.jsx:133/193) ne fait que SIGNALER (l.195 : « Nichts wird automatisch gelöscht ») — aucun bouton pour rattacher les deux fichiers à une pièce unique dans le Postfach chantier, pour aucun rôle.
- statistik — justificatif cliquable depuis un poste de coût : ZuordnungItem (src/modules/statistik/components/StatistikBereich.jsx:316-365) rend montant, catégorie, date et source (`kostenQuelleLabel`), mais aucun lien vers la Bewegung, le Beleg ou le contrat d'origine — aucun bouton pour le rôle statistiker.
- koordination.GfCockpit (src/modules/koordination/components/GfCockpit.jsx:295-348) — cockpit de chiffres et assignation de tâches ; aucun bouton pour valider un statut de Schicht (« Ausfall bezahlt ») — la Geschäftsführung ne peut décider que depuis `plan`, l'étape de validation n'existe pas.
- kraftstoff — montant demandé par le salarié : KraftstoffAnfrage.jsx:608-611 n'affiche qu'un « Geschätzter Betrag » calculé (betragVorschlag) en lecture ; aucun champ de saisie, et aucune étape « Zeitraum » dans SCHRITTE (l.22) — le rôle mitarbeiter ne peut pas demander un montant.
- verlauf (vue « Verlauf (wer hat was getan) », App.jsx:2203, VerlaufView.jsx:241) — journal global de toutes les décisions ; DISPO_ALLOW ne l'accorde qu'à master, chefin et teamleiter (roles.js:136-157) — aucun écran de Verlauf pour les rôles material, kraftstoff, fuhrpark, unterkunft, fahrgemeinschaft, statistiker, lohn, lnb, verwaltung et projektmanager, alors que les scénarios S41-S60 leur demandent d'y relire leurs propres écritures.
- datencenter.statusSetzen (src/modules/datencenter/repository.js:176) — pose le statut de traitement d'une pièce (neu → in_bearbeitung → bearbeitet → archiviert) et le répercute sur dateienRepository.statusSetzen — AUCUN écran, AUCUN bouton, pour AUCUN rôle : DatencenterView.jsx n'affiche que les compteurs (:112-121) et le badge (:199), DokumentPruefung.jsx n'offre que « ansehen » (:166,187,210). Les seuls appelants de `statusSetzen` dans src/ hors tests sont Fahrgemeinschaft, Projekte et Entscheidungen — jamais le Datencenter.
- chat.senden / chat.schichtKonvId côté Disposition (src/modules/chat/repository.js:328, :126 ; MaChatSchichten.jsx) — le fil de Schicht/Baustelle avec pièces jointes et archivage — AUCUN écran Dispo : le composant n'est monté que dans la coquille mitarbeiter (src/legacy/App.jsx:11192). Aucun bouton pour einsatzleiter, material, teamleiter, lnb ni kraftstoff ; le seul chemin (Nur-Ansicht, App.jsx:2055) est explicitement en lecture seule (roles.js:428).
- chat.baueChatNachricht sans `topic` (src/modules/chat/logic.js:179) — les scénarios exigent des messages classés `allgemein` / `material` / `kraftstoff` dans le fil de Schicht ; le modèle ne porte pas de champ topic et aucun écran ne l'offre. (Les TOPICS de roles.js:620 ne valent que pour le fil MA↔Dispo, MsgsView.)
- anschlaege : pas de porte `aendern` ni `erinnern` (src/modules/anschlaege/repository.js — seuls list :33, lesungen :34, erstellen :37, alsGelesen :119, loeschen :78) — modifier un Aushang publié et relancer les non-lecteurs sont deux actes du récit sans fonction ni bouton, pour aucun rôle.
- anschlaege.lesungenBilanz (src/modules/anschlaege/logic.js:198) — rend { gelesen, dispo } en NOMBRES ; l'écran (SchwarzesBrett.jsx:179) n'affiche donc qu'un ratio « 2/6 ». La liste NOMINATIVE des non-lecteurs, exigée par S62, n'a ni fonction ni colonne — pour aucun rôle.
- anschlaege : publication et suppression fermées aux rôles du récit — SchwarzesBrett.jsx n'est monté que dans MsgsView (src/legacy/App.jsx:6399) avec darfVerwalten={allTopics} (:6402), or allTopics n'est vrai que pour master/chefin/teamleiter (ROLE_TOPICS, src/lib/roles.js:620-622). L'einsatzleiter (S62, S72) et la material (S72) voient le Brett mais n'ont NI le formulaire NI le bouton Löschen.
- notation : stellungnahme côté Mitarbeiter (src/modules/notation/repository.js:275 stellungnahmeSpeichern, :366 stellungnahmeStatus) — demander puis recevoir une Stellungnahme est prévu, mais AUCUN écran mitarbeiter ne la montre ni ne permet d'y répondre : StellungnahmeBanner.jsx (35 lignes, lecture seule) est monté dans le Kasten du Wochenplan Dispo (App.jsx:4023) ; les six onglets MA (App.jsx:10295) n'en portent aucun. La note, sa Stufe et son historique sont invisibles pour l'homme noté.
- notifications.ablehnen(who, id, grund) (src/modules/notifications/repository.js:198, :495) — le 3e argument (motif écrit par le destinataire) n'est fourni par AUCUN écran : NotificationBell.jsx:82 appelle `ablehnen(n.id)` tout court, et NotificationCenter.jsx:79 ne monte aucun champ de saisie. Pour le mitarbeiter, aucun bouton ne permet d'accompagner un refus d'un motif.
- notifications.erinnern(who, id, stunden) (src/modules/notifications/repository.js:208, :508) — le paramètre `stunden` n'a aucun contrôle d'écran : NotificationBell.jsx:83 appelle `erinnern(n.id)` sans durée, donc toujours la valeur par défaut (3 h). Le « snooze 24 h » de S73 n'est atteignable par personne.
- ln : pas de porte `entkoppeln` (src/modules/ln/repository.js — seuls list :58, einreichen :66, entfernen :156) — dé-cocher un LN accepté dont le chantier disparaît (S77) n'existe ni en fonction ni en bouton, pour aucun rôle (ni lnb, ni einsatzleiter, ni master).
- koordination : escalade d'une tâche sans réponse — `eskalationen` (src/modules/koordination/logic.js:567-591) ne produit que des lignes de radar comptées, affichées dans TeamleiterBereich.jsx:120-130 ; aucun type de notification d'escalade n'existe dans le dépôt (0 occurrence de `aufgabe_eskaliert` / `EskalationNotif` hors tests). Personne — ni teamleiter ni chefin — ne reçoit de cloche `kritisch` nommant l'objet.
- statistik : la Massnahme de la Defizit-Analyse est en lecture seule — StatistikBereich.jsx:1145-1156 (« MASSNAHMEN & HEBEL ») n'a aucun bouton ; le geste réel (entscheidungRepository.vorschlagen) n'existe que sur l'autre écran, WirtschaftCockpit.jsx:413 (vue `rentab`). Le statistiker qui suit le récit (onglet Defizit) n'a aucun bouton.
- statistik → koordination : aucune Aufgabe ne naît d'une Massnahme — recherche `koordinationRepository` / `todoSpeichern` dans src/modules/statistik/ et src/lib/entscheidung* : 0 occurrence. L'acte de S76 (« 1 Aufgabe née de la mesure, chez teamleiter ») n'a ni porte ni bouton.
- kraftstoff : pas de porte pour MODIFIER une libération déjà accordée (src/modules/kraftstoff/repository.js:262-1156 — annehmen :534, ablehnen :803, belegPruefen :835, mais rien du genre `freigabeAendern`). Le passage 30,00 € → 33,50 € de S71 n'a pas de bouton dédié pour le profil kraftstoff.
- finanzen : import du Rechnungsausgangstabelle hors des vues du lnb — le seul écran d'import est FinanzenView, onglet « Daten » (src/legacy/App.jsx:9165, label « Rechnungsausgang (.xlsx) wählen »), vue `finanzen`, absente de DISPO_ALLOW.lnb (src/lib/roles.js:236). Ralf Kaiser, l'acteur de S66, n'a aucun bouton d'import.
- abschluss.oeffnen / schliessen (src/modules/abschluss/components/MonatsAbschluss.jsx:79, :93) — l'écran n'est monté que dans LohnBereich.jsx:534, vue `lohnauto`, que le teamleiter n'a pas (src/lib/roles.js:239) ; et SCHREIB_BEREICHE.abschluss = master/chefin/lohn (roles.js:696). L'acte de S79 (« Jörg, teamleiter, rouvre le mois ») n'a ni vue ni droit.
- verlauf : périodes calendaires absentes — VerlaufView.jsx:265-268 n'offre que heute / 7 Tage / 31 Tage / alles (fenêtres glissantes). Le filtre par semaine KW et par mois calendaire (`monat 09/2026`, `jahr`) exigé par S69 n'a aucun contrôle, pour aucun rôle.
- i18n : pas d'écran de balayage des six langues — le seul contrôle est le sélecteur global de la barre du haut (src/legacy/App.jsx:2101) et celui de l'AuthGate (src/AuthGate.jsx:56). L'acte d'ouverture de S80 (« le propriétaire ouvre l'écran de balayage des langues ») n'a aucun écran, même pour le master.
- lohn : export du Stundenzettel réservé à la Disposition — NachweisTab.jsx:259 (« ⬇ PDF (Vorlage) ») vit dans LohnBereich, vue `lohnauto` ; le mitarbeiter ne voit ses heures que par MaStunden (src/legacy/App.jsx:10314), sans bouton d'export. Tomasz et Ionuț ne peuvent pas demander leur propre export (S80).
- roles : le teamleiter peut changer les droits d'écriture mais n'a pas l'écran — DARF_RECHTE_AENDERN inclut `teamleiter` (src/lib/roles.js:758) et l'éditeur vit dans Stammdaten (src/legacy/App.jsx:9755-9771, vue `stamm`), absente de DISPO_ALLOW.teamleiter (roles.js:161).
- storage.ausstehendeFremdeKonten (src/lib/storage.js:533) — rend [{konto, anzahl}] : ce qui attend en file pour un AUTRE compte sur le même téléphone, garé dans ausstand:fremd — aucun écran, aucun bouton pour aucun rôle : aucun fichier .jsx du dépôt ne l'importe (OfflineLeiste.jsx:17 n'importe que ausstehendeSchreibungen, ausstandSenden, ausstandBeimStart, ausstandBestaetigen)
- storage.ausstehendeSchreibungen — champs `key`, `ts`, `grund` (netz/sitzung/verweigert/kollision) et `nurImSpeicher` (src/lib/storage.js:598-615) — dit POUR CHAQUE entrée en attente ce qu'elle est, pourquoi elle est retenue et si le disque l'a prise — aucun écran ne les rend : OfflineLeiste.jsx:36-37 n'utilise que `.length` et le compte des `wartetAufBestaetigung` ; DiagnoseView.jsx n'a aucune section « Warteschlange » (le préfixe `ausstand:` n'est nommé que dans diagnose/sammler.js:38, jamais affiché). Manque pour master, lohn, einsatzleiter, teamleiter, mitarbeiter — c'est-à-dire pour tous
- storage.KOLLISION_MELDUNG / schreibFehlerText (src/lib/storage.js:176-181) — la phrase d'un conflit de version — n'est branchée qu'aux toasts de SUPPRESSION (App.jsx:1045, 1056, 1239, 3441) ; aucun panneau de conflit ne nomme l'auteur, l'heure et la valeur du serveur, et aucun bouton n'abandonne l'entrée refusée — manque pour einsatzleiter et teamleiter (S97)
- backup.backupGewicht + backup.sicherungAblegen (src/lib/backup.js:305-316) — la règle « une photo du vide n'écrase jamais une photo pleine » — ne s'applique qu'aux sauvegardes AUTOMATIQUES internes (AUTO_RESET_BACKUP_KEY, WERKSRESET_BACKUP_KEY) ; le bouton « ♻ Aus Datei wiederherstellen » (DiagnoseView.jsx:766) passe par backupPruefen (backup.js:556) qui ne pèse rien — aucun écran ne refuse une photo vide restaurée par-dessus l'état plein, pour le master (S93)
- backup.dashboardsZuruecksetzen (src/lib/backup.js:323-395) — la remise à zéro des tableaux avec motif obligatoire — n'appelle jamais logEreignis (contrairement à adminProtokolleLoeschen, backup.js:481) : le geste vit dans un audit à part (dashboardResetAudit, backup.js:395, rendu en DiagnoseView.jsx:785-786) et n'apparaît PAS sur l'écran du Verlauf — manque exactement ce que S95 exige (« ligne de reset sur l'écran du journal, pas seulement l'audit »)
- backup.sammleBackup / backup.backupHerunterladen (src/lib/backup.js:169, 259) — la photo de la maison — n'écrit ni ligne de Verlauf ni cloche ; seul un toast local le dit (DiagnoseView.jsx:378) — aucune trace pour chefin ni master (S93, S94, S100)
- demo/global.werksReset (src/modules/demo/global.js:411) — la sortie d'usine — n'accepte AUCUN paramètre `grund`, et son bouton (DiagnoseView.jsx:593) n'offre qu'un mot de confirmation (l.546-552) : le motif exigé par S96 et S100 n'a ni champ ni stockage. La fonction n'émet pas non plus de cloche (aucun notificationsRepository.melde dans demo/global.js:411-508) — manque pour master et chefin
- demo/global.demoRaumLeeren (src/modules/demo/global.js:382) — vide le monde démo — n'est appelée que de l'intérieur (globalDemoAktivieren l.124, werksReset l.433) : aucun bouton propre pour vider la démo sans l'allumer ni faire une sortie d'usine — manque pour le master (S91)
- lib/sentinelle.beobachteSchreiben (armé en src/main.jsx:73 via setzeSchreibBeobachter) — le témoin d'écritures, seul candidat au « compteur réseau » exigé par S90, S91, S92 et S100 — n'est rendu par aucun écran : DiagnoseView.jsx montre Einträge / app_state-Einträge / Limit / % (l.661-663) mais aucun compteur d'écritures par monde — manque pour le master
- abschluss/repository.istGeschlossen (src/modules/abschluss/repository.js:199) — « le mois est-il verrouillé ? une seule question, posée partout où l'on s'apprête à modifier quelque chose de daté » — n'est consommée que par durchfuehrung/repository.js:105 et :321. Aucun écran ni repository de Lohn (LohnabzuegeTab.jsx), de LN (LnManagementView.jsx:363 « ↔ Neu zuordnen »), de Kraftstoff (LeitstandAnfragen.jsx:195) ni du plan (App.jsx:2600 PlanEdit) ne l'appelle — manque pour lohn, lnb, kraftstoff, einsatzleiter et teamleiter (S82, S97, S99)
- roles.SCHREIB_BEREICHE + roles.DARF_RECHTE_AENDERN (src/lib/roles.js:679, 759) — la matrice des droits d'écriture réglable par master, chefin ET teamleiter — n'a d'écran que dans la vue `stamm` (App.jsx:10005-10018, garde App.jsx:9731), et `stamm` n'appartient pas à DISPO_ALLOW.teamleiter (roles.js:149) — aucun écran pour le teamleiter, alors que le Wortlaut le nomme (S83)
- stammdaten.mitarbeiter[].sprache — la langue d'un Mitarbeiter, lue à chaque rendu (App.jsx:1291-1294) et à chaque message (App.jsx:5937, 6125, 6202, 6822) — n'est éditable QUE par le Mitarbeiter lui-même (App.jsx:10201 en-tête, 11454 Mein Konto, 11515 Erst-Login) : la table MITARBEITER des Stammdaten (App.jsx:10023-10034) n'a pas de colonne Sprache — aucun écran pour verwaltung ni master (S81)
- verwaltung/logic.maPlanbar (src/modules/verwaltung/logic.js:156) — décide si un Mitarbeiter est planifiable — est entièrement DÉRIVÉE des documents et de leurs échéances : aucune case à cocher nulle part, alors que S81 demande à la Verwaltung de « cocher maPlanbar » — aucun écran, aucun bouton pour verwaltung
- public/sw.js — cycle de vie de la coquille : `install` appelle self.skipWaiting() (l.98) et `activate` clients.claim() (l.107), et src/main.jsx:63 enregistre sans écouter `updatefound`/`registration.waiting` — la nouvelle version prend la main sous les doigts, sans bandeau, sans bouton d'acceptation et sans affichage de version (DiagnoseView.jsx:669-672 montre Modus/Datenquelle/Demo/Letzte Messung, jamais la version) — manque pour tous les rôles (S88)
- lib/sitzung-tot.js — la mort de session : l'écran la DIT bien (AuthGate.jsx:214-217 « Deine Sitzung ist abgelaufen … », armé par l'événement josan:sitzung-tot l.219) mais le module n'appelle jamais logEreignis — l'événement n'existe donc dans aucun Verlauf, pour master ni chefin (S82, S100)
- unterkunft/repository.belegen (src/modules/unterkunft/repository.js:178-230) — l'occupation d'un logement — ne connaît que des places comptées (`plaetze`, affiché UnterkunftHaeuser.jsx:295) : aucun lit nommé (B1..B4), et aucun refus de double attribution (les `throw` de la porte ne couvrent que `von` manquant et l'unité inconnue, l.178-181). Le sur-effectif est SEULEMENT affiché en rouge (ueberbelegt/ueberplant, UnterkunftZuordnungen.jsx:139) — manque pour unterkunft et fahrgemeinschaft (S91, S98)
- app:ui (langue de l'interface, écrite par setUi → spiegelSchreiben → sSet, src/legacy/App.jsx:1026) — la langue d'un profil Dispo est une clé PARTAGÉE de la maison, non préfixée en démo (inDemoWelt, storage.js:122) : les trois sélecteurs (App.jsx:2062 tiroir, 2101 barre, 1438 login legacy) écrivent la même valeur pour tout le monde. Aucun écran ne permet à un profil Dispo de garder SA langue — manque pour master, chefin, lohn, statistiker (S84), et pour les six sessions de S90

---

## Auditeur n°6 — FONCTIONS SANS ÉCRAN (lecture seule de `C:/Users/wilfr/josan-app`)

**Question de le propriétaire** : « il y a parfois des choses programmées dans le code mais il n'existe pas d'écran pour faire vivre la fonction. »

**Méthode exécutée** : extraction des 217 méthodes déclarées dans les 26 `src/modules/*/repository.js`, puis résolution *par nom d'export* (`<xxxRepository>.<méthode>`) de tout appelant dans les 82 composants `.jsx`, les 18 `hooks.js`, `App.jsx`, `AuthGate.jsx` et `src/lib/*` — pas un grep de nom nu (qui confond `liste()`, `setzen()`, `entfernen()` entre modules). Puis : vérification que chaque hook exporté est réellement monté dans un `.jsx` ; balayage des portes d'écriture de `src/lib/*` (backup, baustelleCascade, files, verlauf, roles, sentinelle, fileindex, befehle.metier) ; enfin comparaison `NAVG` (menu latéral, App.jsx:1495-1545) × `DISPO_ALLOW` (roles.js:136-243).

### Résultat de l'inventaire des écrans (aucun trou)

- **60 vues** dans le menu latéral `NAVG`, **60 vues** dans l'union des 14 profils de `DISPO_ALLOW`. **Intersection exacte** : aucune entrée de menu n'est fermée à tous les rôles, aucune vue autorisée n'est absente du menu.
- **82 composants** de `src/modules/*/components/` : **tous rendus** au moins une fois (`<Composant …>`), aucun écran mort.
- **15 domaines d'écriture** (`SCHREIB_BEREICHE`, roles.js:679) : tous pourvus d'au moins un profil ; les seuls domaines cités sans définition (`gibtsnicht`, `quatsch`, `erfunden`) sont des fixtures de bancs.

**Le trou n'est donc pas dans les vues — il est dans les portes.** Quatorze fonctions écrites, testées et tracées n'ont aucun écran qui les appelle.

### Table — fonctions sans écran

| module | fonction (fichier:ligne) | ce qu'elle fait | appelant d'écran | verdict | écran à créer |
|---|---|---|---|---|---|
| dateien | `dateienRepository.wiederherstellen` — `src/modules/dateien/repository.js:93` | remet un fichier soft-deleted / archivé au statut « neu » | **aucun**. Le bouton « ↩ Wiederherstellen » de `DatencenterView.jsx:217` appelle un homonyme local (`:67`) qui passe par `dz.dokumentSetzen(id,{geloescht:false})` — autre magasin | **MANQUE** | bouton sur un fichier archivé dans **Baustellen-Postfach** (vue `postfach`) ou **Datencenter** (vue `datencenter`), gardé par `darfSchreiben("dateien")` |
| dateien | `dateienRepository.statusEntfernen` — `:125` | efface l'overlay de suivi (`state:dateien_status`) des fichiers qui partent ; idempotent ; trace `datei_status_entfernt` (n°158) | **aucun**. Son propre commentaire (`:121-123`) l'avoue : « Cette porte reste utile aux AUTRES chemins … qui n'avaient, eux non plus, rien à appeler ». Effet mesurable : `BaustellenPostfach.jsx:594` (🗑 photo) laisse « bearbeitet · <nom> » sur un fichier disparu | **MANQUE** | pas d'écran neuf — l'appel manque dans `fotoLoeschen` (`repository.js:229`) et derrière le 🗑 de `BaustellenPostfach.jsx:594` |
| fuhrpark | `fuhrparkRepository.mitarbeiterEntfernt` — `src/modules/fuhrpark/repository.js:565` (façade `:955`) | clôt les périodes de zuordnung ouvertes, **libère les véhicules** du partant, deux traces (`fahrzeug_freigegeben`, `fahrzeug_zuordnungen_beendet`) | **aucun**. Le seul point de retrait — `App.jsx:9866` — n'appelle que `verwaltungRepository.mitarbeiterEntfernt`, dont la cascade (`verwaltung/repository.js:425-487`) va aux Dokumente, `state:qualis`, urlaubFreigaben, Anträge et `sonstigeAntraegeRepository` (`:479`) — **jamais au Fuhrpark**. Un homme parti garde sa voiture | **MANQUE** | aucun écran — ajouter l'appel best-effort dans la cascade `verwaltung/repository.js` (~`:479`), à côté de celui des Anträge |
| antraege | `sonstigeAntraegeRepository.schichtStorniert` — `src/modules/antraege/repository.js:717` (façade `:900`) | fait « entfallen » les Tausch/Vorschuss encore ouverts d'une Schicht annulée, motif + cloches | **aucun**. Le code le dit (`:729-736`) : « LA CASCADE QUE PERSONNE N'APPELAIT ». Contournement retenu : `schichtenAbgleichen` (`:757`), convergence **paresseuse** déclenchée par `uebersicht` (`:878`) | **MANQUE** (fonction couverte de biais) | appel direct depuis le **Wochenplan** (vue `plan`, master/chefin/einsatzleiter) quand une case passe « Storniert » |
| einsatzsteuerung | `distanzRepository.setzen` — `src/modules/einsatzsteuerung/repository.js:175` | écrit **une** case de la matrice des distances (`{art, von, nach}` → `{km, lage, quelle}`), trace `distanz_gesetzt` | **aucun**. Seul `setzenViele` (`:194`) est appelé — `GeoLauf.jsx:191`, `saat.js:296`. Personne ne peut corriger un km à la main | **MANQUE** | champ km éditable par ligne dans **GeoLauf**, ou dans les adresses des **Stammdaten** (vue `stamm`), master/chefin/einsatzleiter |
| chat | `chatRepository.schichtKonvId` — `src/modules/chat/repository.js:126, :299, :337` | résout l'id de conversation d'une Schicht côté backend (en `tables`, un vrai lookup UUID) | **aucun**. Les écrans passent par la fonction pure `schichtKonvId` de `chat/logic.js:27` | **MANQUE** (porte morte) | aucun — brancher `useKonversation` / `MaChatSchichten` sur la porte, ou la retirer |
| lib/sentinelle | `liesKonstate` — `src/lib/sentinelle.js:67` (écrivain `konstatiere` `:49`) | relit `state:sentinelle` : `schreiben_beim_laden` (`:105`), `alle_gesperrt` (`:122`), `lohn_cent` (`:189`) — écriture pendant le chargement, porte de planification entièrement verrouillée, **divergence au centime sur la paie** | **aucun**. Les trois écrivains sont branchés (`main.jsx:71`, `planungsAssistent.js:481`, `LohnBereich.jsx:18`) — `DiagnoseView.jsx` n'importe jamais `sentinelle.js`. La maison constate, personne ne lit | **MANQUE** | section « Sentinelle — Konstate » dans **System-Health** (`DiagnoseView.jsx`, vue `diagnose`, **exclusif master**) |
| lib/fileindex | `fileindexAbgleich` `:49` · `fileindexZeilenPruefen` `:77` · `verwaisteDateien` `:96` | nomment les deux écarts de l'invariant R21 « aucune ligne sans fichier, aucun fichier sans ligne » | **aucun**. L'écran **Speicher** (`App.jsx:7048-7057`, vue `speicher`) relit l'index à la main, **saute en silence** les lignes dont le binaire a disparu (`if(!f||!f.data)continue`) et n'affiche qu'un compteur « sonstige ». Or une ligne morte fait échouer une restauration (`backup.js:211`) | **MANQUE** | bloc « Datei-Integrität » dans **System-Health**, sur le modèle du bloc « verwaiste Baustellendaten » déjà présent (`DiagnoseView.jsx:490-505`) |
| lib/roles | `themenVon` — `src/lib/roles.js:644` | porte **gardée** des sujets de Mitteilungen — rend `[]` pour ce qui n'est pas un vrai profil, comme `ansichtenVon` (`:256`) | **aucun** hors banc. L'écran lit la table brute : `App.jsx:1837` `ROLE_TOPICS[drole]||Object.keys(TOPICS)`. Pour un `drole` inconnu : `themenVon` → **aucun** sujet, la lecture brute → **tous** | **MANQUE** (porte gardée sans écran) | aucun — remplacer `App.jsx:1837` par `themenVon(drole)` (vue `msgs`) |
| verwaltung | `verwaltungRepository.dokumentTypPflichtUmschalten` — `src/modules/verwaltung/repository.js:315` (façade `:1334`) | bascule un Dokumenttyp « Pflicht » ↔ facultatif — **c'est ce drapeau qui pilote le blocage planbar J-30/J-7** | **bouton présent mais cassé** : `VerwaltungBereich.jsx:317` (« ⚠ Pflicht » / « · ») → `pflichtUmschalten` (`:259`) → `vw.dokumentTypPflichtUmschalten(…)`. Or `useVerwaltung()` (`src/modules/verwaltung/hooks.js:44-84`) **n'expose pas** cette action (les 23 autres y sont). Le `TypeError` est avalé par le `catch` de `:261` : le clic ne produit qu'un toast d'erreur | **PARTIEL** | aucun écran — ajouter `dokumentTypPflichtUmschalten: aktion((id, akteur) => verwaltungRepository.dokumentTypPflichtUmschalten(id, akteur))` dans `verwaltung/hooks.js` (vue `dokumente`) |
| lib/befehle.metier | `schichtAendern` — `src/lib/befehle.metier.js:48` | commande « Einsatztabelle ändern » : droit `plan` **et** l'effet §3.4 — « Geänderte Schichten müssen neu bestätigt werden » — + invalidation `["bestaetigung",tag]` | **aucun**. Le plan s'écrit par `writeWeek` sans passer par la commande : l'effet « une Schicht qui bouge se re-confirme » n'est porté par aucun chemin d'écran | **MANQUE** | aucun — brancher l'édition du plan (vue `plan`) sur la commande |
| lib/befehle.metier | `tankAnfrageEinreichen` — `:118` | commande gardée de la demande carburant (contrôles + effet déclaré + invalidation) | **aucun**. `KraftstoffAnfrage.jsx` passe par `kraftstoff/hooks.js:57` → `kraftstoffRepository.einreichen` en direct. La fonction vit, **sa commande est morte** | **PARTIEL** | aucun — faire passer l'écran par la commande (vue `fuel`) |
| lib/befehle.metier | `materialAusgeben` — `:141` | commande gardée de la sortie de matériel (droit `material`, `menge > 0`, impacts bestand + quittance) | **aucun**. Les écrans appellent `materialRepository.bewegungBuchen` en direct | **PARTIEL** | aucun — faire passer l'écran par la commande (vues `material` / `matverfolgung`) |
| chat | `useMaSchichten` — `src/modules/chat/hooks.js:18` (réexporté `chat/index.js:7`) | les Schichten du MA comme unités de chat | **aucun** composant ; `MaChatSchichten.jsx` utilise `useMaBaustellen` (`:14`) | **MANQUE** (hook mort) | aucun — retirer, ou brancher dans `MaChatSchichten` |

### Portes sans appelant d'écran — mais **voulu** (porte interne / cascade / migration)

Vérifiées et écartées, pour qu'on ne les recompte pas :

| porte | appelée par | pourquoi c'est voulu |
|---|---|---|
| `notationRepository.bewertungZuruecknehmen` — `notation/repository.js:240` | `durchfuehrung/repository.js:66` | cascade : reprendre une note quand la Durchführung change |
| `abschlussRepository.istGeschlossen` — `abschluss/repository.js:199` | `durchfuehrung/repository.js:105, :321` | lecture interne du mois clos |
| `sonstigeAntraegeRepository.schichtenAbgleichen` — `antraege/repository.js:757` | `antraege/repository.js:878` (`uebersicht`) | convergence paresseuse assumée (voir ligne `schichtStorniert` ci-dessus) |
| `unterkunftZahlungRepository.planen` — `unterkunft/repository.js:718` | `planErzeugen` `:744` → bouton `UnterkunftVertraege.jsx:171` | porte interne, l'écran existe un cran plus haut |
| `fgVorschlagRepository.entfernen` — `fahrgemeinschaft/repository.js:349` | `fahrgemeinschaft/repository.js:415, :430` | cascade de `bestaetigen` / `ablehnen` |
| `anschlaegeRepository.migriereVomLegacy` — `anschlaege/repository.js:132` | `App.jsx:761` | migration au boot |
| `notificationsRepository.savePushSubscription` / `deletePushSubscription` / `hatPushSubscription` | `notifications/push.js:83, :101, :122, :129, :138` ← `PushOptIn` (`App.jsx:11477`) | passe-plat, l'écran existe |
| `notificationsRepository._setStatus` / `_setStatusErstmals` / `_schonGelesen` | interne | privées (préfixe `_`) |

### Ce qui **n'est pas** un trou (contrôles négatifs)

- Les portes d'administration de `lib/backup.js` et `lib/baustelleCascade.js` — `backupWiederherstellen`, `dashboardsZuruecksetzen`, `letztesResetBackupWiederherstellen`, `adminProtokolleLoeschen`, `verwaisteBaustellenFinden`, `verwaisteBaustellendatenBereinigen` — ont **toutes** leur bouton dans `DiagnoseView.jsx:398, :425, :441, :469, :490, :505` (vue `diagnose`, master).
- Les 23 autres actions de `useVerwaltung()`, les 18 hooks de module et les 4 commandes `durchfuehrungAbschliessen` / `fahrgemeinschaftBestaetigen` / `fahrgemeinschaftAblehnen` / `unterkunftZuordnen` / `nachtragEinreichen` / `kostenZuordnen` / `entscheidungUmsetzen` sont bien montées dans un écran.
- `projekteRepository.nachtragStatus` (`projekte/repository.js:168`) n'a pas d'appel direct d'écran, mais vit par la commande `nachtragEinreichen` (`befehle.metier.js:234`) importée dans `ProjekteBereich.jsx:31` — **pas orpheline**.

### Les trois lignes qui coûtent de l'argent ou du droit

1. **`fuhrparkRepository.mitarbeiterEntfernt` jamais appelée** — un salarié parti reste titulaire d'un véhicule et d'une période de zuordnung ouverte : la flotte, les Fahrten et les amendes continuent de le désigner.
2. **`dokumentTypPflichtUmschalten` non exposée par le hook** — le bouton existe, il ne fait qu'un toast d'erreur : la Verwaltung **ne peut pas** rendre un document obligatoire, donc ne peut pas armer le blocage planbar J-30/J-7.
3. **`liesKonstate` sans lecteur** — la sentinelle enregistre les divergences au centime sur la paie (`lohn_cent`, `sentinelle.js:189`) dans un magasin qu'aucun écran n'ouvre.

---

> **AUDITEUR n°1 (Opus) — LES ÉCRANS DE S01 À S20.** Lecture seule de `C:/Users/wilfr/josan-app`.
> Inventaire des vues : `src/lib/roles.js:136-241` (`DISPO_ALLOW`), `roles.js:256` (`ansichtenVon`), `roles.js:679-756` (`SCHREIB_BEREICHE`), `src/legacy/App.jsx:1495-1545` (`NAVG`, le menu latéral), `App.jsx:2125-2255` (le routage des vues).
> **Résultat : 4 scénarios JOUABLES ou JOUABLES AVEC RÉSERVE sur 20 ; 12 NON JOUABLES.** Les trous ne sont presque jamais dans la machine — ils sont dans l'écran : une porte de repository existe et aucun bouton ne l'appelle, ou le bouton existe pour un autre rôle que celui du récit.

---

### S01 — Der Kasten am Sonntagabend · JOUABLE AVEC RESERVE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Nadine (einsatzleiter) crée le Kasten `BS-KETTE-NORD`, bloc « Gleis 4 », Mo–Fr, 06:00–16:00, Pause 60 | `PLANUNG > Wochenplan` (`plan`, roles.js:161) | `PlanEdit` (App.jsx:2600 ; routé App.jsx:2127) — cellules `uhrzeit`/`pause`/`titles` | `updateWeek` → `state:weeks` | EXISTE |
| Elle affecte Ali/Marek/Hasan/Piotr avec leurs fonctions (100 SI, 325 BÜP, 150 SA) | idem | `PlanEdit`, grille des personnes (App.jsx:4531 « Diese Mitarbeiter sind nicht frei ») | `updateWeek` | EXISTE |
| Elle coche « mit Auto » sur Ali | idem | case à cocher `auto` (App.jsx:4652, `disabled={nurLesen&&!kannAuto}`) | `updateWeek` | EXISTE |
| **20:14 elle enregistre · 20:16 double clic sur « Speichern »** | idem | **aucun bouton « Speichern » dans le Wochenplan** — la grille écrit à chaque frappe (`updateWeek`) ; les seuls `tt("Speichern")` du fichier sont ailleurs (App.jsx:7812, 9244, 9534) | `updateWeek` | **PARTIEL** |
| Rita (unterkunft) `Unterkunft > Belegung` KW37, pose 4 lits × 5 nuits sur `UK-KETTE-01` | `unterkunft` (roles.js:171) | `UnterkunftZuordnungen.jsx:171-194` — « Neue Zuordnung » : Unterkunft, Baustelle, von, bis, **geplante Mitarbeiter (un NOMBRE)** | `unterkunftRepository` | **PARTIEL** — pas de lit nommé ni de nuit unitaire ; « BEDARF JE BAUSTELLE » (l.68) montre qui en a besoin, il ne l'attribue pas |
| Bogdan (fahrgemeinschaft) ouvre `Fahrgemeinschaft > Vorschläge`, la maison propose `FG-…-NORD`, départ 04:45 depuis l'Unterkunft — **il ne confirme pas** | `fahrgemeinschaft` (roles.js:176) | `FgVorschlaege.jsx:172` « 🔄 Analyse aktualisieren », l.200 « 🏠 Start », l.219/227 « ✓ Bestätigen » laissé intact | `fahrgemeinschaftenRepository` | EXISTE |
| Sven (material) scanne `JOS-MAT-000714` et pose une **Ausgabe planifiée** Mo 07.09 05:30 | `matverfolgung` (roles.js:237) | `MaterialVerfolgung.jsx:498` « 📷 Scannen » → `MaterialAktionSheet.jsx:199` « ➡ Materialausgabe starten » — **immédiate, aucun champ de date/heure future** | `materialRepository` | **PARTIEL** |
| Hasan (mitarbeiter, `tr`) confirme le lundi depuis son téléphone | vue MA `MaPlan` | `SchichtBestaetigung` (App.jsx:10809) | `bestaetigungRepository.antwort` (App.jsx:2031) | EXISTE |

Réserves : le Wochenplan n'a pas de bouton d'enregistrement — le bord « double clic sur Speichern » n'a aucune surface ; le logement se pose par PÉRIODE et par NOMBRE, jamais par lit-nuit ; la sortie de matériel ne se planifie pas dans le futur.

---

### S02 — Das Tor der Bestaetigung (Vollmacht §3.4) · NON JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Marek (mitarbeiter, `pl`) confirme ses cinq jours d'un geste | vue MA | `GanzeWocheLeiste` (App.jsx:10770) | `bestaetigungRepository.antwort` (App.jsx:2031) | EXISTE |
| Réseau coupé, triple clic, la file d'attente liée au compte se vide à 05:19 | — | file d'écriture dans `src/lib/storage.js:405` (« Warteschlange nicht auf der Platte ») — **aucun écran, aucun compteur** ; la bannière hors-ligne a été retirée (`src/styles.js:3335`) | `storage` | **PARTIEL** |
| Nadine (einsatzleiter) confirme Piotr **par procuration §3.4** avec motif obligatoire | `Bestätigungen` (`unbest`, roles.js:161) | `UnbestaetigtBoard.jsx:268` « 💬 Rückmeldung erfassen », l.283 « Quelle », l.292 « Grund — Pflicht », l.301 « ✓ Ganze Woche bestätigt » | `rueckRepository` / `bestaetigungRepository` | EXISTE |
| **Anja (verwaltung) ouvre la `Personalakte` de Piotr et y voit la confirmation par procuration** | — | **aucun écran** : `VerwaltungBereich.jsx` ne porte que Dokumente/Schulungen/Urlaub/Kosten/PSA/medizinisch, et `verwaltung` n'a PAS la vue `verlauf` (roles.js:221) | `state:conf2` / `state:warueck` sans lecteur pour ce rôle | **MANQUE** |
| Kevin (teamleiter) tente une sixième confirmation depuis le Board — le Tor refuse « déjà confirmé » | `unbest` (roles.js:152 : la vue existe) | `UnbestaetigtBoard.jsx:301` | `SCHREIB_BEREICHE.bestaetigung` = master/chefin/einsatzleiter (roles.js:685) — **le teamleiter n'y est pas** | **PARTIEL** — il est refusé pour l'absence de droit, jamais pour « déjà confirmé » |

Réserves : la file hors ligne n'a aucune surface visible ; le refus du teamleiter ne dit pas le bon motif.

---

### S03 — Der Kasten, der sich nach der Bestaetigung bewegt · NON JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Nadine ouvre le Kasten, jour Do, et passe 06:00–16:00 → 13:00–23:00 | `plan` | `PlanEdit` (App.jsx:2600), cellule `uhrzeit` du jour | `updateWeek` | EXISTE |
| **La maison retire la confirmation des 4 Einsätze du jeudi — et de ceux-là seulement** | — | **aucun écran** : le seul retrait est `bestaetigungRepository.zuruecknehmen(week.tag, name)` — par HOMME et par SEMAINE ENTIÈRE — appelé depuis la vue WhatsApp (App.jsx:5905) | `bestaetigungRepository.zuruecknehmen` | **MANQUE** |
| Quatre cloches « Schicht geändert · bitte erneut bestätigen » | notification | App.jsx:3561 retire les notifications périmées (`veralteteSchichtNotifs`) et en réémet | `notificationsRepository` | **PARTIEL** — la cloche part, mais elle ne redemande rien puisque la confirmation n'a pas été retirée |
| Ali dépose un `Schichttausch` avec Hasan | vue MA `Anträge` | `MaSonstigeAntraege.jsx:137` (typ), l.146 « Welche Schicht », l.155 « Tausch mit », l.171 « Antrag senden » | `sonstigeAntraegeRepository.antragStellen` (l.119) | EXISTE |
| Kevin (teamleiter) accepte le Tausch | `Anträge` (`antr`, roles.js:152) | `SonstigeAntraegeBereich.jsx:99` « ✓ Genehmigen », puis l.124 « 🔄 Tausch jetzt im Plan eintragen » | `antragBearbeiten` + `tauschAnwenden` | EXISTE |
| Hasan est déjà au chantier le jeudi ⇒ la maison refuse ou alerte le doublon | `plan` | `PlanEdit` (App.jsx:4531) signale « nicht frei » à l'affectation ; rien n'est branché sur `tauschAnwenden` | — | **PARTIEL** |
| Bogdan : le Vorschlag du jeudi se **rouvre** (pas se supprimer) | `fahrgemeinschaft` | `FahrgemeinschaftBereich.jsx:233-237` « Schicht findet nicht statt … automatisch entfernt wird nichts » ; rouvrir = relancer `FgVorschlaege.jsx:172` | `fahrgemeinschaftenRepository` | **PARTIEL** — l'alerte existe, la réouverture est un recalcul manuel |
| Rita : la nuit du jeudi au vendredi s'ajoute, celle du mercredi ne bouge pas | `unterkunft` | `UnterkunftZuordnungen.jsx:183-194` (von / bis d'une période) | `unterkunftRepository` | **PARTIEL** — on décale une période, on n'ajoute pas une nuit |

---

### S04 — Ist-Zeiten unter dem Regen · JOUABLE AVEC RESERVE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Marek saisit ses Ist-Zeiten 13:00–23:40 sur son téléphone | vue MA `Meine Schichten` | `MaPlan` — « Zeiten erfassen » (App.jsx:10878), « speichern » (App.jsx:10883), `saveIst` (App.jsx:10593) | `state:ist` | EXISTE |
| Il coche `durchgeführt` | — | le constat est un geste de la Disposition : `DurchfuehrungBoard.jsx:469` « ✓ Durchgeführt » ; **le MA n'a pas ce bouton** | `durchfuehrungRepository` | **PARTIEL** |
| L'écran affiche la différence **`+0:40` en clair** | Cockpit | `Cockpit` (App.jsx:2412) affiche « Plan 9,00 → Ist 13:00–23:40 (9,67) » — les deux durées, **jamais l'écart signé** | — | **PARTIEL** |
| Panne de batterie au milieu de l'envoi, reprise, la saisie est là une fois | — | file d'écriture `src/lib/storage.js:405` — aucun écran | `storage` | **PARTIEL** |
| Nadine décide `Ist akzeptiert` avec le **motif** « Verspätung Bauzug, vom Kunden bestätigt » | Cockpit (pas le Durchführung-Board) | `Cockpit` (App.jsx:2409-2416) « bestätigen ✓ » / « ablehnen » — **aucun champ de motif** ; le `DurchfuehrungBoard.jsx:283-309` (« WAS ANDERS WAR ») est en lecture seule | `setIst` (`state:ist`) | **PARTIEL** |
| Elle clique `Kontrolle abschliessen` pour le jeudi | `Durchführung` (`durchfuehrung`, roles.js:161) | `PraesenzKontrolle.jsx:270` « 🔒 Kontrolle abschließen » | `anwesenRepository` / `state:anwesen` | EXISTE |
| Ali, absent du jeudi, ne reçoit rien | — | filtrage par Einsatz dans `PraesenzKontrolle` | — | EXISTE |
| Tobias voit apparaître le LN du jeudi à préparer | `Leistungsnachweise` (`ln`, roles.js:238) | `LnManagementView.jsx:312` chip « ohne LN » | `lnManagementRepository` | EXISTE |
| Irina ouvre `Lohn > Prüfassistent` | `Lohn (automatisch)` (`lohnauto`, roles.js:236) | `LohnBereich.jsx:418` `<PruefassistentPanel …/>` | `pruefassistent.js` | EXISTE |

Réserves : la décision « Ist akzeptiert » n'accepte aucun motif et vit sur le Cockpit, pas sur le Durchführung-Board ; l'écart n'est jamais affiché signé ; le MA ne peut pas cocher `durchgeführt`.

---

### S05 — Praesenz-Kontrolle : der Mann, der nicht kam · NON JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Kevin (teamleiter) fait l'appel : Ali/Marek/Hasan `anwesend`, Piotr `abwesend` | `Durchführung` (roles.js:152) | `PraesenzKontrolle.jsx:257-260` boutons 🟢 anwesend / 🔴 abwesend ; droit `durchfuehrung` = master/chefin/einsatzleiter/teamleiter/lohn (roles.js:690) | `setAnwesen` → `state:anwesen` | EXISTE |
| **La maison exige un motif ; Kevin met `unentschuldigt · nicht erschienen`** | — | **aucun champ** : `anwesenSetzen` (PraesenzKontrolle.jsx:237-241) n'écrit que `{st, ts, name}` ; le seul motif obligatoire du module est celui de « Nicht durchgeführt » (`DurchfuehrungBoard.jsx:502-508`) | `state:anwesen` sans champ `grund` | **MANQUE** |
| Dirk (fuhrpark) voit le siège vide dans `Fahrten je Fahrzeug` (3 occupants / 4 planifiés) | `fzfahrten` (roles.js:211) | `FuhrparkBereich` (routé App.jsx:2211) | `fuhrparkRepository` | **PARTIEL** — les trajets sont reconstitués, l'écart planifié/réel des places n'est pas rendu |
| Anja (verwaltung) saisit l'AU dans `Abwesenheit > Krank` avec la pièce jointe | `Abwesenheiten` (roles.js:221) | `AbwesenheitenView.jsx:273` « 📎 AU nachreichen » (l.235 le toast) — **la liste s'alimente d'une Krankmeldung déjà déposée** ; la créer passe par `Anträge` | `abwesenheitRepository` / `setAntraege` | **PARTIEL** |
| **Le `abwesend unentschuldigt` se corrige en `Krank (AU)`, le Verlauf garde les DEUX états** | — | **aucun écran** : rien ne relie `state:anwesen` à `state:antraege`, et il n'y a pas d'état `unentschuldigt` à corriger (voir acte 2) | — | **MANQUE** |
| Piotr en Teilzeit 100 h : le Krank n'est pas payé, le jour vaut 0,00 € | `lohnauto` | `LohnBereich` MonatTab, chip « 🤒 Krank » (l.~549) + Konditionen (l.1352) | `berechneLohnMonat` | EXISTE |
| Nadine clôture la Kontrolle du vendredi | `durchfuehrung` | `PraesenzKontrolle.jsx:270` | `anwesenRepository` | EXISTE |

---

### S06 — Der Leistungsnachweis, den der Kunde zurueckschickt · NON JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Tobias (lnb) **prépare** le LN KW37 de `BS-KETTE-NORD` (5 Schichten, 45,67 h, 4 hommes) | `Leistungsnachweise` (roles.js:238) | `LnManagementView.jsx` — le module **reçoit** un LN téléversé par le Sakra (l.351 « 📎 Nachweis ansehen »), il n'en **compose** aucun | `lnManagementRepository` | **PARTIEL** |
| **Il exporte le LN en PDF depuis la `Vorlage-Nachweis` et le dépose au `Baustellen-Postfach`** | `postfach` | **aucun écran, aucune fonction** : le seul geste est le TÉLÉVERSEMENT d'un fichier existant (`BaustellenPostfach.jsx:352` « 📎 LN hochladen ») ; la seule « Vorlage » du dépôt est celle du Stundenzettel (`NachweisTab.jsx:259`) et celle de l'Urlaubsantrag (App.jsx:11585) | — | **MANQUE** |
| Le client refuse : Tobias met le LN en `abgelehnt` avec le motif | `ln` | `LnManagementView.jsx:362` « ✕ Ablehnen », l.386-393 « Ablehnungsgrund wählen » + note, « Ablehnen & benachrichtigen » | `lnManagementRepository` | EXISTE |
| Escalade : notification à l'`einsatzleiter` **et** entrée de `Koordination` | `koord` | App.jsx:6844-6849 : la notification part à `dispo:teamleiter`, et seulement à partir de `LN_ESKALATION_SCHWELLE` refus ; `TeamleiterBereich.jsx:62` la relève | `notificationsRepository` | **PARTIEL** — mauvais destinataire, et pas dès le 1ᵉʳ refus |
| Nadine répond dans le fil avec la preuve | `durchfuehrung` | `DurchfuehrungBoard.jsx:336-356` « KLÄRUNGEN DES LN-MANAGEMENTS » → « 💬 Antworten » | `klaerungRepository.antworten` (l.348) | EXISTE |
| Clara (projektmanager) reconnaît un **Nachtrag** de 0,67 h à 62,00 €/h | `Projekte & Nachträge` (roles.js:241) | `ProjekteBereich.jsx:654` « NACHTRAG-KANDIDATEN », l.701 « ⚖ Als Nachtrag erfassen » | `projekteRepository` | EXISTE |
| Tobias remet le LN en `geprueft` | `ln` | `LnManagementView.jsx:361` « ✓ Akzeptieren » | `lnManagementRepository` | EXISTE |

---

### S07 — Stundenzettel und AZK: was der Monat mitnimmt · NON JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Irina ouvre `Lohn > Nachweis` pour `2026-09` | `lohnauto` (roles.js:236) | `LohnBereich.jsx:1346` onglet « Nachweis » → `NachweisTab` (l.1364) | `nachweisMonat()` | EXISTE |
| L'AZK affiche Soll 80,00 · Ist 108,67 · +28,67 h, avec le report d'août (+4,50) ⇒ +33,17 | idem | `NachweisTab.jsx:276` champ « AZK Vormonat (h) », l.282 chip « automatisch » ; journal AZK l.221 | `azkJournalFuer()` | EXISTE |
| Ali Vollzeit 168 h ⇒ **−6,00 h** : le compte descend | idem | même tableau AZK | `azkJournalFuer()` | EXISTE |
| Piotr : 54,00 h **et** 0,00 € (aucun taux) — deux faits | `lohnauto` | `LohnBereich.jsx` MonatTab, chip « ohne Satz » (l.~541) | `berechneLohnMonat` | EXISTE |
| **Anja (verwaltung) signale la double appartenance Büro/Baustelle du 22.09 de Sabine** | `Büro` | `LohnBereich.jsx:1348` onglet « Büro » → `BueroTab` — mais `verwaltung` n'a **pas** la vue `lohnauto` (roles.js:221) | `bueroMonat()` | **PARTIEL** — l'écran existe, pas pour ce rôle |
| **Irina génère les 7 Stundenzettel PDF et les dépose au `Postfach` de chaque Personalakte** | `lohnauto` | `NachweisTab.jsx:259` « ⬇ PDF (Vorlage) » : **UN** PDF, pour **UN** Mitarbeiter choisi (l.266) ; aucun bouton de lot, aucun dépôt dans une Personalakte | téléchargement local | **PARTIEL** |
| **Marek reçoit sa cloche « Stundenzettel September bereit »** | vue MA | **aucun émetteur** : le bouton PDF de `NachweisTab.jsx:251-259` n'appelle pas `notificationsRepository` | `notificationsRepository` sans appelant ici | **MANQUE** |

---

### S08 — Der Mann ohne Satz und der Funktionszusatz · JOUABLE AVEC RESERVE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Irina lance le `Prüfassistent` sur `2026-09` ; il lève « Piotr Kowal · 54,00 h · 0,00 € · kein Stundensatz » | `lohnauto` | `LohnBereich.jsx:418` `<PruefassistentPanel …/>` ; chip « ohne Satz » l.~541 | `pruefassistent.js` | EXISTE |
| Elle vérifie Marek : 15,00 hérité + Funktionszusatz 1,50 ⇒ 16,50 — **l'écran dit `geerbt` / `eigen`** | `Stammdaten` / `Stundenlöhne` | `LohnSaetze` (App.jsx:6540) : la ligne « n× eigen » (App.jsx:6674-6678) et la colonne ± par Mitarbeiter ; **le mot `geerbt` n'existe nulle part dans le dépôt** | `setStammdaten` (`sd.loehne`) | **PARTIEL** |
| Elle vérifie que le 1,50 € ne fuit pas vers Ali ni Elena | idem | même tableau, ligne « n× eigen » par code | — | EXISTE |
| **Anja saisit 15,00 €/h avec date d'effet 01.09.2026** | `stamm` (roles.js:221) | `LohnSaetze`, section « STUNDENLÖHNE (BRUTTO €/H) » (App.jsx:6686) : champ `std` — **aucun champ de date d'effet** dans tout le module | `setStammdaten` | **PARTIEL** |
| Le Lohn-Monat se recalcule : 54,00 × 15,00 = 810,00 € | `lohnauto` | MonatTab, tableau (LohnBereich.jsx:~505-530) | `berechneLohnMonat()` | EXISTE |
| **Nadine (einsatzleiter) tente le même champ : refus qui NOMME le droit manquant** | — | l'einsatzleiter n'a ni `stamm` ni `loehne` (roles.js:161) : le menu n'apparaît pas, il n'y a **aucun refus nommé** | `schreibRechteFehler` non appelée ici | **PARTIEL** |
| Frau Josan regarde le `Zahlen-Cockpit` | `gfcockpit` (roles.js:145) | `GfCockpit` (routé App.jsx:2229) | `buildGeld` | EXISTE |

Réserves : le taux n'a pas de date d'effet ; la provenance n'est nommée qu'à moitié (`eigen` sans `geerbt`) ; le refus opposé à l'einsatzleiter est une absence de menu, pas un message qui nomme le droit.

---

### S09 — Der Cent des Sonntagsabends · JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Irina ouvre la fiche d'Elena dans `Lohn-Monat 2026-09` | `lohnauto` | `LohnBereich.jsx:1344` onglet « Lohn-Monat » ; navigation de mois l.427-430 (‹ / ›) | `berechneLohnMonat()` | EXISTE |
| Le décompte s'ouvre : Grundlohn 87,75 · Sonntagszuschlag · Nachtzuschlag | idem | `FragmentRow` (LohnBereich.jsx:~540) — clic sur la ligne, détail des Zuschläge | `lohnEinsatz()` | EXISTE |
| Mois d'Elena : 69,50 h, Grundlohn 938,25, Zuschläge 47,25, Brutto 985,50 | idem | tableau du mois, colonnes Netto h / Grundlohn / Zuschläge / Brutto (LohnBereich.jsx:~505-512) | `berechneLohnMonat()` | EXISTE |
| Régime d'arrondi « Auszahlung auf ganze Euro » + ligne `2001 Rundung` = +0,49 | `Konditionen` | `LohnBereich.jsx:1352` onglet « Konditionen » → `KonditionenTab` (l.921) ; colonne Auszahlung l.~514 | `normLohnKonfig` / `datevZeilen()` | EXISTE |
| Ionut, contrat **ohne Zuschläge** : 97,50 € et aucune ligne 8100/8101 | `stamm` puis `lohnauto` | Vertragsart réglée dans `LohnSaetze` (App.jsx:6606 `setMa`) ; l'absence se lit dans le détail de sa ligne | `lohnEinsatz()` | EXISTE |
| Export DATEV / CSV / Excel / PDF, tous à 985,50 / 986,00 | `lohnauto` | `LohnBereich.jsx:431-434` : « PDF », « Excel », « CSV », « DATEV » | `csvDatev()`, `csvMonat()` | EXISTE |
| Dr. Feld lit le coût horaire moyen du chantier de nuit | `rentab` (roles.js:180) | `StatistikBereich.jsx:634` « RENTABILITÄT JE BAUSTELLE » | `buildGeld` / `state:statistik` | EXISTE |

---

### S10 — Der Vorschuss, der im September geschnitten wird · NON JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Hasan (`tr`) dépose `Vorschuss` 300,00 €, motif « Miete », **souhait de coupe : mois 2026-09** | vue MA `Anträge` | `MaSonstigeAntraege.jsx:143` « Betrag », l.160 « Grund / Wunsch », l.171 « Antrag senden » — **aucun champ de mois de coupe** | `sonstigeAntraegeRepository.antragStellen` (l.119) | **PARTIEL** |
| Il reclique : un seul Antrag | — | garde dans le repository (`antragFehler`, `antraege/logic.js:236`) | idem | EXISTE |
| **Nadine voit la demande et la TRANSMET à la direction** | `Anträge` (roles.js:161) | `SonstigeAntraegeBereich.jsx:108` affiche « ⏳ Entscheidung: Geschäftsführung / Teamleiter » — **aucun bouton « weiterleiten »** ; la demande est simplement visible aux décideurs | `antragBearbeiten` | **PARTIEL** |
| Frau Josan accorde : statut `bewilligt`, 300,00 € | `antr` (roles.js:145) | `SonstigeAntraegeBereich.jsx:99` « ✓ Genehmigen » | `antragBearbeiten` | EXISTE |
| **La caisse verse ; Anja note le versement dans la Personalakte** | — | **aucun écran** : ni caisse, ni versement, ni Personalakte qui les porte (`VerwaltungBereich.jsx` n'a que Dokumente/Schulungen/Urlaub/Kosten/PSA/medizinisch) | — | **MANQUE** |
| Irina ouvre `Lohn > Abzüge` : le Vorschuss est candidat au mois, elle le coupe `✂ ABGEZOGEN · 2026-09` | `lohnauto` | `LohnBereich.jsx:1350` onglet « Abzüge » → `LohnabzuegeTab.jsx:251` « ✂ am 15. abgezogen » / l.268 « ✂ abziehen » (coupe partielle l.267) | `sonstigeAntraegeRepository.vorschussAbziehen` (l.179) | EXISTE |
| Hasan : Brutto 648,00 − 300,00 = 348,00 €, pas de ligne `2001` | `lohnauto` | MonatTab, colonnes Abzüge / Auszahlung (LohnBereich.jsx:~513) | `mitAbzuegen()` | EXISTE |
| Irina tente une seconde coupe : refus | idem | le bouton disparaît une fois `abgezogen` ; la porte rejette | `vorschussAbziehen` | EXISTE |

---

### S11 — Der Tankbeleg, der zur Lohnart 2000 wird · NON JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Piotr photographie le ticket et dépose `TB-…` via le **Stepper KraftstoffAnfrage** (station, montant, km, véhicule) | vue MA `Kraftstoff` | `KraftstoffAnfrage.jsx:342` « Wofür brauchst du Kraftstoff? », l.346 « Schicht », l.224 pièces jointes, l.301 « Anfrage gesendet » ; garde §4 l.193 (« erst bestätigen ») | `kraftstoffRepository` | EXISTE |
| Réseau perdu, le dépôt part en file et remonte 88 min plus tard | — | `src/lib/storage.js:405` — aucune surface | `storage` | **PARTIEL** |
| Murat ouvre `Kraftstoff > Anfragen`, rapproche la Schicht, **plafond de la semaine 41,84 €** | `fuel` (roles.js:203) | `KraftstoffLeitstand.jsx` → `LeitstandAnfragen` ; le « plafond » n'est pas un champ : c'est l'écart entre `Vorschlag` et `Gesendet` (`KraftstoffAbweichungen.jsx:55-57`) | `kraftstoffRepository` | **PARTIEL** |
| Il confirme la `Rückzahlung` de 47,63 € **pour le mois 2026-09** | `fuel` | `LeitstandRueckzahlungen.jsx:71` « ↩ Rückzahlung anfordern », l.96 « ⚖ Mit Lohn aufgerechnet » — **aucun champ de mois** | `kraftstoffRepository` | **PARTIEL** |
| **Murat bascule `fuelModus` `tag` → `woche` pendant l'analyse** | — | **aucun réglage** : `fuelModus` est **dérivé** dans `src/lib/geld.js:288-326` et seulement *affiché* (`GfCockpit.jsx:51`) | — | **MANQUE** |
| Dirk vérifie que `H-JS 412` porte la dépense en `Kfz-Kosten` et que le TÜV 30.11 n'alerte pas | `fzkosten` / `fzwartung` (roles.js:211) | `FuhrparkBereich` (routé App.jsx:2211) | `fuhrparkRepository` | EXISTE |
| Irina retrouve les 47,63 € dans `Lohn > Abzüge` | `lohnauto` | `LohnBereich.jsx:419` (`kraftstoff={kraftstoffOffen}` au Prüfassistent) + onglet Abzüge l.1350 | `abzuegeJeMitarbeiter()` | EXISTE |
| Frau Josan lit le `Kraftstoff-Bericht` | `fuel` (roles.js:145) | `LeitstandBericht` (segment du `KraftstoffLeitstand`) | `kraftstoffRepository` | EXISTE |

---

### S12 — Die Klaerung, die die Freigabe anhaelt · JOUABLE AVEC RESERVE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Irina ouvre une **Lohn-Klärung** : destinataire einsatzleiter, question, **délai 05.10** | `lohnauto` | `LohnBereich.jsx:1351` onglet « Klärung » → `KlaerungTab.jsx:109-122` : Mitarbeiter, Schicht, « Grund », « ⚖ Fall anlegen » — **aucun champ de délai** | `lohnKlaerungRepository` | **PARTIEL** |
| Elle tente `Monatsabschluss > Abschliessen` : refus, le point « Lohn-Klärungen erledigt » porte `offen: 1` | `lohnauto` (bas de l'onglet Lohn-Monat) | `MonatsAbschluss.jsx:130-148` (les points, avec `→` cliquable), l.156 « 🔒 Monat schließen » désactivé, l.159 « 🔒 Trotzdem schließen » | `abschlussPruefung()` / `abschlussRepository.schliessen` | EXISTE |
| Elle tente l'export DATEV : possible mais **mention `vorläufig`** | `Lohn-Monat` (`lohnmonat`, roles.js:236) | App.jsx:8276-8278 `vermerkFuerExport()` + `VERMERK_SPALTEN` (App.jsx:8307) — **seulement dans `LohnMonatView`** ; le DATEV de `LohnBereich.jsx:434` ne porte aucun vermerk | `abschlussVermerk()` (abschluss/logic.js:346) | **PARTIEL** — deux portes d'export, une seule dit `vorläufig` |
| Nadine répond et **joint le mail** | `durchfuehrung` | `DurchfuehrungBoard.jsx:360-386` « KLÄRUNGEN DES LOHNBÜROS » → textarea l.375, « Antworten » l.382 — **aucune pièce jointe** (celle du LN-Management existe : `LnManagementView.jsx:442`) | `lohnKlaerungRepository.antworten` (l.378) | **PARTIEL** |
| Irina lit, valide, met le cas `für Lohn freigegeben` | `lohnauto` | `KlaerungTab.jsx:179` « ✔ geklärt », l.189 « 💶 für Lohn freigeben » | `lohnKlaerungRepository` | EXISTE |
| Le point passe à `offen: 0`, le mois devient `bereit` | idem | `MonatsAbschluss.jsx:117` chip « bereit » | `abschlussPruefung()` | EXISTE |
| Frau Josan est notifiée que septembre est prêt | — | aucun émetteur de notification n'est branché sur `bereit` | `notificationsRepository` | **PARTIEL** |
| Tobias vérifie que le LN ne réclame pas de justificatif pour un `Ausfall bezahlt` (mais pour un `Storniert`, si) | `ln` | `LnManagementView.jsx:312` (chip « ohne LN ») via `istLnPflichtig` ; `src/lib/woche.js:159-183` distingue les statuts | `lnManagementRepository` | EXISTE |

Réserves : la Klärung n'a pas de délai (le bord « überfällig » n'a pas de champ) ; la réponse de l'Einsatzleitung n'accepte pas de pièce jointe ; la mention `vorläufig` ne suit qu'un des deux exports DATEV.

---

### S13 — Ein geschlossener Monat, den man aufbrechen will · NON JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Irina clique `Monatsabschluss abschliessen` ; un Schnappschuss est pris | `lohnauto` | `MonatsAbschluss.jsx:156` « 🔒 Monat schließen » ; photo l.85 (`schnappschuss({monat, lohnRes, pruefung})`) | `abschlussRepository.schliessen` (repository.js:97) | EXISTE |
| **Elle fait le `Lohnabschluss` : les lignes de paie de septembre sont verrouillées** | `Lohn-Monat` | `LohnMonatView` (App.jsx:8272) : case **par MITARBEITER** (`state:lohnabschluss`), qui ne verrouille **aucune** écriture ailleurs | `setLohnAb` (App.jsx:988) | **PARTIEL** |
| **Nadine tente de changer l'heure d'une Schicht du 24.09 : refus « Monat 2026-09 geschlossen »** | `plan` | **aucune garde** : `PlanEdit` (App.jsx:2600) n'appelle jamais `abschlussRepository.istGeschlossen` — la seule occurrence du dépôt dans App.jsx est un COMMENTAIRE (App.jsx:496) | `abschlussRepository.istGeschlossen` (repository.js:199), sans appelant côté plan | **MANQUE** |
| **Elle tente de supprimer un Einsatz du 24.09 : refus, même mot** | `plan` | idem — la suppression (App.jsx:2530 `wm-del`) ne demande rien au verrou | idem | **MANQUE** |
| Elle tente d'écrire une Ist-Zeit sur le 24.09 : refus | `durchfuehrung` | `DurchfuehrungBoard.jsx:486-495` : le mois clos exige un **motif** puis **laisse passer** (« ✓ Korrektur speichern ») ; côté MA (App.jsx:10593) aucune garde du tout | `durchfuehrungRepository` | **PARTIEL** |
| Frau Josan passe le Nachtzuschlag 25 % → 30 % **à partir du 01.10.2026** | `Konditionen` | `LohnBereich.jsx:1352` → `KonditionenTab.jsx` (l.921), section « ZUSCHLÄGE ÜZ · NZ · SZ · FZ » (l.1054) : les % existent, **aucune date d'effet** | `setStammdaten` (`sd.lohnKonfig`) | **PARTIEL** |
| Septembre ne bouge pas d'un centime ; `abweichungZumSchnappschuss` = 0,00 € | `lohnauto` | `MonatsAbschluss.jsx:200-217` (« Der Monat hat sich seit dem Abschluss verändert » / « ✓ Unverändert seit dem Abschluss ») | `abweichungZumSchnappschuss()` | EXISTE |
| le propriétaire (master) rouvre septembre, motif obligatoire, trace | `lohnauto` | `MonatsAbschluss.jsx:226` « Monat wieder öffnen », l.229 champ « Warum … », l.232 « Öffnen » | `abschlussRepository.oeffnen` (repository.js:162) | EXISTE |
| La `chefin` ne doit PAS pouvoir rouvrir | — | `oeffnen` partage la garde de `schliessen` : domaine `abschluss` = master **+ chefin** + lohn (roles.js:695) | `rolleFehler` | **PARTIEL** |
| Il referme ; le nouveau Schnappschuss se compare à l'ancien | idem | `MonatsAbschluss.jsx:156` + l.200-217 | `schnappschuss()` | EXISTE |

---

### S14 — Zwei DATEV-Dateien: das Buero und die Baustelle · JOUABLE AVEC RESERVE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Irina ouvre `Lohn > Büro` pour 2026-09 ; Sabine : Fixgehalt 2 400,00 € pour 158,50 h | `lohnauto` | `LohnBereich.jsx:1348` onglet « Büro » → `BueroTab` (l.1365) | `bueroLohnMonat()` | EXISTE |
| Le 22.09 chantier de Sabine (7,50 h, 105,00 €) n'apparaît qu'une fois de chaque côté | `lohnauto` | `NachweisTab.jsx:292-296` (« Zwei getrennte Nachweise: Baustelle und Büro werden nie zusammengerechnet ») | `nachweisMonat()` / `bueroMonat()` | EXISTE |
| Les 2 jours d'Urlaub sont **inclus** dans le Fixgehalt | `lohnauto` | `BueroTab` (tableau du mois) | `bueroLohnMonat()` | EXISTE |
| Irina fait le **Bueroabschluss** — verrou distinct | `lohnauto` | `BueroTab.jsx:190` et l.494 (« Même geste qu'au Monatsabschluss ») | `state:bueroabschluss` (buero.js:58) | EXISTE |
| Elle exporte **deux** fichiers DATEV (BAUSTELLE + BUERO) | `lohnauto` | `LohnBereich.jsx:434` « DATEV » (Baustelle) ; `BueroTab` (`bueroCsvDatev`) | `csvDatev()` / `bueroCsvDatev()` | EXISTE |
| **Au `Postfach`, un seul exemplaire de chacun** | `postfach` | les exports sont des **téléchargements** (`downloadText`/`ladeCsv`) : rien n'est déposé au Baustellen-Postfach ; le dépôt s'y fait à la main (`BaustellenPostfach.jsx:352`) | `fileindex.js` sans appelant depuis l'export | **PARTIEL** |
| **Murat demande si les 47,63 € apparaissent dans le fichier Büro** | — | `kraftstoff` n'a ni `lohnauto` ni `lohnmonat` (roles.js:203) : aucun écran pour le vérifier | — | **PARTIEL** |

Réserves : les deux DATEV se téléchargent, ils n'atterrissent pas au Postfach ; le Kraftstoff-Manager n'a aucune vue sur le fichier Büro.

---

### S15 — Export unter Beschuss: Loeschung, Konkurrenz, Sprache · NON JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Irina relance l'export DATEV de septembre | `lohnauto` | `LohnBereich.jsx:434` « DATEV » | `csvDatev()` | EXISTE |
| Anja retire Elena Marin (`Mitarbeiter entfernen`), la cascade part | `Stammdaten` (`stamm`, roles.js:221) | App.jsx:9839 boîte « Mitarbeiter entfernen? » + mot `LÖSCHEN` ; trace l.9848 | `mitarbeiterEntfernen` + `verwaltungRepository.mitarbeiterEntfernt` | EXISTE (le récit dit « Verwaltung > Personalakte » ; l'écran réel est `Stammdaten > MITARBEITER`) |
| L'export se termine et contient Elena avec ses 985,50 € | `lohnauto` | même bouton | `csvDatev()` | EXISTE |
| Irina compare l'ancien et le nouveau fichier, identiques au centime | — | deux téléchargements successifs | `csvDatev()` | EXISTE |
| Nadine : Elena en **historique** dans le Wochenplan mais **plus planifiable** | `plan` | `PlanEdit` — la porte de planification exclut (App.jsx:4531 « Diese Mitarbeiter sind nicht frei ») ; l'historique reste dans la grille | `planungsTor` | **PARTIEL** |
| **Irina se voit retirer `lohn.export` en pleine session ; le bouton disparaît sans F5 et l'écran DIT lequel** | — | **aucun domaine `lohn.export`** dans `SCHREIB_BEREICHE` (roles.js:679-756) ; les quatre boutons d'export (`LohnBereich.jsx:431-434`) ne consultent **aucun** droit | `darfSchreiben` jamais appelée ici | **MANQUE** |
| le propriétaire bascule en **Demo-Modus** et refait l'export | `stamm` (roles.js:144) | App.jsx:9925 « 🎭 DEMO-MODUS », l.9929 « Demo-Modus starten? » / l.9928 « beenden » ; barre l.1326-1346 | `sessionStorage josan_demo` (App.jsx:447-448) | EXISTE |
| Elena, session morte, message **dans SA langue** | écran de connexion | `AuthGate.jsx` + `ui.lang` (App.jsx:2101) | `supabase.auth` | **PARTIEL** — le message de session morte n'est pas rendu sur la langue du compte MA |

---

### S16 — Eine Rechnung, eine Baustelle · NON JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| **Tobias (lnb) établit `RE-2026-0912` (11 305,08 €) et l'enregistre dans `rechnreg`** | — | `state:rechnreg` n'est alimenté **que** par l'import du registre (`FinanzenView`, App.jsx:8814 `setRechnreg`) ; `lnb` n'a **pas** la vue `finanzen` (roles.js:238). Aucun écran ne CRÉE une facture | `state:rechnreg` sans écran de saisie pour ce rôle | **MANQUE** |
| Règle « une facture, un chantier » ; il tente d'y rattacher `BS-KETTE-SUED` : **refus** | `ln` | `RechnungAbgleich.jsx:188` « 🏗 Manuell (eine Baustelle) », l.209 « ✓ Rechnung dieser Baustelle zuordnen » — le mode est 1:1, mais **aucun refus nommé** n'existe (les modes A-Nummer/Zeitraum, l.190-246, en couvrent plusieurs) | `rechnungRepository` | **PARTIEL** |
| Dr. Feld ouvre `Rentabilität > BS-KETTE-NORD`, septembre | `rentab` (roles.js:180) | `StatistikBereich.jsx:634` « RENTABILITÄT JE BAUSTELLE », détail l.725 | `buildGeld` / `state:statistik` | EXISTE |
| Clara vérifie que le Nachtrag de 41,54 € n'est compté qu'une fois | `projekte` (roles.js:241) | `ProjekteBereich.jsx:58` (« + … genehmigte Nachträge » dans le budget), l.654 les candidats | `projekteRepository` | EXISTE |
| **Dr. Feld PROPOSE d'imputer 60,00 € à `BS-KETTE-SUED` — proposition, pas décision** | `statzuord` | `StatistikBereich.jsx:348` « Manuell zuordnen » / l.361 « Zuordnen » : c'est une **décision immédiate** (`darfSchreiben("kosten")` = master/chefin/statistiker, roles.js:754). Aucun état « proposé par le Statistiker, en attente de la GF » | `state:rechnungzuordnung` | **PARTIEL** |
| Frau Josan tranche : refus ; la proposition reste tracée comme refusée | `statzuord` (roles.js:145) | `StatistikBereich.jsx:350` « Ablehnen → pauschal », l.352 « Zurücksetzen » | idem | EXISTE |

---

### S17 — Der Ausfall, der Storno und das Defizit · JOUABLE AVEC RESERVE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Nadine passe la Schicht d'Ali en `Ausfallschicht bezahlt` | `plan` | `PlanEdit`, sélecteur de statut ; catalogue `STATUS` (`src/lib/woche.js:159`), couleurs App.jsx:4041 | `updateWeek` + `statusWirkung()` | EXISTE |
| Elle passe celle d'Ionut en `Storniert` | idem | idem (woche.js:159/180) | idem | EXISTE |
| Les deux hommes reçoivent des cloches **différentes** | notification | App.jsx:3662-3699 : `stornoMeldungFaellig` émet une Storno-Meldung ; **aucun émetteur distinct** pour « Ausfall bezahlt · bitte nicht anreisen » | `notificationsRepository` | **PARTIEL** |
| Sven : le matériel du 22.09 revient au `LAG-HANNOVER`, Ausgabe `storniert`, radar 7 j à 0 | `matverfolgung` | `MaterialVerfolgung.jsx:315-322` « Ganze Position stornieren » (mot de confirmation l.322), toast l.354 « Material zurück im Lager » | `materialRepository` + `stornoKaskade` (App.jsx:7664) | EXISTE |
| Rita : la nuit du 21→22 reste occupée, celle du 22→23 se libère | `unterkunft` | `UnterkunftZuordnungen.jsx:185` (bis) / l.162 « ⏹ beenden » | `unterkunftRepository` | **PARTIEL** — on raccourcit une période, on ne libère pas une nuit |
| Bogdan : la FG du 22 est annulée, `H-JS 907` redevient libre | `fahrgemeinschaft` | `FahrgemeinschaftBereich.jsx:286-295` « Fahrt wirklich löschen? » + motif obligatoire ; cascade automatique App.jsx:3588 (`fahrgemeinschaftenRepository.stornoKaskade`) | `fahrgemeinschaftenRepository` | EXISTE |
| Dr. Feld ouvre `Defizit-Analyse` : 148,50 + 18,00 + 0,00 ⇒ 166,50 € | `defizit` (roles.js:180) | `StatistikBereich.jsx:1041` « DEFIZIT — GESAMTÜBERSICHT », l.1047 chips | `state:statistik` | EXISTE |
| Frau Josan demande le total des Ausfälle de septembre | `gfcockpit` / `lohnauto` | chip « Ausfall bez. » par homme (`LohnBereich.jsx:~543`) ; **aucun total mensuel des Ausfälle** dans le Zahlen-Cockpit | `buildGeld` | **PARTIEL** |

Réserves : une seule cloche pour deux vérités ; le lit se libère par période, pas par nuit ; pas de total « Ausfälle du mois » à l'écran de la direction.

---

### S18 — Die Richtigstellung, die nichts loescht (Garde n158) · NON JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Kevin (teamleiter) relit le `Verlauf global` de septembre | `Verlauf (wer hat was getan)` (`verlauf`, roles.js:152) | `VerlaufView` (routé App.jsx:2203) | `logEreignis` / `state:eventlog` | EXISTE |
| Il demande une **Richtigstellung** : la ligne fausse reste, une nouvelle dit avant/après avec auteur et motif | `verlauf` | `VerlaufView.jsx:363` « ✎ Diese Eintragung richtigstellen » ; toast l.192 « die ursprüngliche Zeile bleibt stehen » | `richtigstellungenZu()` / `richtigstellungsArchiv()` | EXISTE |
| **Kevin tente de SUPPRIMER la ligne d'origine : refus** | `verlauf` | **aucun bouton de suppression, donc aucun refus nommé** — le journal est append-only par absence de porte, pas par un mot | — | **PARTIEL** |
| **le propriétaire (master) tente aussi : refus également** | `verlauf` | idem | — | **PARTIEL** |
| Irina vérifie que rien n'a bougé (108,67 h, Brutto inchangé) | `lohnauto` | MonatTab (`LohnBereich.jsx:~505`) — `lohn` n'a pas la vue `verlauf` (roles.js:236), elle vérifie donc par le Lohn, ce qui suffit | `berechneLohnMonat()` | EXISTE |
| Frau Josan exporte le `csvVerlauf` de septembre, les deux lignes dans l'ordre | `verlauf` | `VerlaufView.jsx:244` « ⬇ CSV » (journal global) ; second exemplaire dans `LohnBereich.jsx:732` (`csvVerlauf` du Mitarbeiter-Verlauf) | `csvVerlauf()` (lohn/logic.js:970) | EXISTE |
| **Marek (`pl`) consulte le fil de sa Schicht du 10.09 et voit un marqueur `korrigiert` qu'il peut ouvrir** | vue MA | **aucun écran** : `MaChatSchichten.jsx` et `MaPlan` ne lisent ni `state:eventlog` ni les Richtigstellungen ; aucun marqueur `korrigiert` côté Mitarbeiter | `richtigstellungenZu()` sans lecteur MA | **MANQUE** |
| Nadine est prévenue qu'on a corrigé son nom | — | `VerlaufView.jsx:192` ne notifie personne | `notificationsRepository` | **PARTIEL** |

---

### S19 — Das entzogene Recht mitten in der Lohnwoche · NON JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| **le propriétaire ouvre `Datencenter > Zugänge` et retire à Irina `lohn.abzuege`** | `Stammdaten` (pas Datencenter) | l'écran des droits existe : `Stammdaten` → « 🔑 SCHREIBRECHTE — WER DARF IN WELCHEM BEREICH SCHREIBEN » (App.jsx:10001-10018, cases par rôle, bouton « Standard » l.10018) — mais **(a)** il vit dans `stamm`, pas au Datencenter ; **(b)** il règle des **RÔLES**, jamais une personne (« Irina ») ; **(c)** `lohn.abzuege` **n'est pas un domaine** de `SCHREIB_BEREICHE` (roles.js:679-756 : plan, material, fuhrpark, bestaetigung, durchfuehrung, nachtrag, nachtrag_entscheiden, abschluss, buero, kraftstoff, unterkunft, fahrgemeinschaft, dateien, kosten, entscheidung) | `rechteSetzen` (App.jsx:9752) | **MANQUE** |
| **La session vivante d'Irina perd l'écriture : champs grisés, bouton `Abziehen` retiré, message qui NOMME le droit** | `lohnauto` | `LohnabzuegeTab.jsx` ne contient **aucun** appel à `darfSchreiben` (0 occurrence) ; les boutons l.251 et l.268 sont inconditionnels | — | **MANQUE** |
| Elle tente quand même la coupe : refus **côté serveur aussi** | — | `sonstigeAntraegeRepository.vorschussAbziehen` (LohnabzuegeTab.jsx:179) ne reçoit ni rôle ni matrice de droits | `vorschussAbziehen` | **MANQUE** |
| Elle garde la **lecture** : Lohn-Monat, Nachweise, exports restent visibles | `lohnauto`, `lohnmonat` | roles.js:236 | — | EXISTE |
| Anja (verwaltung) n'a jamais eu ce droit : **son écran est identique à celui d'Irina** | — | `verwaltung` n'a ni `lohnauto` ni `lohnmonat` (roles.js:221) : elle ne voit **rien**, pas « la même chose » | — | **PARTIEL** |
| **Kevin (teamleiter) demande un Vorschuss POUR Hasan, routé vers la direction** | — | **aucun écran** : `antragStellen` n'a **qu'un** appelant, `MaSonstigeAntraege.jsx:119` — l'écran du salarié. Aucun profil Dispo ne dépose une demande au nom d'un homme | `sonstigeAntraegeRepository.antragStellen` | **MANQUE** |
| le propriétaire rend le droit ; la session d'Irina retrouve l'écriture sans déconnexion | `stamm` | même écran qu'à l'acte 1 — donc même manque | `rechteSetzen` | **MANQUE** |
| Hasan (`tr`) ne voit rien changer | vue MA | étanchéité par `ansichtenVon` (roles.js:256) | — | EXISTE |

---

### S20 — Die Schicht auf der Monatsgrenze (30.09 → 01.10) · NON JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Nadine planifie la Nachtschicht 21:00 → 05:00, Pause 01:00–01:30 | `plan` | `PlanEdit` (App.jsx:2600), cellules `uhrzeit` / `pause` | `updateWeek` | EXISTE |
| Bogdan confirme `FG-2026-0930-NACHT`, conducteur Ali (permis valide), `H-JS 412` | `fahrgemeinschaft` | `FgVorschlaege.jsx:219/227` « ✓ Bestätigen » ; garde permis `FahrgemeinschaftBereich.jsx:177` | `fahrgemeinschaftenRepository` | EXISTE |
| Ali fait le plein 62,00 €, Beleg déposé **hors ligne** | vue MA `Kraftstoff` | `KraftstoffAnfrage.jsx:342`+ (Stepper) ; la file est dans `src/lib/storage.js:405`, sans écran | `kraftstoffRepository` | **PARTIEL** |
| Marek saisit ses Ist 21:00–05:20 sur le téléphone | vue MA | « Zeiten erfassen » (App.jsx:10878), `saveIst` (App.jsx:10593) | `state:ist` | EXISTE |
| Irina : la Schicht apparaît dans **les deux** Lohn-Monate, chacun avec sa part | `lohnauto` | `LohnBereich.jsx:427-430` (sélecteur ‹ / › de mois) ; répartition par `lohnZeitraum()` | `berechneLohnMonat()` | EXISTE |
| **Septembre est clos : la correction de Marek (+0:33) doit ouvrir une Klärung ou aller en octobre, JAMAIS modifier septembre en silence** | — | **aucune garde** : `saveIst` (App.jsx:10593) écrit `state:ist` sans consulter `abschlussRepository.istGeschlossen` (repository.js:199) et sans aiguillage vers `lohnKlaerungRepository`. Seul `DurchfuehrungBoard.jsx:486` demande un motif — et laisse passer | `abschlussRepository.istGeschlossen`, `lohnKlaerungRepository` sans écran d'aiguillage | **MANQUE** |
| Frau Josan lit le `Zahlen-Cockpit` : la nuit une fois en septembre, une fois en octobre | `gfcockpit` | `GfCockpit` (routé App.jsx:2229) | `buildGeld` | EXISTE |

---

## Ce que l'audit dit en une phrase

Les **calculs** de la maison sont presque tous joignables ; ce qui manque, ce sont les **gestes**. Cinq trous reviennent d'un scénario à l'autre :
1. **Le verrou du mois n'a pas de porte côté plan** — `istGeschlossen` existe et le Wochenplan ne la lit jamais (S13, S20).
2. **Les droits d'écriture ne couvrent ni les Abzüge ni l'export**, et l'écran qui les règle est par RÔLE, dans les Stammdaten (S15, S19).
3. **Le journal des personnes n'a pas d'écran** : ni Personalakte qui porte les faits, ni marqueur de correction côté Mitarbeiter (S02, S10, S18).
4. **Les documents se téléversent, ils ne se fabriquent pas** : ni LN PDF depuis une Vorlage, ni Stundenzettel en lot, ni dépôt automatique au Postfach (S06, S07, S14).
5. **Aucun profil Dispo ne peut agir au nom d'un homme** — un seul appelant pour `antragStellen`, et aucun retrait de confirmation à la journée (S03, S19).

---

> **AUDITEUR 2 (Opus) — S21 à S40 — LES ÉCRANS EXISTENT-ILS ?**
> Lecture seule de `C:/Users/wilfr/josan-app`. Aucune écriture, aucun git, aucun réseau.
>
> **Le socle mesuré une fois, valable pour les vingt** :
> · les vues d'un profil = `DISPO_ALLOW` (`src/lib/roles.js:136`–`253`) lue par `ansichtenVon` (`src/lib/roles.js:256`) ;
> · le menu latéral = `NAVG` (`src/legacy/App.jsx:1495`–`1534`), filtré par `allow` (`src/legacy/App.jsx:1789`) ;
> · le routage des écrans = le bloc `view==="…"` (`src/legacy/App.jsx:2125`–`2254`) ;
> · les droits d'écriture = `SCHREIB_BEREICHE` (`src/lib/roles.js:679`–`758`), `darfSchreiben` (`src/lib/roles.js:776`), surcharge par `stammdaten.schreibrechte`.
>
> **TROIS DÉFAUTS DE STRUCTURE, trouvés à la source, qui pèsent sur plusieurs scénarios :**
> **(A)** `rechteDienst.darf(bereich, drole)` est appelé **sans le troisième argument** (les surcharges) par quatre écrans : `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx:76`, `src/modules/durchfuehrung/components/DurchfuehrungBoard.jsx:80`, `src/modules/durchfuehrung/components/PraesenzKontrolle.jsx:33`, `src/modules/projekte/components/ProjekteBereich.jsx:88` et `:91`. Et l'hôte ne leur passe pas `schreibRechte` (`src/legacy/App.jsx:2137`, `:2140`). **Une surcharge écrite dans l'écran Schreibrechte n'a donc AUCUN effet sur ces quatre écrans.**
> **(B)** L'écran qui règle les droits (`SCHREIBRECHTE`, `src/legacy/App.jsx:10002`) et celui qui règle le régime documentaire (`NACHWEISE — SPERRREGEL`, `src/legacy/App.jsx:9984`) vivent tous deux **dans `Stammdaten`** (vue `stamm`) sous la garde `DARF_RECHTE_AENDERN` (`src/lib/roles.js:759` = master · chefin · teamleiter). Or **`teamleiter` n'a pas la vue `stamm`** (`src/lib/roles.js:~150`) : il a le droit et pas la porte. Et **`verwaltung` a la vue `stamm` mais pas le droit** : celle à qui le métier du régime documentaire appartient ne peut pas le basculer.
> **(C)** Il n'existe **aucun bouton de « Lohn-Freigabe » par salarié**. Le cadenas s'affiche (`src/modules/lohn/components/LohnBereich.jsx:468`), les champs `freigegebenVon`/`freigabeTs` existent (`src/modules/lohn/repository.js:155`,`165`,`176`) mais ne sont écrits **que par la graine de démo** ; aucun écran ne les met.

---

### S21 — Der neue Mann : von der Stammdaten bis zur ersten Schicht · JOUABLE AVEC RÉSERVE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| master crée Elena Popa dans *Datencenter → Stammdaten → Mitarbeiter* | `stamm` — « Stammdaten » (`App.jsx:1530`) ; master ✓ | `Stammdaten` (`App.jsx:9727`) · section `MITARBEITER` (`App.jsx:10020`) · bouton **`+ Mitarbeiter`** (`App.jsx:10034`) → `add()` (`App.jsx:9824`) | `setStammdaten` + `logEreignis(mitarbeiter_angelegt)` (`App.jsx:9830`) | EXISTE |
| … avec Vertragsart Vollzeit, Steuerklasse I, Grundlohn 15,50 € | `stamm` / `loehne` | `LohnSaetze` (`App.jsx:6540`), monté dans Stammdaten (`App.jsx:10042`) · `select` Vertragsart (`App.jsx:6717`), `select` Steuerklasse (`App.jsx:6726`), `setLohnSatz` (`App.jsx:6595`) | `stammdaten.loehne[id]` | EXISTE |
| … avec langue **ro** | — | aucun champ « Sprache » dans `Stammdaten` ; la langue ne s'écrit que **par le salarié lui-même** (`App.jsx:11454`, `App.jsx:10201`) | `setStammdaten(mitarbeiter[].sprache)` | PARTIEL |
| … Funktion **100 SI** | `dokumente` — « Dokumente & Scheine » | `VerwaltungBereich` › `DokumenteTab` · « ✎ bearbeiten » des Funktionen (`VerwaltungBereich.jsx:418`), champ (`:422`), **Speichern** (`:425`) | `vw.funktionenSetzen` | EXISTE |
| EL tente la Schicht 09.09, la porte **refuse en nommant T1/T3 fehlt** | `plan` — « Wochenplan » | `PlanEdit` · pose du nom dans la cellule → `zellenEntscheidung` puis `toast(zellenRefusText(e,tt,dateLabel))` (`App.jsx:3898`) | `darfEingeplantWerden` / `sperrText` | EXISTE |
| VW dépose T1 puis T3 dans la Personalakte | `dokumente` | `DokumenteTab` · **`＋ Dokument hinzufügen`** (`VerwaltungBereich.jsx:432`), champs Typ/Ausgestellt/Ablauf (`:438`–`:446`), **Speichern** (`:450`) | `vw.dokumentSpeichern` → `verwaltungRepository.dokumentSetzen` | EXISTE |
| … puis les met à **geprüft** l'un après l'autre | `dokumente` | bouton **`✓ geprüft`** (`VerwaltungBereich.jsx:482`) ; `? unklar` (`:483`), `✕ ungültig` (`:484`) | `pruefen()` (`:395`–`:410`) | EXISTE |
| Le compteur *WER IST NICHT PLANBAR* passe 1 → 0 | `dokumente` | tuile **`WER IST NICHT PLANBAR (n)`** (`VerwaltungBereich.jsx:83`), motifs par document (`:92`) | `nichtPlanbar(...)` (`:74`) | EXISTE |
| EL repose la Schicht : acceptée ; Elena reçoit `schicht_zuweisung` | `plan` | même chemin (`App.jsx:3898` ne refuse plus) ; cloche via `schichtZuweisungNotif` (`App.jsx:74`) | `notificationsRepository.sende` | EXISTE |
| Elena confirme sa Schicht en roumain | vue MA, onglet **plan** | `MaPlan` (`App.jsx:10557`) · `SchichtBestaetigung` (`src/modules/bestaetigung/components/SchichtBestaetigung.jsx`) | `bestaetigungRepository` | EXISTE |
| LNB ouvre le LN de B-A2-01, ligne Elena 8,00 h | `ln` — « Leistungsnachweise » ; lnb ✓ | `LnManagementView` (`App.jsx:2181`) | `lnManagementRepository` | EXISTE |
| Verlauf filtré « Elena Popa » | `verlauf` — **master / chefin / teamleiter uniquement** | `VerlaufView` (`App.jsx:2203`) | `logEreignis` | EXISTE |

**Réserves :** la langue d'un Mitarbeiter n'a **aucun champ côté Disposition** — le master ne peut pas créer Elena « en roumain », seul le salarié bascule sa langue (`App.jsx:11454`).

---

### S22 — Die Ablauf-Treppe : 60, 30, 7 Tage · JOUABLE AVEC RÉSERVE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| VW voit l'échéance en tête de *Läuft demnächst ab*, triée par urgence | `dokumente` | tuile **`LÄUFT DEMNÄCHST AB (n)`** (`VerwaltungBereich.jsx:101`–`111`) | `laeuftAbListe(...)` (`:75`) | EXISTE |
| Adem reçoit la cloche `dokument_laeuft_ab` (J-30 wichtig, J-7 kritisch) en turc | cloche (coquille) | `NotificationBell` (`src/modules/notifications/components/NotificationBell.jsx:88`–`99`) ; émission au chargement de la Verwaltung (`VerwaltungBereich.jsx:1456`) | `vw.dokumentAblaufMelden` | EXISTE |
| TL la voit dans son tableau d'escalade | `koord` / `ueberwachung` | `TeamleiterBereich` (`App.jsx:2231`) | `koordination` | EXISTE |
| EL pose Mi 30.09 : accepté ; Do 01.10 : refusé « T1 abgelaufen » | `plan` | `PlanEdit` · `toast(zellenRefusText(...))` (`App.jsx:3898`) ; motif construit par `sperrText` | `darfEingeplantWerden` (date de la **Schicht**) | EXISTE |
| VW dépose le renouvellement (ablaufAm 30.09.2029) et le met `geprueft` ; l'ancien reste | `dokumente` | **`＋ Dokument hinzufügen`** (`VerwaltungBereich.jsx:432`) puis **`✓ geprüft`** (`:482`) ; la liste montre les deux exemplaires (`:456`–`:470`) | `dokumentSetzen` | EXISTE |
| EL repose la Schicht du 01.10 : acceptée | `plan` | idem | idem | EXISTE |
| LOHN ouvre *Lohn-Monat 09/2026* : la Freigabe d'Adem n'est pas bloquée | `lohnauto` › onglet **Lohn-Monat** | `LohnBereich` · bouton `Lohn-Monat` (`LohnBereich.jsx:1344`) ; bandeau cadenas (`:468`) absent | `nichtPlanbar` lue par le module Lohn (`LohnBereich.jsx:35`) | PARTIEL — le **cadenas** se lit ; **la Freigabe elle-même n'a pas de bouton** (défaut C) |
| Bestätigung / Durchführung / FG **inchangés** | `unbest`, `durchfuehrung`, `fahrgemeinschaft` | `UnbestaetigtBoard`, `DurchfuehrungBoard`, `FahrgemeinschaftBereich` (`App.jsx:2137`,`2140`,`2217`) | — | EXISTE |
| Verlauf du dépôt (avant → après) | `verlauf` | `VerlaufView` (`App.jsx:2203`) | `logEreignis` | EXISTE |

**Réserves :** « la Freigabe d'Adem n'est pas bloquée » se **lit** (absence de cadenas) mais ne se **joue** pas : aucun écran n'accorde une Lohn-Freigabe par salarié.

---

### S23 — Gruppenschulung « alle » · JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| VW crée une **Gruppenschulung** destinataire `*` (alle), von/bis, Kosten, statut *offen* | `schulungen` — « Schulungen » ; verwaltung ✓ | `SchulungenTab` · **`＋ Schulung`** (`VerwaltungBereich.jsx:538`), option **`— alle / Gruppenschulung —`** (`:555`), champs Von (`:558`) / Bis (`:560`) / Kosten (`:562`) / Bezahlt (`:564`), **Speichern** (`:573`) | `vw.schulungSpeichern` | EXISTE |
| La cloche part à MA1..MA5, chacun dans sa langue | cloche | `NotificationBell` (`NotificationBell.jsx:88`) | `notificationsRepository.sende` (destinataire `*`) | EXISTE |
| EL tente Wójcik le 21.09 : **refus « in Schulung 21.09–22.09 »** | `plan` | `PlanEdit` · `toast(zellenRefusText(...))` (`App.jsx:3898`) ; code `schulung` repris par l'assistant (`App.jsx:4525`) | `schulungsSperren()` / `inSchulung()` via `darfEingeplantWerden` | EXISTE |
| … double-clic : deux refus, aucune Schicht fantôme | `plan` | même garde ; l'écriture ne part qu'après `e.erlaubt` (`App.jsx:3898`) | idem | EXISTE |
| EL pose Dorian le 23.09 : accepté | `plan` | idem | idem | EXISTE |
| MAT constate 0 ATWS sur 21–22.09 | `material` — « Material » ; material ✓ | `MaterialView` (`App.jsx:2132`) | `useMaterial` | EXISTE |
| FUHR constate aucune Übernahme du fourgon | `fzprotokoll` — « Übergabe-Protokolle » | `FuhrparkBereich` (`App.jsx:2210`) · tableau des protocoles (`FuhrparkBereich.jsx:776`) | `useFuhrpark` | EXISTE |
| TL clôt / VW passe les Kosten à **bezahlt** le 25.09 | `schulungen` | bouton **`⏳ offen — bezahlt?`** (`VerwaltungBereich.jsx:603`–`605`) | `vw.schulungSpeichern({bezahlt})` | EXISTE |
| Statistik : 1 240 € en coût général, 0 € sur B-A2-03 | `statkosten` — « Kostenmodell » ; statistiker ✓ | `StatistikBereich` (`App.jsx:2178`) | `schulungenKosten()` (`VerwaltungBereich.jsx:545`) | EXISTE |
| Verlauf : `schulung_angelegt` · refus ×2 · `schulung_bezahlt` | `verlauf` | `VerlaufView` (`App.jsx:2203`) | `logEreignis` | EXISTE |

---

### S24 — Der abgelaufene Schein sperrt die Lohn-Freigabe · NON JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| LOHN ouvre *Lohn-Monat 09/2026*, voit le cadenas 🔒 nommant **T2** | `lohnauto` › **Lohn-Monat** | `LohnBereich` · bandeau **`🔒 Lohn-Freigabe gesperrt (Dokumente fehlen/abgelaufen/nicht kontrolliert):`** + liste des types (`LohnBereich.jsx:468`–`475`) | `nichtPlanbar` + `verwaltungRepository` (`LohnBereich.jsx:34`–`35`) | EXISTE |
| Elle clique **Freigeben** — refus, deuxième fois, 0 ligne DATEV | — | **aucun bouton « Freigeben » par ligne** dans tout le module Lohn ; `freigegebenVon`/`freigabeTs` (`src/modules/lohn/repository.js:155`,`165`,`176`) ne sont écrits que par la graine de démo | `lohnRepository` n'expose aucune `freigeben()` | **MANQUE** |
| Elle envoie la ligne en **Klärung** avec motif ; cloche chez VW | `lohnauto` › **Klärung** | `KlaerungTab` (`LohnBereich.jsx:1373`) · onglet (`:1351`) | `lohnKlaerungRepository` | EXISTE |
| Dorian dépose sa photo dans le *Baustellen-Postfach* de B-A2-01 | vue MA, onglet **plan/profil** puis `postfach` côté Dispo | `BaustellenPostfach` (`App.jsx:2190`) | `dateien` / `saveFile` | EXISTE |
| VW rattache la photo au type **T2**, ablaufAm 14.09.2029 | `dokumente` | **`＋ Dokument hinzufügen`** (`VerwaltungBereich.jsx:432`) | `dokumentSetzen` | EXISTE |
| … puis **geprüft** ; rien ne se contrôle tout seul après le 401 | `dokumente` | bouton **`✓ geprüft`** (`VerwaltungBereich.jsx:482`), avec `frage` de confirmation pour unklar/ungültig (`:397`) | `pruefen()` (`:395`) | EXISTE |
| Le cadenas tombe ; **la Freigabe est donnée : 2 584,00 €** | — | le bandeau disparaît (`LohnBereich.jsx:468`) mais **l'acte de Freigabe n'a pas d'écran** | — | **MANQUE** |
| Elle exporte **DATEV** / **CSV** | `lohnauto` › Lohn-Monat | boutons **`CSV`** (`LohnBereich.jsx:433`) et **`DATEV`** (`LohnBereich.jsx:434`) | `datev()` (`:343`), `csv()` (`:324`) | EXISTE |
| CHEFIN ferme le **Monatsabschluss 09/2026** | `lohnauto` | `MonatsAbschluss` monté dans `LohnBereich` (`LohnBereich.jsx:534`) · garde `rechteDienst.darf("abschluss", drole, schreibRechte)` (`MonatsAbschluss.jsx:63`) | `abschlussRepository.schliessen` (`MonatsAbschluss.jsx:82`) | EXISTE |
| Tentative sous `einsatzleiter` : refus à l'écran ET au réseau | `lohnauto` en mode suivi | `LohnBereich.jsx:1259` (`nurSuivi = drole === "einsatzleiter"`) masque Monat/Abzüge/Klärung (`:1343`,`:1349`) | `rechteDienst` | EXISTE |

**Acte manquant :** la **Lohn-Freigabe par salarié** (cliquer « Freigeben » sur la ligne Frei, obtenir 2 584,00 €, produire la ligne DATEV de la Freigabe). Le cadenas existe, la Freigabe n'a pas de bouton.

---

### S25 — Urlaub : Antrag am Sonntag, Freigabe am Montag · JOUABLE AVEC RÉSERVE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Ionuț dépose un Urlaubsantrag 14–18.09 depuis son téléphone (ro) | vue MA, onglet **antr** | `MaAntraege` (`App.jsx:11227`) · bouton **`🏖 Urlaub`** (`App.jsx:11272`) → `ANTRAG-MODAL` (`App.jsx:11538`), champs von/bis (`:11558`) | `setAntraege` (state:antraege) | EXISTE |
| Cloche chez EL et VW ; le MA voit sa timeline « Eingereicht » | `antr` + cloche | `Antraege` (`App.jsx:5989`) · groupes `eingereicht → in_pruefung → genehmigt → abgelehnt → storniert` (`App.jsx:6241`) | `notificationsRepository` | EXISTE |
| EL passe en `pruefung` puis **freigegeben** | `antr` — « Anträge » ; einsatzleiter ✓ | `Antraege` · `setStatus(...)` (`App.jsx:6162`) ; refus obligatoirement motivé (`antragAblehnen`, `App.jsx:6155`) | `setAntraege` + `logEreignis(antrag_genehmigt)` | EXISTE |
| EL retire les trois Schichten du plan | `plan` | `PlanEdit` · vidage de cellule (`App.jsx:3903`, `meldeEntfernt`) ; et l'écran d'aide **`EINSATZ FREIGEBEN — GENEHMIGTER URLAUB TRIFFT GEPLANTE SCHICHT`** (`src/modules/abwesenheit/components/AbwesenheitenView.jsx:109`), boutons `freigegeben`/`abgelehnt` (`:139`,`:143`) | `verwaltungRepository.einsatzFreigabeAnfordern` (`App.jsx:6028`) | EXISTE |
| Les trois lignes de *Bestätigung* disparaissent | `unbest` | `UnbestaetigtBoard` (`App.jsx:2137`) | `bestaetigungRepository` | EXISTE |
| VW lit le compteur : genommen 6 → 11, Rest 15 → 10 | `urlaubverw` — « Urlaub » ; verwaltung ✓ | `UrlaubTab` (`VerwaltungBereich.jsx:621`) · section **`URLAUB-VERWALTUNG`** (`:771`) | `urlaubRestAnzeige()` / `urlaubKontoAnzeige()` (`App.jsx:22`) ; décompte par `urlaubGenehmigtWirkung` (`App.jsx:6042`) | EXISTE |
| Seconde demande chevauchante 17–19.09 refusée **avec motif** | `antr` | aucun contrôle de chevauchement à la saisie : `telErfassen` (`App.jsx:6106`) et le modal MA n'appellent pas `belegteTageAusFakten` ; seule la réponse *après coup* dit « Tage schon durch anderen Urlaub gezählt — 0 abgezogen » (`App.jsx:6041`) | `verwaltungRepository.urlaubBuchen` | PARTIEL |
| UK constate que le lit reste attribué | `unterkunft` — « Unterkunft » ; unterkunft ✓ | `UnterkunftBereich` (`App.jsx:2214`) · `UnterkunftZuordnungen.jsx` | `unterkunftRepository` | EXISTE |
| LOHN : 5 jours payés, 448,00 € | `lohnauto` › Lohn-Monat | `MonatTab` (`LohnBereich.jsx:167`) | `lohnVoll` / `buildGeld` | EXISTE |

**Réserves :** le refus d'une demande **chevauchante** n'est pas rendu par un écran ; le système compte 0 jour supplémentaire mais ne refuse pas la demande en nommant la période en conflit.

---

### S26 — Krank um 05:12 : die AU, die Mahnung, die Eskalation · JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Adem déclare **Krank 07–11.09** en turc à 05 h 12 | vue MA, onglet **antr** | `MaAntraege` · bouton **`🤒 Krankmeldung`** (`App.jsx:11273`) → modal (`App.jsx:11538`) | `setAntraege` | EXISTE |
| Hors ligne puis retour : une seule déclaration, horodatage d'origine | coquille PWA | `OfflineLeiste` (`App.jsx:30`), file d'attente `src/modules/pwa` | file liée au compte | EXISTE |
| Cloche `krankmeldung` chez TL et EL | cloche | `NotificationBell` (`NotificationBell.jsx:88`) | `notificationsRepository.sende` | EXISTE |
| EL vide les cinq cases KW37 et repourvoit Ma/Me avec Wójcik | `plan` | `PlanEdit` · pose/retrait de cellule (`App.jsx:3898`–`3910`) | `planungRepository` | EXISTE |
| FG voit FG-A2-01 passer de 3 à 2 têtes, coûts recalculés | `fahrgemeinschaft` ; fahrgemeinschaft ✓ | `FahrgemeinschaftBereich` (`App.jsx:2217`) · `FgStatistik.jsx`, `fahrtKostenTeilen` (`App.jsx:34`) | `fahrgemeinschaftenRepository` | EXISTE |
| Trois étages de relance (J+3 normal, J+7 wichtig, J+14 kritisch) | `abwesenheiten` — « Abwesenheiten » | `AuFehlt` · section **`KRANKMELDUNG OHNE AU-BESCHEINIGUNG`** (`AbwesenheitenView.jsx:247`) ; étage affiché (`:270`) | `krankOhneAU()`, `AU_MAHN_STUFEN` (`AbwesenheitenView.jsx:14`) | EXISTE |
| Escalade J+14 vers **verwaltung ET lohn** | cloches VW + LOHN | `NotificationBell` ; `AU_ESKALATION_EMPFAENGER` (module abwesenheit) | `notificationsRepository` | EXISTE |
| Adem dépose sa AU depuis son téléphone ; VW la rattache ; la relance s'éteint mais la ligne reste | `abwesenheiten` | bouton **`📎 AU nachreichen`** (`AbwesenheitenView.jsx:273`), input fichier (`:277`) → `nachreichen()` (`:212`) ; marque **`🗄 … Mahnung beendet`** (`:270`) | `setAntraege` (écrivain unique, `App.jsx:2158`) | EXISTE |
| Durchführung 08/09.09 : Wójcik anwesend, Kılıç hors liste | `durchfuehrung` | `DurchfuehrungBoard` (`App.jsx:2140`) · `PraesenzKontrolle.jsx` | `durchfuehrung` | EXISTE |
| Unterkunft inchangée, lit 4 occupé | `unterkunft` | `UnterkunftBereich` (`App.jsx:2214`) | `unterkunftRepository` | EXISTE |
| Lohn : 5 jours Lohnfortzahlung 620,00 € | `lohnauto` | `MonatTab` (`LohnBereich.jsx:167`) · `absenzBezahlt` (`LohnBereich.jsx:45`) | `lohnVoll` | EXISTE |

---

### S27 — Übertrag und Verfall : der 30.03 · JOUABLE AVEC RÉSERVE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Trois comptes posés (anspruch/genommen/uebertrag) ; le Minijob dit « je ne sais pas » | `urlaubverw` | `UrlaubTab` (`VerwaltungBereich.jsx:621`) · section **`URLAUB-VERWALTUNG`** (`:771`) | `urlaubAnspruchAnzeige()` / `urlaubRestAnzeige()` (`App.jsx:22`) | EXISTE |
| Adem dépose un Urlaub à cheval 28.12 → 03.01, approuvé | vue MA `antr` + Dispo `antr` | modal MA (`App.jsx:11538`) ; décision `setStatus` (`App.jsx:6162`) | `urlaubGenehmigtWirkung` (`App.jsx:6042`) | EXISTE |
| Passage d'année : `uebertrag = 4`, poche 2027 repliée — **et la LISTE générale l'affiche sans ouvrir la fiche** | `urlaubverw` | `UrlaubTab` — la liste appelle `urlaubKontoAnzeige` (`App.jsx:22`, importé pour cet usage) | `uebertragGueltig()` / `jahresUebergang()` | EXISTE |
| CHEFIN voit le tableau au 29.03 et la cloche `uebertrag_verfaellt_bald` | `urlaubverw` (chefin ✓) + cloche | `UrlaubTab` ; `NotificationBell` (`NotificationBell.jsx:88`) | l'émission de CETTE cloche n'a pas de déclencheur d'écran identifié (le seul déclencheur monté est `dokumentAblaufMelden`, `VerwaltungBereich.jsx:1456`) | PARTIEL |
| Le **Verfall** tombe le 31.03 : report 4 → 0 | `urlaubverw` | affiché par `UrlaubTab` via `uebertragGueltig()` | `verwaltungRepository` | EXISTE |
| LOHN vérifie qu'aucun euro n'est versé | `lohnauto` › Lohn-Monat | `MonatTab` (`LohnBereich.jsx:167`) | `lohnVoll` | EXISTE |
| STAT lit le coût des absences 2026 : inchangé | `statkosten` | `StatistikBereich` (`App.jsx:2178`) | `kostenmodellRechnen` | EXISTE |
| Tentative de correction sous `einsatzleiter` : refus | — | `einsatzleiter` n'a **pas** la vue `urlaubverw` (`roles.js:~185`) → aucune entrée de menu | `darfSchreiben("urlaub", …)` | EXISTE (refus par absence de vue) |
| Verlauf `uebertrag_verfallen` avec avant → après | `verlauf` | `VerlaufView` (`App.jsx:2203`) | `logEreignis` | EXISTE |

**Réserves :** l'avertissement **avant** le Verfall (`uebertrag_verfaellt_bald`, la veille) n'a pas de déclencheur monté dans un écran ; seule l'échéance **documentaire** est déclenchée au chargement de la Verwaltung.

---

### S28 — Schichttausch : zwei Männer, zwei Schichten, ein einziger Griff · JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Grzegorz ouvre *Anträge → Schichttausch* (pl), désigne sa Schicht et Dorian ; statut **`kollege`** | vue MA, onglet **antr** | `MaAntraege` · bouton **`🔄 Schicht-Tausch — Eigener Bereich`** (`App.jsx:11275`) → `MaSonstigeAntraege` (`App.jsx:11266`) | `sonstigeAntraegeRepository.antragStellen` (`repository.js:186`) | EXISTE |
| Seconde soumission refusée : **« Für diese Schicht läuft schon ein Antrag »** | même écran | message exposé par `SCHICHT_HAT_SCHON_ANTRAG` (`repository.js:83`), levé par `antragStellen` et affiché en toast | `antragStellen` | EXISTE |
| Dorian accepte depuis son téléphone → `pruefung` | vue MA `antr` | `MaSonstigeAntraege.jsx` (Zusage du collègue) ; l'attente est dite : **« Wartet auf die Zusage von … »** (`SonstigeAntraegeBereich.jsx:113`) | `tauschKollegeAntwort` (`repository.js:291`) | EXISTE |
| Badge Dispo **SCHICHT-TAUSCH (n offen)** | `antr` | `SonstigeAntraegeBereich` · titre **`SCHICHT-TAUSCH (n offen)`** (`:158`) | `antragOffen()` / `offeneAnzahl()` | EXISTE |
| EL examine — la porte est consultée pour LES DEUX | `antr` | `AntragKarte` · **`👁 In Prüfung nehmen`** (`:94`), **`✓ Genehmigen`** (`:99`) | `antragBearbeiten` (`repository.js:330`) ; `maPlanbar` côté plan | EXISTE |
| EL **genehmigt** puis **tauschUmsetzen** : les deux cases changent ensemble | `antr` + `plan` | bouton **`🔄 Tausch jetzt im Plan eintragen`** (`SonstigeAntraegeBereich.jsx:124`), avec la phrase « Erst dieser Klick ändert den Plan. » (`:125`) ; l'écriture de plan passe par `tauschAnwenden` (`App.jsx:2021`–`2029`) | `tauschUmsetzen` (`repository.js:456`) | EXISTE |
| Deux cloches, deux langues | cloche | `NotificationBell` (`NotificationBell.jsx:88`) | `notificationsRepository` | EXISTE |
| MAT : ATWS reste sur B-A2-03 ; UK : aucun lit ne bouge | `material`, `unterkunft` | `MaterialView` (`App.jsx:2132`), `UnterkunftBereich` (`App.jsx:2214`) | — | EXISTE |
| Les deux confirment leur nouvelle Schicht ; Durchführung les enregistre | vue MA `plan` ; `unbest` ; `durchfuehrung` | `SchichtBestaetigung`, `UnbestaetigtBoard` (`App.jsx:2137`), `DurchfuehrungBoard` (`App.jsx:2140`) | `bestaetigungRepository` | EXISTE |
| Lohn : Zuschlag de nuit chez celui qui l'a faite | `lohnauto` | `MonatTab` (`LohnBereich.jsx:167`) | `ZUSCHLAG_DEF` / `lohnVoll` | EXISTE |
| Concurrence TL/EL : la première décision fait foi | `antr` | `ANTRAG_UEBERGANG` filtre les boutons offerts (`SonstigeAntraegeBereich.jsx:86`,`:94`,`:95`) | `antragBearbeiten` (transitions gardées) | EXISTE |

---

### S29 — Der Tausch, der entfällt · JOUABLE AVEC RÉSERVE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Yusuf dépose le Schichttausch (tr) ; Grzegorz accepte → `pruefung` | vue MA `antr` | `MaSonstigeAntraege` (`App.jsx:11266`), bouton (`App.jsx:11275`) | `antragStellen` / `tauschKollegeAntwort` | EXISTE |
| Badge Dispo **« SCHICHT-TAUSCH (1 offen) »** | `antr` | `SonstigeAntraegeBereich.jsx:158` | `antragOffen()` | EXISTE |
| CHEFIN passe la Schicht du 24.09 en **Storniert** — **le Grund est Pflicht** | `plan` | `PlanEdit` · changement de statut → `frage({titel:"Grund für diesen Status?"})` (`App.jsx:3680`), déclenché par `wirdStorniert` (`App.jsx:3662`,`3678`) | `stornoMeldungFaellig` / `stornoNotifikationen` (`App.jsx:74`) | EXISTE |
| L'Antrag passe à **`entfallen`** avec son motif ; le badge repasse à (0 offen) | `antr` | **aucun appel depuis l'écran du storno** : `sonstigeAntraegeRepository.schichtStorniert` (`src/modules/antraege/repository.js:717`) n'a aucun appelant hors du module. Le passage se fait **au chargement suivant de l'écran Anträge**, via `uebersicht()` → `schichtenAbgleichen()` (`repository.js:878`, `:757`) ; le motif affiché est `a.entfallenGrund` (`SonstigeAntraegeBereich.jsx:72`) | `schichtenAbgleichen` | PARTIEL |
| Les deux hommes notifiés, chacun dans sa langue | cloche | `NotificationBell` (`NotificationBell.jsx:88`) ; envoi dans `antraegeEntfallenLassen` (`repository.js:165`–`172`) | `notificationsRepository` | EXISTE |
| Les notifications antérieures deviennent obsolètes ; TL et MAT informés du storno | cloches | `veralteteSchichtNotifs`, `DISPO_BOXEN_BEI_STORNO` (`App.jsx:74`), branchés au storno de plan | `notificationsRepository` | EXISTE |
| KRAFT vérifie : 0 Anfrage, 0 Beleg | `fuel` — « Kraftstoff » ; kraftstoff ✓ | `KraftstoffFuelView` (`App.jsx:2131`) · `KraftstoffLeitstand.jsx` | `kraftstoff` | EXISTE |
| LNB : le LN ne compte pas ce jour | `ln` | `LnManagementView` (`App.jsx:2181`) | `lnManagementRepository` | EXISTE |
| LOHN : la Schicht `Storniert` ne paie rien | `lohnauto` | `MonatTab` (`LohnBereich.jsx:167`) ; `statusWirkung` (`App.jsx:48`) | `lohnVoll` | EXISTE |
| EL clique « genehmigen » après le storno : refus motivé, `entfallen` terminal | `antr` | les boutons ne sont rendus que pour `beantragt/pruefung/rueckfrage` (`SonstigeAntraegeBereich.jsx:86`) | `ANTRAG_ERLEDIGT` | EXISTE |

**Réserves :** la chute de la demande n'est pas **immédiate** au clic du storno — aucun écran n'appelle `schichtStorniert()` ; elle survient au prochain chargement de l'écran Anträge. Le badge affiché à 16 h 31 reste donc à 1 jusqu'à ce que quelqu'un rouvre *Anträge*.

---

### S30 — Vorschuss : der 15., der schneidet, und die Lohnart 2000 · JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Yusuf demande 300,00 € (tr) avec motif ; statut `beantragt` | vue MA `antr` | `MaAntraege` · bouton **`💶 Vorschuss — Eigener Bereich`** (`App.jsx:11276`) → `MaSonstigeAntraege` (`App.jsx:11266`) ; champ Betrag contrôlé (`App.jsx:11559`) | `antragStellen` (`repository.js:186`) | EXISTE |
| TL met en **`rueckfrage`** — la question est Pflicht | `antr` | bouton **`❔ Rückfrage stellen`**, `disabled` tant que la notiz est vide, avec `title` explicatif (`SonstigeAntraegeBereich.jsx:95`–`:98`) | `antragBearbeiten` | EXISTE |
| Yusuf répond | vue MA `antr` | `MaSonstigeAntraege.jsx` | `antragBearbeiten` | EXISTE |
| CHEFIN accorde 150 + 150 ; échéance **15.09 heure de Berlin** | `antr` | bouton **`✓ Genehmigen`** (`SonstigeAntraegeBereich.jsx:99`) ; montant affiché (`:60`) | `abzugFaelligkeit()` (`logic.js:118`), `naechsteFaelligkeit()` (`:135`) | EXISTE |
| LOHN passe l'Abzug en **`abgezogen`**, Lohnart 2000, −150,00 € | `lohnauto` › **Abzüge** | `LohnabzuegeTab` (`LohnBereich.jsx:1371`), onglet (`:1350`) · `abzugStand` (`LohnabzuegeTab.jsx:117`) | `sonstigeAntraegeRepository.vorschussAbziehen` (`LohnabzuegeTab.jsx:179` → `repository.js:553`) | EXISTE |
| Le **Kraftstoff-Abzug** est une **ligne distincte** | `lohnauto` › Abzüge | `LohnabzuegeTab` alimenté par `useLohnabzuege` du module Kraftstoff (`LohnBereich.jsx:57`) | `kraftstoff/hooks.js` | EXISTE |
| KRAFT : le Beleg marqué `verrechnet 09/2026` | `fuel` | `KraftstoffLeitstand.jsx` · `LeitstandRueckzahlungen.jsx` | `kraftstoff` | EXISTE |
| Le second tiers tombe sur 10/2026 seulement si 09 est clos | `lohnauto` | `MonatsAbschluss` (`LohnBereich.jsx:534`) + `naechsteFaelligkeit()` | `abschlussRepository` | EXISTE |
| Tentative sous `einsatzleiter` : refus | `lohnauto` réduit | `nurSuivi` masque l'onglet Abzüge (`LohnBereich.jsx:1259`,`1349`) | `rechteDienst` | EXISTE |
| Notifications `antrag_rueckfrage` / `antrag_genehmigt` / `vorschuss_abgezogen` en turc | cloche | `NotificationBell` (`NotificationBell.jsx:88`) | `notificationsRepository` | EXISTE |
| Verlauf `vorschuss_genehmigt` / `vorschuss_abgezogen` | `verlauf` | `VerlaufView` (`App.jsx:2203`) | `logEreignis` | EXISTE |

---

### S31 — Ein Recht wird entzogen, während die Sitzung lebt · JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| EL a le *Wochenplan KW39* ouvert, brouillon non enregistré | `plan` | `PlanEdit` (`App.jsx:2127`) | `planungRepository` | EXISTE |
| CHEFIN ouvre *Rôles & droits → Schreibrechte → Einsatztabelle (plan)* et retire `einsatzleiter` | `stamm` — « Stammdaten » ; chefin ✓ | section **`🔑 SCHREIBRECHTE — WER DARF IN WELCHEM BEREICH SCHREIBEN`** (`App.jsx:10002`) · une case à cocher par rôle et par domaine (`App.jsx:10015`) | `rechteSetzen` (`App.jsx:9754`) → `stammdaten.schreibrechte` | EXISTE |
| Retirer `chefin` refusé : **« Diese Profile behalten ihr Schreibrecht: … »** | même écran | case `disabled={unentziehbar(b).includes(r)}` (`App.jsx:10015`) + validateur `schreibRechteFehler` avant écriture (`App.jsx:9755`) | `unentziehbar()` (`roles.js:799`) | EXISTE |
| Liste vide refusée : **« Mindestens eine Rolle wählen … »** | même écran | `rechteSetzen` : `if(fehler){toast(tt(fehler),"warn");return;}` (`App.jsx:9755`) | `schreibRechteFehler()` (`roles.js:805`) | EXISTE |
| EL clique **Speichern** : refus à l'écran, brouillon conservé | `plan` | `PlanEdit` gèle l'écriture : `const nurLesen=!darfSchreiben("plan",drole,schreibRechte)` (`App.jsx:2908`), `schreibRechte` lu dans les Stammdaten (`App.jsx:2907`) | `darfSchreiben` (`roles.js:776`) | EXISTE |
| TL enregistre le même brouillon sans difficulté | `plan` (teamleiter ✓) | même garde, `teamleiter` reste dans la liste | idem | EXISTE |
| MAT écrit dans *Material* : inchangé | `material` | `MaterialView` (`App.jsx:2132`) ; domaine `material` non touché (`roles.js:531`) | `MATERIAL_SCHREIBT` | EXISTE |
| CHEFIN tente de se retirer du domaine `abschluss` : refus identique | `stamm` | même case `disabled` (`App.jsx:10015`) ; `unentziehbar("abschluss")` | `unentziehbar()` | EXISTE |
| MASTER remet `einsatzleiter` ; **F5** et EL peut de nouveau écrire | `stamm` puis `plan` | case décochée/recochée (`App.jsx:10015`) ; bouton **`Standard`** qui efface la surcharge (`App.jsx:10021`) | `rechteStandard` (`App.jsx:9765`) | EXISTE |
| Cloche `schreibrecht_geaendert` vers le profil touché | cloche | `rechtEntzogenNotif` (`App.jsx:74`), calcul des domaines perdus (`App.jsx:9490`–`9497`) | `notificationsRepository` | EXISTE |
| Verlauf `schreibrechte_geaendert` avec avant → après | `verlauf` | `rechteSpur` (`App.jsx:9750`) | `logEreignis` | EXISTE |

---

### S32 — KEIN_PROFIL : der Unbekannte an der Tür · JOUABLE AVEC RÉSERVE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Un accès inconnu s'authentifie via AuthGate | écran de connexion | `src/AuthGate.jsx` | `supabase` | EXISTE |
| L'app l'envoie sur **`konto`** et y affiche **`KEIN_PROFIL_TEXT`** | `konto` — « Mein Konto » | `KontoView` (`App.jsx:9319`) · bandeau `role="alert"` **`🔑 {tt(KEIN_PROFIL_TEXT)}`** (`App.jsx:9512`) | `startAnsicht(KEIN_PROFIL)→"konto"` (`roles.js:317`), `ansichtenVon`→`[]` (`roles.js:256`) | EXISTE |
| Aucune entrée d'écriture au menu | menu | `NAV` filtré par `allow` vide (`App.jsx:1789`) | `DISPO_ALLOW` | EXISTE |
| `?role=master` dans l'URL : refus | — | le rôle vient de la session, jamais de l'URL ; `startAnsicht` replie sur `konto` pour tout drole inconnu (`roles.js:318`) | `istProfil()` (`roles.js:254`) | EXISTE |
| MASTER a tout le menu ; `diagnose` reste chez lui seul | tout le menu | `DISPO_ALLOW.master` (`roles.js:139`) ; garde double `view==="diagnose"&&drole==="master"` (`App.jsx:2200`) | — | EXISTE |
| CHEFIN vérifie « voller Zugriff (wie Master) » : Lohn, Abschluss, Kosten, Rôles | `lohnauto`, `stamm`, `kosten`… | `DISPO_ALLOW.chefin` (`roles.js:140`) ; Schreibrechte (`App.jsx:10002`) | — | EXISTE |
| **VW inscrit l'accès inconnu comme `statistiker`** | `konto` › **TEAM & ROLLEN** | `KontoView` · section gardée `isAdmin` (`App.jsx:9540`), select **Rolle** (`App.jsx:9547`), **`Einladen`** (`:9548`), édition multi-rôles (`:9553`–`9560`) — `istAdmin` = **master ou chefin uniquement** (`roles.js:474`) | Edge Function `admin-accounts` (`App.jsx:9877`) | PARTIEL — pas pour `verwaltung` |
| **F5** : l'inconnu obtient le menu Statistiker, ni plus ni moins | menu | `NAV` recalculé sur `ansichtenVon(drole)` (`App.jsx:1789`) | `DISPO_ALLOW.statistiker` (`roles.js:~178`) | EXISTE |
| Le statisticien ne peut pas ouvrir *Personalakte → medizinisch* | — | `medizinisch` absent de `DISPO_ALLOW.statistiker` → aucune entrée de menu, aucun routage (`App.jsx:2226`) | `darfSchreiben` | EXISTE |
| Chat/Anschläge : l'accès apparaît à l'annuaire une seule fois | `showroom` | `ShowroomView` (`App.jsx:9602`) | `dispoEintragFaellig()` (`roles.js:114`) | EXISTE |
| Bascule **Demo-Modus** étanche | `stamm` › `🎭 DEMO-MODUS` | `Stammdaten` · section gardée `isAdmin` (`App.jsx:9925`) | `setDemo` / `globalDemoStatus` | PARTIEL — pas pour `verwaltung` |
| Verlauf `rolle_zugewiesen` avec la personne | `verlauf` | `logEreignis({domaene:"zugaenge", …})` (`App.jsx:9890`) | `logEreignis` | EXISTE |

**Réserves :** l'attribution d'un profil et la bascule Demo sont réservées à `master`/`chefin` (`roles.js:474`) ; la `verwaltung` du récit ne peut pas les jouer.

---

### S33 — Der Austritt : was ein Abgang durch ALLE Module mitnimmt · NON JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| MASTER clique **entfernen** sur la ligne de Grzegorz ; confirmation demandée | `stamm` | `Stammdaten` · bouton `×` de la ligne (`App.jsx:10032`) → `del(i)` (`App.jsx:9838`) avec `frage({titel:"Mitarbeiter entfernen?", wort:"LÖSCHEN"})` (`App.jsx:9839`–`9842`) | `mitarbeiterEntfernen(sd,i)` (`src/lib/stammdaten.js:88`) | EXISTE |
| Son **taux part avec lui**, `verwaisteLohnsaetze()` rend `[]` | `stamm` / `loehne` | `mitarbeiterEntfernen` supprime `loehne[id]` (`src/lib/stammdaten.js:96`–`100`) ; `verwaisteLohnsaetze` importé (`App.jsx:58`) | `stammdaten` | EXISTE |
| Personalakte archivée, documents listés | `dokumente` | `DokumenteTab` (`VerwaltungBereich.jsx:54`) | `verwaltungRepository.mitarbeiterEntfernt` (`App.jsx:9866` → `verwaltung/repository.js:425`) | EXISTE |
| Le **Tausch** tombe en `entfallen` (« Der Mitarbeiter wurde entfernt … ») ; Dorian prévenu (« Kollege entfernt ») | `antr` | motif affiché (`SonstigeAntraegeBereich.jsx:72`) | `sonstigeAntraegeRepository.mitarbeiterEntfernt` appelée par la cascade (`verwaltung/repository.js:478`–`479`) | EXISTE |
| La Freigabe ouverte se clôt en `entfallen`, jamais `abgelehnt` | `abwesenheiten` | `EinsatzFreigaben` (`AbwesenheitenView.jsx:84`) | `freigaben` dans la cascade (`verwaltung/repository.js:483`) | EXISTE |
| **Les trois cases KW40 se vident** | `plan` | **aucun mécanisme** : `mitarbeiterEntfernen` (`src/lib/stammdaten.js:88`–`102`) ne touche que `mitarbeiter` et `loehne` ; aucune porte de cascade vers `state:weeks` ; `del()` (`App.jsx:9838`) n'appelle rien du plan | — | **MANQUE** |
| **FUHR reçoit le fourgon à reprendre** (Rückgabe ouverte) | `fzprotokoll` | l'écran de protocole existe (**`📝 Übergabe / Rückgabe-Protokoll (unterschreiben)`**, `FuhrparkBereich.jsx:980`) mais **rien ne l'ouvre au départ de l'homme** — aucune cascade vers `state:fuhrpark` | — | **MANQUE** |
| **FG voit FG-A2-01 « Fahrer fehlt »** | `fahrgemeinschaft` | `FahrgemeinschaftBereich` (`App.jsx:2217`) ; aucune cascade ne retire le conducteur ni ne pose le statut | — | **MANQUE** |
| **UK libère le lit 7 au 21.09, Miete au prorata** | `unterkunft` | `UnterkunftZuordnungen.jsx` (fin de zuordnung à saisir **à la main**) ; aucune cascade | `unterkunftRepository` | PARTIEL |
| **MAT : 2 Handlampen encore sorties, marquées à traiter** | `material` | `offeneRueckgaben` / `MaterialLage.jsx` (`App.jsx:136`) ; aucune cascade ne marque le Fehlschlag | `material` | PARTIEL |
| LOHN : la ligne orpheline garde son nom et son montant | `lohnauto` › Lohn-Monat | `MonatTab` (`LohnBereich.jsx:167`) | `state:lohn` | EXISTE |
| Cinq cloches, une par responsable | cloche | `NotificationBell` (`NotificationBell.jsx:88`) ; seules celles des Anträge sont émises (`antraege/repository.js:165`) | `notificationsRepository` | PARTIEL |
| Verlauf : une entrée par conséquence | `verlauf` | `logEreignis(mitarbeiter_entfernt)` (`App.jsx:9850`) + traces de la cascade Verwaltung/Anträge | `logEreignis` | PARTIEL |

**Actes manquants :** le vidage des trois cases du plan, l'ouverture de la Rückgabe du véhicule et le marquage « Fahrer fehlt » de la Fahrgemeinschaft n'ont **ni porte ni écran** — le clic « entfernen » ne les déclenche pas, et aucun bouton ne les joue à la main au nom du départ.

---

### S34 — Der Abgang mitten im Monat : die Waisenzeile · JOUABLE AVEC RÉSERVE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| LOHN ouvre *Lohn 09/2026*, trie par nom, trouve la ligne Wójcik | `lohnauto` › **Lohn-Monat** | `MonatTab` (`LohnBereich.jsx:167`) ; champ de recherche par Mitarbeiter (`LohnBereich.jsx:1356`) | `state:lohn` + `buildGeld` | EXISTE |
| La ligne porte le marqueur **« ausgeschieden 21.09.2026 »** | `lohnauto` | aucun libellé « ausgeschieden » dans le module Lohn (recherche sur `LohnBereich.jsx`, `MonatTab`) | — | **MANQUE** |
| Elle ouvre la fiche : champs de saisie **fermés** | `lohnauto` | pas de marque d'homme parti ⇒ pas de `disabled` conditionnel ; les Stundenlöhne se règlent dans `LohnSaetze` (`App.jsx:6540`), qui n'a plus de ligne pour lui (le taux a été supprimé, `stammdaten.js:96`) | — | PARTIEL (fermé par disparition, pas par refus motivé) |
| Elle exporte **DATEV** puis **CSV** : une ligne, pas deux | `lohnauto` › Lohn-Monat | boutons **`CSV`** (`LohnBereich.jsx:433`) et **`DATEV`** (`LohnBereich.jsx:434`) | `csv()` (`:324`), `datev()` (`:343`) | EXISTE |
| Elle tente une correction de taux : refus motivé | `loehne` — « Stundenlöhne » | `LohnSaetzeView` (`App.jsx:6778`) ; la ligne n'existe plus → pas de refus **motivé**, juste une absence | `stammdaten.loehne` | PARTIEL |
| Elle passe la ligne en **Klärung** (+215,00 €), CHEFIN valide | `lohnauto` › **Klärung** | `KlaerungTab` (`LohnBereich.jsx:1373`) · bouton **`💶 für Lohn freigeben`** (`KlaerungTab.jsx:189`) | `lohnKlaerungRepository.freigeben` (`klaerung.js:249`) | EXISTE |
| LNB : le LN de B-A2-03 garde 62,50 h sous son nom | `ln` | `LnManagementView` (`App.jsx:2181`) | `lnManagementRepository` | EXISTE |
| STAT : la Rentabilität inclut Grzegorz | `rentab` — « Rentabilität je Baustelle » | `StatistikBereich` (`App.jsx:2178`) | `buildGeld` | EXISTE |
| PM : le Soll/Ist du projet A-2403 n'a pas perdu 62,50 h | `projekte` — « Projekte & Nachträge » ; projektmanager ✓ | `ProjekteBereich` (`App.jsx:2205`) | `projekte` | EXISTE |
| CHEFIN ferme le **Monatsabschluss 09/2026** | `lohnauto` | `MonatsAbschluss` (`LohnBereich.jsx:534`) · garde `rechteDienst.darf("abschluss", drole, schreibRechte)` (`MonatsAbschluss.jsx:63`), fermeture (`:82`), réouverture avec motif (`:96`) | `abschlussRepository.schliessen` | EXISTE |
| Cloche `lohn_klaerung` vers la Geschäftsführung | cloche | `NotificationBell` (`NotificationBell.jsx:88`) | `lohnKlaerungRepository` | EXISTE |

**Réserves :** la **marque « ausgeschieden »** sur la ligne de paie n'existe nulle part ; le « refus motivé » de correction de taux est en fait une disparition silencieuse de la ligne (le taux est supprimé avec l'homme, `src/lib/stammdaten.js:96`).

---

### S35 — Sonntagabend, 20:40 : die Tür des Plans sagt WARUM · NON JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| EL pose Adem Lu 28.09 : accepté | `plan` | `PlanEdit` · `zellenEntscheidung` (`App.jsx:3896`) | `darfEingeplantWerden` | EXISTE |
| EL pose Ionuț Ma 29.09 : **refusé — « T3 Erste-Hilfe, abgelaufen 12.09.2026 »** | `plan` | `toast(zellenRefusText(e,tt,dateLabel))` (`App.jsx:3898`) ; motif construit par `sperrText` (type + cause + date) | `darfEingeplantWerden` | EXISTE |
| **L'assistant de planification affiche exactement le même motif** | `plan` (panneau des candidats) | bloc **`⛔ Gesperrt: n`** + `sperrText(p.gruende,tt,dateLabel)` par personne (`App.jsx:4527`–`4535`) — même fonction que la porte, par construction | `kandidatenBefund` / `sperrText` | EXISTE |
| **EL bascule le régime sur `auch_fehlend` : refus (droit verwaltung)** | `stamm` | l'einsatzleiter **n'a pas la vue `stamm`** (`roles.js:~183`) ⇒ pas d'entrée de menu : le refus est une absence, pas un message | — | PARTIEL |
| **VW bascule le régime depuis chez elle** | `stamm` (verwaltung ✓) | section **`📋 NACHWEISE — SPERRREGEL FÜR DIE PLANUNG`**, radios `DOKUMENT_REGELN` (`App.jsx:9984`–`9998`) — **rendue seulement si `darfRegelnAendern`** (`App.jsx:9731`), c.-à-d. `DARF_RECHTE_AENDERN` = master · chefin · teamleiter (`roles.js:759`). **`verwaltung` en est exclue** | `setStammdaten({dokumentRegel})` | **MANQUE** |
| Le compteur *Wer ist nicht planbar* passe 1 → 3 puis redescend à 1 | `dokumente` | tuile (`VerwaltungBereich.jsx:83`), motifs `fehlt` / `abgelaufen` / Prüfung (`:92`) | `nichtPlanbar(...)` avec `einstellungen` (`:74`) | EXISTE |
| Écran en **français** : les trois motifs traduits | tout écran | `tt()` appliqué à chaque motif (`VerwaltungBereich.jsx:92` ; `App.jsx:3898` passe `tt` à `zellenRefusText`) | `i18n` | EXISTE |
| Deux cloches `nicht_planbar` vers MA4 et MA5 | cloche | `NotificationBell` (`NotificationBell.jsx:88`) ; aucun déclencheur de cloche au **changement de régime** (le seul monté est `dokumentAblaufMelden`, `VerwaltungBereich.jsx:1456`) | — | PARTIEL |
| FUHR : un permis périmé bloque la **conduite**, pas la Schicht | `fzfuehrerschein` — « Führerscheine » | `FuhrparkBereich` · contrôle séparé (`FuhrparkBereich.jsx:597`) | `fuehrerscheinStatus` (`App.jsx:90`) | EXISTE |
| FG : refus motivé « Führerschein abgelaufen » à la désignation du conducteur | `fahrgemeinschaft` | `FahrgemeinschaftBereich` · `fuehrerscheinPruefen` refuse l'absent comme le périmé (`FahrgemeinschaftBereich.jsx:146`–`169`) | `fahrgemeinschaftenRepository` | EXISTE |
| Verlauf `dokumentregel_geaendert` avant → après | `verlauf` | aucun `logEreignis` sur la bascule du régime (`App.jsx:9989` écrit `setStammdaten` sans trace) | — | **MANQUE** |

**Actes manquants :** la **Verwaltung ne peut pas basculer le régime documentaire** — l'écran existe mais sa garde (`App.jsx:9731`) l'exclut ; et la bascule n'écrit **aucune ligne de Verlauf**.

---

### S36 — Nebenläufigkeit : die Freigabe und die Erfassung in derselben Minute · JOUABLE AVEC RÉSERVE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Adem a déposé un Urlaubsantrag 05–09.10, statut `beantragt` | vue MA `antr` | `MaAntraege` · **`🏖 Urlaub`** (`App.jsx:11272`) | `setAntraege` | EXISTE |
| VW ouvre la **saisie bureau** et saisit le même congé à la main | `antr` — « Anträge » ; verwaltung ✓ | `Antraege` · section **`☎ TELEFONISCH GEMELDET — ABSENZ ERFASSEN`** (`App.jsx:6248`), bouton **`☎ Abwesenheit erfassen`** (`App.jsx:6251`), champs Mitarbeiter/Art/von/bis/Notiz (`App.jsx:6252`–`6265`) | `telErfassen()` (`App.jsx:6106`) | EXISTE |
| EL clique **Freigeben** sur l'Antrag | `antr` | `Antraege` · `setStatus(a.id,"genehmigt")` (`App.jsx:6162`) | `setAntraege` (écrivain unique) | EXISTE |
| VW clique **Speichern** → **refus nommant la période en conflit** | `antr` | `telErfassen` (`App.jsx:6106`) ne contrôle **que** « Mitarbeiter und Datum wählen » (`:6107`) ; aucun appel à `belegteTageAusFakten` / `wirksameUrlaubstage` avant l'écriture ; le seul mot du chevauchement arrive **après coup**, côté compteur : « Tage schon durch anderen Urlaub gezählt — 0 abgezogen » (`App.jsx:6041`) | `verwaltungRepository.urlaubBuchen` | **MANQUE** (le refus motivé) |
| Le compteur d'Adem : genommen 20 → 25, une seule fois | `urlaubverw` | `UrlaubTab` (`VerwaltungBereich.jsx:621`,`771`) | `urlaubGenehmigtWirkung` → `urlaubBuchen` (`App.jsx:6042`) | EXISTE |
| Réessai 05–06.10 refusé (chevauchement partiel) ; 12–13.10 accepté | `antr` | même absence de contrôle (`App.jsx:6106`) | — | **MANQUE** |
| EL clique **Freigeben** une seconde fois : pas de double débit | `antr` | `setStatus` ne rejoue l'effet que si `a.status!=="genehmigt"` (`App.jsx:6216`) | `urlaubGenehmigtWirkung` | EXISTE |
| Cinq cases KW41 vidées une fois | `plan` | `PlanEdit` (`App.jsx:3903`) + `EINSATZ FREIGEBEN` (`AbwesenheitenView.jsx:109`) | `einsatzFreigabeAnfordern` | EXISTE |
| UK : lit 4 occupé tout octobre ; LOHN : 7 jours payés | `unterkunft`, `lohnauto` | `UnterkunftBereich` (`App.jsx:2214`), `MonatTab` (`LohnBereich.jsx:167`) | — | EXISTE |
| Aucun message « kein Recht » : le conflit est métier | `antr` | les deux profils ont `antr` (`roles.js` verwaltung & einsatzleiter) | — | EXISTE |
| Verlauf : deux écritures, deux auteurs | `verlauf` | `logEreignis(antrag_telefonisch)` (`App.jsx:6116`) et `logEreignis(antrag_genehmigt)` (`App.jsx:6194`) | `logEreignis` | PARTIEL (pas de `erfassung_abgelehnt`, faute de refus) |

**Réserves :** la pierre angulaire du scénario — **le refus du chevauchement, total ou partiel, avec la période nommée** — n'existe à aucun écran. La saisie bureau crée une seconde absence ; seul le compteur reste juste.

---

### S37 — Sonstiger Antrag : sechs Sprachen, ein Funkloch, eine Antwort · JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Adem ouvre *Anträge → Sonstiger Antrag* (tr), hors ligne, avec photo | vue MA, onglet **antr** | `MaAntraege` (`App.jsx:11227`) → `MaSonstigeAntraege` (`App.jsx:11266`, `src/modules/antraege/components/MaSonstigeAntraege.jsx`) | `sonstigeAntraegeRepository.antragStellen` (`repository.js:186`) ; `sonstigeBackend()` (`repository.js:85`) | EXISTE |
| La demande ne se dédouble pas malgré trois ouvertures d'app | coquille PWA | `OfflineLeiste` (`App.jsx:30`) ; file d'attente `src/modules/pwa` | file liée au compte | EXISTE |
| Cloche chez TL, **en allemand** (langue du destinataire) | cloche | `NotificationBell` (`NotificationBell.jsx:88`) ; `ttFor(langue du destinataire)` employé partout (`App.jsx:6125`) | `notificationsRepository` | EXISTE |
| Ionuț dépose sa demande (ro) | vue MA `antr` | `MaSonstigeAntraege.jsx` | `antragStellen` | EXISTE |
| TL répond **refus, motif obligatoire — le bouton reste inactif** | `antr` | bouton **`✕ Ablehnen`** `disabled` tant que la notiz est vide, avec `title` explicatif (`SonstigeAntraegeBereich.jsx:100`–`104`) | `antragBearbeiten` | EXISTE |
| Adem lit la réponse en turc | vue MA `antr` | `MaSonstigeAntraege.jsx` ; motif rendu via `tt()` | — | EXISTE |
| VW rattache la photo en catégorie **psa_quittung** | `dokumente` (ou `psakleidung`) | `DokumenteTab` · `＋ Dokument hinzufügen` (`VerwaltungBereich.jsx:432`), select **Kategorie** (`:290`) ; garde médicale séparée (`:488`) | `dokumentSetzen` | EXISTE |
| PM vérifie qu'aucun Nachtrag n'est né | `projekte` | `ProjekteBereich` (`App.jsx:2205`) · un Nachtrag naît d'un clic **`⚖ Als Nachtrag erfassen`** (`ProjekteBereich.jsx:701`) ou **`➕ Nachtrag frei erfassen`** (`:721`) — jamais d'une demande | `nachtrag` | EXISTE |
| Chat/Anschläge inchangés ; Wochenplan inchangé ; Abwesenheit inchangée | `msgs`, `plan`, `abwesenheiten` | `MsgsView` (`App.jsx:2142`), `PlanEdit` (`:2127`), `AbwesenheitenView` (`:2157`) | — | EXISTE |
| La vue empruntée REGARDE et n'agit jamais | vue MA vue par le master | `nurLesen=!maAnsichtSchreibrecht(viewAs).darfSchreiben` (`App.jsx:10102`), passé à `MaAntraege` (`App.jsx:11227`) ; texte de blocage `MA_ANSICHT_SPERRWORT` (`roles.js:428`) | `maAnsichtSchreibrecht()` (`roles.js:422`) | EXISTE |
| Verlauf `antrag_eingereicht` / `abgelehnt` avec motif | `verlauf` | `VerlaufView` (`App.jsx:2203`) | `logEreignis` | EXISTE |

---

### S38 — Die Matrix wird geregelt : wer bestätigt STELLVERTRETEND · NON JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Le domaine `bestaetigung` porte le standard master · chefin · einsatzleiter | `stamm` › Schreibrechte | tableau (`App.jsx:10006`–`10021`) | `SCHREIB_BEREICHE.bestaetigung` (`roles.js:685`) | EXISTE |
| TL ouvre le board *Unbestätigt* et tente de confirmer à la place de Yusuf : **refus** | `unbest` — « Bestätigungen » ; teamleiter ✓ | `UnbestaetigtBoard` · le bouton **`💬 Rückmeldung erfassen`** n'est rendu que si `darf` (`UnbestaetigtBoard.jsx:267`), `darf = rechteDienst.darf("bestaetigung", drole)` (`:76`) | `rechteDienst.darf` | EXISTE |
| CHEFIN ajoute `teamleiter` au domaine ; master reste (unentziehbar) | `stamm` › Schreibrechte | case à cocher (`App.jsx:10015`), `disabled={unentziehbar(b).includes(r)}` | `rechteSetzen` (`App.jsx:9754`) | EXISTE |
| **TL rafraîchit (F5) et confirme pour Yusuf** | `unbest` | **la surcharge n'atteint pas l'écran** : `rechteDienst.darf("bestaetigung", drole || "")` est appelé **sans le 3ᵉ argument** (`UnbestaetigtBoard.jsx:76`), et l'hôte ne passe pas `schreibRechte` (`App.jsx:2137`). `darfSchreiben(bereich, drole, overrides)` (`roles.js:776`) reçoit donc `undefined` et retombe sur le standard | `schreibRollen` sans surcharge | **MANQUE** |
| La confirmation porte la marque §3.4 « stellvertretend · Murat Öztürk » | `unbest` | la porte connaît le mot (`App.jsx:1670`–`1680`, `tauschAntwortFehler({stellvertretend})`) et exige Grund + Quelle (`UnbestaetigtBoard.jsx:283`–`292`) ; le libellé « stellvertretend » n'est pas affiché sur la ligne de confirmation | `bestaetigungRepository` | PARTIEL |
| Präsenz-Kontrolle note Yusuf **anwesend** | `durchfuehrung` | `PraesenzKontrolle.jsx` · garde `rechteDienst.darf("durchfuehrung", drole)` (`:33`) — **également sans surcharge** | `durchfuehrung` | EXISTE (au standard) |
| EL clôt la Kontrolle : `durchgeführt`, Ist 08:00–16:05 | `durchfuehrung` | `DurchfuehrungBoard` (`App.jsx:2140`) · garde (`DurchfuehrungBoard.jsx:80`) | `durchfuehrung` | EXISTE |
| LOHN paie 8,08 h ≈ 111,50 €, montant venu de la Durchführung | `lohnauto` | `MonatTab` reçoit `ist` (`LohnBereich.jsx:1337`) | `lohnVoll` | EXISTE |
| CHEFIN **retire** `teamleiter` ; la confirmation du 24.09 reste valide | `stamm` › Schreibrechte | bouton **`Standard`** (`App.jsx:10021`) ; les confirmations écrites ne sont pas relues à travers le droit | `rechteStandard` (`App.jsx:9765`) | EXISTE |
| Cloche `bestaetigt_stellvertretend` vers Yusuf (tr) | cloche | `NotificationBell` (`NotificationBell.jsx:88`) | `notificationsRepository` | EXISTE |
| Verlauf : `schreibrechte_geaendert` ×2 + la confirmation | `verlauf` | `rechteSpur` (`App.jsx:9750`) | `logEreignis` | EXISTE |

**Acte manquant :** ouvrir le domaine `bestaetigung` au `teamleiter` **ne change rien à l'écran** — `UnbestaetigtBoard.jsx:76` ignore la surcharge. Le scénario s'arrête à 07 h 57.

---

### S39 — Das Medizinische ist löschbar — und alles andere bleibt · NON JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| STAT tente d'ouvrir *Personalakte → medizinisch* : refus | — | `medizinisch` et `dokumente` absents de `DISPO_ALLOW.statistiker` (`roles.js:~178`) : aucune entrée de menu, aucun routage (`App.jsx:2226`) | — | EXISTE (refus par absence de vue) |
| **LOHN voit la ligne « ein medizinisches Dokument vorhanden », sans le contenu** | — | `DISPO_ALLOW.lohn` (`roles.js:~239`) ne contient ni `dokumente` ni `medizinisch` : la Lohnbuchhaltung **ne voit rien du tout**, pas même l'existence. La mention existe dans l'écran voisin (`VerwaltungBereich.jsx:488`) mais reste hors de sa portée | — | **MANQUE** |
| VW supprime la pièce G25 avec **confirmation** | `medizinisch` — « Medizin. Unterlagen » ; verwaltung ✓ | `MedizinischTab` (`VerwaltungBereich.jsx:1104`, section `:1157`) ; suppression via `frage({titel:"Dokument wirklich entfernen?"})` (`:379`), bouton `🗑` (`:466`) | `vw.dokumentLoeschen` → `dokumentSetzen({geloescht})` | EXISTE |
| Le document part au **Papierkorb** du Datencenter | `datencenter` — « Datencenter » | `DatencenterView` · bouton **`🗑 Papierkorb (n)`** (`DatencenterView.jsx:100`–`102`) | `datencenter/hooks.js:75`,`93` | EXISTE |
| MASTER peut le restaurer, personne d'autre | `datencenter` | bouton **`↩ Wiederherstellen`** (`DatencenterView.jsx:217`) — mais `DatencenterView` reçoit `drole` (`App.jsx:2186`) sans garde de rôle visible sur ce bouton | `datencenterRepository` | PARTIEL |
| VW purge définitivement ; le fichier quitte le Postfach et l'index | `datencenter` + `postfach` | `DatencenterView.jsx:216`–`217` ; `BaustellenPostfach` (`App.jsx:2190`) | `datencenterRepository` | EXISTE |
| Le Verlauf garde la trace de l'existence, **sans le nom du fichier médical** | `verlauf` | `VerlaufView` (`App.jsx:2203`) ; `istMedizinisch()` employé pour masquer (`VerwaltungBereich.jsx:465`,`488`) | `logEreignis` | EXISTE |
| Le compteur *nicht planbar* : T4 n'est pas Voraussetzung pour 325 BÜP | `dokumente` | tuile (`VerwaltungBereich.jsx:83`) ; bouton **`⚠ Pflicht`** par type (`:316`–`317`) | `istVoraussetzung()` | EXISTE |
| Aller-retour du **régime documentaire** (`auch_fehlend` puis retour) | `stamm` | section `📋` (`App.jsx:9984`) — **invisible pour `verwaltung`** (garde `darfRegelnAendern`, `App.jsx:9731`) | `dokumentRegel` | **MANQUE** pour ce rôle |
| **CHEFIN lance un Backup puis une restauration de contrôle** | `diagnose` — « System-Health » | `DiagnoseView` · `backupSpeichern` (`DiagnoseView.jsx:376`), `backupLaden` avec `frage({wort:"WIEDERHERSTELLEN"})` (`:390`–`:395`) — **la vue `diagnose` n'existe que pour `master`** (`roles.js:139`, garde double `App.jsx:2200`) | `backupHerunterladen` / `backupWiederherstellen` (`src/lib/backup.js`) | **MANQUE** pour ce rôle |
| Cloche `dokument_geloescht` vers Dorian | cloche | `NotificationBell` (`NotificationBell.jsx:88`) | `notificationsRepository` | EXISTE |

**Actes manquants :** la Lohnbuchhaltung ne dispose d'**aucun écran** où lire l'existence d'un document médical ; la Geschäftsführung n'a **aucun accès** au Backup/Wiederherstellung ; et la Verwaltung ne peut pas basculer le régime documentaire (même garde que S35).

---

### S40 — Der Monat schließt über den Männern : die Synthese · NON JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| LOHN ouvre *Lohn 09/2026* et balaie les cadenas | `lohnauto` › **Lohn-Monat** | `MonatTab` (`LohnBereich.jsx:167`) · bandeau cadenas (`:468`), bandeau Klärung (`:482`) | `nichtPlanbar` + `offeneFaelleImMonat` (`LohnBereich.jsx:53`) | EXISTE |
| Elle constate un **trou de Durchführung** et le comble elle-même | `durchfuehrung` — lohn ✓ (`roles.js:~239`) | `DurchfuehrungBoard` (`App.jsx:2140`) · garde `rechteDienst.darf("durchfuehrung", drole)` (`DurchfuehrungBoard.jsx:80`) ; `lohn` est au standard du domaine | `durchfuehrung` | EXISTE |
| VW confirme qu'aucun document Pflicht n'est `abgelaufen`/`unklar` | `dokumente` | tuiles (`VerwaltungBereich.jsx:83`,`101`) | `nichtPlanbar` / `laeuftAbListe` | EXISTE |
| **LNB verrouille les LN des quatre chantiers** | `ln` | aucun bouton de verrouillage : les statuts de LN sont `angefordert / eingereicht / bestätigt / abgelehnt` (`LnManagementView.jsx:291`,`:337`,`:360`,`:472`) ; pas de « sperren » | — | **MANQUE** |
| PM contrôle le Soll/Ist et **prépare un Nachtrag qu'il ne décide pas** | `projekte` | `ProjekteBereich` · **`⚖ Als Nachtrag erfassen`** (`:701`) ; décision séparée : `darfEntscheiden = rechteDienst.darf("nachtrag_entscheiden", drole)` (`:91`) | `projekte` | EXISTE |
| **LOHN donne les cinq Freigaben, une par une** | — | **aucun bouton de Freigabe par salarié** (défaut C : `src/modules/lohn/repository.js:155`,`165`,`176` ; aucun écran ne les écrit) | — | **MANQUE** |
| Elle exporte **DATEV** puis **CSV** | `lohnauto` › Lohn-Monat | **`CSV`** (`LohnBereich.jsx:433`), **`DATEV`** (`LohnBereich.jsx:434`) | `csv()` (`:324`), `datev()` (`:343`) | EXISTE |
| Elle boucle le **Büro-Monat** séparément | `lohnauto` › **Büro** | `BueroTab` (`LohnBereich.jsx:1365`), onglet (`:1347`) ; clôture Büro avec la même clé que le Monatsabschluss (`BueroTab.jsx:190`,`:494`) | `bueroRepository` + `abschlussRepository` | EXISTE |
| CHEFIN ferme le **Monatsabschluss** puis le **Lohnabschluss** | `lohnauto` | `MonatsAbschluss` (`LohnBereich.jsx:534`) · `schliessen` (`MonatsAbschluss.jsx:82`), `oeffnen` avec motif (`:96`), garde (`:63`) | `abschlussRepository` | EXISTE |
| EL tente de modifier une Schicht du 15.09 : **refusé, mois clos** | `plan` | `PlanEdit` · verrou du mois lu depuis `ABSCHLUSS_KEY` (`App.jsx:124`, `App.jsx:8277`) | `abschlussRepository.fuerMonat` | EXISTE |
| VW antidate un document au 20.09 : accepté, sans rouvrir la paie | `dokumente` | champ **Ausgestellt am** (`VerwaltungBereich.jsx:442`) | `dokumentSetzen` | EXISTE |
| Adem et Ionuț consultent leur fiche de paie, chacun la sienne | vue MA, onglet **profil** | `MaProfil` (`App.jsx:10320`) ; fiche déposée par `LohnView` (`App.jsx:6474`), cloche `lohn_abrechnung` (`App.jsx:6494`) | `getFile` / `downloadDataUrl` (`App.jsx:6499`) | EXISTE |
| Quatre cloches `lohn_freigegeben` | cloche | `NotificationBell` (`NotificationBell.jsx:88`) ; la cloche existante est `lohn_abrechnung` (`App.jsx:6494`), pas `lohn_freigegeben` | — | PARTIEL |
| Verlauf : 5 × `lohn_freigegeben` + `monat_abgeschlossen` + `lohnabschluss` | `verlauf` | `VerlaufView` (`App.jsx:2203`) ; les traces d'Abschluss existent, celles de Freigabe non (faute d'acte) | `logEreignis` | PARTIEL |

**Actes manquants :** les **cinq Lohn-Freigaben** (aucun bouton) et le **verrouillage des LN** (aucun statut ni bouton de verrou dans `LnManagementView`).

---

## AUDITEUR n°3 — écrans des scénarios S41 à S60 (lecture seule, `C:/Users/wilfr/josan-app`)

Base de l'audit : `src/lib/roles.js` (`DISPO_ALLOW` l.136-243, `ansichtenVon` l.256, `SCHREIB_BEREICHE` l.679-756), le menu latéral `src/legacy/App.jsx` l.1501-1535, le routage des vues `src/legacy/App.jsx` l.2125-2252, la barre d'onglets Mitarbeiter `src/legacy/App.jsx` l.10288-10331.

---

### S41 — Acht Rotlichter am Sonntagabend · JOUABLE AVEC RÉSERVE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
| --- | --- | --- | --- | --- |
| Haas boucle le Kasten KW37 et clique **Woche bestätigen** | `plan` (PLANUNG → Wochenplan), einsatzleiter (roles.js:161) | `PlanEdit` monté App.jsx:2127 ; le bandeau **« Ganze Woche bestätigen »** est côté MA (GanzeWocheLeiste.jsx:42), pas côté Dispo | écriture du Kasten (`updateWeek`) | PARTIEL — la saisie du Kasten existe, aucun bouton « Woche bestätigen » pour l'Einsatzleitung |
| Ritter ouvre `material`, onglet Lagerlage | `material` (PLANUNG → Material), material (roles.js:216) | onglet **« Lage & Analyse »** App.jsx:7657 → `MaterialLage.jsx:57` « BESTANDSLAGE » | `materialRepository.uebersicht` | EXISTE (le libellé est « Lage & Analyse », pas « Lagerlage ») |
| Ritter prépare la sortie : QR, `uebergabeArt: depot`, empfänger, photo obligatoire | `material` → onglet **QR-Verfolgung** (App.jsx:7654) | `MaterialAktionSheet.jsx` : `uebergabeArt` l.24, empfänger obligatoire l.96, **photo Pflicht** l.99, `buchen` l.129 | `materialRepository.bewegungBuchen` (repository.js:199) | EXISTE |
| Kowalski scanne `P-RL-0041`, « Empfang bestätigt » | app MA, onglet **Material** (App.jsx:10318) | `MaterialMaBereich.jsx:384` (scan → ausgabe) ; scanner `MaterialScan.jsx` | `materialRepository.bewegungBuchen` | EXISTE |
| Rescan refusé, « bereits ausgegeben » | idem | juge d'écran `einheitFehler` appelé AVANT le formulaire, `MaterialAktionSheet.jsx:52-57` | `bewegungBuchen` (garde d'unité) | EXISTE |
| Zeidler ouvre `matverfolgung`, 4 unités, 4 porteurs | `matverfolgung` (PLANUNG → Material-QR), teamleiter (roles.js:157) | `MaterialVerfolgung.jsx` monté App.jsx:2134 | `materialRepository.uebersicht` | EXISTE |
| Le radar tire, Vorschlag `rueckgabe_faellig` avec motif d'ancienneté | `matverfolgung` / `material` | `MaterialVorschlaege.jsx:71` « VORSCHLÄGE DES RADARS », motif rendu par `v.detail` l.85, décision l.97/l.114 | `material/logic.js` (`RADAR_TAGE`, `RUECKGABE_GRUND.alter`) | EXISTE |
| Kowalski rend deux unités | app MA → Material | `MaterialMaBereich.jsx:394` | `materialRepository.rueckgabeEinreichen` | EXISTE |

Réserves : aucun bouton « Woche bestätigen » côté Einsatzleitung — le Kasten se boucle par la saisie du plan, sans geste de clôture nommé.

---

### S42 — Die Übergabe im Regen: A → B und ein Fehlschlag · JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
| --- | --- | --- | --- | --- |
| Zeidler lance un **Transfer A → B** avec Grund | `material` → QR-Verfolgung, teamleiter (roles.js:157) | `MaterialVerfolgung.jsx:135-191` : Ziel-Baustelle l.145, Menge l.149, empfänger l.151, **Grund** l.166, photo l.174, bouton **« Transferieren »** l.191 | `materialRepository.transferBuchen` (l.182) | EXISTE |
| Le transfert naît en attente de confirmation | idem | état rendu par `MaterialVerfolgung` (colonne Status) | `transferBuchen` | EXISTE |
| Yılmaz : trois issues **voll / teilweise / abgelehnt**, `mengeErhalten`, Mängel, photo | app MA → Material | `MaterialMaBereich.jsx:227` (voll) · `:235` (teilweise + `mengeErhalten`) · `:255` (abgelehnt) | `materialRepository.uebergabeBestaetigen` | EXISTE |
| Kowalski déclare un **Fehlschlag**, motif exigé **avant** le geste | `material` → QR-Verfolgung | `MaterialVerfolgung.jsx:961` — le bouton passe le texte du motif `a.text` ; sans motif, pas d'appel | `materialRepository.fehlschlagVerbuchen` | EXISTE |
| Ritter écrit dans le `TransaktionsChat` | `fuel` → Leitstand, kraftstoff (roles.js:210) | `TransaktionsChat.jsx:45` ; monté `LeitstandBelege.jsx:254` | `kraftstoffRepository.chatSenden` | EXISTE — mais **le profil `material` n'a pas la vue `fuel`** (roles.js:216) ; le fil se tient donc côté Kraftstoff |
| Rückgabe voll par Ritter | `material` → QR-Verfolgung | `MaterialVerfolgung.jsx:469` | `materialRepository.rueckgabeEntscheiden` | EXISTE |

---

### S43 — Verlust, Schaden und der Abzug am 2. des Monats · NON JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
| --- | --- | --- | --- | --- |
| Kowalski rend `P-RL-0043` **defekt**, photographie | app MA → Material | `MaterialMaBereich.jsx:394` (`rueckgabeEinreichen`), `zustand` transmis `MaterialAktionSheet.jsx:26` | `rueckgabeEinreichen` | EXISTE |
| Ritter accepte la remise defekt | `material` → QR-Verfolgung | `MaterialVerfolgung.jsx:469` | `materialRepository.rueckgabeEntscheiden` | EXISTE |
| Ritter saisit la perte en **Verlust** valeur catalogue | `material` → QR-Verfolgung / Bestand | états `verloren`/`defekt` lus `MaterialLage.jsx:119-120` | `materialRepository` (bewegung/rueckgabe) | PARTIEL — les états se **lisent**, aucun formulaire « Verlust + valeur catalogue » n'écrit un montant |
| Ritter propose `lohnabzugVorschlagen` 148,50 € motif « Verlust QR-Einheit » | — | le seul bouton **« Vom Lohn abziehen »** est `LeitstandBelege.jsx:377`, vue `fuel` ; il ne prend **ni montant ni motif** (le montant vient de la dette carburant, repository.js:899-901) et **`material` n'a pas `fuel`** (roles.js:216) | `kraftstoffRepository.lohnabzugVorschlagen` (repository.js:896) | **MANQUE** |
| La Chefin ouvre l'écran des retenues et confirme | `lohnauto` → onglet **Abzüge**, chefin (roles.js:138) | `LohnBereich.jsx:1350` (onglet) → `LohnabzuegeTab.jsx:68` **« Abzug bestätigen »** | `kraftstoffRepository.lohnabzugBestaetigen` (hooks.js:266) | EXISTE |
| Kowalski notifié, voie de contestation `antr` | app MA → Anträge | `MaSonstigeAntraege` monté App.jsx:11266 ; cloche `NotificationCenter.jsx` | `melde` (repository.js:920) | EXISTE |
| Pfaff ouvre `lohnmonat`, ligne 2000, export DATEV | `lohnmonat` (VERWALTUNG → Lohn-Monat), lohn (roles.js:215) | bouton **DATEV-Export** App.jsx:8409 | `lohn/logic.js` `datevZeilen` | EXISTE |
| Pfaff ferme le Lohn-Monat | `lohnauto` → `MonatsAbschluss` | `MonatsAbschluss.jsx:156` **« Monat schließen »** (monté `LohnBereich.jsx:534`) | `abschlussRepository.schliessen` | EXISTE |
| Seconde retenue refusée « mois clos », avec redirection 10/2026 | — | aucun écran ; `kraftstoffRepository` n'interroge jamais `abschlussRepository.istGeschlossen` (aucune occurrence dans kraftstoff/repository.js) | `abschlussRepository.istGeschlossen` (abschluss/repository.js:199) | **MANQUE** |

Réserves : deux actes manquent — la proposition de retenue matérielle (montant + motif libres) et le verrou de mois sur une retenue.

---

### S44 — Der abgelaufene TÜV sagt nein bis an die Tanksäule · NON JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
| --- | --- | --- | --- | --- |
| L'échéancier TÜV tire une notification `hoch` | `fzwartung` (FUHRPARK → TÜV & Wartung), fuhrpark (roles.js:207) | `FuhrparkBereich.jsx:1533` `WartungTab` ; sentinelle App.jsx:2082 | `fuhrpark/logic.js` `tuevInfo` (l.53-58) | EXISTE |
| Braun scanne le QR du véhicule, refus **« TÜV abgelaufen seit 31.08.2026 »** | app MA (deep-link `?fz=`, App.jsx:10120) → `FahrzeugProtokollSheet` | `FahrzeugProtokollSheet.jsx:84-91` ne contrôle **que le Führerschein** ; `fahrzeugNutzungssperre` n'y est **jamais** appelée (aucune occurrence dans ce fichier) | `fuhrpark/logic.js:53` `fahrzeugNutzungssperre` | **MANQUE** |
| Braun scanne `-412`, Übernahme, km, protocole, 2 photos | idem | `FahrzeugProtokollSheet.jsx:94` (km) · `:118` **« Übernahme verbindlich unterschreiben »** | `fuhrparkRepository.protokollAnlegen` (l.53) | EXISTE |
| Feld ouvre `fzkosten` : le `<select>` marque « ⚠ TÜV abgelaufen » | `fzkosten` (FUHRPARK → Kfz-Kosten) | `FuhrparkBereich.jsx:1468` → `fahrzeugAuswahlLabel` (logic.js:76-82) ; idem `fzversicherung` l.1401, `fzereignis` l.1209 | lecture `fp.fahrzeuge` | EXISTE |
| Kowalski dépose une `KraftstoffAnfrage` sur `-207` : refus nommé | app MA → Anträge → Kraftstoff (App.jsx:11254) | `KraftstoffAnfrage.jsx:522` (`tuevWeg` à l'étape Fahrzeug) et `:594` (rappel à l'étape Senden) | `kraftstoffRepository.einreichen` | EXISTE |
| Krug accorde 100,00 € sur 120,00 € avec motif | `fuel` → `LeitstandAnfragen`, kraftstoff (roles.js:210) | `LeitstandAnfragen.jsx:190` **« Annehmen »** → formulaire l.193 (`betragFreigegeben`, `notiz`) | `kraftstoffRepository.annehmen` (l.74) | EXISTE |
| Marquardt voit la proposition marquée **nicht aktuell** avec motif | `fahrgemeinschaft` → onglet **Nicht optimiert** | `FahrgemeinschaftBereich.jsx:190` → `FgNichtOptimiert.jsx:33` | `fahrgemeinschaftenRepository.aktualitaetPruefen` (`FgVorschlaege.jsx:50`) | EXISTE |
| Adam classe le certificat au `fzpostfach` | `fzpostfach` (FUHRPARK → Fahrzeugpostfach) — **`verwaltung` ne l'a pas** (roles.js:203) | `FuhrparkBereich.jsx:1530` `PostfachTab` | `fuhrparkRepository.fahrzeugDokumentAnlegen` | PARTIEL — l'écran existe, **pas pour le rôle `verwaltung`** |

Réserves : le refus TÜV au scan self-service manque ; le Fahrzeugpostfach n'est pas ouvert à la Verwaltung.

---

### S45 — Kein Schein, keine Zuordnung · JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
| --- | --- | --- | --- | --- |
| Haas planifie Leroy sur KW37 | `plan` | `PlanEdit` App.jsx:2127 | écriture Kasten | EXISTE |
| Feld tente la Zuordnung : refus « **Kein Führerschein im Dossier** », nommant où compléter | `fzzuord` (FUHRPARK → Auto ↔ Mitarbeiter) | `FuhrparkBereich.jsx:520` `<select>` « Aktueller Fahrer » → `fsMelden` l.417-424 (nomme l'homme, le motif, le `hinweis`) | `fuhrparkRepository.zuordnen` | EXISTE |
| Feld lit le compteur `FÜHRERSCHEIN-DATENBANK` 5/69 | `fzfuehrerschein` (FUHRPARK → Führerscheine) | `FuhrparkBereich.jsx:595` `({bestand.erfasst}/{bestand.gesamt})` + les 4 chips l.602-607 | lecture `fp.fuehrerscheine` | EXISTE |
| Adam saisit le permis périmé + scan | `dokumente` (PERSONAL & KOSTEN), verwaltung (roles.js:203) | `VerwaltungBereich` monté App.jsx:2226 ; saisie `FuhrparkBereich.jsx:589` côté Fuhrpark | `fuhrparkRepository.fuehrerscheinSetzen` | EXISTE |
| Feld retente : refus **« abgelaufen seit 30.06.2026 »** avec sa date | `fzzuord` | `FuhrparkBereich.jsx:419` (`seit` = `akte.gueltigBis`) | `zuordnen` | EXISTE |
| Marquardt refuse Leroy comme **conducteur**, l'accepte comme **passager** | `fahrgemeinschaft` → onglet Fahrten | `FahrgemeinschaftBereich.jsx:159-177` (`anlegen`, refus permis) ; passager par `einsteigen` l.133 | `fahrgemeinschaftRepository.anlegen` / `.einsteigen` | EXISTE |
| Adam corrige, la Zuordnung passe, notification FR | `dokumente` / `fzzuord` | `FuhrparkBereich.jsx:589` puis l.520 | `fuehrerscheinSetzen`, `zuordnen` | EXISTE |
| le propriétaire retire à Adam le droit d'écriture `fuhrpark` en session vivante | `stamm` (VERWALTUNG → Stammdaten), master (roles.js:136) | `Stammdaten` App.jsx:2206 → `rechtUmschalten` l.9761, garde `schreibRechteFehler` l.9757 | `stammdaten.schreibrechte` + `darfSchreiben` (roles.js:776) | EXISTE |
| Adam voit le bouton disparaître sans reconnexion | `fzliste`/`fzzuord` | `FuhrparkBereich.jsx:1526` `nurLesen = !darfFuhrparkSchreiben(...)` → `<fieldset disabled>` l.1552 | `darfSchreiben("fuhrpark", …)` | EXISTE |

---

### S46 — Das Auto geht, die Leiter bleibt · JOUABLE AVEC RÉSERVE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
| --- | --- | --- | --- | --- |
| Braun ouvre `panneMelden` au bord de la route, description obligatoire | app MA → Profil → **MEIN FAHRZEUG** | App.jsx:10541 bouton **« ⚠ Panne melden »**, saisie Pflicht l.10520 | `fuhrparkRepository.panneMelden` (l.10519) | EXISTE |
| Photo du tableau de bord jointe à la panne | idem | `frage()` ne prend qu'un texte (App.jsx:10517-10521) — pas de champ photo | — | PARTIEL — la panne s'écrit, **la photo ne peut pas être jointe au geste** |
| Feld saisit l'événement « Panne KW39 », coût 1 480,00 € | `fzereignis` (FUHRPARK → Ereignisse) | `FuhrparkBereich.jsx` `EreignisseTab`, `<select>` Fahrzeug l.1209, coûts | `fuhrparkRepository.ereignisSpeichern` | EXISTE |
| Ritter constate l'échelle draußen au nom de Braun | `matverfolgung` | `MaterialVerfolgung.jsx` monté App.jsx:2134 | `materialRepository.uebersicht` | EXISTE |
| le propriétaire supprime `-412` ; la boîte **nomme la cible** et annonce l'emport (1 protocole, 2 documents, 1 demande) | `fzliste` (FUHRPARK → Fahrzeugliste), master | `FuhrparkBereich.jsx:157` **« 🗑 Löschen »** → boîte l.238-241 : `text: f.kennzeichen`, `details:` « Zuordnungen, Ereignisse, Kosten und Versicherungen werden ebenfalls gelöscht », mot de sécurité `LÖSCHEN` | `fuhrparkRepository.loeschen(id, akteur)` (l.244) | PARTIEL — la boîte nomme la plaque mais **ne chiffre pas l'emport** et ne cite ni `protokolle`, ni `dokumente`, ni `fahrzeugAnfragen` |
| L'équipage bascule `nicht aktuell` + proposition de report chiffrée | `fahrgemeinschaft` → Nicht optimiert puis Vorschläge | `FgNichtOptimiert.jsx:33`, `FgVorschlaege.jsx:164` | `aktualitaetPruefen`, `fgVorschlagRepository` | EXISTE |
| Winter lit `statkosten` : 1 480,00 € restent au chantier | `statkosten` (STATISTIK → Kostenmodell), statistiker (roles.js:187) | `StatistikBereich.jsx:1199` `KostenTab` | `statistik` `kostenmodell` | EXISTE |

Réserves : la boîte de suppression ne chiffre pas la cascade ; la photo de panne n'a pas de champ à l'écran du salarié.

---

### S47 — Der Vorschlag, der aus dem Plan geboren wird · JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
| --- | --- | --- | --- | --- |
| Haas boucle KW37 (4 hommes, 3 au Lindenweg) | `plan` | App.jsx:2127 | écriture Kasten | EXISTE |
| Le module calcule des propositions, Startpunkt = Unterkunft | `fahrgemeinschaft` → **Vorschläge** | `FgVorschlaege.jsx:172` **« 🔄 Analyse aktualisieren »** ; Startpunkt logement l.175 et l.200 (`v.unterkunftName`) | `fgVorschlagRepository.speichern` ; `fahrgemeinschaft/logic.js` | EXISTE |
| Marquardt lit la proposition chiffrée (places, km, économie) | idem | `FgVorschlaege.jsx:190-199` (abfahrt, plätze, km, `kmErsparnis` l.194) | lecture | EXISTE |
| Bouton **ablehnen** qui exige un motif | idem | `FgVorschlaege.jsx:147-148` (`frage` motif **Pflicht**) | `fahrgemeinschaftenRepository.ablehnen` | EXISTE |
| Elle **bestätigt**, l'équipage naît avec un `fgId` | idem | `FgVorschlaege.jsx:219` **« ✓ Bestätigen »** → l.135-143 | `fahrgemeinschaftenRepository.bestaetigen` | EXISTE |
| Les quatre reçoivent une notification dans leur langue | cloche MA | `NotificationBell.jsx` / `NotificationCenter.jsx:158` | `melde` | EXISTE |
| Yılmaz confirme l'embarquement | app MA → Profil → **MEINE FAHRGEMEINSCHAFT** | App.jsx:10468 (bouton du panneau `MaFahrgemeinschaftPanel`) | `fahrgemeinschaftenRepository.empfangBestaetigen` | EXISTE |
| Sommer vérifie que les lits n'ont pas bougé | `unterkunft` → onglet **Baustellen** | `UnterkunftBereich.jsx:81` → `UnterkunftZuordnungen.jsx` | `unterkunftRepository.liste` | EXISTE |
| Feld voit `-412` « in Fahrgemeinschaft KW37 » sur `fzzuord` | `fzzuord` | `FuhrparkBereich.jsx` `ZuordnungTab` (carte véhicule l.437-447) | lecture | PARTIEL — la carte affiche le conducteur et le permis ; **aucun marquage « in Fahrgemeinschaft »** n'y est rendu |

---

### S48 — Der Fahrer verliert am Mittwoch seinen Schein · JOUABLE AVEC RÉSERVE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
| --- | --- | --- | --- | --- |
| Adam pose la fin de validité du permis au 09.09 | `dokumente` (verwaltung) / `fzfuehrerschein` | `FuhrparkBereich.jsx:584-589` (`edit` = {maId, nummer, klasse, gueltigBis}) | `fuhrparkRepository.fuehrerscheinSetzen` | EXISTE |
| L'équipage bascule **nicht aktuell** avec motif daté | `fahrgemeinschaft` → Nicht optimiert | `FgNichtOptimiert.jsx:33` ; contrôle `FgVorschlaege.jsx:50` | `aktualitaetPruefen({fuehrerscheine})` | EXISTE |
| Marquardt **change le conducteur** (Dumitru) et sauvegarde | `fahrgemeinschaft` → Fahrten | `FgVorschlaege.jsx:304` n'appelle `aendern` qu'avec `{treffpunkt, abfahrtZeit}` ; aucun champ Fahrer sur une Fahrt existante. Contournement : créer une nouvelle Fahrt (`FahrgemeinschaftBereich.jsx:141` `anlegen`, `fahrerId`) | `fahrgemeinschaftenRepository.aendern` accepte pourtant `fahrerId` (repository.js:442-452) | PARTIEL — la porte existe, **le bouton manque** |
| Feld termine la Zuordnung Braun et ouvre celle de Dumitru 10.–18.09 | `fzzuord` | `FuhrparkBereich.jsx:530-546` **« ➕ Neue Periode (von–bis) »**, Von/Bis l.536, **« ✓ Periode speichern »** l.543 | `zuordnungPeriodeSpeichern` / `zuordnungPeriodeLoeschen` | EXISTE |
| Braun et Dumitru notifiés (DE / RO) | cloche MA | `NotificationCenter.jsx:158` | `melde` | EXISTE |
| Haas laisse Braun au plan et écrit dans le fil de la Baustelle | `plan` + `msgs` | App.jsx:2127 / `MsgsView` App.jsx:2142 | messages | EXISTE |
| Braun scanne le QR de `-412` : refus **avec la date du 09.09.2026** | app MA, deep-link `?fz=` | `FahrzeugProtokollSheet.jsx:86-90` (`fuehrerscheinSperre` + `akte.gueltigBis`), bouton désactivé l.118 | `fuehrerscheinStatus` | EXISTE |
| La demande carburant de Braun est refusée avec motif, 0,00 € | `fuel` → `LeitstandAnfragen` | `LeitstandAnfragen.jsx:191` **« Ablehnen »** → champ Grund l.234 | `kraftstoffRepository.ablehnen` | EXISTE |

Réserves : le changement de conducteur d'un équipage existant n'a pas de champ ; il faut dissoudre et recréer.

---

### S49 — Ausfall bezahlt: die Fahrt fällt, das Bett bleibt · JOUABLE AVEC RÉSERVE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
| --- | --- | --- | --- | --- |
| Haas pose **Ausfall bezahlt** sur les quatre Schichten | `plan` | `PlanEdit` App.jsx:2127 ; statut `"Ausfallschicht bezahlt"` (`lib/woche.js:159`, libellé l.181) | écriture Kasten + cascade | EXISTE |
| La Chefin **valide** depuis `gfcockpit` | `gfcockpit` (STEUERUNG), chefin (roles.js:138) | `GfCockpit.jsx` — cockpit de lecture + assignation de tâches (l.222) ; **aucun bouton de validation d'un statut de Schicht** | — | **MANQUE** (la chefin a `plan` et peut poser le statut elle-même, mais l'étape de validation n'existe pas) |
| La cascade covoiturage part, trajet annulé, aucun nouveau Vorschlag pour ce jour | `plan` (déclenché à la pose du statut) | App.jsx:3588 `fahrgemeinschaftenRepository.stornoKaskade({datum, baustelle, eintraege})` | `stornoKaskade` | EXISTE |
| Kowalski reçoit la cloche PL, le lit reste | cloche MA | `NotificationCenter.jsx:158` | `melde` | EXISTE |
| Sommer vérifie les occupations 14.–18.09 sans trou | `unterkunft` → Baustellen | `UnterkunftZuordnungen.jsx:139` | `unterkunftRepository.liste` | EXISTE |
| Marquardt lit `FgStatistik` : 4 trajets → 3 | `fahrgemeinschaft` → **Statistik** | `FahrgemeinschaftBereich.jsx:193` → `FgStatistik.jsx:62` « AUSWERTUNG » | lecture | EXISTE |
| Ritter constate les 4 unités toujours draußen | `matverfolgung` | `MaterialVerfolgung.jsx` | `materialRepository.uebersicht` | EXISTE |
| La Durchführung du 17.09 est close « nicht durchgeführt · Ausfall bezahlt » | `durchfuehrung` (KOMMUNIKATION) | `DurchfuehrungBoard.jsx` monté App.jsx:2140 | `durchgefuehrtSetzen(id,false,{schichtStatus})` | EXISTE |
| Pfaff voit le 17.09 payé dans `lohnmonat` | `lohnmonat` | App.jsx:2161 `LohnMonatView` ; règle `lib/woche.js:366-372` | `lohn/logic.js` | EXISTE |

Réserves : la validation par la Geschäftsführung depuis `gfcockpit` n'a pas de bouton.

---

### S50 — 5 Uhr im Transporter: der Stepper und die genaue Adresse · JOUABLE AVEC RÉSERVE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
| --- | --- | --- | --- | --- |
| Kowalski ouvre le Stepper carburant en polonais | app MA → **Anträge** → Kraftstoff | `KraftstoffBereich.jsx:33` → `KraftstoffAnfrage.jsx` ; 5 étapes l.22 | — | EXISTE |
| Étape 1 — la Schicht non confirmée **se montre** et se refuse avec motif | Stepper étape 1 | `KraftstoffAnfrage.jsx:378` chip **« ⛔ nicht bestätigt »** + `title` « Erst bestätigen, dann Kraftstoff anfragen » l.375 ; raccourci vers la confirmation l.392-397 | `kraftstoff/logic.js` | EXISTE |
| Étape 2 — **Zeitraum** pré-rempli commençant le bon jour | — | l'étape 2 est **« Von wo startest du? »** (adresses, l.446) ; il n'y a **aucune étape Zeitraum** dans `SCHRITTE` (l.22) | — | **MANQUE** |
| Étape 3 — Adressen, Straße + Ort obligatoires départ **et** arrivée | Stepper étape 2 | `KraftstoffAnfrage.jsx:451` (Startadresse), `:461` **« Ziel-Adresse (Straße + Ort) »**, règle rappelée l.467 ; juge `schrittFehler` l.179 | `kraftstoff/km.js` | EXISTE |
| Étape 4 — Fahrzeug ; `-207` (TÜV expiré) exclu / marqué | Stepper étape 4 | `KraftstoffAnfrage.jsx:522` (`tuevWeg`), liste l.515-534 | `useFahrzeuge` | EXISTE |
| Étape 5 — **Betrag** : il demande 120,00 € | Stepper étape 5 | `KraftstoffAnfrage.jsx:608-611` « **Geschätzter Betrag** » — valeur **calculée** (`betragVorschlag`), en lecture ; aucun champ de saisie | `kraftstoffRepository.einreichen` | PARTIEL — le montant n'est pas saisissable par le demandeur |
| Il valide ; double clic → une seule demande | idem | `KraftstoffAnfrage.jsx:645` **« ⛽ Anfrage senden »**, `disabled={busy}` | `einreichen` | EXISTE |
| Réseau tombé : file d'attente liée au compte, puis vidage | bandeau global | `OfflineLeiste.jsx:83` « Kein Netz » / l.86 « Änderungen warten … » / l.98 **« Jetzt senden »** ; file `lib/storage.js:431` `ausstand:schreiben`, cloisonnée par compte l.460-469 | file `ausstand` | EXISTE |
| Krug ouvre `LeitstandAnfragen`, deux panneaux cohérents | `fuel` → Leitstand | `KraftstoffLeitstand.jsx:39-40` (mêmes sources pour les deux compteurs) | `kraftstoffRepository.leitstand` | EXISTE |
| Elle accorde 100,00 € avec motif et verse | idem | `LeitstandAnfragen.jsx:190` puis formulaire l.193 | `annehmen` | EXISTE |
| Zeidler voit la colonne **mit Auto** cochée | `plan` | `MitAutoRecap` App.jsx:7403 | lecture | EXISTE |

Réserves : pas d'étape Zeitraum ; le Betrag demandé n'est pas un champ.

---

### S51 — Ein Beleg, zweimal eingereicht · JOUABLE AVEC RÉSERVE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
| --- | --- | --- | --- | --- |
| Kowalski dépose la photo du ticket sur `KA-2026-0413` | app MA → Anträge → Kraftstoff → **Meine Anfragen** | `MeineAnfragen.jsx:363` `<BelegUpload>` (tankstelle, kmStand, belegBetrag) | `kraftstoffRepository.belegEinreichen` | EXISTE |
| Son écran dit seulement « Beleg eingegangen » ; le doute OCR reste au décideur | MA vs `fuel` | côté MA `MeineAnfragen.jsx:363` ; côté décideur `LeitstandBelege.jsx:28` `BelegPruefung` | `kraftstoff/ocr.js` | EXISTE |
| Le même ticket arrive une seconde fois, rattaché au **même Beleg** | MA → Meine Anfragen | `MeineAnfragen.jsx:391` `<BelegNachreichen>` → `belegErgaenzen` | `kraftstoffRepository.belegErgaenzen` | EXISTE |
| L'index reconnaît la dublette économique | `datencenter` (socle commun, roles.js:135) | `DokumentPruefung.jsx:133` **« ⧉ n Dubletten »**, liste l.193 | `dateien/qualitaet.js:63` `dubletten` | PARTIEL — l'index **signale**, il ne fusionne pas (l.195 : « Nichts wird automatisch gelöscht ») |
| Krug ouvre `LeitstandBelege`, tranche l'OCR | `fuel` → Leitstand → Belege | `LeitstandBelege.jsx:40` (`belegPruefen({betragFinal, ocrUebernommen})`) | `belegPruefen` | EXISTE |
| La différence de 12,57 € ouvre une **Rückzahlung** | `fuel` → `LeitstandRueckzahlungen` | `LeitstandRueckzahlungen.jsx:40` `rueckzahlungAnfordern`, l.46 `rueckzahlungErledigen` | `kraftstoffRepository.rueckzahlungAnfordern` | EXISTE |
| La Chefin lit le `TransaktionsChat` du Beleg | `fuel` → Belege, chefin (roles.js:138) | `TransaktionsChat.jsx:28` monté `LeitstandBelege.jsx:254` | `chatSenden` | EXISTE |
| Jansen vérifie que le LN n'a pas bougé | `ln` (PLANUNG → Leistungsnachweise), lnb (roles.js:217) | `LnManagementView.jsx` monté App.jsx:2181 | `ln` | EXISTE |

Réserves : la dublette est signalée mais pas rattachée automatiquement à une pièce unique.

---

### S52 — Rückzahlung, Lohnart 2000 und der geschlossene Monat · NON JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
| --- | --- | --- | --- | --- |
| Krug ouvre `LeitstandRueckzahlungen`, deux soldes ouverts | `fuel` → Leitstand | `LeitstandRueckzahlungen.jsx:34` (offene) / l.35 (erledigt) | `kraftstoffRepository.rueckzahlungen` | EXISTE |
| Elle bascule `fuelModus` **tag ↔ woche** sur `LeitstandBericht` | `fuel` → Leitstand → Bericht | `LeitstandBericht.jsx` (sélecteur de maille) | `kraftstoff/logic.js` `berichtAggregat` | EXISTE |
| Elle propose la retenue 28,37 € motif « Rückzahlung Kraftstoff KW37 » | `fuel` → Belege/Konten | `LeitstandBelege.jsx:381` **« 💶 Vom Lohn abziehen »** — mais le bouton ne prend **ni monat ni grund** : le motif est figé « Tankbeleg-Differenz » (repository.js:906) et le montant vient de la dette | `lohnabzugVorschlagen` (repository.js:896) | PARTIEL — le geste existe, ses paramètres ne sont pas saisissables |
| Kowalski dépose un `sonstiger Antrag` de contestation | app MA → Anträge | `MaSonstigeAntraege` App.jsx:11266 | `antraege` | EXISTE |
| L'Antrag met **une** retenue en Klärung, l'autre est confirmée | `lohnauto` → **Klärung** / **Abzüge** | `LohnBereich.jsx:1351` (onglet Klärung → `KlaerungTab.jsx`), l.1350 (Abzüge) ; aucun lien Antrag → retenue précise | — | **MANQUE** (aucun écran ne suspend UNE retenue nommée depuis un Antrag) |
| La Chefin confirme, deux lignes 2000 distinctes | `lohnauto` → Abzüge | `LohnabzuegeTab.jsx:68` **« Abzug bestätigen »**, une ligne par `l.id` (l.296) | `lohnabzugBestaetigen` | EXISTE |
| Pfaff ouvre `lohnmonat`, voit les deux lignes, ferme le mois | `lohnmonat` / `lohnauto` | App.jsx:2161 ; `MonatsAbschluss.jsx:156` | `abschlussRepository.schliessen` | EXISTE |
| Troisième retenue refusée mois clos + **redirection 10/2026** | — | aucun écran ; aucun appel à `abschlussRepository.istGeschlossen` depuis `kraftstoff/repository.js` | `istGeschlossen` (abschluss/repository.js:199) | **MANQUE** |

Réserves : deux actes manquent (suspension ciblée par l'Antrag, verrou de mois + redirection).

---

### S53 — Das Bett folgt dem Plan · JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
| --- | --- | --- | --- | --- |
| Haas modifie le Kasten KW38, 3 Schichten changent de Baustelle | `plan` | App.jsx:2127 | écriture Kasten | EXISTE |
| L'avis de capacité **überplant** se lève | `unterkunft` → **Übersicht** | `UnterkunftUebersicht.jsx:439` (chip rouge `ueberplant`) ; aussi `UnterkunftZuordnungen.jsx:139` | `unterkunft/logic.js` (capacité) | EXISTE |
| La bannière `Unterkunft-Fälle` compte aussi `andere_baustelle` | `plan` (bannière des cas) | App.jsx:412 `HAUS_STUFEN`, l.415 `hausStufeSeau` (`fehlt` **et** `andere_baustelle` → « fall »), couleur ambre l.2843 | `unterkunftPasstZuBaustelle` (App.jsx:2857) | EXISTE |
| Sommer libère un lit et déplace deux occupations 14.–18.09 | `unterkunft` → Baustellen / Unterkünfte | `UnterkunftHaeuser.jsx:349` (`freigeben`), l.224 (`belegungAendern`), l.456 **« Einquartieren »** | `unterkunftRepository.freigeben` / `.belegungAendern` / `.belegen` | EXISTE |
| L'avis meurt avec son problème | `unterkunft` → Übersicht | `UnterkunftUebersicht.jsx:189-192` (le filtre recalcule à chaque rendu) | `unterkunft/logic.js` | EXISTE |
| Dumitru voit sa maison sur son téléphone (RO) | app MA → Profil → **MEINE UNTERKUNFT** | `MaUnterkunftPanel` App.jsx:10327 | `unterkunftRepository` | EXISTE |
| Marquardt : Startpunkt recalculé, nouveau Vorschlag chiffré | `fahrgemeinschaft` → Vorschläge | `FgVorschlaege.jsx:172` **« Analyse aktualisieren »**, Startpunkt logement l.200 | `fgVorschlagRepository.speichern` | EXISTE |
| La `KraftstoffAnfrage` du jour part avec l'adresse du logement | Stepper étape 2 | `KraftstoffAnfrage.jsx:451` + « ↩ Adresse aus dem Profil übernehmen » l.457 | `kraftstoff/km.js` | EXISTE |

---

### S54 — Teilzahlung, Restsoll und das „je Kopf" ohne Nenner · JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
| --- | --- | --- | --- | --- |
| Sommer saisit un versement partiel de 900,00 € | `unterkunft` → **Verträge & Zahlungen** | `UnterkunftBereich.jsx:82` (onglet) → `UnterkunftVertraege.jsx:160` **« 💶 erfassen »**, montant l.72-74 | `unterkunftZahlungRepository.erfassen` (l.79) | EXISTE |
| Le second formulaire propose **le reste** (700,00 €) | idem | `UnterkunftVertraege.jsx:74` `vorgabe: String(zahlungVorgabe(z))` | `zahlungVorgabe` (unterkunft/logic.js) | EXISTE |
| La carte affiche le prix et la période de SON contrat | `unterkunft` → **Unterkünfte** | `UnterkunftHaeuser.jsx:269` `zahlungsStand(u, monat, zahlungen, vertraege)` ; commentaire n°330 (FuhrparkBereich.jsx:41 analogue) | lecture `vertraege` | EXISTE |
| Le KPI **je Kopf** = 320,00 € (5 têtes) | `unterkunft` → Übersicht / carte | `UnterkunftHaeuser.jsx:316` `kostenJeKopf(...)` | `unterkunft/logic.js` `kostenJeKopf` | EXISTE |
| `LEERSTAND (BEZAHLT, UNBEWOHNT)` = 600,00 €, part et non totalité | `unterkunft` → Übersicht | `UnterkunftUebersicht.jsx:77-85` (`soll`, `leerstand`, `naechte` séparés) | `unterkunft/logic.js` (parts genutzt/leerstand) | EXISTE |
| Maison vide : je Kopf affiche **« — »** | `unterkunft` → Unterkünfte | `UnterkunftHaeuser.jsx:302-316` (garde explicite : pas de ratio sans dénominateur) | `unterkunftImpakt` (`jeKopf: null`) | EXISTE |
| Solde 700,00 €, contrat `bezahlt` | `unterkunft` → Verträge | `UnterkunftVertraege.jsx:160` ; statut l.144 | `erfassen` | EXISTE |
| Winter exporte les maisons (dépenses **et** recettes) | `statkosten` (STATISTIK) | `StatistikBereich.jsx:1199` `KostenTab` | `statistik` `kostenmodell` | PARTIEL — l'export des postes existe ; **aucune colonne « recettes » de refacturation par maison** n'y est rendue |
| La Chefin lit `gfcockpit` : Unterkunft septembre | `gfcockpit` | `GfCockpit.jsx:295` « ZAHLEN-COCKPIT », l.302-304 | `buildGeld` | EXISTE |
| Adam classe la quittance au dossier des Kosten | `kosten` (PERSONAL & KOSTEN), verwaltung (roles.js:203) | `VerwaltungBereich` App.jsx:2226 | `kosten` | EXISTE |

Réserves : l'export Unterkunft ne rend pas la ligne « recettes » (refacturation aux chantiers).

---

### S55 — Die Glocke des Namenlosen · JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
| --- | --- | --- | --- | --- |
| Sommer loge Ewa Nowak par son **nom seul** (`maId: null`) | `unterkunft` → Unterkünfte | `UnterkunftHaeuser.jsx:201` `belegen`, bouton **« Einquartieren »** l.456 ; commentaire l.212 sur la cloche | `unterkunftRepository.belegen` | EXISTE |
| La cloche `uk-belegt-namenlos:<rôle>:<belegungId>` part à Dispo / Verwaltung / Unterkunft | cloche de chaque profil | `NotificationCenter.jsx:158` ; émission `unterkunft/repository.js:488` | `melde` | EXISTE |
| Adam crée le compte « ewa  nowak » ; correspondance insensible casse/espaces | `stamm` (VERWALTUNG → Stammdaten) | `Stammdaten` App.jsx:2206 ; `gleicherName` importé App.jsx:19 (`lib/format.js`) | `gleicherName` | EXISTE |
| La cloche se retire | cloche | `unterkunft/repository.js:476` `notificationsRepository.zurueckziehen("uk-belegt-namenlos:…")` | `zurueckziehen` | EXISTE |
| Fin de séjour (`bis`) : la cloche **ne se tait pas** | `unterkunft` → Baustellen | `UnterkunftHaeuser.jsx:224` `belegungAendern` (ne touche pas la cloche) | `belegungAendern` | EXISTE |
| Suppression de l'occupation : la cloche part pour **tous** les destinataires | `unterkunft` | `UnterkunftHaeuser.jsx:349` puis retrait l.476 du repository (boucle sur les rôles) | `unterkunftRepository.loeschen` | EXISTE |
| le propriétaire supprime `P-UK-HAUS-ROSEN` ; la boîte **nomme la maison** | `unterkunft`, master (roles.js:136) | `UnterkunftHaeuser.jsx:412-413` : `titel: "Unterkunft wirklich löschen?"`, `text: u.name` | `unterkunftRepository.loeschen` | EXISTE |
| Haas voit la tuile disparaître sans reconnexion | `cockpit` | `NotificationBell.jsx` / `NotificationCenter.jsx` (invalidation `["notifications"]`, kraftstoff/hooks.js:257) | `notificationsRepository` | EXISTE |

---

### S56 — Das Baustellen-Postfach im September · JOUABLE AVEC RÉSERVE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
| --- | --- | --- | --- | --- |
| Zeidler verse photos + Stundenzettel + PV au `postfach` | `postfach` (socle commun, roles.js:135) | `BaustellenPostfach.jsx:288-291` (onglets LN/Rechnung/Tankbeleg/Foto), **« 📷 Foto hochladen »** l.408, **« 📎 LN hochladen »** l.352 ; droit `darfSchreiben("dateien", drole)` l.443 | `dateien` (dépôt + index) | EXISTE |
| La photo n°3 déposée deux fois : un seul fichier, deux références | `datencenter` | `DokumentPruefung.jsx:133` **« ⧉ n Dubletten »** — signalement seulement (l.195) | `dateien/qualitaet.js:63` | PARTIEL |
| Jansen attache le Stundenzettel au LN et l'accepte | `ln` | `LnManagementView.jsx:361` **« ✓ Akzeptieren »** | `ln` (`ln_hochgeladen`, `ln_akzeptiert`) | EXISTE |
| Ritter **déplace** la photo d'un Postfach à l'autre ; compteurs −1 / +1 | — | `BaustellenPostfach.jsx` n'offre qu'ajouter (l.288-291) et retirer (l.590) ; `DatencenterView.jsx:78` `verschieben` ne déplace que l'ordre des **catégories** | — | **MANQUE** |
| Krug rattache les deux Tankbelege à la Baustelle | `ln` → rattachement | `LnManagementView.jsx:958` `tankbelegZuordnen(b, pickKey, kastenTitel, note)` | `kraftstoffRepository` rattachement | EXISTE |
| Feld dépose le certificat au `fzpostfach` ; il n'apparaît pas au Postfach chantier | `fzpostfach` (FUHRPARK) | `FuhrparkBereich.jsx` `PostfachTab` (l.713 suppression, l.745) — deux magasins distincts | `fuhrparkRepository.fahrzeugDokumentAnlegen` | EXISTE |
| Winter ouvre `statzuord` : pièces cliquables par Zuordnung | `statzuord` (STATISTIK) | `StatistikBereich.jsx:1188` ; `ZuordnungItem` l.316-365 | `statistik` | PARTIEL — la carte porte montant, catégorie, date, source ; **aucun lien cliquable vers la pièce** |
| Zeidler supprime une photo floue ; la boîte **nomme la pièce** | `postfach` | `BaustellenPostfach.jsx:590` `frage({titel:"Dieses Foto wirklich entfernen?", text: f.name})` | suppression `dateien` | PARTIEL — nom du fichier oui, **date et auteur non** |

Réserves : pas d'écran de déplacement entre Postfächer ; le justificatif n'est pas cliquable depuis `statzuord` ; la boîte de suppression ne cite ni date ni auteur.

---

### S57 — Offline im Tunnel Ost · JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
| --- | --- | --- | --- | --- |
| L'app démarre hors ligne, session locale reconnue, écran en turc | AuthGate | `src/AuthGate.jsx` (session + langues) ; bandeau `OfflineLeiste.jsx:83` | session locale | EXISTE |
| Yılmaz confirme sa Schicht ; l'action entre en file « wartet auf Verbindung » | app MA → Plan | `SchichtBestaetigung` / `GanzeWocheLeiste.jsx:42` ; file `lib/storage.js:393` `ausstandMerken(key, json, "netz")` ; bandeau `OfflineLeiste.jsx:86` | `bestaetigung` | EXISTE |
| Il scanne le QR de `P-RL-0046` hors ligne | app MA → Material | `MaterialMaBereich.jsx:384` + `MaterialScan.jsx` | `bewegungBuchen` (mise en file) | EXISTE |
| Il photographie l'installation ; la photo entre en file | app MA / `postfach` | `lib/files.js` `saveFile` + file `ausstand` | dépôt `dateien` | EXISTE |
| Il tente une `KraftstoffAnfrage` : l'écran **dit pourquoi** et n'enregistre rien à moitié | Stepper étape 5 | `KraftstoffAnfrage.jsx:604` « **Berechnung folgt (offline eingereicht)** » ; erreurs l.634 `{tt(fehler)}` | `kraftstoff/km.js` | EXISTE |
| Retour du réseau : la file se vide dans l'ordre, une seule fois | bandeau | `OfflineLeiste.jsx:98` **« Jetzt senden »** / l.95 « Prüfen & senden » ; `lib/storage.js:340` `ausstandErledigt` | file `ausstand` | EXISTE |
| La file est liée au **compte**, pas à l'appareil | — | `lib/storage.js:460-469` (`window.storage.kontoId()`, garage `ausstand:fremd` par compte) | file `ausstand` | EXISTE |
| Ritter voit l'unité sortie à **05:48** (heure du geste) | `matverfolgung` | `MaterialVerfolgung.jsx` (colonne ts) | `bewegungBuchen` (ts du geste) | EXISTE |
| Haas voit la Bestätigung sur `unbest` à 05:42 | `unbest` (KOMMUNIKATION → Bestätigungen) | `UnbestaetigtBoard` App.jsx:2137 | `bestaetigungRepository` | EXISTE |

---

### S58 — Eine Rechnung, eine Baustelle · JOUABLE AVEC RÉSERVE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
| --- | --- | --- | --- | --- |
| Winter ouvre `rentab` et reçoit la facture | `rentab` (STATISTIK → Rentabilität), statistiker (roles.js:187) | `StatistikBereich.jsx:1195` ; `RechnungZeitraumVorschlag` l.377 | `statistik` rentabilité | EXISTE |
| Il tente de répartir la facture sur deux Baustellen : **refus nommé** | `finanzen` (Kosten & Erlöse) / `rentab` | l'affectation se fait par **Rechnungs-Nr. au Kasten** (App.jsx:4019, l.8716) — un Kasten = une Baustelle ; aucun message de refus n'existe pour une tentative de partage | `fin.rechnungen` | PARTIEL — la règle est structurelle, **jamais dite** |
| Le **Kostenmodell** agrège les cinq postes, total et marge | `statkosten` | `StatistikBereich.jsx:1199` `KostenTab`, `kostenmodell` l.786 | `statistik` `kostenmodell` | EXISTE |
| Chaque poste est **cliquable** vers sa pièce | `statkosten` / `statzuord` | `ZuordnungItem` l.316-365 : montant, catégorie, date, source `quelleLabel` l.324 — **pas de lien** | — | **MANQUE** |
| Winter propose une `kosten_zuordnung`, la Chefin accepte | `statzuord` | `StatistikBereich.jsx:346` **« Vorschlag annehmen »**, l.351 **« Ablehnen → pauschal »**, l.364 **« Zuordnen »** (manuel) | `statistik/entscheidungen.js` | EXISTE |
| Kroll ouvre `projekte` : Soll/Ist bouge, Nachtrag détecté | `projekte` (PROJEKTMANAGEMENT), projektmanager (roles.js:220) | `ProjekteBereich.jsx:277` (Soll), l.345 **« Als Nachtrag erfassen »**, droit `darfSchreiben("nachtrag", drole)` l.88 | `nachtrag` | EXISTE |
| Jansen confirme la couverture du LN | `ln` | `LnManagementView.jsx:361` | `ln` | EXISTE |
| Sommer vérifie que la part *leerstand* n'entre pas au chantier | `unterkunft` → Übersicht | `UnterkunftUebersicht.jsx:77-85` | `unterkunft/logic.js` | EXISTE |

Réserves : aucun poste de coût n'est cliquable vers sa pièce d'origine ; le refus de partage d'une facture n'est jamais énoncé.

---

### S59 — Das Defizit und das entzogene Recht · NON JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
| --- | --- | --- | --- | --- |
| Winter ouvre `defizit`, déficit −1 280,20 € décomposé en 5 postes | `defizit` (STATISTIK → Defizit-Analyse) | `StatistikBereich.jsx:1200` `DefizitTab`, verdict l.1112, postes l.1054 | `statistik` `defizitAnalyse` | EXISTE |
| Il propose une **re-Zuordnung** chiffrée, motif écrit, refusable | `statzuord` | `StatistikBereich.jsx:346/351/364` | `statistik/entscheidungen.js` | EXISTE |
| le propriétaire retire à Winter le droit d'écriture sur `statzuord`, en pleine session | `stamm` → droits | `Stammdaten` App.jsx:2206 → `rechtUmschalten` l.9761 ; le domaine existe : `kosten: { label: "Kosten-Zuordnung", standard: ["master","chefin","statistiker"] }` (roles.js:755) | `stammdaten.schreibrechte` | EXISTE |
| Winter clique « vorschlagen » : **le bouton a disparu** et l'appel réseau refuse | — | `StatistikBereich.jsx` n'appelle **jamais** `darfSchreiben` (aucune occurrence) ; les boutons l.346-364 sont toujours armés. `statistik/repository.js` n'a **aucune garde de rôle** | `darfSchreiben("kosten", …)` (roles.js:776) | **MANQUE** |
| Winter garde la **lecture** du déficit | `defizit` | `StatistikBereich.jsx:1200` (aucune garde → lecture disponible) | lecture | EXISTE (par défaut, non par règle) |
| le propriétaire rend le droit, la Chefin accepte, deux acteurs au Verlauf | `stamm` / `statzuord` | App.jsx:9750 `logEreignis("schreibrechte_geaendert")` ; décideur `herkunftText(kp.decision)` l.326 | `entscheidungen` | EXISTE |
| Réimputation d'un coût **Lohn** sur 09/2026 refusée mois clos + redirection | — | aucun écran ; `statistik/repository.js` n'interroge pas `abschlussRepository.istGeschlossen` | `istGeschlossen` (abschluss/repository.js:199) | **MANQUE** |
| La re-Zuordnung **Kfz** passe (deux serrures distinctes) | `statzuord` | par absence de tout verrou côté statistik, elle passe — mais pas par une règle | — | PARTIEL |
| Krug et Sommer vérifient l'immobilité du carburant et du logement | `fuel` → Bericht · `unterkunft` → Übersicht | `LeitstandBericht.jsx` · `UnterkunftUebersicht.jsx:77` | lecture | EXISTE |
| Kroll voit le déficit remonté au projet | `projekte` | `ProjekteBereich.jsx:281` | `projekte` | EXISTE |

Réserves : le cœur du scénario (droit retiré qui mord écran **et** réseau ; verrou Lohn qui refuse un coût Lohn mais pas un coût Kfz) n'a aucun écran ni aucune garde.

---

### S60 — Die ganze Woche KW38: vom Lager bis zur Bilanz · NON JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
| --- | --- | --- | --- | --- |
| Haas boucle KW38, Woche bestätigt | `plan` | App.jsx:2127 (pas de bouton « Woche bestätigen » côté Dispo — cf. S41) | écriture Kasten | PARTIEL |
| Le covoiturage propose `P-FG-KW38`, Marquardt confirme | `fahrgemeinschaft` → Vorschläge | `FgVorschlaege.jsx:172` puis l.219 | `bestaetigen` | EXISTE |
| Ritter sort 3 unités + 8 gilets ; Yılmaz scanne en turc | `material` → QR-Verfolgung · app MA → Material | `MaterialAktionSheet.jsx:129` · `MaterialMaBereich.jsx:384` | `bewegungBuchen` | EXISTE |
| Braun prend `-412` au QR : km, protocole, 2 photos | app MA, deep-link `?fz=` | `FahrzeugProtokollSheet.jsx:94/118` | `protokollAnlegen` | EXISTE |
| Kowalski dépose `KA-2026-0431` avec l'adresse exacte | app MA → Anträge → Kraftstoff | `KraftstoffAnfrage.jsx:451/461/645` | `einreichen` | EXISTE |
| Sommer facture le mois : 900,00 € versés, reste 700,00 € | `unterkunft` → Verträge | `UnterkunftVertraege.jsx:160`, reste l.74 | `zahlungRepository.erfassen` | EXISTE |
| Adam ajoute une Schulung, sans toucher la planabilité | `schulungen` (PERSONAL & KOSTEN) | `VerwaltungBereich` App.jsx:2226 | `schulungen` | EXISTE |
| Ausfall bezahlt sur les 4 Schichten du 17.09 | `plan` | `lib/woche.js:159` + cascade App.jsx:3588 | `stornoKaskade` | EXISTE |
| Zeidler clôt la Durchführung : Ist-Zeiten + Präsenz **anwesend** | `durchfuehrung` | `DurchfuehrungBoard.jsx` App.jsx:2140 ; `PraesenzKontrolle` monté `DurchfuehrungBoard.jsx:534` | `durchgefuehrtSetzen` | EXISTE |
| Zeidler verse la semaine au `postfach` ; Braun rend `-412` ; Ritter reçoit 2/3 | `postfach` · MA · `material` | `BaustellenPostfach.jsx:408` · `FahrzeugProtokollSheet.jsx:118` · `MaterialVerfolgung.jsx:469` | dépôts + `rueckgabeEntscheiden` | EXISTE |
| Le radar tire sur la 3ᵉ unité, relance à Yılmaz avec **sa** quantité | `material` → Vorschläge | `MaterialVorschlaege.jsx:91` (« Noch bei » + quantité par porteur) | `material/logic.js` | EXISTE |
| Jansen accepte le LN, Krug vérifie les Belege, Pfaff prépare 09/2026 | `ln` · `fuel` · `lohnmonat` | `LnManagementView.jsx:361` · `LeitstandBelege.jsx:40` · App.jsx:2161 | `ln`, `belegPruefen`, `lohn` | EXISTE |
| Winter facture, la Chefin décide, Kroll voit son projet | `rentab`/`statzuord` · `projekte` | `StatistikBereich.jsx:346` · `ProjekteBereich.jsx:345` | `statistik`, `nachtrag` | EXISTE |
| Le mois se ferme, puis **refuse** une écriture le 02.10 avec motif nommé | `lohnauto` → `MonatsAbschluss` | fermeture `MonatsAbschluss.jsx:156` ; le **refus** n'existe pour aucune écriture aval (kraftstoff/statistik n'appellent jamais `istGeschlossen`) | `abschlussRepository.schliessen` / `.istGeschlossen` | **MANQUE** (le refus) |
| le propriétaire bascule en **Demo-Modus** et rejoue le lundi | `konto` (TEAM → Mein Konto) | App.jsx:9929 **« 🎭 Demo-Modus starten »** / l.9928 « beenden » ; bandeau l.1346 | `modules/demo/global.js` | EXISTE |

Réserves : le verrou du mois clos ne refuse rien à l'écran ; pas de geste « Woche bestätigen » côté Dispo.

---

## AUDITEUR n°4 — ÉCRANS DES SCÉNARIOS S61 → S80 (lecture seule, `C:/Users/wilfr/josan-app`)

**Socle relevé une fois, valable pour les vingt scénarios**

| fait | source |
|---|---|
| Les vues d'un profil Dispo | `src/lib/roles.js:136` (`STATS_BASE`), `:137-240` (`DISPO_ALLOW`), `:256` (`ansichtenVon`) |
| Le menu latéral et ses entrées | `src/legacy/App.jsx:1495-1546` (`NAVG`), filtré par `allow` `:1787` |
| Le routage des vues Dispo | `src/legacy/App.jsx:2126-2258` |
| La coquille mobile du mitarbeiter — **6 onglets seulement** : Plan · Stunden · Chat · Material · Anträge · Profil | `src/legacy/App.jsx:10295-10297` |
| Les domaines d'écriture | `src/lib/roles.js:679-757` (`SCHREIB_BEREICHE`), réglables en `Stammdaten` `App.jsx:9755-9771` |
| Sujets par rôle (commande `darfVerwalten` du Brett) | `src/lib/roles.js:620-622` (`ROLE_TOPICS`) |

---

### S61 — Der Schichtfaden, der niemanden vergisst · **NON JOUABLE**

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Nina (einsatzleiter) pose 3 hommes sur P-4102 Mo 07.09, KW37 | `plan` — « Wochenplan » | `App.jsx:2128` `<PlanEdit>` ; cellules du Kasten | `updateWeek` | EXISTE |
| Le fil de Schicht naît tout seul (`schichtKonvId`) | — (dérivé) | `modules/chat/logic.js:27` `schichtKonvId`, `:61` `maSchichten` | `chatRepository.schichtKonvId` `repository.js:126` | PARTIEL — la porte existe, mais l'écran groupe **par Baustelle**, pas par Schicht/jour (`chat/logic.js:134` `maBaustellen` ; `MaChatSchichten.jsx:98` « Ein Chat pro Baustelle ») |
| Nina écrit dans le fil **depuis la Dispo** | aucune | aucun — `MaChatSchichten` n'est monté **que** dans la coquille mitarbeiter (`App.jsx:11192`) ; la vue Dispo `msgs` est `MsgsView` (`App.jsx:6314`), le fil MA↔Dispo, pas le fil de Schicht | `chatRepository.senden` `repository.js:328` | **MANQUE** |
| Topic `allgemein` / `material` sur le message | — | aucun champ : `baueChatNachricht` ne porte pas de `topic` (`chat/logic.js:179`) | — | **MANQUE** |
| Kadir (`tr`) ouvre l'onglet Chat et répond | onglet **Chat** | `App.jsx:10312` ; `MaChatSchichten.jsx:315` bouton d'envoi `➤` | `chatRepository.senden` | EXISTE |
| Le fil compte 3 membres, Marek absent | onglet Chat | `MaChatSchichten.jsx:239` pastilles d'équipe | `schichtTeam` `chat/logic.js:42` | EXISTE |
| Silke (material) poste dans le même fil | aucune | idem : pas d'écran Dispo du fil de Schicht | — | **MANQUE** |
| Jörg (teamleiter) ouvre le fil archivé, saisie morte, motif `archiviert` | aucune pour son rôle | le verrou existe côté MA (`MaChatSchichten.jsx:285,296`) et la porte le dit (`chat/logic.js:234` `darfSenden`) | `darfSenden` | PARTIEL — le verrou existe, **pas l'écran pour ce rôle** |
| Réservation Material 2 × MAT-SIG-118, Bestand inchangé | `material` | `MaterialAktionSheet.jsx` / `MaterialLage.jsx:57` | `materialRepository` | EXISTE |
| 2 cloches « Neue Nachricht », 0 pour Marek | cloche | `NotificationBell.jsx:87` | `notificationsRepository.list` | EXISTE |

**Réserves :** le fil de Schicht n'a **aucun écran Dispo** — ni einsatzleiter, ni material, ni teamleiter ne peuvent y écrire depuis leur propre profil ; le seul chemin (`Nur-Ansicht`) est explicitement en lecture seule (`roles.js:428` `MA_ANSICHT_SPERRWORT`). Le `topic` d'un message de chat n'existe pas dans le modèle.

---

### S62 — Der Aushang, den drei nicht gelesen haben · **NON JOUABLE**

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Nina (einsatzleiter) publie l'Anschlag (titre, `zielgruppe`, `gueltigBis`, PDF joint) | `msgs` — « Mitteilungen » | `SchwarzesBrett.jsx:93-109` (Titel · Text · Zielgruppe · Gültig bis · 📎 Datei anhängen · **Veröffentlichen**) | `anschlaegeRepository.erstellen` `repository.js:37` | PARTIEL — le formulaire n'est rendu que si `darfVerwalten` (`App.jsx:6402` = `allTopics`), or **einsatzleiter n'a que 2 sujets** (`roles.js:621`) : **pas ce rôle** |
| Elle coche **Lesebestätigung Pflicht** | — | aucun contrôle : `baueAnschlag` ne porte pas de champ « pflicht » (`anschlaege/logic.js:214-229`) | — | **MANQUE** |
| Cloche `wichtig` aux 6 Mitarbeiter + Dispo | cloche | `anschlaege/hooks.js:88-93` `sendeAlle` | `notificationsRepository.sendeAlle` | EXISTE |
| Kadir (`tr`) ouvre Anschläge, ouvre le PDF, tape « gelesen & verstanden » | onglet **Chat** (le Brett y est encastré, `App.jsx:11190`) | `MaAnschlaege.jsx:43` (📎 PDF) et `:50` bouton `gelesen & verstanden ✓` | `anschlaegeRepository.alsGelesen` `repository.js:119` | EXISTE — mais l'écran est **dans l'onglet Chat**, il n'y a pas d'onglet « Anschläge » (`App.jsx:10295`) |
| Meike lit la colonne **« Wer hat nicht gelesen »** (Ionuț, Dorian, Ayşe, Marek) | `msgs` | `SchwarzesBrett.jsx:179` n'affiche qu'un **compte** (`b.gelesen/gesamt`) ; aucune liste nominative | `lesungenBilanz` `logic.js:198` (rend des nombres) | **MANQUE** |
| Elle clique **« Erinnern »**, relance aux 4 seuls | — | aucun bouton | aucune porte : le repository n'a que `list · lesungen · erstellen · alsGelesen · loeschen` (`repository.js:33,34,37,119,78`) | **MANQUE** |
| Jörg planifie Ionuț ; bandeau « Unterweisung nicht bestätigt », sans blocage | `plan` | aucun bandeau d'Anschlag non lu dans le Kasten (`App.jsx:4023` ne porte que le bandeau **Stellungnahme**) | — | **MANQUE** |
| L'Anschlag expire le 16.09 et quitte le Brett | — | `anschlaege/logic.js:146` `istGueltig`, appliqué `:167` | `anschlaegeRepository.list` | EXISTE |

**Réserves :** trois actes du récit n'ont ni bouton ni porte (obligation de lecture, liste des non-lecteurs, relance) ; le publiant du récit n'a pas le droit d'écran.

---

### S63 — Die Glocke des negativen Befunds · **NON JOUABLE**

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Nina clôt la Kontrolle : Ionuț `abwesend`, Ist `00:00` ; Ayşe `22:05–06:00` | `durchfuehrung` — « Durchführung » | `App.jsx:2145` `<DurchfuehrungBoard>` ; `DurchfuehrungBoard.jsx:207` (motif obligatoire), `:226` « Alle bestätigen » | `durchfuehrungRepository.kontrolleAbschliessen` | EXISTE |
| Cloche `kritisch` chez Ionuț en `ro`, `info` chez Ayşe en `tr` | cloche | `NotificationBell.jsx:87` ; langue du **lecteur** via `tt()` | `notificationsRepository.sende` | EXISTE |
| Ionuț **accuse réception** depuis la cloche | cloche | `notifications/logic.js:359` action `ack` « Zur Kenntnis genommen » (posée d'office sur toute `kritisch`) ; `NotificationCenter.jsx:79` | `notificationsRepository.bestaetigen` | EXISTE |
| Il **écrit un motif** (« Am rămas blocat… ») | — | aucun champ : `NotificationBell.jsx:82` appelle `ablehnen(n.id)` **sans `grund`**, et aucune boîte ne le demande | `notificationsRepository.ablehnen(who,id,grund)` `repository.js:198` — le 3ᵉ argument n'est jamais fourni par un écran | **MANQUE** |
| Tobias voit l'équipage `FG-4103-0915` sans conducteur, alerte « kein Fahrer » | `fahrgemeinschaft` | `FgVorschlaege.jsx:249` affiche `ohneFahrer` — mais c'est la sortie du **moteur de propositions** (`fahrgemeinschaft/logic.js:853,876`), pas l'alerte d'un équipage **existant** dont le conducteur tombe | `fahrgemeinschaftenRepository.statusSetzen` `repository.js:464` | PARTIEL |
| Petra lit 0,00 h pour Ionuț au Lohn-Monat 09 | `lohnmonat` / `lohnauto` | `App.jsx:2160`, `LohnBereich.jsx` | `lohnRepository.monat` | EXISTE |
| La Bestätigung d'Ionuț reste posée (statut « bestätigt, nicht durchgeführt ») | `unbest` | `UnbestaetigtBoard.jsx` | `bestaetigungRepository` | EXISTE |

**Réserves :** l'accusé de réception existe, le **motif écrit par le Mitarbeiter depuis la cloche n'existe pas** ; l'alerte « équipage sans conducteur » n'existe que dans le moteur de propositions.

---

### S64 — Die Aufgabe, die eine Abteilung annimmt · **JOUABLE AVEC RÉSERVE**

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Sabine voit « 3 Baustellen ohne LN » au GfCockpit | `gfcockpit` — « Zahlen-Cockpit » | `App.jsx:2236` `<GfCockpit>` ; `GfCockpit.jsx:322` « MORGEN-DIGEST » | `lnManagementRepository` | EXISTE |
| Elle **attribue** une Aufgabe à l'Abteilung `lnb` (titre, priorité, deadline) | `gfcockpit` | `GfCockpit.jsx:222-247` — « AUFGABE ZUWEISEN », champs *An Abteilung · Priorität · Deadline · Titel · Beschreibung*, bouton **Zuweisen** `:247` | `koordinationRepository.todoSpeichern` | EXISTE |
| Cloche `wichtig` chez Ralf, menant à sa TodoEcke | cloche → `todos` | `App.jsx:2249` `<TodoEcke>` | `aufgabeZugewiesenNotif` `koordination/repository.js:52` | EXISTE |
| Ralf soumet son **organisation** (`organisationDeadline` 21.09) | `todos` — « Meine Aufgaben » | `TodoEcke.jsx:268-273` — champ date + bouton **« 📤 An Auftraggeber:in melden »** | `koordinationRepository.todoOrganisation` | EXISTE |
| … avec le **message** joint « P-4101 heute, P-4102 Freitag… » | `todos` | pas dans le même geste : le message passe par le fil séparé « Nachrichten » (`TodoEcke.jsx:180-183, 284`) | `koordinationRepository.todoNachricht` | PARTIEL |
| Cloche « Organisation eingereicht » chez Sabine | cloche | `organisationVorgeschlagenNotif` `koordination/repository.js:52` | idem | EXISTE |
| Sabine **accepte** l'organisation | `ueberwachung` — « Überwachung » | `TeamleiterBereich.jsx:640` bouton **« ✓ Organisation akzeptieren »** ; `:569` | `koordinationRepository.todoOrganisationAkzeptieren` `repository.js:267` (idempotent `:276`) | EXISTE |
| Ralf écrit à Kadir depuis le canal LN → Sakra, **Nina et Jörg dedans** | `ln` — « Leistungsnachweise » | `LnManagementView.jsx:802` `<SakraKanal>` | `useSakraKanal` | PARTIEL — `ln` n'est pas dans les vues de l'**einsatzleiter** (`roles.js:172`) : Nina ne peut pas être dans le groupe |
| Kadir dépose son LN depuis le téléphone | onglet **Anträge** → « Leistungsnachweise » | `App.jsx:11273` (entrée conditionnée par `istLnPflichtig`), `<SakraLnBereich>` `App.jsx:11266` | `lnRepository.einreichen` `ln/repository.js:66` | EXISTE |
| Ralf **accepte** le LN ; le fichier arrive au Postfach P-4101 | `ln` puis `postfach` | `LnManagementView.jsx:361` **« ✓ Akzeptieren »** ; `App.jsx:2196` `<BaustellenPostfach>` | `lnManagementRepository.akzeptieren` | EXISTE |
| Statistik : 3 → 2 chantiers sans LN | `rentab` / `statzuord` | `StatistikBereich.jsx:1180` | `statistikRepository.uebersicht` | EXISTE |

**Réserves :** l'organisation se soumet sans son message dans le même geste ; l'einsatzleiter n'a pas accès au canal LN↔Sakra.

---

### S65 — Die Note, die einer Entscheidung folgt · **NON JOUABLE**

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Nina note le retard de 38 min à la Durchführung | `durchfuehrung` | `App.jsx:2145` `<DurchfuehrungBoard>` | `durchfuehrungRepository.kontrolle` | EXISTE |
| L'app **propose** l'événement `puenktlichkeit` (−4), note 100 → 96, sans acter | — | pas d'écran de « proposition en attente » ; la porte écrit directement | `notationRepository.puenktlichkeitBuchen` `notation/repository.js:264` | PARTIEL |
| Une **Stellungnahme** part vers Tomasz, statut `offen`, délai 72 h | `notation` — « Notation & Stellungnahme » | `StellungnahmeBereich.jsx:55-87` « Stellungnahme erfassen » (Baustelle · Betreff · Beschreibung · Verursacher · **Speichern**) | `notationRepository.stellungnahmeSpeichern` `:275` | EXISTE |
| **Tomasz répond depuis son téléphone** (« Pociąg z Hanau odwołany ») | aucune | aucun écran mitarbeiter : `StellungnahmeBanner` est monté **dans le Kasten du Wochenplan Dispo** (`App.jsx:4023`) et n'a **aucun champ de réponse** (composant entier lu : 35 lignes, lecture seule) ; les 6 onglets MA n'en portent pas (`App.jsx:10295`) | `notationRepository.stellungnahmeStatus` `:366` | **MANQUE** |
| Jörg lit la réponse et **décide** « kein Verschulden » | `notation` | `StellungnahmeBereich.jsx:267` bouton **« ✓ kein Verschulden »** (+ `:266` « Verschulden festgestellt », Begründung `:256`) | `notationRepository.schuldEntscheiden` `:396` | EXISTE |
| La note revient à 100 / stufe `gut` | `notation` | `StellungnahmeBereich.jsx:246` | `noteSumme` / `noteStufe100` | EXISTE |
| L'assistant cesse d'écarter Tomasz du Sa 26.09 | `plan` | `einsatzsteuerung/planungsAssistent.js` (moteur) — l'affichage de la proposition dans le Wochenplan n'a pas été trouvé à l'écran | — | PARTIEL |
| Jörg pose une Aufgabe à `fahrgemeinschaft` | `todosall` — « Alle Aufgaben » | `TeamleiterBereich.jsx:167-207` « Aufgabe zuweisen » → **Zuweisen** `:207` | `koordinationRepository.todoSpeichern` | EXISTE |

**Réserves :** le Mitarbeiter n'a **aucun écran** pour voir ni répondre à une Stellungnahme — le récit repose entièrement dessus.

---

### S66 — Eine Rechnung, eine Baustelle — und der Registerimport · **JOUABLE AVEC RÉSERVE**

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Ralf (lnb) importe le Rechnungsausgangstabelle (41 lignes) dans `state:rechnreg` | `finanzen` — « Kosten & Erlöse », onglet **Daten** | `App.jsx:9165` — `<label class="btn-dark filebtn">` **« Rechnungsausgang (.xlsx) wählen »**, `onChange={upReg}` | `setRechnreg` `App.jsx:991` | PARTIEL — `finanzen` n'est **pas** dans les vues du `lnb` (`roles.js:236`) : Ralf ne peut pas importer |
| L'app propose 3 Zuordnungen par A-Nummer | `ln` | `LnManagementView.jsx:794` `<RechnungAbgleich>` ; `RechnungAbgleich.jsx:61` `vorschlagListe` | `lnManagementRepository.rechnung*` | EXISTE |
| Il **accepte** les deux premières | `ln` | `RechnungAbgleich.jsx:38` `rechnungBestaetigen` | idem | EXISTE |
| Il **refuse** la 3ᵉ et la repose **en mode période** (`von 14.09 bis 27.09`, A-Nr) | `ln` | `RechnungAbgleich.jsx:54` sélecteur `zrModus` (`manuell` / `zeitraum` / `anr`), `:119` `sendZeitraum` ; le mode `manuell` est **sans** Leistungszeitraum (`:51-52`) | `rechnungZeitraumZuordnen` | EXISTE |
| Ana lit l'Erlös / la marge de P-4101 en période `monat` | `rentab` — « Rentabilität je Baustelle » | `App.jsx:2178` `<StatistikBereich>` → `WirtschaftCockpit.jsx:272` « BAUSTELLEN-PILOTAGE » ; sélecteur `PeriodSwitch` `StatistikBereich.jsx:200` | `wirtschaft.pilotUebersicht` | EXISTE |
| Elle voit le déficit de P-4102 et ouvre la Defizit-Analyse | `defizit` — « Defizit-Analyse » | `StatistikBereich.jsx:1016` `DefizitTab` ; verdict `:1112` | `defizitAnalyse` | EXISTE |
| Elle **pose une mesure et la transmet** (cloche vers Sabine) | `rentab` (pas `defizit`) | l'onglet Defizit n'affiche les « MASSNAHMEN & HEBEL » qu'en **lecture** (`StatistikBereich.jsx:1145-1156`, aucun bouton) ; le geste existe ailleurs : `WirtschaftCockpit.jsx:413` `vorschlagen` → « Entscheidung vorgeschlagen ✓ — der Verantwortliche ist informiert » | `entscheidungRepository.vorschlagen` `statistik/entscheidungen.js` | PARTIEL — bouton présent sur l'**autre** écran que celui du récit |
| Sabine remonte du chiffre à sa ligne source (14 280 € → RE-2026-0912 → registre) | `gfcockpit` | `GfCockpit.jsx:295-305` affiche les agrégats ; aucun clic de traçabilité vers la ligne du registre n'a été trouvé | — | PARTIEL |
| Petra constate le Lohn-Monat inchangé | `lohnmonat` | `App.jsx:2159` | `lohnRepository.monat` | EXISTE |

**Réserves :** l'import du registre est hors des vues du `lnb` ; la « mesure transmise » vit sur `rentab`, pas sur `defizit` ; la traçabilité chiffre → ligne du registre n'a pas d'écran.

---

### S67 — Der LN, der seine Datei mitbringt · **JOUABLE AVEC RÉSERVE**

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Dorian photographie et dépose son LN depuis « l'onglet LN » | onglet **Anträge** → entrée « Leistungsnachweise » | `App.jsx:11273` `<button class="kf-entry">⭐ Leistungsnachweise` (conditionné `sakra=istLnPflichtig` `:11258`) → `<SakraLnBereich>` `:11266` | `lnRepository.einreichen` `ln/repository.js:66` | PARTIEL — l'onglet **LN** du récit n'existe pas ; c'est une entrée de l'onglet Anträge, et elle disparaît si l'homme n'est pas Sakra/LN-pflichtig |
| Hors réseau : la pièce entre en file d'attente liée au compte | bandeau global | `App.jsx:1321` `<OfflineLeiste/>` — dit la coupure et **compte** la file | file d'attente `sSet` | EXISTE |
| 14 h 31, le réseau revient, la pièce part **une seule fois** | idem | `App.jsx:1404` (commentaire de garde) | idem | EXISTE |
| Cloche `info` vers `dispo:lnb`, cible = LN-Management | cloche → `ln` | `notifications/logic.js:277` (registre des cibles) | `notificationsRepository.sende` | EXISTE |
| Ralf ouvre le LN, compare aux Ist-Zeiten, **accepte** | `ln` | `LnManagementView.jsx:351` (ouvrir la pièce — obligatoire, `:209` « Bitte zuerst den Nachweis öffnen »), `:361` **« ✓ Akzeptieren »** | `lnManagementRepository.akzeptieren` | EXISTE |
| L'acceptation coche `LN ✓` **et** ramène le fichier au Postfach P-4103 | `postfach` — « Baustellen-Postfach » | `App.jsx:2196` `<BaustellenPostfach>` | `dateienRepository.statusList` | EXISTE |
| Second dépôt = **doublon économique**, marqué, sans seconde cloche | `datencenter` | `DokumentPruefung.jsx:133` « ⧉ N **Dubletten** » | `qualitaet.dubletten` | EXISTE |
| Nina consulte le dossier du chantier | `postfach` | `App.jsx:2196` (`postfach` ∈ `STATS_BASE`, donc einsatzleiter) | idem | EXISTE |

**Réserves :** le dépôt du LN n'a pas d'onglet propre et n'apparaît que pour un Sakra/LN-pflichtig.

---

### S68 — Das Datencenter prüft ein Dokument, das ablaufen wird · **NON JOUABLE**

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Meike ouvre le Datencenter, filtre catégorie, trie `datum desc`, tri **mémorisé** | `datencenter` | `App.jsx:2190` `<DatencenterView>` ; `DatencenterView.jsx:139` « Sortieren nach », `:146` sens, `:99` « Kategorien ordnen », persistés par `dz.einst` | `datencenterRepository.einstellungen` | EXISTE |
| Elle ouvre **DokumentPrüfung** et passe le statut `neu` → `in_bearbeitung` | `datencenter` | `DokumentPruefung.jsx:128-210` — **quatre listes en lecture** (Dubletten · unvollständig · Qualität · abgelaufen), un seul bouton par ligne : « ansehen » `:166,187,210`. Aucun contrôle ne pose de statut | `datencenterRepository.statusSetzen` `datencenter/repository.js:176` — **appelée par aucun écran** (relevé : les seuls appelants de `statusSetzen` dans `src/` sont Fahrgemeinschaft, Projekte et Entscheidungen) | **MANQUE** |
| Elle saisit la note « Verlängerung angefordert » et **envoie la demande** à Ionuț | — | aucun champ, aucun bouton | — | **MANQUE** |
| Cloche `wichtig` chez Ionuț en `ro` | cloche | `NotificationBell.jsx:87` | `notificationsRepository.sende` | EXISTE (si quelque chose l'émet) |
| Ionuț dépose son nouveau permis **depuis sa Personalakte** | onglet **Profil** | `App.jsx:11322-11327` — dépôt d'un « Nachweis » (Bezeichnung + fichier) dans `state:qualis` | `saveFile` + `setQualis` | PARTIEL — la pièce entre dans les *Qualifikationsnachweise*, pas dans les *Mitarbeiter-Dokumente* de la Verwaltung |
| Meike contrôle, passe à `bearbeitet` et **met à jour la validité** | `dokumente` — « Dokumente & Scheine » | `App.jsx:2222` `<VerwaltungBereich view="dokumente">` (écran présent) ; le passage de statut Datencenter, lui, n'a pas de bouton (ci-dessus) | `verwaltungRepository.dokument` | PARTIEL |
| Bernd voit tomber l'alerte « ohne gültigen Führerschein » sur JO-SA 307 | `fzfuehrerschein` — « Führerscheine » | `App.jsx:2213` `<FuhrparkBereich>` ; garde `FahrzeugProtokollSheet.jsx:88` | `fuhrparkRepository.zuordnung` | EXISTE |
| Tobias voit Ionuț redevenir conducteur possible | `fahrgemeinschaft` | `App.jsx:2219` | `fahrgemeinschaftRepository` | EXISTE |
| Corbeille par erreur puis **restauration** avec le statut d'avant | `datencenter` | `DatencenterView.jsx:101` « 🗑 Papierkorb », `:217` **« ↩ Wiederherstellen »**, `:67` | `datencenterRepository` | EXISTE |

**Réserves :** le cycle de statut d'un document — le sujet même du scénario — n'a aucun écran ; la demande de renouvellement non plus.

---

### S69 — Wer hat was getan — der Verlauf über sechs Sprachen · **JOUABLE AVEC RÉSERVE**

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Petra accorde un Vorschuss de 300 € à Kadir, Lohnart 2000 | `antr` — « Anträge » | `App.jsx:2149` `<Antraege>` (décision GF/Teamleiter verrouillée dans le composant) ; suivi et abzug : `LohnabzuegeTab.jsx:197` « VORSCHÜSSE — ÜBERSICHT & ABZUG AM 15. », `:187` | `lohnRepository.vorschuss` | EXISTE |
| Elle pose un **Abzug Kraftstoff** de 78,42 € sur Ionuț | `lohnauto` (onglet Lohnabzüge) | `LohnabzuegeTab.jsx:68` **« 💶 Abzug bestätigen »**, refus motivé `:88-91` | `kraftstoffRepository.lohnabzugBestaetigen` `kraftstoff/repository.js:942` | EXISTE |
| Jörg ouvre le **Verlauf global**, filtre `jour = 30.09`, domaine `lohn` | `verlauf` — « Verlauf (wer hat was getan) » | `App.jsx:2205` `<VerlaufView>` ; filtres `VerlaufView.jsx:259` (Bereich), `:262` (Person), `:265-268` (heute / 7 Tage / 31 Tage / alles), `:270` (recherche) | `lib/verlauf.js` | EXISTE |
| Chaque ligne nomme qui / quoi / avant / après | `verlauf` | `VerlaufView.jsx:296` (👤 acteur + rôle), libellés par `AKTION_LABEL` → `tt()` | idem | EXISTE |
| Il bascule en `pl`, `ro`, `tr` — les libellés suivent | barre du haut | `App.jsx:2101` sélecteur `<select className="mbt-lang">` (`LANGS`) | `i18n.tt` | EXISTE |
| le propriétaire filtre par **semaine KW40** puis par **mois 09/2026** | `verlauf` | `VerlaufView.jsx:265-268` — seulement **fenêtres glissantes** (7 / 31 jours), pas de KW ni de mois calendaire, pas de `jahr` | idem | PARTIEL |
| Il tente de corriger une ligne : impossible, seule une **Richtigstellung** | `verlauf` | `VerlaufView.jsx:192` toast « Richtigstellung eingetragen — die ursprüngliche Zeile bleibt stehen. » ; marque `components/RichtigstellungMarke.jsx:116` | `korrekturEintrag` `lib/konsequenzen.js` | EXISTE |
| Petra retire le Vorschuss (300 → 0) | `antr` / `lohnauto` | `LohnabzuegeTab.jsx:70` « Ablehnen » ; statut d'Antrag `App.jsx:2149` | `antraegeRepository.status` | EXISTE |

**Réserves :** les périodes du Verlauf sont glissantes (7 / 31 jours) — ni `KW40` ni `09/2026` calendaires, donc l'égalité « KW40 ⊇ 30.09 ; 09/2026 ⊇ KW40 » n'est pas lisible à l'écran.

---

### S70 — Ein Türke, ein Pole, ein Rumäne · **JOUABLE AVEC RÉSERVE**

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Nina publie la semaine KW40 (2 Kästen) | `plan` | `App.jsx:2128` `<PlanEdit>` | `updateWeek` | EXISTE |
| 3 cloches composées **à la lecture** par `tt()` | cloche | `NotificationBell.jsx:87` ; texte rendu par `tt()` à l'affichage | `notificationsRepository.list` | EXISTE |
| Kadir choisit `Türkçe` **avant** le login, code PIN | écran de connexion | `AuthGate.jsx:20` `LANGUES = LANGS`, `:56` `.jg-lang` sélecteur, `:109-110` `setActiveLang` avant rendu ; choix conservé (`CLE_LANGUE` `:21`) | — | EXISTE |
| Toute la coquille en turc : Plan · Stunden · Chat · Material · Anträge · Profil | onglets MA | `App.jsx:10295-10297` — les 6 libellés passent par `tt()` | `i18n.tt` | EXISTE |
| Il **confirme** sa Schicht ; la cellule passe au vert chez Nina | onglet **Plan** → `plan` | `App.jsx:10264` `bestaetigungRepository.antwort` (bouton dans `MaPlan`) | `bestaetigungRepository.bestaetigen` | EXISTE |
| Tomasz : Schicht pendant un Urlaub approuvé → procuration §3.4 en polonais | onglet Plan | `MaGrosseWarnung` `App.jsx:10309` + `AbwesenheitenView` côté Dispo | `antraegeRepository` | PARTIEL — le mécanisme de « procuration §3.4 » n'a pas été retrouvé à l'écran MA |
| Ionuț voit l'Anschlag non lu, bouton d'accusé traduit | onglet **Chat** (Brett encastré) | `MaAnschlaege.jsx:36` (pastille), `:50` bouton `tt("gelesen & verstanden ✓")` | `anschlaegeRepository.alsGelesen` | EXISTE |
| Hanna assigne Haus Mainblick, lits 3 et 4, 12,00 €/nuit | `unterkunft` | `App.jsx:2216` `<UnterkunftBereich>` → `UnterkunftZuordnungen.jsx:39` « Zuordnung angelegt ✓ », `:107` | `unterkunftRepository.belegen` | EXISTE |
| Meike lit la **langue préférée** dans la Personalakte | `stamm` / onglet Profil MA | `App.jsx:10201-10203` — `<select value={me?.sprache}>` écrit dans `stammdaten.mitarbeiter[].sprache` ; lu partout (`App.jsx:1294, 6125, 6822`) | `setStammdaten` | EXISTE |
| Nina ouvre les 3 profils en « Nur-Ansicht », rien ne s'écrit | menu latéral | `App.jsx:2055` `<MaViewSwitch>` ; bandeau `App.jsx:10306`, mot `roles.js:428` `MA_ANSICHT_SPERRWORT` | `maAnsichtSchreibrecht` `roles.js:424` | EXISTE |

**Réserves :** la procuration §3.4 sur une Schicht tombant en Urlaub n'a pas d'écran identifié côté Mitarbeiter.

---

### S71 — Der Kraftstoff-Faden in Echtzeit, und das Recht, das mitten drin fällt · **JOUABLE AVEC RÉSERVE**

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Ionuț ouvre le **Stepper KraftstoffAnfrage**, trajet Hanau→Darmstadt, 41 km | onglet **Anträge** → « ⛽ Kraftstoff » | `App.jsx:11272` bouton `kf-entry` → `<KraftstoffBereich>` `App.jsx:11262` → `KraftstoffAnfrage.jsx` | `kraftstoffRepository.einreichen` `kraftstoff/repository.js:292` | EXISTE |
| Ercan **fixe** 30,00 € ; les deux montants restent visibles | `fuel` — « Kraftstoff » | `KraftstoffLeitstand.jsx:67` onglet « Anfragen » → `LeitstandAnfragen.jsx:170` **« Vorschlag »** et `:174` **« Freigegeben »** (champ), `:225` « Annehmen & senden », notiz obligatoire `:71` | `kraftstoffRepository.annehmen` `:534` | EXISTE |
| Fil de discussion demandeur ↔ Kraftstoff, temps réel | `fuel` / côté MA | `TransaktionsChat.jsx:54` « Chat zur Transaktion », `:72` champ, `:76` **Senden** | `kraftstoffRepository.chatSenden` `:1110` | EXISTE |
| Ercan **porte le montant à 33,50 €** (modification d'une libération déjà faite) | `fuel` | `LeitstandAnfragen.jsx:210` prévient d'un écart au Vorschlag, mais le geste passe par le même `annehmen` — aucune porte `freigabeAendern` (`kraftstoff/repository.js:262-1156` : pas de fonction de ce nom) | — | PARTIEL |
| le propriétaire (master) **retire à Ercan** le droit d'écriture `kraftstoff` | `stamm` — « Stammdaten » | `App.jsx:9762` `rechtUmschalten(bereich, rolle, an)` / `:9755` `rechteSetzen` / `:9765` « Standard » | `setStammdaten` → `stammdaten.schreibrechte` | EXISTE |
| Refus **sur la session vivante** à 06 h 21 | — | garde recalculée à chaque rendu (`App.jsx:1740` `schreibt:` recalculé depuis `SCHREIB_BEREICHE`), bandeau de perte de droit `App.jsx:9490-9497` | `darfSchreiben` `roles.js:776` | EXISTE |
| Le fil devient `nurLesen` pour Ercan | `fuel` | `TransaktionsChat.jsx:69` branche `nurLesen` | `darfSenden` | EXISTE |
| Ionuț dépose le **Tankbeleg** (Aral Hanau-Nord, 78,42 €), sans réclamation de la différence | onglet Anträge → Kraftstoff | `KraftstoffBereich` → `belegEinreichen` `kraftstoff/repository.js:345` (station, montant, fichiers) | idem | EXISTE |
| Le Tankbeleg entre au Postfach P-4105 et au Datencenter | `postfach` / `datencenter` | `App.jsx:2196` / `:2190` | `dateienRepository` | EXISTE |
| Statistik : +33,50 € (le libéré) sur P-4105 | `rentab` | `WirtschaftCockpit.jsx:281-284` | `statistikRepository.uebersicht` | EXISTE |

**Réserves :** modifier un montant **déjà libéré** n'a pas de porte propre ; le droit `kraftstoff` ne se règle que depuis `stamm`, hors des vues du teamleiter pourtant listé dans `DARF_RECHTE_AENDERN` (`roles.js:758`).

---

### S72 — Ein Aushang, der sich ändert, und einer, der verschwindet · **NON JOUABLE**

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Silke (material) publie un Anschlag `alle`, `gueltigBis 31.10`, sans Lesebestätigung obligatoire | `msgs` | `SchwarzesBrett.jsx:93-109`, bouton **Veröffentlichen** `:109` | `anschlaegeRepository.erstellen` | PARTIEL — `darfVerwalten = allTopics` (`App.jsx:6402`) ; `material` n'a qu'un sujet (`roles.js:622`) : **pas ce rôle** |
| Ayşe (`tr`) accuse lecture, Marek (`pl`) non | onglet Chat | `MaAnschlaege.jsx:50` | `alsGelesen` `repository.js:119` | EXISTE |
| Silke **modifie** le texte (« 06:00–09:00 ») | — | aucun bouton d'édition sur `SchwarzesBrett.jsx` (seuls 📎 `:162` et ✕ Löschen `:158`) | aucune porte : le repository n'a pas d'`aendern` (`repository.js:33,34,37,119,78`) | **MANQUE** |
| La modification **remet à zéro** les accusés + mention « geändert am … » | — | aucun mécanisme | — | **MANQUE** |
| 1 cloche `info` à la modification | — | — | — | **MANQUE** |
| Nina publie un second Anschlag **ciblé** `P-4105` avec pièce jointe | `msgs` | `SchwarzesBrett.jsx:96` sélecteur **Zielgruppe**, `:104` 📎 | `erstellen` | PARTIEL — einsatzleiter non plus n'a pas `darfVerwalten` |
| Ayşe ne le voit pas, Marek si | onglet Chat | `anschlaege/logic.js:37` `sichtbarFuer`, `:167` | `list` | EXISTE |
| Silke **supprime** le 1ᵉʳ Anschlag, confirmation exigée | `msgs` | `SchwarzesBrett.jsx:158` bouton ✕ `Löschen` + `:78` `frage({titel:"Diesen Anschlag löschen?"})` | `anschlaegeRepository.loeschen` `:78` | PARTIEL (même garde de rôle) |
| Le PDF reste au Datencenter en `archiviert` | `datencenter` | `DatencenterView.jsx:121` compteur « Archiviert » — mais **aucun écran ne pose ce statut** (cf. S68) | `datencenterRepository.statusSetzen` sans écran | **MANQUE** |

**Réserves :** la modification d'un Anschlag — le cœur du scénario — n'existe ni en bouton ni en porte.

---

### S73 — Nichts klingelt zweimal — Push, Serverspiegel, Snooze · **JOUABLE AVEC RÉSERVE**

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| La sentinelle TÜV pose la 1ʳᵉ Meldung (id dérivé), sans re-sonner aux 6 recharges | montée en permanence | `App.jsx:2084` `<FuhrparkWaechter/>` (ids déterministes) | `notificationsRepository.sende` `repository.js:240,585` | EXISTE |
| Dorian active le **push** | onglet **Profil** | `App.jsx:11477` `<PushOptIn toast={toast}/>` | `savePushSubscription` `:233,577` | EXISTE |
| Bernd ouvre le protocole d'Übergabe, signature sur le téléphone | `fzprotokoll` — « Übergabe-Protokolle » | `FahrzeugProtokollSheet.jsx:73` Übernahme/Rückgabe, `:93` Kilometerstand, `:114` **Unterschrift** (obligatoire `:50`) | `fuhrparkRepository.protokoll` | EXISTE |
| Dorian met la cloche en **snooze 24 h** (`stunden: 24`) | cloche | `notifications/logic.js:361` action `snooze` « Erinnerung » ; `NotificationBell.jsx:83` appelle `erinnern(n.id)` **sans heures** → défaut 3 h (`repository.js:208,508`) | `notificationsRepository.erinnern` | PARTIEL — le bouton existe, **le choix de 24 h n'a pas de champ** |
| Elle revient à l'heure dite | cloche | `repository.js:508` | idem | EXISTE |
| Tobias crée l'équipage `FG-4103-0918`, Dorian conducteur | `fahrgemeinschaft` | `App.jsx:2219` `<FahrgemeinschaftBereich>` ; `FgVorschlaege.jsx:316-322` | `fahrgemeinschaftenRepository` | EXISTE |
| Ercan libère 28,00 € pour le même trajet, une cloche et pas deux | `fuel` | `LeitstandAnfragen.jsx:225` | `kraftstoffRepository.annehmen` | EXISTE |
| Le TÜV fait est saisi ; la sentinelle **retire** sa cloche, snooze compris | `fzwartung` — « TÜV & Wartung » | `App.jsx:2213` `<FuhrparkBereich>` ; nettoyage `NotificationCenter.jsx:191` « 🧹 Erledigte aufräumen » | `raeumeAuf` / `zurueckziehenAlle` `repository.js:226,718` | EXISTE |
| Miroir serveur : lu sur le téléphone = lu sur la tablette | — | `repository.js:394` `_setStatusErstmals` (miroir `state:notifstatus`) | `markGelesen` | EXISTE |

**Réserves :** le snooze est fixé à la valeur par défaut du code (3 h) — aucun écran n'offre les 24 h du récit.

---

### S74 — Ein Ziel, das erreicht bleibt — und die Eskalation · **NON JOUABLE**

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Sabine pose un **Ziel** trimestriel (mesure `LN-Quote ≥ 95 %`, échéance, responsable) | `ziele` — « Ziele » | `App.jsx:2229` `<TeamleiterBereich view="ziele">` ; `TeamleiterBereich.jsx:500` `ko.zielStatus` | `koordinationRepository.zielSpeichern` `repository.js:372` | PARTIEL — le Ziel se pose, mais aucune **mesure automatique** (« LN-Quote ≥ 95 % ») n'est un champ de l'écran |
| La quote monte à 96 %, le Ziel bascule `erreicht`, cloche `info` | `ziele` | `TeamleiterBereich.jsx:500` (bascule **manuelle** de statut) | `zielStatus` `repository.js:430` | PARTIEL |
| P-4105 entre sans LN, la quote retombe à 94 %, le Ziel **reste** atteint | `ziele` / `ln` | `koordination/repository.js:430-443` (transition gardée) | idem | EXISTE |
| Un nouvel écart ouvre une **alarme distincte qui nomme P-4105** | `ueberwachung` — « Überwachung » | `TeamleiterBereich.jsx:120-130` « ESKALATIONEN & RADAR » — mais `eskalationen()` (`koordination/logic.js:567-591`) ne rend que des **comptes** (« N Aufgabe(n) überfällig ») ; aucune ligne ne nomme un chantier précis | `eskalationen` | PARTIEL |
| Jörg attribue une Aufgabe à `projektmanager` (Nachtrag N-2026-017, échéance 29.09) | `todosall` | `TeamleiterBereich.jsx:167-207`, bouton **Zuweisen** `:207` | `koordinationRepository.todoSpeichern` | EXISTE |
| **L'escalade part** : cloche `kritisch` chez Jörg **et** chez Sabine, nommant l'objet | — | aucun émetteur : pas de type de notification d'escalade dans le dépôt (recherche `aufgabe_eskaliert` / `EskalationNotif` : **0 occurrence hors tests**) ; le radar n'est qu'un compteur d'écran | — | **MANQUE** |
| Lukas soumet l'organisation, Sabine accepte | `todos` puis `ueberwachung` | `TodoEcke.jsx:273` / `TeamleiterBereich.jsx:640` | `todoOrganisation` / `todoOrganisationAkzeptieren` | EXISTE |
| Le Nachtrag passe `erfasst → Prüfung → eingereicht`, 3 480,00 € | `projekte` — « Projekte & Nachträge » | `ProjekteBereich.jsx:783` boutons de transition `→ {AKTION_LABEL[s]}`, `:237` « Nachtrag erfasst ✓ » | `projekteRepository.nachtrag` | EXISTE |
| Ana voit l'Erlös **offen** +3 480 €, `ist` inchangé | `rentab` | `WirtschaftCockpit.jsx:154` « offene Forderungen », `:284` colonne Prognose | `wirtschaft.prognoseRechnen` | EXISTE |

**Réserves :** l'escalade automatique d'une tâche sans réponse — le pivot du scénario — n'a ni émetteur ni écran ; le Ziel n'a pas de mesure automatique.

---

### S75 — Das Barème, das sich ändert und die Vergangenheit nicht anfasst · **JOUABLE AVEC RÉSERVE**

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Trois événements de Notation déjà au dossier (−2, −15, −3) | `notation` | `StellungnahmeBereich.jsx:246` | `notationRepository.bewertungHinzufuegen` `:194` | EXISTE |
| Jörg ouvre l'éditeur de barème et durcit `absenz −15 → −25` | `notation` — « Notation & Stellungnahme » | `StellungnahmeBereich.jsx:158` bouton **« ⚙ Bewertungsregeln »** → `:180-190` « Was ein Verstoß kostet » (une valeur + une case Aktiv par motif) | `notationRepository.regelnSpeichern` `:166` | EXISTE — l'écran n'est **pas** `BaremEditor.jsx` (celui-ci est le barème de l'Einsatzsteuerung, `einsatzsteuerung/components/BaremEditor.jsx:135`) |
| Il abaisse le seuil `gut` de 90 à 93 | `notation` | `StellungnahmeBereich.jsx:172` **« Stufe „gut" ab »** (+ `:175` mittel, `:169` Startwert) | idem | EXISTE |
| Il enregistre ; la règle vaut pour l'avenir, les 3 deltas restent | `notation` | `:217` **Speichern** ; `:125-135` « Änderungen am Bewertungsschema » (journal daté, `regelnVerlauf` `:147`) | `regelnDiff` `:119` | EXISTE |
| L'assistant de planification recalcule KW40 et **propose** d'écarter Ayşe | `plan` | moteur `einsatzsteuerung/planungsAssistent.js` ; aucun panneau de proposition retrouvé dans `PlanEdit` | — | PARTIEL |
| Nina refuse la proposition et planifie Ayşe quand même | `plan` | `App.jsx:2128` `<PlanEdit>` — rien ne bloque | `updateWeek` | EXISTE |
| Rappel de Stellungnahme sur la cellule d'Ayşe | `plan` | `App.jsx:4023` `<StellungnahmeBanner>` dans le Kasten | `useNotation` | EXISTE |
| Cloche `info` aux seuls notés dont la **Stufe** a changé | — | aucun émetteur retrouvé pour un changement de seuil | — | PARTIEL |
| Proposition et Stufe lisibles en `pl` / `tr` chez les Mitarbeiter | — | aucun écran MA de Notation (cf. S65) | — | **MANQUE** |

**Réserves :** l'éditeur de barème existe et protège le passé ; mais ni la proposition de l'assistant, ni la Stufe, ni la cloche ciblée n'ont d'écran — et le Mitarbeiter ne voit rien de sa note.

---

### S76 — Rentabilität über vier Perioden, und das Kostenmodell von Hand · **JOUABLE AVEC RÉSERVE**

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Le Lohnabschluss 09/2026 est clos la veille | `lohnauto` | `MonatsAbschluss.jsx:155` **« 🔒 Monat schließen »** | `abschlussRepository.schliessen` | EXISTE |
| Ana ouvre **KostenInventar** et voit remonter les coûts avec Vorschlag | `statzuord` — « Kosten-Zuordnung » | `App.jsx:2178` → `StatistikBereich.jsx:1178` monte `<KostenInventar>` **au-dessus** de `<ZuordnungTab>` ; `KostenInventar.jsx:120` en-têtes | `statistikRepository` | EXISTE |
| Elle **accepte** trois propositions | `statzuord` | `StatistikBereich.jsx:347` **« Vorschlag annehmen »** (et `:290` « Alle Vorschläge annehmen ») | `statistikRepository.zuordnen` | EXISTE |
| Elle **refuse** l'Unterkunft et la répartit **à la main** 48 / 48 | `statzuord` | `StatistikBereich.jsx:350` « Ablehnen → pauschal », `:348` **« Manuell zuordnen »**, `:361` « Zuordnen » | idem | PARTIEL — la répartition manuelle vise **une** Baustelle par geste ; un partage 48/48 sur deux chantiers en un acte n'a pas de champ |
| Elle pose un forfait manuel « Verwaltungspauschale » 3,5 % du Lohn | `rentab` (pas `statkosten`) | `WirtschaftCockpit.jsx:334` **« ✏ Regeln ändern »** → `:346` « Verwaltungs-Methode » (`% vom Erlös` / `je Schicht` / `je Monat`), `:354` « Verwaltungs-Wert », `:359` Speichern | `wirtschaftRegelnRepository.setzen` | PARTIEL — méthode « **% du Lohn** » absente (seulement % de l'Erlös) ; l'écran est `rentab`, pas `Kostenmodell` |
| Elle lit la Rentabilität en `tag / woche / monat / jahr` | `rentab` | `StatistikBereich.jsx:200` `PeriodSwitch` + « Heute » | `PERIODEN` | EXISTE |
| Elle pose une **Massnahme** chiffrée sur P-4102 et la transmet | `rentab` | `WirtschaftCockpit.jsx:413` `vorschlagen` → « Entscheidung vorgeschlagen ✓ — der Verantwortliche ist informiert » ; simulation `:410` | `entscheidungRepository.vorschlagen` | EXISTE — mais **pas** dans l'onglet Defizit-Analyse (`StatistikBereich.jsx:1145-1156`, lecture seule) |
| Lukas la voit pour son projet | `projekte` | `ProjekteBereich.jsx:275` | `projekteRepository` | PARTIEL — le lien mesure ↔ projet n'a pas été retrouvé |
| **Une Aufgabe naît de la mesure**, chez `teamleiter` | — | aucun appel : recherche `koordinationRepository` / `todoSpeichern` dans `src/modules/statistik/` et `src/lib/entscheidung*` : **0 occurrence** | — | **MANQUE** |
| Sabine reçoit une cloche `wichtig` et lit le Gewinn-Cockpit | `gfcockpit` | `WirtschaftCockpit.jsx:225-236` (cloche à id déterministe vers `STATISTIK_ALARM_EMPFAENGER`) ; `GfCockpit.jsx:295` | `notificationsRepository.sende` | EXISTE |

**Réserves :** la répartition d'un coût sur deux chantiers, le forfait « % du Lohn » et l'Aufgabe née d'une mesure n'ont pas d'écran.

---

### S77 — Wenn eine Baustelle verschwindet — die Kaskade der Akten · **NON JOUABLE**

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Nina passe les jours restants en **Storniert** | `plan` | `App.jsx:2128` `<PlanEdit>` (statut par cellule) | `updateWeek` | EXISTE |
| Cloches d'annulation vers les 3 hommes, dans leur langue | cloche | `App.jsx:6202,6219` (`m.sprache`) | `notificationsRepository.sendeAlle` | EXISTE |
| La Dispo **supprime le Kasten**, avec la **liste de ce que la suppression emporte affichée avant le clic** | `plan` | `App.jsx:4011` bouton `k2-mini danger` « Löschen » ; le plan de cascade existe (`lib/baustelleCascade.js`, importé `App.jsx:138` `baustellenLoeschplan`) et est **affiché** dans `SaatPanel.jsx:38` — mais je n'ai pas retrouvé la boîte de confirmation détaillée sur le geste du Kasten lui-même | `baustelleSidecarsLoeschen` | PARTIEL |
| Les pièces déjà classées passent `archiviert` et gardent leur origine | `datencenter` | `DatencenterView.jsx:121` (compteur) — **aucun écran ne pose le statut** (cf. S68) | `datencenterRepository.statusSetzen` sans écran | **MANQUE** |
| Le **LN accepté est dé-coché** (statut « ohne Baustelle ») | — | aucun bouton ; **aucune porte** : `ln/repository.js` n'expose que `list · einreichen · entfernen` (`:58,66,156`) — pas d'`entkoppeln` | — | **MANQUE** |
| La Rechnung reste au registre, Zuordnung défaite | `ln` | `RechnungAbgleich.jsx:38` `rechnungAufheben` | `lnManagementRepository` | EXISTE |
| Silke voit 3 sorties en **Rückgabe fällig**, radar 7 jours | `material` | `MaterialLage.jsx:130` **« Liegt draußen und wird nicht gebraucht »** avec compteur de jours `:137` | `materialRepository.rueckgabe` | EXISTE |
| Ana voit l'Erlös `ist` retiré et les coûts en `nicht zugeordnet`, avec alarme | `rentab` | `WirtschaftCockpit.jsx:207-215` (`nichtZugeordnet` → `wirtschaftsAlarme`), `:253` « WIRTSCHAFTS-ALARME » | `wirtschaft.pilotUebersicht` | EXISTE |
| Le fil de 23 messages suit le Kasten | onglet Chat | `chat/repository.js:344` `bloeckeVerschieben` | idem | EXISTE |

**Réserves :** le découplage du LN n'existe ni en écran ni en porte ; l'archivage des pièces n'a pas de bouton.

---

### S78 — Herkunft, Papierkorb und das Original · **JOUABLE AVEC RÉSERVE**

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Ayşe dépose son AU depuis sa Personalakte | onglet **Profil** | `App.jsx:11322-11327` (Bezeichnung + fichier) | `saveFile` + `setQualis` | PARTIEL — la pièce va aux Qualifikationsnachweise, pas aux « Mitarbeiter-Dokumente » |
| Bernd charge la facture d'atelier de JO-SA 307 | `fzpostfach` — « Fahrzeugpostfach » | `App.jsx:2213` `<FuhrparkBereich view="fzpostfach">` | `fuhrparkRepository` | EXISTE |
| Kadir dépose une photo de terrain → Baustellen-Fotos | onglet Plan / Material | `dateienRepository.fotosList` | idem | EXISTE |
| Ercan charge un Tankbeleg → Tankbelege | onglet Anträge → Kraftstoff | `kraftstoff/repository.js:345` | `belegEinreichen` | EXISTE |
| Ralf charge un LN → Leistungsnachweise | `ln` | `LnManagementView.jsx` | `lnRepository.einreichen` | EXISTE |
| Meike ne voit **que ses catégories** ; le propriétaire voit toute la maison | `datencenter` | `DatencenterView.jsx:126` **« 📥 Mein Bereich »** / `:128` **« 🗄 Ganzes Haus »** ; `:186` repli explicite | `kategorienFuer` / `nurMeineKategorien` | EXISTE |
| Elle change l'ordre des catégories et le tri, **mémorisés** après reconnexion | `datencenter` | `DatencenterView.jsx:99` « ⇅ Kategorien ordnen » → `:152` « Reihenfolge der Kategorien » ; `:139` « Sortieren nach », `:146` sens | `datencenterRepository.einstellungen` | EXISTE |
| Corbeille par erreur → Bernd **restaure** avec le statut d'avant | `datencenter` | `DatencenterView.jsx:101` « 🗑 Papierkorb », `:217` **« ↩ Wiederherstellen »** | `datencenterRepository` | EXISTE |
| Le **statut de traitement** de chaque pièce (`bearbStatusVon`) est posé | `datencenter` | badges seulement (`:112-121`, `:199`) ; **aucun contrôle ne pose de statut** (cf. S68) | `statusSetzen` sans écran | **MANQUE** |
| Cloche seulement pour les entrées qui appellent une lecture | cloche | `postfachEingangNotif` | `notificationsRepository.sende` | EXISTE |
| le propriétaire bascule en **Demo-Modus**, le Datencenter de démo est vide, puis retour | menu / `stamm` | `App.jsx:2262` `setDemoMode` (prop de `Stammdaten`) ; `modules/demo` | `demoOn` | EXISTE |
| Droit `verwaltung` retiré à 09 h 29, geste de 09 h 30 refusé | `stamm` | `App.jsx:9762` `rechtUmschalten` | `darfSchreiben` `roles.js:776` | EXISTE |

**Réserves :** le badge de statut se lit mais ne se pose pas ; le dépôt MA n'atterrit pas dans la bonne catégorie de la Verwaltung.

---

### S79 — Der Verlauf, der nichts vergisst — auch nicht den Irrtum · **JOUABLE AVEC RÉSERVE**

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Nina tente de corriger la Durchführung d'un mois **clos** : refus motivé | `durchfuehrung` | `DurchfuehrungBoard.jsx:246` bandeau **« 🔒 Abgeschlossener Monat: … »** ; `:234` compte les Schichten « aus abgeschlossenen Monaten übersprungen » | `abschlussRepository` | EXISTE |
| Le refus lui-même laisse une trace | `verlauf` | `VerlaufView.jsx:287` | `logEreignis` | EXISTE |
| **Jörg (teamleiter) rouvre** le mois 09/2026 | — | l'écran existe : `MonatsAbschluss.jsx:93` `oeffnen` (bouton dans le bloc « Monat wieder öffnen ») — mais il est monté **dans `LohnBereich.jsx:534`**, vue `lohnauto`, que le teamleiter **n'a pas** (`roles.js:239`) ; et `SCHREIB_BEREICHE.abschluss` = `master, chefin, lohn` (`roles.js:696`) | `abschlussRepository.oeffnen` | PARTIEL — la réouverture existe, **pas pour ce rôle** |
| Nina corrige : Ionuț `abwesend → anwesend`, Marek l'inverse | `durchfuehrung` | `App.jsx:2145` `<DurchfuehrungBoard>` | `durchfuehrungRepository.korrigieren` | EXISTE |
| Les lignes du 16.09 ne bougent pas : deux **Richtigstellungen** naissent le 08.10 | `verlauf` | `VerlaufView.jsx:192` ; renvoi croisé `components/RichtigstellungMarke.jsx:116` | `korrekturEintrag` `lib/konsequenzen.js` | EXISTE |
| La Notation suit **par décision** de Jörg | `notation` | `StellungnahmeBereich.jsx:263-268` | `notationRepository.schuldEntscheiden` | EXISTE |
| Petra rouvre le Lohn, ±115,63 €, total identique | `lohnauto` / `lohnmonat` | `App.jsx:2160,2159` | `lohnRepository.monat` | EXISTE |
| le propriétaire clôt à nouveau le mois | `lohnauto` | `MonatsAbschluss.jsx:155` / `:157` « Trotzdem schließen » | `abschlussRepository.schliessen` | EXISTE |
| Il lance un **Backup** et le restaure sur l'instance de test | `speicher` — « Speicher » | `App.jsx:2192` `<SpeicherView>` ; `lib/backup.js` | — | PARTIEL — l'export/import existe, une « instance de test » n'est pas un écran |
| Le Verlauf revient entier | `verlauf` | `VerlaufView.jsx:275` « Archiv einblenden » | `verlaufArchiv` | EXISTE |

**Réserves :** le teamleiter du récit ne peut ni voir ni actionner le Monatsabschluss (ni vue `lohnauto`, ni domaine `abschluss`).

---

### S80 — Der Sprachwechsel mitten im Satz — sechs Sprachen bis in den Export · **JOUABLE AVEC RÉSERVE**

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| le propriétaire ouvre l'**écran de balayage des langues** (6 langues × 6 écrans) | — | aucun écran de balayage ; le seul geste est le sélecteur global `App.jsx:2101` `<select className="mbt-lang">` (`LANGS`) | `i18n.setActiveLang` | PARTIEL — le balayage se fait à la main, écran par écran |
| Petra exporte le **Stundenzettel** de Kadir 09/2026 | `lohnauto`, onglet Nachweis | `NachweisTab.jsx:259` **« ⬇ PDF (Vorlage) »**, `:260` « 🖨 Drucken », sélection du Mitarbeiter `:266` | export PDF | EXISTE |
| L'export en `tr` : en-têtes traduits, valeurs au format `tr-TR`, nom de fichier lisible | idem | en-têtes composés par `tt()` (`NachweisTab.jsx:249`) et `activeLocale()` ; la langue de l'export **suit la langue de l'écran**, elle ne se choisit pas dans le geste | idem | PARTIEL |
| Le même export en `de`, comparaison au centime | idem | idem, après bascule du sélecteur global | idem | EXISTE |
| Kadir reçoit la cloche « Stundenzettel bereit » en turc, avec lien vers son Nachweis | cloche | `NotificationBell.jsx:87` ; cible `App.jsx:10276` (`z.tab`) | `notificationsRepository.sende` | EXISTE |
| Il bascule `tr → en` en plein écran de Nachweis ; `158,40` ne se reformate pas dans un champ | onglet **Stunden** | `App.jsx:10314` `<MaStunden>` ; garde de saisie `StabilesFeld` (`App.jsx:4013,4017`) | — | EXISTE |
| Le total **AZK** reste `+12,40 h` | `lohnauto` / onglet Stunden | `NachweisTab.jsx:276` « AZK Vormonat (h) », journal AZK `:221` | `state:nachweis` | EXISTE |
| Tomasz (`pl`) et Ionuț (`ro`) font le même geste sur **leurs propres** Nachweise | onglet Stunden | `App.jsx:10314` — l'écran MA montre les heures ; **l'export PDF du Stundenzettel n'existe que côté Dispo** (`NachweisTab.jsx:259`) | — | PARTIEL |
| le propriétaire lit le Verlauf de ces exports, libellés traduits à la lecture | `verlauf` | `VerlaufView.jsx:296` ; `verlauf/aktionen.js` `AKTION_LABEL` → `tt()` | `lib/verlauf.js` | EXISTE |
| Session morte chez Ionuț : écran en `ro`, langue conservée au retour | écran de session | `AuthGate.jsx:21` `CLE_LANGUE` (choix persisté), `:109-110` appliqué avant rendu | — | EXISTE |
| Les 6 exports rangés au Datencenter, catégorie « Lohn/Nachweise », statut `neu` | `datencenter` | `DatencenterView.jsx:192` — le classement existe, mais le statut ne se pose par aucun écran (cf. S68) | `sammleDokumente` | PARTIEL |

**Réserves :** pas d'écran de balayage des six langues ; la langue de l'export n'est pas un paramètre du geste mais celle de l'écran ; le Mitarbeiter ne peut pas exporter lui-même son Stundenzettel.

---

## Récapitulatif

| verdict | scénarios |
|---|---|
| **JOUABLE** | *aucun* |
| **JOUABLE AVEC RÉSERVE** | S64 · S66 · S67 · S69 · S70 · S71 · S73 · S75 · S76 · S78 · S79 · S80 |
| **NON JOUABLE** | S61 · S62 · S63 · S65 · S68 · S72 · S74 · S77 |

---

## Auditeur n°5 — écrans des scénarios S81 à S100 (lecture seule, `C:/Users/wilfr/josan-app`)

**Ce qui a été lu** : `src/AuthGate.jsx`, `src/legacy/App.jsx`, `src/lib/roles.js`, `src/lib/storage.js`, `src/lib/backup.js`, `src/components/OfflineLeiste.jsx`, `src/main.jsx`, `public/sw.js`, `src/modules/*/components/*.jsx`, `src/modules/demo/global.js`, `src/modules/abschluss/repository.js`.

**Sept constats de structure commandent la moitié des verdicts ci-dessous** (détail dans `ohne_bildschirm`) :

1. **Il n'existe aucun écran « Diagnose → Warteschlange ».** `DiagnoseView.jsx` n'affiche pas la file. La seule surface est le bandeau `OfflineLeiste.jsx` : il rend `ausstehendeSchreibungen().length` (l.36) et le nombre de retenues (l.37) — jamais la clé, jamais le motif (`netz`/`sitzung`/`verweigert`/`kollision`), jamais le compte. Dix des vingt scénarios lisent la file « dans Diagnose ».
2. **La file garée d'un autre compte n'a aucun écran.** `ausstehendeFremdeKonten()` (`storage.js:533`) n'est importée par aucun `.jsx`.
3. **Le Service Worker prend la main immédiatement** : `public/sw.js:98` `self.skipWaiting()`, `l.107` `clients.claim()`, et `main.jsx:63` enregistre sans écouter `updatefound`/`waiting`. Aucun bandeau « nouvelle version », aucun bouton d'acceptation.
4. **Le verrou du mois n'est consulté que par la Durchführung.** `abschlussRepository.istGeschlossen` (`abschluss/repository.js:199`) n'est appelée que par `durchfuehrung/repository.js:105,321`. Ni Lohn-Abzug, ni LN-Zuordnung, ni Freigabe Kraftstoff, ni case du plan.
5. **La langue d'un profil Dispo est une clé PARTAGÉE.** `setUi` écrit `app:ui` par `spiegelSchreiben` (`App.jsx:1026`) → `sSet` : une seule langue pour toute la maison. Seul le **Mitarbeiter** a la sienne (`App.jsx:1291-1294`, lue dans `stammdaten.mitarbeiter[].sprache`).
6. **Le Teamleiter ne peut pas atteindre l'écran des droits.** La section SCHREIBRECHTE est dans la vue `stamm` (`App.jsx:10005-10018`) sous la garde `DARF_RECHTE_AENDERN` (`App.jsx:9731`) — mais `stamm` n'est pas dans `DISPO_ALLOW.teamleiter` (`roles.js:149`).
7. **Le Werksreset n'a pas de champ motif** (`DiagnoseView.jsx:546-552` : seulement le mot « WERKSRESET ») et `werksReset(akteur, rolle)` (`demo/global.js:411`) n'accepte pas de `grund`.

---

### S81 — Die Tür spricht sechs Sprachen · JOUABLE AVEC RESERVE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Ute (verwaltung) crée P-MA-01 / P-MA-04 en Personalakte | `stamm` (Stammdaten) — verwaltung l'a (`roles.js:158`) | `App.jsx:10036` « + Mitarbeiter » ; colonnes Name/Startpunkt/Telefon/Geburtstag/E-Mail/Urlaub (`App.jsx:10023-10030`) | `stammdatenSchreiben` (`App.jsx:1033`) | EXISTE |
| Ute pose **Sprache = tr / fr** | — | aucun champ `sprache` dans la table MA (`App.jsx:10023-10034`) ; la langue MA n'est éditable que par le MA lui-même (`App.jsx:10201`, `11454`, `11515`) | `stammdaten.mitarbeiter[].sprache` | **PARTIEL** — la porte existe, le champ n'existe pour aucun profil Dispo |
| Ute coche **maPlanbar** | — | aucune case : `maPlanbar` est DÉRIVÉE des documents (`verwaltung/logic.js:156`) | `verwaltung/logic.js:156` | **PARTIEL** — fonction sans commande |
| le propriétaire (master) crée les deux Zugänge, sans mot de passe | `stamm`, colonne Konto (isAdmin) | `App.jsx:10032` bouton « Einladen » ; hint `App.jsx:10035` « die Person legt selbst ihr Passwort fest » | `inviteMA` → `callAdmin` (`App.jsx:9885`) | EXISTE (écran = Stammdaten, pas Datencenter) |
| Nadine (einsatzleiter) pose la Schicht 07.09 22:00–06:00 | `plan` (Einsatzplanung) | `PlanEdit` (`App.jsx:2600`) ; écriture réservée à `DISPO_PLAN_SCHREIBT` (`roles.js:527`) | `planungRepository.writeWeek` (`App.jsx:1032`) | EXISTE |
| Osman choisit **Türkçe** avant de taper son mot de passe | AuthGate | `AuthGate.jsx:467` `<select className="jg-lang" aria-label="Sprache / Language">`, choix gardé en `josan_login_lang` (`AuthGate.jsx:21`) | `setActiveLang` (`i18n.js`) | EXISTE |
| Menu / Wochenplan / Bestätigen / cloche en turc | app MA | `App.jsx:1291-1294` `setActiveLang(maByName(...).sprache)` | — | EXISTE |
| Osman confirme sa Schicht ; F5 ; double clic | vue MA « Meine Schichten » | `SchichtBestaetigung.jsx:79-81` « ✓ Bestätigen », garde `disabled={busy}` | `bestaetigungRepository` (via `sende`) | EXISTE |
| Marlène en **fr** en même temps qu'Osman en **tr** | AuthGate + app MA | même chemin ; la langue vit dans SA fiche, pas dans `app:ui` | — | EXISTE |
| Nadine relit l'état des confirmations | `unbest` | `UnbestaetigtBoard.jsx:299-317` (✓ / ✕ par Schicht) | `rueckRepository` / `bestaetigungRepository` | EXISTE |

Reserves : la langue et le planbar d'un Mitarbeiter ne se posent pas depuis la Verwaltung — le récit demande à Ute deux gestes qui n'ont pas de champ. Les autres actes sont complets.

---

### S82 — Die tote Sitzung mitten in der Lohnrunde · NON JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Petra ouvre LohnBereich, Lohn-Monat 09/2026 | `lohn` / `lohnmonat` | `LohnBereich.jsx` (sélecteur de mois, `l.311` `abschlussRepository.fuerMonat(mk)`) | `lohnRepository` | EXISTE |
| Petra saisit un **Abzug Vorschuss 200,00 €, Lohnart Vorschuss** | `lohn` → onglet Abzüge | `LohnabzuegeTab.jsx` ne porte que des Abzüge NÉS AILLEURS : « ✂ am 15. abgezogen » (`l.251`) sur un Antrag Vorschuss déjà genehmigt, et « Teilbetrag » (`l.254`) | `lohnRepository.vorschussAbziehen` | **PARTIEL** — aucun formulaire de saisie libre d'un Abzug avec Lohnart pour la Lohnbuchhaltung |
| Petra saisit la Rückforderung Kraftstoff **5,57 € Lohnart 2000** | `lohn` → Abzüge | `LohnabzuegeTab.jsx:67` « 💶 Abzug bestätigen » ; refus motivé `l.88-91` | `kraftstoffRepository.lohnabzugBestaetigen` | EXISTE |
| L'écran dit la vérité tout de suite : « Sitzung abgelaufen », retour AuthGate < 3 s | AuthGate | `AuthGate.jsx:214` `beiSitzungTot` → `setInfo(tt("Deine Sitzung ist abgelaufen …"))`, armé par `window.addEventListener("josan:sitzung-tot")` (`l.219`) ; émetteur `lib/sitzung-tot.js` depuis le 1er 401 de `storage.js` | `sitzungTotMelden` | EXISTE |
| Le bandeau ne ment PAS « rien n'est perdu » pendant les 401 | bandeau bas | `OfflineLeiste.jsx:82-86` — le texte « nichts geht verloren, sie werden automatisch gesendet » s'affiche dès qu'`offen>0`, **sans lire le motif** ; il n'est pas conditionné à l'absence de retenue `sitzung` | — | **PARTIEL** — la phrase menteuse peut coexister avec des entrées retenues |
| Petra relit ce qui est **en attente marquée « sitzung »**, compte = P-DP-LO | (Diagnose → Warteschlange) | **aucun écran** : `DiagnoseView.jsx` n'affiche pas la file ; `OfflineLeiste.jsx:89` ne rend qu'un compteur « N warten auf dein OK » | `ausstehendeSchreibungen()` (`storage.js:598`) rend key/ts/grund/konto — non rendus | **MANQUE** |
| Petra confirme la reprise (geste humain) | bandeau bas | `OfflineLeiste.jsx:94` « Prüfen & senden » → `ausstandBestaetigen` par clé (`l.71`) | `storage.ausstandBestaetigen` (`storage.js:579`) | EXISTE |
| Correction sur le **08/2026 déjà en Monatsabschluss : refusée avec motif** | `lohn` | aucune garde : `abschlussRepository.istGeschlossen` n'est appelée par aucun écran ni repository de Lohn (seul `durchfuehrung/repository.js:105`) | `abschluss/repository.js:199` sans consommateur côté Lohn | **MANQUE** |
| le propriétaire et Sandra lisent la mort de session au Verlauf | `verlauf` | `VerlaufView.jsx:244` (liste + CSV) — mais `lib/sitzung-tot.js` n'appelle **jamais** `logEreignis` | `verlauf.logEreignis` (`lib/verlauf.js:113`) | **MANQUE** |

---

### S83 — Ein Recht, das mitten in der Sitzung fällt · NON JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Silke (material) prépare l'Ausgabe sur `P-LAGER-HANAU` | `material` / `matverfolgung` | `MaterialAktionSheet.jsx:199` « ➡ Materialausgabe starten », `l.255` « ✓ Ausgabe verbindlich buchen » | `materialRepository.ausgabe` | EXISTE |
| Silke modifie la colonne Material de la case Andrei/07.09 | `plan` | `PlanEdit` (`App.jsx:2600`) ; droit `MATERIAL_SCHREIBT` (`roles.js:538`) via `darfSchreiben("material", …)` | `planungRepository.writeWeek` | EXISTE |
| **Tobias (teamleiter) ouvre les droits réglables et retire à material l'écriture du plan** | `stamm` → « SCHREIBRECHTE » | `App.jsx:10005-10018` (table `SCHREIB_BEREICHE`, cases par rôle) ; garde `darfRegelnAendern` (`App.jsx:9731`, inclut teamleiter) — mais **`stamm` n'est pas dans `DISPO_ALLOW.teamleiter`** (`roles.js:149`) | `setStammdaten({… schreibrechte})` (`App.jsx:9759`) | **PARTIEL** — le bouton existe, pas pour ce rôle ; seuls master et chefin l'atteignent |
| Silke, sans recharger, est refusée sur le plan avec motif, la colonne passe en lecture seule | `plan` | la relecture des droits vit dans `App.jsx:1733` (`ansichtenVon(wirksam)`) + `go()` (refus au **changement d'écran**, R06/A12, `App.jsx:2050`) — pas de re-garde de la cellule sur session vivante | `darfSchreiben` (`roles.js:776`) | **PARTIEL** — la règle est relue au prochain changement d'écran, pas sur le geste refusé |
| Silke écrit sur le Lager : cela passe | `material` | `MaterialAktionSheet.jsx:255` ; domaine `material` non touché | `materialRepository` | EXISTE |
| F5 : même verdict | — | `App.jsx:1733` recalcule le menu au montage | — | EXISTE |
| Andrei voit sa Schicht inchangée | app MA | `SchichtBestaetigung.jsx` | — | EXISTE |
| Cloche « Recht geändert » chez master et chefin | cloche | `rechtEntzogenNotif` (`notifications/ereignisse.js`, importé `App.jsx:74`) est armé pour la **personne visée**, pas pour master/chefin sur un changement de `schreibrechte` | `notificationsRepository.melde` | **MANQUE** |
| Le refus de 08:13 est tracé au Verlauf | `verlauf` | seule la MODIFICATION du droit est journalisée (`App.jsx:9748` `rechteSpur` → `logEreignis`) ; aucun refus d'écriture n'écrit au journal | `logEreignis` | **MANQUE** |
| Tobias rend le droit ; Silke réécrit | `stamm` | `App.jsx:10016` bouton « Standard » — inatteignable au teamleiter | — | PARTIEL |

---

### S84 — Profil wechseln, ohne sich zu verlieren · JOUABLE AVEC RESERVE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| le propriétaire utilise « Profil wechseln » et prend **chefin** | tiroir latéral / `konto` | `App.jsx:2068` « 🔀 Profil wechseln » ; `App.jsx:9536` (Mein Konto) ; `zurProfilwahl` (`App.jsx:528`) | `sessionStorage josan_drole:<mail>` | EXISTE — **conditionné à `droleList.length>1`** (`App.jsx:1370`, `roles.js:504`) : le compte doit porter plusieurs `droles` |
| La Startseite est celle de la chefin (GfCockpit) | `gfcockpit` | `DROLE_START.chefin = "gfcockpit"` (`roles.js:293`), appliqué par `startAnsicht` (`roles.js:318`) | — | EXISTE |
| Bascule vers **lohn** → LohnBereich 09/2026 | `lohnauto` puis `lohn` | `DROLE_START.lohn = "lohnauto"` (`roles.js:301`) ; `LohnBereich.jsx` | — | EXISTE |
| Bascule vers **statistiker** → WirtschaftCockpit, Rentabilität | `rentab` | `DROLE_START.statistiker = "rentab"` (`roles.js:298`) ; `WirtschaftCockpit.jsx` | `statistikRepository` | EXISTE |
| Il change la langue en **ro** en statistiker, puis rebascule : **chaque profil garde SA langue** | tiroir / barre | `App.jsx:2062` et `2101` : un seul `<select>` qui écrit `ui.lang` → `setUi` → `spiegelSchreiben("app:ui", …)` (`App.jsx:1026`), clé **partagée** | `sSet("app:ui")` | **MANQUE** — aucune langue par profil ; le choix suit la maison entière |
| La bascule du master ne change rien chez Ravi | second navigateur | ne tient que si `app:ui` n'est pas touché ; le geste précédent le touche | — | **PARTIEL** (conséquence de la ligne au-dessus) |
| Aucune Todo créée au nom de Petra | `todos` | `TodoEcke.jsx` — la bascule n'écrit rien | `koordinationRepository` | EXISTE (non-effet) |
| Le Verlauf porte 4 lignes « Profil gewechselt », auteur = le propriétaire | `verlauf` | `chooseDrole` / `zurProfilwahl` (`App.jsx:526-529`) n'appellent **pas** `logEreignis` | `logEreignis` | **MANQUE** |
| La langue du master revient à **de** au retour | barre | même sélecteur partagé | — | PARTIEL |

Reserves : le scénario est un scénario de non-effet, et c'est justement le sélecteur de langue qui produit un effet global. Aucune ligne de journal pour la bascule.

---

### S85 — Fünf Uhr morgens, kein Netz im Tunnel · JOUABLE AVEC RESERVE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Osman démarre la PWA hors ligne, en turc, sur le cache | écran d'accueil du téléphone | `public/sw.js:60` coquille précachée ; `main.jsx:63` enregistrement ; langue MA `App.jsx:1291` | — | EXISTE |
| Un bandeau dit : hors ligne, lecture du déjà-chargé | bandeau bas | `OfflineLeiste.jsx:81` « Kein Netz » + `l.86` « Deine Eingaben werden gespeichert und später gesendet. » | `modus()` / `navigator.onLine` | EXISTE |
| Il confirme la Schicht du 14.09 ; l'écran dit « en attente », jamais vert plein | vue MA | `SchichtBestaetigung.jsx:79` ; l'état « en attente » n'est porté que par le **compteur** du bandeau, pas par la case elle-même | `bestaetigungRepository` + `ausstandMerken` | **PARTIEL** — aucun état « en attente » sur la ligne de la Schicht |
| Il saisit ses Ist-Zeiten 21:58 / 06:04 | vue MA « Ist-Zeiten » | `App.jsx` MA (setIst → `state:ist`, `App.jsx:993`) | `durchfuehrungRepository` / `state:ist` | EXISTE |
| Double tap sur Bestätigen → une seule entrée | vue MA | `disabled={busy}` (`SchichtBestaetigung.jsx:79`) ; une entrée par clé côté file (`storage.js:552` « UNE entrée par clé ») | `ausstandMerken` | EXISTE |
| Le réseau revient, la file part une fois | bandeau | `OfflineLeiste.jsx:40` `ausstandBeimStart()` + `l.97` « Jetzt senden » ; verrou de réentrance `storage.js:620` | `ausstandSenden` (`storage.js:625`) | EXISTE |
| 2 entrées lues « en file » dans Diagnose | (Diagnose → Warteschlange) | **aucun écran** ; seul un compteur au bandeau | `ausstehendeSchreibungen()` | **MANQUE** |
| Nadine ouvre DurchfuehrungBoard, lit 21:58/06:04, coche durchgeführt + anwesend, « Kontrolle abschließen » | `durchfuehrung` | `DurchfuehrungBoard.jsx:464` (✓ durchgeführt), `l.417` « alleBestaetigen » ; `PraesenzKontrolle.jsx:33` (`rechteDienst.darf("durchfuehrung", drole)`) | `durchfuehrungRepository` | EXISTE |
| Tobias lit au Verlauf le geste (04:53) **et** l'envoi (05:10) distinctement | `verlauf` | `VerlaufView.jsx:244` ; mais la file ne journalise ni la mise en attente ni le rejeu (`storage.js` n'importe pas `logEreignis`) | `logEreignis` | **MANQUE** |

Reserves : les deux réserves dures sont l'absence d'écran de file et l'absence de trace « geste ≠ envoi » au Verlauf. Le reste du récit se joue.

---

### S86 — Die Warteschlange gehört dem Konto, nicht dem Telefon · NON JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Osman hors ligne met en file la Bestätigung du 10.09 | vue MA | `SchichtBestaetigung.jsx:79` | `ausstandMerken` | EXISTE |
| … un Antrag Urlaub pour le 25.09 | vue MA « Anträge » | `AntragModal` (`App.jsx:11539`) + `MaSonstigeAntraege.jsx` | `antraegeRepository` | EXISTE |
| … la Rückgabe de la Warnweste `P-MAT-WARN-118` | vue MA « Mein Material » | `MaterialMaBereich.jsx:155` « QR-Code scannen » → `MaterialAktionSheet.jsx:201` « ↩ Zurücknehmen », `l.285` « ✓ Zurücknehmen » | `materialRepository.rueckgabe` | EXISTE |
| Il se déconnecte avec la file pleine ; **l'écran l'avertit « 3 en attente »** | tiroir « Abmelden » | `App.jsx:2069` bouton `Abmelden` → `onHome` : **aucune lecture de la file, aucun avertissement** | `ausstehendeSchreibungen()` non consultée | **MANQUE** |
| Ibrahim se connecte ; son écran est **vide de la file d'Osman** | bandeau | mécanisme présent (`kontoAngleichen`, `storage.js:501`) et automatique — il n'y a rien à voir, donc rien à contredire | `kontoAngleichen` | EXISTE (par effet) |
| Ibrahim voit que **3 entrées sont garées au compte d'Osman** | (Diagnose → Warteschlange) | `ausstehendeFremdeKonten()` (`storage.js:533`) rend `[{konto, anzahl}]` — **importée par aucun `.jsx`** | `ausstehendeFremdeKonten` | **MANQUE** |
| Ibrahim confirme sa Schicht hors ligne | vue MA | `SchichtBestaetigung.jsx:79` | `ausstandMerken` | EXISTE |
| Retour réseau : **seule** l'entrée d'Ibrahim part | bandeau | `ausstandSendenIntern` filtre par compte (`storage.js:637`) | `ausstandSenden` | EXISTE |
| Osman se reconnecte, ses 3 entrées reviennent, **il les confirme** une par une | bandeau | `OfflineLeiste.jsx:70-74` confirme **toutes** les retenues d'un coup, sans liste ni choix | `ausstandBestaetigen` (par clé) | **PARTIEL** — la porte est par clé, le bouton est global |
| Nadine reçoit 4 cloches dans l'ordre | cloche | `NotificationBell.jsx:90` | `notificationsRepository` | EXISTE |
| Verlauf : 4 lignes, auteurs distincts, jamais Ibrahim auteur d'un geste d'Osman | `verlauf` | `VerlaufView.jsx:244` ; l'auteur vient de `verlaufAkteur()` au moment de **l'envoi**, pas du `konto` gardé dans la file | `logEreignis` (`lib/verlauf.js:113`) | **PARTIEL** |

---

### S87 — Die Kamera im Regen: QR, Material und Fahrzeug · JOUABLE AVEC RESERVE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Andrei ouvre MaterialScan et scanne le QR de ATWS-07 | vue MA « Mein Material » | `MaterialMaBereich.jsx:155` « 📷 QR-Code scannen » → `MaterialScan.jsx:93` « 📸 Kamera-Scanner öffnen » (+ saisie manuelle `l.87`) | `scanArtikel` (`material/logic.js`) | EXISTE |
| Le 1er scan échoue : l'écran dit « Fehlschlag » et **n'écrit rien** | idem | `MaterialScan.jsx:36` toast « Kein Artikel zu diesem Code gefunden » ; `treffer()` rend `false` avant tout appel à `onErkannt` | — | EXISTE |
| 2e scan réussi → Ausgabe | idem | `MaterialAktionSheet.jsx:199` puis `l.255` « ✓ Ausgabe verbindlich buchen » | `materialRepository.ausgabe` | EXISTE |
| Dennis scanne le QR du véhicule pour la **Übernahme** | `fzprotokoll` / lien profond | `FuhrparkBereich.jsx:854` imprime le QR (`fzDeepLink`, `lib/qr.js`) ; `FahrzeugProtokollSheet.jsx:73` « ➡ Übernahme » | `fuhrparkRepository.protokoll` | EXISTE |
| Il note km **148.302** | idem | `FahrzeugProtokollSheet.jsx:92` champ « Kilometerstand » * ; signature `l.117` ; `l.119` « ✓ Übernahme verbindlich unterschreiben » | idem | EXISTE |
| Il prend **une photo de l'échelle P-LTR-09** | — | `FahrzeugProtokollSheet.jsx` n'a **aucun champ photo** (Mitarbeiter, km, Tankstand, Zustand, Mängel, Bedingungen, Unterschrift) | `dateienRepository` | **PARTIEL** — la photo doit passer par `BaustellenPostfach.jsx`, pas par le protocole |
| Réseau tombé : Andrei scanne FUNK-23, mis **en file, dit à l'écran** | bandeau | `OfflineLeiste.jsx:82` compteur ; aucun marqueur sur la ligne de l'article | `ausstandMerken` | **PARTIEL** |
| Il tape « Bemerkung » ; le clavier ne couvre pas le champ | sheet Material | champ « Dokumentation / Notiz » (`MaterialAktionSheet.jsx:249`) — comportement clavier non déterminable en lecture de code | — | EXISTE (le champ existe) |
| Rückgabe du véhicule à 06:20, km 148.428, même QR | `fzprotokoll` | `FahrzeugProtokollSheet.jsx:74` « ↩ Rückgabe », `l.119` | `fuhrparkRepository` | EXISTE |
| Photo (blob) **avant** son index au retour réseau | — | ordre garanti côté restauration (`backup.js:566` `schreibOrdnung`) ; côté file, `SPIEGEL_AUS` exclut les blobs de la file (`storage.js:549`) — pas d'écran | `lib/fileindex.js` | machine, hors écran |
| Silke lit MaterialVerfolgung, Jens FuhrparkBereich, Nadine ferme la Kontrolle | `matverfolgung`, `fzliste`, `durchfuehrung` | `MaterialVerfolgung.jsx`, `FuhrparkBereich.jsx:776`, `DurchfuehrungBoard.jsx:417` | repositories respectifs | EXISTE |
| Le Fehlschlag est **tracé** au Verlauf sans mouvement de stock | `verlauf` | `MaterialScan.jsx` n'appelle pas `logEreignis` | `logEreignis` | **MANQUE** |

Reserves : la photo du protocole de véhicule et la trace du Fehlschlag n'ont pas d'écran.

---

### S88 — Der Service Worker wechselt den Boden unter der Hand · NON JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| le propriétaire déploie ; le SW installe **sans prendre la main** tant qu'une saisie est en cours | — | `public/sw.js:96-98` : `install` → `self.skipWaiting()` ; `l.107` `clients.claim()` → prise de main **immédiate** | — | **MANQUE** |
| Andrei remplit `P-LN-HANAU-37` (3 champs sur 5) | `ln` (vue Sakra) | `SakraLnBereich.jsx:164` « hochladen » / `l.175` « neu hochladen » | `lnRepository` | EXISTE |
| Le bandeau « Nouvelle version disponible » apparaît | — | rien n'écoute `registration.waiting` ; `main.jsx:63` enregistre et n'en fait rien. `FaulerBildschirm.jsx:65` porte cette phrase mais **seulement** dans une frontière d'erreur de chunk périmé | — | **MANQUE** |
| Il envoie le LN **puis accepte la mise à jour** | — | aucun bouton d'acceptation ; `installiereChunkNeuladung` (`main.jsx:80`) recharge **tout seul** sur `vite:preloadError` | — | **MANQUE** |
| Kemal (lnb) reçoit le LN dans LnPruefPanel et le **rejette** avec la note « Ist-Zeit 10.09 fehlt » | `ln` | `LnManagementView.jsx:362` « ✕ Ablehnen » → motif catalogué + note (`l.212-216`) ; `LnPruefPanel.jsx` est le panneau de lecture | `lnRepository.ablehnen` | EXISTE |
| Andrei corrige (48,35 h) et renvoie | `ln` (Sakra) | `SakraLnBereich.jsx:175` | `lnRepository` | EXISTE |
| Kemal accepte à 16:40 ; **c'est l'acceptation qui coche le LN sur le chantier** | `ln` puis `plan` colonne LN | `LnManagementView.jsx:361` « ✓ Akzeptieren » ; colonne LN dans `PlanEdit` | `lnRepository.akzeptieren` | EXISTE |
| Kemal écrit dans le SakraKanal, la chefin y est | `ln` → Sakra-Kanal | `SakraKanal.jsx:178` « Senden » (Ctrl+Entrée `l.57`) | `kanal.senden` | EXISTE |
| Le LN est déposé au Postfach du chantier | `postfach` | `BaustellenPostfach.jsx` (DARF_LN) | `dateienRepository` | EXISTE |
| Andrei fait F5 : la version reste la neuve, lue en Diagnose | `diagnose` | **aucun affichage de version applicative** dans `DiagnoseView.jsx` (Modus, Datenquelle, Demo aktiv, Letzte Messung — `l.669-672`) | — | **MANQUE** |
| Verlauf : envoi, rejet+motif, renvoi, acceptation | `verlauf` | `VerlaufView.jsx:244` ; `ln/repository.js` journalise ses décisions | `logEreignis` | EXISTE |

---

### S89 — Die Warteschlange spielt zurück, und der Tunnel bricht mittendrin · NON JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Dennis pose une KraftstoffAnfrage (62 km + 14 km Umweg) | vue MA « Meine Anfragen » | `MeineAnfragen.jsx:116-133` (Baustellen, Bemerkung, km-Stand, Betrag) | `kraftstoffRepository.anfrageStellen` | EXISTE |
| Marco voit la proposition 71,20 € et **freigibt 74,00 €** | `fuel` → Leitstand | `LeitstandAnfragen.jsx:195` « Kraftstoff freigeben für … » ; décision par Anfrage | `kraftstoffRepository.freigeben` | EXISTE |
| Marco écrit dans le TransaktionsChat | `fuel` | `TransaktionsChat.jsx` (81 l., champ + envoi) | `kraftstoffRepository.chat` | EXISTE |
| Double clic sur « Freigeben » → une seule Freigabe | `fuel` | gardes `disabled={busy}` dans le Leitstand | idem | EXISTE |
| Dennis met en file hors ligne : photo du Tankbeleg, montant 68,43 €, Rückgabe FUNK-23 | vue MA | `MeineAnfragen.jsx:108` « 📷 Beleg oder PDF hinzufügen », `l.133` champ « Betrag € » ; `MaterialMaBereich.jsx:155` | `kraftstoffRepository.belegEinreichen`, `materialRepository.rueckgabe` | EXISTE |
| Le rejeu commence : blob d'abord, index ensuite, puis le montant | — | `SPIEGEL_AUS` exclut `file:` de la file (`storage.js:549`) ; l'ordre n'est pas montré | `lib/fileindex.js` | machine, hors écran |
| **Coupure au milieu du rejeu** : ce qui reste est marqué « netz » et **l'écran le dit** | (Diagnose → Warteschlange) | aucun écran ne rend `grund` ; `OfflineLeiste.jsx:82` affiche seulement « N Änderungen warten » | `ausstehendeSchreibungen()` rend `grund` | **MANQUE** |
| Dennis relance : les deux restantes partent une fois chacune | bandeau | `OfflineLeiste.jsx:97` « Jetzt senden » ; verrou `versandLaeuft` (`storage.js:620`) | `ausstandSenden` | EXISTE |
| Les trois montants (71,20 / 74,00 / 68,43) visibles côte à côte | `fuel` | `LeitstandBelege.jsx` (comparaison Beleg ↔ Freigabe) | `kraftstoffRepository` | EXISTE |
| Rückforderung 5,57 €, Lohnart 2000, sur 09/2026 | `lohn` → Abzüge | `LohnabzuegeTab.jsx:67` « 💶 Abzug bestätigen » | `kraftstoffRepository.lohnabzugBestaetigen` | EXISTE |
| 74,00 € remontent en **Vorschlag de Zuordnung** au chantier | `statkosten` / `statzuord` | `KostenInventar.jsx:105` (le modèle de coûts) ; `WirtschaftCockpit.jsx:603` « Vorschlagen » | `statistikRepository` | EXISTE |
| Fuhrpark inchangé (148.428 km) | `fzliste` | `FuhrparkBereich.jsx:776` | — | EXISTE |
| Verlauf : 5 lignes, **dont l'interruption du rejeu** | `verlauf` | `storage.js` n'importe pas `logEreignis` : ni coupure, ni rétention, ni collision ne sont journalisées | `logEreignis` | **MANQUE** |

---

### S90 — Der Master legt den Schalter um, während sechs Sitzungen leben · JOUABLE AVEC RESERVE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Nadine est en train de poser la Schicht du 14.09 | `plan` | `PlanEdit` (`App.jsx:2600`) | `planungRepository` | EXISTE |
| le propriétaire, **et lui seul**, allume la Globale Demo | `diagnose` (master seul, `roles.js:139` : `diagnose` absent de chefin) | `DiagnoseView.jsx:587` « Demo einschalten » + boîte `l.532` ; garde `nurMaster(rolle)` (`demo/global.js:49`) | `globalDemoAktivieren` (`demo/global.js:49`) → `sSet("app:demoglobal")` (`l.174`) | EXISTE |
| Le drapeau vit dans le RÉEL, hors préfixe démo | — | `GLOBAL_DEMO_KEY = "app:demoglobal"` (`demo/global.js:32`) ; `inDemoWelt` n'inclut pas `app:demoglobal` (`storage.js:122`) | — | EXISTE |
| Le cycle temps réel fait **basculer les sessions ouvertes**, barre DEMO sur chaque écran | toutes | `App.jsx:875` relit `globalDemoStatus()` sur la clé `app:demoglobal` du cycle temps réel ; bandeau `App.jsx:1282-1285` « 🧪 GLOBALE DEMO … » | `globalDemoStatus` | EXISTE |
| Chaque profil reste le sien, **chaque langue reste la sienne (pl pour Krzysztof)** | headers | pour un **Mitarbeiter** : oui (`App.jsx:1291`, langue en fiche) ; pour un profil Dispo : `app:ui` est partagé (`App.jsx:1026`) | — | EXISTE pour Krzysztof (MA) |
| Nadine termine sa saisie et atterrit **dans la démo**, pas à moitié dans le réel | `plan` | aucune barrière d'écran : `echteKey` (`storage.js:124`) préfixe à l'**écriture**, la saisie commencée avant la bascule part donc en démo — mais rien à l'écran ne le dit ni ne l'arrête | `sSet` | **PARTIEL** — le comportement existe, aucun écran ne le nomme |
| Krzysztof confirme une Schicht en démo ; Sandra modifie un Grundlohn à 99 €/h en démo | vue MA / `loehne` | `SchichtBestaetigung.jsx:79` ; `LohnBereich.jsx` (Stundenlöhne) | repositories, préfixés `demo:` | EXISTE |
| le propriétaire **éteint** la démo, toutes les sessions rebasculent | `diagnose` | `DiagnoseView.jsx:588` « Demo AUSSCHALTEN » → `globalDemoDeaktivieren` (`demo/global.js:182`) | `sSet("app:demoglobal", {aktiv:false})` (`l.220`) | EXISTE |
| Nadine tente de **rallumer** la démo : refusé (seul le master) | — | `diagnose` n'est pas dans `DISPO_ALLOW.einsatzleiter` (`roles.js:158`) : elle ne voit pas l'écran. `nurMaster` (`demo/global.js:49`) garde la porte | `nurMaster` | EXISTE (par absence de vue) |
| Verlauf réel : 2 lignes, ON et OFF, auteur = le propriétaire | `verlauf` | `demo/global.js:172` `demo_global_an` et `l.222` `demo_global_aus`, `akteur` = `adminName()` (`DiagnoseView.jsx:526`) | `logEreignis` | EXISTE |
| La file du téléphone ne mélange pas les mondes | (Diagnose → Warteschlange) | aucun écran de file | `AUSSTAND_KEY` (non préfixé démo) | **PARTIEL** — non observable |

Reserves : la saisie à cheval sur la bascule et l'étanchéité de la file ne sont visibles nulle part.

---

### S91 — Ein ganzer Tag im Parallelmonde · JOUABLE AVEC RESERVE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| La démo globale est allumée, cinq personnes entrent | bandeau DEMO sur tous les écrans | `App.jsx:1282-1285` | `globalDemoStatus` | EXISTE |
| Bernd (unterkunft) crée une maison démo, 4 lits, 18,00 €/nuit | `unterkunft` | `UnterkunftHaeuser.jsx:384` « ändern » / formulaire de maison ; `l.389` « + Zahlung » | `unterkunftRepository.anlegen` | EXISTE |
| … et occupe **B3** par Marlène du 14 au 18.09 | `unterkunft` | `UnterkunftHaeuser.jsx:387` « + Belegung » ; `UnterkunftZuordnungen.jsx:194` « Anlegen » — le modèle ne connaît que `plaetze` (`UnterkunftHaeuser.jsx:295` `{belegt}/{u.plaetze}`), **pas de lit nommé** | `unterkunftRepository.belegen` (`unterkunft/repository.js:178`) | **PARTIEL** — un lit précis (B3) ne se désigne pas |
| Anja monte le covoiturage `P-FG-0912`, conducteur avec permis, 4,65 €/pers. | `fahrgemeinschaft` | `FahrgemeinschaftBereich.jsx:351` « Anlegen » ; permis lu par `fuehrerscheinStatus` (`l.129,146`) ; « + Mitfahrer » `l.270` | `fahrgemeinschaftRepository` | EXISTE |
| Silke sort `P-MAT-WARN-118` du Lager démo | `matverfolgung` | `MaterialAktionSheet.jsx:199` / `l.255` | `materialRepository.ausgabe` | EXISTE |
| Marlène voit en français lit, covoiturage et Warnweste | vue MA | langue en fiche (`App.jsx:1291`) ; `MaterialMaBereich.jsx` | — | EXISTE |
| Elle dépose une photo au Postfach du chantier démo | `postfach` | `BaustellenPostfach.jsx` (DARF_FOTO) | `dateienRepository` | EXISTE |
| Sandra fait le tour : GfCockpit, cloches, Verlauf **de la démo** | `gfcockpit`, cloche, `verlauf` | `GfCockpit.jsx`, `NotificationBell.jsx:90`, `VerlaufView.jsx:244` — toutes ces clés sont préfixées `demo:` (`storage.js:122` : `state:`) | — | EXISTE |
| **Le compteur réseau** : zéro écriture réelle en 2 h | — | aucun écran ne compte les écritures ; `setzeSchreibBeobachter` (`main.jsx:73`) alimente `lib/sentinelle.js`, non rendu | `beobachteSchreiben` | **MANQUE** |
| Marlène passe hors ligne 4 min : la file de la démo se rejoue **dans la démo** | bandeau | `ausstandSendenIntern` sort tôt en démo locale (`storage.js:634` `if(DEMO…)`), mais la démo GLOBALE n'est pas `DEMO` : les clés sont préfixées, sans écran pour le dire | `ausstandSenden` | **PARTIEL** |
| Rendu : `demoRaumLeeren` | `diagnose` | `demo/global.js:382` — appelée par `globalDemoAktivieren` (`l.124`) et `werksReset` (`l.433`), **jamais par un bouton propre** | `demoRaumLeeren` | **PARTIEL** — fonction sans bouton dédié |

Reserves : le compteur réseau, preuve reine du scénario, n'a aucun écran ; le lit nommé non plus.

---

### S92 — Zwei Besucher im Parallelmonde sehen sich · JOUABLE AVEC RESERVE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Lena (projektmanager) crée un projet démo sur Kassel Ost | `projekte` (vue d'atterrissage, `roles.js:302`) | `ProjekteBereich.jsx:278` « ➕ Neues Projekt », `l.304` « Anlegen » | `projekteRepository` | EXISTE |
| Elle publie un **Anschlag** au Schwarzes Brett | `msgs` → Schwarzes Brett | `SchwarzesBrett.jsx:109` « Veröffentlichen » (+ pièce jointe `l.104`) | `anschlaegeRepository.veroeffentlichen` | EXISTE |
| **Temps réel** : Ravi et Ibrahim le voient **sans F5** | idem | cycle temps réel `App.jsx:875-905` (`lade("state:brett", …)`) sur écho de clé | `storage.subscribe` | EXISTE |
| Ibrahim coche « gelesen und verstanden » | vue MA → `MaAnschlaege` | `MaAnschlaege.jsx` (accusé de lecture) ; compteur `SchwarzesBrett.jsx:179` `{b.gelesen}/{gesamt} gelesen` | `anschlaegeRepository.quittieren` | EXISTE |
| Lena voit le compteur passer à 1, **en direct** | `msgs` | `SchwarzesBrett.jsx:179` + cycle temps réel | idem | EXISTE |
| Ravi ouvre WirtschaftCockpit en démo, attribue la Rechnung au chantier, lit une Rentabilität | `rentab` | `WirtschaftCockpit.jsx:603` « Vorschlagen » (Zuordnung) | `statistikRepository` | EXISTE |
| Il change un **Kostenmodell** | `statkosten` | `KostenInventar.jsx:105` (table « Wirkung einstellen »), `l.73` « ↺ Standard » ; `WirtschaftCockpit.jsx:359` « Speichern » | `statistikRepository.regelnSetzen` | EXISTE |
| Petra, dans le **monde réel** en parallèle, ne voit rien | `lohn` | isolement par préfixe `demo:` (`storage.js:122-124`) — mais l'isolement n'est **pas observable à l'écran** | — | EXISTE (par effet) |
| Ibrahim perd le réseau 3 min ; au retour, la lecture n'est pas comptée deux fois | vue MA | idempotence côté repository ; file : une entrée par clé (`storage.js:552`) | `anschlaegeRepository` | EXISTE |
| le propriétaire éteint la démo ; le Brett réel n'a aucun Anschlag du 12.09 | `diagnose` puis `msgs` | `DiagnoseView.jsx:588` ; `globalDemoDeaktivieren` (`demo/global.js:182`) | idem | EXISTE |
| Verlauf démo ≥ 6 lignes, Verlauf réel 2 lignes | `verlauf` (deux mondes) | `VerlaufView.jsx:244` ; `state:eventlog` préfixé en démo | `logEreignis` | EXISTE |
| Cloches démo chez Ravi et Ibrahim, **0 dans le réel chez Petra** | cloche | `NotificationBell.jsx:90` ; `state:notifications` préfixé | `notificationsRepository` | EXISTE |
| Le compteur réseau (propagation < 5 s, 0 fuite) | — | aucun écran | — | **MANQUE** |

Reserves : seul le compteur réseau manque ; tout le récit joué se joue.

---

### S93 — Kein Foto der Demo kommt je ins Echte · JOUABLE AVEC RESERVE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| le propriétaire prend un **backup** pendant que la démo est allumée | `diagnose` | `DiagnoseView.jsx:764` « ⬇ Backup herunterladen » | `backupHerunterladen` (`backup.js:259`) | EXISTE |
| Le fichier **dit de quel monde il vient** | fichier sur disque | `backup.js:242` `welt: aktuelleWelt()` ; `aktuelleWelt` (`backup.js:135`) rend « demo » si `istGlobalDemo() \|\| DEMO` | `sammleBackup` (`backup.js:169`) | EXISTE |
| Il éteint la démo puis tente de **restaurer la photo démo dans le réel : refus explicite** | `diagnose` | `DiagnoseView.jsx:766` « ♻ Aus Datei wiederherstellen » → `backupPruefen` (`l.390`), motif affiché en toast (`l.391`) | `backupPruefen` (`backup.js:566`) : « Diese Sicherung stammt aus der DEMO … » | EXISTE |
| Il prend une **vraie** photo, le nom du fichier porte la date | `diagnose` | `DiagnoseView.jsx:764` ; `backupDateiname(erstelltAm)` (`backup.js:252`) | `backupHerunterladen` | EXISTE |
| Il tente un fichier **abîmé** (`keys` = chaîne) : la porte relit la **version** et refuse en clair | `diagnose` | même chemin ; `backup.js:563-564` (version) et `l.559` (`keys` mal formé), `backupFormFehler` (`l.531`) | `backupPruefen` | EXISTE |
| Il tente une photo **vide** par-dessus la photo pleine : refus, « la plus pleine reste » | `diagnose` | `backupPruefen` **ne pèse pas** la photo ; `backupGewicht`/`sicherungAblegen` (`backup.js:305,309`) ne protègent que les backups AUTOMATIQUES internes | `sicherungAblegen` — sans chemin depuis le bouton de fichier | **MANQUE** |
| Sandra et Ute vérifient : Personalakten et papiers intacts | `dokumente` | `VerwaltungBereich.jsx:432` « ＋ Dokument hinzufügen », liste des Scheine | `verwaltungRepository` | EXISTE |
| Ravi vérifie 4.812,60 € pour `P-RE-2026-0912` | `rentab` | `WirtschaftCockpit.jsx` | `statistikRepository` | EXISTE |
| Cloche « Backup erstellt » chez la chefin | cloche | `backupHerunterladen` (`backup.js:259`) n'appelle ni `melde` ni `logEreignis` — seul un toast local (`DiagnoseView.jsx:378`) | `notificationsRepository` | **MANQUE** |
| Verlauf : 2 backups + **3 refus**, auteur nommé | `verlauf` | `sammleBackup`/`backupHerunterladen` ne journalisent pas ; `backupPruefen` non plus (seuls `backup_wiederhergestellt` `l.633` et `…_abgebrochen` `l.627` existent) | `logEreignis` | **MANQUE** |

Reserves : les trois refus sont bien DITS à l'écran (toast), sauf celui de la photo vide ; aucun des cinq actes n'entre au Verlauf et aucune cloche ne part.

---

### S94 — Das gebaute Foto, die Platte voll, und die Blobs zuerst · JOUABLE AVEC RESERVE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| le propriétaire prend la photo de référence (blobs + index) | `diagnose` | `DiagnoseView.jsx:764` ; `sammleBackup` emporte `file:`/`chat:konv:`/`foto:` (`backup.js:169`) | `sammleBackup` | EXISTE |
| Kemal accepte un 2e LN, Ute ajoute un document, Lena renomme, Andrei dépose une 4e photo | `ln`, `dokumente`, `projekte`, `postfach` | `LnManagementView.jsx:361` ; `VerwaltungBereich.jsx:432` ; `ProjekteBereich.jsx:504` (champs du projet) ; `BaustellenPostfach.jsx` | repositories respectifs | EXISTE |
| On **restaure la photo de 08:05** ; ce qui est né après part | `diagnose` | `DiagnoseView.jsx:766` → boîte `l.392` qui nomme **la date** de la photo (`l.393`), mot « WIEDERHERSTELLEN » | `backupWiederherstellen` (`backup.js:594`) ; magasins vides remis à vide (`l.586`) | EXISTE |
| Les **blobs s'écrivent avant leurs index** | — | `schreibOrdnung` (`backup.js:566`) : `file:`/`chat:konv:`/`foto:` = 0, index = 2, `plan:index` = 4 | idem | machine — ordre correct, hors écran |
| **Coupure au milieu** (quota) : la restauration **dit où elle s'est arrêtée** | `diagnose`, toast | `backup.js:627` journalise `backup_wiederherstellung_abgebrochen` avec `ref: k` ; l'exception remonte au toast `DiagnoseView.jsx:400` « Wiederherstellung fehlgeschlagen : <message> » | `backupWiederherstellen` | EXISTE |
| On libère la place et on **relance** : reprise et achèvement, idempotent | `diagnose` | même bouton `l.766` (le fichier peut être rechargé, `l.384` remet `ev.target.value`) | idem | EXISTE |
| Lecture : 3 fichiers, 1 LN, projet à son ancien nom, papiers d'Andrei | `postfach`, `ln`, `projekte`, `dokumente` | écrans ci-dessus | — | EXISTE |
| Le **Monatsabschluss 08/2026 survit** | `lohn` → Monatsabschluss | `MonatsAbschluss.jsx:155` (fermeture) ; l'état vient de `state:abschluss`, dans `BACKUP_KEYS` | `abschlussRepository.fuerMonat` | EXISTE |
| Andrei fait F5 et voit l'état restauré | téléphone | `DiagnoseView.jsx:399-400` recharge l'app du master ; côté Andrei, cycle temps réel `App.jsx:875` | — | EXISTE |
| Diagnose affiche **la date de la photo, pas la clé technique** | `diagnose` | boîte de confirmation `l.393` : oui. Mais l'encart Master-Schalter affiche en clair `{WERKSRESET_BACKUP_KEY}` (`l.592`) | — | **PARTIEL** |
| **Speicher** : « 0 index orphelin », quota dit en clair | `diagnose` | `l.661-663` (Einträge, app_state-Einträge, Limit, %) — aucun compte d'index orphelins | `speicher` | **PARTIEL** |
| Cloche de restauration chez master et chefin | cloche | `backupWiederherstellen` journalise (`l.633`) mais n'appelle pas `notificationsRepository.melde` | — | **MANQUE** |
| Verlauf : la restauration est une ligne (qui/quand/quelle photo) | `verlauf` | `backup.js:633-634` `backup_wiederhergestellt`, `details.erstelltAm`, `details.welt` | `logEreignis` | EXISTE |

Reserves : la clé technique reste affichée dans le Master-Schalter, le compte d'index orphelins n'existe pas, et aucune cloche ne part.

---

### S95 — Der Knopf »Tabellen«: was er nimmt, was er niemals nimmt · JOUABLE AVEC RESERVE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| le propriétaire exécute la remise à zéro des tableaux | `diagnose` | `DiagnoseView.jsx:780` « Alle Dashboards zurücksetzen » | `dashboardsZuruecksetzen` (`backup.js:323`) | EXISTE |
| La porte exige un **motif obligatoire** ; vide → refus ; trois espaces → refus | `diagnose` | `DiagnoseView.jsx:414` `eingabe: { label: "Grund für die globale Zurücksetzung (Pflicht)", pflicht: true, mehrzeilig: true }` ; `backup.js:324-325` `String(grund).trim()` puis `throw "Grund ist Pflicht"` | `dashboardsZuruecksetzen` | EXISTE |
| Avant d'effacer, la maison **prend sa sauvegarde**, et la photo du vide n'écrase pas la pleine | `diagnose` | `backup.js:329` `sicherungAblegen(AUTO_RESET_BACKUP_KEY, await sammleBackup())` ; règle du poids `backup.js:309-315` | `sicherungAblegen` | EXISTE |
| Double clic sur le bouton de reset → une seule exécution | `diagnose` | `disabled={bkBusy}` (`DiagnoseView.jsx:780`) ; côté porte, `sicherungAblegen` garde la plus pleine | idem | EXISTE |
| Plans, Ist-Zeiten, messages partis ; droit à congé, papiers, barèmes, Monatsabschluss **restent** | `plan`, `dokumente`, `lohn`, Monatsabschluss | `backup.js:341` (« ce qui se PARAMÈTRE reste ») ; écrans de lecture existants | `dashboardsZuruecksetzen` | EXISTE |
| Ute lit la Personalakte d'Osman : 26/4/3, échéances intactes | `dokumente` / `urlaubverw` | `VerwaltungBereich.jsx:29-30` (`urlaubAnspruchAnzeige`, `urlaubRestAnzeige`, `uebertragVerfaelltAm`), échéances `l.432` | `verwaltungRepository` | EXISTE |
| Petra lit LohnBereich : Konditionen intactes, saisies vidées | `lohn` | `LohnBereich.jsx:1182-1215` (barèmes, Lohnart) | `lohnRepository` | EXISTE |
| Osman se connecte : plus de plan, mais son compte de congés est le sien | vue MA | vue MA Anträge/Urlaub | — | EXISTE |
| On **restaure la sauvegarde de 09:05:20** | `diagnose` | `DiagnoseView.jsx:769` « ↶ Stand vor letztem Reset wiederherstellen » (visible seulement si `resetBackup`) | `letztesResetBackupWiederherstellen` (`backup.js:413`) | EXISTE |
| Le motif et l'auteur sont lisibles dans l'audit | `diagnose` | `DiagnoseView.jsx:785-786` `<details>` « Protokoll der Zurücksetzungen » : ts · `a.wer` · `a.grund` · `a.bereiche` | `dashboardResetAudit` (`backup.js:395`) | EXISTE |
| **Ligne de reset sur l'écran du JOURNAL, pas seulement l'audit** | `verlauf` | `dashboardsZuruecksetzen` (`backup.js:323-395`) n'appelle **pas** `logEreignis` — seul `adminProtokolleLoeschen` le fait (`backup.js:481`) | `logEreignis` | **MANQUE** |
| Cloche « Zurücksetzen » chez la chefin | cloche | aucun appel à `notificationsRepository.melde` dans `dashboardsZuruecksetzen` | — | **MANQUE** |

Reserves : le scénario dit en toutes lettres « ligne de reset **sur l'écran du journal**, pas seulement l'audit » — c'est exactement ce qui manque, et la signature d'échec qu'il nomme.

---

### S96 — Werksausgang: was sich einstellt bleibt, was sich einträgt geht · NON JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| le propriétaire prend d'abord une **photo** et vérifie qu'elle est pleine | `diagnose` | `DiagnoseView.jsx:764` ; toast `l.378` « Backup erstellt (N Einträge) » | `backupHerunterladen` | EXISTE |
| Il lance le **Werksreset avec motif** | `diagnose` | `DiagnoseView.jsx:593` bouton ; boîte `l.546-552` : titre, texte, détails, **mot « WERKSRESET »** — **aucun `eingabe`/champ motif** (comparer `l.414`) ; `werksReset(akteur, rolle)` (`demo/global.js:411`) n'a pas de paramètre `grund` | `werksReset` | **MANQUE** |
| Le toast nomme la **date de la photo qui fait foi**, jamais la clé | `diagnose` | `DiagnoseView.jsx:566-568` : relit la photo puis `werksresetToastZeile(photo, seit)` (`lib/resetMeldung.js`) | `sGet(WERKSRESET_BACKUP_KEY)` | EXISTE |
| Il **relance** un second Werksreset ; le second toast ne répète pas la même phrase | `diagnose` | même chemin ; `sicherungAblegen` garde la plus pleine (`demo/global.js:421`), `werksresetToastZeile` compare à `seit` | idem | EXISTE |
| Restent : barèmes, articles + Lager, véhicules + TÜV, maison + 4 lits, Stammdaten | `lohn`, `material`, `fzliste`, `unterkunft`, `stamm` | `demo/global.js:465-490` (magasins mixtes : inventaire, véhicules, `unterkuenfte` conservés) ; écrans `MaterialLage.jsx`, `FuhrparkBereich.jsx`, `UnterkunftHaeuser.jsx`, `App.jsx:10020` | `werksReset` | EXISTE |
| Partent : plans, Bestätigungen, Ist-Zeiten, paies, Anträge, occupations, mouvements, protocoles, messages, fichiers, cloches | idem | `KOMPLETT_LEEREN` (`demo/global.js:233`) + `l.460`, blobs `l.447-455`, plan `l.494-497` | `werksReset` | EXISTE |
| **Les mois clos partent — et la règle est DITE à l'écran** | Monatsabschluss | `state:abschluss` est vidé par `KOMPLETT_LEEREN` ; la boîte du Werksreset (`DiagnoseView.jsx:548-551`) énumère « Plan, Bestätigungen, LN, Belege, Chats, Protokolle » et « Stammdaten … BLEIBEN » — **le mois clos n'est nommé ni d'un côté ni de l'autre** | — | **PARTIEL** |
| Les quatre profils métier vérifient leur territoire après F5 | `material`, `fzliste`, `unterkunft`, `lohn` | écrans ci-dessus | — | EXISTE |
| Un Mitarbeiter se connecte : compte vivant, plan vide, **et l'écran le dit** | vue MA | pas de phrase dédiée à « plan vide après reset » ; les listes retombent sur `<Empty>` | — | **PARTIEL** |
| Cloches vidées, **1 cloche de Werksreset** chez la chefin | cloche | `werksReset` (`demo/global.js:411-508`) n'appelle pas `notificationsRepository.melde` | — | **MANQUE** |
| Verlauf : 2 lignes de Werksreset, auteur = le propriétaire | `verlauf` | `demo/global.js:503` `logEreignis({domaene:"system", aktion:"werksreset", akteur})`, `akteur = adminName()` (`DiagnoseView.jsx:565`) | `logEreignis` | EXISTE |

---

### S97 — Zwei Hände auf derselben Zelle · NON JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Nadine pose Krzysztof sur Mo 14.09, 22:00–06:00 | `plan` | `PlanEdit` (`App.jsx:2600`) ; droit `DISPO_PLAN_SCHREIBT` (`roles.js:527`) | `planungRepository.writeWeek` | EXISTE |
| Tobias, sans recharger, pose Marlène sur la même case → **conflit de version** | `plan` | détection : `istKollision` (`storage.js:132`) sur compare-and-swap (`storage.js:128`) | `sSet` | EXISTE (mécanisme) |
| Le conflit se dit **en clair : qui a écrit, quand, quoi** | `plan`, toast | `KOLLISION_MELDUNG` (`storage.js:176`) = « Daten wurden zwischenzeitlich geändert. Bitte prüfen Sie die neue Version. » — **ni auteur, ni heure, ni valeur du serveur** ; branchée seulement sur des chemins de suppression (`App.jsx:1045,1056,1239,3441`) | `schreibFehlerText` (`storage.js:180`) | **PARTIEL** |
| La saisie refusée est **gardée en attente au compte de Tobias, marquée « verweigert »**, et **jamais renvoyée seule** | (Diagnose → Warteschlange) | la règle vit dans `ausstandMerken(…, "kollision")` + `HALTEGRUENDE` (`storage.js:552,579`) ; **aucun écran ne la montre** | `ausstehendeSchreibungen()` | **MANQUE** |
| Tobias **abandonne explicitement** sa saisie gardée | bandeau | `OfflineLeiste.jsx:94` ne propose que « Prüfer & senden » (tout confirmer) ; **aucun bouton d'abandon**, aucune porte d'abandon exportée | — | **MANQUE** |
| Il met Marlène en Mi 16.09 | `plan` | `PlanEdit` | `planungRepository` | EXISTE |
| Krzysztof confirme sa Schicht en polonais | vue MA | `SchichtBestaetigung.jsx:79` ; langue en fiche (`App.jsx:1291`) | `bestaetigungRepository` | EXISTE |
| Nadine double-clique « Storniert » : **une seule annulation, une seule cloche** | `plan` | statut de case dans `PlanEdit` ; cloche `meldeStorno` (`App.jsx:3543`), ids déterministes | `notificationsRepository.melde` | EXISTE |
| Tobias tente de modifier une case du **31.08 (mois clos) : refusé avec motif** | `plan` | `PlanEdit` ne consulte pas `abschlussRepository.istGeschlossen` (seul `durchfuehrung/repository.js:105` le fait) | `abschluss/repository.js:199` sans consommateur côté plan | **MANQUE** |
| le propriétaire relit le Verlauf : le conflit avec avant/après | `verlauf` | `VerlaufView.jsx:244` ; `storage.js` n'importe pas `logEreignis` → aucune collision journalisée | `logEreignis` | **MANQUE** |

---

### S98 — Dasselbe Bett, derselbe Antrag · NON JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Bernd attribue **B3** à Marlène du 14 au 18.09 | `unterkunft` | `UnterkunftHaeuser.jsx:387` « + Belegung » ; `UnterkunftZuordnungen.jsx:194` « Anlegen » — le formulaire prend `wer`, `von`, `bis`, pas un lit | `unterkunftRepository.belegen` (`unterkunft/repository.js:178`) | **PARTIEL** — pas de lit nommé, seulement `plaetze` |
| Anja **attribue le même lit B3** à Ibrahim : **refusé, motif « B3 belegt 14.–18.09 »** | `unterkunft` (fahrgemeinschaft n'a pas `unterkunft` en écriture : `SCHREIB_BEREICHE.unterkunft`, `roles.js:723`) | `belegen` (`unterkunft/repository.js:178-230`) ne jette que sur `von` manquant et unité inconnue ; le sur-effectif est **affiché** (`ueberbelegt`/`ueberplant`, `UnterkunftZuordnungen.jsx:139`), jamais refusé | `unterkunftRepository.belegen` | **MANQUE** |
| Anja met Ibrahim en **B4** | `unterkunft` | idem | idem | PARTIEL (même cause) |
| Anja monte `P-FG-0912`, Dennis conducteur (permis B vérifié), 4,65 €/pers. | `fahrgemeinschaft` | `FahrgemeinschaftBereich.jsx:351` « Anlegen » ; permis `l.129,146-147` (`fuehrerscheinStatus`, `fahrbereit:false` si absent/périmé) | `fahrgemeinschaftRepository` | EXISTE |
| Marlène dépose un **Antrag Schichttausch** ; double tap sur Envoyer → un seul | vue MA | `AntragModal` (`App.jsx:11539`) ; `MaSonstigeAntraege.jsx` ; une entrée par clé en file (`storage.js:552`) | `antraegeRepository` | EXISTE |
| Ibrahim dépose **le même** Antrag en miroir : la maison les **relie ou refuse le second** | vue MA | aucun rapprochement des Anträge miroirs dans `antraege/repository.js` ni dans `SonstigeAntraegeBereich.jsx` | — | **MANQUE** |
| Ute traite : accepte l'échange (documente le motif, met à jour le plan), refuse le doublon avec motif | `antr` | `SonstigeAntraegeBereich.jsx:99` « ✓ Genehmigen », `l.104` « ✕ Ablehnen » (motif obligatoire, `l.102-103`), `l.121` « Tausch anwenden » | `antraegeRepository.entscheiden` | EXISTE |
| Marlène pose un **Antrag Urlaub** 25–27.09 : accepté, il **entame** son compteur (26 → 23) | `antr` / `urlaubverw` | `AbwesenheitenView.jsx:135-144` (Grund obligatoire à l'Ablehnung) ; compteur `urlaubKontoAnzeige`/`urlaubRestAnzeige` (`VerwaltungBereich.jsx:29-30`) | `verwaltungRepository.urlaubKonto` | EXISTE |
| La **cloche 168 h** de l'Unterkunft est armée pour B3 et B4, pas B1/B2 | `unterkunft` | `unterkunft/repository.js:214` `melde({ id: "uk-belegt:<maId>:<b.id>" })` — armée par **occupation**, pas par lit ; `UnterkunftUebersicht.jsx` affiche les seuils, pas l'état des relances par lit | `notificationsRepository.melde` | **PARTIEL** |
| Le motif de refus s'affiche **en français** sur l'écran de Marlène | vue MA | les motifs des portes passent par `tt(...)` (catalogue `i18n.auto.js`) et la langue MA (`App.jsx:1291`) | `tt` | EXISTE |
| Verlauf : 7 lignes dont les 2 refus, avant/après pour B3 | `verlauf` | `unterkunft/repository.js:185` journalise l'occupation ; aucun refus n'existe donc aucun refus n'est journalisé | `logEreignis` | **MANQUE** (conséquence) |

---

### S99 — Der geschlossene Monat, überall zugleich · NON JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| Monatsabschluss 09/2026 posé par la chefin | `lohn` → Monatsabschluss | `MonatsAbschluss.jsx:155` « 🔒 Monat schließen » / `l.157` « Trotzdem schließen » ; droit `rechteDienst.darf("abschluss", …)` (`l.63`) | `abschlussRepository.schliessen` (`abschluss/repository.js:104`) | EXISTE |
| Lohnabschluss posé par Petra | `lohnmonat` | `LohnBereich.jsx` (Lohnabschluss) ; `state:lohnabschluss` (`App.jsx:988`) | `lohnRepository` | EXISTE |
| Bueroabschluss (Fixgehalt Ute 2.400 €) posé | `lohn` → Büro | `BueroTab.jsx:80` (`rechteDienst.darf("abschluss", …)`) ; verrou `lohn/buero.js:112,238` | `buero.schliessen` | EXISTE |
| ① Petra tente un Abzug Vorschuss 50,00 € sur 09/2026 → **refus motivé** | `lohn` | aucune garde de mois dans `LohnabzuegeTab.jsx` ni dans `lohn/repository.js` | `abschlussRepository.istGeschlossen` non appelée | **MANQUE** |
| ② Kemal tente de **re-zuordnen** `P-LN-HANAU-37` → refus motivé | `ln` | `LnManagementView.jsx:363` « ↔ Neu zuordnen » existe, **sans garde de mois** | idem | **MANQUE** |
| ③ Marco tente de modifier la Freigabe de 74,00 € du 10.09 → refus motivé | `fuel` | `LeitstandAnfragen.jsx:195` ; `kraftstoff/repository.js` n'importe pas `abschlussRepository` | idem | **MANQUE** |
| ④ Nadine tente de changer une case du 14.09 → refus motivé | `plan` | `PlanEdit` (`App.jsx:2600`) sans garde de mois | idem | **MANQUE** |
| ⑤ Nadine tente une **Kontrolle abschließen** sur le 14.09 → refus motivé | `durchfuehrung` | `DurchfuehrungBoard.jsx:466` teste `imAbschluss(z)` ; garde de porte `durchfuehrung/repository.js:105` (`istGeschlossen`) | `durchfuehrungRepository` | EXISTE |
| ⑥ Osman hors ligne confirme une Schicht du 14.09 ; **au retour réseau elle est refusée, l'écran le dit en turc** | vue MA + bandeau | le rejeu marque `verweigert` (`istVerweigert`, `storage.js:13`) et retient ; **aucun écran ne rend le motif ni ne retire l'entrée avec une phrase** | `ausstehendeSchreibungen()` | **MANQUE** |
| ⑦ Osman tente une Ist-Zeit corrective → même refus, même clarté | vue MA | garde côté `durchfuehrung/repository.js:105` ; côté écran MA, aucun motif rendu | idem | **PARTIEL** |
| ⑧ Petra tente l'export DATEV **en lecture** du 09/2026 → **autorisé** | `lohnmonat` | `LohnBereich.jsx:434` bouton « DATEV » — aucune garde de mois : lire reste possible | `lohnRepository` | EXISTE |
| ⑨ le propriétaire refait le geste ① **en démo** → autorisé, sans toucher au réel | `diagnose` + `lohn` | `DiagnoseView.jsx:587` puis préfixe `demo:` (`storage.js:122`) | `globalDemoAktivieren` | EXISTE |
| ⑩ le propriétaire **rouvre le mois avec motif obligatoire**, Petra pose les 50 €, le propriétaire referme | `lohn` → Monatsabschluss | `MonatsAbschluss.jsx:225` « Monat wieder öffnen » → champ `l.227` « Warum wird der Monat wieder geöffnet? », `l.231` « Öffnen » (`disabled` sans motif) | `abschlussRepository.oeffnen` (`abschluss/repository.js:167`, journalisé `l.190`) | EXISTE |
| 7 cloches ciblées, 1 par refus vers l'auteur | cloche | aucun refus n'est émis pour ①②③④⑥ → aucune cloche | `notificationsRepository` | **MANQUE** |
| Verlauf : 9 refus + 2 lignes d'Abschluss | `verlauf` | seuls `abschluss/repository.js:147,190` journalisent ; aucun refus n'est journalisé | `logEreignis` | **MANQUE** |

---

### S100 — Die ganze Nacht: Panne, Demo, Foto, Werksausgang · NON JOUABLE

| acte (qui, quoi) | vue / menu | composant · bouton ou champ (fichier:ligne) | porte du repository | verdict |
|---|---|---|---|---|
| le propriétaire prend la **photo A**, estampillée monde réel, datée | `diagnose` | `DiagnoseView.jsx:764` ; `welt` (`backup.js:242`), nom daté (`backup.js:252`) | `backupHerunterladen` | EXISTE |
| Panne 6 min pour tout le monde : Nadine écrivait une case, Osman confirmait, Dennis scannait une Rückgabe | `plan`, vue MA, `matverfolgung` | `PlanEdit` (`App.jsx:2600`) ; `SchichtBestaetigung.jsx:79` ; `MaterialMaBereich.jsx:155` | `ausstandMerken` | EXISTE |
| **Trois files, trois comptes**, lues à l'écran | (Diagnose → Warteschlange) | aucun écran ; `ausstehendeFremdeKonten()` (`storage.js:533`) sans consommateur | idem | **MANQUE** |
| Retour réseau : les trois files rejouent, une entrée chacune, dans l'ordre, blobs avant index | bandeau | `OfflineLeiste.jsx:97` « Jetzt senden » ; verrou `storage.js:620` | `ausstandSenden` | EXISTE |
| **La session de Tobias meurt** pendant qu'il lit le TeamleiterBereich : écran de connexion immédiat, phrase claire | AuthGate | `AuthGate.jsx:214-217` `beiSitzungTot` → `setSession(null)` + `setInfo("Deine Sitzung ist abgelaufen …")` ; déclencheur au 1er 401 (`lib/sitzung-tot.js`) | `sitzungTotMelden` | EXISTE |
| le propriétaire allume la **Globale Demo** ; trois personnes visitent 30 min | `diagnose` | `DiagnoseView.jsx:587` ; bandeau `App.jsx:1282` | `globalDemoAktivieren` | EXISTE |
| Extinction ; le **compteur réseau** montre zéro écriture réelle | — | aucun écran de compteur réseau (`lib/sentinelle.js` armé en `main.jsx:73`, non rendu) | `beobachteSchreiben` | **MANQUE** |
| le propriétaire **restaure la photo A** ; ce qui est né après part ; le mois clos reste | `diagnose` | `DiagnoseView.jsx:766` ; date affichée `l.393` ; `backupWiederherstellen` (`backup.js:594`) remet les magasins vides à vide (`l.586`) | idem | EXISTE |
| **Werksreset, motif « Ende Baustelle V10 »** | `diagnose` | `DiagnoseView.jsx:593` — boîte `l.546-552` **sans champ motif** ; `werksReset(akteur, rolle)` (`demo/global.js:411`) n'accepte pas de `grund` | `werksReset` | **MANQUE** |
| Toast daté (jamais `backup:werksreset:latest`) | `diagnose` | `DiagnoseView.jsx:566-568` `werksresetToastZeile(photo, seit)` — mais la clé reste affichée en clair dans le Master-Schalter (`l.592`) | `lib/resetMeldung.js` | **PARTIEL** |
| Restent barèmes, articles, véhicules, lits, Stammdaten ; partent plans, paies, LN, fichiers, mouvements, cloches, Abschlüsse | écrans métier | `demo/global.js:460-497` | `werksReset` | EXISTE |
| Osman se connecte une dernière fois : compte vivant, plan vide, **phrase claire, en turc** | vue MA | langue MA (`App.jsx:1291`) ; aucune phrase dédiée au « plan vide après reset » — listes vides via `<Empty>` | — | **PARTIEL** |
| Verlauf : photo, session morte, ON/OFF démo, restauration, reset — auteurs nommés | `verlauf` | ON/OFF (`demo/global.js:172,222`), restauration (`backup.js:633`), reset (`demo/global.js:503`) : **oui**. Photo (`backupHerunterladen`) et session morte (`lib/sitzung-tot.js`) : **aucun `logEreignis`** | `logEreignis` | **PARTIEL** |

---

## Ce que cet audit dit en une phrase

Les **écrans de métier** sont là et complets (plan, confirmations, Durchführung, matériel, flotte, LN, carburant, paie, logements, covoiturage, projets, statistiques, journal, cloches, Personalakte, Monatsabschluss avec réouverture motivée, démo globale, backup, reset des tableaux). Ce qui manque est **la couche qui rend visible l'infrastructure** : aucun écran de file d'attente (motifs, comptes, entrées garées, abandon d'une saisie refusée), aucun compteur réseau, aucune bascule de version de Service Worker, aucun verrou de mois hors Durchführung, aucun champ motif au Werksreset, et une langue Dispo qui est une clé partagée. Neuf scénarios sur vingt butent là-dessus.
