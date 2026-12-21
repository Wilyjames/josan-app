# planspiel:konzept_engagement_1221

**Clé** : `read_from["planspiel:konzept_engagement_1221"]` = "an". AUS par défaut, côté client seulement (aucune fonction serveur neuve, aucune migration, aucune lecture neuve).
Retour : clé absente ou différente de "an" → l'hôte ne pose pas `PL_APP.engagement`, la ville ne pose ni bloc ni style : l'onglet Planspiel d'hier, à l'octet (rendu).
N'agit que là où `concept:planspiel_1215` est « an » (onglet « Planspiel » de « Mein Zwilling », profils du bureau).

**Profil** : alle Büro-Profile mit Planspiel — nur lesend. Keine Personennamen, keine Beträge, keine Abwesenheitsgründe.

**Pourquoi** : ordre du Chef (21.12.2026) — « le Planspiel est LA fenêtre où se trouve TOUT le concept ». Concept V2 (`docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md`) ch. 1.1, 5 et 6.

**Ce que fait la clé** :
- **Einsatzzusage (engagement de service, ch. 1.1, 5.1)** : par Baustelle × Tag × Block du Wochenplan de la semaine de la Kette : Uhrzeit, Funktionen, besetzt / bestätigt. Es zählt das ganze Team : « 3 von 4 Funktionen besetzt: das Team kann den Dienst so nicht leisten » — jamais « 75 % ». États : Team bereit · wackelt · verhindert.
- **« Warum? » (ch. 5.2)** : sous chaque Einsatzzusage, l'arbre des conditions (Funktionen, Bestätigungen, Fahrer und Fahrzeug, Material, Unterkunft, Durchführung, Nachweis) : geprüft · offen · unbekannt, avec la fonction zuständig.
- **Drei Arbeitsstände (ch. 5.5)** : Real · Probe auf Kopie · Entscheidung zum Umsetzen ; chaque bloc dit le sien (ici : Real).
- **Die 7 Bahnhöfe gemessen (ch. 6.1, 6.2, 6.4, 6.5)** : chaque gare a une valeur dès qu'une donnée existe (Leitstand, sinon les Schichten de la semaine comptées), Zähler ÷ Nenner (le maillon d'avant), la nature (gemessen · aus den Schichten gezählt · noch nicht fällig · unbekannt · ohne Gegenstand), l'échéance (« fällig ab TT.MM.JJJJ », « überfällig ») et la couleur qui en dépend. « unbekannt » seulement si la source n'est pas lue, avec zuständig. Bahnhof 6 : les heures freigegeben (statut seul, jamais la paie).
- **Heures distinctes (ch. 6.7)** : par Einsatzzusage, les heures bedroht comptées une fois par poste, les causes gardées à part, « 0 Std. zurück, wenn nur eine gelöst wird » quand l'équipe est indivisible.
- **Überblick** : les Einsatzzusagen de la semaine, les 7 Bahnhöfe, la part du plan déjà mesurable (6.6).

**Fichiers** : `src/modules/planspiel1215/lesen/engagement1221.js` (pur), `src/modules/planspiel1215/host/engagement1221.js` (hôte, accesseur non énumérable), `src/modules/planspiel1215/host/spaet.js`, `docs/planspiel-1215/plan/p9-engagement.js` (→ `host/planspiel.gen.js` par `node scripts/planspiel-1215/app-bauen.mjs`).

**Ce que la clé ne fait PAS** : aucune écriture, aucun geste neuf (la décision et l'exécution passent par les gestes existants : paquets suivants), aucun nom de personne.

**Bancs** : `src/modules/planspiel1215/lesen/__tests__/engagement1221.test.js`, `src/modules/planspiel1215/host/__tests__/engagement1221-host.test.js`, en `TZ=UTC` et `TZ=Europe/Berlin`.

Empfehlung: an

**Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
**Rückweg** : `update public.app_config set value = value - 'planspiel:konzept_engagement_1221' where key = 'read_from';`
