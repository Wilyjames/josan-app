# L'app du Mitarbeiter : le total (fenêtre MA-RECETTE)

État le 24.12., 06:57. MA-RECETTE n'écrit aucune correction. App montée, données inventées, clés de production (`CLES-PROD-1223-H96.tsv`). Banc : `scripts/ma-recette-1223/`, branche `c4/ma-recette-1223`.

**En une phrase : l'app du Mitarbeiter est BON pour l'envoi (`c4/h98-naechste-1224` @ 9e23fe3b6a8 réunie avec 1ff9a5fe8e3, 1e532b40440 et 155aaa89cd7, clés neuves allumées) ; K2, K3, K4 et T1 sont réparés et revus ; pas FINI : restent J1 à J8 (journée avec panne), D6, D7, D16, un vrai téléphone, les suites de tests, et la clé `netz:lese_bremse_1224` à voir au bureau.**

## Les verdicts de 19:45 à 23:00
| Sha | Quoi | Verdict | Joué |
|---|---|---|---|
| 15ca5eec40d | réunion du Mitarbeiter | BON | 180 vues, 17 gestes, 11 Feierabend, 15 lectures coupées |
| fc6e877d2fd, 936f54ffa1b, d65535c8e25 | MA-1, page Zwilling de h98 | BON | 180 vues, 17 gestes ; retours au Plan, à Stunden, à la conversation |
| 997b3f596a1 | MA-2 | BON | 180 vues, 17 gestes |
| 5cc9ffc76b7, cb1e4660b92 | MA-TELEFON, Zwilling du bureau | BON | fiches ouvertes une par une, Retour |
| 038ae7f68f5 | tête h98-konto, clé `zwilling:nach_planspiel_1223` | BON | 180 vues, 17 gestes |
| 038ae7f68f5 | la même, clé `josan:zwilling_eins_1223` allumée | **PAS BON pour le Mitarbeiter (S1)** | 180 vues, clé allumée puis éteinte |
| 732688279a4 | clé `ma:platz_1223` : l'information en bas | BON | 180 vues, 17 gestes ; Stunden de jour et de nuit, 01:30 compris |
| b414d6a07cd | écran d'ouverture : la Schicht du jour reste « Heute » jusqu'à minuit | BON | 13:30, 21:55, 23:50, 00:10, un jour sans Einsatz |
| 26f091771af | « Plan senden » | BON | avant et après |
| 5283fd8afe8 | réserve hors ligne après une mise à jour | BON | cinq cas |
| d35ac6bcf01 | Wochenplan : une saisie pendant une panne du serveur ne se perd plus | BON | 503, 504, rechargement, deux personnes, refus simulés, dix minutes |
| a12fb475a15 | cloche : le document qui empêche de travailler passe devant | BON | un, deux et trois avis, 360 et 1024 |
| ae89ad025e8 | « Neue Fahrt » du bureau dans Heute et dans la Schicht | BON | clé éteinte puis allumée |
| 2cccd3ca6e7 | Wochenplan : une saisie refusée revient à la valeur enregistrée ; le choix resté ouvert se dit après un rechargement | BON | trois refus simulés, « Meine behalten », « Die andere behalten » |
| 9d9190f2b09 | écran d'ouverture : la nuit en cours après minuit | BON | 00:10, 05:59, 06:00 |
| ad4a85e5b5a, 9ea24466f19 | MA-1 : Plan la nuit à 1440, Heute à 320, « Ist-Zeit eintragen » depuis la feuille du Zwilling | BON | avant et après pour la nuit ; pas les 180 vues |
| 1f61ff82422, fda4fdc78b3 | MA-1 : étiquette dans sa carte ; qui saisit SAP-Nr. et Share-ID | BON | 360, 320, 1440 ; pas les 180 vues |
| d03056d4a67 | MA-3, lot 8 réuni | BON | 180 vues, 17 gestes |
| 1e2113937c9 | conducteur absent | clé éteinte : BON. Clé allumée : **PAS BON (S2)** | trois accords, deux « → offen », une annulation |

