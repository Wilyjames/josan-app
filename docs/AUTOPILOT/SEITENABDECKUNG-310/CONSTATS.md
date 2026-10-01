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
