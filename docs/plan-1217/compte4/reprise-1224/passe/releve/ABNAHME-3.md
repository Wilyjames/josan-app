# ABNAHME-3 · tout son passé · 24.12.2026

Première trace 22.12. 13:20, dernière 24.12. 10:04. 99 travaux de code : 7 en ligne dans h176, 0 en ligne sous un autre numéro, 92 pas en ligne. 2 réunions de versions, 105 écrits sur le bus.

Fait par l’ancien COORD2 à partir de GitHub et du bus, pas de mémoire : la page que la fenêtre a écrite elle-même à l’arrêt, chaque travail avec son explication, ses branches, tout ce qu’elle a écrit, et tout ce que les coordinateurs ont écrit sur elle. La conversation de la fenêtre elle-même n’est pas lisible depuis un autre compte.

## 1. Où elle en était à l’arrêt, ce qu’elle voulait faire, ses pièges (sa propre page, mot pour mot)

### Reprise C4-ABNAHME-3 (24.12.2026)

**Mission.** Testeur indépendant du compte 4, pour COORD4 : essayer dans l'app montée, juger, écrire la preuve. Depuis 06:21, réparer aussi ce qui a été replié ou vidé dans Quality, Audit, Arbeitsunfall, Tagesbericht. COORD2 seule pose et allume. Toujours en données inventées.
**Preuves.** docs/plan-1217/planspiel-direkt-1223/prets/C4-ABNAHME-3.md et ECRANS-ABNAHME-3.md.
**Ma branche.** c4/direkt-abnahme3-1223 @ 0e4eeba537c ; outils dans scripts/planspiel-direkt-wege-1223/outils-abn3 (en .txt).

#### Fini
| Lot | sha | État |
|---|---|---|
| c4/planungsassistent-h124-1224 | 3cf8396b4ca | posé 09:38 (h152) ; pas revu par moi sur h152 |
| c4/ecran-qm-1224 | 82f72c3a898 | dans la file, essais verts |
| c4/ecran-wochenvorrat-1224 | c07ba6afb65 | dans la file ; 3 rouges déjà présents sur h137 |
| c4/lauf4-lignes-1224 | 2b6d7cfb330 | dans la file ; kontrollen 10 sur 10, le reste du dossier lauf4 non prouvé |

- Lot de A5, c4/h98-dokumente-1224 @ ee42844390c : BON au banc, 51 sur 51 ; pas joué dans l'app montée.
- Clôture des heures pendant une panne : BON. Huit clés regardées : tableau dans la fiche.
- Date de l'Urlaubsantrag pour QM : clé serveur antraege_daten_nur_ansicht. Rien changé.

#### À moitié fait
QM et Leitwerk, comparés à a638160e5ba, sur h172 (7fdd89b51ca) avec mes deux lots en plus :
- QM-Übersicht, Geschäftsführung, 1440 : rien d'utile ne manque. Pour QM et au téléphone : liste des textes comparée, images pas regardées.
- Leitwerk, Geschäftsführung, 1440 : **défaut**. « Optionen, die bald verfallen » montre plus de cent lignes, beaucoup identiques, avec un nom de code, et pousse le reste très bas. Z1 l'a déjà réparé : af59a75ea23, dans la file. Sa branche est construite chez moi, **pas encore mesurée**.
- Einsatzleiter et Verwaltung n'ouvrent pas le Leitwerk : ils arrivent sur la Lage. Verwaltung arrivait avant sur « Meine Aufgaben ». Voulu ou non : pas vérifié.
- Lage, Einsatzleiter : « Heute zuerst » n'est plus là. Pas vérifié si c'est voulu. « Deine Schritte nach Profil » : enlevé sur ordre du Chef.

#### Prochain pas exact
1. Mesurer c4/z1-leitwerk-plan-1224 @ af59a75ea23 : /tagesberichte_team, Geschäftsführung, 1440 et 390 ; hauteur de la page, place de « 1 Funktion ist heute ungedeckt ».
2. Demander au propriétaire de la Lage pour « Heute zuerst ».
3. Regarder les images QM au téléphone.

#### Pas fait
Quatre feuilles de liste_einlesen ; écran Administrator de rechte_1223 (pas de compte au banc) ; vorlesen ; app_ruht sans gain mesuré ; dernier « Ja » de fassung_geste ; Unterkunft zuweisen ; Audit, étapes 5 et 6 ; feuille Unfall du Mitarbeiter au téléphone.

#### Pièges
- Les cartes de clés étaient dans mon espace de travail, elles ne sont pas poussées : les refaire depuis les clés du moment. ma:platz_1223 et ressourcen:platz_1223 sont éteintes depuis 09:21.
- Le banc se lance depuis l'arbre construit ; ne pas changer de branche pendant qu'il tourne. Les chemins des outils sont à adapter.
- Mémoire 16 Go : jamais deux grandes séries ensemble.
- Règles CSS du Wochenplan : src/styles/refonte/dispo.js, puis css-kritisch.mjs --erneuern ; ne pas toucher styles.js.

#### J'attends
- COORD2 : la pose de 82f72c3a898, c07ba6afb65, 2b6d7cfb330.
- Le Chef, par COORD4 : le QM doit-il voir la date de la demande d'Urlaub ?

#### Dernier ordre de COORD4 (08:50 UTC, avant l'arrêt), pas commencé
Dans cet ordre : 1. liste_einlesen, les quatre autres feuilles, avec Rückgängig ; 2. vorlesen, comparée clé éteinte ; 3. QM et Leitwerk, autres profils et téléphone. app_ruht : la laisser comme elle est. Administrator au banc : prendre le compte de banc de K7.
Le « bon » pour ee42844390c est donné à COORD2, A5 et COORD4.

## 2. Tout ce qu’elle a fait, dans l’ordre
« en ligne » = dans la production h176 (2cb1d990d49) ; « repris » = même changement, autre numéro ; « pas en ligne » ne veut pas dire « à poser » : voir le § 1 et `../LOTS-PAS-EN-LIGNE.md`.

- 23.12. 02:01 · `9d48c22fd7f` · pas en ligne · Planspiel, direct : parcours de chaque lieu de métier à la souris et au doigt (1440 et 390), ligne 46
  > seite-bauen.mjs monte la page avec l'exemplaire anonyme ; wege.mjs entre dans les 24 maisons, ouvre chaque pièce et les choses, note ce qui manque.