### Ce qui reste PAS BON
| Nr. | Quoi | Chez qui | État |
|---|---|---|---|
| S1 | Avec `josan:zwilling_eins_1223` : « SiPo-Schein: abgelaufen » alors qu'il vaut jusqu'au 01.01.2027 ; carte « Morgen » au-dessus de « Feierabend » dès 16 h ; « alles bereit » alors qu'une réponse manque | S3-PROFILE, MA-1 | FAIT, revu sur 1ed1ed639a2 (180 vues, 17 gestes ; 01.01. et 02.01.2027 joués). La carte « Morgen » est revenue sous la Schicht : BON, revu sur e215c3ac999 |
| S2 | Conducteur absent, après « → offen » : le passager lit « Der Fahrer fährt doch » alors que rien n'est décidé | Z5 | FAIT, revu sur 974816fd340 (accord, offen, refus, offen, accord) |
| S4 | Carte « Lohn » : si la lecture des Abrechnungen tombe et que le mois est fermé, elle dit « Abrechnung noch nicht da » sans le savoir. Le reste de la carte est BON (66496e7ffc3), aucun montant | MA-1 | FAIT, revu sur 342767101ef |
| S5 | Pendant la lecture, « Was das Büro für dich macht » change de nombre jusqu'à trois fois (1, 2, 5) | MA-RECETTE | FAIT sur 0917fea9265, rejoué dans l'app ; relecture de MA-1 attendue |
| S6 | Pendant la lecture, Heute dit « Material bereit · Nichts eingetragen », puis montre du matériel | MA-RECETTE | FAIT sur 0917fea9265, rejoué dans l'app ; relecture de MA-1 attendue |
| S7 | Pendant la lecture, Heute dit « deine Schicht bleibt geplant », puis « sonst fällt deine Schicht weg » | MA-RECETTE | FAIT sur 0917fea9265, rejoué dans l'app ; relecture de MA-1 attendue |
| Do | Heute, « Dokumente » : liste vide et lecture refusée ou pas arrivée dit « Deine Dokumente sind gerade nicht zu sehen. » ; « Alles erledigt » seulement après une vraie lecture | MA-RECETTE | FAIT sur 1df828d520f, 36 lectures filmées et refus joué ; relecture de MA-1 attendue |
| S8 | Tanken, serveur lent : « 0,00 € · Kein offener Betrag · noch keine Buchung · Meine Anfragen 0 » avant toute lecture, à quelqu'un qui doit un Tankbeleg | MA-3 | FAIT, revu sur 885e6be9a55 |
| S9 | Tanken, lecture refusée : « Meine Woche » dit « Ausgezahlt 0,00 € · noch nichts ausgezahlt » | MA-3 | FAIT, revu sur 885e6be9a55 |
| S10 | Profil, lecture refusée : « Die Fahrgemeinschaften konnten nicht geladen werden », puis « Aktuell bist du in keiner bestätigten Fahrgemeinschaft. » | MA-3 | FAIT, revu sur 885e6be9a55 |
| S11 | Heute, le serveur refuse mais le réseau marche : la carte « Unterwegs » dit « Kein Netz » | MA-3 ou MA-1 | FAIT, revu sur 885e6be9a55 |
| S12 | Bureau, lecture refusée : Notation « ☆ Gerade ist nicht alles geladen. Hier kann etwas fehlen. (25) » et « NOTEN-ÜBERSICHT (0) » ; Fahrgemeinschaft « VORSCHLÄGE (0) » ; Lage « Diese Woche 0 » alors que le plan manque | MA-3 | FAIT, revu sur 885e6be9a55 |
| P0 | Plan en panne ou refusé : « Heute frei », « 0 Schichten », « 0:00 h » aux 6 personnes | MA-1 | FAIT, revu sur 2a87aac4644 et abad7f0c93c |
| P1 | Réponse vide du serveur : « Erneut laden » ne ramenait jamais le plan | MA-1 | FAIT, revu sur 8826b5b380a (6 personnes) |
| P2 | Personne sans Schicht, rouvert hors ligne : rien sur ce qui a été lu en dernier | MA-1 | FAIT, revu sur 8826b5b380a |
| P3 | App rouverte pendant une panne, avec une copie : 13 à 14 s de « WIRD GELADEN », environ 670 demandes | MA-3 | FAIT, revu sur 2e5df3133d6 : 5 s et 28 demandes avec `netz:lese_bremse_1224` ; clé à voir au bureau avant de l'allumer |
| K1 | Krank aujourd'hui : « Fahrgemeinschaft: Ich komme? » encore demandé | Z5 | FAIT, revu sur abad7f0c93c |
| K2 | Krank aujourd'hui : « Weitere Schichten in deiner Mappe » montre la Schicht de l'absence | Z5 | FAIT, revu sur 50f6a85e240 |
| K3 | Krank pendant une Schicht de nuit : la carte retirait la Schicht en cours et « Feierabend » | Z5 | FAIT, revu sur bc23edd9bd7 et 9e23fe3b6a8 |
| K4 | La nuit, le texte de la carte « Krank gemeldet » collait au bord gauche | Z5 | FAIT, revu sur 1e532b40440 à 360 |
| Z | « Zurück » ferme la feuille, la page reste ; une saisie n'est pas jetée sans question | MA-TELEFON | FAIT, 11 feuilles sur 11 sur abad7f0c93c |
| T1 | Brouillon : après « Abmelden », texte et photo d'une Krankmeldung restaient sur l'appareil | MA-TELEFON | FAIT, revu sur 1ff9a5fe8e3 ; « Abmelden » sans réseau pas joué |
| G1 | Stunden, Team, Dokumente : « 0:00 h », « Gesendet · 0 », « Noch keine Nachrichten » avant une vraie lecture | MA-1 | FAIT, revu sur 155aaa89cd7 |
| G2 | Maison toute neuve sans plan : « Dein Plan konnte gerade nicht geladen werden » | MA-1 | FAIT, revu sur 155aaa89cd7 ; la migration 20261223561000 doit être posée ; sans elle, l'app dit comme avant |
| OA | Compte sans fiche : quoi faire, et son mot de passe | ABNAHME-2 | FAIT, revu sur 4e27cdbde20 |
| G3 | Avant 5 h, Heute dit « Schöne Nacht », Stunden et Team « Guten Abend » à la même minute | MA-TELEFON | RÉPARÉ, rejoué le 24.12. (9e66eb15021), dans la file |
| U1 | Teilzeit préparée pour janvier : les congés de 2026 tombaient de 24 à 12 jours | A6 | FAIT avec `urlaub:vertrag_am_1224`, revu à 360 sur 98ae7fae3a1 (Stunden et Frag Josan) ; le report de fin d'année est jugé au bureau |
| G4 | Personne sans aucun Einsatz : « Vertrag 18,5 h/Woche » dès décembre pour un contrat qui commence en janvier | MA-TELEFON | RÉPARÉ, rejoué le 24.12. (9e66eb15021), dans la file |
| J1 | Tank, Beleg envoyé sans réseau : « Beleg erhalten · Dein Beleg wird geprüft. Du musst nichts tun. » alors qu'il est encore dans le téléphone | proposé : MA-3 | MANQUE, déjà en production |
| J2 | Fahrgemeinschaft, absage sans réseau : « Die Einsatzleitung organisiert neu. », sans « wartet auf Netz » | proposé : MA-1 | MANQUE, déjà en production |
| J3 | Feierabend arrivé en base mais réponse perdue : « wartet auf Netz » reste plus de 4 minutes, jusqu'au prochain retour de réseau | proposé : MA-TELEFON | MANQUE, déjà en production |
| J4 | Serveur en panne : Zeiten et Fahrgemeinschaft refusés avec une fausse raison (« dieses Profil darf … nicht ändern », « Monat ist geschlossen ») | proposé : MA-1 | MANQUE, déjà en production |
| J5 | Serveur en panne : Leistungsnachweis et Tankbeleg ne sont pas gardés ; l'écran montre le texte brut du serveur | proposé : MA-2, MA-3 | MANQUE, déjà en production |
| J6 | « Abmelden » avec un envoi en attente : la personne suivante voit « 1 wartet auf dein OK · Prüfen & senden » pour l'entrée d'une autre | proposé : MA-TELEFON | MANQUE, déjà en production |
| J7 | App rouverte pendant une longue panne : « Keine Verbindung zum Server » ne part pas seul (la clé `start_wiederholt_1223` existe, éteinte) | proposé : COORD4 | MANQUE, déjà en production |
| J8 | Urlaub et Vorschuss en attente : « liegt beim Büro » ou « wartet auf die Geschäftsführung » à côté de « wartet auf Netz » | proposé : MA-3 | MANQUE, déjà en production |
| AB | « Abmelden » avec un brouillon (texte et photo), avec et sans réseau | MA-TELEFON | FAIT, revu sur cd722aa4e0a : plus rien sur le téléphone |
| S3 | Wochenplan : le choix « Meine behalten / Die andere behalten » disparaît au rechargement | A1 | FAIT, revu sur 2cccd3ca6e7 |

