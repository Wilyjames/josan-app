# planspiel:plan_konzept_1222 — Planspiel : la ville actuelle, lisible et avec ses vraies valeurs (22.12.2026)
# planspiel:plan_konzept_1222 — Planspiel : le concept dans la ville d'aujourd'hui, 22.12.2026

**Clé** : `read_from["planspiel:plan_konzept_1222"] = "an"` — **livrée AUS** (absente). Clé COMMUNE à toutes les fenêtres du plan
(docs/plan-1217/compte2/CONTRAT-PLAN-1222.md). Lue par le client seulement : `src/modules/planspiel1215/host/plan1222/tor.js`
(`planKonzeptAn`, `planAnlegen`), appelée par `host/spaet.js` (branchement unique).

**Retour / Rückweg** : « aus » ou absente → `planAnlegen` rend `app` tel quel, aucun module chargé, la ville dessinée comme hier
(dans `docs/planspiel-1215/plan/`, tout passe par `PL.planStadt()`, null sans la clé).
Retrait complet : supprimer `host/plan1222/` et rendre à `spaet.js` `datenLaden1(app, profil, …)` (commenté « PLAN 22.12 »).

**Pourquoi** : ordre du Chef (22.12) : « La ville doit rester telle qu'elle est, mais optimisée. » Rien n'est retiré ni remplacé : ni
bâtiment, ni gare, ni onglet, ni fiche. Référence : docs/planspiel-1215/konzept/1-KONZEPT.md §2, §4, §11.

## Ce que fait la clé AN

- **Étiquettes** : jamais l'une sur l'autre, jamais coupées, jamais sous un panneau ; texte plus grand et plus contrasté. Peu de place :
  l'étiquette se raccourcit (tout → l'essentiel → le nom ou la valeur → le signe) et revient entière quand on approche.
- **7 gares** : heures prouvées sur le Ziel, heures perdues, heures encore ouvertes ; la gare où ça coince est rouge. La voie est large
  comme les heures qui passent.
- **8 ponts (Bedingungen)** : heures bloquées, « frei » ou « nicht gelesen » ; barrière et couleur suivent.
- **Anneau du Regelkreis** : sens de la marche, Ziel et Abweichung (tours), Vorschläge, Maßnahmen (Hände), Ergebnis (Sinne).
- **Fiche** : Ziel avec son origine, Gemessen avec sa source et son heure, Abstand, pertes et raisons ; le reste de la fiche est gardé.
- **En-tête** : onglets, « Echt », Karte/Liste, semaine et journal ne se recouvrent plus, au téléphone non plus ; la légende des Flüsse
  est dans le tiroir « Zeichen ».
- **Morceaux du registre** (`plan1222/register.js`) : dans la fiche ou en bas de page ; une Schicht choisie allume ses gares, sa
  condition et ses profils.
Une lecture nouvelle change la ville sans recharger. Pas lu = « nicht gelesen », jamais 0. Rien n'est écrit.
**La ville reste** (règle du Chef, 22.12 09:02Z) : carte, bâtiments, onglets, fiches et intérieurs d'aujourd'hui sont gardés. `plan1222/stadt.js`
appelle chaque morceau inscrit, qui ajoute son contenu dans les panneaux existants. La scène de `bild/` n'est plus montée.
Chaque morceau s'inscrit par `plan1222/register.js`. Une lecture absente se dit « nicht gelesen », jamais 0. Rien n'est écrit.

## Morceaux
- `design/` (C2-PLAN-DESIGN) : jetons, composants communs, reprise de la feuille. FORME SEULEMENT : aucune donnée, aucune lecture,
  aucune écriture. AN : une feuille `<style id="ps1215-plan1222-design">` posée en dernier dans `<head>` ; AUS : elle n'existe pas.
