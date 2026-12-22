# `fix:planspiel_innen_grund_1222` — Planspiel · im Inneren sagt jede fehlende Quelle, warum sie fehlt

**Clé** : `read_from["fix:planspiel_innen_grund_1222"] = "an"` — AUS par défaut (absente). Clé client seulement.
**Empfehlung: an** — ordre du Chef du 22.12.2026 : plus de manquement dans le Planspiel ; distinguer « kein Recht », « noch nichts erfasst » et « nicht gelesen ».

**Profil** : Alle Profile, die das Planspiel öffnen. Kein Recht wird erweitert, nichts wird geschrieben, keine neue Lesung.

**Relevé** : l'intérieur d'un lieu disait « Objekte: nicht gelesen. » pour tout : un droit absent, une panne, une source que l'app n'a pas.
Et une clé du magasin tombée rendait une liste vide : « Keine Einträge. » alors que rien n'avait été lu (un faux zéro).

**AN** (`src/modules/planspiel1215/host/plan1222/innen/grund.js`) :
- 12 s au plus par intérieur, un nouvel essai après un échec passager ;
- une source tombée garde la dernière valeur de ce compte, ce profil et ce jour, avec son heure : « Stand von 10:00 Uhr » ;
- rien n'est gardé sans compte connu, ni quand le serveur répond « rien » sans motif (le droit a pu être retiré) ;
- au milieu du dessin : « Noch nichts erfasst. », « Nicht alles gelesen. », « Kein Recht für dein Profil. », « Noch nicht in der App. » ou « Nicht gelesen. » ;
- le bâtiment du Zwilling dit son état live (28 jours, tout le réseau) avec ce que la ville a déjà lu, pour la Leitung seulement ;
- sous le dessin, « Hinweise zu den Daten » : une phrase par source, avec son motif ;
- un profil montre enfin ses écrans (l’hôte ne passait pas la règle du menu) ; un domaine dont la source n'est pas lue dit « nicht gelesen », plus jamais « 0 Einträge ».

**Pas affirmé** : quand le serveur refuse sans le dire (Unfälle, Tagesberichte), l'écran écrit « Keine Antwort, oder dein Profil darf diese Daten nicht lesen. »

**Standardwerte** : clé absente = AUS = les lectures et les textes d'hier, mêmes objets.

**À allumer avec** : `planspiel:innen_quellen_1218`, `planspiel:innen_ansicht_1218` (déjà AN en prod). Va avec `fix:planspiel_quellen_halten_1222`.

**Rückweg** : clé absente ou ≠ "an", puis rouvrir le lieu. Rien ne reste : les valeurs gardées sont seulement en mémoire de l'onglet.
