# Die neun Motoren nach vorne — constat, comptages, plan (23.12.2026)

Fourche MOTOREN de COORD2. Messages 150 à 152 du Chef : « les fonctionnalités des 9 moteurs sont cachées.. toutes les fonctionnalités doivent être rapidement accessibles », « les moteurs sont-ils ultra bien intégrés? », « l'information qui remonte est très très pauvre ».

Mesuré sur la page réunie (branche `haupt`, construite à 14:05) avec l'état réel du 23.12.2026, 12:22 (KW 52), à 1440 × 900, en appuyant sur les vrais boutons ; la page en service (12:00) a été relue à côté. Lecture seule partout. Aucun nom, aucune plaque, aucun montant ici : les textes prêts portent des {Platzhalter}.

## 0. En dix lignes

1. **Réponse à « sont-ils ultra bien intégrés ? » : non.** Les neuf calculent, avec les vraies données, mais la page les cache et dit peu de ce qu'ils savent.
2. 111 fonctions comptées. À l'ouverture (0 clic) : **0**. À 1 clic : **13**. À 2 clics : **61**. À 3 clics : **25**. À 4 clics : **6**. Jamais : **6**.
3. 89 fonctions demandent en plus de défiler : l'écran d'un moteur fait jusqu'à 9 467 px de haut pour 836 visibles.
4. Le chemin court passe par « Mehr durchrechnen », tout en bas de l'onglet Simulation. L'autre chemin (Ebenen → « Die neun Motoren » → un moteur) coûte 3 clics avant la première fonction.
5. À l'ouverture, aucun moteur n'est nommé ; on ne voit qu'un résultat du moteur 4 (« Bester Vorschlag »), pour un seul cas.
6. La fenêtre « Die neun Motoren » contredit les écrans des moteurs (section 3.2) : elle lit un ancien calcul.
7. « Übernehmen » existe pour 3 moteurs (1, 4 cas, 4 semaine) et mène à un vrai geste de l'app, mais les clés sont éteintes en production : aujourd'hui, c'est une répétition.
8. Livrés par l'app et jamais montrés : le mandat tout prêt du moteur 1, 30 Vorgänge + 5 processus + 30 étapes du moteur 3, la crise du jour du moteur 4.
9. Toujours vides aujourd'hui : logement (0 maison), semaines suivantes (0 Wochenplan), fiabilité de la prévision (0 prévision échue), gestes faits seul (0 en 28 jours).
10. La solution (section 4) : une bande de neuf plaques, visible à l'ouverture, un vrai résultat par plaque ; un clic ouvre le moteur, ses fonctions en première ligne. Après : **0 clic : 9 résultats ; 1 clic : 36 fonctions ou plus ; 2 clics : toutes les autres ; 3 clics : aucune.**

## 1. Par moteur, fonction par fonction

Entrée : **E** = lu dans l'app · **R** = calculé · **S** = valeur standard ou réglage · **P** = saisie de la Probe. « Clics » = depuis l'ouverture, par le chemin le plus court. « Profondeur » = distance sous le bord de l'écran.

### 1.1 Vom Ziel her (Simulation inversée)

Entrées : Wochenplan, Nachweise, véhicules (lus) ; trajets **estimés** (50 km/h + 15 Min.) ; prix du contrat (lus). Chemin : onglet Simulation → tout en bas → « Vom Ziel her ».