- `ablaeufe/` (C2-PLAN-ABLAEUFE) : les 53 Abläufe comme trajets entre fonctions, chaque Vorgang en cours sur son étape (porteur du jour,
  Frist, motif de blocage nommé), son retard en heures à son Glied ou sa Bedingung, la comparaison au modèle, les 10 Ketten et les
  liens startet / meldet / ergänzt. Où : en tête de l'onglet « Läuft » (l'existant reste dessous), dans l'intérieur
  d'un Ablauf, et sur les pastilles de la ville (couleur et motif ; un clic ouvre le Vorgang). Deux lectures de plus, en lecture seule : `netz_messung` (Leitung) et `state:ketten`. Rien n'est écrit.
  Les 700 Abläufe d'aujourd'hui (705 avec `fix:planspiel_katalog_d1_1222` ; `lesen/ablaeufeKatalog1217.gen.json`) par Bereich, avec recherche ; les 53 restent comme Vorlagen.
  « Was daraus folgt » : un dossier par incident (`v2/propagation`, le calcul de l'app, rien de recalculé ici), les profils touchés, les
  heures de chaque Schicht une seule fois, et les traits sur la carte vers chaque bâtiment touché. `app.folgen` (réel ou simulé), s'il est posé, passe avant.

## Empfehlung

**Empfehlung: an**
# planspiel:plan_konzept_1222 — Planspiel : la ville d'aujourd'hui, optimisée d'après le concept (compte 2, 22.12.2026)

**Clé** : `read_from["planspiel:plan_konzept_1222"] = "an"` — **livrée AUS** (absente). Clé COMMUNE aux morceaux de
`src/modules/planspiel1215/host/plan1222/<morceau>/` (docs/plan-1217/compte2/CONTRAT-PLAN-1222.md).

**Règle du Chef (22.12)** : la ville reste telle quelle ; rien n'est retiré ni remplacé, chaque morceau s'ajoute aux lieux existants.

**Retour / Rückweg** : « aus » ou absente → aucun bloc ne se pose, rien n'est chargé, la ville d'avant.

**Empfehlung: an** — après la recette C2-PLAN-ABNAHME.

## Morceau `motor/` (C2-PLAN-MOTOR) — le moteur vivant, sous l'intérieur de chaque lieu

Branché par `host/pied1221/motorOrt.js` (registre `host/innenPied1221.js`, qui accepte désormais plusieurs pieds pour un lieu).
- « Regler » (la tour) : canal d'alarme (Arbeitsunfall, Sicherheitsrisiko ; Geschäftsführung seule), dernier et prochain passage, Einspruch,
  garde-fous, 7 organes, niveaux 1 à 5 avec 28 jours d'historique, 7 raccordements ; les neuf moteurs (nom simple, état lu, bouton vers leur
  lieu actuel) ; l'Autopilot : fait, pourquoi, résultat, semaine par semaine, ce qu'il pourrait faire de plus (proposition ; Geld et Lohn jamais).
- Sinne, Vorausschau, Vorschläge, Probe, Hände, Stimme, Gedächtnis : ce que l'organe fait maintenant, ses assistants, ses briques.
- « Störungen » : canal d'alarme, perturbations et anticipation sur les 7 gares et les 8 conditions. Chaque gare et condition : les siennes.
  « Ruhig » seulement si la file ET l'écran du lieu ont été lus en entier ; sinon ce qui manque est nommé.

L'alarme (Geschäftsführung) apparaît aussi au-dessus de la ville dès l'ouverture (`motor/kopf.js`, appelé par le pied, `stadtOffen`) ; sans alarme, rien.
Elle reste visible en Vollbild (elle entre dans la ville, qui lui laisse sa hauteur) et quand un intérieur est ouvert ; elle ne couvre rien.
Les neuf moteurs de la tour disent chacun un nombre ou la raison de son absence. « Vom Ziel her », « Geht das überhaupt? », « Der beste Plan » et
« Was hält die Woche aus? » sont calculés à l'ouverture de la tour (`motor/werte.js`), avec les modèles existants de la ville, sur une copie du
Wochenplan déjà chargé : aucune requête, aucune écriture, aucun nom, aucun montant ; clé du moteur éteinte = rien n'est calculé.
Les pièces du Zwilling : `motor/zimmer.js` (vrais objets ou raison exacte), lues par `zwillingZimmerLesen`.

