# Planspiel — le Zwilling de Josan, visible et jouable sur un seul schéma (version « Jetzt »)

Concept établi le 15.12.2026 par DOK, à la demande de la propriétaire. Sources lues en entier :
- `docs/ZWILLING-1213/KONZEPT-ZWILLING-1213.md` (13.12, version la plus récente, base principale, chapitres 1 à 17 et annexe) ;
- `docs/KONZEPT-JOSAN-NETZ-2026-11-28.md` (réseau, signal, moteur, niveaux, Steuerung) ;
- `docs/KONZEPT-JOSAN-ENTREPRISE-VIVANTE-2026-09-30.md` (5 questions, dossier vivant, règles communes) ;
- `docs/zwilling/FAEHIGKEITEN-1213.md` (12 capacités par écran) ;
- l'audit `docs/z1-audits/konzept-A-1213.md` (état réel : 25 faits, 130 partiels, 48 manquants sur 217 points) ;
- la maquette d'exemple de la propriétaire (Jumeau numérique V2).

Ce document ne décrit que le **présent**. Le passé (rejouer, prouver) et l'avenir (prévoir loin) viennent après, quand le présent est parfait.

---

## 1. Ce qu'est le Planspiel

Le concept du 13.12 fait du Zwilling le **régulateur de l'entreprise** : Soll → écart → régulateur → actionneurs → entreprise → Ist (ch. 2). Le Planspiel est **ce régulateur dessiné**, à la minute présente, sur un seul schéma, avec une copie de jeu attachée :

1. **Voir** l'entreprise entière comme une seule boucle, en ce moment : où vont les heures, où elles se perdent, pourquoi, qui tient quoi, ce que le moteur fait.
2. **Jouer** sur une copie de cet instant n'importe quelle action du catalogue (1535 lignes) ou n'importe quelle perturbation, et voir la propagation à tous les profils.
3. **Retenir** un scénario : ses actions s'exécutent en vrai, exactement celles qui ont été simulées (ch. 13 « Simuler avant d'agir » ; principe Palantir, ch. 8 : simuler et exécuter passent par le même mécanisme).

Le Planspiel n'est pas un quatrième écran à côté des autres. Les trois écrans du concept (ch. 15) en deviennent des **vues** :
- **Leitstand** = le Planspiel en vue « exceptions » ;
- **Mein Zwilling** = le Planspiel filtré sur la boucle d'un profil ;
- **Regler** = le Planspiel en mode réglage.

C'est l'étape 8 du concept : « un seul Zwilling, une seule boucle ».

---

## 2. Le schéma : trois plans d'un même graphe

Le concept relie chaque événement à plusieurs objets (principe Celonis, ch. 8 : une Schicht relie personne, chantier, position LV, LN et heures). Le schéma est donc **un seul graphe d'objets**, lu sur trois plans superposés.

### Plan A — « Die Stunde » : la boucle générale (ch. 2 et 3), la colonne vertébrale

**Au centre, la chaîne de l'heure** en 7 maillons, de gauche à droite :

| Maillon | Ce qu'il mesure | Profil qui le tient |
|---|---|---|
| 1. Beauftragt | heures du Soll LV | Projektmanager |
| 2. Geplant | heures posées dans le Wochenplan | Einsatzleitung |
| 3. Bestätigt | Schichten confirmées | Einsatzleitung |
| 4. Durchgeführt | Schichten constatées | Einsatzleitung, Sakra |
| 5. Nachgewiesen | LN signé, libéré, envoyé, Rücklauf contrôlé | LN-Management |
| 6. Freigegeben | Ist-Zeit libérée, mois clos | Lohnbuchhaltung |
| 7. Bilanz | consommation LV, Wirtschaftlichkeit | Projektmanager, Statistiker |

**Sous la chaîne, les 8 conditions**, chacune avec son profil :

| Condition | Profil |
|---|---|
| Person in Regel | Verwaltung |
| Eingewiesen | QM |
| Fahrzeug & Fahrer | Fuhrpark |
| Fahrt | Fahrgemeinschaft |
| Unterkunft | Unterkunft |
| Material | Materialwirtschaft |
| Kraftstoff | Kraftstoff |
| System | Administrator |

