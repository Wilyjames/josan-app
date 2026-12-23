# Die neun Motoren nach vorne — constat, comptages, plan (23.12.2026)

Fourche MOTOREN de COORD2. Messages 150 à 152 du Chef : « les fonctionnalités des 9 moteurs sont cachées.. toutes les fonctionnalités doivent être rapidement accessibles », « les moteurs sont-ils ultra bien intégrés? », « l'information qui remonte est très très pauvre ».

Mesuré sur la page réunie (branche `haupt`), à 1440 × 900 et à 390, en appuyant sur les vrais boutons, avec deux lectures réelles du 23.12.2026 (KW 52) : 12:22, rejouée en local, et 12:50, faite en production avec le profil de la direction. Quand elles diffèrent, c'est celle de 12:50 qui est écrite ici. La page en service (12:00) a été relue à côté. Lecture seule partout. Aucun nom, aucune plaque, aucun montant ici : les textes prêts portent des {Platzhalter}.

## 0. En dix lignes

1. **Réponse à « sont-ils ultra bien intégrés ? » : non.** Les neuf calculent, avec les vraies données, mais la page les cache et dit peu de ce qu'ils savent.
2. 111 fonctions comptées. À l'ouverture (0 clic) : **0**. À 1 clic : **12**. À 2 clics : **62**. À 3 clics : **25**. À 4 clics : **6**. Jamais : **6**.
3. 89 fonctions demandent en plus de défiler : l'écran d'un moteur fait jusqu'à 10 284 px de haut pour 836 visibles.
4. Le chemin court passe par « Mehr durchrechnen », tout en bas de l'onglet Simulation. L'autre chemin (Ebenen → « Die neun Motoren » → un moteur) coûte 3 clics avant la première fonction.
5. À l'ouverture, aucun moteur n'est nommé ; on ne voit qu'un résultat du moteur 4 (« Bester Vorschlag »), pour un seul cas.
6. La fenêtre « Die neun Motoren » contredit les écrans des moteurs (section 3.2) : elle lit un autre calcul.
7. « Übernehmen » existe dans 2 moteurs sur 9 (le 1, et le 4 pour le cas et la semaine) et mène à un vrai geste de l'app, mais les clés sont éteintes en production : aujourd'hui, c'est une répétition.
8. Livrés par l'app et jamais montrés : le mandat tout prêt du moteur 1, 30 Vorgänge + 5 processus + 30 étapes du moteur 3, la crise du jour du moteur 4.
9. Toujours vides aujourd'hui : logement (0 maison), semaines suivantes (0 Wochenplan), fiabilité de la prévision (0 prévision échue), gestes faits seul (0 en 28 jours).
10. La solution (section 4) : une bande de neuf plaques, visible à l'ouverture, un vrai résultat par plaque ; un clic ouvre le moteur avec toutes ses fonctions en lignes. Après : **0 clic : 9 résultats ; 1 clic : les 111 fonctions, chacune avec sa valeur du moment ; 2 clics : leur contenu ; 3 clics : rien.**

## 1. Par moteur, fonction par fonction

Entrée : **E** = lu dans l'app · **R** = calculé · **S** = valeur standard ou réglage · **P** = saisie de la Probe. « Clics » = depuis l'ouverture, par le chemin le plus court. « Profondeur » = distance sous le bord de l'écran.

### 1.1 Vom Ziel her (Simulation inversée)

Entrées : Wochenplan, Nachweise, véhicules (lus) ; trajets **estimés** (50 km/h + 15 Min.) ; prix du contrat (lus). Chemin : onglet Simulation → tout en bas → « Vom Ziel her ».

| Nr. | Funktion (Text der Seite) | Entrée | Ce qu’il rend aujourd’hui | État | Clics | Profondeur |
|---|---|---|---|---|---|---|
| 1.1 | Ziel wählen (Woche, 3 Tage, 3 Nächte, jede Baustelle) | E | 7 buts : semaine, 3 jours, 3 nuits, 4 Baustellen (16 à 221,5 Std.) | plein | 2 | après défilement |
| 1.2 | Zielstunden mit dem Schieber | P | jusqu’à 221,5 Std. | plein | 2 | après défilement |
| 1.3 | Offen, möglich, machbar, gesichert | R | 221,5 ouvertes · 215,2 possibles · 213,5 faisables · 0 gesichert · 6,3 déjà passées | plein | 2 | après défilement |
| 1.4 | Kommt der Ersatz rechtzeitig? | R+S | 1 Schicht en cours : le remplaçant arriverait à 14:41, après la fin ; les 6 autres à l’heure. Distance connue par un seul trajet | à moitié | 2 | 63 px plus bas |
| 1.5 | Fahrzeit ändern, neu rechnen | P | un champ par Baustelle | plein | 2 | 231 px plus bas |
| 1.6 | Wenigste Schritte, Personen, Fahrzeuge, bis wann entscheiden | R | 20 étapes, 2 personnes, 2 véhicules, à décider avant 14:00 | plein | 2 | 449 px plus bas |
| 1.7 | Schicht für Schicht | R | 21 Schichten | plein | 3 | 531 px plus bas |
| 1.8 | Obergrenze der Mehrkosten | P | 2 changements de véhicule sans prix : plafond jamais sûr | à moitié | 2 | 660 px plus bas |
| 1.9 | Andere Kombination vergleichen | R | « gibt es für dieses Ziel nicht » | plein | 2 | 747 px plus bas |
| 1.10 | Die Schritte mit Person und Frist | R | 20 étapes avec personne ou véhicule et date limite | plein | 2 | 975 px plus bas |
| 1.11 | Sind die Schritte machbar? | R | 3 points, les 3 « offen » | à moitié | 2 | 1000 px plus bas |
| 1.12 | Probe: Fahrer oder Fahrzeug fällt aus | R | 8 essais : 6 conducteurs, 2 véhicules | plein | 2 | 2453 px plus bas |
| 1.13 | Was nie angetastet wird | S | 83 Schichten confirmées. La phrase dit encore « nie: ein fehlender Nachweis », contraire à la règle « ohne Sperre keine Blockade » | phrase fausse | 2 | 2750 px plus bas |
| 1.14 | Was fehlt: kleinste Lockerung | R | 1 cas : aucun assouplissement possible (heure déjà passée) | plein | 2 | 2929 px plus bas |
| 1.15 | Diese Schritte übernehmen (Probe) | Probe | le vrai geste existe, clé éteinte | éteint | 2 | après défilement |
| 1.16 | Fertiger Auftrag der App in vier Sätzen, sparsam oder robust | E+R | 4 phrases, 2 variantes, 5 buts déjà calculés par l’app : lus nulle part | jamais montré | jamais | – |