Lectures existantes seulement (`netz_leitung_lesen`, `netz_zwilling_verlauf`, `zwilling_autonomie_lesen`, `zwilling_auftraege_lesen`,
`zwilling_fakten_lesen`, Verlauf) ; aucune écriture, aucune migration. Non lu = « nicht gelesen ». Le prochain passage est estimé (Takt 15 Min.).
# planspiel:plan_konzept_1222 — Planspiel : la scène du concept (Kette der Stunde, Bedingungen, Regelkreis), refonte du 22.12.2026

**Clé** : `read_from["planspiel:plan_konzept_1222"] = "an"` — **livrée AUS** (absente). Clé COMMUNE à toutes les fenêtres de la refonte
(docs/plan-1217/compte2/CONTRAT-PLAN-1222.md). Lue par le client seulement : `src/modules/planspiel1215/host/plan1222/tor.js`
(`planKonzeptAn`, `planAnlegen`), appelée par `host/spaet.js` (branchement unique).

**Retour / Rückweg** : « aus » ou absente → `planAnlegen` rend `app` tel quel, aucun module chargé, la ville d'hier à l'octet.
Retrait complet : supprimer `host/plan1222/` et rendre à `spaet.js` `datenLaden1(app, profil, …)` (commenté « PLAN 22.12 »).

**Pourquoi** : ordre du Chef (22.12) : « Le Planspiel doit être retravaillé en détail, adapté au concept. Tout le concept doit entrer
dedans. » Référence : docs/planspiel-1215/konzept/1-KONZEPT.md §2 (plan A), §4, §11.

## Ce que fait la clé AN

**Ordre du Chef (22.12, 09:02Z) : la ville reste.** La scène décrite plus bas n'est plus montée ; `tor.js` appelle `stadt(app)` de chaque
morceau du registre, qui s'ajoute aux fiches, aux questions et aux liens de la ville. Morceau `dinge/` :
- question « Baustellen » : la semaine des objets réels (projets, LV, Schichten, personnes, véhicules, logements, matériel, Nachweise, LN),
  le zoom projet et Schicht, « Was hängt woran? » (ce qui est demandé à deux endroits) ; la liste d'hier reste dessous ;
- fiche d'une Baustelle, d'une gare, d'une condition, d'un profil : les Schichten arrêtées à cet endroit ;
- toucher une Schicht ou une Baustelle allume ses gares, ses conditions, ses profils et ses conflits sur la carte. Rien n'est écrit.

### Avant cet ordre (scène, arrêtée)

La carte de la ville est remplacée par la scène du concept ; les fiches, les questions, la recherche et les intérieurs restent.
La ville reste telle qu'elle est (règle du Chef, 22.12) ; les morceaux s'ajoutent dans ses panneaux, fiches et pastilles (`plan1222/stadt.js`). Le plan du concept, réparti dans la ville :
- au centre la **Kette der Stunde** (7 Glieder) : la largeur suit les heures, les pertes et l'Engpass sont dessinés ;
- dessous les **8 Bedingungen** qui l'alimentent, au-dessus le **Regelkreis** (Soll, Σ, Regler, Stellglieder, Störungen, Vorausschau, Beobachter) ;
- en tête 4 tuiles ; bascule Netz / Abhängigkeiten ; zoom Unternehmen → Projekt → Profil → Schicht.
Chaque morceau s'inscrit par `plan1222/register.js`. Une lecture absente se dit « nicht gelesen », jamais 0. Rien n'est écrit.

## Morceaux
- `design/` (C2-PLAN-DESIGN) : jetons, composants communs, reprise de la feuille. FORME SEULEMENT : aucune donnée, aucune lecture,
  aucune écriture. AN : une feuille `<style id="ps1215-plan1222-design">` posée en dernier dans `<head>` ; AUS : elle n'existe pas.
