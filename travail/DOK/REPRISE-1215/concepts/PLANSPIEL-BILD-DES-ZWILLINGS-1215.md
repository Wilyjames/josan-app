# PLANSPIEL « Bild des Zwillings » — à la hauteur, tout le jumeau, rien de nouveau sous le capot

Concept DOK du 15.12.2026. La demande de la propriétaire, mot pour mot : « un Planspiel à la hauteur, mais dont la programmation ne serait que le graphisme ; le moteur et tout utilisera uniquement — et j'insiste là-dessus — tout le jumeau ; rien ne doit rester hors ; il doit être l'image de ce qui a été programmé dans tout le jumeau numérique ».
Il remplace, pour la réalisation, PLANSPIEL-KONZEPT-1215-MAQUETTE.md et GESAMTBILD-LEICHT-1215.md.
Inventaire fait sur le code de la prod `0e676f35de`.

## 0. Les trois règles d'or
1. **Le graphisme ne calcule rien.** Chaque chiffre, couleur, flèche, mouvement et réponse vient d'une fonction qui existe déjà dans le jumeau. La couche graphique met en forme, c'est tout.
2. **Rien ne reste hors.** Chaque moteur, chaque liste et chaque module du jumeau a sa place dans l'image. Un banc le prouve (§6) : il échoue si un seul élément manque.
3. **L'image dit vrai.** Ce que le jumeau ne mesure pas est montré « nicht gemessen ». Ce que le jumeau ne sait pas faire n'est pas dessiné comme s'il le savait.

## 1. La scène
Un seul grand schéma vivant, premium (crème et or, Inter, clair et sombre), avec la **Kette der Stunde D1 et ses flèches comme colonne vertébrale**. Il se lit sur trois plans, qu'on bascule ou superpose :
- **Die Stunde** : les heures coulent de Beauftragt à Bilanz. Le flux a l'épaisseur des heures. À chaque flèche, une fuite écrite (les heures perdues et leur cause), avec les 8 conditions en affluents (Person in Regel, Eingewiesen, Fahrzeug & Fahrer, Fahrt, Unterkunft, Material, Kraftstoff, System).
- **Die Organisation** : les 15 profils en couloirs, les titulaires et les Vertretungen ; les 53 Abläufe en rails d'une fonction à l'autre, chaque dossier en cours étant une perle sur son étape.
- **Die Dinge** : les chantiers, les véhicules, les lits, le matériel, les justificatifs.

**Cinq niveaux de zoom :** Unternehmen → Glied / Bedingung → Ablauf → Dossier ou objet → Person.
**Un axe du temps :** Jetzt, Vorwoche, les 4 dernières semaines.

