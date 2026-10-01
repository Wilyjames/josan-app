# Seiten-Abdeckung à 100 % (clause 310) : constats des sondes U, à fermer

Tenu par la fenêtre 1. Chaque ligne vient du rapport d'un agent qui a lu la source sans navigateur ; elle se ferme par un correctif, par une mise à jour du registre des écrans, ou par un semis nommé sur le staging.

## Groupe 2 (dokument-ansicht, lnw-vorbereitung, lnw-bearbeiten), 58f98a4e

1. Défaut d'application, LnwVorbereitung.jsx l.303 : `dokumente.find` tombe si LnwTab passe `null` pendant que la liste se lit (le défaut `= []` ne couvre pas `null`).
2. Défaut d'application, même ligne : « schon » n'est apparié que par le Zeitraum, sans la Baustelle ; une préparation d'un autre chantier de même période serait prise pour celle-ci.
3. Registre : la synthèse porte cinq lignes et non quatre depuis la décision 39 (`dka-synthese-unterschreitung`) ; recettes r6 et r23 à mettre à jour.
4. Registre ou écran : lnwb-r3 ne peut pas passer, `lnw-bearbeiten.gesperrt` ne paraît jamais sous DokumentAnsicht (LnwBearbeiten n'est monté que si kannKorrigieren).
5. Registre : r9 et r22 attendent « Freigabe zur Unterschrift zurückgenommen », le Verlauf du document dit « Freigabe zurückgenommen: der Entwurf wurde nach der Freigabe geändert » ; même écart pour « Leistungsnachweis von Hand korrigiert » (lnwb-r1).
6. Écran : sur un document jamais envoyé (umlauf null), une seule phrase au lieu des quatre faits « nicht beobachtet » (r10, r24).
7. Registre : lnw-vorbereitung r3, « sans AKTE » veut dire en réalité aucun nom, aucune A-Nr, aucune Projekt-Nr.
8. Ancres manquantes : l'onglet « LNW-Vorbereitung » (LnManagementView l.1096), le bouton « Akte » de la carte du Baustellen-Postfach (l.1102), le choix de Baustelle du Postfach, la boîte de question (Bestaetigen.jsx).
9. Semis nécessaires pour sortir du BLOCKED : un document marqué U310 sur lequel la sonde peut écrire (compléter une Pflicht, libérer, corriger, demander une correction, envoyer à des comptes de test, signer sous un compte de campagne, renvoyer au manager) ; une pièce figée dans l'Akte de B01 ; un Kasten sans nom ni numéro pour lnw-vorbereitung r3.

## Groupe 1 (zeiterfassung, buero-kalender, sakra-mappe, ma-dokument, menue, mobbar), 8a427598

1. Défaut d'application, VERROU MORT, Zeiterfassung.jsx l.949 à 961 : choisir « abwesend » appelle `qualifizieren` avec un motif vide et la porte refuse ; or le champ du motif n'apparaît qu'une fois la ligne déjà « abwesend ». Aucune porte de qualification ne peut donc poser une absence (U-ZE-02). Fenêtre 6.
2. Défaut d'application : `zurueck()` n'affiche que « Zurückgenommen. », les lignes sautées par le retrait « nach Plan » ne sont jamais montrées (U-ZE-05). Fenêtre 6.
3. Déclencheur manquant : aucune porte ne passe `onMonatAbschliessen` ni `onExport` à la Zeiterfassung (App.jsx, cinq montages ; LnManagementView l.1224) ; le title vaut toujours « ohne Ziel », « Noch offen » et « Ohne Monat » sont inatteignables (U-ZE-06, U-ZE-12). Lignes d'hôte : fenêtre 1, sur la conception de la fenêtre 6.
4. Défaut d'application : le refus du Sakra dit « Mitarbeiter darf im Bereich „zeitbefund“ nicht schreiben », l'identifiant technique au lieu du nom de l'écran (lib/dienste.js l.47). Fenêtre 6.
5. Défaut d'application : BueroTab ne monte pas le calendrier sans `darfBuchen` (l.547) ; le profil sans droit ne voit ni le bouton ni son motif (U-BK-05). À juger : lecture seule avec motif, ou rien.
6. Registre : menue-r2 décrit la pastille « — » que le Wortlaut 294 a retirée ; mobbar-r1 dit « cinq boutons », la décision Q-barre mobile donne deux entrées plus « Mehr » jusqu'à 430 px. Fenêtre 1.
7. Registre : `ze-leer-ungemessen` n'a pas de porte (chaque mois de la barre a des semaines) ; `ma-dokument-weg` n'a aucun geste.
8. Ancres manquantes : l'onglet « Büro » de LohnBereich (l.2249), la carte « Büro-Tag erfassen » (BueroTab l.561), le groupe « Ohne Baustelle ».
9. Semis nécessaires : un chantier « U310 … » de la semaine courante avec ses personnes « U310 … » (une ligne offen, une anwesend, une abwesend, une sans Ist, une avec Ist 06:00 à 14:40, une Klärung offen, une Abwesenheit approuvée sans Schicht, une Schicht du jour dont le Sakra est U310) ; un salarié « U310 Buero » avec Konditionen, un Urlaub approuvé, un férié, une écriture à la main ; une Schicht U310 sans Treffpunkt, un LN InfraGO déposé sur une Schicht du jour avec une « 150 SA » et une « 100 SI » U310 ; un vrai compte Mitarbeiter U310 pour mad-r1 à mad-r3.