- `ablaeufe/` (C2-PLAN-ABLAEUFE) : les 53 Abläufe comme trajets entre fonctions, chaque Vorgang en cours sur son étape (porteur du jour,
  Frist, motif de blocage nommé), son retard en heures à son Glied ou sa Bedingung, la comparaison au modèle, les 10 Ketten et les
  liens startet / meldet / ergänzt. Deux lectures de plus, en lecture seule : `netz_messung` (Leitung) et `state:ketten`. Rien n'est écrit.
- `profile/` (C2-PLAN-PROFILE) : DANS les panneaux de la ville d'aujourd'hui (« Mein Platz », fiches prof.*, fn.*, mod.*, kat.*), rien n'y est retiré :
  un Regelkreis dessiné pour chacun des 15 profils (Soll, Abweichung, Maßnahme, Ist, Störung ; ce qu'il attend des autres ; trois mesures au plus,
  « Übernehmen » par `hand/`), montré en court (Soll, Ist, ce qui bloque) sur l'étiquette du bâtiment de la personne : à l'arrivée la ville est entière, aucun panneau ouvert ;
  un profil n'est jamais « im Ziel » si un écran de son domaine montre un cas, ou n'a pas été lu (`schirme.js`, lectures déjà faites par la ville) ; la ville garde les mots Regelkreis, Soll et Engpass ; les 17 Funktionen du Netz, les 73 modules, les 1535 lignes
  du catalogue, la charge de chaque profil, les anciens chemins de distribution. Rien n'est écrit ici : seule `hand/` écrit, après un Ja ; une absence jouée reste une copie.
  En plus des lectures de la ville, à l'ouverture de l'onglet « Funktionen » et pour la Leitung seulement : `tagesbericht_vertretungsplan`,
  `tagesbericht_stamm_lesen`, `tagesbericht_konten_namen` (lectures existantes ; noms seulement avec le droit de la ville).
  « Im Planspiel zeigen » sous la bande Zwilling de chaque écran (`etape5/ZwillingModulBand.jsx`, `PlanspielTor.jsx`) ouvre le bâtiment de ce module ;
  une relecture ne referme plus la fiche ouverte (`neuMalen.js`). AUS : ni lien, ni changement.
- `simkern/` (C2-SIM-KERN) : le moteur unique de simulation, PUR, sans écran. Il calcule sur une copie de la semaine déjà chargée ; il ne lit
  rien de plus et n'écrit rien. L'appelle : « Wenn? » (`rechnen`), la Geschäftsführung (`kriseRechnen`), l'entreprise entière (`firmaRechnen`).
- `hand/` (C2-UEBERNEHMEN) : « Übernehmen », la seule main qui écrit. Elle appelle les gestes existants de l'app (droits, règles et
  Verlauf de la personne connectée), après une liste et un Ja. AUS : `handFensterMelden` ne garde rien, aucun module n'est chargé.


## Empfehlung

**Empfehlung: an** — quand les morceaux de la refonte sont fusionnés (recette C2-PLAN-ABNAHME).

## Morceaux
- `design/` (C2-PLAN-DESIGN) : jetons, composants communs, reprise de la feuille. FORME SEULEMENT : aucune donnée, aucune lecture,
  aucune écriture. AN : une feuille `<style id="ps1215-plan1222-design">` posée en dernier dans `<head>` ; AUS : elle n'existe pas.
- `profile/` (C2-PLAN-PROFILE) : DANS les panneaux de la ville d'aujourd'hui (« Mein Platz », fiches prof.*, fn.*, mod.*, kat.*), rien n'y est retiré :
  les 15 boucles de profil, « Mein Zwilling », les 17 Funktionen du Netz, les 73 modules, les 1535 lignes
  du catalogue, la charge de chaque profil, les anciens chemins de distribution. LECTURE SEULE : une absence jouée reste une copie.
  En plus des lectures de la ville, à l'ouverture de l'onglet « Funktionen » et pour la Leitung seulement : `tagesbericht_vertretungsplan`,
  `tagesbericht_stamm_lesen`, `tagesbericht_konten_namen` (lectures existantes ; noms seulement avec le droit de la ville).
