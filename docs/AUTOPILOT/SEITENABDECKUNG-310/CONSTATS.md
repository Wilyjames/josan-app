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

## Groupe 3 (akte, baustellen-checkliste, kontrolle-vorbereiten, kunden, pflichten-deckung, stammdaten-kombinationen), 78d86ca9

1. Registre : la porte « Wochenplan > Schicht-Details > Akte » n'existe pas ; la seule porte de l'AKTE est la carte du Baustellen-Postfach, dont les trois boutons n'ont pas d'ancre.
2. Défaut d'écran, kunden-r3 : `kunden.version` et `kunden.bemerkung` (GeduldigesFeld) sont désactivés avec le title « Wird geprüft, wenn das Feld verlassen wird » au lieu du motif du droit.
3. Défaut d'écran, kunden-r1 : un client présent seulement dans le plan, sans fiche, ne s'ouvre pas (`normKunde(undefined)` rend null).
4. Défaut d'écran, akte-r3 : la colonne Woche n'a pas de repli « zu ergänzen ».
5. Défaut d'écran, kontrolle-r9 : la phrase « Freigeben können » ne s'affiche que si le modèle n'est pas libéré ; sur un modèle libéré, l'autre profil ne lit pas qui peut libérer.
6. Registre : akte-r9 dit que l'écran ne lit pas le Zeitbefund, les qualifications, l'Einweisung ni le Verlauf ; le code les lit depuis le 01.10.
7. Registre : pfl-r3, l'état « aucune source n'a répondu » ne s'atteint pas par l'écran ; recette de banc d'unité.
8. Sans porte de retour : créer une AKTE (checkliste-r2), enregistrer un brouillon (checkliste-r7, kontrolle-r4), créer une fiche Kunde (kunden-r6). Ces recettes restent BLOCKED tant qu'aucun retrait n'existe ou qu'un objet U310 laissé en place n'est pas accepté.
9. Ancres manquantes : les tuiles de « Profil wählen », la boîte de confirmation.
10. Semis : le compte du profil Master doit porter les rôles Statistiker et Verwaltung ; une A-Nummer sur un jour de B01 ; un chantier dont la grappe touche deux AKTEN ; un sigle sans code de fonction ; un client sans LNW-Typ et un gabarit FWD qui interdit un code ; un Nachweis « läuft ab » et un manquant.

## Groupe 4 (ln-postfach, schicht-detail, nachweis-panel, import-vorschau, wochenplan x2, bericht-leser, wirtschaft, unterkunft-entscheidung, machbarkeit), 616b1158

1. Défaut d'écran POSSIBLE, import-vorschau : dans l'état « leer », le bouton de confirmation est ACTIF (`darfBestaetigen([], {})` vaut true) : un « nichts zu importieren » confirmable. À mesurer et fermer.
2. Registre : sd-r3 (les deux portes de la phase C ne se désactivent jamais depuis le Wochenplan, App.jsx passe toujours `baustelleKey`) ; sd-r4 confond « non câblé » et « sans personne » ; iv-r1 et iv-r2 visent des états jamais peints (laedt, ungelesen, fehler) ; ue-r2 cite les clés haus, lokal, fix alors que la source porte unterkunft, fahrt, offen ; bl-r3 et bl-r4 décrivent autre chose que ce que les ancres portent.
3. Défaut d'écran, lnp-r5 : `kw-schliessen` ne porte son rappel que dans le title du bouton ACTIF ; radar non lu, le bouton n'est pas rendu du tout, au lieu d'être grisé avec son motif.
4. Défaut d'écran, ue-r1 : une durée inconnue n'est jamais écrite « unbekannt » quand les km sont connus.
5. Ancres manquantes : les champs de `machbarkeit.anfrage`, le dépliant des paramètres de l'Unterkunft (`.uke-param-auf`), les pastilles de situation du Postfach, les cartes de jour du Kasten (`.k2-day`) et les cartes du plan (`.wm-card`).
6. Semis : un Kasten « U310 Probe » de la semaine courante (Sh2 ×2 sur trois jours, un jour InfraGO avec Sh2, EG, FA et GSM-R, un jour avec A-Nummer seule, un Kontakt ou Hinweis, un jour avec personne et un sans) ; une ligne ATWS au matériel ; deux LN U310 (27.09 au 01.10, 28.09 au 02.11), un scan non attribué, une Schicht passée sans constat ; deux rapports U310 (un lu, un jamais ouvert, ressemé à chaque tour) ; une Baustelle U310 à facture manquante ; un cas d'Unterkunft U310 éloigné avec une maison JOSAN ; un projet U310.

## Constat de méthode (fenêtre 2, 17h10)

Un balayage de la source qui cherche `className="drow"` ne voit pas les rangées dont la classe est construite par concaténation (`"drow klickbar"`, `"drow nachfass"`). Le constat « huit `w150` hors `.drow` dans UnterkunftUebersicht » venait de là : à 375 px, page rechargée à la largeur, les dix `.w150` de l'écran sont dans un `.drow` et prennent 100 % de leur rangée. Un constat de source se vérifie à l'écran avant d'être dit défaut, et l'instrument `flex-zeilen-sweep` doit lire une classe par ses mots, pas par l'égalité de la chaîne.
