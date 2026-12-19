# « Gesamtbild » — le jumeau d'aujourd'hui à 100 %, sur un seul schéma, avec très peu de code

Concept DOK du 15.12.2026, à la demande de la propriétaire : « un concept qui ne demande pas tellement de code mais qui représente à 100 % le jumeau numérique actuel ».
C'est la version légère du Planspiel (PLANSPIEL-KONZEPT-1215-MAQUETTE.md). Même idée, mais **rien n'est recalculé** : le schéma est une CARTE de ce qui existe déjà.

## 1. L'idée en une phrase
Une seule page en lecture. Elle dessine tout ce que le jumeau contient aujourd'hui, avec les chiffres que l'app calcule DÉJÀ. Chaque élément de la carte ouvre l'écran où il vit déjà.
**La carte ne remplace aucun écran : elle les relie.**

## 2. Pourquoi c'est peu de code
| On réutilise | Ce que ça évite |
|---|---|
| La frise ZpKette D1 avec flèches, en prod sous hotfix:kette_kopf_1215 | Redessiner la chaîne |
| Les données que les écrans chargent déjà (Leitstand, Regler, Lage, Abläufe, autopilot) | Tout nouveau calcul et toute nouvelle fonction serveur |
| Les fichiers de liste qui existent : catalogue (1535 lignes), schalterManifest (1017 Schalter), fichenIndex, modèles d'Abläufe, profils | Saisir les listes à la main |
| Les écrans existants, ouverts par un lien | Réimplémenter le détail |
| Un onglet de plus dans « Zwilling-Steuerung », à côté de Ziele, Glieder, Fristen… | Toucher App.jsx (aucune ligne ajoutée) |

**À écrire :**
- une page ;
- 4 petits composants (colonne, carte d'élément, filtre, bandeau de chaîne) ;
- un fichier de rattachement « Ablauf → maillon », à valider par la propriétaire ;
- 2 bancs.

**Aucune migration, aucun calcul, aucun effet sur la paie.** Clé `concept:gesamtbild_1215`, AUS par défaut.

## 3. Ce que montre la page (de haut en bas)
1. **La Kette der Stunde**, la frise existante : les 7 maillons, de Beauftragt à Bilanz, avec les flèches et la perte écrite sur chaque flèche.
2. **Sous chaque maillon, une colonne.** Sous les 8 conditions, une colonne aussi : Person in Regel, Eingewiesen, Fahrzeug & Fahrer, Fahrt, Unterkunft, Material, Kraftstoff, System. Chaque colonne contient :
   - **ses Abläufe**, avec les compteurs déjà calculés : « läuft », « verspätet », « blockiert », et le motif nommé ;
   - **ses Stellschrauben** du Regler : Soll, Fristen et Standards (par exemple 28 Tage, 72 Std.), avec le bouton existant « Frist einstellen » ;
   - **qui la tient** : le titulaire et la Vertretung ;
   - **ce que le Zwilling fait seul** : le niveau d'autonomie, et « heute ausgeführt » d'après la trace ;
   - **ses modules et ses actions du catalogue** : un nombre, puis la liste au clic ;
   - **ses Schalter** : allumés ou éteints.
3. **Les 10 chaînes de propagation** (Abwesenheit, Baustellenende, Neuer Auftrag, Aufnahme, Audit-Probe, Nachweis, TÜV, Führerschein, Material, Ersatz), dessinées comme des bandeaux. Elles montrent quelles colonnes une chaîne allume.
4. **Un filtre par profil** (les 15). On ne voit que sa partie : c'est le « Mein Zwilling » du schéma.
5. **Ce qui n'est pas mesuré** apparaît en gris, « nicht gemessen », jamais 0.
6. **Le lundi matin** (ch. 16 du concept 1213) : un récit en 6 cases sous la frise (05:40 → 05:52). Il désigne sur la carte les colonnes et les Abläufe concernés. Ce n'est pas une simulation, c'est une visite guidée.

## 4. Chaque clic ouvre l'écran qui existe déjà
- Un maillon ouvre Regler > Glieder, sur ce maillon.
- Un Ablauf ouvre la liste de ses dossiers, puis le dossier.
- Une Stellschraube ouvre Regler > Fristen, ou « Frist einstellen ».
- Un titulaire ouvre la Vertretung.
- L'autonomie ouvre Selbstständigkeit.
- Un module ouvre ce module.

## 5. Le « 100 % » est prouvé par un banc, pas promis
Le banc `gesamtbild-abdeckung-1215` échoue si un seul élément n'apparaît sur aucune colonne :
- un des 53 Abläufe ;
- un des 15 profils ;
- un des 73 modules ;
- une des 1535 lignes du catalogue ;
- un des 1017 Schalter ;
- une des 10 chaînes ;
- une des 8 conditions ou des 7 maillons.

Ce qui n'est rattaché à rien va dans une colonne « nicht zugeordnet », visible. Rien ne disparaît.

Le deuxième banc vérifie :
- AUS = l'écran d'aujourd'hui, à l'octet ;
- pas de `<select>`, pas de champ date ou heure, pas de px sauf 1px, pas de #000 ;
- en clair et en sombre, en 390 et en 1440, police Inter ;
- les mêmes chiffres que l'écran source (la carte et l'écran lisent la même donnée).

## 6. Ce que ça n'a pas, volontairement
- Pas de simulation au présent (« Und wenn jetzt »), pas de « Übernehmen ».
- Pas de calcul nouveau : pas de retard d'Ablauf en heures, pas d'effets croisés.
- Pas de moteur de faisabilité, pas d'engagement de service, pas de « peut-on prendre un Auftrag » (décisions de la propriétaire).

Ces parties restent possibles plus tard. La carte est leur socle.

## 7. Préalables et étapes
| Étape | Contenu | Temps (agents en parallèle) |
|---|---|---|
| 0 | Les 15 corrections, sinon la carte affiche des chiffres faux. Et la lenteur, car la carte lit les Abläufe. | 1 à 2 jours |
| 1 | Maquette HTML avec la propriétaire : la page entière, avec les vraies listes et des chiffres d'exemple. Elle valide aussi le rattachement Ablauf → maillon. | 1 jour |
| 2 | La page dans l'app, sous la clé : réutilisation, liens, filtre profil, bancs « 100 % » et AUS. | 2 à 3 jours |
| 3 | Comparaison (méthode ChatGPT ch. 17.3) : chaque chiffre de la carte = l'écran source. Captures en clair et en sombre, puis la clé est allumée. | ½ jour |

**Total : environ 4 à 6 jours** après les corrections, contre environ 3 semaines pour le Planspiel complet.

## 8. Risques et parades
- **Lisibilité** (53 Abläufe, 73 modules) : les colonnes sont repliées par défaut, avec seulement les compteurs. On déplie au clic ; le filtre profil réduit encore.
- **Lenteur** : la carte ne lance aucun calcul. Elle lit ce que les écrans ont déjà chargé, ou le même appel une seule fois.
- **Chiffres contradictoires entre écrans** (corrections 7 et 8) : la carte les rend visibles côte à côte. C'est utile, mais il faut que les corrections soient faites avant.
