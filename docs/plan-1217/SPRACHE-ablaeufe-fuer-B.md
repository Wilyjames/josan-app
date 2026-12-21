# SPRACHE 1218 — français visible dans le catalogue des Abläufe (pour B)

Fichier affiché : `src/modules/planspiel1215/lesen/ablaeufeV2_1216.gen.json` (généré par `scripts/ablaeufe-1216/rassembler.mjs` depuis `docs/ablaeufe-1216/dissection/D*.json`). Relevé par `node scripts/sprache-1218/francais-sichtbar.mjs` (base pose-1217-l f86c91a069). 317 textes, par champ. À corriger dans les dissections (source), puis régénérer ; le banc `src/__tests__/sprache-1218/francais-sichtbar.test.js` tient la liste datée `scripts/sprache-1218/bestand.json` (à relancer avec `--bestand` après la régénération).

## typ (272)

| ligne du .gen.json | texte |
|---|---|
| 351 | Les Mitarbeiter dont toutes les Schichten disparaissent ne sont pas prévenus (la cascade efface au contraire leurs notifications) |
| 422 | Ni le demandeur ni le repreneur ne reçoivent de cloche « Tausch im Plan eingetragen » depuis ce geste (le module antraege ne fait que retir… |
| 907 | schicht_zugewiesen signé Josan + la personne qui a dit oui |
| 1136 | meldeAenderung (l.8731) → « neu bestätigen » aux confirmés de chaque jour |
| 1233 | melde → uhrzeitAenderungNotif / schichtAenderungNotif aux confirmés (au blur, zeitSitzt) |
| 1335 | zuweisungStill (modules/einsatzsteuerung/planStille.js:49) : NE sonne PAS — l'avis « Neue Schicht zugewiesen » part seulement par « Plan an… |
| 1366 | Mitteilung in-app « dein Plan » (from: dispo) à chaque homme servi, dans la langue de sa fiche |
| 1390 | retrait de la cloche « Aus Schicht entfernt » quand l'homme est de nouveau planifié (interrupteur entfernt_wieder_senden_1121, AUS) |
| 1396 | plan.nachweis_abgelaufen_freigegeben : motif de la GF pour envoyer une Schicht après échéance d'un Nachweis (interrupteur business:nachweis… |
| 1402 | aucune ligne de Verlauf « Plan gesendet (wer, wann, an wen) » côté client ; la trace n'existe que par state:wa/state:msgs |
| 1874 | aucune ligne de Verlauf pour la reprise (setP non utilisé) |
| 2500 | melde stornoNotifikationen → « Baustelle storniert » aux Mitarbeiter planifiés |
| 2657 | meldeEntfernt (l.8392) à chaque confirmé du jour |
| 2705 | baustelleGeloeschtNotif à chaque Mitarbeiter effectif |
| 2813 | schichtAenderungNotif « neu bestätigen » aux seuls changés dont le plan est envoyé |
| 2934 | dossier SUCHEN chez le manager, cloches du module |
| 2965 | la Verwaltung/Unterkunft visée par zielBereich n'est pas prévenue de la réponse |
| 3130 | la remise à « nicht abgerechnet » porte un motif obligatoire mais n'écrit aucune ligne de Verlauf |
| 3168 | le proposant n'apprend pas que son mot est accepté |
| 3198 | le proposant n'apprend pas le refus ni son motif |
| 3249 | cloche après écriture du plan par Josan |
| 3280 | cloche envoyée par une porte de l'assistant |
| 3337 | l'autre planificateur dont l'Eingabe est écartée n'est pas prévenu |
| 3488 | cloche « bitte bestätigen » reposée au Mitarbeiter (tâche de fond, seulement si la semaine lui avait été envoyée) |
| 3690 | urlaub_freigabe → dispo:einsatzleiter si des Schichten sont touchées |
| 3729 | message ❌ au demandeur dans sa langue |
| 3774 | message au Mitarbeiter avec le motif |
| 3780 | l'Einsatzleitung qui avait libéré des Schichten n'est pas prévenue que le congé tombe |
| 3927 | aucune cloche (mitteilungNotif) contrairement à MatTeamMsg |
| 3965 | aucune cloche aux destinataires |
| 4094 | le déposant doit re-téléverser mais ne reçoit qu'un message (pas de cloche/push) |
| 4200 | aucune trace : le haken change sans Verlauf |
| 4232 | la facturation (chefin/Finanzen) n'est pas prévenue d'un RE posé |
| 4821 | suppression protocolée avec motif |
| 4935 | le remplacement du registre entier (montants de toute la maison) n'est pas journalisé |
| 4967 | effacement irréversible (mot LÖSCHEN) sans trace |
| 5146 | le passage bezahlt/offen (de l'argent encaissé) n'est pas journalisé |
| 5473 | rechtEntzogenNotif → konto:<id>, une cloche par profil retiré |
| 5503 | la personne dont le mot de passe tombe n'est pas prévenue (seul l'admin voit le mot temporaire) |
| 6221 | la Disposition (Einsatzleitung/Fahrgemeinschaft) n'est pas prévenue alors que l'écran dit « Die Einsatzleitung organisiert neu » |
| 6428 | aucune cloche à la Stelle du thème (Lohn/Kraftstoff/Material/Einsatzleitung) alors que le toast dit « die zuständige Stelle sieht es sofort… |
| 6758 | la Verwaltung doit « übernehmen » (« Eingereichte Nachweise ») et n'est pas prévenue |
| 6785 | aucune question ni trace (contrairement à ZertPflege 17664) |
| 6976 | l'infobulle promet « Benachrichtigung geht raus » (AssistentPanel.jsx:466) alors que l'affectation est muette (planStille.js:49) : l'avis n… |
| 7006 | Verlauf écrit par le serveur (commentaire lib/planung/kontingentDurchgehend.js:112), pas de ligne client |
| 7701 | distanz_gesetzt avec km avant → après et motif (Pflicht) |
| 7843 | avis au Mitarbeiter (ça touche sa paie) — émis par le repository, pas par la commande (meldungen OHNE) |
| 7884 | fahrgemeinschaft_bestaetigt aux passagers et au conducteur (meldeTeilnehmer) |
| 7917 | cloche fg-abgelehnt au profil (dispo:drole) — alors que la commande déclare « aucune » (befehle.metier.js:373) |
| 7967 | uk-belegt au Mitarbeiter avec l'adresse et la période |
| 8126 | commande : « la cloche part à la proposition » ; aucun avis au proposant quand sa proposition est umgesetzt/abgelehnt |
| 8644 | Le Geber de l'Aufgabe n'est pas prévenu (seule la coche dans sa bulle change) |
| 9315 | Aucune cloche au Autor d'Alle (contrairement aux DM/Ganzes Team) |
| 9431 | L'auteur du message retiré n'est pas prévenu |
| 9471 | Les membres ajoutés ne reçoivent aucune notification de leur ajout |
| 9736 | Aucune cloche aux membres du fil pour une nouvelle Umfrage |
| 10305 | La personne renommée n'est pas prévenue |
| 10520 | Le donneur de la tâche n'est pas prévenu de la prise en charge |
| 10562 | Aucun Prüfer n'est prévenu qu'une correction attend (file « Zu prüfen » visible seulement en ouvrant les Aktionen de ce Mitarbeiter) |
| 10611 | L'auteur de la correction n'est pas prévenu de la décision |
| 10643 | L'auteur de la correction n'est pas prévenu du rejet |
| 10871 | l'autre bout du fil (porteur ou demandeur) n'est pas prévenu d'un nouveau message |
| 11077 | le porteur (besitzerRolle) n'apprend pas qu'une pièce a été ajoutée |
| 11167 | la tragende Abteilung (besitzerRolle) n'est pas prévenue que sa tâche est supprimée |
| 11830 | l'Abteilung autrice n'apprend pas que son rapport (et ses Kennzahlen) a été supprimé |
| 12074 | l'Abteilung visée voit sa cloche disparaître sans apprendre que le Ziel est supprimé |
| 12669 | solde les cloches « Bitte bestätigen » de chaque Schicht |
| 12732 | Mitteilung in-app (planErinnerung) à chaque MA joignable |
| 12756 | Stufe 3 affiche « Eskalation Teamleitung » (UnbestaetigtBoard.jsx:636) mais aucun Teamleiter n'est prévenu |
| 12787 | lien wa.me avec le texte de rappel (WhatsApp, hors app) |
| 12885 | solde les cloches « Bitte bestätigen » du MA pour les Schichten couvertes |
| 12891 | Le Mitarbeiter n'est pas averti qu'une réponse a été inscrite en son nom (seule sa carte montre « in Vertretung ») |
| 12959 | repose la cloche « Bitte bestätigen » au MA pour les Schichten redevenues offen (repository.js:823, tâche de fond) |
| 13027 | Le Mitarbeiter n'apprend pas que son refus a été corrigé et que la Schicht compte pour sa paie |
| 13237 | Le MA dont la réponse disparaît avec la rangée effacée n'est pas prévenu |
| 13331 | L'Einsatzleitung n'est pas prévenue quand le Sakra déclare quelqu'un absent (elle doit qualifier et constater) |
| 13382 | « Schicht erfasst » (info) au MA si la semaine lui a été envoyée |
| 13553 | Le MA n'est pas prévenu que sa Schicht redevient « offen » (la cloche est seulement retirée) |
| 13676 | istEntscheidGlockeNach (zeitbefund) après la promesse de setIst |
| 13755 | La boîte dit que les Ist-Zeiten « gehen so in den Lohn » mais la Lohnbuchhaltung n'est pas prévenue que la Schicht est verrouillée |
| 15290 | cloche à l'Einsatzleitung (comme kannNicht/maMeldungSenden) : le toast dit « Einsatzleitung ist informiert » mais aucune cloche ne part |
| 15548 | un LN retiré après dépôt n'avertit pas le LN-Management qui pouvait le contrôler |
| 16347 | aucune cloche vers la Disposition (setMsgs n'en pose pas, App.jsx:1965) : le message n'est vu qu'en ouvrant le fil |
| 16394 | absageGlockeZurueck : retire la cloche Absage chez l'Einsatzleitung (glocke:absage_zurueckziehen_1124, AUS) |
| 16796 | l'auteur du Aushang n'apprend pas qu'une signature est retirée |
| 16872 | « Neuer Aushang » (anschlagNotif) à chaque adresse visée, en tâche de fond |
| 16920 | « Anschlag geändert » (wichtig) aux adresses visées aujourd'hui |
| 16968 | retrait des cloches de l'Aushang chez tous |
| 17030 | retrait des cloches de SA propre adresse ; chez la Dispo la cloche de rôle reste |
| 17036 | aucune ligne (Q8 : une lecture ne va pas au journal) |
| 17042 | l'auteur de l'Aushang n'est pas prévenu quand tous ont signé (Ablauf fini sans signal) |
| 17093 | aucune cloche ne revient chez le lecteur ni chez l'auteur |
| 17144 | « Lesebestätigung fehlt » nommément à chaque porteur ouvert (ouvriers et bureau) |
| 17194 | « Behinderung: <Art> » à l'Einsatzleitung, une par Behinderung neuve (id fixe) |
| 17250 | aucun signal ; le PDF « Für den Auftraggeber » n'est pas relancé |
| 17287 | le PDF n'est envoyé à aucun Auftraggeber (téléchargement seulement) |
| 17354 | les Auffälligkeiten (délais dépassés) n'existent que dans la pièce ; personne n'est prévenu |
| 17637 | retrait annoncé aux profils ln |
| 17692 | aucune cloche : l'exception n'est vue que par lnb |
| 17835 | « Woche dokumentarisch abgeschlossen » à chaque profil qui voit ln |
| 17890 | réouverture annoncée aux profils ln |
| 18119 | plusieurs Akten touchées : « ein Mensch entscheidet » — personne n'est prévenu |
| 18216 | aucune cloche : la Geschäftsführung n'apprend pas l'encaissement |
| 18317 | lnb n'est pas prévenu qu'une pièce qu'il examinait a été retirée (seule la cloche disparaît) |
| 18500 | le déposant n'apprend pas que son LN a changé de chantier |
| 18543 | le déposant n'est pas prévenu que sa pièce est à la corbeille |
| 18841 | personne (lnb ni facturation) n'est prévenu qu'une période facturable redevient ohne LN |
| 19169 | « Rechnung … → n Baustellen » + Kästen sans LN accepté exclus |
| 19292 | un Zahlungseingang retiré n'est signalé à personne d'autre que l'écran |
| 19428 | remplacer une proposition de la machine la rend comptable sans la cloche de Freigabe au Kraftstoff |
| 19545 | le Kraftstoff (propriétaire de state:fuelreq) n'est pas prévenu qu'une pièce d'argent est détachée |
| 19632 | un message adressé nommément (an) à un Sakra ne sonne pas chez lui : seul le badge non-lu (kanalBilanz) le montre |
| 19819 | « Leistungsnachweis zur Unterschrift » (wichtig) à chaque destinataire ma: de la Fassung |
| 19850 | « Leistungsnachweis: Unterschrift fehlt » (wichtig) aux destinataires de la Fassung |
| 19856 | aucune trace au Verlauf du geste manuel (seule l'action de bande écrit zwilling_band_gehandelt) |
| 19950 | aucune cloche : la proposition n'est vue que sur l'écran Notation |
| 20021 | bewertung_geloescht (grund, total avant/après) |
| 20060 | « Stellungnahme erbeten » à chaque Mitarbeiter nommé (ziel antr / modal gespraech, ou carte sous notation:bitte_zur_karte) |
| 20159 | la Disposition se notifie elle-même « beantwortet » |
| 20190 | « Stellungnahme abgeschlossen » au Mitarbeiter (wichtig si verschuldet), jamais le chiffre |
| 20233 | aucune cloche au Mitarbeiter : l'affaire close sans décision ne lui dit rien (la bitte est seulement retirée) |
| 20316 | aucune : le barème de toute la maison change sans prévenir la Geschäftsführung |
| 20393 | bewertung_hinzugefuegt (total avant/après) |
| 20497 | Projekt angelegt / existe déjà |
| 20649 | aucune cloche à la GF : une variante erfasst attend l'annahme sans qu'on le lui dise |
| 20662 | aucune cloche à la chefin qui doit accepter |
| 21176 | aucune cloche à la Prüfung : le Nachtrag erfasst attend qu'on le trouve dans la liste |
| 21214 | aucune cloche : le Nachtrag erfasst attend qu'on l'envoie |
| 21246 | nachtrag_erfasst puis nachtrag_pruefung / nachtrag_eingereicht |
| 21289 | EP zur Freigabe : seulement un avis à l'écran, aucune cloche à qui fixe le prix |
| 21377 | aucune cloche au terrain qui a déclaré |
| 21446 | nachtrag_geaendert (avant → après) |
| 21532 | sendeAlle / zurueckziehenAlle (la cloche meurt avec son fait, sous clé) |
| 21628 | genehmigt non abgerechnet depuis ≥ 7 j : calculé à l'écran, aucune relance au lnb |
| 21761 | aucune cloche au projektmanager qui doit einreichen |
| 21854 | le projektmanager n'est pas prévenu que la confirmation est là (à vérifier dans nachtragTerrainRepository) |
| 21972 | Mangel avec Frist au registre NK : aucune cloche au Verantwortlich ici (à vérifier dans nichtkonformitaeten.js) |
| 22005 | aucun Verlauf ni cloche : la probe nourrit la Lage |
| 22053 | les coordinateurs qui doivent signer ne sont pas prévenus |
| 22415 | retour signé arrivé : aucune cloche, la liste attend |
| 22516 | l'Einsatzleitung qui prépare les Kontrollbögen n'est pas prévenue que le manque qm_freigabe est levé |
| 22598 | akten_register_gesetzt (avant/après nombre d'entrées) |
| 22698 | personne (Teamleiter, Dispo) n'est averti qu'une Schicht sans personnel est née |
| 22753 | besetzungMeldungen prépare meldung:besetzung:* vers dispo:* ; l'envoi se fait hors lot (ProjektierungAnschluss), pas au geste |
| 22824 | logEreignis domaine projektierung à chaque enregistrement |
| 22830 | le passage à zur_pruefung n'avertit le Prüfer qu'au prochain passage du gardien (Erinnerung « pruefung »), pas au geste |
| 22907 | les Teamleiter/Mitarbeiter des Schichten modifiées ne sont pas prévenus par ce geste |
| 22982 | le profil material (Lager) n'est pas prévenu : le besoin n'est visible que dans les Schichten |
| 23034 | Erinnerungen (pruefung au compte nommé si clé pruefer_person, sinon aux profils ; Besetzung si abgleich_melden) |
| 23119 | les planificateurs dont les dossiers ouverts changent de verdict ne sont pas prévenus |
| 23226 | « Aufgabe zugewiesen » seulement si l'étape va à un PROFIL (besitzerRolle) ; une étape à porteur (besitzerId) ne sonne pas |
| 23342 | cloche au profil de l'étape suivante seulement ; le porteur nommé n'est pas sonné |
| 23393 | abbrechen ne prévient pas les porteurs des tâches ouvertes de la chaîne |
| 23423 | message à l'écran seulement ; aucune cloche quand une proposition attend |
| 23491 | message weiter_fertig + lignes nées après la décision restent « fragt vorher » |
| 23605 | après QUITTUNG_STUNDEN (4 Std.) sans quittance, la Vertretung voit l'Auftrag (règle de lecture 20261125260000:235) mais n'est pas sonnée |
| 23700 | le déclencheur nachziehen retire ou met à jour la cloche « Tagesbericht ausfüllen » quand le jour est saisi |
| 23712 | le déclencheur ⑥ retire la cloche « Tagesbericht ausfüllen » quand plus rien n'est ouvert |
| 23881 | tagesbericht_braucht_gf à chaque GF (kritisch si dringend) + compte nachgeführt (:837) |
| 24022 | la personne n'est pas avertie que son point est clos sans réponse |
| 24053 | la personne dont le texte est noirci n'est pas avertie (Art. 17 : trace attendue) |
| 24092 | tagesbericht_antwort à la GF qui a écrit |
| 24304 | « Übergabe offen » à soi tant que la note manque (A4) |
| 24311 | le remplaçant du jour reçoit au tic suivant la ligne « Übergabe von <Funktion> lesen und bestätigen » dans la cloche « Übergabe offen » (si… |
| 24317 | personne ne rappelle au/à la titulaire absent·e d'écrire sa note quand une fenêtre d'absence est posée |
| 24351 | « Übergabe offen » au remplaçant tant que la note n'est pas quittée (règle komm:quittung_erinnern, niveau 2) |
| 24357 | l'auteur·e de la note n'est pas averti·e de l'accusé |
| 24392 | ligne « Rückgabe-Notiz für <Funktion> schreiben (bis TT.MM.) » dans « Übergabe offen » (règle komm:rueckgabe_erinnern, 168 Std.) |
| 24398 | le/la titulaire de retour n'est pas averti·e qu'une Rückgabe l'attend |
| 24437 | version (qui, quand, Grund) dans « Versionen » |
| 24443 | aucune cloche aux porteurs dont les étapes passent à Stufe 2/3 (wechsel.hoch :287) |
| 24499 | aucune cloche aux porteurs de la fonction dont la Frist ou le Zuständige change |
| 24591 | le porteur de l'étape dont l'ordre, la fin ou l'automatique change n'est pas averti |
| 24598 | version de la Steuerung du pas (liste lue par netz_schritt_steuerung_lesen, schrittSteuerung.js:308) |
| 24641 | ligne « Zurückgesetzt » dans l'historique des versions |
| 24821 | les porteurs des étapes passées à Stufe 3 ne sont pas avertis |
| 24834 | les porteurs des étapes qui passent à Stufe 3 ne sont pas avertis que le Netz agira seul |
| 24907 | les membres des profils qui reçoivent les étapes ne sont pas avertis |
| 25407 | « Gespeichert » ; la personne voit l'entretien prévu dans « Meine Ziele » |
| 25444 | Termin « Gespräch » dans le chat à deux (la personne le voit) |
| 25457 | Termin dans le chat à deux, visible de la personne |
| 25575 | message direct du Dispo-Team au nom de l'expéditeur, avec sa cloche (dispo_nachricht_senden) |
| 25735 | une Frist ueberfaellig n'est visible qu'à l'écran (fristZustand) : aucune cloche au porteur ni à la Leitung |
| 25885 | le rang suivant reçoit « zu vertreten » ; sans rang suivant, « ungedeckt » à la Leitung |
| 26057 | freigeben : cloche « info » à la GF qui a ouvert l'entretien |
| 26091 | aucun rappel avant la fin des 14 jours, aucune cloche à la GF quand le délai passe (« nicht bestätigt » n'est qu'un calcul de lecture, ziel… |
| 26140 | les porteurs touchés par une nouvelle chaîne (vertretung, gf) ne sont pas avertis |
| 26207 | la fonction désignée n'apprend pas qu'elle reçoit désormais les escalades de cet Ablauf |
| 35624 | aucune cloche à l'Einsatzleitung quand un document « abgelaufen » rend un homme nicht planbar |
| 35656 | dokument-angefordert:<maId>:<typId> (id que la porte écrit) |
| 35699 | même cloche dokument-angefordert que le geste humain |
| 35771 | retrait nicht-planbar:* quand l'homme n'est plus bloqué (clé AUS) |
| 35902 | aucune cloche à la Disposition quand une règle Plansperre durcit (hommes nouvellement bloqués) |
| 35934 | aucun avis à l'Einsatzleitung alors que la règle ferme toutes les fonctions |
| 35972 | aucune cloche à l'Einsatzleitung alors que des personnes deviennent bloquées pour une fonction |
| 36148 | dokument_erfasst / dokument_geaendert (médical sans type ni échéance) |
| 36228 | retire dokument-geloescht:<id> chez le MA (clé verwaltung:wiederhergestellt_glocke_1121) |
| 36350 | aucune cloche au MA (contrairement à funktionenBestaetigen) et app:stammdaten non mise à jour |
| 36388 | retrait funktionen-bestaetigt:<maId> quand plus aucune fonction |
| 36394 | funktionen_bestaetigt réémise avec la liste restante |
| 36454 | schulung-angekuendigt:<id>[:<ma>] → ma:<id> ou ma:* (avec lieu, langue du MA) + conflits de Schichten rendus à l'écran |
| 36466 | aucune cloche à l'Einsatzleitung quand la Schulung tombe sur des Schichten déjà posées (seul l'écran de la Verwaltung le dit) |
| 36650 | aucune cloche au MA dont le solde de congé change à la main |
| 36751 | aucune cloche aux MA dont le report tombe, ni à la Verwaltung |
| 37336 | rappel au MA après 7 jours sans signature par le cron psa_ausgabe_erinnern_ticken (supabase/migrations/20261130170210_psa_ausgabe_cron.sql:… |
| 37385 | aucune cloche au MA dont la remise disparaît |
| 37474 | aucune cloche persistante : seule une boîte modale ; « Später » ne laisse aucune trace ni rappel |
| 37566 | aucune ligne de Verlauf propre au changement de LNW-Typ / Rollencode |
| 37700 | nicht_planbar → ma:<id> (wichtig) pour chaque homme nouvellement bloqué |
| 37784 | psa_ausgabe J+7 sans signature (cron psa-ausgabe-erinnern) ; retirée une fois signée |
| 37826 | mitarbeiter_entfernt (+ une ligne par pièce archivée) |
| 37832 | aucune cloche à la Verwaltung/Lohn qu'un départ a été exécuté (seules les branches voisines sonnent) |
| 37876 | aucune cloche : un geste qui déplace toutes les marges du mois devrait prévenir la chefin |
| 37889 | aucune cloche alors que le réglage déplace des milliers d'euros entre chantiers (commentaire l.212-214) |
| 37983 | statistik_zuordnungen_entschieden — émise par la porte de masse, PAS par cette boucle qui passe position par position |
| 38253 | statistik_zeitraum_geaendert (seulement correction d'une période déjà acceptée) |
| 38327 | statistik_zeitraum_geaendert (seulement pour la correction d'une période déjà acceptée, id déterministe) |
| 38428 | aucune cloche quand les seuils changent (le retour au standard, lui, sonne) |
| 38861 | aucune cloche au proposant (statistiker) ni au responsable quand la décision avance ou est refusée |
| 38893 | aucune cloche quand la Wirkung est mesurée (ni au statistiker ni à la chefin) |
| 39794 | chat_nachricht « Neue Nachricht: <Baustelle\|Abteilung\|Auteur> » (chatNachrichtNotifs) aux rôles Dispo/Abteilung ou au collègue ma:<id> |
| 40014 | aucune cloche à l'auteur quand on vote |
| 40080 | aucune cloche aux personnes qui avaient zugesagt |
| 40153 | cloches chat_nachricht relancées aux mêmes ids (clé chat:bearbeitung_glocke_1121, AUS) |
| 40369 | chat_nachricht à l'équipe planifiée (ma:<id>) et aux autres profils Dispo (dispoChatRollen) |
| 40572 | aucune diffusion voulue (en-tête l.8-11) : les membres ne sont prévenus que par la relecture 30 s |
| 40670 | aucune cloche à l'auteur dont le message est masqué |
| 40742 | aucune cloche aux membres ajoutés |
| 40800 | aucune cloche client aux membres (la Lesebestätigung n'est visible qu'en ouvrant la bande) |
| 40955 | chat_nachricht au profil d'en face (jamais une personne) |
| 41033 | ist_abweichung — exclue pour ma (!ma) : une Ist « offen » du Sakra ne sonne pas depuis la porte |
| 41214 | ist_nach_abrechnung → dispo:lohn (déjà décompté) |
| 41534 | aucune cloche aux GESEHEN_ROLLEN (chefin, teamleiter, master) qui doivent poser le gesehen |
| 42573 | aucune trace de l'export du paquet lui-même |
| 43084 | aucune ligne de Verlauf pour une suppression définitive de binaires |
| 43207 | PDF joint aux personnes cochées (porte versenden) |
| 43509 | gemeldet : cloches aux profils qui tiennent les LN |
| 43800 | cloches team_anforderung de cette Anforderung retirées |
| 43850 | aucune cloche à l'Absender quand la réponse arrive (surtout un « Ablehnen » de schicht_bestaetigen) |
| 43895 | antrag_neu (wichtig) à chaque profil de antragGlockenEmpfaenger, sans montant pour l'Einsatzleitung |
| 43934 | antrag_entfallen aux décideurs (entfallenFolgen) |
| 43991 | tausch_entscheiden « beide sind einverstanden » aux décideurs du Tausch |
| 44053 | tausch_umsetzen « jetzt im Plan eintragen » aux décideurs |
| 44400 | aucune cloche à l'Einsatzleitung : elle relit toutes les 60 s (StatusHeute) |
| 44526 | mêmes cloches que la déclaration |
| 44598 | arbeitsunfall_bg_frist retirée au prochain passage quand la décision BG est posée |
| 44629 | aucune cloche à la QM quand le dossier s'ouvre |
| 44934 | aucune cloche à l'Einsatzleitung quand un écart est jugé « wesentlich » : la mesure attendue n'est pas annoncée |
| 45287 | aucune cloche au QM qui a vérifié : la clôture ne lui est pas annoncée |
| 45325 | aucune cloche au QM ni à l'Einsatzleitung : le dossier rouvert attend une nouvelle vérification sans que personne en soit averti |
| 45412 | qm_nachfass qm-nachfass:<art>:<refId>[#n]:<rolle> aux décideurs (kraftstoff / antraege) |
| 45936 | dossier_entschieden au besitzer (décision sans clôture) |
| 46006 | dossier_weitergegeben « Dossier wieder geöffnet » à celui qui avait clos |
| 46059 | aucune cloche quand un report expire ou qu'une solution est constatée |
| 46382 | wartendeEntwuerfe : la ligne « wartet auf Ja » lue par la Lage/Kompass (pas une cloche) |
| 46503 | jaMessen « korrigiert » (mesure, pas une trace Verlauf) |
| 47157 | aucune trace de l'édition |
| 47199 | aucune trace de la suppression |
| 47334 | aucune cloche aux comptes du profil changé |
| 47365 | aucune cloche aux comptes du rôle |
| 47844 | aucune cloche au destinataire du message |
| 47893 | aucune cloche au poseur quand la tâche est bloquée |
| 48459 | aucune cloche quand l'invitation reste sans réponse |
| 48594 | trace serveur (wer, wann, vorher, nachher) annoncée dans la question |
| 48786 | aucune cloche à l'Einsatzleitung pour les postes libérés (toast seulement) |
| 48917 | nicht planbar aux nouveaux bloqués (ma:<id>) |
| 49174 | une ligne au Verlauf côté serveur |
| 49218 | aucune trace au Verlauf pour ces paramètres |
| 49304 | aucune trace au Verlauf d'une adresse changée |
| 49401 | n3Emittieren(baustelleEreignis) → événement baustellenende du jumeau (n3:q2_reste_1213) ; aucune ligne Verlauf |
| 49598 | aucune cloche : les autres profils basculent sans avis |
| 50033 | cloche à chaque destinataire, posée par la porte versenden |

## weiterOffen (28)

| ligne du .gen.json | texte |
|---|---|
| 35794 | Paie : porte maPlanbarFuerEinsaetze (src/modules/verwaltung/logic.js:353) lue par la libération du salaire — Lohn — à disséquer après décision de la Chefin |
| 36575 | Paie : les jours UP de formation (belegteTageAusFakten) — Lohn — à disséquer après décision de la Chefin |
| 36576 | Lohn — à disséquer après décision de la Chefin : les heures de Schulung (stundenProTag) partent vers la paie |
| 36793 | Paie : le compte Urlaub est lu par la Lohnbuchhaltung — Lohn — à disséquer après décision de la Chefin |
| 36794 | Lohn — à disséquer après décision de la Chefin : le compte de congé alimente la paie |
| 37303 | Statistik : le coût psa_kleidung entre dans la répartition |
| 37648 | Lohn — à disséquer après décision de la Chefin : la fiche nourrit la paie (Stammdaten) |
| 37842 | Lohn — à disséquer après décision de la Chefin : Austritt → papiers et dernier salaire |
| 38082 | Rentabilität je Baustelle relit les décisions (rentabilitaetJeBaustelle src/modules/statistik/logic.js:1366) — écran Rentabilität/Wirtschaft (lot statistikA) |
| 38214 | La position entre dans la file D4.statistik.kostenZuordnung (même profil) |
| 38346 | buildGeld répartit l'Erlös de la facture sur les Einsätze de [von, bis] (F.regZeit, lib/geld.js) → Rentabilität et Cockpit |
| 38821 | koordination : la tâche (todoSpeichern, src/modules/statistik/befunde.js:301) est traitée par le profil porteur dans « Meine Aufgaben » |
| 38903 | Rentabilität / Cockpit relus à l'ouverture (aucun signal) |
| 41316 | Lohn : cloche ist_nach_abrechnung à dispo:lohn quand la case est déjà décomptée (src/modules/zeitbefund/repository.js:549) |
| 42296 | Mitarbeiter : dépôt de la nouvelle pièce dans sa Personalakte (onglet profil, module verwaltung/ma) ; puis contrôle par la Verwaltung |
| 42652 | Statistik/Finanzen : la Zuordnung compte dans la rentabilité |
| 43571 | l'objet revient dans son écran (invalidation PAPIERKORB_ZIEL_QK) |
| 46555 | Regler (zwillingRegler/etape7) : appliquer l'Entwurf avec son propre Ja |
| 46615 | Profil porteur : réponse par smart_relais_beantworten (src/modules/smart/relaisRepository.js:46), revenue dans le fil du demandeur |
| 47209 | Le MA lit la cloche mitteilungNotif dans sa Mappe (hors lot) |
| 47261 | Chaque MA reçoit la cloche (Mappe, hors lot) |
| 47375 | Les comptes du rôle voient leur menu changer (rechteAbonnieren) — aucune cloche |
| 47736 | Le geste réel qui lève l'anomalie se fait dans le module source (kraftstoff Beleg, verwaltung Dokument, ln, bestaetigung) — hors lot |
| 48328 | La boîte du rôle de la ligne et master reçoivent la cloche verlauf_richtiggestellt (lecture seule, aucune suite écrite) |
| 48739 | Mitarbeiter : nouvelle connexion avec le compte relié (hors lot) |
| 48932 | Wochenplan : les MA nouvellement bloqués ne sont plus planifiables (hors lot) |
| 49093 | Lohn-Nachweis : une colonne de plus par fonction (paie) |
| 49635 | tous les navigateurs basculent vers demo:* (storage.js setGlobalDemo, temps réel + boot) |

## ausloeser (13)

| ligne du .gen.json | texte |
|---|---|
| 17304 | Klick auf „« 👁 Inhalt anzeigen » puis « 📄 Als PDF herunterladen » / …“ im Schirm DokumentationBereich |
| 17462 | Klick auf „« Einsatzleitung fragen » puis « Fragen »“ im Schirm EintragKarte |
| 18139 | Klick auf „« € abrechnen … » puis « abgerechnet »“ im Schirm NachtraegeAbrechenbar |
| 18345 | Klick auf „« ↻ 90° » puis « Speichern »“ im Schirm LnDrehAnsicht |
| 20034 | Klick auf „« ＋ Erfassen » puis « Speichern »“ im Schirm Formular |
| 20126 | Klick auf „« 💬 Antwort erfassen » puis « ✓ Antwort speichern »“ im Schirm SchuldZeile |
| 20284 | Klick auf „« ⚙ Bewertungsregeln » puis « Speichern »“ im Schirm RegelnPanel |
| 22018 | Klick auf „« Dokumentation erzeugen » puis « Speichern » / « Neue Fass…“ im Schirm ProjektDokumentation |
| 23662 | Klick auf „frappe (envoi après 1,5 s) / « Speichern » / « Tag fertig »…“ im Schirm TagEditor |
| 24412 | Klick auf „« Simulieren » puis « Übernehmen »“ im Schirm NetzSteuerung |
| 25964 | Klick auf „« Automatik pausieren » puis « Ja, pausieren »“ im Schirm NetzPauseFragtKarte |
| 26109 | Klick auf „« Simulieren » puis « Übernehmen »“ im Schirm EskalationKetteTeil |
| 35500 | Klick auf „Speichern (après ✏ Regeln ändern)“ im Schirm FgStatistik |

## frist_beleg (4)

| ligne du .gen.json | texte |
|---|---|
| 10806 | deadline saisie (TeamleiterBereich.jsx:533) ; escalade après 24 Std. (logic.js:2107) |
| 32223 | 168 Std. depuis la dernière relance (NACHFASS_STUNDEN, src/modules/unterkunft/logic.js:358 ; repository.js:879) |
| 36608 | 01.01 (compte resté sur une année antérieure) |
| 41745 | 1,5 s de silence après la dernière écriture (warteMs, registerNachfuehrung.js:61) |