**Au-dessus, les éléments du Regelkreis**, tels que dans le schéma de la propriétaire :
- Soll général ;
- Σ ;
- Régulateur ;
- Actionneurs ;
- Perturbations ;
- Anticipation ;
- Observateur.

Les trois compléments du concept (Perturbations, Anticipation, Observateur) sont dessinés en bleu pointillé, comme au ch. 2.

### Plan B — « Die Organisation » : qui tient quoi

**Les profils.** Ce sont les 15 profils de l'app, plus l'employé lui-même et le Sakra sur place (ch. 10). Chacun est posé **sur son maillon ou sa condition** et porte sa boucle (ch. 11) : Soll, Ist, leviers.

**Les fonctions.** Ce sont les 17 fonctions du Netz, avec pour chacune :
- le titulaire ;
- la Vertretung ;
- le **porteur du jour** ;
- les absences.

**Les Abläufe.** Les 53 Abläufe sont des **trajets** qui vont de fonction en fonction, étape par étape (concept Netz §3 : Fait → Signal → Fonction → Aufgabe → Ablauf → fin → Signal → Ablauf suivant). Le détail est au §5.

**Les liens du Netz** relient les Abläufe entre eux :
- *startet* : un signal démarre un Ablauf ;
- *meldet* : une fin produit un signal ;
- *ergänzt* : un Ablauf complète une chaîne du code.

### Plan C — « Die Dinge » : le terrain

Les objets réels de cet instant :
- chantiers et projets avec leurs positions LV ;
- Schichten de la semaine ;
- personnes, comptées et jamais nommées en démonstration ;
- véhicules ;
- logements ;
- matériel ;
- Nachweise ;
- LN.

Chaque objet est accroché aux maillons et aux conditions qu'il touche. Une Schicht se trouve sur les maillons 2 à 4. Son véhicule se trouve sur la condition « Fahrzeug ». Son LN se trouve sur le maillon 5.

**Un clic relie les trois plans.** Cliquer sur une Schicht (plan C) allume :
- ses maillons (plan A) ;
- ses profils et les Abläufe en cours qui la concernent (plan B) ;
- ses conditions, une par une.

---

## 3. Le présent : ce que le schéma montre à cette minute

### Le Regelkreis vivant (ch. 2, 4)
- **Soll** de chaque maillon, de chaque condition et de chaque profil, avec **son origine**. Les 6 rangs du ch. 4 : Leitung, contrat, échéance, Soll général descendu, historique, valeur de départ. Pour chacun : sa date et sa valeur atteignable.
- **Ist**, calculé et jamais saisi, avec **sa source et sa fraîcheur**. Quand la mesure arrive tard, la valeur affichée est **« geschätzt »**, et elle est donnée par l'Observateur. Exemple : l'enveloppe LV est estimée dès le plan confirmé.
- **Écart en heures**, avec sa couleur. Ce qui ne se traduit pas en heures garde son unité (Tankbelege, droits, qualité des données ; note du ch. 3).
- **Goulot du moment**, marqué sur la chaîne. Il fixe la priorité de tous (« le goulot commande », ch. 2 et 3).
- **Perturbations arrivées**, par exemple une Krankmeldung de ce matin ou un TÜV qui tombe.
- **Anticipation en cours** : ce que le Zwilling a déjà lancé avant que l'Ist ne dévie.
- **Temps mort** de chaque boucle : le délai entre un événement et sa mesure (règle 3 du ch. 2).

### Le moteur (concept Netz §6, ch. 14)
- Dernier tick et prochain tick.
- Ce qu'il a fait au dernier passage.
- Ce qu'il propose, ce qu'il attend (Einspruch), et ce qu'un garde-fou a bloqué.
- Le **niveau d'autonomie** (1 à 5) de chaque action, avec son historique : exécutions, corrections humaines, erreurs.

### Les cinq questions de « l'entreprise vivante », partout
Sur chaque point du schéma, le Planspiel répond à ces cinq questions :
1. Qu'est-ce qui est prévu ?
2. Qu'est-ce qui est fait ?
3. Quelles preuves avons-nous ?
4. Qu'est-ce qui manque ?
5. Quel geste fait avancer ?

