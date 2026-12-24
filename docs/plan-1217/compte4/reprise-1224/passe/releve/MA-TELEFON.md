# MA-TELEFON · tout le passé, relevé dans GitHub · 24.12.2026

Première trace 23.12. 09:50, dernière 24.12. 10:07. 157 travaux de code : 146 en ligne dans h176, 0 en ligne sous un autre numéro, 11 pas en ligne. 15 réunions de versions, 46 écrits sur le bus.

À lire avec `../MA-TELEFON.md` : mission, ce qui était en cours à 10:01, le prochain pas, les pièges, ce que la fenêtre attendait.

Comment lire : « en ligne » = contenu dans la production h176 (2cb1d990d49) ; « repris » = même changement posé sous un autre numéro ; « pas en ligne » ne veut pas dire « à poser » : la page de la fenêtre et `FILE-LOTS-1224.md` disent ce qui est remplacé.

## Ses branches, dernier état
| Dernier travail | Branche | sha | État |
|---|---|---|---|
| 23.12. 13:42 | c4/ma-tete-1223b-1 | 52ddd5bb597 | en ligne |
| 23.12. 15:24 | c4/app-ma-1223 | 6f7204a82f8 | en ligne |
| 23.12. 17:36 | c4/app-ma-1223c | 829b16a1689 | en ligne |
| 23.12. 17:44 | c4/app-ma-z4-1223 | 71d20a8d5a8 | pas en ligne, pas dans la file |
| 23.12. 17:50 | c4/fix-reserve-app-1223 | 6519a3b089f | en ligne |
| 23.12. 18:00 | c4/app-ma-1223d | 9b8e989f521 | en ligne |
| 23.12. 18:36 | c4/fix-wartet-netz-1223 | 5a819c70445 | en ligne |
| 23.12. 18:46 | c4/app-ma-tete-1223 | 879238b513c | en ligne |
| 23.12. 18:46 | c4/fix-schale-1223 | 5283fd8afe8 | en ligne |
| 23.12. 19:55 | c4/app-ma-punkte-1223 | 5cc9ffc76b7 | en ligne |
| 23.12. 20:55 | c4/fix-dokument-blockiert-1223 | a12fb475a15 | en ligne |
| 23.12. 20:56 | c4/app-dokument-blockiert-1223 | 8c2f63ab594 | en ligne |
| 23.12. 21:20 | c4/h98-einsatz-reste-1223 | cb1e4660b92 | en ligne |
| 23.12. 21:27 | c4/ma-platz-ecrans-1223 | 732688279a4 | en ligne |
| 23.12. 22:09 | c4/fix-prognose-quelle-1223 | 128e77f5ca7 | en ligne |
| 23.12. 22:10 | c4/app-prognose-quelle-1223 | 90c8352dd4e | en ligne |
| 23.12. 22:36 | c4/fix-panne-1223 | 0079ed48e15 | en ligne |
| 23.12. 22:40 | c4/app-panne-1223 | 5cee64ecc1a | en ligne |
| 23.12. 23:02 | c4/fix-nachweis-1223 | be7c3bd515f | en ligne |
| 24.12. 00:04 | c4/rouges-2-1223 | de1d0f1288b | en ligne |
| 24.12. 01:02 | c4/pont-h98-h99-1223 | 1238024e5fc | pas en ligne, pas dans la file |
| 24.12. 01:26 | c4/ma-dunkel-1223 | 6fe99976030 | en ligne |
| 24.12. 02:41 | c4/h98-zurueck-1224 | 4991dd205b3 | en ligne |
| 24.12. 03:27 | c4/h98-listen-ma-1224 | 16652d25446 | en ligne |
| 24.12. 04:27 | c4/h98-entwurf-weg-1224 | 1ff9a5fe8e3 | en ligne |
| 24.12. 04:28 | c4/h98-ma-morgen-1224 | 2413e93d5db | en ligne |
| 24.12. 06:51 | c4/h98-ma-abend-1224 | 21aa09a3b16 | en ligne |
| 24.12. 07:09 | c4/h98-ma-reste-1224 | f44706a2f92 | pas en ligne, pas dans la file |
| 24.12. 07:23 | c4/h98-ma-zone-1224 | bb675646ca2 | pas en ligne, pas dans la file |
| 24.12. 09:29 | c4/ma-initialen-1224 | a8b3d83c40d | inscrit dans FILE-LOTS |
| 24.12. 09:57 | c4/ma-schlange-1224 | af8899afe1f | pas en ligne, pas dans la file |

