# A5 · Mitteilungen, Chat, cloche — inventaire

| Défaut | Preuve avant | Correction | Preuve après | État |
|---|---|---|---|---|
| Umfrage ou Termin en premier message d'un fil : refusé | app montée 390 : 403, « Dafür fehlt die Berechtigung. », rien en base | 9983052f36e, `chat/fadenZuerst.js` | app montée 360, 390, 1440 : carte affichée, vote et Zusage écrits, pas de 403 ; banc `a5-erste-nachricht-1223` | FAIT |
| Sprachnachricht en premier message : même ordre d'écriture | lecture du code | 9983052f36e | banc seulement, pas essayé dans l'app | FAIT |
| Message privé d'une Baustelle absent de la liste du collègue | app montée 390 : rien chez le destinataire | 9563903711d, `chat/privatFaeden.js` | app montée 360, 390, 1440 : ligne et fil ; un tiers ne voit rien | FAIT |
| Cloche de ce message refusée : fait inconnu du serveur | `glocke_senden` 403, 0 ligne | migration 20261223540000, non posée | PGlite 11 cas (dont 7 refus) ; app montée : 1 cloche au bon destinataire | FAIT, pose à COORD2 |
| Cloche refusée : identifiant coupé à 160 signes | app montée : 403 encore, migration jouée | 9563903711d, `chatNotifBasis` | même parcours : 0 refus, 1 cloche ; banc `a5-privat-1223` | FAIT |
| Clic sur « Neue Nachricht » : ouvrait la liste, pas le fil | lecture du code | 9563903711d, `maTeamStart` | app montée 390 : le fil s'ouvre | FAIT |
| Clic sur « Neue Mitteilung » : même défaut | lecture du code | 9563903711d | banc seulement | FAIT |
| Carte « Neu in Team » : comptait six fils, la pastille tous | lecture du code | 9563903711d | banc de l'autre carte seulement | FAIT |
| Bureau : cloches Tagesbericht, Tagesberichte Team, Zwilling, Kraftstoff, Sammelmeldung ouvraient Finanzen ou Monat | app montée 1440 : 10 clics sur 10 au mauvais endroit (2 vers un écran hors du menu) | 2c55740f8b4, `sicheresZiel` lit le menu réel | mêmes clics : 8 au bon écran ; banc `a5-ziel-menue-1223` | FAIT |
| Cloche `diagnose` (Geschäftsführung) et `dokumente` (Lohn, Einsatzleitung) : écran hors du menu du destinataire | app montée 1440 : Finanzen, Monat (Einsatzleitung : lecture du menu) | 085bbca8fd0, `ZIEL_ERSATZ` | app montée 1440 : Verlauf, Plan, Plan ; banc `a5-ziel-menue-1223` | FAIT |
| Bureau : « Neue Nachricht » de Baustelle s'arrête sur la liste | app montée 1440 | c492bb7bf89, `KommTeam` | app montée 1440 et 390 : conversation ouverte ; banc `team-glocke-oeffnet-baustelle` rouge puis vert | FAIT |
| « Neuer Aushang » ouvre la liste, pas le Brett | lecture du code | 4a624e17d72 | app montée : bureau 1440, Mitarbeiter 390 | FAIT |
| Fil ouvert par la cloche sans le message annoncé, temps réel coupé | app montée 390, Mitteilung | 71a14393ef4, `glockeNeuLesen` | même parcours : message présent, Mitteilung et Baustelle | FAIT |
| Double cloche | app montée : Baustelle, Abteilung, groupe, Alle, Mitteilung | rien à corriger | une ligne par personne | FAIT |
| Lien d'un push | app montée : adresse `/?notif=` | rien à corriger | bon écran, bureau et Mitarbeiter ; vrai téléphone non essayé | FAIT |
| Message Mitarbeiter → Disposition : aucune cloche au bureau | app montée : 0 cloche | 69db723a635, clé `glocke:ma_nachricht_buero_1223` éteinte | app montée 1440 et 390 : une cloche, bon fil, fermée à la lecture | FAIT |
| Réglages non lus : un appel à `notify` par cloche (106 en une minute) | banc : 106 cloches = 106 appels, deux onglets = 212 ; app montée 390 : 9 à 32 appels selon le profil | cbada1bce1c, `notifications/spiegelSammler.js` ; réunie avec K5 : 7b0672105e2 | banc : 2 à 4 appels, chaque cloche une fois ; app montée : 2 à 4, avec K5 0 pendant la panne | FAIT |
| Serveur en 503 avec un code : la cloche était perdue | banc : 50 cloches, 0 arrivée | cbada1bce1c, `warteschlange.js` | banc : gardées, 50 arrivées une fois au retour | FAIT |
| Fahrgemeinschaft, « Doch nicht mitfahren » : 403 (vu par MA-3) | vient de l'ancien chemin du banc ; la porte de production laisse la personne retirer la cloche qu'elle a envoyée (lecture du code) | rien à corriger | pas rejoué | FAIT |
| Abwesenheiten : les conflits partent un par un | app montée : 8 appels pour 8 cloches | b2b07dd4583 | app montée : 1 appel | FAIT |
| « Foto hinzugefügt » ouvrait la première Baustelle de la semaine | app montée 1440 : autre Baustelle, autre semaine, même écran | f0fe9dc2a4c, `dateien/postfachZiel.js` | app montée 1440 et 390 : Baustelle et semaine nommées | FAIT |
| Réglages et vitesse | app montée : 2 000 cloches, 0,2 à 1,1 s pour ouvrir ; réglages au bureau | rien à corriger | push « aktiv » non essayé dans l'app | FAIT |

