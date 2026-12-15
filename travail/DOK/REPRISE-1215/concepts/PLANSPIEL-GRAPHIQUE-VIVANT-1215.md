# Planspiel — le graphique vivant du Zwilling (v2, avec toutes les interactions)

Concept DOK du 15.12.2026, relu ligne à ligne contre le concept du Zwilling du 13.12 (838 lignes, ch. 1 à 17).

**En une phrase :** un seul graphique fait vivre tout le jumeau. On y voit tout bouger et interagir, et un clic sur un élément ouvre l'écran qui existe déjà.

Sur la page, il n'y a **aucune liste et aucun tableau** : seulement le graphique.

**Ce que le graphique représente :** tout le concept du 13.12, chapitre par chapitre (§4).
- Ce qui est programmé **bouge** avec les vraies données de l'app.
- Ce qui n'est pas encore programmé est **dessiné en pointillé**, avec « noch nicht programmiert ». Rien n'est inventé, et rien n'est caché.

---

## 1. Les éléments du graphique

| Élément | Ce qu'il est dans le concept 1213 |
|---|---|
| **La tour au centre** | Le Zwilling, régulateur de l'entreprise (ch. 1-2) |
| **L'anneau autour de la tour** | Le Regelkreis : Soll → Σ → Regler → Stellglieder → Unternehmen → Ist, avec le retour par le Beobachter (ch. 2) |
| **7 pavillons sur l'anneau** | Les 7 organes : les sens, la prévision, les propositions, la simulation, les mains, la mémoire, la voix et le visage (ch. 7) |
| **La grande ligne circulaire à 7 gares** | La chaîne de l'heure : Beauftragt → Geplant → Bestätigt → Durchgeführt → Nachgewiesen → Freigegeben → Bilanz. Bilanz renvoie à Beauftragt, et la boucle se referme (ch. 3). |
| **Les heures** | De petites lumières qui circulent de gare en gare. Le flux est épais là où il y a beaucoup d'heures. |
| **8 signaux de voie, à l'entrée des gares** | Les 8 conditions : Person in Regel, Eingewiesen, Fahrzeug & Fahrer, Fahrt, Unterkunft, Material, Kraftstoff, System. « Une heure n'avance que si toutes ses conditions sont au vert. » (ch. 3) |
| **Les bâtiments colorés** | Les 15 profils, plus l'employé et le Sakra sur place. Chacun a sa couleur et son quai (ch. 10-11). |
| **Les lignes entre les bâtiments** | Les trajets des 53 Abläufe, d'étape en étape, de fonction en fonction |
| **Les trains** | Les dossiers en cours, un train par Ablauf réel (ch. 6) |
| **Les lumières qui montent** | Les signaux (46) et les perturbations, qui remontent vers la tour (ch. 2, 13) |
| **Les quartiers autour** | Les 73 modules, rangés par domaine : Planung, Terrain, Abläufe, LN & Projekte, Geld, Ressourcen, Verwaltung, Kommunikation, Zentrale (ch. 6, 9) |
| **La frise du temps, en bas** | Jetzt, la journée, la semaine passée, le lundi matin (ch. 12, 16) |

---

## 2. Les interactions

### 2.1 Quand un Ablauf est chez un profil
- Le train **s'arrête au quai du bâtiment** de la fonction qui tient l'étape. Le quai montre combien de trains attendent ici.
- **Une horloge entoure le train.** Elle se remplit jusqu'à la Frist de l'étape (ch. 4 : « Ersatz bestätigen : 2 heures »).
  - Vert : dans le délai.
  - Orange : la Frist approche.
  - Rouge : la Frist est dépassée. Le train s'arrête et affiche son motif : « wartet auf Person », « wartet auf Fakt », « kein Träger heute ».
- **Qui tient l'étape :**
  - la fenêtre du bâtiment est allumée si le titulaire est là ;
  - s'il est absent, un arc en pointillé envoie le train au bâtiment de sa Vertretung, puis le train revient (ch. 10, règle 11) ;
  - un titulaire absent sans Vertretung : le quai clignote (ch. 6, « titulaire absent sans Vertretung »).
- **L'étape est faite** quand le fait qui la ferme arrive. Le train part alors vers le bâtiment de l'étape suivante, sur sa ligne.
- **La fin d'un Ablauf** émet une lumière (*meldet*). Cette lumière peut faire partir un autre train (*startet*), sur une autre ligne (liens du Netz).
- **Clic sur le train** → le dossier, dans l'écran Abläufe existant. **Clic sur le quai** → ce que le profil a à faire (Mein Zwilling).