| Nr. | Funktion (Text der Seite) | Entrée | Ce qu’il rend aujourd’hui | État | Clics | Profondeur |
|---|---|---|---|---|---|---|
| 1.1 | Ziel wählen (Woche, 3 Tage, 3 Nächte, jede Baustelle) | E | 7 buts : semaine, 3 jours, 3 nuits, 4 Baustellen (16 à 221,5 Std.) | plein | 2 | après défilement |
| 1.2 | Zielstunden mit dem Schieber | P | jusqu’à 221,5 Std. | plein | 2 | après défilement |
| 1.3 | Offen, möglich, machbar, gesichert | R | 221,5 ouvertes · 215,6 possibles · 213,8 faisables · 0 gesichert · 5,9 déjà passées | plein | 2 | après défilement |
| 1.4 | Kommt der Ersatz rechtzeitig? | R+S | 1 Schicht en cours : 17 Min. sauvées ; 6 autres à l’heure. Distance connue par un seul trajet | à moitié | 2 | 43 px plus bas |
| 1.5 | Fahrzeit ändern, neu rechnen | P | un champ par Baustelle | plein | 2 | 190 px plus bas |
| 1.6 | Wenigste Schritte, Personen, Fahrzeuge, bis wann entscheiden | R | 21 étapes, 2 personnes, 2 véhicules, « sofort » | plein | 2 | 387 px plus bas |
| 1.7 | Schicht für Schicht | R | 21 Schichten | plein | 3 | 469 px plus bas |
| 1.8 | Obergrenze der Mehrkosten | P | 2 changements de véhicule sans prix : plafond jamais sûr | à moitié | 2 | 598 px plus bas |
| 1.9 | Andere Kombination vergleichen | R | « gibt es für dieses Ziel nicht » | plein | 2 | 685 px plus bas |
| 1.10 | Die Schritte mit Person und Frist | R | 21 étapes avec personne ou véhicule et date limite | plein | 2 | 913 px plus bas |
| 1.11 | Sind die Schritte machbar? | R | 3 points, les 3 « offen » | à moitié | 2 | 938 px plus bas |
| 1.12 | Probe: Fahrer oder Fahrzeug fällt aus | R | 8 essais : 6 conducteurs, 2 véhicules | plein | 2 | 2470 px plus bas |
| 1.13 | Was nie angetastet wird | S | 83 Schichten confirmées. La phrase dit encore « nie: ein fehlender Nachweis », contraire à la règle « ohne Sperre keine Blockade » | phrase fausse | 2 | 2768 px plus bas |
| 1.14 | Was fehlt: kleinste Lockerung | R | 1 cas : aucun assouplissement possible (heure déjà passée) | plein | 2 | 2946 px plus bas |
| 1.15 | Diese Schritte übernehmen (Probe) | Probe | le vrai geste existe, clé éteinte | éteint | 2 | après défilement |
| 1.16 | Fertiger Auftrag der App in vier Sätzen, sparsam oder robust | E+R | 4 phrases, 2 variantes, 5 buts déjà calculés par l’app : lus nulle part | jamais montré | jamais | – |

