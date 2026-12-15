# Planspiel — le graphique vivant du Zwilling
## Le concept retenu (15.12.2026)

**En une phrase :** un seul graphique fait vivre tout le jumeau déjà programmé. On y voit tout bouger et interagir, et un clic sur un élément ouvre l'écran qui existe déjà.

**Ce qui n'est PAS sur la page :** aucune liste, aucun tableau. Il n'y a pas de section Abläufe, Module, Fähigkeiten ou « Und wenn » en tableau. Il n'y a que le graphique.

**Ce qui n'est PAS refait :** les écrans de simulation, de réglage et d'action existent déjà. Le graphique les ouvre, il ne les remplace pas.

---

## 1. Ce que montre le graphique

### Au centre : le jumeau
- **Sa tour.** C'est le cœur. Elle s'allume quand le moteur travaille.
- **L'anneau du Regelkreis** tourne autour de la tour : Soll → Σ → Regler → Stellglieder → Unternehmen → Ist. Les Störungen arrivent de l'extérieur, la Vorsteuerung et le Beobachter sont tracés en pointillé.
- **Les 7 organes**, posés sur l'anneau. Chacun s'allume quand sa brique réelle travaille.

| Organe | Ce qui l'allume (existant) | Le clic ouvre |
|---|---|---|
| Les sens | l'état du jumeau, les assistants qui publient | Lage |
| La prévision | Vorausblick, Abdeckung | Vorausblick / Abdeckung |
| Les propositions | le moteur Netz (netz-vorschlaege) | Leitstand |
| La simulation | le simulateur commun, Durchspielen | Szenarien / Vergleich |
| Les mains | les autopilots, les gestes du catalogue | Selbstständigkeit |
| La mémoire | le Verlauf | Verlauf / Dossier |
| La voix et le visage | Josan-Assistent, la Lage | Frag Josan |

### Autour : la Kette der Stunde, en ligne circulaire à 7 gares
- Les 7 gares sont Beauftragt, Geplant, Bestätigt, Durchgeführt, Nachgewiesen, Freigegeben et Bilanz.
- **Les heures circulent** d'une gare à l'autre.
- Chaque gare a la couleur de son état. **La perte est écrite sur chaque tronçon**, en heures, comme la Kette la calcule aujourd'hui.
- **Le goulot** est la gare qui pulse.
- **Clic sur une gare** → Zwilling-Steuerung, Glieder, sur ce maillon.

### Les Abteilungen, dans leurs bâtiments colorés, avec leurs lignes
- Chaque Abteilung est un bâtiment de sa couleur : Einsatzleitung, LN-Management, Lohnbuchhaltung, Verwaltung, QM, Fuhrpark, Fahrgemeinschaft, Unterkunft, Materialwirtschaft, Kraftstoff, Projektmanagement, Administration… Ce sont celles de l'app et leurs fonctions du Netz.
- Les **lignes** partent des bâtiments vers les gares et vers les autres bâtiments qu'elles servent. Ce sont les trajets des 53 Abläufe.
- **Clic sur un bâtiment** → l'écran de ce module.

### Les Abläufe, en trains
- **Chaque dossier en cours est un train**, posé sur la ligne de son Ablauf, à l'étape où il se trouve.
- Sa couleur : vert, il avance ; orange, il est en retard ; rouge, il est bloqué.
- Un train arrêté porte son motif : « wartet auf Person », « wartet auf Fakt », « kein Träger heute ».
- **Clic sur un train** → ce dossier, dans l'écran existant.

### Les signaux, en lumières qui remontent vers le jumeau
- **Chaque signal qui arrive est une lumière.** Elle part du bâtiment où il naît et remonte vers la tour. C'est l'un des 46 signaux du Netz : Krankmeldung, TÜV, LN zurück, etc.
- Quand la tour reçoit un signal, les lignes que sa chaîne de propagation touche s'allument (les 10 chaînes existantes).
- **Clic sur une lumière** → le signal, dans la Lage.

### En bas : la frise du temps, avec le lundi matin
- La frise montre **la journée** (maintenant, et les heures de la journée).
- **Le lundi matin**, en un bouton ▶ :

  | Heure | Ce qui se passe sur le graphique |
  |---|---|
  | 05:40 | Un Sipo est malade : une lumière part et remonte vers la tour. |
  | — | La Schicht, le LN, le trajet et le lit s'allument. |
  | 05:41 | Les remplaçants proposés par « Ersatz vorbereiten » apparaissent. |
  | 05:43 | Une carte arrive chez l'Einsatzleitung. |
  | 05:44 | Les lignes se mettent à jour. |
  | 05:52 | Tout repasse au vert. |

- Il est joué dans le **monde d'exercice qui existe** (Übungswelt) : rien n'est touché en vrai.
- Une étape que le jumeau ne fait pas encore est **dite**, jamais jouée en faisant semblant.

---

## 2. Les règles

1. **Tout vient de l'existant.** Chaque couleur, chiffre, train et lumière vient de ce que l'app calcule déjà. Le graphique ne calcule rien.
2. **Tout le jumeau est là.** Un test le vérifie : il échoue si l'un de ces éléments manque :
   - une gare ou un organe ;
   - une Abteilung ;
   - un des 53 Abläufe ;
   - un des 46 types de signal ;
   - un dossier en cours.
3. **Les chiffres sont justes.**
   - Au survol, chaque élément montre son chiffre, sa source et son heure.
   - Ce chiffre est le même que sur l'écran d'origine (vérifié par un test).
   - Ce qui n'est pas mesuré est gris, « nicht gemessen », jamais 0.
   - Les 15 corrections passent avant ; un chiffre encore en correction est marqué « wird korrigiert ».
4. **Un clic, un écran existant.** Rien ne s'exécute depuis le graphique : on agit dans l'écran qui s'ouvre, avec les droits habituels.
5. **Règles de la maison :**
   - allemand simple ;
   - crème et or, Inter, clair et sombre ;
   - pas de px sauf 1px, pas de #000 ;
   - le même graphique sur téléphone (390), qu'on agrandit du doigt ;
   - animation calme, et immobile si l'appareil demande moins de mouvement.
6. **Sans risque :**
   - un onglet « Planspiel » dans Zwilling-Steuerung, clé `concept:planspiel_1215` ; clé éteinte = l'app d'aujourd'hui, à l'identique ;
   - aucune migration, aucune fonction serveur nouvelle ;
   - la paie n'est pas touchée ;
   - App.jsx et AssistentFrage.jsx ne gagnent aucune ligne.

---

## 3. Le temps : environ 3 jours en tout (agents en parallèle)

| Jour | Ce qui est fait |
|---|---|
| **1** | La maquette du graphique, dessinée et animée, avec les vraies listes de l'app et des chiffres d'exemple. La propriétaire la voit et la corrige. |
| **2** | Le graphique dans l'app. Il est branché sur ce que l'app calcule déjà : la Kette, les dossiers (trains), les signaux (lumières), les organes, les Abteilungen. Chaque clic ouvre son écran. |
| **3** | Les tests (« tout est là », « chiffres égaux à leur écran ») et les captures en clair et en sombre. Puis staging, prod et clé, avec le contrôle de paie avant et après. |
