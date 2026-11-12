# Inventaire de la démo, clause 484 (08.10.2026)

Ordre de le propriétaire, mot pour mot : « Comme chaine 8 tu update les données demos pour toutes les nouvelles fonctions..et meme celles qui n en avait pas..les donnèes demo doivent expliquer tt l app ».

Ce document dit, écran par écran, ce que la démo montrait le 08.10 au matin, avant le semis de la chaîne 8, et ce qu'un cas vrai doit montrer pour que l'écran s'explique de lui même. Il a deux sources : la lecture du code (quelle clé chaque écran lit, quel semis l'écrit), puis une session de navigateur.

## La mesure

Outil : `scripts/v10/demo-484-inventar.mjs`. Vite local sur le port 5259, Chrome headless par puppeteer-core, 1280 x 900, harnais `?dev=dispo`, les quinze tuiles de « Profil wählen » et chaque entrée de leur menu, puis `?dev=ma&mid=<premier Mitarbeiter de la démo>` et ses sept onglets. Relevé brut : `vorher.json` (avant le semis, code d'origin/v2-socle) et `nachher.json` (après).

Par écran, l'outil relève la longueur du texte hors titre et les phrases par lesquelles l'app dit qu'elle n'a rien à montrer (« Noch kein… », « Keine … vorhanden », « nicht gemessen », « nicht gelesen », « steht nichts an »). Verdict : REMPLI (un cas, aucune phrase de sol vide), PARTIEL (un cas et au moins une phrase de sol vide), VIDE (rien que la phrase de sol vide), BLOQUE (encore « Wird geladen » après huit secondes). Par profil, à l'arrivée : la cloche, les sept comptes de la Lage, les trois piles des dossiers. Aucun nom de personne n'entre dans le relevé.

Seize profils au sens de la commande : les quinze tuiles du choix de profil et le Mitarbeiter.

## Avant le semis, par profil

| Profil | Entrées | REMPLI | PARTIEL | VIDE | BLOQUE | Cloche | Lage (Zwilling, Vorschau, Assistent, Erfahrung, Kompass, Kette, Radar) | Dossiers (offen, aufgeschoben, erledigt) |
|---|---|---|---|---|---|---|---|---|
| Administrator | 68 | 48 | 19 | 1 | 0 | 73 | 0, 5, 0, 3, 24, 0, 0 | 0, 0, 0 |
| Geschäftsführung | 67 | 48 | 18 | 1 | 0 | 8 | 0, 5, 0, 3, 24, 0, 0 | 0, 0, 0 |
| Teamleiter | 36 | 27 | 9 | 0 | 0 | 5 | 0, 1, 0, 3, 20, 0, 0 | 0, 0, 0 |
| Einsatzleitung | 35 | 26 | 8 | 0 | 1 | 6 | 0, 5, 0, 0, 13, 0, 0 | 0, 0, 0 |
| Unterkunft | 17 | 11 | 5 | 0 | 1 | 8 | 0, 0, 0, 0, 5, 0, 0 | 0, 0, 0 |
| Fahrgemeinschaft | 19 | 13 | 6 | 0 | 0 | 1 | 0, 0, 0, 0, 5, 0, 0 | 0, 0, 0 |
| Lohnbuchhaltung | 23 | 16 | 7 | 0 | 0 | 5 | 0, 0, 0, 0, 5, 0, 0 | 0, 0, 0 |
| Verwaltung | 27 | 17 | 10 | 0 | 0 | 8 | 0, 0, 0, 0, 5, 0, 0 | 0, 0, 0 |
| LN-Management | 16 | 11 | 5 | 0 | 0 | 2 | 0, 0, 0, 0, 10, 0, 0 | 0, 0, 0 |
| Statistiker | 20 | 15 | 5 | 0 | 0 | 1 | 0, 0, 0, 0, 1, 0, 0 | 0, 0, 0 |
| Projektmanager | 16 | 11 | 5 | 0 | 0 | 1 | 0, 0, 0, 0, 1, 0, 0 | 0, 0, 0 |
| Kraftstoff | 26 | 19 | 7 | 0 | 0 | 2 | 0, 4, 0, 0, 7, 0, 0 | 0, 0, 0 |
| Fuhrpark | 26 | 19 | 7 | 0 | 0 | 3 | 0, 4, 0, 0, 5, 0, 0 | 0, 0, 0 |
| Materialwirtschaft | 16 | 10 | 6 | 0 | 0 | 6 | 0, 1, 0, 0, 4, 0, 0 | 0, 0, 0 |
| Qualitätsmanagement | 33 | 23 | 9 | 1 | 0 | 1 | 0, 0, 0, 0, 18, 0, 0 | 0, 0, 0 |
| Mitarbeiter (7 onglets) | 7 | 2 | 5 | 0 | 0 | 12 | sans Lage | sans dossiers |

Total : 445 écrans de profil et 7 onglets, aucun débordement horizontal. Trois VIDE (l'Audit-Mappe sur trois profils), deux BLOQUE (chargement lent sous la suite de la chaîne 7 qui tournait en même temps ; à la seconde mesure, le premier se lit REMPLI et le second PARTIEL). Les cent trente et un PARTIEL se rangent en trois familles, détaillées plus bas.

Sur les quinze profils, la Lage valait 0 pour Zwilling, Assistent, Kette et Radar, et 0 dossier dans les trois piles : quatre des sept comptes et toute la rangée des dossiers ne racontaient rien.

## Les écrans, un par un

La colonne « avant » dit ce que la démo montrait ; la colonne « cas vrai » dit ce qui l'explique ; la colonne « semis » dit qui le pose désormais, ou pourquoi le sol reste vide.

| Écran (entrée du menu) | Profils | Avant | Cas vrai attendu | Semis |
|---|---|---|---|---|
| Lage, rangée des dossiers | 15 | 0, 0, 0 | un dossier ouvert avec une décision notée et un témoin passé, un ajourné avec motif et date de retour, un clos par une décision nommée, un dont Josan a constaté la résolution | `smart.demodata.js` |
| Lage, compte Kette | 15 | 0 | une chaîne d'absence préparée, chaque étape attendant son oui | `zwillingKette.demodata.js` |
| Lage, compte Zwilling | 15 | 0 | une variante de Machbarkeit enregistrée, pas encore tranchée | `zwillingKette.demodata.js` |
| Lage, compte Assistent ; « Noch nichts aufgetragen » | 15 | 0 | les ordres donnés à Josan | non semé : vit sur l'appareil, voir les décisions |
| Was hat Josan verhindert ? (Bilanz) | 4 | file sans photo de la semaine passée | deux photos de la file ; un fait pris comme tâche puis disparu (angenommen), un clos par décision (geschlossen), un ajourné (vertagt), un disparu sans geste (verschwunden, cause non mesurée) | `smart.demodata.js` |
| Josan-Assistent, Wörterbuch « Noch kein Wort angenommen » | 2 | vide | un mot accepté (KL pour Kaiserslautern Hbf), un proposé qui attend son oui | `smart.demodata.js` |
| Josan-Assistent, « Noch nichts beurteilt », Daueraufträge | 15 | vide | des ordres permanents, des retours | non semé : vit sur l'appareil |
| Audit-Mappe | 3 | VIDE | une Mappe ouverte, son périmètre tiré sur les projets, ses constats (vorhanden, fehlt, nicht gemessen), sa Gleissicherung (V12 conforme, V10 au lieu de V11), et une Mappe retirée avec son motif | `auditMappe.demodata.js` |
| Datencenter, regard « Zu klären » | 2 | sans proposition à confirmer | des rattachements proposés par Josan | `datencenterVorschlaege.demodata.js` fait tourner le passage de la maison ; sur les pièces de la démo il ne trouve aucune pièce sans Zeiger, il le dit (0 proposition) au lieu d'en inventer |
| Mitteilungen, boîte des Abteilungen | 14 | « Noch keine Nachricht von einem Mitarbeiter an deine Abteilung » | des questions de chantier des hommes à leur Abteilung, une avec la réponse du bureau | `altSchirme.demodata.js` |
| Mitarbeiter, onglet Chat | 1 | « Noch keine Nachricht » pour chaque Abteilung | ses fils avec la Lohnbuchhaltung (et sa réponse) et la Fahrgemeinschaft | `altSchirme.demodata.js` |
| Fuhrpark, Versicherung | 5 | « Noch keine Versicherungsverträge » | un contrat annuel, un contrat qui finit dans trois semaines | `altSchirme.demodata.js` |
| Mitarbeiter, onglet Anträge | 1 | « Noch keine Anträge » | une demande de congé en attente, sans conflit avec le plan | `demoData.js` (demo5) |
| Schicht-Detail, dernier état daté (410) | tous | toutes les Schichten « unbekannt » | deux Schichten datées « geändert am … von Demo » | `demoData.js` (`vorStd`) |
| Kraftstoff, motifs hors planning (416) | 4 | motif déduit du texte | le motif de la liste fermée sur chaque demande hors planning | `seedeDemoKraftstoff` (champ `motiv`) |
| Wochenplan, Planungsassistent « Noch nichts gewählt » | 15 | stratégie par défaut | rien à semer : c'est l'état juste tant que personne n'a choisi | aucun |
| Wochenplan, Zwilling du plan | 15 | « aus » | un mode qu'on démarre d'un geste | non semé : état React de l'écran, voir les décisions |
| Baustellen-Postfach | 15 | PARTIEL : « Keine Tankbelege diesem Kasten zugeordnet », « Noch keine Fotos » | le Kasten ouvert d'office n'a ni Tankbeleg ni photo ; les autres en ont | aucun : sol juste pour ce Kasten |
| Fahrzeugliste, Entscheidungen, QM-Übersicht | 7, 3, 3 | « nicht gemessen » sur une ligne | une source muette nommée comme telle | aucun : un inconnu nommé n'est pas un manque de démo |
| Lohnabrechnungen (Disposition), Profil du Mitarbeiter | 3, 1 | « Noch keine Lohnabrechnungen » | une fiche de paie déposée | non semé : état React de la coque, voir ce qui reste |
| Notation, Urlaub, Stammdaten, Medizin. Unterlagen | 4, 3, 4, 3 | phrase de sol vide pour la personne choisie d'office | les autres personnes portent leurs pièces | aucun : sol juste pour la personne affichée |
| Wirtschaft « Noch kein Befund auf dieser Baustelle » | 3 | idem, pour le chantier choisi d'office | | aucun |
| Material-QR « Keine Kontaktdaten hinterlegt » | 5 | | | reste |
| Projekte & Nachträge pour le Qualitätsmanagement | 1 | « Noch kein Projekt » alors que l'Administrator en voit deux | | reste : écart de lecture du profil, pas de démo |

## Ce que la lecture du code a montré

Les écrans nés dans la nuit lisent des magasins que personne ne semait : `state:dossiers`, `state:smart-bilanz`, `state:woerterbuch`, `state:auditmappen`, `state:ketten`, les `varianten` de `state:projekte`. Le semis d'octobre s'arrêtait au Datencenter.

Les écrans de la coque lisent leurs magasins AU MONTAGE, avant que le semis d'octobre ne finisse : mesuré au navigateur, la Lage gardait « 0 dossier » sur une démo qui en portait quatre. Le semis d'octobre relit donc toutes les lectures une fois à sa fin.

Les ordres permanents, les ordres de l'Assistant, ses retours, les favoris et les récents vivent sur l'APPAREIL (`localStorage`), hors du monde de démo : semés, ils survivraient à la sortie de la démo sur le vrai téléphone de la personne.