**Geste :** « Diese Schritte übernehmen » : vrai geste (personnes et véhicules, l'app relit, un humain dit Ja). Clé éteinte.

### 1.2 Geht die Woche auf? (Faisabilité globale)

Entrées : Wochenplan, équipes, véhicules, Material (lus). « Unterkunft: erfüllt » alors qu'aucune maison n'est lue : à dire « nicht nötig » ou « nicht gelesen », pas « erfüllt ». Chemin : Simulation → tout en bas → « Geht es auf? ».

| Nr. | Funktion (Text der Seite) | Entrée | Ce qu’il rend aujourd’hui | État | Clics | Profondeur |
|---|---|---|---|---|---|---|
| 2.1 | Urteil für die ganze Woche | R | « Noch nicht sicher », 10 conditions ouvertes | plein | 2 | après défilement |
| 2.2 | Besetzt, offen, gesichert | E | 1.076 de 1.179,5 Std. ; 121 Schichten | plein | 2 | après défilement |
| 2.3 | Acht Bedingungen je Schicht | E+R | 2 remplies, 1 manque, 1 bloquée, **4 sur 8 « nicht gelesen »** | à moitié | 2 | après défilement |
| 2.4 | Logistik: Betten, Fahrten, Ankunft, Fahrzeuge, Material | R+S | 9 trajets : 3 calculables, 3 estimés, 3 sans moyen de transport connu ; 2 véhicules à confirmer ; 0 lit | à moitié | 2 | 235 px plus bas |
| 2.5 | Drei Rechenarten im Vergleich | R | 41,6 · 73,6 · 73,6 Std. | plein | 2 | 794 px plus bas |
| 2.6 | Wer wird doppelt verlangt? | R | 1 personne demandée deux fois, 32 Std. | plein | 2 | 1052 px plus bas |
| 2.7 | Wer bekommt die Person? | R | 2 Baustellen | plein | 3 | 1539 px plus bas |
| 2.8 | Jede Baustelle der Woche | E+R | 8 Baustellen, dont 4 qui tiennent | plein | 2 | 1526 px plus bas |
| 2.9 | Die Wochen danach | E | 2 semaines, **0 Wochenplan** : rien à vérifier | vide | 2 | 2427 px plus bas |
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
| 3.5 | Zahlen im ganzen Betrieb | E | 71 événements, 62 Vorgänge, en 4 nombres seulement | à moitié | 1 | 1155 px plus bas |
| 3.6 | Liste aller Vorgänge mit Frist und wer dran ist | E | 30 lignes livrées par l’app (sur 62) : **0 montrée** ; 30 sur 30 sans lieu ni heures | jamais montré | jamais | – |
| 3.7 | Laufende Abläufe: an welchem Schritt es hängt | E | 5 processus en cours et 30 étapes en attente livrés : **0 montré** | jamais montré | jamais | – |
| 3.8 | Die acht Bedingungen danach | R | 8 conditions, avant et après | plein | 2 | 645 px plus bas |
| 3.9 | Was fehlt auf der Rechnung (Stunden, Betrag) | R | heures pour tous, montant pour la direction | plein | 1 | visible |

**Geste :** « Vorschläge prüfen » : renvoie au moteur 4.

### 1.4 Bester Plan (Optimisation automatique)

Entrées : comme les moteurs 1 et 2. Chemin : onglet Simulation (le cas) ; tout en bas → « Der beste Plan » (la semaine).

| Nr. | Funktion (Text der Seite) | Entrée | Ce qu’il rend aujourd’hui | État | Clics | Profondeur |
|---|---|---|---|---|---|---|
| 4.1 | Vorschläge A bis C für den Fall | R | 3 propositions | plein | 1 | visible |
| 4.2 | Empfehlung mit Grund | R | 1, avec sa raison | plein | 1 | 1170 px plus bas |
| 4.3 | Was es andere Baustellen kostet | R | par proposition | plein | 1 | visible |
| 4.4 | Was wäre, wenn (Absage, Ausfall) | P | refus, panne | plein | 1 | 353 px plus bas |
| 4.5 | Wer geprüft wurde, warum andere nicht gehen | R | personnes écartées avec la raison | plein | 2 | 720 px plus bas |
| 4.6 | Schritt für Schritt | R | par proposition | plein | 2 | 500 px plus bas |
| 4.7 | Was sich danach ändert | R | par proposition | plein | 2 | 545 px plus bas |
| 4.8 | Kosten und Machbarkeit | R | par proposition | plein | 2 | 590 px plus bas |
| 4.9 | Entscheidungskarte | R | une fenêtre | plein | 2 | visible |
| 4.10 | Durchspielen auf der Karte | R | sur la carte | plein | 1 | visible |
| 4.11 | Vorschlag übernehmen (Probe) | Probe | le vrai geste existe, clé éteinte | éteint | 1 | visible |
| 4.12 | Plan A bis C für die ganze Woche | R | 3 plans, tous 213,8 Std. et tous « gleichwertig » | à moitié | 2 | 100 px plus bas |
| 4.13 | So ist der Plan gesucht | R | 136 combinaisons, recherche complète | plein | 3 | 1021 px plus bas |
| 4.14 | Nebenwirkungen | R | 6 lignes, dont 5 identiques (« Ein freies Fahrzeug zuordnen. ») | pauvre | 2 | 2188 px plus bas |
| 4.15 | Ist der Plan machbar? | R | « nur unter Vorbehalt: 10 offen » | plein | 2 | 2378 px plus bas |
| 4.16 | Engste Nacht und Engpass | E+R | 23.12., 11 Schichten ; dit « Engpass: 275. » (code interne) au lieu de Monteur/Lokführer (0 libre) | pauvre | 2 | 3413 px plus bas |
| 4.17 | Wochenplan übernehmen (Probe) | Probe | le vrai geste existe, clé éteinte | éteint | 2 | après défilement |
| 4.18 | Krise von heute: Fristen, ohne Handeln, drei Pläne | E+R | titre, 2 Schichten en danger, 16 Std., délais, « ohne Handeln », 3 plans : livrés, **jamais montrés ici** | jamais montré | jamais | – |
| 4.19 | Was aus dem Plan folgt, Bahnhof für Bahnhof | R | 6 Bahnhöfe ; dit 73,6 Std. alors que le haut dit 213,8 | contradiction | 2 | 2700 px plus bas |

**Geste :** « Übernehmen » pour le cas et pour la semaine : vrai geste. Clé éteinte.

### 1.5 Was hält sie aus? (Résilience)

Entrées : Wochenplan, distances des collègues (estimées), règles. Chemin : Simulation → tout en bas → « Was hält es aus? ».

| Nr. | Funktion (Text der Seite) | Entrée | Ce qu’il rend aujourd’hui | État | Clics | Profondeur |
|---|---|---|---|---|---|---|
| 5.1 | Jeder Ausfall für sich | R | 33 pannes testées, 22 ouvrent 57 Schichten (517 Std.), 11 sans effet | plein | 2 | après défilement |
| 5.2 | Echter Ersatz und letzte Abfahrt | R+S | remplaçant, distance, dernière heure de départ | plein | 2 | 366 px plus bas |
| 5.3 | Wenn auch der Ersatz ausfällt | R | un nom de repli | plein | 3 | 566 px plus bas |
| 5.4 | Bis wann gilt das? | R | date et heure | plein | 3 | 611 px plus bas |
| 5.5 | Alle Prüfungen | R | 3 points ouverts | plein | 3 | 611 px plus bas |
| 5.6 | Ampel und wer es klärt | R | couleur et qui lève le point | plein | 2 | 287 px plus bas |
| 5.7 | Mehrere Ausfälle zugleich | R | choix libre de personnes et véhicules | plein | 3 | après défilement |
| 5.8 | Krise selbst zusammenstellen | P | 22 choix, plus « kein Bett » et « erste Absage » | plein | 3 | après défilement |
| 5.9 | Wer fährt wann los? (Kalender) | R | départs, jour par jour (lu dans le code, affiché après le calcul) | plein | 4 | après défilement |
| 5.10 | Ganze Ereignisse durchspielen | E+R | 16 scénarios | plein | 3 | après défilement |
| 5.11 | Eine Unterkunft fällt aus | E | **0 maison, 0 lit** : toujours vide | vide | 2 | 1228 px plus bas |
| 5.12 | Als Annahme übernehmen | P | devient une hypothèse de la Probe, pas un geste | plein | 2 | 709 px plus bas |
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
| 6.7 | Vorhersage gegen Ist | E | 3 prévisions, 0 échue : fiabilité jamais mesurée | vide | 3 | après défilement |
| 6.8 | Übungen im Rückblick | E+R | 30 exercices | plein | 3 | 191 px plus bas |
| 6.9 | Kosten: geschätzt gegen bezahlt | E | 92 trajets comparés | plein | 3 | 209 px plus bas |
| 6.10 | Warnungen: Was wurde daraus? | E | par sorte d’alerte | plein | 3 | 265 px plus bas |

**Geste :** « Das jetzt lösen » : ouvre le cas. Pour les délais (Scheine), aucun geste.

### 1.7 Was kostet es? (Jumeau économique)

Entrées : trajets, Tankbelege, contrats, coûts enregistrés (lus) ; vitesse, prix du lit (réglages). Montants : direction et administrateur seulement. Chemin : Simulation → tout en bas → « Was kostet es? ».

| Nr. | Funktion (Text der Seite) | Entrée | Ce qu’il rend aujourd’hui | État | Clics | Profondeur |
|---|---|---|---|---|---|---|
| 7.1 | Vorschläge im Vergleich | R | 3 propositions, mêmes heures, mêmes kilomètres | plein | 2 | 7930 px plus bas |
| 7.2 | Fahrten einzeln | R+S | 5 trajets, 923 km, tous estimés | à moitié | 2 | 201 px plus bas |
| 7.3 | Eigene Entfernung eintragen | P | un champ par trajet | plein | 2 | 321 px plus bas |
| 7.4 | Erlös nach Vertragsposition | E | position du contrat | plein | 2 | 368 px plus bas |
| 7.5 | Erlös minus Mehrkosten | R | sans salaire | plein | 2 | 524 px plus bas |
| 7.6 | Entscheidungskarte | R | une fenêtre | plein | 3 | après défilement |
| 7.7 | Schätzung und Ausgabe | E | mène à la comparaison | plein | 3 | après défilement |
| 7.8 | Stimmen die Schätzungen? | E | 92 comparés, 46 sans Tankbeleg, 2 sans estimation, 0 nuit | à moitié | 2 | 933 px plus bas |
| 7.9 | Annahmen zum Geld (Tempo, Bett, Obergrenze) | S | 50 km/h, 15 Min., lit dès 400 km ou 180 Min. ; **l’app est réglée sur 1.500 km / 18.000 Min.** | réglage | 2 | 1086 px plus bas |
| 7.10 | Das Projekt dahinter: Budget und Leistungsverzeichnis | E | 17 positions, budget « zu bestätigen » | à moitié | 2 | 1388 px plus bas |
| 7.11 | Kosten des besten Plans der Woche | R | 7 trajets, 995,8 km, 2 changements de véhicule sans prix | à moitié | 2 | 2070 px plus bas |
| 7.12 | Was die Baustellen bisher gebracht haben | E | 95 projets et Baustellen, **68 incomplets** ; un tableau de 91 lignes | à moitié | 2 | 3066 px plus bas |

**Geste :** Aucun geste, seulement un renvoi aux finances. Il manque « fehlenden Preis eintragen ».

### 1.8 Gelernt (Mémoire décisionnelle)

Entrées : réponses aux Wochenpläne, propositions, cas résolus (lus), toujours en comptages. Chemin : Verlauf → « Gelernt » ; le détail derrière « Mehr », puis un onglet.

| Nr. | Funktion (Text der Seite) | Entrée | Ce qu’il rend aujourd’hui | État | Clics | Profondeur |
|---|---|---|---|---|---|---|
| 8.1 | Was die App weiß | E | 1.036 réponses, 43 refus, 7 incertaines | plein | 2 | visible |
| 8.2 | Was sich dadurch ändert | R | « kein Vorschlag » : ne change rien aujourd’hui | sans effet | 2 | visible |
| 8.3 | Lehren, gelöste Fälle, Lernstufen | E | 129 cas résolus, 11 sortes | plein | 3 | 1055 px plus bas |
| 8.4 | Entscheidungen: Wahl, Grund, Ergebnis | E | 331 propositions, **0 décidée**, 1 exécutée | presque vide | 4 | 1523 px plus bas |
| 8.5 | Antworten: wer oft absagt, wo | E | 17 personnes avec Abzug | plein | 4 | 412 px plus bas |
| 8.6 | Vorhersage von damals, Ergebnis von heute | E | 4 semaines | à moitié | 4 | visible |
| 8.7 | Hilft das Gedächtnis auf Dauer? | E+R | 4 semaines : trop peu pour juger | à moitié | 4 | 302 px plus bas |

**Geste :** Aucun geste.

### 1.9 Autopilot (Autopilote évolué)

Entrées : réglages d'autonomie, actions, ordres, journal (lus). Chemin : Simulation → tout en bas → « Autopilot ».

| Nr. | Funktion (Text der Seite) | Entrée | Ce qu’il rend aujourd’hui | État | Clics | Profondeur |
|---|---|---|---|---|---|---|
| 9.1 | Zustand umschalten (Probe) | Probe | 3 états | plein | 2 | après défilement |
| 9.2 | Alter der Daten | E | 1 Min. | plein | 2 | après défilement |
| 9.3 | Stand: ausgeführt, vorgeschlagen, blockiert | E | 0 fait · 8 proposés · 13 retardés · 3 bloqués | plein | 2 | 392 px plus bas |
| 9.4 | Nächster Durchgang (Probe) | Probe | +15 Min. | plein | 2 | après défilement |
| 9.5 | Von Hand übernehmen (Probe) | Probe | oui | plein | 2 | après défilement |
| 9.6 | Störung proben | Probe | 2 pannes possibles | plein | 2 | 633 px plus bas |
| 9.7 | Aktionen: was, warum, wer, Einspruch | E | 24 actions | plein | 3 | après défilement |
| 9.8 | Echte Aufträge, die warten | E | 331 ordres : 208 propositions, 121 attendent un oui | plein | 3 | 7222 px plus bas |
| 9.9 | Stufen und Bereiche | E | 5 niveaux, 9 domaines | plein | 3 | après défilement |
| 9.10 | Schalter, Grenzen, Regeln | E | lecture seule | plein | 3 | 902 px plus bas |
| 9.11 | Protokoll und warum er stand | E | journal | plein | 3 | après défilement |
| 9.12 | 28 Tage echter Verlauf | E | 28 jours : **0 geste fait seul** | vide | 3 | après défilement |
| 9.13 | Echter Stopp je Bereich | E | le vrai stop par domaine existe, clé éteinte | éteint | jamais | – |
| 9.14 | Ja, Nein, Einspruch in der App | E | le vrai Ja / Nein / Einspruch existe, clé éteinte | éteint | jamais | – |

**Geste :** Seulement la Probe. Le vrai stop par domaine et Ja / Nein / Einspruch existent, clés éteintes.

## 2. Le total

| Moteur | Fonctions | 0 clic | 1 | 2 | 3 | 4 | jamais |
|---|---|---|---|---|---|---|---|
| 1 Vom Ziel her | 16 | 0 | 0 | 14 | 1 | 0 | 1 |
| 2 Geht die Woche auf? | 11 | 0 | 0 | 8 | 3 | 0 | 0 |
| 3 Was folgt daraus? | 9 | 0 | 5 | 2 | 0 | 0 | 2 |
| 4 Bester Plan | 19 | 0 | 6 | 11 | 1 | 0 | 1 |
| 5 Was hält sie aus? | 13 | 0 | 0 | 5 | 6 | 2 | 0 |
| 6 Was kommt? | 10 | 0 | 2 | 3 | 5 | 0 | 0 |
| 7 Was kostet es? | 12 | 0 | 0 | 10 | 2 | 0 | 0 |
| 8 Gelernt | 7 | 0 | 0 | 2 | 1 | 4 | 0 |
| 9 Autopilot | 14 | 0 | 0 | 6 | 6 | 0 | 2 |
| **Total** | **111** | **0** | **13** | **61** | **25** | **6** | **6** |

- Sur les 105 fonctions atteignables, 89 demandent de défiler, 16 non.
- État : 75 rendent un vrai résultat complet, 16 un résultat à moitié (source manquante ou estimée), 6 sont vides ou sans effet aujourd'hui, 5 sont éteintes, 4 ne sont jamais montrées, 5 disent quelque chose de pauvre, de faux ou de contraire.
- Téléphone 390 : mêmes chemins ; 87 fonctions sur 106 demandent de défiler, la plus basse est à 8 242 px sous le bord. Clics : 1 → 11, 2 → 59, 3 → 22, 4 → 4, nie → 10 (mesure brute, avant tri).