## Les verdicts du soir
| Sha | Quoi | Verdict | Joué |
|---|---|---|---|
| 1d5b303d759 | tête du Mitarbeiter, D20 à D23 | BON | 180 vues, 17 gestes, lectures coupées une par une |
| 53d37a35920 | MA-3, « Schnell melden » | BON | 180 vues, gestes, les 27 fonctions comptées |
| 782ae638f47 | MA-3, D25 | corrigé | 360 et 1440 ; pas les 180 vues |
| 7938bf585e8 | MA-2, trois gestes sans réseau | BON pour ces gestes | Zeiten erfassen, Bautagebuch, Material ; pas les 180 vues |
| ddf6e4d22f1 | h98, clé `zwilling:nach_planspiel_1223` allumée | **PAS BON : page Zwilling** | 180 vues, 17 gestes sans erreur ; la page, bouton par bouton |
| f22dbf46ff9 | Z0, la page ouverte depuis Plan | corrigé ; page PAS ENCORE BON (D26 à D29) | 5 personnes à 390 ou 360, 1 à 1440, sans réseau |

### Petites branches pour la production
| Sha | Quoi | Verdict |
|---|---|---|
| 02170ef751b, 1b338e75485 | Feierabend sans réseau | BON |
| 6519a3b089f | l'app garde sa réserve après une mise à jour | BON ; reste : réseau coupé dans les 8 s après la mise à jour |
| 7bf530fc44f | personne qui part | BON |
| 5a819c70445 | « wartet auf Netz » sous des messages déjà partis | BON, 360 et 1440 |
| a3c2c1ebe2a | conducteur absent | clé éteinte : BON. Clé allumée : **PAS BON**, confirmer, rouvrir, confirmer de nouveau : aucune cloche, mais l'écran dit le contraire |