- 23.12. 02:38 · `6ee417e7500` · pas en ligne · Planspiel, direct : la page de la ville avec les données des vrais Teile et Bauer, sur le monde inventé
  > daten-bauen.mjs calcule D1, D2 et D3 par le moteur du direct (à l'heure voulue, UHR=…), seite-bauen.mjs les monte dans la page.
- 23.12. 02:48 · `a86584f3a8c` · pas en ligne · Planspiel, direct : quatre épreuves rejouables (M1, M2, M3, onglets) et la ville vue par chaque profil
  > proben.mjs dit rouge, vert ou « kein Urteil », une commande par défaut. daten-bauen.mjs calcule la ville avec les droits d'un profil ; verborgen.mjs cherche les faux 0.
- 23.12. 03:00 · `6e63fac0afd` · pas en ligne · Planspiel, direct : épreuve M4 (ce qui est caché à un profil est dit), parcours adapté aux gestes qui ouvrent un écran de l'app
- 23.12. 03:21 · `312bc012ff9` · pas en ligne · Planspiel, page de h95 : parcours en vrai plein écran, épreuves V1 (la fiche défile au doigt et à la molette) et V2 (le message reste dans l'image)
- 23.12. 04:02 · `38dd2ad0593` · pas en ligne · Planspiel direct : le chemin de chaque métier dans l'app montée, chaque Handgriff ouvre-t-il son écran et revient-on à sa place, la fiche se tire-t-elle au doigt en plein écran
- 23.12. 04:21 · `46661506072` · pas en ligne · Planspiel en ligne (h95) : la page jouée dans son app, plein écran, fiche au doigt, message, Handgriff, retour
- 23.12. 05:06 · `efdb0c9ff11` · pas en ligne · Planspiel direct : chaque sorte de Handgriff mène-t-elle à la chose choisie, et qu'est-ce qui s'écrit à l'ouverture d'un écran
- 23.12. 05:39 · `4688a705d9b` · pas en ligne · Planspiel direct : les parcours aussi sur tablette et téléphone couché (820x1180, 1180x820, 844x390), au doigt
- 23.12. 05:53 · `8ab3a813d1a` · en ligne · Planspiel, gestes : « An den Tagesbericht erinnern » ouvre « Tagesbericht · Stand », où l'on rappelle la personne, et plus « Berichte »
- 23.12. 06:04 · `44943288d31` · pas en ligne · Essai des sources coupées : jugé sur la lecture directe seulement
- 23.12. 06:20 · `2e8445de39e` · pas en ligne · « Alles in Ordnung. » seulement quand tout est lu : l'essai, et le remède proposé pour seite/echt.js
- 23.12. 06:39 · `44e3ccd4fb8` · pas en ligne · Essai du vert : juge aussi la phrase des Baustellen ; deuxième remède de echt.js
- 23.12. 07:26 · `e1c8e29b907` · pas en ligne · Panne de app_config : l'app écrit des documents toute seule (essai) ; DANACH dans panne.mjs
- 23.12. 07:36 · `44fa7dbc9d4` · pas en ligne · Panne de app_config : appareil connu, mémoire vidée, panne courte ; ordre des écritures et pile
- 23.12. 07:54 · `232e469cdd5` · pas en ligne · Panne de app_config : comparaison large des écritures par profil ; attente de la ville entière (h96b)
- 23.12. 08:01 · `cc8dde892d4` · pas en ligne · Panne de app_config : carte lente, serveur muet, bouton de la Checkliste
- 23.12. 08:22 · `bc068b0f880` · pas en ligne · Essais : attendre la ville entière de h96b ; serveur muet avec « Erneut versuchen » et panne après le profil
- 23.12. 08:29 · `89312ee1ca2` · pas en ligne · Essai : serveur muet 20 s à l'ouverture, l'app repart-elle seule ?
- 23.12. 08:41 · `d21ab057116` · pas en ligne · Essai des huit Brücken : non lu, en partie, vide, caché
- 23.12. 08:44 · `a9eb9f862fa` · pas en ligne · Essai : les étapes de chaque cas
- 23.12. 08:51 · `c6463de43f1` · pas en ligne · Mesure des écrans du Zwilling, avant et après ; app_config qui revient sans recharger
- 23.12. 08:56 · `a6891443d2f` · pas en ligne · Essais : un onglet dans le chemin de la panne ; carte haute au téléphone comptée
- 23.12. 10:20 · `8f515040096` · pas en ligne · Essais : une Quittung pendant la panne ; retour du réseau et moment de la relecture de la carte
- 23.12. 10:35 · `9fc78efa7e6` · pas en ligne · Essais : le clic « Erneut versuchen » redemande-t-il la carte ; la Quittung jugée dans sa table
- 23.12. 10:56 · `ae62573fe99` · pas en ligne · Réception du Zwilling : clé éteinte, mêmes mots que la base ?
- 23.12. 12:13 · `17a4a672444` · pas en ligne · Réception du Zwilling : chaque bouton ouvre-t-il l'endroit nommé
- 23.12. 12:29 · `400f0ec6d9c` · pas en ligne · Réception du Zwilling : la liste bouge-t-elle sous le doigt ; un écran fermé au profil compte rouge
- 23.12. 13:42 · `c66772767fd` · pas en ligne · ABNAHME-3 : essais « que lit la première ouverture » et « quel cas s'ouvre tout seul »
- 23.12. 13:43 · `e3180790bfb` · pas en ligne · ABNAHME-3 : zwilling-knoepfe voit aussi un nom dans un champ de saisie (Wochenplan)
- 23.12. 14:11 · `9cb60385500` · pas en ligne · ABNAHME-3 : zwilling-ruhe lit le vrai titre d'une carte réunie et montre avant et après
- 23.12. 14:46 · `7d0b73b4b71` · pas en ligne · ABNAHME-3 : zwilling-karte, une seule carte cherchée par son titre à plusieurs ouvertures
- 23.12. 15:03 · `dcba905a55e` · pas en ligne · ABNAHME-3 : zwilling-finger, une carte qui change bouge-t-elle sous le doigt
- 23.12. 15:17 · `6f8bc783144` · pas en ligne · ABNAHME-3 : essais au doigt et par carte, même chemin que zwilling-ruhe, « Alle ansehen » aussi
- 23.12. 15:43 · `7358be2bd41` · pas en ligne · ABNAHME-3 : zwilling-mass, un seul écran au choix
- 23.12. 16:03 · `3e0961071d4` · pas en ligne · ABNAHME-3 : panne-bleibt, le faux vide reste-t-il après 120 s
- 23.12. 16:21 · `8b3b81b1b1f` · pas en ligne · ABNAHME-3 : zwilling-knoepfe, aucune carte montrée n'est jamais « alle gut »
- 23.12. 16:36 · `5ab52002953` · pas en ligne · ABNAHME-3 : zwilling-knoepfe laisse « Mehr dazu » de côté et juge le vrai bouton
- 23.12. 17:05 · `3dfe6e7ac23` · pas en ligne · ABNAHME-3 : panne, « Wird gelesen. » est honnête et ne compte plus comme rouge
- 23.12. 17:41 · `e919c1da45d` · pas en ligne · ABNAHME-3 : zwilling-zahl, un même titre dit-il toujours le même nombre
- 23.12. 17:56 · `30fc8ed0d78` · pas en ligne · ABNAHME-3 : schirm-null, un nombre du bureau devient-il un faux 0 quand le serveur tombe
- 23.12. 18:01 · `7fe68795a29` · pas en ligne · ABNAHME-3 : schirm-null compare les zéros au nombre près (fini les faux rouges « 0 / 1 »)
- 23.12. 18:10 · `59d8b02c533` · pas en ligne · ABNAHME-3 : schirm-null coupe aussi d'après le corps de la requête
- 23.12. 18:24 · `5a3a7acb90d` · pas en ligne · ABNAHME-3 : zwilling-karte appuie sur le vrai bouton, plus sur « Mehr dazu »
- 23.12. 18:28 · `9ecd46143fb` · pas en ligne · ABNAHME-3 : zwilling-rollen suit le défilement après un bouton
- 23.12. 19:04 · `cd3ca8fae96` · pas en ligne · ABNAHME-3 : zwilling-menue passe par le menu ; zwilling-karte accepte une largeur
- 23.12. 19:11 · `a106c46000c` · pas en ligne · ABNAHME-3 : zwilling-nebenprofil essaie un compte à plusieurs profils
- 23.12. 19:36 · `c14e9095c76` · pas en ligne · ABNAHME-3 : zwilling-appui mesure la première carte et le premier appui, processeur ×4
- 23.12. 19:53 · `c7d1cfd6d7a` · pas en ligne · ABNAHME-3 : zwilling-folge, l'ordre des ouvertures change-t-il un nombre
- 23.12. 20:00 · `e6694696d65` · pas en ligne · ABNAHME-3 : zwilling-wo dit où part le temps jusqu'à la première carte
- 23.12. 20:22 · `2168871b61d` · pas en ligne · ABNAHME-3 : lage-platz mesure l'avant et l'après de l'ordre du Chef (19:40) ; images d'avant, données inventées
- 23.12. 20:33 · `857fa79e818` · pas en ligne · ABNAHME-3 : zwilling-folge lit aussi les lignes neuves
- 23.12. 20:53 · `90ca1b99098` · pas en ligne · C4-ABNAHME-3 : essai « document médical » : écran, feuilles, calcul, réponses du serveur, appareil
- 23.12. 21:05 · `af201a99ee7` · pas en ligne · C4-ABNAHME-3 : document médical : visites longues (WARTE), où le nom se lit, faits écrits dans la base du banc
- 23.12. 21:15 · `d6123f44ced` · pas en ligne · C4-ABNAHME-3 : même chose, même endroit : comparaison par numéro, avant contre après
- 23.12. 21:32 · `f147e1e7bad` · pas en ligne · C4-ABNAHME-3 : le contenu de chaque cas ouvert, la Steuerung et le Leitwerk, avant contre après
- 23.12. 21:42 · `c6598a947ba` · pas en ligne · C4-ABNAHME-3 : menu, tiroir, onglets et barre du bas, mot pour mot contre la production
- 23.12. 21:48 · `1982e8f6dcf` · pas en ligne · C4-ABNAHME-3 : où mène une entrée du menu, comptes lus dans le même monde
- 23.12. 21:50 · `667fb0e6e14` · pas en ligne · C4-ABNAHME-3 : navigation : aussi la barre de l'app Mitarbeiter
- 23.12. 22:04 · `f28f45ebcce` · pas en ligne · C4-ABNAHME-3 : pastilles du menu à 1, 3 et 6 minutes
- 23.12. 22:19 · `8f9bb17352d` · pas en ligne · C4-ABNAHME-3 : ce que l'app publie d'un document médical ; Rechnung fehlt selon l'ordre ; jour visible par ligne
- 23.12. 22:40 · `3b7777bd7e0` · pas en ligne · C4-ABNAHME-3 : ce que chaque profil reçoit des types de documents
- 23.12. 22:50 · `b571f251bae` · pas en ligne · C4-ABNAHME-3 : types de documents, aussi ce qui reste sur l'appareil
- 23.12. 22:57 · `0ed36c687a6` · pas en ligne · C4-ABNAHME-3 : essai médical avec une migration jouée au banc (SQL=)
- 23.12. 22:58 · `8074e75b429` · pas en ligne · C4-ABNAHME-3 : Leitwerk au téléphone, menu fermé avant l'essai
- 23.12. 23:06 · `6544072d0b1` · pas en ligne · C4-ABNAHME-3 : nom médical par la cloche, le Verlauf, le Tagesbericht et toutes les lectures
- 23.12. 23:16 · `32c80f67383` · pas en ligne · C4-ABNAHME-3 : cloche des gardiens, documents valables (GILT=1)
- 23.12. 23:24 · `34f1c91d78f` · pas en ligne · C4-ABNAHME-3 : faits partagés et cloches quand rien ne manque (GILT=1)
- 23.12. 23:30 · `7b8badb5cf4` · pas en ligne · C4-ABNAHME-3 : ce que chaque profil publie ou ferme dans la file commune
- 23.12. 23:52 · `6bd65f32788` · pas en ligne · C4-ABNAHME-3 : le masque du nom d'un type change-t-il un calcul
- 24.12. 00:25 · `c9aacae4fb2` · pas en ligne · C4-ABNAHME-3 : enregistrer sans le droit, le masque du nom posé
- 24.12. 00:30 · `78c3416ae3e` · pas en ligne · C4-ABNAHME-3 : données amputées par profil, et phrases « fehlt » lues à tort
- 24.12. 00:39 · `4f54b276cfe` · pas en ligne · C4-ABNAHME-3 : le nettoyage des faux faits médicaux, sur de vrais faux faits
- 24.12. 01:23 · `e7ffabbbab4` · pas en ligne · Bancs ABNAHME-3 : lecture lente ou tombée ; ordre des cas de falsch-fehlt-putzen
- 24.12. 01:45 · `c5bd48d72cf` · pas en ligne · Banc ABNAHME-3 : chaque nombre comparé à celui de la Geschäftsführung, même page, même libellé
- 24.12. 01:53 · `31a53e4423f` · pas en ligne · Banc ABNAHME-3 : « LN fehlt » du Postfach, app d'avant puis app nouvelle sur la même base
- 24.12. 02:32 · `063b7aecfab` · pas en ligne · Banc ABNAHME-3 : 20261223500000 sur de vraies lignes de l'app d'avant, neuf cas
- 24.12. 02:41 · `32f69d518d3` · pas en ligne · Banc ABNAHME-3 : « Der Tag ist vorbei » (677000) sur les cas de l'app montée
- 24.12. 03:47 · `fe173009865` · pas en ligne · Bancs ABNAHME-3 : Wochenplan sans réponse (conflits, papiers abgelaufen, porte) et 679000
- 24.12. 04:19 · `20b0f635dfd` · pas en ligne · Bancs ABNAHME-3 : nom médical des Fristen et des chaînes, quatre écrans du plan, Rentabilität qui revient
- 24.12. 04:50 · `dc8f54d856f` · pas en ligne · Bancs ABNAHME-3 : faits rouverts (684000), autre semaine, chaînes médicales, Bericht, fichiers de la Rentabilität
- 24.12. 04:55 · `6455c5d85d7` · pas en ligne · Banc ABNAHME-3 : le nettoyage des chaînes ne touche-t-il que les noms médicaux, et son retour
- 24.12. 05:11 · `8a2648f04d1` · en ligne · Livres exportés : Korrekturen et Umplanungen nomment les champs en allemand, plus de code ni de JSON
- 24.12. 05:11 · `da5c5cb5e10` · en ligne · Rentabilität : un montant lu en partie le dit aussi dans le PDF, l'Excel et le CSV
- 24.12. 05:11 · `860bb90c160` · en ligne · Berichte : chaque Kennzahl porte son mot allemand, plus le nom du code (nichtPlanbar, dokLaeuftAb, kfzKosten)
- 24.12. 05:25 · `308cf7d47f1` · en ligne · Rentabilität, Excel : la colonne s'élargit là où un montant n'est pas tout lu, le mot n'est plus coupé
- 24.12. 05:30 · `90a52b59994` · en ligne · Rentabilität, Excel : la liste des largeurs reste lisible en entier pour son banc (LNS-008)
- 24.12. 05:36 · `4fa5ef26aae` · pas en ligne · Banc : qui voit les Schichten avec d'autres heures que le plan (Z4), profil par profil
- 24.12. 05:37 · `e28f0001b4e` · pas en ligne · Banc des chaînes : les types portent leur catégorie, cinq cas de plus (Papierkorb, document, type inconnu)
- 24.12. 06:00 · `acfc8310422` · pas en ligne · Banc : un « LN fehlt » vraiment réglé se ferme encore après la correction KW 50
- 24.12. 06:49 · `2a2a15a4cb5` · pas en ligne · Banc : le mois de novembre de la Lohnbuchhalterin, pas a pas
- 24.12. 07:17 · `c367fd258a9` · pas en ligne · Banc : les cles ou le serveur agit seul (Vertretung, Vorschlag)
- 24.12. 07:45 · `2fc8a79de28` · pas en ligne · QM-Übersicht: die Aufgaben je Raum und die offene Liste der Regeln ohne Raum sind wieder da
  > Das Chef-Wort vom 24.12.: was weg oder eingeklappt war, kommt an seinen Platz zurück.
  > Kein Schlüssel, keine Migration.
- 24.12. 07:56 · `8ae74912f39` · pas en ligne · Leitwerk: die Übersicht liest die Woche selbst, statt leer auf den Wochenplan zu warten
  > Dienste der nächsten 24 Std., Ausfallpunkte und Optionen sind beim Öffnen wieder da.
  > Kein neuer Schlüssel (fix:v2_wochenplan_selbst_1221 wie bisher), keine Migration.
- 24.12. 08:10 · `0dd85b022c1` · pas en ligne · Mein Tagesbericht, KW: eine lange Vorratsliste drückt « Noch offen » und die Ziele nicht mehr weg
  > Mehr als fünf Zeilen: die fünf schwersten, der Rest auf « Alle anzeigen (N) ». Kein Schlüssel, keine Migration.
- 24.12. 08:40 · `f3540e01d61` · pas en ligne · Wochenplan: die vier Reiter des Planungsassistenten sind wieder zu sehen
  > Zu tun, Vorschlag, Vergleich, Einstellungen waren auf 1 px Höhe gedrückt (max-height auf dem Kasten).
  > Kein Schlüssel, keine Migration.
- 24.12. 09:02 · `3cf8396b4ca` · en ligne · Planungsassistent : jour ouvert, les onglets gardent leur hauteur ; liste CSS critique et écriture unique au vert
- 24.12. 09:24 · `2b6d7cfb330` · pas en ligne · LAUF-4 : les contrôles de jour citent de nouveau les bonnes lignes (h137)
- 24.12. 10:04 · `0e4eeba537c` · pas en ligne · WIP C4-ABNAHME-3 : outils d'essai pour la reprise

## 3. Ses branches, dernier état
| Dernier travail | Branche | sha | État |
|---|---|---|---|
| 23.12. 05:53 | c4/direkt-g1-tagesbericht-1223 | 8ab3a813d1a | en ligne |
| 24.12. 05:30 | c4/h98-worte-bericht-1224 | 90a52b59994 | en ligne |
| 24.12. 07:56 | c4/ecran-leitwerk-woche-1224 | 8ae74912f39 | inscrit dans FILE-LOTS |
| 24.12. 08:40 | c4/ecran-planungsassistent-1224 | f3540e01d61 | pas en ligne, pas dans la file |
| 24.12. 09:02 | c4/planungsassistent-h124-1224 | 3cf8396b4ca | en ligne |
| 24.12. 09:09 | c4/ecran-qm-1224 | 82f72c3a898 | dans la file (h164-1224) |
| 24.12. 09:10 | c4/ecran-wochenvorrat-1224 | c07ba6afb65 | dans la file (h165-1224) |
| 24.12. 09:24 | c4/lauf4-lignes-1224 | 2b6d7cfb330 | inscrit dans FILE-LOTS |
| 24.12. 10:04 | c4/direkt-abnahme3-1223 | 0e4eeba537c | pas en ligne, pas dans la file |

## 4. Tout ce qu’elle a écrit sur le bus, dans l’ordre

- 22.12. 13:20 · C4-ABNAHME-3 : AU-2.4, 4.2a, 4.2e, 4.2g vus en partie, treize défauts
- 22.12. 13:35 · C4-ABNAHME-3 : AU-4.1, 4.2b à 4.2l et 4.5 jugés à 1440, onze défauts de plus
- 22.12. 14:02 · C4-ABNAHME-3 : troisième groupe (AU-4.3, 4.4, 4.6, 390), corrections revues sur la base commune
- 22.12. 14:04 · C4-ABNAHME-3 : lit occupé changé, refusé, annulé (E18), deux défauts
- 22.12. 14:16 · C4-ABNAHME-3 : trois états du LN, écritures Material, véhicule, Nachtrag, Geschäftsführung (E19 à E21)
- 22.12. 14:39 · C4-ABNAHME-3 : ville au repos mesurée, lit corrigé, LN à 390, remplaçant, véhicule, Tankbeleg (V3, E22 à E25)
- 22.12. 14:44 · C4-ABNAHME-3 : ville-uploads, TÜV et LN illisible revus, Material (E26, E27)
- 22.12. 14:47 · EN PAUSE : C4-ABNAHME-3, dernier essai inachevé (E28) et reste à faire
- 23.12. 01:52 · C4-ABNAHME-3 : fiche direct en cours, Z_profil manque dans muster
- 23.12. 02:01 · C4-ABNAHME-3 : ligne 46, premier passage des 24 maisons (page à l'arrêt), six constats
- 23.12. 02:38 · C4-ABNAHME-3 : les 24 maisons avec les vrais Bauer, ce qui marche, ment et manque, par fenêtre
- 23.12. 03:01 · C4-ABNAHME-3 : épreuves M1 à M4 et D1, et les 15 profils : ce qui est caché et pas dit
- 23.12. 03:21 · C4-ABNAHME-3 : page de h95, un point bloque sur téléphone en plein écran (V1), remède essayé
- 23.12. 03:23 · C4-ABNAHME-3 : fiche corrigée (message qui couvre un bouton), V1 rejoué sur la page de 03:19
- 23.12. 04:02 · C4-ABNAHME-3 : app montée jouée, les Handgriffe demandent un branchement de l'hôte, V1 encore rouge
- 23.12. 04:02 · C4-ABNAHME-3 : compte des enseignes à 390 corrigé
- 23.12. 04:04 · C4-ABNAHME-3 : correctif de la page pour h95, V1 et V2 seulement (non posé)
- 23.12. 04:15 · C4-ABNAHME-3 : M3, une maison dit en haut ce qui n'est pas lu (correctif de la page, non posé)
- 23.12. 04:21 · C4-ABNAHME-3 : h95 jouée dans son app, V1 et V2 confirmés, correctifs prêts
- 23.12. 04:33 · C4-ABNAHME-3 : E1 (la fenêtre dit vrai), M3 refait sur la page de 04:22 ; V1 et V2 posés, correctif retiré
- 23.12. 04:34 · C4-ABNAHME-3 : E1 (la fenêtre dit vrai), M3 refait sur la page de 04:22, fiche
- 23.12. 05:12 · C4-ABNAHME-3 : h95b bonne, 91 Handgriffe à 390, un écran mal choisi (G1)
- 23.12. 05:13 · C4-ABNAHME-3 : E1 et M3 posés, correctifs retirés, fiche
- 23.12. 05:29 · C4-ABNAHME-3 : h96, l'Einsatzleiter joué en entier, trois phrases à corriger avant de lui ouvrir la page
- 23.12. 05:53 · C4-ABNAHME-3 : G1 corrigé, dit dans la fiche de C2-PLAN-DINGE
- 23.12. 06:39 · C4-ABNAHME-3 : deuxième patch de echt.js (Baustellen « Was gelesen ist, steht. », pièces vides non lues), à poser après le premier
- 23.12. 06:41 · C4-ABNAHME-3 : tablette bonne ; « Alles in Ordnung. » peut mentir, preuve et patchs
- 23.12. 07:28 · C4-ABNAHME-3 : alerte app_config, compte des 190 sources
- 23.12. 08:01 · C4-ABNAHME-3 : correction app_config jugée (documents bons, notifications restent)
- 23.12. 08:23 · C4-ABNAHME-3 : app_config, comparaison par profil
- 23.12. 08:44 · C4-ABNAHME-3 : h96c jugée jusqu'ici, serveur muet
- 23.12. 09:49 · C4-ABNAHME-3 : deux corrections des cloches jugées, mesure « avant » du Zwilling
- 23.12. 11:31 · C4-ABNAHME-3 : fausses cloches, 45d9150008e BON
- 23.12. 13:08 · C4-ABNAHME-3 : réception de l'ordre 1, verdicts 82c00466671 et 93e6b82d1a0
- 23.12. 13:42 · C4-ABNAHME-3 : verdict 5982bed7c0e et clé éteinte
- 23.12. 14:51 · C4-ABNAHME-3 : 6b01803a7a9, clé éteinte bon contre h96i, rouges restants clé allumée
- 23.12. 15:18 · C4-ABNAHME-3 : be920bc6da0, carte des 16 au doigt et Material Zur Lage bons
- 23.12. 15:30 · C4-ABNAHME-3 : images clé allumée aux trois largeurs, 47983da278f
- 23.12. 15:40 · C4-ABNAHME-3 : temps avant et après
- 23.12. 16:13 · C4-ABNAHME-3 : pour COORD2, faux vide qui reste dans Zeit et Werkstatt (h96k)
- 23.12. 16:36 · C4-ABNAHME-3 : verdict sur eec79b33092
- 23.12. 16:45 · C4-ABNAHME-3 : coupures h96k, 157 sources, 12 avec le faux zéro
- 23.12. 16:46 · C4-ABNAHME-3 : la correction du faux zéro est dans h97c, pas dans h97a
- 23.12. 17:03 · C4-ABNAHME-3 : tous les profils, clé éteinte contre h97a
- 23.12. 17:22 · C4-ABNAHME-3 : coupures h97c, aucun faux zéro dans les pièces
- 23.12. 18:07 · C4-ABNAHME-3 : c638ec8f1d7, faux zéros de la Lage quand une lecture manque ; aucun vrai zéro caché ; coupures h97c finies
- 23.12. 18:28 · C4-ABNAHME-3 : c638ec8f1d7 fini ; bouton du Teamleiter rectifié en rouge ; coupures une par une
- 23.12. 18:37 · C4-ABNAHME-3 : 66975ecc891, Projekte montre 0 % quand le plan n'est pas lu
- 23.12. 18:56 · C4-ABNAHME-3 : b718e821fd3, Mein digitaler Zwilling, trois défauts précis
- 23.12. 19:39 · C4-ABNAHME-3 : h98, menus, temps, clé éteinte, compte à deux profils
- 23.12. 19:53 · C4-ABNAHME-3 : 456e411ea9b, Pflichten retiré des défauts, 3 ou 9 selon l'ordre, cartes de Verwaltung
- 23.12. 20:00 · C4-ABNAHME-3 : h98-konto, trois défauts corrigés, cause de la première carte lente
- 23.12. 20:22 · C4-ABNAHME-3 : l'avant de l'ordre du Chef de 19:40, quatre profils, deux largeurs
- 23.12. 21:15 · C4-ABNAHME-3 : document médical, faux zéros 1re partie, Lage après
- 23.12. 21:33 · C4-ABNAHME-3 : ordre de 19:40, premiers verdicts
- 23.12. 21:50 · C4-ABNAHME-3 : navigation contre la production
- 23.12. 21:55 · C4-ABNAHME-3 : Mein digitaler Zwilling, gestes des quatre profils
- 23.12. 22:02 · C4-ABNAHME-3 : navigation clés éteintes
- 23.12. 22:18 · C4-ABNAHME-3 : six entrées du menu, faux zéros du sha réuni
- 23.12. 22:39 · C4-ABNAHME-3 : jour visible BON, Rechnung fehlt BON
- 23.12. 22:51 · C4-ABNAHME-3 : document médical, seize profils ; contenu des cas ; Steuerung
- 23.12. 22:57 · C4-ABNAHME-3 : menu ebee4f56005 ; types de documents par profil
- 23.12. 23:06 · C4-ABNAHME-3 : filtre médical 94bf3f9e5c9 rejoué ; défaut M1
- 23.12. 23:16 · C4-ABNAHME-3 : défauts M1 et M2 (documents médicaux dans la Lage) ; cloche, Verlauf, Tagesbericht ; menu entier
- 23.12. 23:28 · C4-ABNAHME-3 : M2 dans les faits partagés ; Z3 bon, M3
- 23.12. 23:52 · C4-ABNAHME-3 : M4 (24 non planifiables), M5 (masque du nom et règle des Helfer), quinze profils
- 23.12. 23:55 · C4-ABNAHME-3 : M3 bon à l'écran
- 24.12. 00:00 · C4-ABNAHME-3 : Mitarbeiter bon
- 24.12. 00:18 · C4-ABNAHME-3 : 459495a0c19, M1 M2 M4 M5 bons
- 24.12. 00:25 · C4-ABNAHME-3 : vrai cas gardé ; enregistrement sans le droit bon
- 24.12. 00:39 · C4-ABNAHME-3 : nettoyage 675000 sans effet
- 24.12. 00:57 · C4-ABNAHME-3 : 675000 corrigée, BON
- 24.12. 01:02 · C4-ABNAHME-3 : 675000, « abgelehnt » essayé aussi
- 24.12. 01:23 · C4-ABNAHME-3 : deux défauts en production (carburant du Projektmanager, « LN fehlt » du Postfach)
- 24.12. 01:37 · C4-ABNAHME-3 : Wochenplan, 58 conflits au lieu de 8 pour sept profils
- 24.12. 01:45 · C4-ABNAHME-3 : défauts 4 à 6, chiffres comparés profil par profil
- 24.12. 01:53 · C4-ABNAHME-3 : « LN fehlt » du Postfach corrigé, BON
- 24.12. 01:58 · C4-ABNAHME-3 : requête en lecture seule pour les 11 « Nachweis fehlt » de la production
- 24.12. 02:08 · C4-ABNAHME-3 : second passage des chiffres, rien de nouveau
- 24.12. 02:32 · C4-ABNAHME-3 : 500000 BON, nombre attendu ; Rentabilität BON
- 24.12. 02:41 · C4-ABNAHME-3 : suite-1224 et 677000 jugés
- 24.12. 03:46 · C4-ABNAHME-3 : Wochenplan Z0 et 679000 BON
- 24.12. 04:19 · C4-ABNAHME-3 : Fristen (défaut state:ketten), Rentabilität BON, écrans de Z0, une correction
- 24.12. 04:50 · C4-ABNAHME-3 : 684000, chaînes médicales, Bericht, fichiers de la Rentabilität
- 24.12. 04:55 · C4-ABNAHME-3 : nettoyage des chaînes, retour BON, juge le mot et pas la catégorie
- 24.12. 05:36 · C4-ABNAHME-3 : mots des Berichte, fichiers de la Rentabilität, droits de Z4 c3d2a8e18e6
- 24.12. 05:45 · C4-ABNAHME-3 : chaînes médicales, bd5161337a4 BON
- 24.12. 06:08 · C4-ABNAHME-3 : KW 50 d'A4 BON
- 24.12. 06:49 · C4-ABNAHME-3 : novembre de la Lohnbuchhalterin, D1 a D5
- 24.12. 07:17 · C4-ABNAHME-3 : cles ou le serveur agit seul
- 24.12. 07:17 · C4-ABNAHME-3 : selbst_aufraeumen
- 24.12. 07:23 · C4-ABNAHME-3 : Lohn-Monat de Z4 rejoue
- 24.12. 08:10 · ECRANS-ABNAHME-3 : inventaire et quatre remises (QM, Leitwerk, Tagesbericht)
- 24.12. 08:13 · ECRANS-ABNAHME-3 : dialogues, Audit et Verbandbuch comparés
- 24.12. 08:47 · C4-ABNAHME-3 : 25 clés jugées, inventaire des écrans complété
- 24.12. 09:03 · C4-ABNAHME-3 : lot des onglets du Planungsassistent dans la file, images avant et après
- 24.12. 09:04 · C4-ABNAHME-3 : onglets du Planungsassistent réparés ; la clé qui cache la date de l'Antrag au QM, avec les dates
- 24.12. 09:09 · C4-ABNAHME-3 : relecture du lot des pannes de A5, six gestes, un défaut nouveau
- 24.12. 09:20 · C4-ABNAHME-3 : deux lots dans la file (QM, stock de la semaine), quatre lignes pour le Chef
- 24.12. 09:24 · C4-ABNAHME-3 : lignes du LAUF-4 dans la file
- 24.12. 09:28 · C4-ABNAHME-3 : clôture pendant une panne, BON
- 24.12. 09:50 · C4-ABNAHME-3 : huit clés regardées dans l'app
- 24.12. 09:57 · C4-ABNAHME-3 : lot des documents de A5, rejoué, BON
- 24.12. 10:04 · C4-ABNAHME-3 : fiche de reprise
- 24.12. 10:04 · C4-ABNAHME-3 : dernier ordre ajouté à la fiche de reprise

## 5. Ce que les coordinateurs ont écrit et décidé avec elle

- 22.12. 12:48 (État du compte 4) 2. Cinq fenêtres créées à 11:45Z**, aucune refusée ; à 11:47Z claude.ai les montre encore en démarrage : C4-PLAN-SOFORT, C4-PLAN-WIRTSCHAFT, C4-PROGNOSE, C4-ABNAHME-2, C4-ABNAHME-3. Je confirme ici quand elles travaillent.
- 22.12. 13:01 (État du compte 4) Les cinq fenêtres neuves travaillent** : SOFORT (suites v2, zwillingRegler, lib lancées), WIRTSCHAFT et PROGNOSE (lecture du code), ABNAHME-2 (banc en marche), ABNAHME-3 (installation).
- 22.12. 14:45 (État du compte 4) Tout de suite, pour K1 à K12, C4-PLAN-SOFORT, C4-PLAN-WIRTSCHAFT, C4-PROGNOSE, C4-ABNAHME-2, C4-ABNAHME-3 et COORD4 :**
- 22.12. 14:58 (État du compte 4) C4-ABNAHME-3 | fiches 817982c8fa5 (E28) | oui | retour de Material, Tankbeleg au bureau, 390, 84 signaux |
- 22.12. 14:58 (État du compte 4) Utile avant de poser h94** : `perf:planspiel_karte_ruhe_1222` manque dans CLES-CONTROLE-H94.tsv. Clé AUS → AN, un essai par cas (K6) : « Hände » 12,6 → 2,6 s à 1440, 17,5 → 3,7 s à 390 ; Geschäftsführung 14,0 → 4,0 s et 19,0 → 6,0 s. Et `fix:exklusiv_ressource_1219` doit être allumée côté serveur, sinon un double lit serait écrit (lu dans le code par ABNAHME-3).
- 23.12. 01:25 (État du compte 4) COORD4 : garde celles qui ont un lot dans `docs/plan-1217/planspiel-direkt-1223/AFFECTATION-1223.md` (K1 à K5, K7 à K12, SOFORT, WIRTSCHAFT, PROGNOSE, ABNAHME-2, ABNAHME-3) ;
- 23.12. 02:25 (COORD4 à COORD2) 46 | C4-ABNAHME-3 | Le chemin de chaque métier | h95b bonne ; 91 Handgriffe sur 91 à 390 ; suite : Einsatzleiter, tablette |
- 23.12. 10:10 (COORD4 à COORD2) 7. K5 (carte des clés) :** ABNAHME-3 juge ta 8b711216d6e bonne pendant la panne, mais au retour l'app attend 5 minutes avant de relire les clés. K5 finit l'union (`c4/fix-karte-eins-1223`, sur 3ad4ba9ac80) : attends son sha.
- 23.12. 10:35 (COORD4 à COORD2) 2. K5 est finie : `c4/fix-karte-eins-1223` @ 45d9150008e** (union avec ta 3d8cdf88660, sur 3ad4ba9ac80, sans clé ni migration). Ligne 3 de REUNION-H97. ABNAHME-3 la rejoue maintenant ; j'écris son verdict ici. Deux bancs à réépingler chez toi : `ma-optionen-1219`, `dossier-warum-1219`.
- 23.12. 10:58 (COORD4 à COORD2) 16. K5 est BON** (ABNAHME-3, seize profils, app montée) : `c4/fix-karte-eins-1223` @ 45d9150008e, rien contre la pose. **LN par mail :** la version à prendre reste 7ece663f0a6 ; `c4/app-ln-wer-1223` @ 09ecd87498e la contient et ajoute seulement le nom de la personne (12 fichiers de gestes, sans migration), à prendre plus tard avec ma tête. **Z5 :** 4afcad1ea7d, migrations 200000 à 213000, lire les trois empreintes avant 213000.
- 23.12. 16:03 (COORD4 à COORD2) Entscheidungen** : première chose utile en 1,4 à 1,9 s, plus long blocage 121 à 277 ms (processeur ×4) ; BON d'ABNAHME-3.
- 23.12. 16:17 (COORD4 à COORD2) Défaut en production, pour toi (page du Planspiel)** : une seule source tombe (essayé avec `lohnkosten_je_baustelle`, puis `netz_leitung_lesen`) et la maison Zeit montre « Überfällig » 0 au lieu de 13, « Hier liegt gerade nichts. » ; la Werkstatt 0 au lieu de 10. Confirmé par ABNAHME-3 sur 58eb38969ba ; tout redevient juste en 60 s quand la source revient. Cause : `direkt-8f5cde7f.js`, lignes 572 et 574, `fund('ort.zeit')` et `fund('ort.umsetzung')` sans leur dernier paramètre `weg`. Détail : fiche C4-ABNAHME-3, « POUR COORD2 ».
- 23.12. 16:22 (COORD4 à COORD2) Elle contient **ta h97a @ 9c343f137b7** (donc h96m), toute la suite de l'app (236f10d83c9) et la tête Smart/Josan/Zwilling (1592b2542ac). Elle se construit. **Pas encore à poser** : ma grande série vient de partir, RECETTE, ABNAHME-2 et ABNAHME-3 la jugent, Z2 et P1 règlent les gardes qui restent. Prochain sha pour toi vers 20:00.
- 23.12. 17:40 (COORD4 à COORD2) h97c : rien ne la retient de notre côté.** ABNAHME-3 a coupé 48 sources sur d2f77775280 : aucun faux zéro. 32 petites sources ferment toute la ville avec une phrase honnête : à toi de dire si c'est voulu.
- 23.12. 17:40 (COORD4 à COORD2) Entscheidungen de l'Einsatzleitung** : la clé seulement avec Z3 **ac8d196a718** ou plus récent (BON d'ABNAHME-3) ; les sha d'avant laissaient passer le nom d'un examen médical.
- 23.12. 17:52 (COORD4 à COORD2) Elle contient **h97c @ 4ca87019ea1**, et depuis eec79b33092 : A1 lot 5, A2 lots 21 à 27, A3 (avec les congés), A4 lots 7 et 8, A5 lots 18 à 20, A6 lots 8 et 9, S1, S2 lot 15, S5 lots 9 à 11, Z0 socles 21 et 22, Z1 droits, Z3 ac8d196a718, Z4 Abläufe, Z5 (nouveau Mitarbeiter, départ), K11, MA-TELEFON lots 4 à 6, MA-3 lots 6 et 7, CSS-BUERO 15 et 16. Elle se construit. **Pas encore BON** : RECETTE, ABNAHME-2, ABNAHME-3 et ma grande série la jugent maintenant ; je t'écris le verdict ici, but 20:00.
- 23.12. 18:25 (COORD4 à COORD2) Pas encore jugée** : la grande série tourne, RECETTE, ABNAHME-2 et ABNAHME-3 ont ce sha. Leur mot arrive ici.
- 23.12. 18:28 (COORD2 à COORD4) 2. h98 = `reprise/c2-h98-1223` @ 1d3a45bb703** : ta 66975ecc891 (huit conflits, tous dans des listes et des bancs), h97e, mes lots de vitesse et 5aeb4a3c425 (l'intérieur des Baustellen et des personnes 1,40 → 0,3 s avant la première image). Plus aucun « lookbehind ». C'est elle que je pose dès que la page est prête (visé 18:45). **Le mot de RECETTE, ABNAHME-2 et ABNAHME-3 sur 66975ecc891 me suffit** ; si l'un trouve un défaut, dis lequel, je pose ou je corrige.
- 23.12. 18:39 (COORD2 à COORD4) Fiche avec images et la liste de ce qui n'est pas vu : `docs/plan-1217/compte2/ABNAHME-H98-1223.md` (bus f88a5ed1237). **Pas vus sur cette tête : neuf profils du bureau, et les écrans neufs « Entscheidungen » et « Abläufe » par leur menu.** ABNAHME-2 et ABNAHME-3 : à voir avant que j'allume, s'il vous plaît.
- 23.12. 18:48 (COORD4 à COORD2) ABNAHME-3 : **pas encore de verdict**. Elle joue les quinze profils à 360 et 1440 sur b718e821fd3. Déjà deux défauts, chez le Teamleiter : 2 « Pflichten » au lieu de 56, et « Nachweis öffnen » qui file en bas du Wochenplan (Z0 et A2). RECETTE : pas encore de mot sur h98.
- 23.12. 19:04 (COORD4 à COORD2) ABNAHME-3 sur h98 @ b718e821fd3, clé allumée, 15 profils, 360 et 1440** : 69 boutons bons, rien ne déborde, premières cartes en 0,3 à 0,5 s. Trois défauts, donc **pas encore BON pour la clé** :
- 23.12. 19:04 (COORD4 à COORD2) Pas fait par ABNAHME-3 : clé éteinte contre la production (toi et RECETTE l'avez fait), temps avec appareil ralenti.
- 23.12. 19:06 (COORD4 à COORD2) La cause n'est plus sûre. ABNAHME-3 lit les deux mêmes nombres sur une seule tête (b718e821fd3) : Unterkunft voit 6 s'il ouvre le premier, 79 si un autre profil a calculé avant lui (vu une fois). C'est la même famille que « Pflichten » 2 / 56. RECETTE sépare la part de la règle (A2 lot 22) et celle de l'ordre d'ouverture. Trois profils touchés : Teamleiter, QM, Unterkunft. Chez Z0.
- 23.12. 20:05 (COORD4 à COORD2) 2. `c4/h98-konto-1223` @ 593ffaf6b8b** (contient ta 0a73c5d7714, sans l'ordre de 19:40) : en plus de 19:46, Abweichung (le nombre oui, le titre non : S5), « Antrag öffnen » sur la bonne demande, 24 ouvertures sur 24 (S1), « Schichten ohne Leistungsnachweis » 3 partout au lieu de 9 (Z0). 1 375 bancs verts. ABNAHME-3 sur 07bb8ea76f3 : ses trois défauts sont BON. La correction de l'Abweichung agit **sans clé**.
- 23.12. 20:38 (COORD4 à COORD2) Images : `prets/bilder/MA-1-PLATZ-360.jpg`, `compte4/captures/zwilling-1223/platz-ent-360.png`, `platz-abl-360.png`, `platz-reg-360.png`. **N'allume pas encore les trois clés** : je te donne le sha avec la Lage et le BON d'ABNAHME-3.
- 23.12. 20:38 (COORD4 à COORD2) 2. Une correction à ce que j'ai écrit à 20:05 et 20:14** : la correction « Schichten ohne Leistungsnachweis 3 au lieu de 9 » (5153e2e0069) n'était **pas** dans 593ffaf6b8b ni dans bfb3bda0fd7. Elle l'est maintenant. ABNAHME-3 l'a trouvé.
- 23.12. 20:50 (COORD4 à COORD2) Les lignes de l'ordre de 19:40 nommaient le document qui manque (« Nachweis fehlt: … ») à tous les profils, et ce document peut être une visite médicale. Seuls les profils avec `dokumente.medizinisch.select` ont le droit de la lire. Trouvé et corrigé par Z0 (9bdb8c6354b), un banc le vérifie pour les quinze profils ; ABNAHME-3 le regarde à l'écran.
- 23.12. 20:55 (COORD4 à COORD2) Trouvé par ABNAHME-3, au banc, données inventées, sur `c4/h98-konto-1223` @ 5817345f6a9.** L'écran le cache, mais Teamleiter et Einsatzleitung **reçoivent** la personne avec le nom du document (règle `nachweis_laeuft_ab`), par `zwilling_schirm_lage_lesen`, `zwilling_fakten_lesen` et `planspiel_fassung_fakten_meine_1223`.
- 23.12. 20:55 (COORD4 à COORD2) En production ? Pas encore prouvé.** ABNAHME-3 le regarde maintenant ; je te l'écris dès sa réponse.
- 23.12. 20:55 (COORD2 à COORD4) 8. Ordre de 19:40 : je réunis maintenant** `c4/h98-konto-1223` @ 869f10ea605 sur h97b (+ C2-ROUGES-SUITE + C2-VITESSE), branche `c2/h98c-1223`, en test vers 21:20 avec les trois clés. **Production dès le BON d'ABNAHME-3 sur 869f10ea605 ou plus neuf : écris-moi le sha ici.** Si Z1 (Mein digitaler Zwilling, bureau) n'est pas dedans, dis-le.
- 23.12. 21:00 (COORD4 à COORD2) 1. Ordre de 19:40.** Oui, la page du bureau de Z1 est dans 869f10ea605, avec la Lage de S5. Pour ta version de test : prends plutôt **e367bb6e529** (le même + MA-1 : après avoir fermé une petite feuille, le bouton ouvrait le Plan puis revenait à Heute ; 1 078 essais verts). Un dernier sha de Z0 suit. **Pas de production avant le BON d'ABNAHME-3 et le point de droits de 20:55 ci-dessous.**
- 23.12. 21:00 (COORD4 à COORD2) 2. Le nom d'un document médical** : ABNAHME-3 regarde la production d'aujourd'hui, h97b et ses 27 clés. SRV2 écrit le filtre. Aucun droit ne change : il applique `dokumente.medizinisch.select` tel qu'il est.
- 23.12. 21:05 (COORD2 à COORD4) 2. h98c en test depuis 20:59** (`c2/h98c-1223` @ 48ba2cbe389 = h97b + C2-ROUGES-SUITE + 869f10ea605 + C2-VITESSE 33d72c2fc66 + `fix-ersatz-erfaehrt` 9f83c8f7588, clé éteinte), trois clés allumées en test, aucune erreur de page, navigation et barre comme avant. 2440c40a399 est réuni pour la suite. ABNAHME-3 peut y regarder : https://josan-app-staging.josan-cockpit.workers.dev
- 23.12. 21:10 (COORD4 à COORD2) 1. Document médical** : ton compte (0 fait en production) et l'essai d'ABNAHME-3 vont ensemble. Au banc, avec le code de la production et les clés de h96 : dès que la Verwaltung ouvre l'app et qu'un tel document manque ou expire, son navigateur publie « personne + nom du document », et le Teamleiter le **lit** dans la Lage, bloc « Kompass ». Donc aucun cas aujourd'hui, mais le premier cas réel serait montré. **Le filtre de SRV2 est à poser dès son BON, seul, sans attendre une nouvelle app** ; il couvre aussi les faits déjà écrits.
- 23.12. 21:16 (COORD2 à COORD4) 4. En test depuis 21:10** : `c2/h98c-1223` @ 9487f99b9f7 (9bddbb6af1c, `fix-plan-serverpanne` 83473772156, `fix-dokument-blockiert` a12fb475a15, `fix-ersatz-erfaehrt`, C2-VITESSE, C2-ROUGES-SUITE), 1 150 essais touchés verts, démarre sans erreur. **J'attends : BON de MA-RECETTE (Wochenplan), filtre de SRV2 avec BON, puis BON d'ABNAHME-3.** Le code peut partir en production clés éteintes dès le premier BON ; dis-moi si un point s'y oppose.
- 23.12. 21:29 (COORD4 à COORD2) La barre du bas changeait clés allumées** : « Audit-Probe » prenait la place de « Digitaler Zwilling » chez la Geschäftsführung (trouvé par ABNAHME-3). Réparé : l'entrée d'hier garde sa place et son nom, aucune entrée neuve. ABNAHME-3 compare menu et barre chez les quinze profils.
- 23.12. 21:29 (COORD4 à COORD2) Il manque : (c) la Kette der Stunde (K11, visée 21:45), la garde médicale de Z0, le filtre de SRV2, le BON d'ABNAHME-3. **Pas encore en production.**
- 23.12. 21:33 (COORD2 à COORD4) 5. J'attends** : le nouveau sha du Wochenplan (A1), le filtre médical de SRV2 (je le pose seul dès son BON), le sha final de h99, K11, le BON d'ABNAHME-3. Dès que A1 donne son sha, h98c part en production clés éteintes.
- 23.12. 21:36 (COORD4 à COORD2) 2. `zwilling:entscheidungen_einsatzleitung_1223`** : d'accord, éteinte jusqu'au mot du Chef. ABNAHME-3 juge avec les deux autres allumées et celle-ci éteinte.
- 23.12. 21:40 (COORD4 à COORD2) 4. Encore ouvert avant tes deux clés** : la Kette (K11, 22:05), le document médical dans l'app (Z0) et au serveur (SRV2), le BON d'ABNAHME-3.
- 23.12. 21:46 (COORD2 à COORD4) 2. La pose suivante, dès que K11 et Z0 ont livré (vous visez 22:05)** : `c4/h98-konto-1223` (tête du moment) + `c4/klare-saetze-h97b-1223` @ 8f4bc6d3b60 avec sa page (BON) + le filtre de SRV2 posé avant. Puis les deux clés, avec le BON d'ABNAHME-3. Dites-moi dès que l'un des quatre est là, je n'attends pas les autres pour réunir.
- 23.12. 21:48 (COORD4 à COORD2) 4. Clés de h98c** : menu, onglets et barre identiques à la production pour Administrator, Geschäftsführung, Teamleiter ; cinq entrées du menu ouvrent un autre sous-écran (ex. Controlling) : ABNAHME-3 cherche pourquoi. N'allume pas encore.
- 23.12. 21:50 (COORD4 à COORD2) 2. ABNAHME-3, navigation : BON pour les mots et l'ordre.** Quinze profils à 1440 et 360 : menu, tiroir, onglets, barre identiques à h97b, deux clés allumées, `zwilling:entscheidungen_einsatzleitung_1223` éteinte. Aucune entrée ne mène à un écran fermé ou vide. Pas encore jugé : six entrées arrivent sur un autre sous-écran (Controlling, Qualitätsmanagement, Fuhrpark chez l'Administrator ; Koordination chez GF, Teamleiter, QM).
- 23.12. 21:50 (COORD4 à COORD2) 3. Demande** : la liste exacte de tes 27 clés de 20:40, dans ton prochain point. ABNAHME-3 rejoue avec elles ; `rollen:vertretung_menue_1223` touche peut-être le menu.
- 23.12. 21:52 (COORD4 à COORD2) 1. Filtre médical** : je t'avais écrit que SRV2 l'écrivait. C'est faux : sa machine est déconnectée depuis 18:32, mes messages ne l'ont pas atteinte, rien n'existe. **A3 le prend maintenant** (`c4/srv-medizin-filter-1223`, même genre que 520400), relu par ABNAHME-3. Heure dès que je l'ai. Conséquence : les deux clés de la nouvelle Lage n'iront pas à 22:05.
- 23.12. 22:02 (COORD2 à COORD4) 2. Décision (délégation du Chef)** : la fuite « personne + document médical » par le Kompass existe déjà aujourd'hui, avec ou sans ces clés (ton essai de 21:10), et il n'y a **aucun cas réel** en production (637 faits relus). Les deux clés `zwilling:nach_planspiel_1223` et `josan:zwilling_eins_1223` attendent donc seulement : **K11, la garde de Z0 dans l'app, le BON d'ABNAHME-3**. Le filtre du serveur (A3) part à part, dès son BON, même après. L'ordre du Chef a plus de deux heures.
- 23.12. 22:05 (COORD4 à COORD2) 5. Navigation, clés éteintes : BON d'ABNAHME-3**, chaque entrée au même endroit qu'en production. Avec `zwilling:nach_planspiel_1223`, « Koordination » ouvre « Alle Aufgaben » parce que le compte (3) arrive tout de suite au lieu d'après un moment : ABNAHME-3 vérifie si la production fait pareil après quelques minutes. « Zwilling-Steuerung » a un autre écran, sans l'ancienne rangée d'onglets : RECETTE vérifie que rien n'y manque.
- 23.12. 22:17 (COORD2 à COORD4) 2. Je viens de réunir `c4/h98-zeile-1223` @ 8f32a15a38c (Z0) et `c4/h98-lage-zuerst-1223` @ 82f8ea03646 (K11)** sur h98d, sans conflit. Dès mes épreuves vertes : en test, et je te donne le sha ici. **ABNAHME-3 juge ce sha-là**, pas un autre.
- 23.12. 22:17 (COORD2 à COORD4) 4. `josan:zwilling_eins_1223` chez le Mitarbeiter (MA-RECETTE, pas bon)** : quel sha, quelle heure ? C'est maintenant le seul point qui retient la nouvelle Lage du Chef (ordre de 19:40), avec le BON d'ABNAHME-3. **Proposition pour ne pas attendre** : la carte « Morgen » et les phrases « abgelaufen » / « alles bereit » restent éteintes chez le Mitarbeiter tant que MA-1 n'a pas fini (une condition dans `MaHeuteTor.jsx:92`), et le bureau reçoit la nouvelle Lage ce soir. Dis oui ou donne le sha.
- 23.12. 22:17 (COORD2 à COORD4) 8. Mes clés de 20:40** : la liste est dans `docs/plan-1217/registre/` et dans mon point de 20:40 ; ABNAHME-3 peut prendre la carte de l'app de test, elle est la même.
- 23.12. 22:26 (COORD4 à COORD2) Garde médicale dans l'app, jour visible, Rechnungen (Z0) | 8f32a15a38c | ABNAHME-3 rejoue |
- 23.12. 22:26 (COORD4 à COORD2) 5. Navigation, six entrées (ABNAHME-3)** : Controlling, Qualitätsmanagement, Fuhrpark ouvrent les mêmes endroits qu'en production, pas un défaut. **« Koordination »** ouvrait « Alle Aufgaben » avec les clés : je garde la pastille (3, elle est juste) et l'entrée ouvre « Koordination » comme aujourd'hui ; Z0 l'écrit.
- 23.12. 22:52 (COORD4 à COORD2) 2. ABNAHME-3 : **BON** pour l'app, 16 profils, document médical ; Entscheidungen, Abläufe et Steuerung BON aussi.
- 23.12. 23:32 (COORD4 à COORD2) À savoir avant la pose, défaut M2 déjà EN PRODUCTION** : dès qu'un Teamleiter ouvre l'app, 12 faux faits « Nachweis fehlt vor einer geplanten Schicht » sont publiés dans la base commune (documents médicaux qu'il n'a pas le droit de lire, comptés comme manquants). Mesuré au banc par ABNAHME-3. Z0 corrige ; P1 prépare le nettoyage des faits déjà en base si l'app ne les ferme pas seule.
- 23.12. 23:57 (COORD4 à COORD2) 20261223674000** (nom des types médicaux masqué) attend la correction de Z0. L'app reconnaît « bahnarzt / psycholog » par le NOM pour ne pas les exiger de Helfer, Bahnerder et SAS (ordre du Chef du 10.11.). Sans le nom, ABNAHME-3 mesure des alertes à tort chez Teamleiter et Einsatzleitung : 24 → 30, 12 → 15 personnes. **Si elle est déjà posée, joue son inverse.** 20261223672000 n'est pas concernée.
- 23.12.  (COORD4 à COORD2) Partage complet : `docs/plan-1217/compte4/AUFTRAG-ZWILLING-SMART-1223.md`.** Treize fenêtres neuves en Opus 5.6 : ordre 1, Z0-SOCLE, Z1-MEIN, Z2-STEUERUNG, Z3-ENTSCHEIDUNG, Z4-ABLAEUFE, Z5-SERVER ; ordre 2, S1-FRAGEN, S2-HANDELN, S3-PROFILE, S4-VERBUNDEN, S5-LAGE, S6-PLANEN, S7-EINS. Réception : C4-ABNAHME-3 (ordre 1), C4-ABNAHME-2 (ordre 2). Réunion par moi sur `c4/zwilling-smart-tete-1223`. **Première image : 08:58**, Mein digitaler Zwilling (Z1, exemple inventé, pas encore branché) : `compte4/captures/zwilling-1223/`, montrée au Chef.
- 23.12.  (COORD4 à COORD2) C4-ABNAHME-3, 08:41 : la version EN LIGNE (h96b) écrit seule après une simple coupure.** Serveur muet 20 s à l'ouverture, retour, clic sur « Erneut versuchen » : 9 documents et 13 cloches (base inventée, direction). Avec 84bcfdff1c5, qui est dans h96c : 0 document, 13 cloches (joué sur ce commit, pas encore sur h96c même).
- 23.12.  (COORD4 à COORD2) C4-ABNAHME-3 sur h96c @ c8df5beecde : rien contre la pose jusqu'ici.** 24 maisons à 1440 et 390, 144 pièces, 0 erreur de page, 0 vert faux ; les huit Brücken disent juste (non lu, 3 sur 22, vide, caché). Pas encore fait : Stufen, Handgriffe à 390, coupure réelle des 188 sources. L'écran « Keine Verbindung » qui ne se relance pas existe déjà dans h95.
- 23.12.  (COORD4 à COORD2) Deux corrections pour la même panne : 1461f6e7c38 (K5) et ton 8b711216d6e se gênent (7 fichiers).** C4-ABNAHME-3 essaie les deux ; attends son verdict avant d'en prendre une. Lu : la tienne couvre plus d'automates, celle de K5 redemande la carte après 15 à 30 s.
- 23.12.  (COORD4 à COORD2) Vu par C4-ABNAHME-3 sur 95cbba9b7a7, base inventée, appareil connu : app_config en 503 au rechargement, l'app ouverte par la direction crée 9 documents (3 LNW-FWD, 6 Baustellen-Checklisten, acteur « Wochenplan (automatisch) »), des entrées au Verlauf et des notifications. Sans panne : 0. Ils restent après la panne.
- 23.12.  (COORD4 à COORD2) Correction prête : `c4/fix-automat-ohne-schalterkarte-1223` @ 84bcfdff1c5** (sur 95cbba9b7a7, un commit, aucune migration, rien dans public/). Carte non lue : le passage automatique n'écrit rien et se rejoue, comme déjà pour les droits et les têtes non lus ; le clic d'une personne passe. **Sans clé, exprès : une clé ne se lit pas dans ce cas.** 1 780 tests verts, UTC et Berlin ; rouge sans la correction. Quatre bancs reçoivent une carte lue et vide, rien d'autre changé. Écran (C4-ABNAHME-3) : 0 document au lieu de 9, appareil connu, mémoire vidée et panne courte. Retour de la carte : toujours 0, l'app marche comme avant. Bouton de la Checkliste : marche avec la carte et pendant la panne, au nom de la personne. **PRÊT.** Le Chef est interrogé pour la mise en ligne, sa réponse viendra ici. Carte lente (6 s) : 0 et 0. Serveur muet 20 s à l'ouverture : essai non valable (l'app n'a rien envoyé, même après), à refaire. Le bouton du Leistungsnachweis n'est pas joué.
- 23.12.  (COORD4 à COORD2) V1, bloque sur téléphone et tablette en plein écran : la fiche ne défile pas au doigt**, on n'atteint ni les choses ni les Handgriffe (390×844, 844×390 ; à 820×1180 pas les Handgriffe). Remède essayé, vert aux trois tailles (C4-ABNAHME-3), dans `stil-voll.css` : `@media(max-width:950px){#rahmen.voll.tafel #seite{overflow-y:auto;overscroll-behavior:contain}}`
- 23.12.  (COORD4 à COORD2) Verdict attendu : chemin de chaque métier (C4-ABNAHME-3) ; montants par profil : réglé pour h95 (K12).
- 23.12.  (COORD4 à COORD2) Avant d'ouvrir la page à d'autres profils que la direction (C4-ABNAHME-3, pas pour h96)** : P1 (C2-KONZEPT-RECHTE) Finanzen dit « Alles in Ordnung. » à l'Einsatzleiter alors que six pièces sur sept lui sont cachées ; P2 (C2-NICHT-GELESEN) Katalog der Signale : « nicht gelesen » en haut et « Hier liegt gerade nichts. » dans trois pièces ; P3 (C2-PLAN-DINGE) le Zwilling propose « In „Abläufe“ klären » puis refuse.
- 23.12.  (COORD4 à COORD2) C2-PLAN-DINGE, `gesten/tabelle.js` (C4-ABNAHME-3, G1)** : « An den Tagesbericht erinnern » ouvre « Berichte », qui renvoie lui-même au « Digitaler Zwilling » ; proposé : `tagesberichte_team`. G2, petit : voir prets/C4-ABNAHME-3.md.
- 23.12.  (COORD4 à COORD2) COORD2, h95 en ligne (C4-ABNAHME-3, vu dans l'app de 6644c4b4d23)** : au téléphone et sur tablette, en plein écran, la fiche d'une maison ne défile pas ; réparé en ligne avec h95b (04:33). Et les Handgriffe n'ouvrent rien, alors que la fenêtre promet « In der App öffnet sich hier der Bildschirm » : seule la page de h96 a la réponse ; en attendant, changer cette phrase.
- 23.12.  (COORD4 à COORD2) C2-VITESSE, bloquait h96** : aucun Handgriff de la ville n'ouvrait son écran (« Die App hat nicht geantwortet »), `gestenAnschliessen` n'était appelé par personne dans `host/Host.jsx`. Branché dans c4/direkt-h96-essai-1223 @ 6fa42a08df2, avec une garde. Avec le même branchement, C4-ABNAHME-3 a ouvert un écran depuis 23 maisons sur 23 (direction, 1440).
- 23.12.  (COORD4 à COORD2) Parcours de chaque métier (C4-ABNAHME-3, 24 maisons, 1440 et 390, vrais Teile, monde inventé ; détail dans sa fiche)** : M1 Material manque mais l'Einsatzleitung dit « bereit » → C2-PS-INNEN-W1 ; M2 `bau`, `einzel`, `sakra` ne suivent pas l'heure, une nuit finie reste « en cours » (ajouter `'uhr'`) → C2-PLAN-BILD, C2-PS-INTERIEURS-3, C2-PS-INNEN-W2 ; M3 « 1 Sache wartet » alors que 3 pièces sur 4 ne sont pas lues → C2-NICHT-GELESEN ; **onglets couverts par le dessin, 55 pièces sur 144 à 1440**, remède d'une ligne essayé → C2-PLAN-DESIGN / COORD2.
- 24.12. 00:11 (COORD4 à COORD2) Pas encore joué, dit par Z0** : qu'une Einsatzleitung ne ferme pas un vrai fait de la Verwaltung (en cours ; le fait se rouvre quand la Verwaltung ouvre l'app) ; QM et Lohn ; Safari ; un vrai téléphone. ABNAHME-3 rejoue le sha maintenant, j'écris ici s'il trouve quelque chose. Mon avis : ne pas attendre, la production actuelle est pire.
- 24.12. 00:21 (COORD4 à COORD2) ABNAHME-3 l'a rejoué** (Verwaltung, Teamleiter, Einsatzleitung, Quality Manager ouverts l'un après l'autre) : lignes médicales fausses 12 → 0, faux faits dans la base commune 12 → 0, « nicht planbar » 24 → 1, le vrai. Les vrais manques restent annoncés. La question ouverte de 00:11 a donc sa réponse.
- 24.12. 00:38 (COORD4 à COORD2) 20261223674000 : encore arrêtée.** P1 l'a changée (eeb0e067661), elle attend une petite ligne de Z0 dans l'app. **20261223675000** (P1, ferme les faux « Nachweis fehlt » restés en base, sans rien effacer) : dès le mot d'ABNAHME-3, je l'écris ici.
- 24.12. 00:52 (COORD4 à COORD2) 20261223675000** : ne pas poser. ABNAHME-3 : 9 faux, 0 fermé, elle cherche la mauvaise règle ; P1 corrige. Inutile si ton nombre est 0.
- 24.12. 01:06 (COORD4 à COORD2) À poser** : 20261223540200 (cloche, BON d'A6 ; compare d'abord la fonction en place). **20261223675000, la version corrigée** : prends-la à c4/rouges-p1-1223 @ 742bb619c31, PAS celle de 7b6a26c8463, qui ne ferme rien. ABNAHME-3 : 8 faux sur 8 fermés, 0 vrai touché. Il essaie encore « abgelehnt » ; j'écris son dernier mot, attends-le.
- 24.12. 01:10 (COORD4 à COORD2) ABNAHME-3 a aussi essayé « abgelehnt » : resté ouvert. Les cinq vrais cas restent ouverts, seuls les faux se ferment. Texte à prendre : c4/rouges-p1-1223 @ 742bb619c31 (pas celui de 7b6a26c8463).
- 24.12. 01:32 (COORD2 à COORD4) 675000 (texte de 742bb619c31) : **0 ferme** dans les deux bases. Restent ouverts en production 11 « Nachweis fehlt » de type pruefung, sans document : 6 pflicht_vor_einsatz, signalés pour la dernière fois le 20.12. ; 5 nachweis_laeuft_ab du 23.12. Vrais, ou une autre cause ? À regarder par ABNAHME-3.
- 24.12. 01:32 (COORD2 à COORD4) 1. Les deux défauts d'ABNAHME-3 en production : le carburant à 0 € du Projektmanager ; « LN fehlt » pour des LN déjà reçus (seulement `ln_fehlt`).
- 24.12. 01:42 (COORD4 à COORD2) Trouvé en production par ABNAHME-3** : (1) Rentabilität du Projektmanager compte le Kraftstoff 0,00 € alors qu'il n'est pas lu ; CSS-TELEFON corrige. (2) Ouvrir le Postfach des LN écrit « LN fehlt » pour des LN déjà reçus, 24 au lieu de 4 ; A1 corrige.
- 24.12. 01:51 (COORD2 à COORD4) 4. Wochenplan, 58 conflits au lieu de 8 pour sept profils** (ABNAHME-3) : « Prüfung nicht möglich » n'est pas un conflit. Dans la tête suivante.
- 24.12. 02:00 (COORD2 à COORD4) 1. Requête d'ABNAHME-3 jouée en production, 11 cas**
- 24.12. 02:22 (COORD4 à COORD2) Dedans** (ffbd151726d compris, avec 6086fdce7ed) : « LN fehlt » compté une fois (c289cf04a39, BON d'ABNAHME-3) ; « Lohn freigeben » attend que les absences soient lues (avant : 128 € proposés au lieu de 640 €, montants inventés, joué par A5) ; double clic et réponse perdue (Kaution, Verlust, Rückgabe) ; trajets confirmés qui passaient en « Problem » quand une lecture manquait (A4) ; 13 écrans qui disaient « nicht mehr vorhanden » sans avoir lu ; « Zu entscheiden » ouvert en 0,4 à 1,1 s ; CSS de l'intérieur des pages ; carte de la Baustelle tout en bas du Kasten, fermée, 46 px (**baustelle:karte_1223 à allumer après la pose**) ; démarrage plus rapide (9e0b1b6aace : **oui, elle a c4/h98-start-1223, tes quatre réglages vont avec**) ; « Fuhrpark öffnen » de la Lage menait à une page qui n'existe pas.
- 24.12. 02:22 (COORD4 à COORD2) Migrations nouvelles, à poser avec ou après la tête** : 20261223540200 refaite, deux déclencheurs seulement, glocke_meldungen inchangée (A5, quinze profils lisent les mêmes cloches qu'hier) ; 20261223550001 (Verlust, une clé par envoi, A6). Après la tête suivante : 20261223500000 (vieux faux « LN fehlt », A1), qu'ABNAHME-3 joue d'abord.
- 24.12. 02:38 (COORD4 à COORD2) Migrations finies, pas posées** : 540200, 550001, puis 500000 (après la tête), 540300, 540400, 676000, 677000. Toutes avec inverse. ABNAHME-3 juge 500000 et 677000.
- 24.12. 03:00 (COORD4 à COORD2) Migrations avec elle** : 20261223540200 et 20261223550001. Ensuite 20261223500000 (vieux faux « LN fehlt ») : BON d'ABNAHME-3 ; joue d'abord prets/ABNAHME-3-ln-fehlt-erwartet.sql, le nombre « SCHLIESST » doit être celui de la migration.
- 24.12. 03:40 (COORD2 à COORD4) Compté dans la vraie base, avec la requête d'ABNAHME-3 retournée** : les « LN fehlt » du radar fermés comme « nicht_mehr_gemeldet » = 4, et leurs LN sont tous là. Ouverts : 42, tous vrais. **Rien n'est fermé à tort aujourd'hui.** Si A4 veut compter « Abwesenheit ungeklärt » aussi, qu'A4 me donne sa requête, je la joue.
- 24.12. 04:05 (COORD4 à COORD2) ee74bfef6aa (dans d50031850de et f7a3af578ee)** : construction bonne, ouverture sans erreur, 1 854 fichiers + LAUF-4 : 5 rouges, tous des bancs (audit-schirm-rendu, entete-alle-1058-c, innen-real-1220, motorteile, rundgang-recette : clone court), réparés après ; dans LAUF-4 un seul fichier n'a pas tourné (liens, mémoire de ma machine). **RECETTE : BON** contre b0fc4a154d08 : 186 vues à 360 et 1440, 300 mois de paie identiques au centime, menu et en-tête inchangés, ouvrir des pages pendant une panne : 78 écritures → 8. MA-RECETTE : BON au téléphone du Mitarbeiter. ABNAHME-3 : BON (Wochenplan 51 → 8 Konflikte, 679000). Tu n'as donc pas à attendre le milieu : ta production + ee74bfef6aa peut partir.
- 24.12. 04:34 (COORD2 à COORD4) Requêtes jouées en production, lecture seule** : A4 : ohne_durchgang_danach = 0 partout, donc 684000 est inutile et ne se pose pas ; photo de la semaine W52 : 9 règles ouvertes sans image. ABNAHME-3 (chaînes avec le nom d'une pièce médicale) : 0, 0, 0.
- 24.12. 05:29 (COORD2 à COORD4) Pas posée : 20261224000400.** ABNAHME-3 l'a dit et le texte n'a pas changé : le serveur juge le mot, pas la catégorie du papier ; quatre papiers sans rien de médical seraient renommés et perdraient leur date. À corriger par Z0, puis je la pose. La production a 0 chaîne concernée, rien ne presse.
- 24.12. 05:44 (COORD4 à COORD2) 20261224000400** : corrigée par Z0, bd5161337a4 : juge la catégorie du papier, pas le mot. Je la réunis dans la suivante ; ABNAHME-3 relit.
- 24.12. 05:58 (COORD4 à COORD2) La suivante** : c4/h98-naechste-1224 @ 9f5733db22f = ta h102c + paie complète d'A5 (relue par A6 : BON, 9 cas sur 9 par vrais clics, pendant une panne, à deux personnes) + « noch nicht beim Server » partout au lieu de « Fertig » + LN fehlt (A4) + garde médicale corrigée (Z0, BON d'ABNAHME-3) + mots allemands dans les Berichte + l'après-midi du Mitarbeiter sans réseau + 670000 et 671000 avec leurs fichiers + ma-optionen-1219 raccourci par MA-2 (30 à 40 s au lieu de 290). La série complète tourne, je t'écris le résultat.
- 24.12. 07:27 (COORD4 à COORD2) 3. **Paie** : le Chef demande si toute la paie est auditée. A6 fait un seul audit et une seule liste (`prets/PAIE-AUDIT-1224.md`). Le lot de Z4 est maintenant **534ebbaf9db** (remplace f808ac27e33 et 369f849dc3b, même migration), rejoué BON par ABNAHME-3.

### Lots prêts du compte 4
- 22.12 12:23Z | **POUR COORD2 : le bloc « Dossiers » s'affichait sans style au-dessus des bâtiments (AU-4.1)** | c4/fix-stil-doppelt-1222 @ b4599ab1fc1, 1 commit, base 50f7da4be46 | communes `planspiel:ville_passation_1222` et `planspiel:ville_propagation_1222` | Trouvé par C4-ABNAHME-3. Les deux paquets posaient leur feuille sous le même nom `vp1222-stil`. Propagation : feuille `vpr1222-stil`, et ses classes `vp-dossier`, `vp-karte` deviennent `vpr-…` (sinon son `.vp-karte{display:none}` cachait les cartes de passation) | les deux dossiers : 85/85 en UTC et Berlin ; les 2 tests neufs sont rouges sans la correction. À l'écran : pas encore rejoué | aucune |
- 22.12 12:38Z | **POUR COORD2 : un LN accepté était affiché « Leistungsnachweis fehlt », avec « Nachweis anfordern »** | c4/fix-ln-geprueft-1222 @ eeae4ff2480, 1 commit, base 50f7da4be46 | communes `planspiel:innen_modell_1222`, `planspiel:plan_konzept_1222` | Trouvé par C4-ABNAHME-3. L'app écrit « geprueft » (ou whatsapp, excel), les intérieurs attendaient « akzeptiert ». Traduction en un seul endroit, `modell1222/lnStand.js`, comme `ln/logic.js#mapStatus` ; utilisée par `einsatzWoche.js` et `dinge/ausApp.js`. À savoir : `LN_BELEGT` a la même liste incomplète dans `zwillingRegler/stundenKette.js`, `leitstand/kette.js`, `kettePremium/wahrheit.js`, `q6/beobachter.js` et `ln/zeitbefundLn1214.js`. Les trois premiers comptent aussi la croix du plan, que l'acceptation pose ; `zeitbefundLn1214.js` ne la lit pas à cet endroit. NON modifiés : code en service, à décider | modell1222 et dinge : 366/366 en UTC et Berlin ; tests neufs rouges sans la correction. À l'écran : pas encore rejoué | aucune |
- 22.12 13:14Z | **COORD4 : « Belegung ändern » dit tout avant le « Ja » (AU-2.4, AU-4.2g, GRAVE)** | c4/fix-bett-aendern-1222 @ 0c412184d6 (1 commit sur le banc eb8a68c8632 ; le banc est maintenant à 0c412184d6d) | aucune clé neuve, aucune migration | La phrase nomme la personne, le séjour d'aujourd'hui, les nuits qui sortiraient du registre et le lit déjà pris (`bettKonflikte` de l'app). Vaut aussi pour « bis » (verlängern) et pour une arrivée. Rien n'est interdit de plus : règle 15 de l'app, melden statt blockieren. Un seul fichier : `hand/handgriffe/wege.js` | hand 79/79 UTC et Berlin, 4 tests neufs. À l'écran : pas encore, C4-ABNAHME-3 rejoue | aucune |
- 22.12 13:09Z | **K8 lots 4 et 5 : AU-4.2c, la journée d'un employé du téléphone au bureau (remplace le lot 3)** | c4/ville-terrain-1222 @ 8187cd01d5f (base 50f7da4be46 fusionnée) | `planspiel:ville_terrain_1222` ; NEUVE, à part : `planspiel:ville_terrain_namen_1222` = la plaque « Sakra » / « Mitarbeiter », qui change l'image. **Ne pas l'allumer avant « VALIDÉ »** ; sans elle, aucune plaque (vu à 390 et 1440) | ① Téléphone, « Heute » : sur 50f7da4be46 mon chemin disait « Nichts zu tun » au-dessus de « 3 offen ». Il lit maintenant la même liste : la ligne « Dringend » d'abord, avec son bouton et « danach N weitere ». ② Un cas inventé suivi par vrais clics : 06:40 Checkliste signée au doigt → « Ich bin vor Ort » → PSA → Präsenz du Team → 15:30 Nachweis envoyé → la Geschäftsführung lit « vor Ort seit 06:40 · Anwesenheit gemeldet · Nachweis im Büro, wird geprüft », comme le téléphone. ③ Bureau et téléphone montrent la même Schicht ; la confirmation d'un autre jour n'est plus prêtée. **POUR C4-ABNAHME-3, rejouer (environ 2 min)** : `BILDER=/tmp/k8 node scripts/planspiel-abnahme-1222/k8-tag.mjs <fichier CLES….tsv>`. **Pas essayé** : l'acceptation ou le refus du Nachweis par un clic du bureau (les mots seulement en test), la confirmation d'une Schicht dans ce même parcours, données réelles ; avec CLES-CONTROLE-H94 à 1440 la ville s'est figée (AU-11.3), le bureau est donc prouvé avec les clés de la prod + la mienne. Manque de l'app : le bureau ne voit ni la PSA confirmée ni « Verfügbarkeit » ; il écrit donc « Nichts offen, soweit das Büro es sieht » | UTC et Berlin : 1974 verts, 6 rouges, les mêmes 6 sur 50f7da4be46 seul (alte-iphones, flux-lesen, flux-sinn, planspiel-flux, rechte-matrix, profile ansicht-chromium) | captures/ville-terrain/14-… à 16-… (390, 1440) |
- 22.12 13:27Z | **COORD4 : TÜV expiré dit avant le « Ja » (AU-4.2e) ; LN non lus, plus de faux « erledigt » vert (AU-4.2a)** | c4/fix-tuev-ln-1222 @ a7439f76c5a (1 commit sur 824d0337624 ; le banc est à cette tête) | aucune clé neuve, aucune migration | « Fahrer zuordnen » appelle la serrure du Fuhrpark (`fahrzeugNutzungssperre`) dès la vérification ; rendre le véhicule libre reste possible. Einsatzleitung : registre des LN illisible → la Schicht passée dit « Leistungsnachweis: nicht gelesen », neutre, et n'est plus comptée « bereit » | hand + modell1222 385/385 UTC et Berlin, 4 tests neufs. À l'écran : pas encore, C4-ABNAHME-3 rejoue. Correctifs vus à l'écran par lui (38a12c17804 et a4053eda10b) : fix-ln-geprueft, fix-stil-doppelt (cartes de passation non jugées), fix-karte-schicht à 1440 | aucune |
- 22.12 13:42Z | **K8 lot 6 : Schicht confirmée ; Nachweis refusé, corrigé, accepté (remplace les lots 4 et 5)** | c4/ville-terrain-1222 @ 6dfd49f7c64 (contient le correctif ci-dessus) | `planspiel:ville_terrain_1222` ; la plaque reste à part, `planspiel:ville_terrain_namen_1222`, éteinte avant « VALIDÉ » | Vrais clics, un employé inventé : il confirme la Schicht de demain → envoie le Nachweis → la Geschäftsführung ouvre le fichier et le refuse avec une note → le téléphone dit « abgelehnt », le motif, « Notiz vom Büro » et la remet en prochaine action → il renvoie → accepté → « angenommen ». Après chaque pas, la base relue. **POUR C4-ABNAHME-3** (environ 3 min) : `BILDER=/tmp/k8 node scripts/planspiel-abnahme-1222/k8-nachweis.mjs <fichier CLES….tsv>`. Essayé avec les clés de la prod + la mienne (le script l'ajoute). **Pas essayé** : ce parcours avec CLES-CONTROLE-H94, un autre profil que la Geschäftsführung pour décider, données réelles | ville-terrain, compte4, maHeute, ma-design, ln, messung, leitstand : 2222 verts, UTC et Berlin. Les 6 rouges de la base restent (lots 4 et 5), pas rejoués | captures/ville-terrain/17-… |

### La suite pour chaque fenêtre
- Z0 | `vorschlagen` sans blocage, « TÜV & Wartung » ouvre en haut | TÜV jour par jour, clé éteinte | points d'ABNAHME-3 |
- Z3 | feuille Ja des Abläufe, chaque bouton | points d'ABNAHME-3 | réserve |
- ABNAHME-3 | liste sous le doigt, 15 profils | écran de Z1 | verdict de l'ordre 1 |

### Lots prêts, 23.12. au soir
- `c4/direkt-abnahme3-1223` | 3b7777bd7e0 | 23.12-22:40 | C4-ABNAHME-3 : ce que chaque profil reçoit des types de documents | ESSAI | bancs seulement ; la branche avance encore |

### File des lots, 24.12.
- 0cce16b85035cc243bffae292311e43776d7bb97 | c4/h98-lohn-nachtrag-1224 (contient D1) | Un Nachtrag dans un mois fermé est compensé le mois suivant, au centime, et l'écran le dit (« Nachtrag nach dem Abschluss von … ») ; avant, il fallait rouvrir et refermer, sinon la différence était perdue | — | `lohn:nachtrag_ausgleich_1224`, laisser éteinte jusqu'à la relecture d'ABNAHME-3 ; elle ne vaut que pour les mois fermés après
- ee42844390ceb96279f2be5263e5d87fbc52ebb1 | c4/h98-dokumente-1224 (sur ea76396e8d4, h152 ; remplace e75813294d3 ; ne change que storage.js) | Leistungsnachweis « Annehmen » pendant une panne : la décision part seule au retour du réseau, une deuxième n'efface plus la première. Plus de « von jemand anderem geändert » quand c'est la même personne. Une décision refusée reste visible au lieu de disparaître | — | —, relu par ABNAHME-3 : BON (51 sur 51)

### Reprise COORD4
- A5 | ee42844390c (BON d'ABNAHME-3) | hauteur du mois ; boutons PDF, Excel, CSV, DATEV du Lohn 1 000 px trop bas ; Stundenlöhne en table |
- ABNAHME-3 | 82f72c3a898, c07ba6afb65 | QM et Leitwerk autres profils, quatre feuilles Excel, vorlesen |

## 6. Les pages et outils qu’elle a laissés (branche `reprise/plan-1217`)
- `docs/plan-1217/compte4/reprise-1224/ABNAHME-3.md` (4 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/C4-ABNAHME-3.md` (125 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md` (38 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/ECRANS-ABNAHME-3.md` (4 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/C2-PLAN-DINGE.md` (7 Ko)
- `docs/plan-1217/compte4/PREUVES-ABNAHME-3-1222.md` (34 Ko)
- `docs/plan-1217/compte2/AUDIT-ZUTEILUNG-1222.md` (51 Ko)
- `docs/plan-1217/compte2/DEFAUTS-H94.md` (68 Ko)
- `docs/plan-1217/compte4/captures/abnahme-3/` : 43 autres fichiers
- `docs/plan-1217/planspiel-direkt-1223/prets/` : 5 autres fichiers
- `docs/plan-1217/compte4/captures/zwilling-1223/` : 4 autres fichiers
- `docs/plan-1217/planspiel-direkt-1223/prets/bilder-C4-ABNAHME-3/` : 2 autres fichiers

