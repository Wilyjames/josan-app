# Planspiel — le Zwilling de Josan, visible et jouable sur un seul schéma
## Version « tout ce qui existe » (15.12.2026)

Établi par DOK à partir de PLANSPIEL-KONZEPT-1215, à la demande de la propriétaire. On retire deux blocs :
- **les branchements qui manquent** : un seul simulateur sur une copie de la minute présente, une seule « main » qui exécute exactement le simulé, une table de distribution unique, et la fin du « un seul état » ;
- **l'intelligence nouvelle** : tous les écarts traduits en heures et additionnés exactement, les effets croisés, la prévision immédiate, la détection nouvelle d'anomalies, l'optimisation, la recommandation en heures débloquées, la mesure de l'effet de chaque geste.

Le reste est rendu cohérent autour d'une seule règle.

Sources : le concept du Zwilling du 13.12 (ch. 1 à 17), le concept Netz, l'entreprise vivante, les 12 capacités, l'audit A et la maquette d'exemple de la propriétaire. Moteurs vérifiés dans le code de la prod `0e676f35de`.

---

## 0. La règle qui rend tout cohérent

**Le Planspiel ne montre et ne fait que ce que le jumeau sait déjà faire.**
- Chaque chiffre, couleur, flèche, réponse et bouton vient d'un moteur ou d'un écran qui existe déjà. Le Planspiel le dessine, il ne le recalcule pas.
- Chaque élément du Planspiel lit **la même source que son écran d'origine**. Il montre donc toujours le même chiffre que cet écran.
- Ce que le jumeau ne mesure pas est écrit « nicht gemessen ». Ce qu'il ne lit pas est écrit « nicht gelesen ». Ce qu'il estime est écrit « geschätzt ». Jamais un faux 0.
- Rien de ce qui existe ne reste hors du Planspiel.

---

## 1. Ce qu'est le Planspiel

Le concept du 13.12 fait du Zwilling le **régulateur de l'entreprise** : Soll → écart → régulateur → actionneurs → entreprise → Ist. Le Planspiel est **ce régulateur dessiné, tel qu'il est programmé aujourd'hui**, sur un seul schéma :

1. **Voir** l'entreprise entière comme une seule boucle, en ce moment : où vont les heures, où elles se perdent et pourquoi, qui tient quoi, ce que le moteur fait.
2. **Jouer** avec les simulateurs qui existent (§6) : changer une Frist, une Vertretung ou un plan, préparer un Ersatz, vérifier la Machbarkeit, rejouer les 4 dernières semaines, s'exercer sans risque.
3. **Agir** par les gestes qui existent déjà, là où ils existent, avec les droits, le Verlauf et le niveau d'autonomie actuels.

Le Planspiel est un **onglet de Zwilling-Steuerung**. Il offre trois vues du même schéma :
- **Ausnahmen** : ce que le Leitstand montre ;
- **Mein Teil** : ce que Mein Zwilling montre ;
- **Regler** : les Stellschrauben.

Les écrans existants restent tels qu'ils sont. Le Planspiel les relie : chaque élément ouvre l'écran où il vit.

---

## 2. Le schéma : trois plans d'un même graphe

### Plan A — « Die Stunde » : la colonne vertébrale
**Au centre, la Kette der Stunde** : la frise D1 avec ses flèches, en prod sous `hotfix:kette_kopf_1215`. Ce sont les 7 maillons, de gauche à droite.

| Maillon | Ce qu'il mesure | Profil qui le tient |
|---|---|---|
| 1. Beauftragt | heures du Soll LV | Projektmanager |
| 2. Geplant | heures posées dans le Wochenplan | Einsatzleitung |
| 3. Bestätigt | Schichten confirmées | Einsatzleitung |
| 4. Durchgeführt | Schichten constatées | Einsatzleitung, Sakra |
| 5. Nachgewiesen | LN signé, libéré, envoyé, Rücklauf contrôlé | LN-Management |
| 6. Freigegeben | Ist-Zeit libérée, mois clos | Lohnbuchhaltung |
| 7. Bilanz | consommation LV, Wirtschaftlichkeit | Projektmanager, Statistiker |