## Les verdicts de l'après-midi
| Sha | Quoi | Verdict | Joué |
|---|---|---|---|
| 128bb9fb1a7 | tête du Mitarbeiter | BON | 180 vues claires, 90 sombres, 45 en couché sombre, 45 à 768 ; 17 gestes ; 1 444 essais de boutons à 360 |
| fb899a1099f | quatrième sha de la tête | **PAS ENCORE BON : D20 depuis Plan** | 180 vues, 17 gestes, 11 variantes du Feierabend, 15 lectures coupées une par une |
| 17da3323127 | MA-TELEFON réuni dans h97a | BON (sans fb899a1099f ni MA-3) | 180 vues, 17 gestes, 41 gestes sans réseau, 8 avec réseau affiché mais mort |
| 0dde0bdb682 | MA-3 réuni dans h97 | BON pour le Mitarbeiter | 180 vues, 17 gestes |
| 5aeddfe5f8d | troisième sha de la tête | **PAS ENCORE BON : D20** | 180 vues, 17 gestes, 15 lectures coupées une par une, Abmelden, Feierabend deux fois vite |
| 37d1325646d | MA-2 : Nachweise, Dokumente, Zeiten | BON | 180 vues, 17 gestes, LN refusé sans raison |
| 7ab489a46aa | app entière, avec MA-3 1dda2986cdd | BON pour le Mitarbeiter | 180 vues, 17 gestes |
| 803007aa326 | MA-TELEFON | BON | 180 vues, 17 gestes, 8 gestes sans réseau |
| d295b78c0cc | MA-TELEFON, suite | BON hors ligne ; D24 reste | gestes sans réseau seulement |

- **Sans réseau :** les boutons qui écrivent ont été joués un par un sur 4cb994bd671, les corrections d'après sur 803007aa326 et d295b78c0cc : ce que l'app dit garder arrive en base au retour. **Correction :** « la photo du Leistungsnachweis se perd » était une erreur de mon banc, qui n'avait pas la réserve hors ligne du téléphone.
- **Vitesse** (téléphone simulé : processeur quatre fois plus lent, 4G) : première ouverture 7,0 s, réouverture 3,2 à 3,4 s, changement d'onglet sous 2 s. Le but des 3 s n'est pas atteint à l'ouverture. La production est au même niveau.
- **Pas fait :** vrai téléphone ; suites de tests du dépôt.

## Le tour « avant »
- Cinq personnes : Schicht aujourd'hui ; aucune Schicht cette semaine ; nuit avec Unterkunft ; conducteur avec véhicule et Tank ; compte neuf.
- 180 vues à 360, 390, 1024 et 1440 : 0 erreur de page, 0 page trop large, 1 refus du serveur par personne et par largeur (D1).
- 1 443 essais de boutons et de champs à 360, sans autre refus du serveur. Les gestes ne sont pas encore joués à 390, 1024 et 1440.

## Premier verdict sur la tête réunie : BON, `c4/ma-tete-1223b` @ 17775954119 (base 309f79cdf0e)
- 180 vues (cinq personnes, 360, 390, 1024, 1440), comparées à la base : 0 refus du serveur (avant 20), 0 erreur de page, aucune page trop large.
- 17 gestes rejoués à 360 : tous bons, « Vor Ort » compris (le seul PAS BON du matin).
- « Ich bin vor Ort » dit sans réseau à 13:14:24, arrivé à 13:14:48 : la base garde 13:14:24. **La migration 20261223560000 doit être posée avant l'app** ; l'app sans elle n'a pas été essayée.
- « Kann nicht » sans réseau : « wartet auf Netz », « ruf bitte an », puis l'absence part seule.
- Tous les boutons un par un, feuilles comprises : 1 414 essais à 360, 1 463 à 1440. 0 plantage, 0 erreur de page, 1 refus attendu et expliqué à l'écran (« Feierabend » avant « Vor Ort »).
- Pas couvert ici : les suites de tests du dépôt, et les boutons à 390 et 1024.