## Design (c2/plan-design-1222)

**Clé** : `read_from["planspiel:plan_konzept_1222"] = "an"` — **livrée AUS** (absente). UNE clé pour tous les morceaux de
`src/modules/planspiel1215/host/plan1222/<morceau>/` (contrat : docs/plan-1217/compte2/CONTRAT-PLAN-1222.md, sur le bus).

**Retour / Rückweg** : « aus » ou absente → aucun morceau ne se pose, la ville d'avant à l'octet. Retrait complet : supprimer
`host/plan1222/` et le branchement de `host/spaet.js`.

**Empfehlung** : an, quand tous les morceaux du contrat sont posés et contrôlés.

## Morceaux
- `design/` (C2-PLAN-DESIGN) : jetons, composants communs, reprise de la feuille. FORME SEULEMENT : aucune donnée, aucune lecture,
  aucune écriture. AN : une feuille `<style id="ps1215-plan1222-design">` posée en dernier dans `<head>` ; AUS : elle n'existe pas.

## Einstellen (c2/plan-einstellen-1222)
AN : die Frage « Einstellen » zeigt zuerst « Was willst du verbessern? », « Wer vertritt wen », « Was der Zwilling darf », « Hat es gewirkt » ;
der Reiter « Einstellen » einer Fiche zeigt zuerst höchstens drei Regler dieses Ortes. Die bisherigen Einstellungen bleiben darunter, eingeklappt.
Werte, Rechte und Speichern kommen aus plan1222/regler (nur die vorhandenen Funktionen der App). Vier Lesungen mehr, erst wenn jemand Einstellen öffnet. Was noch nicht gerechnet wird, heißt « Wirkung nicht berechenbar ». AUS : nichts geladen, nichts gesetzt.
Code : `host/einstellen/einfach1222/`, Anschluss in `host/plan1222/tor.js`. Lohn ist nur sichtbar.