---

## 4. Les niveaux : la même boucle, du général au détail

Les 4 vitesses du ch. 12 deviennent ici les **niveaux de zoom du présent**. On ne change pas d'écran, on zoome :

| Zoom | Ce qu'on voit maintenant |
|---|---|
| **Unternehmen** | Soll général, Ist, écart total en heures, goulot, boucles des profils au vert, à l'orange ou au rouge |
| **Projekt** | la chaîne de l'heure de ce projet : enveloppe LV, preuve à temps, Nachtrag nécessaire ou non |
| **Profil** | la boucle du profil, son poids dans la boucle générale, et ses 3 actions au plus, triées par heures débloquées |
| **Schicht** | une heure précise : couverte, confirmée, conditions au vert une par une, remplaçants possibles tout de suite |

**Sur l'axe de l'organisation**, on descend de la même façon :

> Unternehmen → Abteilung → Funktion → Ablauf → Schritt → Aufgabe / Signal

**La règle d'exactitude du ch. 3 :** à chaque niveau, les écarts du niveau inférieur **s'additionnent exactement** à celui du niveau supérieur. Rien n'est compté deux fois et rien n'échappe. On descend de l'écart général jusqu'à l'action et à la pièce, puis on remonte.

**Le canal d'alarme direct (ch. 12) court-circuite les niveaux.** Un Arbeitsunfall ou un risque de sécurité apparaît immédiatement en tête, chez la Geschäftsführung.

---

## 5. Les Abläufe sur le schéma

### Ce qu'on voit
- **Les 53 modèles** sont dessinés comme des trajets entre fonctions (plan B). Pour chaque étape, on voit :
  - sa fonction ;
  - son délai ;
  - sa condition de fin (le fait qui la ferme) ;
  - son action (vorbereiten, starten, weitergeben, erinnern, schließen) ;
  - son niveau ;
  - son garde-fou (paie, personne, signature, client, argent, irréversible).
- **Chaque dossier en cours** est un point posé sur l'étape où il se trouve maintenant, avec :
  - le porteur du jour ;
  - le délai restant ;
  - son état : vert = avance, orange = en retard, rouge = bloqué.
- **Le motif de blocage est toujours nommé** (concept Netz §9) : en retard, pas de porteur ce jour-là, attend un humain, attend un fait.
- **La comparaison avec le modèle** (ch. 6 « Abläufe, Ketten ») : étape sautée, étape en retard, titulaire absent sans Vertretung, goulot par titulaire.
- **Les mesures réelles** : délai mesuré par étape comparé au délai déclaré, et part des étapes tenues à temps.
- **Les 10 chaînes de propagation qui existent déjà** (ch. 17) : Abwesenheit, Baustellenende, Neuer Auftrag, Aufnahme, Audit-Probe, Erneuerung Nachweis, TÜV, Führerschein, Material, Ersatz.

### Leur place dans la boucle générale
Chaque Ablauf est rattaché au maillon ou à la condition qu'il fait avancer. Son retard compte donc **en heures**. Rattachement **proposé**, à valider par la propriétaire :

| Maillon / condition | Abläufe |
|---|---|
| 1. Beauftragt | neue_baustelle, ausschreibung_angebot, nachtrag, projekt_controlling, projekt_wochenstatus, altfall_klaerung |
| 2–3. Geplant / Bestätigt | wochenplan_bestaetigung, schicht_tausch, fahrgemeinschaft_ausfall, abwesenheit_ersatz *(étapes paie protégées)*, urlaub_antrag *(paie)* |
| 4. Durchgeführt | sicherungsplan, problem_baustelle, qualitaet_baustelle, arbeitsunfall *(alarme directe)*, baustellenende |
| 5. Nachgewiesen | ln_anforderung, audit_probe |
| 6. Freigegeben | monatsabschluss_lohn *(paie : visible, jamais simulé)*, vorschuss *(argent)* |
| 7. Bilanz | einsatz_zur_rechnung, rechnung_verfolgung, storno_ausgangsrechnung, eingangsrechnung, ust_bwa, steuer_finanzamt, jahresabschluss |
| Person in Regel | nachweis_ablauf, neueinstellung, austritt, mitarbeitergespraech, strafzettel, auslagen |
| Eingewiesen / Qualität | unterweisung_schulung, nichtkonformitaet, prozess_verbesserung, qm_jahresbewertung |
| Fahrzeug & Fahrer | fahrzeug, fahrzeug_nehmen, fahrzeug_rueckgabe, fahrzeug_schaden, fuehrerschein_kontrolle |
| Unterkunft | unterkunft, unterkunft_einzug, unterkunft_auszug, unterkunft_problem |
| Material | materialbestellung, mietmaterial, material_qr, material_verlust |
| Kraftstoff | tankbeleg, tank_kontrolle, tank_beleg_fehlt |

