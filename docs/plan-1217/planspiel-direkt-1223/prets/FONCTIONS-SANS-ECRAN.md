# Les fonctions sans écran · départ pour FONCTIONS-1 et FONCTIONS-2 · 24.12.2026

Mission : `compte4/reprise-1224/CINQ-FENETRES-NEUVES.md`. Cette page est à elles : elles la complètent et la tiennent à jour. Calculé par l'ancien COORD2 à 11:25 sur la production h176 (2cb1d990d49), contre le 22.12. (a638160e5ba) : 6 523 fichiers sont ouverts par un écran, 238 ne le sont par aucun.

## 1. Ce que le calcul apprend

- **Aucun fichier entier n'a perdu son écran depuis le 22.12.** Ce qui a été fermé l'a été **à l'intérieur** des fichiers : une clé, une ligne repliée, une condition, du CSS. C'est donc là qu'il faut chercher, pas dans la liste des fichiers.
- Le compte de ces fermetures : F/`ECRANS-RECETTE.md`, 731 ce matin, 267 avec toute la file. La carte à remettre d'abord : « Heute zuerst » sur la Lage (S5).
- Deux fichiers effacés depuis le 22.12. (`KaskadeListe.jsx`, `kaskadeLeiste.js`) : le bandeau « Löschung unterbrochen », parti sur ordre du Chef. Ne pas remettre.

## 2. Programmées, mais aucun écran ne les ouvre