## Verdicts par lot, le matin, avant et après, mêmes gestes à 360
| Lot | Point | Avant | Après | Verdict |
|---|---|---|---|---|
| MA-1 @ b0fb348bb10 | Ouvrir Heute | refus 403 | aucun refus | BON |
| | Présence déjà notée au Plan | Heute et Team redemandent | « Vor Ort seit 11:03 », « Vor Ort gemeldet » | **PAS BON en entier** : plus bas dans Heute, la même Schicht dit encore « noch nicht vor Ort gemeldet » |
| | Schichten des semaines suivantes | chiffre rouge sans explication | « KW 53: 4 Schichten warten auf deine Antwort » | BON ; la pastille dit 4, les deux lignes font 8 (elle ne compte pas KW 1) |
| | Schicht refusée | « abgelehnt » | « Du hast abgelehnt. Die Einsatzleitung plant um. » | BON |
| | « Kann nicht » | plus aucune trace en revenant | « Absage gemeldet 12:23 » reste | BON |
| | Pièce valable encore 9 jours | « ist abgelaufen » | « läuft bald ab » | BON |
| | « Treffpunkt: Treffpunkt … » | deux fois le mot | une fois | BON |
| MA-2 @ ad2eb54d182 | Ouvrir Heute | refus 403 | aucun refus | BON |
| | Heure déclarée, lue dans Stunden | « Ist fehlt », alors que le Plan dit « wird geprüft » | « wird geprüft » partout | BON |
| | LN pendant la Schicht | « fehlt » | « nach der Schicht » | BON |
| | LN en photo | le téléphone ne propose que le PDF | « Foto oder PDF », photo envoyée | BON |
| | Liste des LN (88 acceptés) | 49 463 de haut | 7 538, puis « Alle zeigen (88) » | BON |
| | Un fichier .txt comme Nachweis | accepté | « Bitte ein Foto oder ein PDF auswählen. » | BON |
| | Bautagebuch du Sakra | pas de bouton | bouton et feuille ; enregistrer pas essayé | BON |
| | Pièce valable encore 9 jours | « ist abgelaufen » | « läuft bald ab » | BON |
| MA-3 @ a14846c274f | « Speichern » sans changement | rien ne se passe | « Nichts geändert — es ist schon so gespeichert. » | BON |
| | Suche « Lohn », « Urlaub », « Unterkunft » | « Nichts gefunden. » | l'écran est trouvé | BON |
| | Vorschuss envoyé | « Noch keine Anträge. » | la demande est dans la liste | BON |

Le tour des 180 vues a été refait sur les trois lots, sans régression vue : aucune erreur de page, aucune page trop large. Bancs rejoués ici sur les premiers commits : MA-1 13 verts (de35fc94cb9), MA-2 16 verts (821cf1db41d).

**Deuxième passage, 12:36.** RECETTE a signalé que le banc commun écrivait la cloche dans l'ancien magasin : un refus ne se serait pas vu. Banc corrigé, mêmes gestes rejoués sur la production, MA-1 @ 4c0edfec7ec, MA-2 @ 29a0c612be0 et MA-3 : tous les verdicts tiennent, aucun nouveau refus. Les 180 vues et les essais de boutons, eux, datent d'avant cette correction.

**Ne pas prendre MA-2 @ d462826b148 :** d'après MA-2, le Plan y tombe à partir de 1024 ; corrigé dans 29a0c612be0. La production et ad2eb54d182 ne sont pas touchés.