### 2.2 Quand il y a un problème
Le graphique montre la boucle de régulation du ch. 2, en mouvement :
1. **La perturbation arrive** : un éclair bleu en pointillé, venu de l'extérieur de l'anneau (Krankmeldung, panne, Nachweis qui expire…).
2. **Le fait remonte** : une lumière part de l'objet touché (chantier, personne, véhicule) et monte vers la tour, par l'organe des sens.
3. **La chaîne de l'heure réagit** :
   - les heures de la Schicht touchée **s'arrêtent** devant le signal de voie de la condition rouge ;
   - le tronçon devient rouge, avec les heures bloquées ou perdues écrites dessus ;
   - si c'est la gare la plus faible, **elle pulse** : c'est le goulot, qui commande la priorité de tous (ch. 2-3).
4. **Σ s'allume sur l'anneau** : l'écart entre Soll et Ist, en vert, orange ou rouge.
5. **Le régulateur répond** :
   - le pavillon des propositions s'allume ;
   - une carte part de la tour vers le bâtiment du profil compétent, selon les règles de distribution du ch. 10 ;
   - sur ce bâtiment apparaît **« Wartet auf dich »**.
6. **L'autonomie décide de la suite** (ch. 14) :
   - niveaux 1 et 2 : la carte attend au bâtiment ;
   - niveau 3 : la carte attend un « Ja » ;
   - niveau 4 : le pavillon des mains s'allume, et l'action part toute seule, marquée « Zwilling hat … ».
7. **La propagation** : au même instant, les lignes vers tous les bâtiments touchés s'allument (ch. 13). Pour une Krankmeldung, ce sont l'Einsatzleitung, la Lohnbuchhaltung, la Fahrgemeinschaft, l'Unterkunft et le LN-Management.
8. **Le retour au vert** : le fait qui règle le problème remonte, les heures repartent, le rouge s'éteint. L'événement entre dans le pavillon de la mémoire.
9. **« Warum? »** : un clic sur un point rouge rallume **à rebours** le chemin des causes, jusqu'au premier événement (ch. 5). Exemple : LN en retard ← signature manquante ← Sakra changé ← Krankmeldung de vendredi. Ce chemin est montré là où l'app connaît la cause ; sinon, il est en pointillé.

**Le canal d'alarme direct** (ch. 12) : un Arbeitsunfall est un trait rouge qui va droit du chantier au bâtiment de la Geschäftsführung, sans passer par l'anneau.

### 2.3 Les autres mouvements
- **Le Soll descend et l'écart remonte** (ch. 3). Au survol de la tour, des fils fins descendent vers chaque gare et chaque bâtiment (leur part du Soll). Les écarts remontent par les mêmes fils.
- **Le Beobachter** (ch. 2, 4) : une heure seulement estimée est dessinée en transparence, « geschätzt ». Elle devient pleine quand la mesure arrive.
- **L'anticipation** (ch. 2) : dès la perturbation, le train « Ersatz » part avant que la Schicht soit à découvert.
- **Un objet relie tout** (ch. 8, Celonis). Un clic sur une Schicht allume en même temps :
  - sa personne ;
  - son chantier et sa position LV ;
  - son véhicule et son logement ;
  - son LN ;
  - ses gares et ses signaux de voie.
- **Les quatre vitesses** (ch. 12) : quatre niveaux de zoom.
  - Unternehmen : tout le graphique.
  - Projekt : la ligne d'un chantier.
  - Profil : un bâtiment, et c'est Mein Zwilling.
  - Schicht : un convoi d'heures.
- **Le Regler** (ch. 4, 15) : un clic sur une gare, un signal de voie ou un quai montre au survol son Soll, son origine et sa Frist. Le clic ouvre le Regler existant sur cet élément.
- **La simulation** (ch. 5, 13) : le pavillon de la simulation ouvre les écrans existants (Szenarien, Vergleich, Durchspielen, Übungswelt).
- **Au survol de n'importe quel élément** : son chiffre, sa source et son heure. Ce qui n'est pas mesuré est gris, « nicht gemessen ».

### 2.4 Le lundi matin, sur la frise du temps (ch. 16)
Un bouton ▶ sur la frise joue le cas, dans le monde d'exercice qui existe (l'Übungswelt) :

| Heure | Ce qu'on voit sur le graphique |
|---|---|
| 05:40 | Une lumière part du chantier Ledermuseum : un Sipo se déclare malade dans son app. Elle monte vers la tour. |
| 05:40 | L'impact s'allume : le convoi de la Schicht devient rouge devant la gare Bestätigt, le wagon LN devient orange à Nachgewiesen, la ligne Fahrgemeinschaft clignote, un lit se libère dans le bâtiment Unterkunft. |
| 05:41 | Trois trains fantômes apparaissent au quai de l'Einsatzleitung : les trois remplacements. Les Schichten déjà confirmées restent fixes. |
| 05:43 | Une seule carte arrive à l'Einsatzleitung : l'impact, les options et un bouton. L'option A est choisie. |
| 05:44 | Toutes les lignes touchées bougent ensemble : le plan, la notification du remplaçant, la Fahrgemeinschaft, l'Unterkunft, le LN, la Lohnbuchhaltung. |
| 05:52 | La confirmation du remplaçant remonte. Bestätigt redevient verte, et l'événement entre dans la mémoire. |

