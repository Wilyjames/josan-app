# KONZEPT Josan-Assistent, version 5, et SMART, deuxième étage : un seul collègue qui comprend, qui prévient, qui exécute

Version 1 du 07.10.2026, clause 380. Proposition de conception et d'architecture : ce qui est décrit comme cible reste à construire, et ce document ne construit rien. Il attend l'accord de le propriétaire et la réponse aux sept questions du §14.

## 0 Le Wortlaut qui fait foi

Wortlaut 380 (07.10.2026), premier message, mot pour mot :

« enmene le josan assistant et concept smart dans une nouvelle dimension.. donne moi le concept »

Second message, le même jour, avec une capture du Planungsassistent (les bandeaux « Reihenfolge der Vorschläge », « Optimierbar 0 / 37 », « Unterkunft-Fälle 0, 26× nicht beurteilbar », « Plan / Ist 0 / 99 gemessen », « Simulation aus »), mot pour mot :

« meme le plannungsassistant et ces options ci ( voir foto ..entfernungsmatrice , simulation usw) et le prufungsassistant egalement ( dans les lohn)... pour le josan assistant il ne doit pas se contenter de repondre...on doit aussi pouvoir lui demander d accomplir des taches, de plannifier et faire toute sorte de choses et il le fait »

Ce concept s'appuie sur les ordres déjà en vigueur et ne les remplace pas : la clause 268 (l'app entière mitdenkt), la clause 290 (les sept dimensions, version 1), les clauses 319 à 325 (les quatre versions de l'assistant, la quatrième fait foi), les clauses 306, 328 et 332 (le Planungsassistent version 2), la clause 368 (les sept dimensions programmées), les clauses 374 à 379 (le Wochenplan en lignes, le nom de « abgerechnet als », la liste « Zu tun » regroupée), et la décision 56 (rien ne sort de la maison, aucun modèle externe).

## 1 Où nous en sommes, mesuré dans le code

### 1.1 Le Josan-Assistent

Il est un module de la maison (`src/modules/assistent`, dix-huit fichiers purs dans `src/lib/assistent`, quelque quatre mille cinq cents lignes). Il reconnaît cinq familles de questions par des motifs fixes dans six langues (qui peut, préparer un LN, qu'est-ce qui manque, la journée, les écarts qualité), trois verbes (comparer, simuler, nommer une anomalie), les procédures pas à pas, les manuels, le matin de chaque profil, le compte rendu du soir, la liste « Aufträge » avec ses trois niveaux (montrer, préparer, exécuter), les veilles et les relances, le retour « hilfreich », et la voix de l'appareil. Chaque fait vient de la fonction qui sert déjà l'écran. Chaque geste passe par une porte, après un oui.

Ses deux limites se lisent dans le même fichier. Une question hors des motifs reçoit un refus qui nomme les questions connues : c'est la capture du 01.10 à 18h11, « Wer am von 02.october 2026 », restée sans réponse. Et il répond : il ne prend pas d'ordre. La liste « Aufträge » existe, mais ce qu'elle sait exécuter tient en trois gestes.

### 1.2 Les sept dimensions

Chacune a son lieu : le Zwilling dans la fiche Auftrag (`lib/zwilling/machbarkeit.js`), la Vorschau sur les pièces qui expirent (`lib/vorschauAblauf.js`), le Faktenraum dans l'assistant, la mémoire d'expérience dans son module (`modules/erfahrung`), le Kompass en tête de l'écran d'accueil de chaque profil (`lib/kompass.js`, une quatrième façon de tourner la file unique), les chaînes de remplacement et de fin de chantier (`lib/ketten`), le Compliance-Radar dans l'Audit-Probe (`lib/audit/probe.js`). Sept lieux, sept vocabulaires. L'assistant connaît certains de ces faits (les candidats, ce qui manque) et ignore les autres : il ne sait pas dire où en est une chaîne, ni ce que le Zwilling a simulé hier.

### 1.3 Le Planungsassistent

La version 2 (clause 332) a posé le panneau à trois onglets et ses lots A à D sont en cours. La capture du 07.10 montre ce qu'il reste : cinq bandeaux qui disent des faits techniques sans le geste qui les résout. « Optimierbar 0 / 37 » et « 24× Lohn + Zuschläge, kein Stundensatz hinterlegt » disent que trente-sept Schichten ne peuvent pas être optimisées et pourquoi, mais personne n'apprend qui doit saisir quoi. « Unterkunft-Fälle 26× nicht beurteilbar » dit qu'un jugement est impossible, sans dire ce qui manque pour juger. « Plan / Ist 0 / 99 gemessen, keine Ist-Zeiten erfasst » est un vide qui attend quatre-vingt-dix-neuf confirmations sans les demander. La matrice des distances connaît ses paires non calculées (`fehlendeStrecken`) et les adresses manquantes, et ne propose pas de les saisir sur place. La simulation (`simulationAnlegen`, ses interdits, ses capacités) existe et ne se commande qu'à la souris. Et la liste « Zu tun » énumère une ligne par poste ouvert (clause 379).

### 1.4 Le Prüfassistent du Lohn

Il vit en tête de l'écran du Lohn (`PruefassistentPanel`, `modules/lohn/pruefassistent.js`) : dix anomalies, la simulation avant clôture, et il alimente le contrôle de clôture du mois. Il est le plus ancien des trois assistants et le plus muet : il ne se demande rien, il ne s'explique pas en phrases, il ne se souvient pas d'un mois sur l'autre.

### 1.5 Le constat

Trois assistants, trois vocabulaires, aucune mémoire commune. On ne peut pas demander au Planungsassistent, on ne peut pas demander au Prüfassistent, et le Josan-Assistent ne sait pas planifier. La nouvelle dimension n'est pas un quatrième assistant : c'est la réunion des trois en un seul collègue.

## 2 L'idée en une phrase

Un seul collègue, « Josan », qui comprend ce qu'on lui dit dans ses propres mots, qui prévient avant qu'on lui demande, et qui fait ce qu'on lui confie, dans tous les domaines, par les portes de la maison. Le Planungsassistent et le Prüfassistent cessent d'être des panneaux : ils deviennent ses deux mains, l'une dans la Disposition, l'autre dans la paie. Trois verbes portent le concept : verstehen, vorausdenken, ausführen.

## 3 Comprendre librement : la grammaire de la maison remplace les motifs fixes

### 3.1 Des cases, pas des phrases toutes faites

Aujourd'hui une famille de questions est un motif. Demain une phrase se lit en cases, et chaque case se remplit depuis les mots que la maison connaît déjà :

| Case | Ce qu'elle contient | D'où viennent les mots |
|---|---|---|
| Verbe | wer, was fehlt, zeig, plane, bereite vor, such, tausche, dupliziere, prüfe, vergleiche, simuliere, erinnere, sag mir wenn, schick, erkläre, mach rückgängig | une liste par langue, six langues |
| Objet | Person, Baustelle, Schicht, Posten, LN, Dokument, Fahrzeug, Unterkunft, Monat, Auftrag, Kette | les mots du métier, six langues |
| Temps | une date sous toutes ses formes, une KW, un mois, « morgen », « Freitag Nacht », « nächste Woche », « von … bis » | `lib/dates.js` |
| Lieu et client | Kandel, Hanau, Infrago, Musterbahn | les Baustellen et les Kunden de la maison |
| Fonction | 150 SA, SiPO, BÜP, Sakra | `FUNKTIONS_KATALOG` |
| Condition | frei, ohne Nachtschicht diesen Monat, mit gültigem Nachweis, unter 50 km, nicht bestätigt | les juges existants : la porte, le repos, la pièce, la matrice |

« Wer von den SA aus Hanau ist nächste Woche frei und hatte diesen Monat noch keine Nacht ? » se lit alors verbe « wer », fonction « SA », lieu « Hanau », temps « KW 42 », deux conditions. La question du 01.10 se lit verbe « wer », temps « 02.10.2026 », et reçoit la journée.

### 3.2 « Verstanden als » : il dit ce qu'il a compris

Avant de répondre quand il doute, après avoir répondu quand il est sûr, l'assistant écrit en une ligne ce qu'il a lu, case par case, en pastilles qu'un clic corrige : « Verstanden : wer · 150 SA · Hanau · KW 42 · frei ». Une case manquante se dit par son nom (« Ich habe den Ort nicht verstanden ») et jamais plus par la liste des questions connues.

### 3.3 Il suit la conversation

« Und am Samstag ? » garde le verbe et l'objet et change le temps. « Und für die SiPO ? » change la fonction. « Ruf ihn an » vise la dernière personne nommée. « Mach das » exécute la dernière proposition. La mémoire de conversation vit dans le fil, sur l'appareil, comme l'historique (clause 319).

### 3.4 Il apprend les mots de la maison

Quand une personne corrige une lecture (« Lu » veut dire Ludwigshafen, « der Alte » veut dire Stefan Muster), la correction est proposée au Wörterbuch de la maison, tenu par l'Administrator, avec sa provenance et sa date. Les surnoms, les abréviations des chantiers, les manières de dire d'une équipe entrent ainsi dans la grammaire, sans qu'aucune règle de droit ou d'argent ne se déduise jamais d'une habitude.

### 3.5 Il tolère

Les fautes de frappe, les langues mélangées dans une phrase, les dates dans n'importe quel ordre, les majuscules absentes. Un mot inconnu ne fait pas échouer la lecture s'il n'occupe aucune case.

## 4 Agir : des ordres, pas seulement des questions

C'est le cœur du second message : « on doit aussi pouvoir lui demander d'accomplir des tâches, de planifier et faire toute sorte de choses et il le fait ».

### 4.1 Le catalogue des ordres

Un ordre est une phrase qui demande un geste. Chaque ordre du catalogue est une chaîne de portes qui existent déjà, montrée avant le oui. Les premiers ordres, un par domaine :

| L'ordre, en phrase | Ce que Josan prépare | La porte qu'il franchit après le oui | Qui dit oui |
|---|---|---|---|
| « Plane Hanau Montag bis Freitag, 22 bis 6, eine SA und zwei SiPO » | une ligne de Baustelle (clause 374), les postes ouverts, puis « Woche vorschlagen » remplit chaque poste avec sa raison | la porte du plan, un Kasten après l'autre | Einsatzleiter |
| « Dupliziere Kandel Dienstag auf Mittwoch » | la copie à cent pour cent du jour (clause 375), heures comprises, noms de « abgerechnet als » (clause 378) | la même porte, jugée sur le jour cible | Einsatzleiter |
| « Such einen Ersatz für Karim am Freitag » | la chaîne de remplacement (dimension 6) : candidat, confirmation, information, documents, Unterkunft, Fahrgemeinschaft | les six portes de la chaîne | Einsatzleiter, puis chaque responsable |
| « Tausche Adel und Stefan am Freitag » | les deux Kasten après échange, le repos et les pièces jugés à la date | la porte du plan | Einsatzleiter |
| « Bereite die LN der KW 40 für Infrago vor » | existe (famille LN) : les dossiers de la période, ce qui manque | la porte du LN-Dossier | LN-Management |
| « Prüfe den September » | le Prüfassistent joue ses dix anomalies et rend ce qui bloque, groupé par personne et par cause | aucune, c'est une lecture | Lohnbuchhaltung |
| « Fordere die fehlenden Ist-Zeiten für Kandel an » | la liste des Schichten sans Ist, un message par personne | la cloche | Lohnbuchhaltung ou Einsatzleiter |
| « Erinnere die Verwaltung an den Ausweis von Ion » | la pièce, son échéance, les Schichten touchées (Vorschau) | la cloche vers le profil | la personne qui demande |
| « Sag mir, wenn der LN Hanau da ist » | existe : une veille | la cloche quand le fait entre | la personne qui demande |
| « Schick dem Team Hanau : Treffpunkt ab morgen Bahnhof Nord » | le message rédigé dans la langue de chacun, la liste des destinataires lue sur « abgerechnet als » | la porte des messages | Einsatzleiter |
| « Buche eine Unterkunft in Kandel, Dienstag bis Donnerstag, drei Personen » | la Prüfung automatique de l'Unterkunft (clause 322) et sa proposition | la porte de l'Unterkunft-Entscheidung | Unterkunft |
| « Vergleiche September mit August beim Kraftstoff » | existe : le verbe comparer | aucune | la personne qui demande |
| « Was wäre, wenn Adel nächste Woche krank ist ? » | le Zwilling sur une copie du plan, les différences | aucune, « Variante speichern » au plus | la personne qui demande |
| « Lade Adel zur App ein » | l'invitation préparée | la porte des invitations | Administrator |

Le catalogue s'allonge par domaine, un ordre à la fois, chacun avec son banc. Un ordre que le catalogue ne porte pas se refuse en nommant ce que Josan sait faire dans ce domaine.

### 4.2 Les six règles de l'exécution

1. **La Vorschau der Ausführung.** Avant tout oui, Josan montre la chaîne qu'il va jouer, étape par étape, avec la porte, la garde et la personne concernée. Rien n'est caché derrière un bouton.
2. **Jamais un droit de plus.** Josan franchit une porte au nom de la personne, avec la mention « über den Assistenten » au Verlauf. Ce que la personne ne peut pas faire, Josan ne le fait pas.
3. **Le compte rendu exact.** Une exécution partielle se dit mot pour mot, comme la chaîne de remplacement le fait déjà : « Plan geändert. Bestätigung von Adel offen. Nachricht nicht gesendet : kein Kanal. Unterkunft zu prüfen. » Jamais un « Erledigt » qui résume.
4. **Réversible.** « Mach das rückgängig » défait la dernière chaîne, geste inverse par geste inverse, là où la porte le permet ; là où elle ne le permet pas (un message parti), Josan le dit et propose le geste qui répare (un second message).
5. **Les longs travaux vivent dans le Auftragsbuch.** La liste « Aufträge » devient le livre des ordres : reçu, en cours, attend un oui, fait, échoué avec sa raison. Chaque ligne ouvre sa trace au Verlauf. Josan vient chercher la personne par la cloche quand un travail est prêt.
6. **Un ordre peut être posé à l'avance.** « Jeden Freitag um 15 Uhr : bereite die LN der Woche vor » devient un ordre permanent, qui prépare et attend le oui à chaque fois. Si le propriétaire l'accorde (§14, question 1).

### 4.3 Le relais entre profils (« Staffelstab »)

Un ordre qui dépasse le droit de la personne ne meurt pas : « Das darf ich für dich nicht. Soll ich die Verwaltung fragen ? » Sur oui, la question part par la cloche à l'assistant du profil compétent, avec les faits déjà réunis. La réponse ou le geste de l'autre profil revient dans le fil de celui qui a demandé. Le dossier reste un, vu des deux côtés, comme la file unique le tient déjà pour la Sakra et le magasin (dimension 5, la scène de 21h35).

## 5 Prévenir : le Beifahrer dans chaque écran

L'assistant ne vit plus seulement dans son écran. Dans chaque écran de travail, une ligne mince, « Josan denkt mit », parle la première, depuis les sept dimensions, au moment du geste.

1. **Dans le Wochenplan**, pendant qu'on pose un Kasten : « Adel hat am Donnerstag nur 9 Stunden Ruhe. » « Ions Ausweis läuft am 11.10. ab, diese Schicht ist am 13.10. » « Für Kandel ist noch keine Unterkunft gebucht : 3 Personen, 2 Nächte. » « Letzte Woche auf derselben Baustelle : der Treffpunkt war falsch (Lektion vom Teamleiter). »
2. **Dans le Lohn**, avant la clôture : les anomalies du Prüfassistent en phrases, avec leur geste.
3. **Dans la fiche Auftrag** : la Machbarkeit du Zwilling, avant d'accepter.
4. **Dans l'Akte d'un chantier** : où en sont les chaînes ouvertes, ce qui attend qui.

Ses règles : une phrase, jamais une fenêtre qui bloque, le silence quand il n'a rien à dire. Chaque phrase porte son horizon (heute, Woche, Monat) et deux gestes : « Warum ? » ouvre l'assistant sur le dossier avec ses sources ; « Erledigen » lance l'ordre correspondant. Un report ou un refus motivé est respecté selon les règles du Kompass : la phrase revient à la date convenue ou quand un fait change, et jamais avant. Ce qui n'est pas lu se dit « nicht gemessen ».

## 6 Le Planungsassistent, main de Josan dans la Disposition

Les lots A à D de la version 2 restent le socle : un panneau, trois onglets, « Woche vorschlagen », les raisons en phrases. Ce concept ajoute ce que la capture du 07.10 réclame.

1. **Chaque bandeau devient une phrase, un geste et un ordre.** « 37 Schichten lassen sich nicht optimieren, weil für 24 Personen kein Stundensatz hinterlegt ist. » Geste : « Die 24 Personen zeigen ». Ordre : « Stundensatz erfassen », saisi sur place par la Lohn ou envoyé comme tâche à la Lohn par le relais du §4.3. Même traitement pour les trente-sept parts de véhicule, d'Unterkunft et de carburant : chacune dit la donnée qui lui manque et où elle se saisit.
2. **« Unterkunft-Fälle 26× nicht beurteilbar » dit ce qui manque pour juger** : une adresse de chantier, une adresse de départ, une distance non calculée, une règle de la maison non renseignée. Chaque cause a son geste.
3. **« Plan / Ist 0 / 99 gemessen » nomme à qui le vide appartient** : les Ist-Zeiten sont aux personnes de « abgerechnet als » et à la Lohn. Ordre : « Ist-Zeiten anfordern », un message par personne, après le oui.
4. **La matrice des distances a sa maison.** Un écran dans l'onglet Einstellungen : les paires calculées, les paires manquantes et leur cause (adresse absente), la saisie de l'adresse sur la ligne, le recalcul au changement d'adresse (`matrixInvalidieren` existe). Et une question : « Wie weit ist Adel von Kandel ? »
5. **La simulation se commande en parlant.** « Was wäre, wenn … » ouvre la simulation existante sur une copie du plan, montre la différence, et « Variante speichern » la garde. Les interdits de la simulation (`SIMULATION_VERBOTEN`) ne bougent pas.
6. **L'ordre des propositions s'explique et se commande.** « Ausgewogen » reste le choix par défaut ; « Bevorzuge diese Woche kurze Wege » pose un autre choix pour la semaine, tracé par `baremWechsel`, et chaque candidat dit en une phrase ce qui a compté pour lui (version 2, §5).
7. **« Zu tun » se regroupe** (clause 379) : par Baustelle et par jour, « Ludwigshafen, KW 42 : 6 Posten offen (3× 150 SA, 3× SiPO) », avec « Woche vorschlagen für Ludwigshafen » sur la ligne.
8. **L'entrée par la phrase** (version 2, §9) : « Plane … », « Fülle die offenen Posten der KW 42 », « Tausche … ». Une seule vérité, deux entrées.

## 7 Le Prüfassistent, main de Josan dans la paie

1. **Chaque anomalie devient une phrase avec sa cause, son geste et son responsable**, groupée par personne et par cause, comme la liste « Zu tun » : « 3 Personen : Ist unter Plan ohne Grund. » « 2 Tankbelege fehlen (Adel, Stefan). »
2. **Il se demande.** « Prüfe den September. » « Was blockiert den Abschluss von Adel ? » « Simuliere den Abschluss ohne die offenen Ist-Zeiten. » « Fordere die fehlenden Tankbelege an. » « Erkläre mir die Zuschläge von Stefan im September. »
3. **Il parle le premier** dans l'écran du Lohn : « Der September ist ohne diese 5 Punkte nicht abschließbar. » La clôture reste un clic humain, toujours.
4. **Il se souvient.** Les anomalies qui reviennent par personne ou par client nourrissent la mémoire d'expérience : « Bei diesem Kunden fehlten in 4 von 6 Monaten die Ist-Zeiten des letzten Tages. » La proposition suit : demander les Ist du dernier jour avant la fin du chantier.
5. **Il connaît les deux paies.** La paie du bureau est séparée de celle du terrain : deux Nachweise, deux clôtures. Le Prüfassistent ne les mélange pas.
6. **Il explique chaque montant** (§8).

## 8 Expliquer chaque chiffre : la Herkunft

Tout nombre affiché dans l'app peut être interrogé : un appui long au téléphone, un clic « Warum ? » au bureau. L'assistant répond avec le calcul, les sources, l'heure de lecture et les trois états (non lu, lu et vide, lu), puis propose « Was wäre, wenn ». Les nombres de la capture du 07.10 (« 0 / 37 », « 26× », « 0 / 99 ») sont les premiers servis. Mécanique : les fonctions qui calculent déjà portent leur provenance (`quelleLesen` dans la file unique en est le germe), et une seule composante « Herkunft » la montre partout. Aucun calcul ne se refait pour être expliqué : l'explication lit ce que le calcul a laissé.

## 9 Apprendre et rendre compte

1. **La mémoire d'expérience dans la boucle.** Les propositions du Beifahrer et de l'assistant citent le passé sur lequel elles s'appuient ; les leçons écrites par les humains reviennent à la planification d'un chantier semblable (dimension 4), dans la phrase du Beifahrer.
2. **Un refus motivé est retenu.** Une proposition refusée ne revient pas sans un fait nouveau (règle du Kompass, déjà écrite).
3. **La boucle fermée a sa question.** « Was hat Josan diese Woche verhindert ? » répond à la Geschäftsführung : les propositions acceptées et le problème évité, les propositions refusées et ce qui est arrivé, mesuré honnêtement, et rien de plus (dimension 7).
4. **Le Wörterbuch de la maison** (§3.4) grandit par les corrections.
5. **Trois indicateurs par profil** : part des phrases comprises, part des ordres accomplis sans retouche, part des réponses jugées « hilfreich » (existe).

## 10 La frontière des données : la décision 56 renouvelée, trois chemins

La décision 56 dit : rien ne sort de la maison, aucun modèle externe. Ce concept tient entièrement sans modèle : la grammaire du §3 est déterministe, les faits viennent du Faktenraum, les gestes passent les portes. Pour l'étage d'après, trois chemins, et c'est le propriétaire qui choisit :

1. **Aucun modèle.** La lecture par grammaire, la formulation par les phrases de la maison. Limite : on parle à Josan avec les mots de la maison, pas avec n'importe lesquels.
2. **Un modèle sur l'appareil.** Un petit modèle chargé une fois dans le navigateur (WebGPU), qui tourne hors ligne et dont rien ne sort de l'appareil. Son rôle se limite à la lecture (la phrase vers les cases) et à la formulation ; il ne voit jamais un fait qu'il n'a pas à voir, et il ne décide de rien. Coûts : un téléchargement de l'ordre du gigaoctet, la mémoire du téléphone, la vitesse ; les ordinateurs du bureau le portent, les téléphones inégalement.
3. **Un modèle hébergé dans le compte de la maison.** L'app tourne déjà chez Cloudflare ; un modèle y tournerait sous le même compte, avec des faits anonymisés et un contrat de traitement (AVV), à faire valider par le Datenschutzbeauftragter. Rien ne part chez un tiers que la maison n'a pas choisi.

Dans les trois chemins, le Faktenraum reste le seul qui sait, le modèle ne reçoit que ce que la grammaire ne lit pas, et un geste passe toujours une porte après un oui.

## 11 Ce qui ne bouge pas

Le droit du profil se juge avant toute lecture et avant tout geste. Trois états partout, jamais un zéro inventé. Une porte par geste, avec sa garde et sa trace « über den Assistenten ». Un oui avant tout ce qui écrit. Réversible là où la porte le permet, dit là où elle ne le permet pas. Aucune décision automatique sur une personne. Aucune règle de droit ou d'argent déduite d'une statistique. La version 1 des sept dimensions reste le socle ; ce concept est son deuxième étage, pas sa réécriture.

## 12 Ce qui se mesure

1. Le corpus de phrases, questions et ordres, par profil et par langue, rejoué à chaque commit ; chaque phrase mal lue sur le terrain devient un cas du corpus, la question du 01.10 la première.
2. La part des ordres accomplis sans retouche, et le compte rendu exact des exécutions partielles, lus par le banc sur les états rendus, jamais sur les lignes.
3. Le Beifahrer : phrases montrées, suivies, refusées, reportées ; et son taux de silence, parce qu'un Beifahrer qui parle toujours n'est plus écouté.
4. Les sondes d'écran à 375, 1440 et 2560 px, téléphone et bureau, avec captures avant et après.
5. La boucle fermée : ce qui a été évité, mesuré, et ce qui ne l'a pas été.

## 13 Les lots, dans l'ordre de construction

A. La grammaire de la maison (§3), « Verstanden als », la mémoire de conversation, le corpus par profil et par langue.
B. Le catalogue des ordres (§4.1), les dix premiers ordres sur les portes existantes, la Vorschau der Ausführung, le compte rendu exact, « rückgängig », le Auftragsbuch.
C. Le Beifahrer (§5) : la composante, d'abord dans le Wochenplan, le Lohn et la fiche Auftrag.
D. Le Planungsassistent (§6) : les cinq bandeaux en phrases, gestes et ordres ; « Zu tun » regroupé (clause 379) ; la maison de la matrice ; la simulation par la phrase.
E. Le Prüfassistent (§7) : anomalies groupées, ordres, Beifahrer dans le Lohn, les deux paies.
F. La Herkunft (§8) sur les nombres, en commençant par ceux de la capture.
G. Le relais entre profils (§4.3).
H. La mémoire, la boucle fermée et le Wörterbuch (§9).
I. Les ordres permanents (§4.2, règle 6), si accordés.
J. La frontière des données (§10), selon la décision.

Chaque lot : bancs à deux étages, Gate Sweep, chaîne, staging, captures, puis les deux mondes. Les lots A et B d'abord, parce qu'ils portent le second message mot pour mot ; C et D ensuite, parce qu'ils portent la capture.

## 14 Les sept questions à le propriétaire

1. Les ordres permanents (« jeden Freitag … ») sont-ils permis, sachant que chacun prépare et attend un oui à chaque fois ?
2. La frontière des données : chemin 1, 2 ou 3 du §10 ?
3. Le Beifahrer parle-t-il dans tous les écrans, ou seulement dans l'accueil, le Wochenplan, le Lohn et la fiche Auftrag pour commencer ?
4. Quels ordres peuvent s'exécuter sans oui ? Proposition : aucun de ceux qui écrivent ; seuls les rappels à soi-même et les veilles.
5. Le mot à l'écran : « Josan denkt mit », ou « Hinweis » ?
6. Qui tient le Wörterbuch de la maison : l'Administrator seul, ou chaque Teamleiter pour son équipe ?
7. « Mach das rückgängig » sur une chaîne dont une étape a prévenu des personnes : défaire le plan et envoyer un second message, ou refuser le retour en arrière ?