## « Wenn? » : Übernehmen und Regler (c2/planspiel-wenn-eins-p3-1222)
Wirkt nur, wenn auch `planspiel:wenn_eins_1222` AN ist (je Möglichkeit: dazu `planspiel:wenn_eins_optionen_1222`).
AN : unter jedem Ergebnis steht « Übernehmen ». Die Karte zeigt die Schritte, das Ja und Rückgängig (alles aus `hand/`). Direkt gehen : Ersatz bei eingetragener
Abwesenheit, Fahrzeug an eine Person mit gültigem Führerschein, freies Bett, Plan senden. Alles andere geht als Aufgabe an Einsatzleitung, Fuhrpark oder Unterkunft ;
Namen stehen nur in der Aufgabe der Einsatzleitung. Ohne eingetragene Abwesenheit geht es über `plan.besetzen` ; wer am selben Tag noch anderswo steht oder nur den Platz tauscht, wird eine Aufgabe.
Die Regler des betroffenen Ortes stehen einmal darunter (« Hier », einstellen/einfach1222). AUS : `WennEinsHand1222.jsx` wird nie geladen, « Wenn? » bleibt wie vorher.
Code : `host/wennEinsHand1222.js`, `host/WennEinsHand1222.jsx`, Anschluss in `host/wennSimulation1221.js`.
Dazu (Empfang R02, R45) : im neuen Auftrag Baustelle und mehrere Tage ; « Fehlt jemand im Team » : ganzes Team fällt aus oder die anderen arbeiten weiter.
Dazu (P6) : « 05:40 bis 05:52 » mit dem gelesenen Plan. Man wählt eine Schicht und eine Person ; SIM-KERN rechnet, gezeigt werden Schicht, Leistungsnachweis, Fahrt und Bett,
die Wege, der Plan danach. Gelesen werden zusätzlich nur `state:ln` (falls die Stadt es noch nicht hat) und die beiden Fahrgemeinschafts-Listen, erst beim Klick auf « Durchspielen ».
« Damit weiterrechnen » setzt den Ausfall dieses einen Tages als Ereignis ; Vergleich und Übernehmen laufen wie sonst. Alle Stunden in « Wenn? » zählen dann ohne Pause.
P8 : die um 05:43 vorgeschlagene Person ist dieselbe, die « Übernehmen » einplant (vorher zwei Rechnungen, zwei Namen) ; fehlt noch Fahrzeug, Bett oder Material, steht das schon um 05:52 da. Nach « Rückgängig » sagt die Karte, wenn der Plan schon gesendet war und noch einmal raus muss. In der App gespielt (erfundene Basis) : `scripts/planspiel-wenn-eins-1222/app-lauf.mjs`.
Code : `host/wennEinsHeute1222.js`, `host/WennEinsHeute1222.jsx`.
Dazu (P9, Audit AU-6.10, 6.11) : EINE Simulation. « Wenn? », « Störungen », « Der Zwilling », « Probe », « Und wenn? » und jede Schicht, Person, Fahrzeug, Unterkunft und
Baustelle der Woche öffnen dieselbe ; ein weiteres Ding kommt als Ereignis dazu. Oben stehen Stand (Tag, Uhrzeit), Rechnung Nr., Person, Unterschied zum echten Plan. Ab dem ersten Ereignis
bleibt der Stand gleich ; ändert sich der echte Plan, steht es da, gerechnet wird erst auf Wunsch. Beenden führt zurück an den Ort. Der Plan wird beim Öffnen und nach « Übernehmen » neu
gelesen (nur lesen, `v2/anschluss/wocheSelbst1221.js#wocheFrisch`). Krise, Ziel und R3 bleiben darunter. Code : `host/plan1222/wenn/`, `host/pied1221/wennSitzung.js`.
Dazu (P7, Empfang R36) : « Suche beenden » während Möglichkeiten gerechnet werden. Das bisher Gerechnete bleibt und wird so genannt ; « Weitersuchen » rechnet neu.
Dazu (P10, Audit AU-6.15, 8.0) : die Entscheidungskarte. Zuerst « Ohne Eingriff » (was wegfällt, bis wann entscheiden, jetzt gesichert : 0 Std.), dann bis zu vier verschiedene Wege
(Ersatz, Tausch, Verstärkung, Absagen) mit möglichem Gewinn, Bedingung, was fehlt, was dort aufgeht, Kosten (« noch nicht gerechnet », solange der Preis fehlt). « Warum nicht anders? » nennt den Grund
für jeden fehlenden Weg ; « Keine geprüfte Lösung » ist eine Antwort. Grenzen (niemand wechselt, niemand von außen, ohne diese Person, diese Person festhalten) rechnen sofort neu.
Bei gleich vielen Stunden wird Absagen nie empfohlen. Code : `host/wennEinsVarianten1222.js`, `host/WennEinsVarianten1222.jsx`.
Dazu (P11, Rezepte R07, R12, R13, R19, R60, Audit AU-6.7, § 8) : « Was kostet es? » unter den Wegen. Die Preise tippt die Person ein (Annahme, nichts wird gespeichert), die Mengen kommen aus der Rechnung
(Nächte ohne Bett, Stunden von außen). Ein leerer Preis zählt nie als 0. « Ein Preis hat sich geändert » vergleicht mit vorher, mit der Grenze und mit dem Ausstieg. Bleibt eine Schicht nach der Wahl
nicht möglich, wird der Plan dieser Woche nicht gesendet ; das Senden steht dann als Punkt in der Aufgabe. Um 05:52 steht auch bei Grün, was von Hand bleibt. Code : `host/wennEinsKosten1222.js`, `host/WennEinsKosten1222.jsx`.