Chaque étape que l'app fait vraiment est jouée. Une étape qu'elle ne fait pas encore est dite, jamais simulée en faisant semblant.

---

## 3. Les règles
1. **Tout vient de l'existant.** Le graphique ne calcule rien ; il dessine ce que l'app calcule déjà.
2. **Tout le concept est représenté.** Ce qui est programmé bouge, le reste est en pointillé. Un test vérifie que rien ne manque :
   - les 7 gares, les 8 conditions, les 7 organes ;
   - les 17 bâtiments ;
   - les 53 Abläufe, les 46 signaux, les 10 chaînes, les 73 modules ;
   - chaque dossier en cours.
3. **Les chiffres sont justes.** Chaque chiffre est le même que sur son écran d'origine (vérifié par un test). Les 15 corrections passent avant ; un chiffre encore en correction est marqué « wird korrigiert ».
4. **Un clic, un écran existant.** Rien ne s'exécute dans le graphique.
5. **La paie est visible, jamais simulée.** Lexoffice n'est jamais automatique.
6. **Règles de la maison :**
   - crème et or, Inter, clair et sombre ;
   - pas de px sauf 1px, pas de #000 ;
   - sur téléphone, le même graphique, qu'on agrandit du doigt ;
   - immobile si l'appareil demande moins de mouvement.
7. **Sans risque :**
   - onglet « Planspiel » dans Zwilling-Steuerung, clé `concept:planspiel_1215` ; clé éteinte = l'app d'aujourd'hui ;
   - aucune migration ;
   - App.jsx et AssistentFrage.jsx ne gagnent aucune ligne.

---

## 4. Tout le concept du 13.12, dans le graphique

| Chapitre du concept | Où il est dans le graphique |
|---|---|
| 1. L'idée | La tour et toute la scène |
| 2. Le Regelkreis, les 4 règles | L'anneau, Σ, les perturbations, l'anticipation, le Beobachter, le goulot qui pulse |
| 3. La boucle générale, la chaîne, les conditions | La ligne circulaire à 7 gares, les heures, les 8 signaux de voie, le Soll qui descend, l'écart qui remonte |
| 4. Soll, Ist, Fristen | Le survol (origine du Soll, fraîcheur de l'Ist), les horloges des trains |
| 5. 12 capacités, 6 gestes | Les organes, « Warum? », le survol, les clics |
| 6. Le Zwilling dans chaque module | Les quartiers des 73 modules |
| 7. Les organes, les raccordements | Les 7 pavillons ; les raccordements en plein ou en pointillé |
| 8. Les grands groupes | Le clic qui relie tous les objets |
| 9. 1535 lignes, 73 modules | Les actions derrière chaque clic, les quartiers |
| 10. Qui reçoit quoi | Les cartes qui volent vers les bâtiments, la Vertretung en arc |
| 11. Les 15 boucles | Les bâtiments, leurs quais, « Wartet auf dich » |
| 12. Les 4 vitesses, l'alarme | Les 4 zooms, le trait rouge direct |
| 13. La propagation | Les lignes qui s'allument ensemble |
| 14. L'autonomie | La carte qui attend, ou les mains qui agissent |
| 15. Leitstand, Mein Zwilling, Regler | Le zoom Unternehmen, le zoom Profil, les clics vers le Regler |
| 16. Le lundi matin | La frise ▶ |
| 17. Garde-fous, limites | Les règles du §3 ; le pointillé là où c'est « à construire » |

---

## 5. Le temps (agents en parallèle)

| Étape | Ce qui est fait | Temps |
|---|---|---|
| Maquette | Le graphique animé avec toutes les interactions du §2 et le lundi matin. Elle utilise les vraies listes de l'app et des chiffres d'exemple. La propriétaire la voit et la corrige. | **2 jours** |
| Dans l'app | Branché sur ce que l'app calcule déjà : la Kette, les dossiers (trains), les signaux (lumières), les profils et Vertretungen (bâtiments), les organes, l'autonomie. Chaque clic ouvre son écran. | 2 à 3 jours |
| Vérification et prod | Les tests « tout est là » et « chiffres égaux à leur écran », les captures en clair et en sombre, puis staging, prod et clé, avec le contrôle de paie. | 1 jour |
| **Total** | | **environ une semaine** |

Le total est plus long que les 3 jours annoncés avant : le graphique montre maintenant **toutes les interactions** du concept, pas seulement les éléments.