| Fonction | Fichier | À faire |
|---|---|---|
| « Aufs Handy holen » : aider à recevoir les messages sur le téléphone ; demandée en novembre (« ok fait p3 et p4 ») | `notifications/components/PushAufsHandy.jsx` | FONCTIONS-2 : la brancher |
| Dans Team, le rappel « notifications désactivées sur cet appareil » | `dispoteam/components/TeamPushHinweis.jsx` | FONCTIONS-1 |
| Dans Team, les Aufgaben (Für mich, Von mir vergeben, An Abteilungen, Alle) | `todo/components/TeamAufgaben.jsx` | FONCTIONS-1 |
| Chez le Mitarbeiter, « Deine Lage : heute, 7 und 30 Tage » | `ma-design/MaLage.jsx` | FONCTIONS-2 : était-elle ailleurs le 22.12. ? |
| Chez le Mitarbeiter, les autres Schichten du même jour | `ma-design/MaWeitereSchichten.jsx` | FONCTIONS-2 : pareil |
| La marque « Richtigstellung » sur un jour corrigé | `src/components/RichtigstellungMarke.jsx` | FONCTIONS-1 |
| La carte « Kommunikation : heute automatisch erledigt » | `tagesbericht/components/KommAutopilotKarte.jsx` | JUMEAU-2 |
| Les factures par Baustelle, avec les avoirs et les doubles, dans le jumeau | `v2/ansicht/rechnungen/RechnungenEcht.jsx` | JUMEAU-3 |
| Quatre lectures du jumeau : véhicule parti, lit en double, dossier partiel, heure du serveur | `v2/ansicht/repli22/Repli22Echt.jsx` | JUMEAU-3 |
| Les échanges de Schicht dans le jumeau | `v2/ansicht/tausch/TauschEcht.jsx` | JUMEAU-3 |
| Le bouton « 📊 Quartalsbilanz » de la Statistik, clé `statistik.quartal_sprung` | fiche seule | FONCTIONS-1 |
| La suite d'une Nachmeldung ou Reklamation acceptée (cloche « Zu erledigen », puis « erledigt » chez le Mitarbeiter) | ne se fermait que si un profil qui écrit les Abwesenheiten ouvrait l'écran « Abwesenheiten » (clé `abwesenheit:waechter_nicht_beim_lesen_1121`, déjà allumée) ; l'Ist se saisit ailleurs | pareil : le bouton est là, rien n'arrive au bout | banc : Einsatzleitung 1440 sur Durchführung, Mitarbeiter 390 sur Stunden ; avant : « angenommen — wird eingeplant » après 20 s ; après : « erledigt » | **corrigé** : 6f391f39e42 (c4/fonctions-1-folge-1224), 18 essais du dossier verts, 69 fichiers voisins verts | à poser |
| Les 18 clés allumées qui disent « le serveur mène » dans mes modules (abwesenheit, bestaetigung, business:lv_alarm, koordination:eskalation, lohn, planung, plan.sperre, projekte, projektierung, statistik:lohnkosten, urlaub, smart) | — | lu dans le code et les migrations : chacune a son relais (tâche d'horloge, trigger ou appel de l'écran) ; aucune cloche morte comme celle du Kraftstoff. Pas vu dans la base : que les tâches d'horloge existent vraiment en production (`cron.job`) | code h176 | **fermé** côté code ; à COORD : regarder en base `waechter-uhr`, `au-fehlt-server`, `ma-fristen-glocken`, `n3-lv-verbrauch`, `abwesenheit-abgleich-server`, `smart-dauerauftraege` | — |
| Lage, carte « Engpass je Träger » : ligne « Dahinter: 2 Abläufe · 7 Folgeschritte warten » | pas mesuré à 360 le 22.12. | coupée à droite à 360 (« … wart ») ; entière à 390 et plus | Geschäftsführung, 360, 768, clair | **corrigé** : b7ed9215426 (c4/fonctions-1-engpass-360-1224), une règle CSS dans EngpassKarte.jsx, 16 essais verts | 12:44 (zug3, 21ba2ba3089) |
| Wochenplan : l'équipe d'un Kasten se lit sans défiler dans le Kasten | 1440 : 2 Kasten sur 23 défilent de 2 px ; 1280 : 5, 16 px ; 768 et 1024 : 7, 25 px | 1440 : 9 Kasten, 22 px cachés ; 1280 : 15 Kasten, 84 px (la 3e personne ne se voit pas) ; 768 et 1024 : 7, 55 px. Cause : noms, matériel et pied passent à la ligne depuis le 23.12., la hauteur commune n'a pas suivi | Geschäftsführung ; 640, 768, 1023, 1149, 1150, 1280, 1366, 1440, 1599, 1600, 1750, 1906 ; densités Detail et Normal ; mesuré sur l'app construite | **corrigé** : 23c7e61d4d0 (c4/fonctions-1-kasten-hoehe-1224), dispo.js seulement ; Detail : 0 Kasten qui défile de 621 à 1749 ; Normal : niveau du 22.12. ; 36 fichiers d'essais verts (665), dont wortlaut-469. Reste, pas touché : densité Übersicht (déjà serrée le 22.12.) ; à 1280 un long nom se coupe au milieu du mot (« Tannreic-h ») | à poser |
| Listes en boîte à 768 et 1024 (Kompass, Engpass, Fristketten de la Lage, Finanzen « je Baustelle », etc.) | entières | en boîte de 540 à 630 px : la règle du 24.12. valait pour toutes les largeurs | Geschäftsführung, 768, 1024, 1440, 33 pages | **fermé** : file, h195 = e4b06f789d2, ordre du Chef « Bureau sans boîtes » (pas encore dans le train 7) | avec h195 |
| Projektierung, « Kontrolle des Wochenplans » : les Schichten sans Sicherungsplan | les 55 lignes | 10 lignes et « Alle anzeigen (55) » ; page 5 119 → 2 576 px à 1440 | Geschäftsführung, 1440, 390 | **fermé** : déjà dans la file, h162 (7b4bff24135) | avec h162 |
| Lohn (automatisch) : le Lohn-Monat et ses boutons PDF, Excel, CSV, DATEV | à 1 119 px (1440) ; vers 1 650 px (390) | plus bas : le Prüfassistent est plus long (« Kommt wieder », « An Bestätigung erinnern ») ; page 3 805 → 4 953 px à 1440 | Geschäftsführung, 1440, 390 | **fermé** pour moi : ordre du Chef 157b2a39b50 (c4/lohn-monat-platz-h176-1224), dans le train 7 | — |
| Lage : « Heute zuerst » sans clic, les cartes d'information en bas, « Tagesplan öffnen » | voir ECRANS-RECETTE | pareil qu'écrit par RECETTE ; revu à 1440 | Geschäftsführung, 1440 | **fermé** pour moi : lot de S5 « reçu après l'arrêt » (reprise-1224/S5.md) | — |
| Zahlen-Cockpit (14 048 → 4 649 px à 1440) et Finanzen (11 537 → 2 315 px) | entiers | raccourcis, listes en boîte | Geschäftsführung, 1440 | **fermé** : file, h196 (Zahlen-Cockpit) et h195 (Finanzen) | — |
| Koordination et Überwachung du Teamleiter | — | mêmes blocs que le 22.12. ; la bande « Zwilling · Koordination » est là quand on descend (elle manquait seulement sur l'image entière) ; « Deadline » s'appelle « Frist » | Teamleiter, 1440 | **fermé** : rien à faire | — |
| Mode sombre | pas contrôlé | 33 pages : aucun texte illisible trouvé par la mesure du contraste | Geschäftsführung, 1440, sombre | **fermé** à 1440 ; téléphone sombre : à faire | — |
| Wochenplan, densité « Übersicht » ; long nom sur plusieurs lignes à 1280 | Übersicht : les 23 Kasten cachaient déjà 54 px ; le nom était coupé (« Da… ») | Übersicht : 71 à 139 px cachés sous 1750 px ; le nom est entier, sur deux ou trois lignes (lot CSS-BUERO du 23.12., voulu) | Geschäftsführung, 621 à 1906, mesuré au navigateur | **fermé** : la densité Übersicht est faite pour ne montrer que le début de l'équipe (92 px fixés exprès le 23.12.). Essayé de monter la case : à 1440 cela ne découvre rien de plus (le contenu grandit avec la case). Le nom entier vaut mieux que le nom coupé du 22.12. | — |
| Les feuilles qu'un bouton ouvre (bouton final hors de l'écran, texte coupé) | pas contrôlé | Geschäftsführung à 390 : 32 pages, 44 feuilles ouvertes, un seul défaut (micro de Josan, lot 4). À 1440 : Wochenplan, Koordination, Durchführung, Cockpit sans défaut ; le reste est à refaire (le navigateur du banc est tombé, mémoire) | Geschäftsführung, 390 et 1440 | ouvert : reste 1440 et les autres profils | — |
| Josan-Assistent : micro → la question « Spracheingabe erlauben » avec « Erlauben » et « Nicht jetzt » | déjà coupée : à 390 les boutons à 846–942 px sur 844 | hors écran : à 390 la question est à 2 187 px sur 844, derrière la ligne de saisie ; à 1440 à 1 269 sur 900. Le micro ne fait rien de visible | Geschäftsführung, 390, 768, 1440 | **corrigé** : 21444710233 (c4/fonctions-1-josan-mikro-1224), une règle CSS, la question reste collée en bas | à poser |
| Clés : allumées le 22.12. et éteintes aujourd'hui | — | quatre seulement, toutes voulues : `concept:v2_erstes_bild_1219`, `kraftstoff:alarm_server`, `ln:sakra_aendern`, `planung:kasten_fluss_1121`. 262 clés allumées depuis : aucune ne ferme une fonction de mes modules, hors ce qui est déjà noté ici | les deux cartes de clés | **fermé** : rien à faire | — |
| Bas des pages : bande « Zwilling · … » avec « Was wäre wenn? », bande de Josan, STEUERUNG (Urlaub, Kosten, Abwesenheiten, Anträge, Lohn, Projekte, LN, Durchführung, Koordination, Wochenplan) | bande Zwilling puis ligne « Bald fehlt etwas: Fristen laufen ab » | train 7 : les mêmes blocs, dessinés quand on y descend ; devant eux le bouton « Im Digitalen Zwilling zeigen » ; la ligne de Josan dit « Josan denkt mit · Am dringendsten: … » (la phrase suit les cas du moment) ; « Was jetzt zählt » en dernière ligne | Geschäftsführung, 1440, dix pages, mesuré | **fermé** : rien n'est parti | — |
| Relevé 22.12. contre production (33 pages, Geschäftsführung, 360, 768, 1024, 1440, 1906) : 87 « fermés », 248 « descendus » | — | relus un par un : notes d'information passées sous la liste (ordre du Chef), listes en boîte au bureau (h195, ordre du Chef, dans la file), Lohn-Monat remonté (train 7 : DATEV à 1 088 px, 1 119 le 22.12.), Zahlen-Cockpit (h196 et Z0), « unsicher » d'Unbestätigt (état du monde inventé : le veilleur du 22.12. tournait dans le navigateur) | Geschäftsführung | **fermé** pour ce profil ; huit autres profils : relevé en cours sur le train 7 | — |