**Geste :** « Diese Schritte übernehmen » : vrai geste (personnes et véhicules, l'app relit, un humain dit Ja). Clé éteinte.

### 1.2 Geht es auf? (Faisabilité globale)

Entrées : Wochenplan, équipes, véhicules, Material (lus). « Unterkunft: erfüllt » alors qu'aucune maison n'est lue : à dire « nicht nötig » ou « nicht gelesen », pas « erfüllt ». Chemin : Simulation → tout en bas → « Geht es auf? ».

| Nr. | Funktion (Text der Seite) | Entrée | Ce qu’il rend aujourd’hui | État | Clics | Profondeur |
|---|---|---|---|---|---|---|
| 2.1 | Urteil für die ganze Woche | R | « Noch nicht sicher », 10 conditions ouvertes | plein | 2 | après défilement |
| 2.2 | Besetzt, offen, gesichert | E | 1.076 de 1.179,5 Std. ; 121 Schichten | plein | 2 | après défilement |
| 2.3 | Acht Bedingungen je Schicht | E+R | 2 remplies, 1 manque, 1 bloquée, **4 sur 8 « nicht gelesen »** | à moitié | 2 | après défilement |
| 2.4 | Logistik: Betten, Fahrten, Ankunft, Fahrzeuge, Material | R+S | 9 trajets : 3 calculables, 3 estimés, 3 sans moyen de transport connu ; 2 véhicules à confirmer ; 0 lit | à moitié | 2 | 235 px plus bas |
| 2.5 | Drei Rechenarten im Vergleich | R | 41,2 · 73,2 · 73,2 Std. | plein | 2 | 812 px plus bas |
| 2.6 | Wer wird doppelt verlangt? | R | 1 personne demandée deux fois, 32 Std. | plein | 2 | 1070 px plus bas |
| 2.7 | Wer bekommt die Person? | R | 2 Baustellen | plein | 3 | 1557 px plus bas |
| 2.8 | Jede Baustelle der Woche | E+R | 8 Baustellen, dont 4 qui tiennent | plein | 2 | 1544 px plus bas |
| 2.9 | Die Wochen danach | E | 2 semaines, **0 Wochenplan** : rien à vérifier | vide | 2 | 2445 px plus bas |
| 2.10 | Schicht für Schicht | R | 21 Schichten | plein | 3 | après défilement |
| 2.11 | Nachweis für die Disposition | R | une fenêtre, prête à copier | plein | 3 | après défilement |

**Geste :** Aucun « Übernehmen » : renvoie au meilleur plan. Le Nachweis für die Disposition s'ouvre en fenêtre.

### 1.3 Was folgt daraus? (Propagation des conséquences)

Entrées : le cas ouvert (calculé), les événements de l'app (lus). Chemin : « Alle Folgen » sur la première page. Seul moteur déjà près de l'ouverture, mais seulement pour UN cas.

| Nr. | Funktion (Text der Seite) | Entrée | Ce qu’il rend aujourd’hui | État | Clics | Profondeur |
|---|---|---|---|---|---|---|
| 3.1 | Kette der Reihe nach, mit Stunden | R | 9 lignes, dont 6 fois « Einsatzleitung » de suite | à moitié | 1 | visible |
| 3.2 | Ohne Handeln oder mit Vorschlag | R | 4 vues (rien faire, A, B, C) | plein | 1 | visible |
| 3.3 | Durch die sieben Bahnhöfe | R | 7 Bahnhöfe | plein | 2 | visible |
| 3.4 | Was offen bleibt: Posten, Fahrt, Nachweis, Rechnung | R | 4 : Posten, Fahrt, Nachweis, Rechnung | plein | 1 | visible |
| 3.5 | Zahlen im ganzen Betrieb | E | 54 événements, 45 Vorgänge, en 3 nombres seulement | à moitié | 1 | 1155 px plus bas |
| 3.6 | Liste aller Vorgänge mit Frist und wer dran ist | E | 30 lignes livrées par l’app (sur 45) : **0 montrée** ; 30 sur 30 sans lieu ni heures | jamais montré | jamais | – |
| 3.7 | Laufende Abläufe: an welchem Schritt es hängt | E | 5 processus en cours et 30 étapes en attente livrés : **0 montré** | jamais montré | jamais | – |
| 3.8 | Die acht Bedingungen danach | R | 8 conditions, avant et après | plein | 2 | 645 px plus bas |
| 3.9 | Was fehlt auf der Rechnung (Stunden, Betrag) | R | avec un Vorschlag : heures pour tous, montant pour la direction ; sans : seulement les heures | plein | 2 | visible |

**Geste :** « Vorschläge prüfen » : renvoie au moteur 4.

### 1.4 Bester Plan (Optimisation automatique)

Entrées : comme les moteurs 1 et 2. Chemin : onglet Simulation (le cas) ; tout en bas → « Der beste Plan » (la semaine).

| Nr. | Funktion (Text der Seite) | Entrée | Ce qu’il rend aujourd’hui | État | Clics | Profondeur |
|---|---|---|---|---|---|---|
| 4.1 | Vorschläge A bis C für den Fall | R | 3 propositions | plein | 1 | visible |
| 4.2 | Empfehlung mit Grund | R | 1, avec sa raison | plein | 1 | 1146 px plus bas |
| 4.3 | Was es andere Baustellen kostet | R | par proposition | plein | 1 | visible |
| 4.4 | Was wäre, wenn (Absage, Ausfall) | P | refus, panne | plein | 1 | 329 px plus bas |
| 4.5 | Wer geprüft wurde, warum andere nicht gehen | R | personnes écartées avec la raison | plein | 2 | 696 px plus bas |
| 4.6 | Schritt für Schritt | R | par proposition | plein | 2 | 476 px plus bas |
| 4.7 | Was sich danach ändert | R | par proposition | plein | 2 | 521 px plus bas |
| 4.8 | Kosten und Machbarkeit | R | par proposition | plein | 2 | 566 px plus bas |
| 4.9 | Entscheidungskarte | R | une fenêtre | plein | 2 | visible |
| 4.10 | Durchspielen auf der Karte | R | sur la carte | plein | 1 | visible |
| 4.11 | Vorschlag übernehmen (Probe) | Probe | le vrai geste existe, clé éteinte | éteint | 1 | visible |
| 4.12 | Plan A bis C für die ganze Woche | R | 3 plans de 213,5 Std., dits « gleichwertig » alors que A demande 2 personnes, B et C 3 | à moitié | 2 | 122 px plus bas |
| 4.13 | So ist der Plan gesucht | R | 136 combinaisons, recherche complète | plein | 3 | 1043 px plus bas |
| 4.14 | Nebenwirkungen | R | 6 lignes, dont 5 identiques (« Ein freies Fahrzeug zuordnen. ») | pauvre | 2 | 2130 px plus bas |
| 4.15 | Ist der Plan machbar? | R | « nur unter Vorbehalt: 10 offen » | plein | 2 | 2320 px plus bas |
| 4.16 | Engste Nacht und Engpass | E+R | 23.12., 11 Schichten, Monteur/Lokführer : 0 libre. Ne dit ni où, ni combien d’heures, ni quoi faire | pauvre | 2 | 3372 px plus bas |
| 4.17 | Wochenplan übernehmen (Probe) | Probe | le vrai geste existe, clé éteinte | éteint | 2 | après défilement |
| 4.18 | Krise von heute: Fristen, ohne Handeln, drei Pläne | E+R | titre, 2 Schichten en danger, 16 Std., délais, « ohne Handeln », 3 plans : livrés, **jamais montrés ici** | jamais montré | jamais | – |
| 4.19 | Was aus dem Plan folgt, Bahnhof für Bahnhof | R | dit 72 Std. planifiées puis 73,2 travaillées, alors que le haut dit 213,5 | contradiction | 2 | 2700 px plus bas |

**Geste :** « Übernehmen » pour le cas et pour la semaine : vrai geste. Clé éteinte.

### 1.5 Was hält sie aus? (Résilience)

Entrées : Wochenplan, distances des collègues (estimées), règles. Chemin : Simulation → tout en bas → « Was hält es aus? ».

| Nr. | Funktion (Text der Seite) | Entrée | Ce qu’il rend aujourd’hui | État | Clics | Profondeur |
|---|---|---|---|---|---|---|
| 5.1 | Jeder Ausfall für sich | R | 33 pannes testées, 22 ouvrent 57 Schichten (517 Std.), 11 sans effet | plein | 2 | après défilement |
| 5.2 | Echter Ersatz und letzte Abfahrt | R+S | remplaçant, distance, dernière heure de départ | plein | 2 | 385 px plus bas |
| 5.3 | Wenn auch der Ersatz ausfällt | R | un nom de repli | plein | 3 | 585 px plus bas |
| 5.4 | Bis wann gilt das? | R | date et heure | plein | 3 | 630 px plus bas |
| 5.5 | Alle Prüfungen | R | 3 points ouverts | plein | 3 | 630 px plus bas |
| 5.6 | Ampel und wer es klärt | R | couleur et qui lève le point | plein | 2 | 287 px plus bas |
| 5.7 | Mehrere Ausfälle zugleich | R | choix libre de personnes et véhicules | plein | 3 | après défilement |
| 5.8 | Krise selbst zusammenstellen | P | 22 choix, plus « kein Bett » et « erste Absage » | plein | 3 | après défilement |
| 5.9 | Wer fährt wann los? (Kalender) | R | départs, jour par jour, après quelques secondes de calcul | plein | 4 | après défilement |
| 5.10 | Ganze Ereignisse durchspielen | E+R | 16 scénarios | plein | 3 | après défilement |
| 5.11 | Eine Unterkunft fällt aus | E | **0 maison, 0 lit** : toujours vide | vide | 2 | 1246 px plus bas |
| 5.12 | Als Annahme übernehmen | P | devient une hypothèse de la Probe, pas un geste | plein | 2 | 728 px plus bas |
| 5.13 | Krise durchrechnen, Schlag für Schlag | R | tout le plan recalculé à chaque coup | plein | 4 | visible |

**Geste :** « Als Annahme übernehmen » : hypothèse seulement. Il manque « Reserve jetzt anfragen ».

### 1.6 Was kommt? (Prévision temporelle)

Entrées : Wochenplan, délais, mesures hebdomadaires (lus). Chemin : onglet Vorschau ; le détail derrière « Mehr zur Vorhersage ».

| Nr. | Funktion (Text der Seite) | Entrée | Ce qu’il rend aujourd’hui | État | Clics | Profondeur |
|---|---|---|---|---|---|---|
| 6.1 | Fünf Zeiträume mit dem größten Risiko | R | 5 périodes, 5 titres | plein | 1 | visible |
| 6.2 | Was hilft, und gleich lösen | R | une aide par risque | plein | 1 | visible |
| 6.3 | Im Einzelnen: Fristen, Schichten, Personen | E | 155 délais à venir | plein | 2 | 134 px plus bas |
| 6.4 | Stunden je Bahnhof für 7, 30, 90 Tage | E+R | **3 Bahnhöfe sur 7** ; 4 : « erst 1 von 3 nötigen Wochen » | à moitié | 3 | 1558 px plus bas |
| 6.5 | Worauf das beruht | E | règle et semaines lues | plein | 2 | 1705 px plus bas |
| 6.6 | Fristen, die schon vorbei sind | E | 94 délais dépassés | plein | 2 | 207 px plus bas |
| 6.7 | Vorhersage gegen Ist | E | 12 prévisions, 0 échue : fiabilité jamais mesurée | vide | 3 | après défilement |
| 6.8 | Übungen im Rückblick | E+R | 30 exercices | plein | 3 | 191 px plus bas |
| 6.9 | Kosten: geschätzt gegen bezahlt | E | 92 trajets comparés | plein | 3 | 209 px plus bas |
| 6.10 | Warnungen: Was wurde daraus? | E | par sorte d’alerte | plein | 3 | 265 px plus bas |

**Geste :** « Das jetzt lösen » : ouvre le cas. Pour les délais (Scheine), aucun geste.

### 1.7 Was kostet es? (Jumeau économique)

Entrées : trajets, Tankbelege, contrats, coûts enregistrés (lus) ; vitesse, prix du lit (réglages). Montants : direction et administrateur seulement. Chemin : Simulation → tout en bas → « Was kostet es? ».

| Nr. | Funktion (Text der Seite) | Entrée | Ce qu’il rend aujourd’hui | État | Clics | Profondeur |
|---|---|---|---|---|---|---|
| 7.1 | Vorschläge im Vergleich | R | 3 propositions, mêmes heures, mêmes kilomètres | plein | 2 | 8753 px plus bas |
| 7.2 | Fahrten einzeln | R+S | 4 trajets, 738 km, tous estimés | à moitié | 2 | 201 px plus bas |
| 7.3 | Eigene Entfernung eintragen | P | un champ par trajet | plein | 2 | 321 px plus bas |
| 7.4 | Erlös nach Vertragsposition | E | position du contrat | plein | 2 | 368 px plus bas |
| 7.5 | Erlös minus Mehrkosten | R | sans salaire | plein | 2 | 506 px plus bas |
| 7.6 | Entscheidungskarte | R | une fenêtre | plein | 3 | après défilement |
| 7.7 | Schätzung und Ausgabe | E | mène à la comparaison | plein | 3 | après défilement |
| 7.8 | Stimmen die Schätzungen? | E | 92 comparés, 46 sans Tankbeleg, 2 sans estimation, 0 nuit | à moitié | 2 | 915 px plus bas |
| 7.9 | Annahmen zum Geld (Tempo, Bett, Obergrenze) | S | 50 km/h, 15 Min., lit dès 400 km ou 180 Min. ; **l’app est réglée sur 1.500 km / 18.000 Min.** | réglage | 2 | 1068 px plus bas |
| 7.10 | Das Projekt dahinter: Budget und Leistungsverzeichnis | E | 17 positions, budget « zu bestätigen » | à moitié | 2 | 1370 px plus bas |
| 7.11 | Kosten des besten Plans der Woche | R | 6 trajets, 811 km, 2 changements de véhicule sans prix | à moitié | 2 | 2016 px plus bas |
| 7.12 | Was die Baustellen bisher gebracht haben | E | 95 projets et Baustellen ; **68 « Defizit vermutet »** seulement parce qu’aucune facture n’est saisie ; tableau de 91 lignes | trompeur | 2 | 3011 px plus bas |

**Geste :** Aucun geste, seulement un renvoi aux finances. Il manque « fehlenden Preis eintragen ».

### 1.8 Gelernt (Mémoire décisionnelle)

Entrées : réponses aux Wochenpläne, propositions, cas résolus (lus), toujours en comptages. Chemin : Verlauf → « Gelernt » ; le détail derrière « Mehr », puis un onglet.

| Nr. | Funktion (Text der Seite) | Entrée | Ce qu’il rend aujourd’hui | État | Clics | Profondeur |
|---|---|---|---|---|---|---|
| 8.1 | Was die App weiß | E | 1.036 réponses, 43 refus, 7 incertaines | plein | 2 | visible |
| 8.2 | Was sich dadurch ändert | R | « kein Vorschlag » : ne change rien aujourd’hui | sans effet | 2 | visible |
| 8.3 | Lehren, gelöste Fälle, Lernstufen | E | 129 cas résolus, 11 sortes | plein | 3 | 1061 px plus bas |
| 8.4 | Entscheidungen: Wahl, Grund, Ergebnis | E | 331 propositions, **0 décidée**, 1 exécutée | presque vide | 4 | 1529 px plus bas |
| 8.5 | Antworten: wer oft absagt, wo | E | 17 personnes avec Abzug | plein | 4 | 418 px plus bas |
| 8.6 | Vorhersage von damals, Ergebnis von heute | E | 4 semaines | à moitié | 4 | visible |
| 8.7 | Hilft das Gedächtnis auf Dauer? | E+R | 4 semaines : trop peu pour juger | à moitié | 4 | 308 px plus bas |

**Geste :** Aucun geste.

### 1.9 Autopilot (Autopilote évolué)

Entrées : réglages d'autonomie, actions, ordres, journal (lus). Chemin : Simulation → tout en bas → « Autopilot ».

| Nr. | Funktion (Text der Seite) | Entrée | Ce qu’il rend aujourd’hui | État | Clics | Profondeur |
|---|---|---|---|---|---|---|
| 9.1 | Zustand umschalten (Probe) | Probe | 3 états | plein | 2 | après défilement |
| 9.2 | Alter der Daten | E | 1 Min. | plein | 2 | après défilement |
| 9.3 | Stand: ausgeführt, vorgeschlagen, blockiert | E | 0 fait · 9 proposés · 13 retardés · 3 bloqués | plein | 2 | 392 px plus bas |
| 9.4 | Nächster Durchgang (Probe) | Probe | +15 Min. | plein | 2 | après défilement |
| 9.5 | Von Hand übernehmen (Probe) | Probe | oui | plein | 2 | après défilement |
| 9.6 | Störung proben | Probe | 2 pannes possibles | plein | 2 | 633 px plus bas |
| 9.7 | Aktionen: was, warum, wer, Einspruch | E | 25 actions | plein | 3 | après défilement |
| 9.8 | Echte Aufträge, die warten | E | 331 ordres : 208 propositions, 121 attendent un oui | plein | 3 | 7648 px plus bas |
| 9.9 | Stufen und Bereiche | E | 5 niveaux, 9 domaines | plein | 3 | après défilement |
| 9.10 | Schalter, Grenzen, Regeln | E | lecture seule | plein | 3 | 921 px plus bas |
| 9.11 | Protokoll und warum er stand | E | journal | plein | 3 | après défilement |
| 9.12 | 28 Tage echter Verlauf | E | 28 jours : **0 geste fait seul** | vide | 3 | après défilement |
| 9.13 | Echter Stopp je Bereich | E | le vrai stop par domaine existe, clé éteinte | éteint | jamais | – |
| 9.14 | Ja, Nein, Einspruch in der App | E | le vrai Ja / Nein / Einspruch existe, clé éteinte | éteint | jamais | – |

**Geste :** Seulement la Probe. Le vrai stop par domaine et Ja / Nein / Einspruch existent, clés éteintes.

## 2. Le total

| Moteur | Fonctions | 0 clic | 1 | 2 | 3 | 4 | jamais |
|---|---|---|---|---|---|---|---|
| 1 Vom Ziel her | 16 | 0 | 0 | 14 | 1 | 0 | 1 |
| 2 Geht es auf? | 11 | 0 | 0 | 8 | 3 | 0 | 0 |
| 3 Was folgt daraus? | 9 | 0 | 4 | 3 | 0 | 0 | 2 |
| 4 Bester Plan | 19 | 0 | 6 | 11 | 1 | 0 | 1 |
| 5 Was hält sie aus? | 13 | 0 | 0 | 5 | 6 | 2 | 0 |
| 6 Was kommt? | 10 | 0 | 2 | 3 | 5 | 0 | 0 |
| 7 Was kostet es? | 12 | 0 | 0 | 10 | 2 | 0 | 0 |
| 8 Gelernt | 7 | 0 | 0 | 2 | 1 | 4 | 0 |
| 9 Autopilot | 14 | 0 | 0 | 6 | 6 | 0 | 2 |
| **Total** | **111** | **0** | **12** | **62** | **25** | **6** | **6** |

- Sur les 105 fonctions atteignables, 89 demandent de défiler, 16 non.
- État : 75 rendent un vrai résultat complet, 15 un résultat à moitié (source manquante ou estimée), 6 sont vides ou sans effet aujourd'hui, 5 sont éteintes, 4 ne sont jamais montrées, 6 disent quelque chose de pauvre, de faux ou de contraire.
- Téléphone 390 : exactement les mêmes nombres de clics, fonction par fonction ; 87 fonctions demandent de défiler, la plus basse est à 8 242 px sous le bord.

## 3. Ce qui est débranché, mort, toujours vide, ou faux

### 3.1 Calculé par l'app, jamais montré

| Nr. | Quoi | Où c'est livré | Où ça se perd | Quoi faire |
|---|---|---|---|---|
| A | Le mandat tout prêt du moteur 1 : quatre phrases, version sparsam et robust, 5 buts déjà calculés | bloc `RE.m.ziel` | la page ne lit jamais ce bloc | une ligne « Als Auftrag ausgeben » en haut du moteur 1 |
| B | 30 Vorgänge avec délai et « fertig, wenn », 30 étapes en attente, 5 processus en cours | `RE.m.folgen.e.li`, `.w`, `.l` | `teile/b7-folgen.js:43` et `:59` ne lisent que les nombres | une liste, triée par urgence |
| C | La crise du jour : titre, 2 Schichten en danger, 16 Std., délais, « ohne Handeln », 3 plans | `RE.m.plan.p.kr` | seul `kr.pl` sert, dans une maison (`echt.js:54`) | un groupe « Krise von heute » dans le moteur 4 |

**Avant de montrer B, l'app doit mieux livrer** (sinon on affiche une liste pauvre) : 30 lignes sur 30 arrivent sans lieu et sans heures, 16 sont identiques, les plus vieilles sont en retard depuis le 14.12. Cause lue dans le code, pas rejouée : tri par la plus vieille date dans `ville-propagation/modell.js`, puis coupe à 30 dans `planspielFassung/direkt/teile/motoren.js` ; on garde les plus vieux dossiers et on coupe les autres. À faire : cette semaine d'abord, avec Baustelle, Schicht et heures, et regrouper les lignes identiques.

### 3.2 Contraire ou faux aujourd'hui

| Où | Dit | L'écran du moteur dit | Correction |
|---|---|---|---|
| Fenêtre des neuf, moteur 4 | « rettet 73,2 Std., 30,3 bleiben offen » | 213,5 sur 221,5 ; 8 restent | une seule source : `KOMB()[0]` et `STUNDEN.rechne` |
| Fenêtre, moteur 2 | « 103,5 Std. offen in 10 Schichten » | 221,5 Std. ouvertes en 21 Schichten | pareil : ajouter les 142 Std. sans véhicule |
| Fenêtre, moteur 5 | « Keiner der 33 … kostet Stunden » | « 22 Ausfälle reißen Schichten auf » | dire les deux : 22 ouvrent, 0 sans remplaçant |
| Fenêtre, moteur 1 | « 8 Std. bleiben auch mit Verstärkung offen » | 215,2 sur 221,5 possibles, 6,3 déjà passées | pareil |
| Moteur 4, « Was aus diesem Plan folgt » | 72 Std. planifiées, 73,2 travaillées | 213,5 Std. en haut du même écran | même base partout ; jamais plus d'heures travaillées que planifiées |
| Moteur 4, Nebenwirkungen | « Beginn erst um 12:50 Uhr » pour la Schicht en cours | moteur 1 : arrivée 14:41, après la fin | ne plus proposer ce remplacement |
| Moteur 7, Baustellen | « 0 unvollständig », 68 fois « Defizit vermutet », 4 projets en négatif | même écran : « Erfasst ist noch keine Ausgangsrechnung » | « Ergebnis offen: noch keine Rechnung eingetragen » ; jamais un déficit sans recette lue |
| Moteur 9 | « 202 echte Vorschläge warten » | 208 sous « Aktionen » | une seule lecture |
| Moteur 2 | Unterkunft « erfüllt » | moteur 5 : « 0 Häuser gelesen » | « nicht nötig » seulement si la distance le prouve |
| Moteur 1, « nie angetastet » | « nie … ein fehlender Nachweis » | règle du Chef (messages 142 et 146) : ohne Sperre keine Blockade | lire l'état de la Sperre ; éteinte, la phrase disparaît |

### 3.3 Toujours vide aujourd'hui (branché, mais sans matière)

- Moteur 2, semaines suivantes : aucun Wochenplan pour les KW 53 et 1.
- Moteur 5, logement : 0 maison, 0 lit dans l'app.
- Moteur 6, fiabilité : 12 prévisions faites, aucune échue ; heures pour 3 Bahnhöfe sur 7.
- Moteur 7, résultat : aucune facture sortante dans l'app, donc aucun vrai résultat, pour aucun projet. La règle du lit de l'app est à 1.500 km / 18.000 Min. : aucun lit n'est jamais demandé.
- Moteur 8, décisions : 331 propositions, 0 décidée. Il apprend des réponses, pas des décisions ; il ne change rien aujourd'hui.
- Moteur 9 : 1.394 gestes sur 1.535 permis seul, 0 fait seul en 28 jours.

### 3.4 Éteint en production (clés lues à 14:12)

`planspiel:fassung_geste_1223`, `fassung_einstellen_1223`, `fassung_stopp_1223`, `fassung_antwort_1223`, `fassung_alle_profile_1223` sont absentes, donc éteintes. Effet : « Übernehmen » (moteurs 1 et 4), le vrai stop et Ja / Nein / Einspruch (moteur 9) ne sont que des répétitions. Le code existe et a ses épreuves ; c'est le Chef qui allume.

### 3.5 Demandé par le concept, absent de la page

- Moteur 1 : partir de **chaque** écart (« Was braucht es dafür? » sur chaque cas), pas seulement de la semaine.
- Moteur 3 : les dossiers actifs de **toute** l'entreprise (seulement des nombres).
- Moteur 6 : le risque aux cinq horizons pour **chaque** Bahnhof (3 sur 7).
- Moteur 8 : rappeler les cas comparables du même genre, échecs compris (aujourd'hui : par personne seulement).
- Dans l'app (V2), mais pas dans le Planspiel : la réserve fixée par la direction, l'effet d'une réponse, les préférences. L'effet d'un achat : pas trouvé dans le code.

## 4. Le plan, pour une fenêtre qui programme

### 4.1 La bande « Die neun Motoren »

- **Place :** pleine largeur, juste sous la tête, au-dessus de la ville et du panneau. La ville actuelle reste, on ajoute. Hauteur 96 (en Vollbild : 44, une ligne : point, nom, valeur).
- **Forme :** une seule surface `--p1`, une ligne fine dessous, neuf colonnes séparées par la ligne fine. Pas de boîte par plaque, pas de bouton plein : toute la plaque se touche.
- **Largeur :** 1440 → 160 par plaque (136 pour le texte) ; 1906 → 211. Sous 1440 : la rangée glisse, plaques de 160, « Alle neun » à droite.
- **Dans la plaque, de haut en bas :** point de couleur + nom (12.5/18, `--txt2`) ; nombre (24/28) + unité (14/21) ; une phrase de 40 signes au plus (12.5/18, deux lignes au plus, `--txt`).
- **État :** le point et un mot, jamais une boîte colorée. « ruft dich » : trait de 2 en haut dans la même couleur. Le mot s'affiche à 1906 ; à 1440 il est lu par la voix et au survol.
- **Ordre fixe 1 à 9** : on retrouve toujours un moteur au même endroit. Au téléphone seulement : « ruft dich » d'abord.
- **Téléphone 360 et 390 :** première ligne de la feuille du bas, rangée qui glisse, plaques 164 × 96, deux visibles et le bord de la troisième ; « Alle neun » → feuille 3 × 3. Doigt ≥ 44 partout.
- **Modèle prêt :** `MOTOREN-VORNE-bande.html` et `MOTOREN-VORNE-bande-1440.png`, à côté de ce fichier, avec les neuf phrases ci-dessous. Mesuré à 1440, 1906, 390 et 360 : chaque nom, chaque nombre et chaque phrase tient, deux lignes au plus, rien de coupé. Contenu toujours aligné en haut.
- **Vitesse :** rien ne se calcule avant la première image. La plaque dit « rechnet », puis se remplit quand le calcul de l'arrière-plan arrive ; elle ne bouge plus de taille. Chaque nouvelle lecture change le nombre sans clignoter.

### 4.2 Les neuf plaques : phrase exacte, variable, cas « rien à dire »

`{…}` = valeur du moment. Lignes de la branche `haupt` e44e9d613ff.

| Nr. | Name | ruft dich: Zahl + Satz | ruhig: Zahl + Satz | fehlt | Quelle (Datei:Zeile) | „ruft dich“, wenn |
|---|---|---|---|---|---|---|
| 1 | **Vom Ziel her** | **{213,5} Std.** · zu retten, entscheide {jetzt / bis heute 14 Uhr} | **0 Std.** · offen. Die Woche hält. — nur Vergangenes offen: **{6,3} Std.** · sind schon vorbei, mehr geht nicht | Wochenplan nicht gelesen | `R.ziel('woche')` stand.js:67 → `STUNDEN.rechne(z, ANFAHRT.alle(KOMB()[0].x))` stunden.js:14 (`mach`, `off`, `rest`) ; Frist wie im Kopf der Ansicht: `bis` teile/b9-sim.js:143 aus `ANFAHRT.bis(s)` anfahrt.js:44. Nicht das kleinste `l[].ab` nehmen: Das ist die laufende Schicht, die niemand mehr erreicht | `mach > 0` und nichts übernommen |
| 2 | **Geht es auf?** | **{10} offen** · zuerst {Nachweis Sakra} klären — rot: **{2} fehlen** · zuerst {Fahrzeug}, dran ist {Fuhrpark} | **Ja** · jede Schicht ist besetzt und machbar | {Fahrzeiten} nicht gelesen | `NEHMEN.logistik(KOMB()[0])` nehmen.js:372 (`offen`, `fehlt`, `urteil`, `erst`, `wer`) ; `erst.name` sagt nur „Qualifikation“, der genaue Name („Nachweis Sakra“) entsteht in teile/b9-sim.js:76 | `urteil !== 'geht'` |
| 3 | **Was folgt daraus?** | **{45} Vorgänge** · zuerst {7} Fahrer, die ausfallen | **0 Vorgänge** · Nichts zieht etwas nach sich. | Vorgänge nicht gelesen | `RE.m.folgen.e.v` und `.a` (heute gelesen in teile/b7-folgen.js:43 und :59) | ein Vorgang ist überfällig |
| 4 | **Bester Plan** | **{2} Personen** · und {2} Fahrzeuge, dann fehlen {8} Std. — übernommen: **{1} von {2}** · haben zugesagt | **Kein Plan** · nötig, alles ist besetzt | Kein Weg gefunden: {Grund} | `KOMB()[0]` teile/a2-szene.js:74 (`x.p`, `x.f`, `of`) ; nach dem Ja `NEHMEN.wocheTeil` nehmen.js:198 | Plan da, noch niemand gefragt |
| 5 | **Was hält sie aus?** | **{3} Ausfälle** · hätten keinen vollen Ersatz | **{22} von {33}** · Ausfällen reißen Schichten auf — keiner: **0 von {33}** · Ausfällen reißen etwas auf | Ausfälle nicht gerechnet | `R.halt()` stand.js:67: `n` (33), `p.length` (22), ohne vollen Ersatz `p.filter(x => x.verl).length` teile/b9-sim.js:235. `voll` heißt nur: fertig gerechnet, sonst „rechnet“ | ein Ausfall ohne vollen Ersatz |
| 6 | **Was kommt?** | **{2} Tage** · dann {laufen 69 Prüfungsscheine ab} | **{8} Tage** · dann {laufen 69 Prüfungsscheine ab} — nichts: **90 Tage** · ohne neue Frist | Fristen nicht gelesen | `VORAUSK.liste(i)` teile/b10-voraus.js:114, der erste Eintrag **ohne** Feld `fall` (was ein Fall ist, steht schon auf der ersten Seite) ; `gew` ist die Zahl, der Tag fehlt als Feld: `ab` ergänzen | dieser Eintrag in 7 Tagen oder weniger |
| 7 | **Was kostet es?** | **{Betrag} €** · Mehrkosten, über deiner Obergrenze | **{Betrag} €** · Mehrkosten für {213,5} Std. — ohne Geldrecht: **{811} km** · in {6} Fahrten für den Plan — kein Plan: **0 €** · Mehrkosten, kein Plan nötig | {2} Preise fehlen (mit der Zahl daneben: „mindestens {Betrag} €“) | `KOSTEN.bilanz(KOMB()[0].x)` kosten.js:86 (`k.eur`, `k.km`, `k.fahrten`, `k.wechsel`, `k.unvoll`, `e.min`), Recht `KOSTEN.darf` :13 | über der Obergrenze |
| 8 | **Gelernt** | **{3} Vorschläge** · sind anders, weil jemand oft absagt | **{17} Personen** · sagen oft ab oder antworten spät | Antworten nicht gelesen | `GED.wirkung()` gelernt.js:136 (`geaendert`) ; Personen ohne neuen Code: `MA.filter((_, i) => (GED.erfahrung(i) \|\| {}).abzug > 0).length` | ein Vorschlag hat sich geändert |
| 9 | **Autopilot** | **{121} warten** · auf dein Ja — steht: **Pause** · seit {12:45} Uhr, {Grund} | **{13:00} Uhr** · nächster Durchgang, nichts wartet | Aufträge nicht gelesen | `ZUSATZ.ged.auto.auftraege.status` (`wartet_ja`, `vorschlag`) autopilot.js:391 ; Stand `AUTO.stand()` :338 ; nächster **echter** Durchgang `RE.m.selbst.a.du.n` :365 (`AUTO.stand().naechster` ist die Probe-Uhr) | `wartet_ja > 0` oder unterbrochen |

„rechnet“ für alle: Name, dann „rechnet …“ an der Stelle der Zahl, ohne Kreisel. Profil ohne Recht: „für dein Profil nicht sichtbar“, nie 0.

Alle neun Quellen sind in der echten Seite nachgerechnet (Seite von 14:26, Lesung von 12:50): Sie liefern genau diese Werte.

**So muss die Bande mit dem Stand von 12:50 aussehen (Probe zur Abnahme):** ruft dich: 1 (213,5 Std.), 2 (10 offen), 3 (45 Vorgänge), 4 (2 Personen), 9 (121 warten) · ruhig: 5 (22 von 33), 6 (8 Tage), 8 (17 Personen) · fehlt: 7 (2 Preise).

### 4.3 Ein Klick → der Motor mit allen Funktionen

Heute: eine Seite von bis zu 10 284 px. Neu, für alle neun gleich:

1. **Kopf** (Titel 22/28): ein Satz mit wer, was, wann, warum, Folge. Darunter **ein** voller Knopf: der nächste Handgriff.
2. **Alle Funktionen als Zeilen**, gleich sichtbar: links der Name, rechts der Wert von jetzt. Zeile 44 am Rechner, 52 am Telefon. In drei oder vier Gruppen mit einer leisen Überschrift. Kein Reiter, kein „Mehr“.
3. **Tippen öffnet die Zeile an Ort und Stelle.** Drin steht der heutige Inhalt; nichts geht verloren.
4. Oben links „Zurück“, daneben „{Nr.} von 9“ mit Pfeilen zum nächsten Motor.

Damit gilt: **0 Klicks: 9 Ergebnisse. 1 Klick: alle Funktionen des Motors mit ihrem Wert. 2 Klicks: der Inhalt jeder Funktion. Nie mehr.**

| Motor | Gruppen (Nummern aus Teil 1) | Voller Knopf |
|---|---|---|
| 1 Vom Ziel her | Ziel (1.1, 1.2, 1.3, 1.16) · Schritte (1.6, 1.10, 1.7, 1.4, 1.5, 1.11) · Grenzen (1.8, 1.9, 1.13, 1.14) · Probe (1.12) | Diese Schritte übernehmen |
| 2 Geht es auf? | Urteil (2.1, 2.2, 2.3, 2.4, 2.11) · Doppelt verlangt (2.5, 2.6, 2.7) · Baustellen (2.8, 2.10, 2.9) | {Verwaltung} fragen: {Nachweis} |
| 3 Was folgt daraus? | Ganzer Betrieb (3.5, 3.6, 3.7) · Dieser Fall (3.1, 3.4, 3.3, 3.9) · Mit Vorschlag (3.2, 3.8) | Den ersten Vorgang öffnen |
| 4 Bester Plan | Ganze Woche (4.12, 4.13, 4.14, 4.15, 4.16, 4.19) · Krise von heute (4.18) · Dieser Fall (4.1 bis 4.11) | Plan {A} übernehmen |
| 5 Was hält sie aus? | Einer fällt aus (5.1 bis 5.6, 5.12) · Mehrere zugleich (5.7, 5.8, 5.13, 5.9) · Ereignisse (5.10, 5.11) | Reserve anfragen: {Name} |
| 6 Was kommt? | Was kommt (6.1, 6.2, 6.3, 6.6) · Stunden (6.4, 6.5) · Trifft es zu? (6.7, 6.8, 6.9, 6.10) | Das jetzt lösen |
| 7 Was kostet es? | Vorschläge (7.1, 7.4, 7.5, 7.6, 7.11) · Fahrten (7.2, 7.3, 7.7, 7.8, 7.9) · Projekt und Baustellen (7.10, 7.12) | Fehlenden Preis eintragen |
| 8 Gelernt | Überblick (8.1, 8.2, 8.3) · Entscheidungen (8.4) · Antworten (8.5) · Trifft es zu? (8.6, 8.7) | Die {17} Personen ansehen |
| 9 Autopilot | Wartet auf dich (9.8, 9.14, 9.3) · Aktionen (9.7, 9.12, 9.11) · Rechte und Stopp (9.9, 9.10, 9.13, 9.2) · Probe (9.1, 9.4, 9.5, 9.6) | Die {121} ansehen und entscheiden |

**Neu zu bauen, gibt es heute nicht:** „{Verwaltung} fragen“, „Reserve anfragen“, „Fehlenden Preis eintragen“. Bis der Handgriff da ist, führt der Knopf an die Stelle, wo man es heute macht. Nie ein Knopf ohne Wirkung.

Lange Listen (20 Schritte, 91 Baustellen, 25 Aktionen): die ersten fünf nach Dringlichkeit, dann eine Zeile „Alle {91}“.

### 4.4 Dateien und Reihenfolge

1. `motoren-band.js` (neu, nach `krise.js` und vor `teile/c2-malen.js` in `reihenfolge.txt`): `MBAND.werte()` liefert neun `{nr, name, zahl, einheit, satz, zustand, warum, los}`. Reine Lesung, kein eigener Rechenweg.
2. `stil-zz5-motoren.css` (neu): nur Maße aus `PREMIUM.md`.
3. `teile/d1-fenster.js`: `MSATZ` (Zeilen 3 bis 9) nimmt die Sätze aus `MBAND.werte()` ; auch `gelernt.js:381`, `kommt.js:388` und `autopilot.js` setzen dort eigene Sätze. Dann widerspricht sich nichts mehr (Teil 3.2).
4. Die Ansicht des Motors als Liste (4.3), Motor für Motor, je ein kleiner Commit: 4, 1, 9, 2, 3, 5, 6, 7, 8.
5. `teile/b9-sim.js` (`SIMN` :59, `mehrR` :60): „Mehr durchrechnen“ am Ende fällt weg, sobald die Bande da ist. Ebenen → „Die neun Motoren“ bleibt.
6. In der App (`planspielFassung/direkt/teile/motoren.js`): Vorgänge mit Ort und Stunden, diese Woche zuerst (Teil 3.1 B).

### 4.5 Woran man sieht, dass es fertig ist

- `MOTOREN-VORNE-zaehler.mjs` (der Zähler dieser Messung) noch einmal: jede der 111 Funktionen in höchstens 2 Klicks, keine „nie“, außer dem, was ein Schlüssel ausschaltet.
- Bande ohne Rollen im Bild bei 1440×900 und 1906×881 mit allen neun, bei 1024, 768, 390 und 360 als gleitende Reihe. Kein Satz abgeschnitten.
- Zahl der Plakette = Zahl im Kopf des Motors = Zahl im Fenster „Die neun Motoren“ (automatisch verglichen, alle neun).
- Eine Quelle weg: Die Plakette sagt „fehlt: {Name der Quelle}“, nie 0.
- Kein Bild später als heute: Zeit bis zum ersten Bild vor und nach der Bande gemessen.

## 5. Die 20 ärmsten Sätze von heute, und der reiche Satz mit den Daten, die schon da sind

Bauplan für jeden Satz: **wer und was** (fett) · wann und warum · Folge in Stunden oder Geld · → der Handgriff von jetzt. Fehlt eine Angabe, fällt nur ihr Satzteil weg. Gibt es den Handgriff noch nicht, führt der Pfeil an die Stelle, wo man es heute macht. Beträge nur mit Geldrecht. `{…}` = Wert der Daten.

### Panneau « Jetzt »

| Nr. | Heute | Reich | Daten schon da |
|---|---|---|---|
| 1 | Personal: niemand eingeteilt | **{Name} kann einspringen** · {4} von {5} Schichten, zuerst {Do 06:00}. Heute käme niemand mehr rechtzeitig. Ohne Zusage fallen {40} Std. aus. → {Name} anfragen | `KLAR.vorschlag(f)` klar.js:113, `ANFAHRT.plan` anfahrt.js:34 |
| 2 | Fahrzeug: offen, bis jemand einspringt | **{Name} fährt mit {Kennzeichen}** · {2} Plätze frei, Abfahrt {04:10} in {Ort}. — unbekannt: **Womit {Name} fährt, weiß niemand.** {92} km einfach. → {Name} fragen | Weg `o.x.f` ; `NEHMEN.logistik` nehmen.js:372 (`fahrt`, `geschaetzt`) |
| 3 | Unterkunft: offen, bis jemand einspringt | **Kein Bett nötig** · {92} km einfach, geprüft wird ab {400} km oder {3} Std. — nötig: **{4} Nächte ohne Bett** ab {Do 24.12.} für {Name}. → Haus suchen | `NEHMEN.logistik` (`naechte`, `naechteDa`), `bettRegel()` kosten.js |
| 4 | Material: keins eingetragen | **Für diese Schicht ist nichts bestellt.** Braucht {Baustelle} etwas, muss es bis {Do 06:00} aus dem Lager. → {Teamleiter} fragen — bestellt: **{Artikel} liegt noch im Lager** → Ausgeben | `KLAR.mittel` klar.js:98, Fristen „material“ teile/b10-voraus.js |
| 5 | Nachweis: kommt nach der Schicht | **Leistungsnachweis fällig ab {Do 14:30}** · ohne ihn fehlen {8} Std. ({Betrag}) auf der Rechnung. Dran: {Name}, LN-Management | `KOSTEN.erloes`, `RE.pr.l.ln.tr` |
| 6 | Dran: Einsatzleitung, überfällig seit 06:00 Uhr | **{Name} oder {Name} ist dran** (Einsatzleitung) · seit {6 Std. 50 Min.} überfällig. Vertretung: {Teamleiter}. → Erinnern → Selbst übernehmen | `RE.pr.l.el.tr` und `.vt` : Die Namen kommen an (10 von 17 Profilen haben welche), die Zeile zeigt sie nicht |
| 7 | Aus der Schicht genommen (6 Einträge) | **{Name} aus {6} Schichten genommen** · {Baustelle}, {Do 24.12.} bis {Di 29.12.}, durch {Name}. {4} sind wieder besetzt, {16} Std. noch offen. → Die {2} offenen ansehen | `FAKT` (Person, Ort, Zeit), `R.woche()` (offene Schichten) |

### Moteurs et fenêtre des neuf

| Nr. | Heute | Reich | Daten schon da |
|---|---|---|---|
| 8 | Noch nicht sicher: 10 Bedingungen sind offen. | **Noch {10} Punkte, dann steht die Woche.** Zuerst prüft {Verwaltung: Name} den Nachweis {Sakra} von {Name}: Daran hängen {32} Std. am {Sa} und {So}. Danach {3} Zusagen und {2} Fahrzeuge. → {Verwaltung} fragen | `NEHMEN.logistik(KOMB()[0])` (`liste`, `erst`, `wer`) |
| 9 | Fahrt / Kraftstoff / System / eingewiesen: nicht gelesen (4 Zeilen) | **Fahrt: bei {3} von {9} ist das Fahrzeug unbekannt.** → {Name} fragen. Die drei anderen in **einer** Zeile: Zu Tank, Einweisung und System meldet die App nichts. Sie zählen nicht als erfüllt. | Fahrt: `NEHMEN.logistik` ; die drei anderen: Quelle fehlt wirklich |
| 10 | Für diese Woche gibt es noch keinen Wochenplan. Der Zwilling kann nichts prüfen. | **KW {53} beginnt in {5} Tagen und hat keinen Plan.** Diese Woche waren es {121} Schichten auf {8} Baustellen. {3} Personen sind dann abwesend. → Wochenplan anlegen | `RE.m.geht.g.we`, `R.woche().lage.d.n`, `KOM.n3.reihen` |
| 11 | Gleichwertig mit Plan B. | **Plan A braucht {2} Personen, B und C brauchen {3}.** Gerettet werden überall {213,5} Std., offen bleiben {8}. Darum A. → Plan A übernehmen | `KOMB()[i].x.p`, `.x.f`, `.of` teile/a2-szene.js:74 |
| 12 | Ein freies Fahrzeug zuordnen. (fünfmal untereinander) | **{2} Fahrzeuge decken {14} Schichten.** {Kennzeichen} zuerst {heute 14:00} nach {Baustelle}, {Kennzeichen} {heute 22:00} nach {Baustelle}. Ohne sie steht das Team: {142} Std. → Fahrzeuge zuordnen | `KOMB()[0].x.wahl[].fz` |
| 13 | Engpass: Monteur / Lokführer. Fehlt dort eine Person, kann das ganze Team … nicht arbeiten. | **{Heute} ist die engste Nacht: {11} Schichten, kein Monteur/Lokführer frei.** Fällt {Name} aus, steht {Baustelle} ({16} Std.). Bei {Sakra} sind {26} frei. → Reserve anfragen | `RE.m.plan.p.en` (`d`, `v`, `e`) + Schichten der Nacht aus `R.woche()` |
| 14 | Keiner der 33 geprüften Ausfälle kostet Stunden: für jeden gibt es eine Lösung. | **{22} von {33} Ausfällen reißen Schichten auf, der größte {80} Std. in {Baustelle}.** {Name} könnte alles übernehmen: letzte Abfahrt {14:23} Uhr, Zusage fehlt. → Reserve anfragen | `R.halt().p[0]` stand.js:67 (Ersatz, letzte Abfahrt stehen schon in der Ansicht) |
| 15 | 54 Ereignisse haben gerade Folgen. | **{45} Folgen sind noch offen, {7} davon ein Fahrer, der ausfällt.** Die ältesten warten seit {14.12.}. → Zuerst die {7} Fahrer | `RE.m.folgen.e.a`, `.v`, `.li` |
| 16 | Ohne Schicht kein Leistungsnachweis. 40 Std. / Prüft Auftrag, Menge und Termin. 40 Std. | **Fallen die {5} Schichten aus, fehlen {40} Std. auf der Rechnung: {Betrag}.** Danach fehlen sie im Vertrag: {492} von {22.500} Std. sind erst gearbeitet. | `KOSTEN.erloes`, Projekt in `RE.m.kosten.c.p` |
| 17 | Do 31.12.: 69 Prüfungsscheine laufen ab | **Am {Do 31.12.} laufen {69} Scheine ab** · {n} Personen, am meisten {Sakra} ({n}). {Die Sperre ist aus: Alle dürfen weiter eingeteilt werden.} Dran: {Verwaltung: Name}. → Liste mit Namen | `VORAUSK.liste(3)[0].l` teile/b10-voraus.js:114, Stand der Sperre aus den Einstellungen |
| 18 | Jeder Vorschlag hat eigene Mehrkosten. Was fehlt, heißt „fehlt“ und zählt nie als 0 €. | **Der beste Plan kostet mindestens {Betrag}** · {6} Fahrten, {811} km. {2} Fahrzeugwechsel haben keinen Preis. Er bringt {Betrag} Erlös für {213,5} Std. → Preis eintragen | `KOSTEN.bilanz(KOMB()[0].x)` kosten.js:86 |
| 19 | Im Moment ändert sich dadurch kein Vorschlag. | **Alle {2} Vorgeschlagenen sagen meist zu** ({27} von {28} Antworten). {17} andere sagen oft ab oder spät: Keiner davon steht heute in einem Vorschlag. → Die {17} ansehen | `GED.erfahrung(i)` gelernt.js (`zu`, `n`, `abzug`) |
| 20 | Führt aus. Die Daten sind 1 Min. alt. In dieser Probe: 0 selbst ausgeführt, 0 von Hand erledigt, 9 vorgeschlagen, 13 verzögert, 3 blockiert. | **{121} Aufträge warten auf dein Ja, {208} Vorschläge sind offen.** Allein erledigt in 28 Tagen: {0}, obwohl er {1.394} Handgriffe darf. Nächster Durchgang {13:00} Uhr. → Die {121} ansehen | `ZUSATZ.ged.auto.auftraege.status`, `bereich28` |

Was wirklich fehlt (nicht erfinden): Lieferzeit einer neuen Prüfung, Tankstand, Rückmeldung zu Einweisung und System, Namen für 7 Profile (Kraftstoff, Fuhrpark, Unterkunft, Fahrgemeinschaft, Statistiker, Mitarbeiter, Sakra), Preis eines Fahrzeugwechsels, eigene Fahrten der Ersatzpersonen.

## 6. Comment c'est mesuré, et ce qui ne l'est pas

- Compteur : `MOTOREN-VORNE-zaehler.mjs` (à côté de ce fichier) part de la première page, appuie sur les vrais boutons, note clics et profondeur. Joué trois fois : 1440 et 390 sur la page de 14:05, puis 1440 sur la page de 14:26 avec la lecture de 12:50. Les trois donnent les mêmes nombres de clics, fonction par fonction. Cinq « jamais » de la première mesure étaient des erreurs du compteur (3.4, 5.8, 5.9, 6.9, 7.7) : le compteur est corrigé et ces fonctions rejouées sur la page de 14:36. `NUR=3.4,5.9` ne rejoue que celles qu'on nomme.
- Une fonction = une chose qu'on peut lire ou faire, avec son propre titre sur la page ou dans le concept.
- Pas mesuré : 1906, 1024, 768 et 360 ; les vrais gestes (clés éteintes) ; la page en service après 12:00.
- Rien n'a été écrit en production ni dans le code. Les clés ont été lues par un SELECT.