Sur chaque flèche, **la perte telle que la Kette la calcule** : les heures, avec leur cause. Un maillon « nicht gemessen » reste gris.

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

Chaque condition garde **son unité** (Tankbelege, droits, qualité des données…). Elle n'est traduite en heures que là où un moteur le fait déjà.

**Au-dessus, les éléments du Regelkreis**, comme dans le schéma de la propriétaire :
- Soll général ;
- Σ ;
- Régulateur ;
- Actionneurs ;
- Perturbations ;
- Anticipation (ce que les autopilots et le moteur Netz ont déjà lancé) ;
- Observateur (ce que l'observateur existant estime).

Chacun est relié à la brique réelle qui le porte.

### Plan B — « Die Organisation » : qui tient quoi
- **Les 15 profils de l'app**, plus l'employé et le Sakra sur place. Chacun est posé sur son maillon ou sa condition.
- **Les 17 fonctions du Netz**, chacune avec son titulaire, sa Vertretung, son porteur du jour et ses absences, tels que l'app les connaît.
- **Les 53 Abläufe**, dessinés comme des trajets de fonction en fonction (détail au §5).
- **Les liens du Netz** :
  - *startet* : un signal démarre un Ablauf ;
  - *meldet* : une fin produit un signal ;
  - *ergänzt* : un Ablauf complète une chaîne.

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

Chaque objet est accroché aux maillons et aux conditions qu'il touche.

**Un clic relie les trois plans.** Cliquer sur une Schicht allume ses maillons, ses profils, les Abläufe en cours qui la concernent, et ses conditions une par une.

---

## 3. Le présent : ce que le schéma montre à cette minute

### Le Regelkreis vivant
- **Le Soll** de chaque maillon, de chaque condition et de chaque profil, avec son origine telle que le Regler la donne (par exemple « aus Fristen »).
- **L'Ist**, avec sa source et son heure ; « geschätzt » quand c'est l'observateur qui l'estime.
- **L'écart** dans l'unité où le jumeau le calcule : en heures et en points sur la Kette, dans son unité ailleurs.
- **Le goulot** que la Kette désigne (« „Bestätigt" bremst die Kette am stärksten »).
- **Les perturbations arrivées** : les signaux et les événements du jour (une Krankmeldung, un TÜV…).
- **L'anticipation en cours** : ce que les autopilots (Planung, Ressourcen, Geld) et le moteur Netz ont déjà lancé.

### Le moteur
- Son dernier passage, et ce qu'il y a fait.
- Ce qu'il propose, ce qu'il attend (Einspruch), et ce qu'un garde-fou a bloqué.
- Le niveau d'autonomie de chaque action, et « heute ausgeführt » d'après la trace.

### Les cinq questions de l'entreprise vivante, sur chaque point
1. Qu'est-ce qui est prévu ?
2. Qu'est-ce qui est fait ?
3. Quelles preuves avons-nous ?
4. Qu'est-ce qui manque ?
5. Quel geste fait avancer ?

Chaque réponse vient de ce que le jumeau sait. Sinon, c'est écrit « nicht gelesen ».

---

## 4. Les niveaux : la même boucle, du général au détail

On ne change pas d'écran, on zoome.

| Zoom | Ce qu'on voit |
|---|---|
| **Unternehmen** | Soll, Ist et écart de la Kette, goulot, profils au vert, à l'orange ou au rouge |
| **Projekt** | la Kette de ce projet, l'enveloppe LV, la preuve à temps |
| **Profil** | la boucle du profil, ses objectifs et ses actions, tels que Mein Zwilling les donne |
| **Schicht** | une heure précise : couverte, confirmée, chaque condition, et les remplaçants que l'app propose déjà |

**Sur l'axe de l'organisation**, on descend de la même façon :

> Unternehmen → Abteilung → Funktion → Ablauf → Schritt → Aufgabe / Signal

Chaque niveau montre **les chiffres de son moteur, avec leur source**. Le Planspiel ne prétend pas qu'ils s'additionnent si le jumeau ne le garantit pas.

**Le canal d'alarme direct existant** (Arbeitsunfall, risque de sécurité) apparaît toujours en tête, chez la Geschäftsführung.

---

## 5. Les Abläufe sur le schéma

### Ce qu'on voit
- **Les 53 modèles** sont dessinés comme des trajets entre fonctions. Pour chaque étape, on voit :
  - sa fonction ;
  - son délai ;
  - sa condition de fin ;
  - son action (vorbereiten, starten, weitergeben, erinnern, schließen) ;
  - son niveau ;
  - son garde-fou (paie, personne, signature, client, argent, irréversible).
- **Chaque dossier en cours** est un point posé sur son étape, avec :
  - son porteur du jour ;
  - son délai restant ;
  - son état : vert = avance, orange = en retard, rouge = bloqué.
- **Le motif de blocage est toujours nommé** : en retard, pas de porteur ce jour-là, attend un humain, attend un fait.
- **La comparaison avec le modèle**, telle que le contrôle du déroulé la fait déjà :
  - étape sautée ;
  - étape en retard ;
  - titulaire absent sans Vertretung ;
  - délai mesuré comparé au délai déclaré.
- **Les 10 chaînes de propagation** qui existent : Abwesenheit, Baustellenende, Neuer Auftrag, Aufnahme, Audit-Probe, Erneuerung Nachweis, TÜV, Führerschein, Material, Ersatz.

### Leur place sur la Kette
Chaque Ablauf est **posé** sous le maillon ou la condition qu'il fait avancer. C'est un rattachement visuel, à valider par la propriétaire. Son retard reste affiché **en jours et en étapes**, comme l'app le mesure. Il n'est pas converti en heures.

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

## 6. Jouer : « Und wenn …? », avec les simulateurs qui existent

**Le principe.** Chaque question est posée au **simulateur qui existe pour elle**. Le schéma montre sa réponse en surimpression : la colonne « heute » et la colonne « simuliert », sur les éléments touchés. Une simulation n'écrit rien.

### Ce qu'on peut jouer, et avec quel moteur
| On joue | Moteur existant | Ce que le schéma montre |
|---|---|---|
| Changer une **Frist** ou une **Vertretung** | Le simulateur commun (`simulieren` : frist, vertretung, gemeinsam, gemischt, Q6) | Les lignes « heute / simuliert » sur les maillons et les fonctions touchés |
| Changer le **Wochenplan** avant de l'enregistrer | « Wirkung vor Speichern » | Qui est touché, et ce qui change, avant le clic |
| Une **absence** (Krankmeldung) | La chaîne Abwesenheit et « Ersatz vorbereiten » | Les profils que la chaîne allume (Einsatzleitung, Lohnbuchhaltung, Fahrgemeinschaft, Unterkunft, LN-Management) et les remplaçants proposés |
| Une **Neue Baustelle**, la **Machbarkeit** d'un besoin | `q2` Neue Baustelle, « Machbarkeit prüfen » et sa variante tracée, tels qu'ils existent | Ce que ces écrans répondent aujourd'hui, sans extension. C'est la propagation d'un besoin, jamais « peut-on prendre l'Auftrag ». |
| Les autres **événements des 10 chaînes** (Baustellenende, Aufnahme, TÜV, Führerschein, Material…) | La chaîne existante de chaque événement | L'onde de propagation : quelles fonctions, quels Abläufe démarrent |
| Un **réglage du Regler** sur les 4 dernières semaines | « Durchspielen » (rejeu du Regler) et le rejeu global | Le curseur du temps redessine la Kette semaine par semaine, avec l'ancien et le nouveau réglage |
| **S'exercer** sans risque | L'Übungswelt et l'Übung « Vorwoche » | Le même schéma en mode exercice : rien ne peut être retenu |

**Les scénarios côte à côte** : l'onglet Vergleich existant, dessiné sur le schéma.

**Agir.** Si le résultat convient, le bouton du **geste existant** apparaît, celui de l'écran d'où vient la simulation (Frist einstellen, Vertretung setzen, Ersatz bestätigen, Plan speichern…). Il fonctionne avec les droits, le Verlauf et le niveau d'autonomie actuels. Chaque simulateur garde son domaine : on compare, on ne les fusionne pas.

### Le cas de référence : le lundi matin du ch. 16
On le joue dans l'**Übungswelt**, étape par étape :
1. **05:40**, un Sipo est malade.
2. Impact : la Schicht, le LN, le trajet, le lit, tels que la chaîne Abwesenheit les touche.
3. **05:41**, les remplaçants proposés par « Ersatz vorbereiten ».
4. **05:43**, la carte qui arrive à l'Einsatzleitung.
5. **05:44**, les écrans qui se mettent à jour.
6. **05:52**, le retour au vert.

Chaque étape que le jumeau fait vraiment est jouée. Une étape qu'il ne fait pas encore est **dite** (« noch nicht programmiert »), jamais simulée en faisant semblant.

---

## 7. Les 12 capacités et les 6 gestes, tels qu'ils existent

| # | Capacité | Dans le Planspiel | Brique existante |
|---|---|---|---|
| 1 | Voir | état vivant, source, fraîcheur | Leitstand, Kette, messung, état du jumeau |
| 2 | Comprendre | « Warum? » là où l'app le donne déjà | Kette (causes des pertes), motifs des Abläufe, Abdeckung « Warum » |
| 3 | Contrôler le déroulé | chaque Ablauf comparé à son modèle | Contrôle du déroulé existant |
| 4 | Prévoir | la prévision qui existe | Vorausblick, Abdeckung KW, Bedarfsprognose |
| 5 | Détecter | les contrôles qui existent | LN-Prüfscore, Lohn-Prüfassistent (type d'anomalie seulement), gardien Kraftstoff |
| 6 | Recommander | les propositions qui existent | Moteur Netz (netz-vorschlaege), Planungsassistent, besetzungVorschlag, vertretungVorschlag |
| 7 | Simuler | §6 | Les simulateurs listés au §6 |
| 9 | Agir | les gestes existants | Catalogue (1535 lignes), autopilots, Entscheidungscenter |
| 10 | Rejouer et prouver | le fil de l'objet, la semaine passée, les 4 semaines | Verlauf, verlaufEhrlich, rejeu |
| 11 | Apprendre | ce que le jumeau a appris, ou « Noch zu wenig Verlauf » | lernen.js, Q6 |
| 12 | Répondre et former | « Frage an Josan », exercice | Josan-Assistent, Übungswelt, Übung Vorwoche |

La capacité 8, **optimiser**, n'a pas de brique : elle n'est pas dans ce Planspiel.

**Les 6 gestes**, sur chaque point, tels qu'ils existent :
- la bande Zwilling ;
- l'aperçu d'impact (« Wirkung vor Speichern ») ;
- le tri du Leitstand ;
- « Warum? » ;
- « Und wenn? » (§6) ;
- le fil de l'objet (Verlauf).

---

## 8. Les organes et les raccordements (ch. 7)

Le régulateur est dessiné avec ses **7 organes**, chacun relié à ses briques réelles : les sens, la prévision, les propositions, la simulation, les mains, la mémoire, la voix et le visage.

Les **7 raccordements** sont montrés **tels qu'ils sont aujourd'hui** :
- trait plein : relié ;
- pointillé : pas encore, et c'est dit clairement.

Le Planspiel n'attend aucun raccordement : chaque élément lit son moteur existant.

**Les assistants** sont des organes visibles :
- le Planungsassistent propose les options de la Schicht ;
- le LN-Prüfscore alimente le maillon 5 ;
- le Lohn-Prüfassistent ne montre que le **type** d'anomalie et le rôle responsable, jamais un montant.

---

## 9. Les modules, les lignes et la distribution

- **Les 73 modules** sont des quartiers du schéma, rangés par domaine : Planung, Terrain, Abläufe & Koordination, LN & Projekte, Geld, Ressourcen, Verwaltung & Konformität, Kommunikation & Smart, Wochenplan & Zentrale. Chaque module montre ce que le Zwilling y fait, et y renvoie en un clic, dans les deux sens.
- **Les 1535 lignes du catalogue** (décisions, actions, alertes) sont les actionneurs. Elles sont rangées par module, et chacune porte son niveau d'autonomie et ses profils cibles, tels que le catalogue les donne.
- **La distribution, telle qu'elle fonctionne aujourd'hui.** On clique sur une ligne et on voit qui la reçoit.
  - La charge de chaque profil (nombre de lignes reçues) est comptée depuis le catalogue.
  - Quand un titulaire est absent, on voit ses lignes passer à sa Vertretung.
  - Les **4 mécanismes de distribution qui coexistent** sont montrés comme tels, sans être fusionnés.
- **Les 1017 Schalter** : une couche qui montre ce qui est allumé, et où.
- **Les points du concept** : une couche qui montre chaque point à sa place, codé ou non.

---

## 10. Les 15 boucles de profil

Chaque profil est un nœud du schéma qui porte sa boucle **telle que l'app la calcule** :
- son Soll ;
- son Ist et le module où il est mesuré ;
- son écart ;
- ses leviers réels, par exemple « Ersatz vorschlagen » pour l'Einsatzleitung ou « LN versenden » pour le LN-Management.

**« Mein Teil »** est le Planspiel filtré sur un profil, avec les mêmes données que Mein Zwilling. « Alles erledigt » n'apparaît que si c'est vrai (correction 11).

---

## 11. Ce que le Planspiel reprend de la maquette d'exemple

- **Les 4 tuiles en tête**, alimentées par l'existant :
  - l'écart de la Kette ;
  - le goulot ;
  - les points rouges et orange ;
  - ce que le Zwilling a fait seul aujourd'hui (d'après la trace).
- **La bascule « Netz / Abhängigkeiten »** : le plan C pour le terrain, le plan B pour les dépendances.
- **La comparaison de plans** : l'onglet Vergleich existant.
- **Les ressources partagées** : une personne comptée une seule fois par jour (corrections 1 à 3).
- **Le scénario de crise pas à pas**, qui devient le lundi matin (§6).
- **Le journal des décisions** : le Verlauf et l'Entscheidungscenter.

---

## 12. Les garde-fous

**Les garde-fous du ch. 17 et du concept Netz :**
- Le calcul de la paie n'est jamais modifié, et le Planspiel ne lit aucune paie individuelle. monatsabschluss_lohn, urlaub_antrag et vorschuss sont visibles, jamais simulés.
- Toute action passe par les droits existants et laisse une trace dans le Verlauf.
- Seul ce qui existe dans l'app est montré et joué.
- Restent toujours au **niveau 1 au maximum**, sauf décision écrite de la propriétaire :
  - les décisions sur une personne ;
  - la paie ;
  - les signatures ;
  - ce qui part chez le client ;
  - l'argent qui sort ;
  - les actes irréversibles.
- L'envoi à Lexoffice n'est **jamais** automatique, à aucun niveau.

**Les règles de jeu :**
- Une simulation n'écrit rien.
- Un exercice ne juge jamais une personne.
- L'IA ne fait que reformuler une question ; tout le reste vient de règles lisibles.

**Les règles de l'entreprise vivante :**
- une autorité par fait ;
- l'ignorance est visible ;
- le plan, le constat et la pièce restent distincts.

**Les décisions de la propriétaire :** pas de moteur de faisabilité, pas d'engagement de service, pas de simulation « peut-on prendre un Auftrag ».

---

## 13. Critères d'acceptation

1. Chaque chiffre porte sa source et son heure ; « nicht gelesen », « nicht gemessen » et « geschätzt » sont dits.
2. Chaque chiffre du Planspiel est **égal à son écran d'origine**, vérifié par un banc et par une phase de comparaison, côte à côte, sur la même période.
3. Chaque point rouge ou orange montre sa cause, son responsable et son bouton, là où le jumeau les donne. Une alerte sans action possible n'est pas affichée.
4. **Rien ne manque.** Un banc échoue si l'un de ces éléments n'a pas sa place :
   - les 7 maillons, les 8 conditions ;
   - les 53 Abläufe, les 46 signaux ;
   - les 1535 lignes, les 73 modules, les 15 profils, les 17 fonctions ;
   - les 10 chaînes, les 1017 Schalter ;
   - un moteur du jumeau.
5. **Rien de nouveau sous le capot.** Un banc vérifie que la couche du Planspiel n'importe que des fonctions du jumeau et ne calcule aucun chiffre métier.
6. Le schéma se met à jour comme son écran d'origine (en temps réel là où l'écran l'est).
7. Le lundi matin est joué de bout en bout dans l'Übungswelt ; chaque étape non programmée est dite.
8. Tout est en allemand, en mots simples, cliquable et rapide. Règles de la maison :
   - pas de `<select>`, pas de champ date ou heure ;
   - pas de px sauf 1px, pas de #000 ;
   - police Inter, en clair et en sombre, en 390 et en 1440.
9. Clé `concept:planspiel_1215`. AUS = l'app d'aujourd'hui, à l'octet. App.jsx et AssistentFrage.jsx ne gagnent aucune ligne. Ni migration ni fonction serveur nouvelle.

---

## 14. Ordre de réalisation et temps (agents en parallèle)

| Étape | Contenu | Temps |
|---|---|---|
| 0 | Les 15 corrections et la lenteur : le Planspiel montre ce que les moteurs disent, il faut qu'ils disent juste | 1 à 2 jours |
| A | Maquette premium avec la propriétaire : les 3 plans, les vues, le lundi matin, avec les vraies listes. Elle valide aussi le rattachement Ablauf → maillon. | 2 jours |
| B | Le socle : le schéma, le zoom, les 3 plans, le registre « élément → moteur », les bancs « rien ne manque » et « rien de nouveau » | 3 à 4 jours |
| C | En parallèle : le présent (§2-5), « Und wenn » et les gestes (§6), les capacités, les organes, les modules et la distribution (§7-9), les profils et la version téléphone (§10) | environ 1 semaine |
| D | Comparaison avec les écrans existants, captures en clair et en sombre, une clé par partie, validation par la propriétaire | 3 à 4 jours |
| **Total** | | **environ 3 semaines** après l'étape 0 |

---

## 15. Ce qui n'est PAS dans ce Planspiel (retiré à la demande de la propriétaire)

**Les branchements qui manquent :**
- un seul simulateur qui mêle plan, logement, trajets et Fristen sur une copie de la minute présente ;
- une seule « main » qui exécute exactement le simulé ;
- une table de distribution unique ;
- la fin du « un seul état » ;
- le retrait des anciennes cartes.

**L'intelligence nouvelle :**
- tous les écarts traduits en heures et additionnés exactement d'un niveau à l'autre ;
- les effets croisés entre maillons ;
- la prévision immédiate (« ce qui passe au rouge aujourd'hui ») ;
- la détection nouvelle d'anomalies ;
- l'optimisation (meilleure combinaison remplaçant, trajet, lit, véhicule) ;
- la recommandation classée en heures débloquées ;
- la mesure de l'effet réel de chaque geste.

Ces éléments pourront venir plus tard, en décision séparée. Le Planspiel leur laisse leur place sur le même schéma, en pointillé.