### La vue « Abläufe »
Le même schéma, filtré sur les Abläufe. En tête, une ligne :
- **Läuft gerade** ;
- **Wartet auf dich** ;
- **Probleme** (avec les motifs) ;
- **Der Zwilling macht gerade**.

---

## 6. Jouer au présent : « Und wenn jetzt … ? »

**Le mécanisme.** On prend une **copie exacte de l'état de cette minute**. On y applique **les mêmes actions qu'en vrai**, celles du catalogue de 1535 lignes, et non une imitation. Le Zwilling recalcule la boucle. On compare, puis on retient ou on jette.

### Ce qu'on peut jouer

**1. Les perturbations (ch. 13).** Ce sont les 8 événements de la propagation :
- Krankmeldung ;
- changement de planning ;
- Neuer Auftrag ;
- Baustellenende ;
- Aufnahme ;
- Nachweis, TÜV ou Führerschein qui expire ;
- LN refusé au Rücklauf ;
- Arbeitsunfall.

S'y ajoutent les **46 signaux** du Netz et toute combinaison, par exemple « 3 Sipo malades + un 5e chantier » (cas durs, ch. 5 capacité 7).

**2. Les gestes.** Toute ligne du catalogue, sur n'importe quel objet : Ersatz, Plan senden, Fahrzeug zuordnen, Belegung ändern, Nachtrag erfassen, Vertretung setzen…

**3. Les réglages (mode Regler, ch. 15) :**
- un Soll (ch. 4, 11) ;
- une Frist, à ses 3 portées : entreprise, projet, profil ;
- une règle de distribution (ch. 10) ;
- un titulaire ou une Vertretung ;
- un niveau d'autonomie (ch. 14).

Le Planspiel montre l'effet de chaque réglage **sur l'état présent**. Le rejeu des 4 dernières semaines, qui existe déjà, s'y ajoutera dans la phase « passé ».

### Ce que le Planspiel montre
- **La propagation au même instant** à tous les profils touchés. Les profils allumés sont ceux du ch. 13 : pour une Krankmeldung, ce sont Einsatzleitung, Lohnbuchhaltung, Fahrgemeinschaft, Unterkunft et LN-Management.
- **L'écart recalculé en heures** à chaque maillon, avec les conditions qui passent au rouge.
- **L'aperçu d'impact** (geste 2 du ch. 5) : qui est touché, combien d'heures, quelles conditions.
- **Deux ou trois options classées** par heures débloquées **pour toute la chaîne**, avec leurs **effets croisés**. Exemple : un remplaçant venu de loin couvre la Schicht, mais il demande un logement et consomme plus vite l'enveloppe LV. Les Schichten déjà confirmées ne bougent pas (principe des centres de contrôle, ch. 8).
- **Les scénarios côte à côte.**
- **« Übernehmen »** : les actions retenues s'exécutent en vrai, dans les droits existants et au niveau d'autonomie accordé, avec la trace dans le Verlauf et le dossier de décision.

### Le cas de référence : le lundi matin du ch. 16
Le Planspiel doit rejouer ce cas sur l'état présent, minute par minute :
1. **05:40**, un Sipo est malade.
2. Impact : la Schicht, le LN, le trajet, le lit.
3. **05:41**, 3 remplacements.
4. **05:43**, une seule carte arrive à l'Einsatzleitung.
5. **05:44**, tout se met à jour ensemble.
6. **05:52**, retour au vert.

C'est aussi le **test d'acceptation** du Planspiel.