## 2. Les six modes — chacun est un moteur qui existe déjà
| Mode (dans l'app) | Ce qu'on voit et fait | Moteurs existants utilisés, et rien d'autre |
|---|---|---|
| **Jetzt** | L'entreprise à cette minute : le flux, les fuites, les perles qui avancent, « Der Zwilling macht gerade », « Wartet auf dich » | `zwillingZustand` (un seul état, assistants, echtzeit, ausfall, planAenderung), `leitstand/laden`, `kette.js`, `stundenKette`, `stundenEinmal`, `ausnahmen`, `ziele`, `messung`, `ablaufNetz`, `netzLauf` et l'edge `netz-vorschlaege`, `signalRegister` (46 signaux), `traeger`, `autopilotPlanung`, `autopilotRessourcen`, l'autopilot Geld |
| **Und wenn …? (Spielen)** | On touche un élément (une Frist, une Vertretung, une absence, un changement de plan, une Neue Baustelle). Le schéma montre en surimpression « heute » et « simuliert » : qui est touché, ce qui passe au rouge ou au vert | `leitstand/simulator.js` (`simulieren` : frist, vertretung, gemeinsam, Q6, gemischt ; `vorschauZeilen`), `vorSpeichern/WirkungVorab`, `impaktMehr`, `machbarkeit.js` et `variante.js` (« Machbarkeit prüfen »), `q2` (Neue Baustelle), `q3/vorausO2`, `etape6/vorausblick`, `vertretungVorschlag`, `ketten` (Ersatz vorbereiten), `fristenWirken` |
| **Durchspielen** | Le curseur du temps rejoue les 4 dernières semaines avec le réglage actuel et le nouveau ; le flux se redessine semaine par semaine | `reglerSimulation` et `reglerSimulationSchnell` (RPC `netz_motor_verlauf`), `zwillingRechner` (rejeu global, dans un worker), `szeneF2b` |
| **Üben** | Le même schéma dans le monde d'exercice : on joue sans rien toucher (« annehmbar: false ») | `leitstand/uebungswelt.js` (le simulateur unique en mode training), `uebung/VorwocheUebung` |
| **Lernen** | Sur les flèches : « bisher hing zusammen mit … (n Wochen) » ; « Noch zu wenig Verlauf » quand l'historique manque | `leitstand/lernen.js` (querwirkung), `q6`, `verlaufEhrlich` |
| **Übernehmen** | Le bouton n'apparaît que si le moteur dit « annehmbar ». Il passe par le geste existant, avec les droits, le Verlauf et le niveau d'autonomie actuels | Les actions du `katalog` (1535 lignes), `anker` et `ankerEntscheid`, `ketten/steuerung`, les écritures des modules telles qu'elles existent |

**Vérité de l'image :** si une question n'a pas de moteur, le Planspiel ne l'invente pas. Exemples : le retard d'un Ablauf en heures sur toute la chaîne, ou les effets croisés au présent. La case est grise, « (noch) nicht programmiert », avec sa ligne du concept.

## 3. Tout ce qui est dessiné, et où
| Ce qui existe dans le jumeau | Sa forme dans l'image |
|---|---|
| 7 maillons et 8 conditions | La colonne vertébrale et ses affluents |
| 53 modèles d'Abläufe (`katalogModelle`) et leurs étapes, Fristen et actions | Rails entre les fonctions ; perles = dossiers |
| 46 signaux (`signalRegister`) | Petits signaux sur l'objet qu'ils concernent |
| 1535 actions du catalogue | Le menu d'actions de chaque objet, là où elles servent |
| 15 profils, titulaires, Vertretungen | Couloirs de Die Organisation, avec filtre « nur mein Teil » |
| 73 modules | Quartiers de Die Dinge et Die Organisation, avec leur lien |
| 10 chaînes de propagation (`ketten`) | L'onde qui parcourt le schéma quand l'événement arrive |
| Le Regler : Ziele, Glieder, Fristen, Szenarien, Vergleich, Selbstständigkeit, Übersicht, Dossier, Einstellen, Schwellen | Le schéma en mode Regler : chaque Stellschraube sur son maillon |
| Autonomie et autopilots (Planung, Ressourcen, Geld) | Une marque sur chaque geste : « macht selbst », « fragt dich », « nie automatisch » (Lexoffice) |
| 1017 Schalter (`messung/schalterManifest`) | Couche « Schalter » : ce qui est allumé, où |
| Points du concept (`register.js`, `fichenIndex`) | Couche « Konzept » : chaque point à sa place, codé ou non |
| Edge functions (`netz-vorschlaege`, `assistent-ki`, `ks-schaetz-waechter`, `lexoffice-tankbeleg`, `ln-mail`, `push-dispatch`…) | Les organes, reliés à ce qu'ils nourrissent |
| Josan-Assistent | Le geste « Frag Josan » sur chaque élément ; l'IA reformule, les règles calculent |
| `zwillingMa` (« Mein digitaler Zwilling ») | Le schéma vu par une personne |

## 4. Les deux scènes de référence, rejouées par les moteurs existants
- **Le lundi matin** (concept 1213, ch. 16) : 05:40 un Sipo malade → 05:52 retour au vert. On le joue dans Üben, puis on le montre dans Jetzt quand il arrive vraiment.
- **La crise de la V2** (ChatGPT, ch. 09) : nouveau chantier + 2 absences + une panne + un lit manquant. Seulement avec les moteurs qui existent ; le reste est gris.

## 5. Le graphisme (le seul code nouveau)
- Un moteur de dessin (SVG avec mise en page automatique), des transitions douces, le flux d'heures, l'onde de propagation, la surimpression « heute / simuliert », le curseur du temps.
- **Règles de la maison :** pas de `<select>`, pas de champ date ou heure, pas de px sauf 1px, pas de #000, Inter, clair et sombre, 390 et 1440. Au clavier, et lisible par un lecteur d'écran (chaque élément a son texte).
- **Sur téléphone (390) :** la Kette en frise verticale, les niveaux en cartes empilées, les mêmes modes.
- **Emplacement :** un onglet « Planspiel » dans Zwilling-Steuerung. App.jsx et AssistentFrage.jsx ne gagnent aucune ligne. Clé `concept:planspiel_bild_1215`, AUS = l'app d'aujourd'hui, à l'octet.

## 6. La preuve du « rien hors » et du « rien de nouveau »
1. **Un registre unique** (`planspiel/register.js`) relie chaque élément graphique à la fonction du jumeau qui le nourrit.
2. **Banc `planspiel-alles-1215`.** Il échoue si l'un de ces éléments n'a aucune place dans le registre :
   - un fichier de `src/lib/zwilling`, `src/modules/zwillingRegler/*`, `zwillingZustand`, `zwillingRechner`, `zwillingMa`, `ketten`, `autopilot*`, ou une fonction edge du jumeau ;
   - un élément des listes (53, 46, 1535, 15, 73, 10, 1017, les points du concept).
3. **Banc `planspiel-rechnet-nicht-1215`.**
   - Les fichiers du Planspiel n'importent que des fonctions du jumeau.
   - Aucune arithmétique sur un chiffre métier n'est faite dans la couche graphique ; elle ne fait que formater.
   - Chaque chiffre de l'image est égal à l'écran source.
4. **Phase de comparaison** (méthode ChatGPT, ch. 17.3) avant chaque clé allumée : le Planspiel à côté des écrans existants, sur la même période ; chaque divergence est expliquée ou corrigée.

## 7. Ce que la règle « rien hors » implique — à savoir avant de décider
- « Neue Baustelle » (`q2`) et « Machbarkeit prüfen » (`machbarkeit`, `variante`) **existent dans le jumeau**. Ils apparaissent donc dans le Planspiel, **tels qu'ils sont programmés, sans extension**.
- Ce n'est pas le « moteur de faisabilité » ni la simulation « peut-on prendre un Auftrag » que la propriétaire a refusés : rien de nouveau n'est construit.
- La paie : `monatsabschluss_lohn`, `urlaub_antrag` et `vorschuss` sont visibles, jamais simulés. Lexoffice reste « nie automatisch ».

## 8. Préalables
1. **Les 15 corrections** : l'image montre ce que les moteurs disent ; ils doivent dire juste.
2. **La lenteur** (① corrigé puis posé, ② fini) : le mode Jetzt lit les Abläufe et le moteur en continu.
3. **Vérifier en prod la clé `zwilling:ein_zustand_1213`** (un seul état) : le Planspiel s'appuie dessus. Si elle est AUS, la rendre sûre et l'allumer avant le palier 1.
4. **La validation, par la propriétaire, du rattachement Ablauf → maillon** (PLANSPIEL-KONZEPT §5).

## 9. Étapes et temps (agents en parallèle ; uniquement du graphisme)
| Étape | Contenu | Temps |
|---|---|---|
| A | Maquette premium HTML avec la propriétaire : les 3 plans, les 6 modes, les 2 scènes, avec les vraies listes et des chiffres d'exemple | 2 jours |
| B | Le socle graphique : scène, zoom, plans, registre, bancs « alles » et « rechnet nicht » | 3 à 4 jours |
| C1 | Jetzt | ~1 semaine (C1 à C4 en parallèle) |
| C2 | Und wenn et Übernehmen | |
| C3 | Durchspielen, Üben, Lernen | |
| C4 | Profils, Mein Zwilling, téléphone 390 | |
| D | Comparaison, captures en clair et en sombre, clé par mode | 3 à 4 jours |
| **Total** | Après les 15 corrections et la lenteur | **environ 3 semaines** |

Chaque mode a sa propre clé ; la propriétaire en valide un avant le suivant. Le premier visible (maquette) arrive dans 2 jours ; le premier mode dans l'app (Jetzt), environ une semaine après.