## Tout ce qu’elle a fait, dans l’ordre
| Quand | sha | État | Quoi |
|---|---|---|---|
| 23.12. 09:50 | 144ea19eeb9 | en ligne | fix(file hors ligne): une saisie faite sans réseau sur un dossier jamais lu s'ajoute, ne retire rien et n'est plus refusée |
| 23.12. 10:10 | a825d49a23c | en ligne | fix(Mitarbeiter sans réseau): le geste se voit, attend et le dit ; « Zurück » reste visible |
| 23.12. 10:16 | 7d360e142c8 | en ligne | test(file hors ligne): la coupure au milieu de l'envoi rejouée après la lecture manquée |
| 23.12. 10:28 | df1a47cb0a2 | en ligne | fix(Tank et Material du Mitarbeiter sans réseau): la demande dit « wartet auf Netz », la feuille reste sous le bandeau, la Schicht choisie se voit |
| 23.12. 10:42 | 5c601213adc | en ligne | fix(écran dont la feuille CSS manque): « Keine Verbindung » au lieu de « Admin informieren » ; netzOderWeiter dans son fichier |
| 23.12. 10:47 | 0a97c4071d3 | en ligne | fix(en-tête du Mitarbeiter): le salut tient sur une ligne, le titre de l'écran se lit d'abord ; guillemets allemands dans Tank |
| 23.12. 10:55 | 126915fecb9 | en ligne | fix(fil Disposition du Mitarbeiter): il s'ouvre sur le dernier message et suit celui qu'on écrit |
| 23.12. 10:55 | d6659022312 | en ligne | feat(Mitarbeiter, réseau annoncé mais mort): « Netz antwortet nicht », la saisie est gardée et on le dit (clé ma:netz_stumm_1223, éteinte) |
| 23.12. 10:59 | 71522c517d4 | en ligne | fix(Leistungsnachweise du Mitarbeiter à 360): le nom de la Baustelle ne s'écrit plus lettre par lettre à côté d'un long nom de fichier |
| 23.12. 11:06 | af9662e08e6 | en ligne | fix(salut du Mitarbeiter): le même mot sur tous les écrans, à l'heure de Berlin |
| 23.12. 11:06 | ef53e0a2a04 | en ligne | fix(onglets du Mitarbeiter): chaque onglet s'ouvre en haut, plus à la hauteur de l'écran d'avant |
| 23.12. 11:06 | faaba13460c | en ligne | fix(Vorschuss et Tausch sans réseau): « wartet auf Netz » au lieu de « beantragt » tant que la demande est dans le téléphone |
| 23.12. 11:16 | 026d748e458 | en ligne | fix(MA-TELEFON, gardes du dépôt): lignes d'App.jsx nommées, style du bandeau dans son fichier, « an … » de la Krankmeldung rendu, « Guten Tag » dès 11 h |
| 23.12. 11:28 | 18176943c37 | en ligne | fix(Profil du Mitarbeiter): PSA sans réseau dit la vérité, la croix du protocole de véhicule se voit ; gardes d'App.jsx complétées |
| 23.12. 11:30 | a1a94b4f3f4 | en ligne | test(gardes d'App.jsx): les cinq compléments de MA-TELEFON comptés dans la liste commune |
| 23.12. 11:38 | b115844bd9d | en ligne | fix(confirmations du Mitarbeiter sans réseau): Notfall-Standort, Kann nicht, Abweichung, Erklärung, Beleg, Fahrzeug-Anfrage ne disent plus « gesendet » quand rien n'est parti |
| 23.12. 12:06 | 6cc5ff963aa | en ligne | test(titel-normal): les lignes de MA-TELEFON dans ProfilMaquette nommées |
| 23.12. 12:12 | 7525cca0952 | en ligne | test(t36): la ligne de MA-TELEFON dans MaPlan nommée |
| 23.12. 12:12 | 8d93c374328 | en ligne | fix(ma-notfall): la réponse s'affiche dans la feuille, le bouton 112 n'est plus couvert |
| 23.12. 12:17 | 732c2bc1487 | en ligne | fix(lesefehler): « konnte nicht geladen werden » relit seul quand le réseau revient |
| 23.12. 12:27 | b6aa4f8840f | en ligne | fix(ma-ln): « wartet auf Netz » au lieu de « Eingereicht » et « danke » |
| 23.12. 12:27 | d8670905cc1 | en ligne | fix(ma-ln): la demande « LN senden » se ferme aussi après un dépôt sans réseau |
| 23.12. 12:27 | 38bc089dbd1 | en ligne | fix(ma-ln): photo du Leistungsnachweis sans réseau gardée, plus refusée — jspdf et la file des photos dans la réserve |
| 23.12. 12:28 | 6f85414dc95 | en ligne | chore(echtzeit): carte régénérée (ln:anforderung_nachholen) |
| 23.12. 12:35 | 8117aa65033 | en ligne | fix(ma-datum): Arbeitsunfall et Tag nachmelden — la date n'est plus écrite deux fois l'une sur l'autre |
| 23.12. 12:35 | fbaae7af9ef | en ligne | fix(ma-schaden): Schaden / Unfall melden sans réseau attend sur le téléphone, avec la photo, et part tout seul |
| 23.12. 12:46 | 6386ada84c5 | en ligne | fix(ma-chat): la bulle dit « wartet auf Netz » tant que le message est sur le téléphone |
| 23.12. 12:46 | 6214252fcef | en ligne | fix(ma-chat): écrire à « Alle Mitarbeiter » ou à un groupe sans réseau attend et part tout seul (file commune lib/warteliste.js) |
| 23.12. 12:53 | 420a3627010 | en ligne | fix(file hors ligne): le chemin des dossiers déjà lus reste au pas près celui d'avant |
| 23.12. 12:58 | f37676075ce | en ligne | fix(diagnostic): les trois files hors ligne du MA sont connues du contrôle des clés |
| 23.12. 13:11 | 80fd2c74d67 | en ligne | fix(hors ligne): une lecture rendue par le téléphone pendant une coupure est refaite au retour du réseau |
| 23.12. 13:18 | 2812d9b5db5 | en ligne | feat(hors ligne): au retour du réseau, l'écran relit ce qui a changé pendant la coupure (clé netz:wieder_lesen_1223, AUS) |
| 23.12. 13:19 | 0c93a0bf6bc | en ligne | test(hors ligne): les trois compléments d'App.jsx sont dans la liste fermée |
| 23.12. 13:27 | 3eed7b350e6 | en ligne | fix(hors ligne): la relecture au retour vit dans data/spiegelLesung.js, « wartet auf Netz » ne redessine plus au montage |
| 23.12. 13:28 | 74e51b5a730 | en ligne | chore(hors ligne): lint des deux fichiers neufs |
| 23.12. 13:29 | ae38097d9ff | en ligne | chore(quellen): le registre maxalter suit la ligne ajoutée à echtzeitKarte |
| 23.12. 13:42 | 23e630b22f5 | en ligne | fix(hors ligne): « Keine Verbindung zum Server » part au retour du réseau, avec les semaines relues |
| 23.12. 13:42 | 6e438e64a0c | en ligne | feat(pwa): « App installieren » dans le menu, bureau et Mitarbeiter (clé app:installieren_menue_1223, AUS) |
| 23.12. 13:42 | 52ddd5bb597 | en ligne | fix(hors ligne): une lecture rendue par le téléphone pendant une coupure est refaite au retour du réseau |
| 23.12. 13:54 | 795fbb0921e | en ligne | fix(MA Team): le message tapé pendant que le précédent part encore n'est plus effacé (fil Disposition) |
| 23.12. 14:02 | a7012aa8668 | en ligne | test(pwa): « App installieren » tient sur une ligne existante de MaKopfTor, nommée dans le garde |
| 23.12. 14:04 | bf513e789f2 | en ligne | fix(pwa): « App installieren » lit « installée » par geraet/berechtigungen ; garde des titres complétée |
| 23.12. 14:10 | b98275a30f7 | en ligne | fix(Anträge): déjà décidé par un autre poste, la liste se relit seule au lieu de le demander |
| 23.12. 14:12 | 35d546617b4 | en ligne | test(MA Team): les deux lignes du fil Disposition nommées dans le garde du dossier-audit |
| 23.12. 14:16 | fb5c3124a89 | en ligne | feat(deux postes): déjà changé par quelqu'un d'autre, l'écran se relit seul (clé fix:ueberholt_neu_lesen_1223, AUS) |
| 23.12. 14:20 | 79637f60b28 | en ligne | fix(deux postes): la relecture après un refus est entière, la porte connaissait déjà la dernière version |
| 23.12. 14:32 | 0f9794ffafb | en ligne | fix(deux postes): « bitte neu laden und erneut wählen » dit la relecture, la consigne reste (même clé, AUS) |
| 23.12. 14:50 | 78aef839de0 | en ligne | fix(ménage): huit copies temporaires des tests (.basis-*) retirées, parties par erreur dans deux de mes commits |
| 23.12. 15:09 | 6a78920921f | en ligne | fix(hors ligne): réponse à une Übergabe et signature de PSA attendent sur le téléphone ; toute liste d'attente part au départ de l'app, écran fermé compris |
| 23.12. 15:09 | 7ba915aa4d1 | en ligne | fix(Tausch): « Meine Tauschanträge » nomme la Schicht et le collègue |
| 23.12. 15:18 | 1364a68e8d4 | en ligne | fix(Material hors ligne): une Rückgabe en attente ne demande plus de rendre encore, et ne se rend pas deux fois |
| 23.12. 15:24 | 56328879a12 | en ligne | fix(Verlust melden sans réseau): l'écran dit « wird übertragen, sobald wieder Netz da ist », plus « gemeldet » |
| 23.12. 15:24 | 6f7204a82f8 | en ligne | fix(réseau mort): la photo jointe attend dans la file au lieu d'être abandonnée (Krankmeldung, Nachweis, Verlust, Unfall, Bautagebuch, Anträge) |
| 23.12. 15:29 | aec56dcf8dc | en ligne | fix(chat): un 👍 posé sans réseau attend (⏳) et part seul ; un geste changé ne renvoie jamais l'ancien |
| 23.12. 15:40 | 4cb994bd671 | en ligne | fix(retour du réseau): une petite demande d'abord ; tant qu'elle ne passe pas, rien n'est relu ni marqué « Quelle fehlt » (clé netz:wieder_lesen_1223) |
| 23.12. 15:48 | d40451fb975 | en ligne | fix(Profil sans réseau): photo de profil et « Nicht stören » attendent sur le téléphone |
| 23.12. 15:55 | 8dc8a09ce73 | en ligne | fix(ma-foto): réseau annoncé mais mort — la photo du Leistungsnachweis (et toute pièce jointe) attend au lieu d'être perdue |
| 23.12. 16:05 | 803007aa326 | en ligne | fix(ma-netz): au retour du réseau — « wartet auf Netz » part dès que la file est partie ; plus de « Quelle fehlt » tant que le réseau revenu ne passe pas encore (20 s) |
| 23.12. 16:15 | c4fe4022fcf | en ligne | fix(ma-plan): un Leistungsnachweis encore sur le téléphone dit « wartet auf Netz », plus « hochgeladen ✓ » |
| 23.12. 16:18 | d295b78c0cc | en ligne | fix(ma-profil): photo en attente — « Speichern » ne répond plus « schon so gespeichert » |
| 23.12. 16:33 | ce637ce6ee7 | en ligne | banc(c2-parcours): la réponse de « Speichern » dans le profil, nommée |
| 23.12. 16:33 | 84a467b1b72 | en ligne | fix(ma-sakra): « Zeiterfassung — mein Team » — les phrases qui expliquent des boutons cachés au Sakra sont cachées avec eux (clé ze:sakra_rolle_knoepfe_aus) |
| 23.12. 16:52 | 7c8dbdc77b6 | en ligne | fix(ma-netz): réseau revenu sans signal du téléphone — cloche, « vor Ort », photo de profil et toute liste d'attente partent en 15 s, sans rouvrir l'app |
| 23.12. 17:11 | c7a7a1a384c | en ligne | banc(praefixliste): la lecture de netzTraegtWieder.js, lue et inscrite |
| 23.12. 17:15 | d1d83a8a1ae | en ligne | banc(praefixliste): la même ligne, à sa place dans l'ordre |
| 23.12. 17:17 | 1be2cfa31b4 | en ligne | banc(schaden): la date des Anträge (mx-c2-dat, A2-TERRAIN lot 3) vaut aussi |
| 23.12. 17:33 | 3c1d19de508 | en ligne | fix(ma-réserve): « Zeiterfassung — mein Team » du Sakra et l'entrée de l'app s'ouvrent sans réseau dès la première visite et juste après une mise à jour |
| 23.12. 17:36 | 829b16a1689 | en ligne | fix(ma-réserve): l'app elle-même (App.jsx) est dans la réserve hors ligne |
| 23.12. 17:50 | 8b8761564fb | en ligne | fix(ma-réserve): « Zeiterfassung — mein Team » du Sakra et l'entrée de l'app s'ouvrent sans réseau dès la première visite et juste après une mise à jour |
| 23.12. 17:50 | 6519a3b089f | en ligne | fix(ma-réserve): l'app elle-même (App.jsx) est dans la réserve hors ligne |
| 23.12. 18:00 | 9b8e989f521 | en ligne | fix(ma-telefon): « Arbeitsunfall melden » — l'heure suit les règles du champ de la date |
| 23.12. 18:15 | 4f66670f3e0 | en ligne | fix(ouverture): le repli pour iOS 15 se charge de nouveau juste après kompat.js, avant appRuht |
| 23.12. 18:35 | 1781983225f | en ligne | fix(ma-telefon): « wartet auf Netz » ne reste plus affiché alors que tout est envoyé |
| 23.12. 18:36 | 34f9054cd9f | en ligne | fix(ma-telefon): la case PSA cochée montre sa coche ; le jour n'est plus écrit deux fois sous la date |
| 23.12. 18:36 | 5541fa89746 | en ligne | fix(ma-telefon): dans un chat ouvert, l'avis passe en haut et ne couvre plus le champ |
| 23.12. 18:36 | 5a819c70445 | en ligne | fix(ma-telefon): « wartet auf Netz » ne reste plus affiché alors que tout est envoyé |
| 23.12. 18:46 | 879238b513c | en ligne | fix(ouverture): une mise à jour coupée dans les premières secondes garde l'ancienne version entière |
| 23.12. 18:46 | 5283fd8afe8 | en ligne | fix(ouverture): une mise à jour coupée dans les premières secondes garde l'ancienne version entière |
| 23.12. 19:03 | 19a84b5f7ca | en ligne | fix(ma-telefon): « wartet auf Netz » ne reste plus affiché alors que tout est envoyé |
| 23.12. 19:41 | 61e43de5db0 | en ligne | h98 point 7 : un seul « Zurück » depuis le Wochenplan, et retour à la carte touchée |
| 23.12. 19:41 | 45b066d0f5b | en ligne | h98 points 6 et 8 : une date passée dit « Überfällig seit » ; une panne ouvre l'écran où la personne peut agir, sans droit de plus |
| 23.12. 19:41 | c151204f752 | en ligne | h98 point 9 : « RE-Haken » dit en mots simples (Rechnung für den Tag abhaken) |
| 23.12. 19:45 | 1f58a27b7eb | en ligne | h98 point 8 : l'attente du test suit la nouvelle porte de la panne (Einsatzleitung : Schicht prüfen) |
| 23.12. 19:47 | b22d64a93b6 | en ligne | fix(ouverture): une mise à jour coupée dans les premières secondes garde l'ancienne version entière |
| 23.12. 20:31 | 0af7588b301 | en ligne | Plan : « Einsatzleitung prüft deine Zeit » passe à la ligne au lieu de toucher le bord (360 à 640 px) |
| 23.12. 20:31 | 8036fd18588 | en ligne | Écrans du Mitarbeiter : l'information descend, ce qu'on touche reste en haut (ma:platz_1223, éteinte) |
| 23.12. 20:55 | a12fb475a15 | en ligne | Cloche : le document échu qui empêche de travailler passe devant, avec son nom et ce qu'il faut faire (trouvé par A3) |
| 23.12. 20:56 | 8c2f63ab594 | en ligne | Cloche : le document échu qui empêche de travailler passe devant, avec son nom et ce qu'il faut faire (trouvé par A3) |
| 23.12. 20:59 | 37783c723f0 | en ligne | h98 point 7 : un seul « Zurück » depuis le Wochenplan, et retour à la carte touchée |
| 23.12. 20:59 | be62cd33b29 | en ligne | h98 points 6 et 8 : une date passée dit « Überfällig seit » ; une panne ouvre l'écran où la personne peut agir, sans droit de plus |
| 23.12. 21:17 | 29d4a214b7c | en ligne | h98 : « Schritt öffnen », puis Retour (téléphone ou bouton) : la carte touchée est à l'écran |
| 23.12. 21:17 | d3f831fe7d4 | en ligne | h98, Einsatzleitung : TÜV, Führerschein, Fahrzeug en lecture seule disent « Ansehen » et nomment le Fuhrpark |
| 23.12. 21:27 | 732688279a4 | en ligne | ma:platz_1223, Stunden : la Schicht d'aujourd'hui reste visible, seuls les jours suivants se replient |
| 23.12. 22:09 | 128e77f5ca7 | en ligne | Prognose (R24) : tant qu'une source n'est pas lue, « wird geladen » ou « nicht gemessen », jamais « 32 von 35 » ; la Lage compte avec les fonctions du personnel comme le Wochenplan |
| 23.12. 22:10 | 90c8352dd4e | en ligne | Prognose (R24) : tant qu'une source n'est pas lue, « wird geladen » ou « nicht gemessen », jamais « 32 von 35 » ; la Lage compte avec les fonctions du personnel comme le Wochenplan |
| 23.12. 22:36 | 0079ed48e15 | en ligne | MA-TELEFON : une panne ouverte redevient un cas, et l'Einsatzleitung la voit quand elle touche une Schicht |
| 23.12. 22:40 | 5cee64ecc1a | en ligne | MA-TELEFON : une panne ouverte redevient un cas, et l'Einsatzleitung la voit quand elle touche une Schicht |
| 23.12. 23:02 | be7c3bd515f | en ligne | MA-TELEFON : « Betroffene Schichten bis zur Erneuerung absichern » revient chez l'Einsatzleitung |
| 23.12. 23:06 | df72a38135b | en ligne | ROUGES 2/6 : netz-t11-1204-aus, quatre empreintes reprises (la date du Cockpit porte son année) |
| 23.12. 23:12 | a56b0e0a5a7 | en ligne | ROUGES 2/6 : chiffres-lage et zahlen-1215, empreintes de la Lage reprises |
| 23.12. 23:14 | 36a0b759e5a | en ligne | ROUGES 2/6 : Leitstand, Rückkehr et Doppelrolle, bancs remis à jour |
| 23.12. 23:19 | 2b9ebca45be | en ligne | ROUGES 2/6 : garde de la paie (hint err/warn), base déplacée et quatre commits nommés |
| 23.12. 23:23 | 2c4ceef31ce | en ligne | ROUGES 2/6 : artefact des ancres régénéré par son outil |
| 23.12. 23:25 | 49d03c5d409 | en ligne | ROUGES 2/6 : fil d'Ariane, einmal et ma-optionen, bancs remis à jour |
| 23.12. 23:27 | 291424170f5 | en ligne | ROUGES 2/6 : profil-verteilung-1207, empreintes du Cockpit reprises (la date porte son année) |
| 23.12. 23:28 | 9cda4c01891 | en ligne | ROUGES 2/6 : einmal, le droit de lire un titre d'Abweichung est coupé côté banc |
| 23.12. 23:31 | 19d6e0bc8bc | en ligne | ROUGES 2/6 : einmal, le fichier des profils du compte n'est pas la paie |
| 23.12. 23:31 | e85b2e2fe6a | en ligne | ROUGES 2/6 : krise-selbst, les deux lignes de Z1-RECHTE dans ReglerSeite.jsx sont nommées |
| 23.12. 23:39 | be6ac4b3219 | en ligne | Kraftstoff : dans « Beleg stellvertretend hochladen », les quatre champs sont deux par deux, à la même hauteur |
| 23.12. 23:40 | aa63f4bc17e | en ligne | ROUGES 2/6 : zwilling-katalog-1204, empreinte du Cockpit reprise (la date porte son année) |
| 23.12. 23:46 | caf4b2ba6c9 | en ligne | ROUGES 2/6 : zwilling-katalog-1204, l'empreinte elle-même |
| 23.12. 23:53 | 3f19216767a | en ligne | ROUGES 2/6 : versions de la tête h98 reprises pour les empreintes, ancres régénérées |
| 23.12. 23:56 | 6f2093f7352 | en ligne | ROUGES 2/6 : ma-optionen, un commit d'App.jsx de plus nommé |
| 24.12. 00:04 | de1d0f1288b | en ligne | ROUGES 2/6 : accordé avec P1 (n2-faden de c4/app-gardes-1223, champs du Tankbeleg à 2.75rem) |
| 24.12. 00:31 | 54a1be538f9 | pas en ligne | Gardes : la fusion d'essai et les commits d'App.jsx des deux têtes nommés, ancres regénérées |
| 24.12. 00:55 | 10e78e7cddd | en ligne | Téléphone : le Plan en sombre sans halo clair, la date soudée à son étiquette |
| 24.12. 00:55 | 88c1e629e9b | en ligne | Téléphone : « Zurück » ferme « Urlaub », « Panne melden » et « Verlust melden » |
| 24.12. 01:02 | 1238024e5fc | pas en ligne | Gardes : MaKopfTor.jsx nommé une seule fois (la liste de h98) |
| 24.12. 01:02 | c655bf69909 | en ligne | Garde d'App.jsx : cinq commits nommés, MaHeute.jsx intact dans chacun |
| 24.12. 01:03 | 64d89e103e1 | en ligne | Ancres regénérées |
| 24.12. 01:26 | 6fe99976030 | en ligne | Téléphone : l'ombre du Plan dans la feuille faite à la main, « Zurück » porté par la question elle-même |
| 24.12. 01:39 | 672eeaf8cc0 | en ligne | fix(ouverture): le repli pour iOS 15 se charge de nouveau juste après kompat.js, avant appRuht |
| 24.12. 01:40 | 6ec9d5f096f | en ligne | fix(ma-telefon): dans un chat ouvert, l'avis passe en haut et ne couvre plus le champ |
| 24.12. 01:40 | 632f90cd8ca | en ligne | fix(ma-telefon): la case PSA cochée montre sa coche ; le jour n'est plus écrit deux fois sous la date |
| 24.12. 01:53 | 7e3c0bdf2ba | en ligne | Téléphone : « Zurück » ferme la feuille ouverte, la page reste, une saisie n'est jamais jetée sans question ; brouillon qui revient (clé éteinte) |
| 24.12. 02:23 | d4a94e98f16 | en ligne | « Zurück » demande aussi avant de quitter un long texte écrit dans la page ; un brouillon revenu reste une saisie |
| 24.12. 02:41 | 4991dd205b3 | en ligne | Brouillon du téléphone : le nom de la maison pour sa place sur l'appareil (v2:) |
| 24.12. 02:53 | e0d3434c563 | en ligne | Téléphone : la photo, le choix de liste et le Ja / Nein reviennent aussi (clé ma:entwurf_bleibt_1224, éteinte) ; une photo choisie compte pour « Zurück » ; la croix au milieu de son rond |
| 24.12. 03:26 | fb937a65c23 | en ligne | Téléphone : la boîte des Nachweise dans son propre fichier, les gardes du Profil restent vertes |
| 24.12. 03:56 | 2a65310c24e | en ligne | Téléphone : « Foto hinzufügen » à la place du champ natif qui parlait la langue du navigateur (Fahrzeug, Abweichung) |
| 24.12. 03:56 | 90eb5bf78aa | en ligne | Bautagebuch au téléphone : le nom de chaque personne se lit en entier, la liste des Behinderungen a la taille du doigt |
| 24.12. 03:56 | 07a767a28f1 | en ligne | Téléphone : la grande écriture ne sort plus de l'écran ; les cartes la suivent (clé ma:schrift_folgt_1224, éteinte) |
| 24.12. 03:56 | 99ff047c8eb | en ligne | Téléphone, clavier ouvert : la question « Kann nicht » garde la place du motif |
| 24.12. 04:11 | a80bcb92315 | en ligne | Fahrzeug-Protokoll : le bouton de photo gris dit pourquoi ; Abweichung : lignes inchangées |
| 24.12. 04:15 | 18295ffdff6 | en ligne | Feuille critique renouvelée après la réunion |
| 24.12. 04:27 | 1ff9a5fe8e3 | en ligne | Brouillon du téléphone : « Abmelden » efface le texte et la photo ; un autre compte ou trois jours aussi ; une session qui tombe seule n'efface rien |
| 24.12. 04:28 | 2413e93d5db | en ligne | Registres refaits après la réunion |
| 24.12. 04:50 | f92758b867b | en ligne | MA-TELEFON : sans réseau, un avis passe sous la barre « Kein Netz » au lieu d'être caché derrière |
| 24.12. 04:50 | cb13d3fc81c | en ligne | MA-TELEFON : Ist-Zeit et Team melden disent « wartet auf Netz » ; test de l'après-midi |
| 24.12. 04:50 | b45800f0a6f | en ligne | MA-TELEFON : Fahrgemeinschaft sans réseau, plus de « ✓ Gemeldet » tant que ça attend |
| 24.12. 04:50 | 6adbd4e37d6 | en ligne | MA-TELEFON : Notfall-Tankung sans réseau, « Gesendet » seulement quand c'est parti |
| 24.12. 04:50 | e56af7d1cc6 | en ligne | MA-TELEFON : un problème de chantier encore dans le téléphone dit que personne ne l'a lu |
| 24.12. 05:22 | ca49377efa7 | en ligne | MA-TELEFON : les lignes changées de MaPlan et ProfilMaquette nommées dans leurs gardes |
| 24.12. 05:39 | b0b04f330eb | en ligne | MA-TELEFON : grande écriture, Stunden et Tank tiennent dans l'écran |
| 24.12. 05:54 | 3d446cada5a | en ligne | MA-TELEFON : grande écriture, les boutons d'Anträge restent dans l'écran (K7) |
| 24.12. 06:20 | ea0a2516d69 | en ligne | MA-TELEFON : chat Disposition, le clavier ne cache plus la ligne où l'on écrit |
| 24.12. 06:20 | a6e56dbc679 | en ligne | MA-TELEFON : grande écriture, Team et les chats tiennent dans l'écran |
| 24.12. 06:51 | 21aa09a3b16 | en ligne | MA-TELEFON : une Unfallmeldung refusée après coup se dit dans l'app, plus seulement dans sa feuille |
| 24.12. 07:09 | f44706a2f92 | pas en ligne | MA-TELEFON : Stunden sans Einsatz, l'étiquette dit le contrat de cette semaine (G4) |
| 24.12. 07:09 | 49f784bd007 | pas en ligne | MA-TELEFON : demande de carburant, « Abbrechen » efface le brouillon à toutes les étapes (K7) |
| 24.12. 07:09 | 68ef6201663 | pas en ligne | MA-TELEFON : avant 5 h, un seul mot d'accueil sur tous les écrans (G3) |
| 24.12. 07:23 | bb675646ca2 | pas en ligne | MA-TELEFON : téléphone réglé à l'ouest de Berlin, le lundi de la semaine reste lundi (K7) |
| 24.12. 07:23 | 464f162b606 | pas en ligne | MA-TELEFON : « Geändert seit deiner Bestätigung » écrit la date en TT.MM.JJJJ (K7) |
| 24.12. 08:49 | 62aa085018d | pas en ligne | Mitarbeiter: Schichtende gilt in Berliner Zeit, auch wenn das Telefon anders gestellt ist |
| 24.12. 09:08 | a449d88d8aa | pas en ligne | Mitarbeiter: « Tutorial » wieder im Menü, « Ersteinrichtung ansehen » wieder im Profil (Stand 22.12.) |
| 24.12. 09:29 | a8b3d83c40d | pas en ligne | Mitarbeiter, Plan: die violetten Initialen sind im hellen Modus lesbar (4,5 zu 1) |
| 24.12. 09:57 | af8899afe1f | pas en ligne | Ohne Netz: eine wartende Verlauf-Zeile gehört ihrem Konto, und ein Geste mit verlorener Antwort geht von allein nach (J3, J6) |

## Tout ce qu’elle a écrit sur le bus, dans l’ordre
| Quand | Quoi |
|---|---|
| 23.12. 10:43 | MA-TELEFON : inventaire, lot 1 prêt, images avant et après |
| 23.12. 13:01 | MA-TELEFON : fiche « PAS PRÊT », tableau à 38 lignes, images |
| 23.12. 14:02 | MA-TELEFON : lot 1 prêt @ ae38097d9ff ; inventaire et images |
| 23.12. 14:29 | MA-TELEFON : deux personnes sur un Fahrzeug, trois cas joués, aucun défaut |
| 23.12. 14:45 | MA-TELEFON : PRÊT lot 3 (0f9794ffafb) |
| 23.12. 14:50 | MA-TELEFON : ouverture en 4G mesurée, ancien et nouveau |
| 23.12. 16:46 | MA-TELEFON : lot 4 PRÊT (c4/app-ma-1223c @ 84a467b1b72), inventaire et images |
| 23.12. 17:01 | MA-TELEFON : lot 5, et la tête réunie avec h97a |
| 23.12. 17:18 | MA-TELEFON : lot 5, série de la tête réunie, une ligne pour A2-TERRAIN |
| 23.12. 17:43 | MA-TELEFON : lot 6, la réserve hors ligne complète ; correctif joint pour Z4 |
| 23.12. 18:02 | MA-TELEFON : correctif court de la réserve pour la production, lot 7 (heure de « Arbeitsunfall melden ») |
| 23.12. 18:52 | MA-TELEFON : trois branches courtes pour la production, la tête, inventaire sans MANQUE |
| 23.12. 18:53 | MA-TELEFON : BON de MA-RECETTE pour fix-wartet-netz |
| 23.12. 20:02 | MA-TELEFON : h98 points 6 à 9, PRÊT, inventaire et réunion |
| 23.12. 20:33 | MA-TELEFON : ordre du Chef de 19:40 sur les écrans du Mitarbeiter, PRÊT, inventaire, images |
| 23.12. 20:38 | MA-TELEFON : sha réuni et heure corrigée |
| 23.12. 20:55 | MA-TELEFON : cloche, le document qui bloque d'abord |
| 23.12. 21:22 | MA-TELEFON : h98, trois restes de l'Einsatzleitung (cb1e4660b92) |
| 23.12. 21:27 | MA-TELEFON : ma:platz_1223, la Schicht d'aujourd'hui reste visible (732688279a4) |
| 23.12. 22:10 | MA-TELEFON : Prognose R24 (128e77f5ca7) |
| 23.12. 22:42 | MA-TELEFON : panne chez l'Einsatzleitung, lignes 78 et 79, prêt et réunion |
| 24.12. 00:01 | MA-TELEFON : rouges 2/6, Nachweis chez l'Einsatzleitung, lignes 79 et 80 |
| 24.12. 00:04 | MA-TELEFON : rouges 2/6, dernier sha de1d0f1288b |
| 24.12. 00:32 | MA-TELEFON : h98 et h99, les 21 fichiers qui se contredisent, et l'essai de réunion |
| 24.12. 01:30 | MA-TELEFON : tour du téléphone en sombre à 360, lignes 81 à 87 |
| 24.12. 02:41 | MA-TELEFON : « Zurück » dans toute l'app et brouillon, lignes 88 à 93 |
| 24.12. 03:27 | MA-TELEFON : photo et choix qui reviennent, longues listes, lignes 93 à 97 |
| 24.12. 03:28 | MA-TELEFON : sha de c4/h98-listen-ma-1224 après réunion |
| 24.12. 04:11 | MA-TELEFON : le matin et la grande écriture, lignes 98 à 104 |
| 24.12. 04:15 | MA-TELEFON : sha de c4/h98-ma-morgen-1224 après réunion |
| 24.12. 04:15 | MA-TELEFON : sha final de c4/h98-ma-morgen-1224 |
| 24.12. 04:30 | MA-TELEFON : « Abmelden » efface le brouillon, ligne 105 |
| 24.12. 05:40 | MA-TELEFON : l'après-midi sans réseau et en grande écriture, prêt à relire |
| 24.12. 05:54 | MA-TELEFON : Anträge à 200 %, barre et en-tête identiques à la production |
| 24.12. 06:51 | MA-TELEFON : Team, Material et Anträge, prêt à relire |
| 24.12. 07:09 | MA-TELEFON : petits restes, prêt à relire |
| 24.12. 07:23 | MA-TELEFON : téléphone à l'ouest de Berlin, prêt à relire |
| 24.12. 07:58 | MA-TELEFON : Team, Chat, Profil comparés au 22, 21 et 14 décembre, rien n'a disparu |
| 24.12. 08:09 | FILE : un lot de MA-TELEFON |
| 24.12. 08:58 | FILE : un lot de MA-TELEFON |
| 24.12. 09:13 | FILE : MA-TELEFON, une seule ligne pour trois lots |
| 24.12. 09:21 | MA-TELEFON : écrans remis, les trois cas manquants vus |
| 24.12. 09:22 | MA-TELEFON : inventaire, lignes 125 et 127 |
| 24.12. 09:29 | FILE : un lot de MA-TELEFON |
| 24.12. 09:29 | MA-TELEFON : ligne 127 faite |
| 24.12. 10:07 | Reprise MA-TELEFON |

## Les pages et outils qu’elle a laissés (branche `reprise/plan-1217`)
- `docs/plan-1217/compte4/reprise-1224/MA-TELEFON.md` (5 Ko)
- `docs/plan-1217/planspiel-direkt-1223/inventaire/MA-TELEFON.md` (30 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/ECRANS-MA-TELEFON.md` (4 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md` (38 Ko)
- `docs/plan-1217/planspiel-direkt-1223/REUNION-H97.md` (55 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/ECRANS-RECETTE.md` (34 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/MA-TELEFON.md` (31 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/PONT-H98-H99-1223.md` (5 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/ROUGES-C4-1223.md` (25 Ko)
- `docs/plan-1217/registre/REGISTRE.md` (108 Ko)
- `docs/plan-1217/compte4/SUITE-1223.md` (11 Ko)
- `docs/plan-1217/compte4/captures/ma-telefon-1223/` : 21 autres fichiers
- `docs/plan-1217/compte4/reprise-1224/ma-telefon-banc/` : 16 autres fichiers
- `docs/plan-1217/compte4/captures/ma-telefon-ecrans-1224/` : 7 autres fichiers
- `docs/plan-1217/compte4/captures/ma-telefon-abend-1224/` : 4 autres fichiers
- `docs/plan-1217/compte4/captures/ma-telefon-panne/` : 4 autres fichiers
- `docs/plan-1217/compte4/captures/ma-platz-1223/` : 3 autres fichiers
- `docs/plan-1217/compte4/captures/ma-telefon-morgen-1224/` : 2 autres fichiers
- `docs/plan-1217/compte4/captures/ma-telefon-listen-1224/` : 2 autres fichiers
- `docs/plan-1217/compte4/captures/ma-telefon-dunkel-1223/` : 2 autres fichiers
- `docs/plan-1217/registre/` : 2 autres fichiers
- `docs/plan-1217/compte4/captures/ma-telefon-zone-1224/` : 1 autres fichiers
- `docs/plan-1217/compte4/captures/ma-telefon-zurueck-1224/` : 1 autres fichiers