## Une semaine de Lohn, du Nachweis à la clôture (lot 11, 455be54904d ; affichage seulement, aucun montant ne change, sans clé)
App montée, profil Lohn, 1440 et 390, monde inventé : Lohn-Monat, Lohn (automatisch) et ses dix onglets, Lohnabrechnungen, Stundenlöhne, clôture de novembre (possible) et de décembre (en cours). Aucune erreur de console, aucun refus du serveur, rien ne déborde.

| Défaut | Preuve avant | Correction | Preuve après | État |
|---|---|---|---|---|
| Lohn-Monat : le Brutto dépasse ses colonnes sans raison dite (1.657,50 + 331,50, mais 2.099,50) | app montée | chaque ligne et la Summe nomment « Aufstockung 8 h », « AZK-Geld », « Ausgleich Vormonat » ; Urlaub, UP et Feiertag en jours, comme à « Lohn (automatisch) » | app montée 1440 et 390 | FAIT |
| CSV « Grundlage » : même trou | lecture du code | les colonnes du CSV de « Lohn (automatisch) », seulement si le mois en porte | banc | FAIT |
| Lohn-Einstellungen : la valeur montrée était celle du premier mois ouvert (12.2025), pas celle d'aujourd'hui ; un réglage en vigueur s'y lisait « Standard » | app montée | le mois en cours | app montée : 12.2026 | FAIT |
| Prüfassistent : « Nichts wiederholt sich » alors que le Stundensatz manque chaque mois | app montée | le taux manquant compte dans la mémoire | app montée : 10 personnes, 3 mois sur 3 | FAIT |
| Klärung : « 20 von 24 », les quatre autres introuvables | app montée | « alle zeigen » | app montée : 24 | FAIT |
| Journal AZK : « Soll 173,33 h (Vertrag) » pour une personne sans contrat | app montée | « (Standard-Referenz) », comme le tableau du dessus | banc | FAIT |
| Impression du Lohn-Monat : dix pages, « Abgerechnet » coupé, boutons et liste LO sur le papier | PDF de l'app | A4 en largeur, la table seule, une ligne reste entière | PDF : trois pages de contenu ; une page vide peut encore suivre quand la dernière est pleine | FAIT |
| Mois et jours écrits « 2026-12 », « Bloc 12 », « Inhaber 27.10.2026 », ponctuation française | app montée | dates et phrases allemandes | six rendus comparés à la base : seuls ces textes changent | FAIT |

Pas à moi ou à décider :
- La carte « Zwilling · Lohn » dit « 0, ruhig » pendant que 119 points bloquent la clôture : aucune règle du Zwilling ne lit le Prüfassistent.
- Lohn-Einstellungen, « Ändern » : le mois proposé reste le premier mois ouvert, donc 12.2025 tant qu'aucun mois n'est clos. Un changement partirait un an en arrière si personne ne corrige le mois. Règle de paie, pas touchée.
- Impression de « Lohn (automatisch) » : la table AZK-Entscheid est coupée à droite.
- Pas essayé : ouvrir vraiment les fichiers PDF, Excel et DATEV (A6), et clore un mois.

## Vu ailleurs, pas à moi
- 🎤 décentré dans le rond vert du fil Team (CSS-TELEFON).
- `bautagebuch_liste` 403 à l'ouverture d'un Mitarbeiter, sur le banc (SRV1).
- Schwarzes Brett du bureau : « Datum wählen » déborde à gauche du champ « Gültig bis », boutons sans marge (CSS-BUERO).
- Banc d'essai commun : `notification_gelesen` revient avec des noms de colonnes entre guillemets, une cloche lue y reste « à traiter » ; et le filtre de date des notifications y répond 400. Défauts du banc, pas de l'app.