---

## 7. Les 12 capacités et les 6 gestes, sur chaque point du schéma (ch. 5)

| # | Capacité | Au présent, dans le Planspiel | État aujourd'hui (ch. 17, audit A) |
|---|---|---|---|
| 1 | Voir | état vivant, source, fraîcheur | s'appuie sur l'existant |
| 2 | Comprendre | « Warum? » : la chaîne des causes tracée sur le schéma | partiel |
| 3 | Contrôler le déroulé | chaque Ablauf réel comparé à son modèle | s'appuie sur l'existant |
| 4 | Prévoir | seulement l'immédiat : ce qui passe au rouge **aujourd'hui** si rien n'est fait | à construire |
| 5 | Détecter l'anormal | ce qui sort de l'habitude maintenant (Tankbeleg hors trajet, heures contre le plan) | à construire |
| 6 | Recommander | le meilleur geste ici, en heures débloquées | partiel |
| 7 | Simuler | « Und wenn jetzt… ? » (§6) | partiel (plusieurs simulateurs séparés) |
| 8 | Optimiser | la meilleure combinaison : remplaçant, trajet, logement, véhicule | à construire |
| 9 | Agir | « Übernehmen », au niveau accordé | partiel (pas d'exécuteur général) |
| 10 | Rejouer et prouver | au présent : le fil de l'objet jusqu'à maintenant | s'appuie sur l'existant |
| 11 | Apprendre | chaque geste retenu est mesuré dans son effet réel | partiel |
| 12 | Répondre et former | « Frage an Josan » sur l'état présent ; exercice sur la copie de cette minute | partiel |

**Les 6 gestes**, présents sur chaque point :
- la bande Zwilling ;
- l'aperçu d'impact ;
- le tri par heures en jeu ;
- « Warum? » ;
- « Und wenn? » ;
- le fil de l'objet.

---

## 8. Les organes et les raccordements (ch. 7)

Le régulateur est dessiné avec ses **7 organes** et les briques réelles de chacun : les sens, la prévision, les propositions, la simulation, les mains, la mémoire, la voix et le visage.

Les **7 raccordements** apparaissent sur le schéma :
- ce qui est relié : trait plein ;
- ce qui ne l'est pas encore : pointillé, dit clairement.

Le Planspiel **dépend** de trois raccordements :
- **n° 1, un seul état**. Sans lui, le schéma montrerait deux vérités, celle du navigateur et celle du serveur.
- **n° 4, un seul simulateur**. Sans lui, « Und wenn jetzt » ne mêle pas plan, logement, trajets et Fristen.
- **n° 5, une seule main**. Sans lui, « Übernehmen » n'exécute pas les mêmes actions que la simulation.

**Les assistants**, avant et après (ch. 7) : chacun devient un organe visible.
- Le Planungsassistent propose les options de la Schicht.
- Le LN-Prüfscore alimente le maillon 5.
- Le Lohn-Prüfassistent ne remonte que le **type** d'anomalie et le rôle responsable, jamais un montant.

---

## 9. Les modules, les lignes et la distribution (ch. 6, 9, 10)

- **Les 73 modules (ch. 9)** sont des quartiers du schéma, rangés par domaine : Planung, Terrain, Abläufe & Koordination, LN & Projekte, Geld, Ressourcen, Verwaltung & Konformität, Kommunikation & Smart, Wochenplan & Zentrale. Chaque module montre **ce que le Zwilling y fait** (le tableau du ch. 6) et y renvoie en un clic, dans les deux sens.
- **Les 1535 lignes** (décisions, actions, alertes) sont les **actionneurs**. Elles sont rangées par module, et chacune porte :
  - son niveau d'autonomie ;
  - ses profils cibles ;
  - ses effets croisés sur les autres maillons.
- **La distribution (ch. 10).** On clique sur une ligne et on voit qui la reçoit, selon les 11 règles : profil métier, profils touchés ailleurs, Lohnbuchhaltung, Geschäftsführung, Teamleiter, Administrator, QM, Arbeitsunfall, communication, terrain, Vertretung.
  - **La charge de chaque profil** est visible. Par exemple, la GF reçoit 275 lignes et le Statistiker 22.
  - Quand un titulaire est absent, **on voit ses lignes passer à son remplaçant**, puis revenir.
  - Les **4 anciens mécanismes de distribution**, qui doivent devenir une seule table, sont marqués tant qu'ils existent.

---

## 10. Les 15 boucles de profil (ch. 11)

Chaque profil est un nœud du schéma qui porte sa boucle complète :
- son **Soll** (valeurs de départ du ch. 11, à régler) ;
- son **Ist** et le module où il est mesuré ;
- son **écart en heures** ;
- ses **leviers réels**, par exemple « Ersatz vorschlagen » pour l'Einsatzleitung ou « LN versenden » pour le LN-Management.

**« Mein Zwilling »** est le Planspiel filtré sur un profil. Il montre ses objectifs, leur état, leur poids dans la boucle générale, et 3 actions au plus. « Alles erledigt » ne s'affiche que si c'est vrai. Cela reprend aussi la vue « Mon jumeau » par rôle de la maquette d'exemple.

---

## 11. Ce que le Planspiel reprend de la maquette d'exemple

- Les **4 tuiles en tête**, rendues au concept : écart total en heures, goulot, points rouges et orange, ce que le Zwilling traite seul.
- La bascule **« Netz / Abhängigkeiten »** : le plan C pour le terrain, le plan B pour les dépendances.
- La **carte de décision** avec ses plans comparés : options classées, coût, heures, et « Pläne vergleichen ».
- Les **ressources partagées** : ce qu'une personne ou un véhicule ne peut pas faire à deux endroits.
- Le **scénario de crise** pas à pas, qui devient ici le lundi matin du ch. 16.
- Le **journal des décisions**, qui devient le dossier de décision et le Verlauf.

---

## 12. Les garde-fous

**Les garde-fous du ch. 17 et du concept Netz §7 :**
- Le calcul de la paie n'est jamais modifié, et le Zwilling ne lit aucune paie individuelle. monatsabschluss_lohn et urlaub_antrag sont visibles, mais jamais simulés.
- Toute action passe par les droits existants et laisse une trace dans le Verlauf.
- Seul ce qui existe dans l'app est mesuré et piloté.
- Restent toujours au **niveau 1 au maximum**, sauf décision écrite de la propriétaire :
  - les décisions sur une personne ;
  - la paie ;
  - les signatures ;
  - ce qui part chez le client ;
  - l'argent qui sort ;
  - les actes irréversibles.

**La décision du 14.12 :** l'envoi à Lexoffice n'est **jamais** automatique, à aucun niveau.

**Les règles de jeu :**
- Une simulation n'écrit rien. Seul « Übernehmen » exécute.
- Le jeu sur copie ne juge jamais une personne.
- L'IA ne fait que reformuler une question ; tout le reste est calculé par des règles lisibles (note du ch. 7).

**Les règles de l'entreprise vivante :**
- une autorité par fait ;
- l'ignorance est visible (« nicht gelesen », jamais 0) ;
- le plan, le constat et la pièce restent distincts.

---

## 13. Critères de perfection du présent (acceptation)

1. Chaque chiffre porte sa source et son heure ; ce qui n'est pas lu est dit « nicht gelesen » ; une estimation est dite « geschätzt ».
2. Les niveaux s'additionnent exactement, sur les deux axes.
3. Chaque point rouge ou orange a sa cause, son responsable, ses options et son bouton. Une alerte sans action possible n'est pas affichée (ch. 15).
4. Les 73 modules, les 53 Abläufe, les 15 profils, les 17 fonctions et les 1535 lignes sont présents. Ce qui n'est pas relié est montré comme tel.
5. Leitstand, Mein Zwilling, Regler, Lage, Cockpit et Josan lisent **le même état**.
6. Le schéma se met à jour au moment où un fait arrive.
7. Le lundi matin du ch. 16 est rejoué de bout en bout, sans écart.
8. Tout est en allemand, en mots simples, cliquable, et rapide : pas de squelettes qui traînent.

---

## 14. Ordre de réalisation (aligné sur le ch. 17 du concept)

Le Planspiel ne peut être juste que si les fondations du concept existent. On suit donc l'ordre du ch. 17 et le Planspiel grandit avec lui :

| Étape du concept | Ce que le Planspiel gagne |
|---|---|
| 1. Catalogue = table de distribution unique | plan B juste : qui reçoit quoi, Vertretung, « Alles erledigt » vrai |
| 2. Un seul état (file unique serveur) | un schéma, une vérité ; propagation de tous les modules |
| 3. Boucle générale mesurée, Soll et Ist déduits | plan A vivant : chaîne de l'heure, conditions, goulot, écarts en heures |
| 4. 15 profils branchés | boucles de profil, Mein Zwilling = filtre du Planspiel |
| 5. Zwilling dans chaque module, assistants raccordés | les 73 quartiers et les 7 organes reliés |
| 6. Observateur, anomalies, contrôle du déroulé | capacités 3, 4 (immédiat) et 5 sur le schéma |
| 7. Regler, Fristen, simulateur commun, autonomie unique, entraînement | « Und wenn jetzt », mode Regler, « Übernehmen » |
| 8. Retrait des anciennes cartes | un seul Zwilling |

Le premier livrable visible sera le **schéma en lecture**, c'est-à-dire les plans A, B et C au présent, avec les données réelles déjà disponibles. Ce qui n'est pas encore mesuré y sera marqué honnêtement.

**Ce qui est encore à construire** (limites du ch. 17) :
- la traduction des écarts en heures ;
- les effets croisés entre maillons ;
- la prévision ;
- la détection d'anomalies ;
- l'optimisation.

---

## 15. Couverture : où chaque partie des concepts est utilisée

| Source | Utilisé dans le Planspiel |
|---|---|
| Ch. 1 L'idée | §1 |
| Ch. 2 Regelkreis, 4 règles de régulation | §2 plan A, §3 |
| Ch. 3 Boucle générale, chaîne de l'heure, conditions, Soll qui descend, écarts additionnés, goulot, effets croisés | §2, §3, §4, §6 |
| Ch. 4 Soll et Ist sans saisie, 6 sources du Soll, Fristen réglables (3 portées) | §3, §6 (Regler) |
| Ch. 5 12 capacités, 6 gestes | §7 |
| Ch. 6 Zwilling dans chaque module | §9 |
| Ch. 7 Organes, 7 raccordements, assistants avant/après, place de l'IA | §8, §12 |
| Ch. 8 Grands groupes (Palantir, Celonis, Siemens, Kinaxis, centres de contrôle, o9, autonomie) | §1, §2, §6 |
| Ch. 9 1535 lignes, 73 modules, 9 domaines | §9 |
| Ch. 10 Distribution, 11 règles, charge par profil, moteur unique | §9 |
| Ch. 11 Les 15 boucles de profil | §10 |
| Ch. 12 4 vitesses, boucle d'apprentissage, canal d'alarme | §4 (zoom), §7 (capacité 11) ; la boucle d'apprentissage mensuelle complète vient en phase « passé/avenir » |
| Ch. 13 Propagation, simuler avant d'agir | §6 |
| Ch. 14 Autonomie action par action (1 à 5) | §3, §6, §8 |
| Ch. 15 Leitstand, Mein Zwilling, Regler, paramétrage sur une page | §1, §6, §10 |
| Ch. 16 Lundi matin | §6, §13 |
| Ch. 17 Mise en œuvre, base existante, garde-fous, limites | §12, §14 |
| Annexe KATALOG-1213.json | §9 |
| Concept Netz (5 briques, signal, routage, moteur, niveaux, garde-fous, Steuerung, poste de pilotage, règles) | §2 plan B, §3, §5, §6, §12 |
| Entreprise vivante (5 questions, dossier vivant, règles communes, Kompass par rôle) | §3, §10, §12 |
| 12 capacités par écran (FAEHIGKEITEN-1213) | §7, §9 |
| Maquette d'exemple de la propriétaire | §11 |

**Ce qui est volontairement reporté** au-delà du présent, comme demandé par la propriétaire :
- le rejeu des semaines passées ;
- la prévision sur 4 semaines et plus ;
- la boucle d'apprentissage mensuelle complète.

Leur place est déjà prévue sur le même schéma.