Avant de brancher : chercher si la même chose existe déjà ailleurs sous un autre nom. Alors l'écrire ici, et ne rien doubler.

**Rien à faire** : `Mobbar.jsx`, `SchirmKopf.jsx`, `SeitenGruppe.jsx`, `MaKopf.jsx` sont d'anciennes versions du menu et de l'entête (l'entête et le menu ne changent pas) ; `bueroTor.jsx` sert à la construction ; les fichiers dans `__vorschau__` sont des aperçus. Le reste des 238 est du calcul sans écran, surtout dans `modules/v2` (94) : JUMEAU-3 le regarde.

## 3. Le bouton est là, mais rien n'arrive au bout

| Fonction | Preuve | Geste |
|---|---|---|
| La cloche « Kraftstoff über der Wochenschätzung » | la clé `kraftstoff:alarm_server` fait taire l'écran, la fonction du serveur `ks-schaetz-waechter` n'est pas en ligne ; 0 cloche en production | retirer la clé (COORD), puis voir la cloche arriver en test |

À chercher de la même façon : chaque clé qui dit « le serveur mène » (`business:lv_alarm_server_1213`, …), chaque message envoyé sans destinataire, chaque bouton qui finit sur « nicht gelesen ».

## 4. Le tableau de travail

| Fonction | Où le 22.12. | Aujourd'hui | Largeurs et profils regardés | Corrigé par | En production à |
|---|---|---|---|---|---|
| | | | | | |

## 4 a. Tableau de FONCTIONS-1 (Lage, Wochenplan, Koordination, Durchführung, Stunden, Abwesenheit, Urlaub, Anträge, Personal, Team, Teamleiter, Lohn, Leistungsnachweise, Projekte, Projektierung, Finanzen, Kosten, Wirtschaft, Rentabilität, Statistik, Bilanz, Zahlen-Cockpit, Josan)

Banc : production h176 (2cb1d990d49) avec les clés de production (KARTE-Z2 sans `kraftstoff:alarm_server`), contre a638160e5ba avec les clés corrigées du 22.12. (KARTE-2212b). Monde inventé. État : **ouvert**, **fermé** (rien à faire, avec la raison) ou **corrigé** (sha).

| Fonction | Où le 22.12. | Aujourd'hui | Largeurs et profils regardés | État, corrigé par | En production à |
|---|---|---|---|---|---|
| Team : rappel « notifications désactivées sur cet appareil » (`TeamPushHinweis.jsx`) | déjà pas branché ; le bandeau est dans la page Team elle-même | pareil : `KommTeam.jsx` (l. 465) montre le même bandeau avec le même geste « aktivieren » | code, les deux versions | **fermé** : existe sous un autre fichier, rien à doubler | — |
| Team : Aufgaben, quatre filtres Für mich, Von mir vergeben, An Abteilungen, Alle (`TeamAufgaben.jsx`) | rubrique « Aufgaben » du rail de Team | pareil : `AufgabenPanel` dans `KommRubriken.jsx`, mêmes quatre filtres (`TEAM_AUFGABEN_FILTER`), même « Für meine Abteilung übernehmen » | code, les deux versions | **fermé** : existe sous un autre nom | — |
| La marque « Richtigstellung » sur un jour corrigé du Wochenplan (`RichtigstellungMarke.jsx`) | déjà partie | partie | code ; essai `n160-die-richtigstellung-erreicht-den-schirm` ⑧ | **fermé** : retirée par le Chef lui-même le 15.11. (« Retire » : chaque marque relisait le Verlauf, 3,5 s). Ne pas remettre. La correction se lit toujours dans le Verlauf | — |
| Le bouton « 📊 Quartalsbilanz » (fiche `statistik.quartal_sprung`) | vue Quartal, à côté de « Übersicht · MA · Wochen », pour qui a Rentabilität ; clé `gf:cockpit_periode` allumée | pareil dans le code (`App.jsx` l. 12727) ; à voir à l'écran | code ; écran à faire | ouvert (écran) | — |

---

## 4 bis. Le tableau de FONCTIONS-2 (app du Mitarbeiter et du Sakra, Stammdaten, Dokumente, Verwaltung, Fuhrpark, Kraftstoff, Material, Unterkunft, Fahrgemeinschaft, QM, Audit, Tagesberichte, Arbeitsunfall, Chat, Postfach, WhatsApp, Kunden, cloches, recherche, Einstellungen, Tutorial)

Banc : trois apps montées, monde inventé. « Avant » = a638160e5ba avec `controle/CLES-AVANT-1222-CORRIGE.tsv` (sans `concept:v2_erstes_bild_1219`). « Aujourd'hui » = h176 avec les clés de production (les cinq clés de place et `kraftstoff:alarm_server` éteintes). « File » = coord2/probe-reihe-0953, pour ne pas refaire ce qui attend déjà.

| Fonction | Où le 22.12. | Aujourd'hui | Largeurs et profils regardés | Corrigé par | En production à |
|---|---|---|---|---|---|
| « Aufs Handy holen » (QR pour recevoir les messages sur le téléphone) | nulle part : retirée de l'accueil le 06.11. par le Chef (« accueil sans rappel des notifications »), jamais remise ailleurs | aucun écran | 1440, Geschäftsführung et Mitarbeiter | 0c1836e237a (c4/fonctions-2-aufs-handy-1224) : sous « Benachrichtigungen » (Konto du bureau, Profil du Mitarbeiter), seulement sur un PC et tant que le compte n'a aucun téléphone ; pas sur l'accueil. Vu à 1440, 1024, 390, clair et sombre | 13:43 (zug6, 4ee947e9653) |
| « Deine Lage : heute, 7 und 30 Tage » (`MaLage.jsx`) | déjà remplacée par `DeineLage.jsx` (même carte, mêmes données), montée dans Heute | pareil | lu dans le code des deux versions | rien à faire : double, ne pas brancher | — |
| « Weitere Schichten heute » (`MaWeitereSchichten.jsx`) | déjà remplacée par `WeitereSchichten.jsx` (« Weitere Schichten in deiner Mappe »), montée dans Heute | pareil | lu dans le code des deux versions | rien à faire : double, ne pas brancher | — |
| Recharger la page chez le Mitarbeiter ouvre « Plan » | pareil le 22.12. | pareil | 390 | pas une perte | — |
| Mitarbeiter, Heute, Plan, Stunden, Team, Tank, Material, Anträge, Profil, page fermée | relevé 360 et 390 | 13 écarts, tous des mots changés ou l'état du jour ; « Fahrgemeinschaft: Ich komme? » retiré exprès au conducteur (77d34f939b4) ; « Ersteinrichtung ansehen » revient avec h125 | 360, 390 | reste : feuilles ouvertes par un bouton, sombre, Sakra | |
| Clés « le serveur mène » : 18 lues (Fuhrpark 5, Material 4, Kraftstoff, Notation, Bestätigung, LV-Alarm, Koordination, Netz 2, Vernetzung, Zuordnung) | — | aucune n'a le défaut de `kraftstoff:alarm_server` : la fonction du serveur est dans le dépôt, avec horloge ou trigger | code de h176 | cinq points à lire en production, donnés à COORD (jobs `zuordnung-suchen`, `stufe4-server-lauf`, `signale-v2-fuhrpark`, `waechter_uhr`, Edge `netz-vorschlaege`) | |
| Stammdaten au bureau : Parameter, Josan, Pausenregel, Funktionen, Kunden, Baustellen-Adressen, Nachweise … | en haut, « Parameter » à 2 793 px (1440) | production : 3 100 px plus bas (« Einstellungen: Was fehlt » et « Ausgefüllte Liste einlesen » glissées devant), page de 17 027 px | Geschäftsführung, 360, 390, 768, 1024, 1440, 1906 | en production par dfc58b11ee0 (S2, zug5) ; mon lot ff7b273f9fa, le même contenu, n'est plus à poser. Mes mesures à six largeurs valent pour ce contenu ; il faut la clé `stammdaten:wie_vorher_1224` allumée | 13:28 (zug5) |
| Unterkunft, « Automatische Prüfung » (Übergangen, Warum?) | visible à l'ouverture | arrive 6 s après l'ouverture (les veilleurs partent après l'affichage) | 1024, 1440 | pas une perte | — |
| Unterkunft et Material au téléphone : tables | table, coupée à droite (colonnes « € pro Nacht », « € pro Person » hors écran) | cartes, chaque nombre sous le nom de sa colonne | 390, image | pas une perte : tout se lit, rien à remettre | — |
| « Josan denkt mit », « Lage öffnen », les quatre boutons de la STEUERUNG en bas de mes pages | bande en fin de page | fermée ou dessinée quand on y descend | 6 largeurs | module Josan / Lage : FONCTIONS-1 | — |
| CSS de mes 35 pages du bureau et des 8 du Mitarbeiter, clair et sombre, 6 largeurs (880 vues) | — | aucune page plus large que l'écran, aucun élément hors écran ; les « coupés » neufs sont dans la ligne fermée « Läuft alles so, wie es soll? » du QM (voulu, 23.12. 23:05) ; les boîtes de Dokumente et du QM existaient le 22.12. | outil `fonctions2-outils/css.mjs` | rien à corriger jusqu'ici ; le sombre est à remesurer sans transition | |
| Téléphone : filtres du Leistungsnachweis-Postfach (Vorlage, Digital und Papier, Prüfung, Zeitraum, Von Mitarbeitern eingegangen, Status, Mitarbeiter, Baustelle) | visibles | derrière le bouton « Filter » | 360, 390 | en production par 7403836952b et 1134f00b5c0 (zug6) ; mon lot 76c8901e6cc, le même contenu, n'est plus à poser | 13:43 (zug6) |
| Feuilles ouvertes par un bouton : 52 chez le Mitarbeiter (360, 390), 66 au bureau sur mes 34 pages (390, 768, 1440) | — | aucun bouton inatteignable, hors largeur ou couvert | outil `fonctions2-outils/blatt.mjs` | rien à corriger. Limite : l'outil n'appuie pas sur les boutons qui envoient, effacent ou enregistrent | — |
| Sombre, remesuré sans transition : 35 pages du bureau et 8 du Mitarbeiter, 390 et 1440 | — | aucun texte sous le contraste 2,5 | 152 vues | rien à corriger | — |
| Recherche (Ctrl K et bouton de l'entête), cloche de l'entête | ouvrent | ouvrent : 31 résultats pour un mot, le panneau « Benachrichtigungen » avec Heute, Woche, Monat, Alle | 390, 1440, Geschäftsführung | pas une perte | — |
| Les 238 fichiers qu'aucun écran n'ouvre, refaits pour mes modules | — | aucun n'a perdu son écran depuis le 22.12. Restent sans écran depuis toujours : `datencenter/antworten.js` (« welche LN fehlen », double de la lecture du Nachweis-Paket), `kraftstoff/schaetzQuellen.js` et `schaetzNahe.js` (sources du gardien du serveur, pas un écran), `dispoteam/teamRail.js` (liste de trois mots), `tagesbericht/verteilungDienst.js` (« Verteilung übernehmen » du jumeau : à JUMEAU-2) | code de h176 et du 22.12. | rien à brancher chez moi | — |

Relevé du bureau fait : 36 pages de mes modules, Geschäftsführung, 360, 390, 768, 1024, 1440, 1906, 22.12. contre la file réunie (222 vues de chaque côté). Ouvert : les profils propriétaires de mes modules (Unterkunft, Fahrgemeinschaft, Kraftstoff, Fuhrpark, Verwaltung, Material, QM, Administrator) à 6 largeurs ; le sombre remesuré sans transition ; les feuilles derrière un bouton qui enregistre ; Chat, cloches, recherche, Tutorial geste par geste.

Refaire le calcul : `compte4/reprise-1224/outils-coord2/inventaire/graph.py` (moins d'une minute).