**Pas rejoués :** les autres points de ces lots (Panne, Push, Unterkunft, Tutorial, nuit après minuit, Dokumente am anderen Kasten, Übergabe, PSA signée), et les points nouveaux des commits arrivés depuis (« Ich komme? » du conducteur, raison d'une Ist refusée, 8-h-Minimum, mes accidents déclarés). MA-TELEFON et MA-CSS : pas encore rejoués par cette fenêtre.

## Défauts trouvés ici
| # | Défaut | Pour | État |
|---|---|---|---|
| D1 | Refus 403 à chaque ouverture de Heute | MA-1, MA-2 | FAIT, revu sur la tête |
| D2 | Heute se contredit sur « vor Ort » | MA-1 | FAIT, revu sur la tête |
| D3 | « Kann nicht » offert sur une Schicht passée | MA-1 | FAIT, revu sur la tête |
| D4 | « vor Ort seit … · Anwesenheit noch nicht gemeldet » | MA-1 | FAIT, revu sur la tête |
| D5 | Bas des écrans à 360 : la phrase de Josan est coupée | CSS-TELEFON | FAIT, revu sur 7ab489a46aa |
| D6 | Mots techniques : « (NotFoundError) », « (kein_schluessel) », « Eigentum der Maßnahme nicht gelesen » | MA-2, MA-3 | le micro : FAIT ; les deux autres mots à revoir |
| D7 | Deux personnes écrivent en même temps : « Benachrichtigung nicht gesendet » | MA-1 | MANQUE : vu une fois, pas reproduit |
| D8 | Bautagebuch : « Frost » dépasse à 360 | CSS-TELEFON | FAIT, revu sur la tête |
| D9 | Un passager se retire : le conducteur lit « Fahrgemeinschaft geändert … am 2026-12-24 », jamais que le passager ne vient pas. En production, le jour est même faux (le 21) | MA-1 | FAIT, revu sur la tête |
| D10 | Heute : le Zwilling passe au lendemain 6 heures après le début, deux heures avant la fin d'une Schicht de 8 heures | MA-1 | FAIT, revu sur la tête |
| D11 | « 2 Nachweise erneuern » pour un seul SiPo-Schein ; se voit l'après-midi | MA-1 | FAIT, revu sur la tête |
| D12 | « Verlust melden » n'est que dans l'ancien écran Material, visible seulement après avoir commencé un retour | MA-2 | FAIT, revu sur la tête |
| D13 | Checkliste ouverte : le mot « TEMPLATE_LEER » | MA-2 | FAIT, revu sur 7ab489a46aa |
| D14 | Checkliste : « Bauüberwacher unterschreiben lassen » offert alors que le document n'a pas de place pour lui | MA-2 | FAIT, revu sur 7ab489a46aa |
| D15 | Meine Lohnabrechnungen à 360 : « November 2026 » en six lignes | CSS-TELEFON | FAIT, revu sur 7ab489a46aa |
| D16 | Coupés à 360 : la date dans « Termin erstellen », « AL-LES » dans la remise de Material, le micro hors de son rond | CSS-TELEFON | « ALLES » et le micro : FAIT, revus sur 7ab489a46aa ; la date de « Termin erstellen » n'est pas revue |
| D17 | Fil de Baustelle vide : la phrase finit par deux points, « 25.12.. » | MA-3 | FAIT, revu sur la tête |
| D18 | Team ouvert en premier dit « Ich bin da » à quelqu'un déjà signalé présent ; juste après un passage par Plan ou Heute | MA-1 | FAIT, revu sur la tête |
| D19 | Feierabend refusé quand l'équipe avait noté l'arrivée | MA-1 | FAIT, revu sur 5aeddfe5f8d avec réseau ; sans réseau, voir D20 |
| **D20** | Même geste sans réseau : la fin de travail se perd (en production, l'écran dit « ✓ » et la base refuse) | MA-1 | FAIT, revu sur 1d5b303d759 |
| D21 | Seule la semaine en cours n'est pas lue : le Plan s'ouvre sur KW 29, en juillet | MA-1 | FAIT, revu sur fb899a1099f |
| D22 | Les confirmations ne sont pas lues : des Schichten confirmées redeviennent « offen » avec « Ablehnen » ; Stunden dit « 0:00 h, alles erfasst ». Seul le bandeau général « Nicht alles geladen » prévient | MA-1 | FAIT, revu sur 1d5b303d759 |
| D23 | La clôture du mois n'est pas lue : « Dezember 2026 · abgeschlossen », et « Jetzt nachtragen » disparaît | MA-1 | FAIT, revu sur fb899a1099f |
| D24 | Réseau affiché mais mort : Krankmeldung et absence arrivent, mais la cloche au bureau, « Vor Ort » au serveur et la photo de profil attendent la réouverture de l'app | MA-TELEFON | FAIT, revu sur 17da3323127 |
| D25 | Team montre les chats à la place du formulaire, qui se ferme | MA-3 | FAIT, revu sur 782ae638f47 |
| D26 | Zwilling neu : « Fahrgemeinschaft: Ich komme? » arrive sur « Meine Verfügbarkeit » | Z0 | FAIT, revu sur fc6e877d2fd |
| D27 | Zwilling neu : « Mehr dazu » ne montre que des « nicht eingetragen » | Z0 | FAIT, revu sur fc6e877d2fd |
| D28 | Zwilling neu : « Nichts in Arbeit, soweit gelesen. » alors que tout ce qui est affiché est lu | Z0 | FAIT, revu sur fc6e877d2fd |
| D29 | Zwilling neu : ouvert depuis Plan puis fermé, on se retrouve sur Heute | Z0 | FAIT, revu sur d65535c8e25 |
| D30 | « Ist-Zeit eintragen » d'un jour de la semaine passée ouvre le Plan de cette semaine | MA-1 | FAIT, revu sur 936f54ffa1b |

**À revérifier :** « Datei nicht gefunden » en ouvrant un Tankbeleg. Mes données d'essai n'avaient pas de vrai envoi ; pas compté comme défaut.

## Images pour le Chef
`ma-1223/planche-360-avant-apres.jpg` : cinq corrections, avant en haut, après en bas, données inventées.
`ma-1223/planche-tete-360-avant-apres.jpg` : cinq corrections sur la tête réunie 17775954119, données inventées.

## Comparaison avec les tableaux des fenêtres (13:25)
Un écran nommé ici n'a pas de ligne dans le tableau de sa fenêtre. Je l'ai ouvert, mais elle ne l'a pas jugé sur ses largeurs.
- **MA-1 :** Neues Passwort, Kein Netz à l'ouverture, Ersteinrichtung (deux étapes), les feuilles de Heute (Kontakte, Hinweise, Arbeit & Sicherung, Dokumente, Material), Schicht retirée (sa ligne dit « pas essayé »), Team › Gesendet, Sakra-Kanal, Schwarzes Brett.
- **MA-3 :** Stellungnahme, Erklärung zur Qualität, date du Gespräch, Sonstiger Antrag, Tank › Mein Konto et Chat Kraftstoff, Umfrage et Termin dans un fil, Vollbild, Deine Lage, Mein digitaler Zwilling, Frag Josan. Lignes « Sprache » et « App installieren » : l'app n'est qu'en allemand ; la page d'installation s'ouvre.
- **MA-2 :** pas encore de tableau sur le bus.

## La liste des écrans, tirée du code
« FAIT » veut dire : ouvert au moins une fois ici, à 360 ; ni toutes les largeurs, ni les quatre personnes. Les 36 derniers ont été ouverts après le tour « avant », sur la répétition 6e64e5631b2 ou sur la tête.
Changé depuis 12:45 : Verbandbuch et Tagesbericht retirés (écrans du bureau), les langues aussi (l'app n'est plus qu'en allemand) ; les deux feuilles de « + Antrag » ajoutées.

**102 écrans et fenêtres ; 102 ouverts, 0 MANQUE.**

| Fenêtre | Total | Ouverts | MANQUE |
|---|---|---|---|
| MA-1 | 30 | 30 | 0 |
| MA-2 | 26 | 26 | 0 |
| MA-3 | 46 | 46 | 0 |

| Pour | Écran ou fenêtre | Dans le code | Ouvert |
|---|---|---|---|
| MA-1 | Anmeldung | `AuthGate.jsx` | FAIT |
| MA-1 | Passwort vergessen | `AuthGate.jsx` | FAIT |
| MA-1 | Neues Passwort (lien reçu) | `AuthGate.jsx` | FAIT |
| MA-1 | Kein Netz à l'ouverture | `AuthGate.jsx` | FAIT |
| MA-1 | Première ouverture (coque) | `ma/MaSchlank.jsx` | FAIT |
| MA-1 | Ersteinrichtung, étape 1 | `App.jsx FirstLogin` | FAIT |
| MA-1 | Ersteinrichtung, étape 2 | `App.jsx FirstLogin` | FAIT |
| MA-1 | Heute | `MaHeute.jsx` | FAIT |
| MA-1 | Heute › Kontakte | `MaHeute.jsx` | FAIT |
| MA-1 | Heute › Hinweise | `MaHeute.jsx` | FAIT |
| MA-1 | Heute › Arbeit & Sicherung | `MaHeute.jsx` | FAIT |
| MA-1 | Heute › Dokumente | `MaHeute.jsx` | FAIT |
| MA-1 | Heute › Material | `MaHeute.jsx` | FAIT |
| MA-1 | Heute › Abweichung melden | `MaAbweichungMelden` | FAIT |
| MA-1 | Plan, semaine | `Plan.jsx` | FAIT |
| MA-1 | Plan › Schicht ouverte | `Plan.jsx` | FAIT |
| MA-1 | Schicht › Problem melden | `Plan.jsx` | FAIT |
| MA-1 | Schicht › Kann nicht | `planGesten.js` | FAIT |
| MA-1 | Schicht › Ablehnen, avec raison | `planGesten.js` | FAIT |
| MA-1 | Schicht › Nicht mitfahren | `planGesten.js` | FAIT |
| MA-1 | Schicht › Problem der Fahrt | `planGesten.js` | FAIT |
| MA-1 | Plan › Notfall | `Plan.jsx` | FAIT |
| MA-1 | Entzogene Schichten | `EntzogeneSchichten.jsx` | FAIT |
| MA-1 | Demande d'Ersatz reçue | `MaPlan / cloche` | FAIT |
| MA-1 | Team › Chats | `TeamChats.jsx` | FAIT |
| MA-1 | Team › Für dich | `TeamFuerDich.jsx` | FAIT |
| MA-1 | Team › Gesendet | `TeamGesendet.jsx` | FAIT |
| MA-1 | Team › Gruppe d'une Baustelle | `TeamGruppe.jsx` | FAIT |
| MA-1 | Team › Sakra-Kanal | `TeamSakra.jsx` | FAIT |
| MA-1 | Team › Schwarzes Brett | `TeamBrett.jsx` | FAIT |
| MA-2 | Stunden | `Stunden.jsx` | FAIT |
| MA-2 | Stunden › Tag | `Stunden.jsx` | FAIT |
| MA-2 | Stunden › Welche Wochen? | `Stunden.jsx` | FAIT |
| MA-2 | Stunden › Tag nachmelden | `Stunden.jsx` | FAIT |
| MA-2 | Stunden › Reklamieren | `Stunden.jsx` | FAIT |
| MA-2 | Schicht › Zeiten erfassen | `Plan.jsx` | FAIT |
| MA-2 | Schicht › équipe du Sakra, anwesend/abwesend | `Plan.jsx` | FAIT |
| MA-2 | Schicht › Bautagebuch | `BautagebuchEintrag.jsx` | FAIT |
| MA-2 | LN › hochladen | `Plan.jsx` | FAIT |
| MA-2 | LN › ma liste (Sakra) | `SakraLnSuivi.jsx` | FAIT |
| MA-2 | Document ouvert, lire et signer | `MaDokument` | FAIT |
| MA-2 | Checkliste | `SakraMappe` | FAIT |
| MA-2 | PSA › liste de la Schicht | `Plan.jsx` | FAIT |
| MA-2 | PSA › Ausgabe unterschreiben | `PsaAusgabeUnterschreiben.jsx` | FAIT |
| MA-2 | Meine Unterschriften | `MeineUnterschriften.jsx` | FAIT |
| MA-2 | Material | `MaterialMa.jsx` | FAIT |
| MA-2 | Material › Scannen | `MaterialScan.jsx` | FAIT |
| MA-2 | Material › nach Baustelle | `MaterialBlattBs.jsx` | FAIT |
| MA-2 | Material › in Prüfung | `MaterialBlattPr.jsx` | FAIT |
| MA-2 | Material › photo du retour | `MaterialBlattFoto.jsx` | FAIT |
| MA-2 | Material › Übergabe | `MaterialBlattUebergabe.jsx` | FAIT |
| MA-2 | Material › Verlust melden | `VerlustMaMelden.jsx` | FAIT |
| MA-2 | Arbeitsunfall melden | `ArbeitsunfallMelden.jsx` | FAIT |
| MA-2 | Qualifikationen, Nachweis ajouté | `ProfilMaquette.jsx` | FAIT |
| MA-2 | Nachweis entfernen | `ProfilMaquette.jsx` | FAIT |
| MA-3 | Anträge | `MaAntraege` | FAIT |
| MA-3 | Urlaub | `AntragModal` | FAIT |
| MA-3 | Urlaub ändern | `MaUrlaubAenderung.jsx` | FAIT |
| MA-3 | Antrag zurückziehen | `MaAntragZurueckziehen.jsx` | FAIT |
| MA-3 | Krankmeldung | `MaC2Einreichen.jsx` | FAIT |
| MA-3 | AU nachreichen | `MaAuNachreichen.jsx` | FAIT |
| MA-3 | Gespräch | `MaC2Einreichen.jsx` | FAIT |
| MA-3 | Gespräch, dates proposées | `GespraechTerminMaZeile.jsx` | FAIT |
| MA-3 | Sonstiger Antrag | `MaC2Einreichen.jsx` | FAIT |
| MA-3 | Vorschuss | `MaSonstigeAntraege.jsx` | FAIT |
| MA-3 | Schicht-Tausch | `MaSonstigeAntraege.jsx` | FAIT |
| MA-3 | Check-in depuis Anträge | `MaSonstigeAntraege.jsx` | FAIT |
| MA-3 | Stellungnahme | `MaStellungnahme` | FAIT |
| MA-3 | Erklärung zur Qualität | `MaNkErklaerungen` | FAIT |
| MA-3 | Tank | `TankMa.jsx` | FAIT |
| MA-3 | Tank › Neue Anfrage | `TankBlattNeu.jsx` | FAIT |
| MA-3 | Tank › Ohne Anfrage getankt | `TankNachtraeglich.jsx` | FAIT |
| MA-3 | Tank › Mein Konto | `TankBlattKonto.jsx` | FAIT |
| MA-3 | Tank › Detail d'une demande | `TankBlattDetail.jsx` | FAIT |
| MA-3 | Tank › Beleg senden | `TankBlattBeleg.jsx` | FAIT |
| MA-3 | Tank › Chat Kraftstoff | `TankBlattFil.jsx` | FAIT |
| MA-3 | Tank › Beleg ouvert | `TankBelegAkte.jsx` | FAIT |
| MA-3 | Profil | `ProfilMaquette.jsx` | FAIT |
| MA-3 | Lohnabrechnung ouvrir, télécharger | `ProfilMaquette.jsx` | FAIT |
| MA-3 | Meine Dokumente, ouvrir | `meineDokumente.js` | FAIT |
| MA-3 | Unterkunft | `ProfilMaquette.jsx` | FAIT |
| MA-3 | Fahrgemeinschaft | `ProfilMaquette.jsx` | FAIT |
| MA-3 | Fahrzeug › Übernahme et Rückgabe | `FahrzeugProtokollSheet` | FAIT |
| MA-3 | Fahrzeug › Schaden melden | `ProfilMaquette.jsx` | FAIT |
| MA-3 | Fil avec une Abteilung | `TeamFil.jsx` | FAIT |
| MA-3 | Dispo-Faden | `DispoFaden.jsx` | FAIT |
| MA-3 | Neue Nachricht | `NeuNachrichtBlatt.jsx` | FAIT |
| MA-3 | Fil › Sprachnachricht | `SpracheAufnahme` | FAIT |
| MA-3 | Fil › pièce jointe ouverte | `DateiVorschau` | FAIT |
| MA-3 | Team › « + Antrag » : Anträge & Belege | `AntraegeKnopf.jsx` | FAIT |
| MA-2 | Team › « + Antrag » › Problem melden, choix | `AntraegeKnopf.jsx` | FAIT |
| MA-3 | Umfrage et Termin dans un fil | `ChatUmfrage, ChatTermin` | FAIT |
| MA-3 | Vollbild | `TeamVollbild.jsx` | FAIT |
| MA-3 | Benachrichtigungen (cloche) | `NotificationBell.jsx` | FAIT |
| MA-3 | Push aktivieren | `pwa/` | FAIT |
| MA-3 | Menü du nom | `MaKopfTor.jsx` | FAIT |
| MA-3 | Deine Lage | `MaKopfTor.jsx` | FAIT |
| MA-3 | Mein digitaler Zwilling | `ZwillingMaAnsicht.jsx` | FAIT |
| MA-3 | Frag Josan | `AssistentFrage` | FAIT |
| MA-3 | Suchen | `MaC2Suche.jsx` | FAIT |
| MA-3 | Tutorial de la page | `SeitenFuehrung.jsx` | FAIT |
| MA-3 | Installation de l'app | `pwa/` | FAIT |
