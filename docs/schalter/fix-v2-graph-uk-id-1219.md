# fix:v2_graph_uk_id_1219 — V2 · Digitaler Zwilling : une Unterkunft = son id dans le graphe de « Karte und Abhängigkeiten » (compte 2, I175, défaut D-2)

**Clé** : `read_from["fix:v2_graph_uk_id_1219"] = "an"` — AUS par défaut (absente), client seulement. Aucune migration.
Lue par `src/modules/v2/ansicht/zwilling/schalter.js` (`v2GraphUkIdAn`, lecture stricte `schalterAn(…) === true`), appelée par
`graph.js` `graphDaten` (option `ukNachId`, défaut = la clé). Effet seulement avec le graphe (`concept:v2_zwilling_graphe_1219`).

**Constat (RELECTURE-DELTA-N, D-2, majeur)** : `graph.js` identifiait un nœud Unterkunft par son NOM (`uk:<nom>`). Deux maisons de
même nom (deux « Monteurzimmer », ou toutes celles sans nom, que `reel.js` appelle « Unterkunft ») devenaient UN seul nœud, relié
aux deux Baustellen, avec la Fahrt de la première : le graphe montrait une fausse dépendance et une fausse distance.

**Clé AN** :
- `reel.js` donne à chaque Startpunkt l'`id` de sa maison (`startpunkte[].id`) ; ce champ ne s'affiche nulle part.
- un nom porté par UNE seule maison garde le nœud `uk:<nom>` d'hier (même sortie, même dessin) ;
- un nom porté par plusieurs maisons → un nœud par maison (`uk:<nom>#<id>`), chacun relié à SA Baustelle avec SA Fahrt ;
- sans id (entrée d'avant) : la maison de ce lieu, à sa place ; la même maison (même id) vue par deux lieux reste un nœud.

## Pose N — Empfehlung (compte 2, 19.12.2026)

**Profil** : jedes Büro-Profil, das den Digitalen Zwilling mit der Ansicht „Karte und Abhängigkeiten“ als Graph sieht (wie concept:v2_zwilling_graphe_1219); Unterkünfte nur mit dem Recht „unterkunft“. Ein Mitarbeiter-Konto sieht diese Ansicht nicht. Keine neuen Rechte.
**Empfehlung: an** — sans elle, deux Unterkünfte de même nom sont fusionnées et le graphe relie une Baustelle à la maison d'une autre.
**À allumer avec** : `concept:v2_zwilling_graphe_1219` (et donc `concept:v2_zwilling_reel_1219`) ; seule, la clé n'a aucun effet visible.
**Standardwerte** : aucune valeur à poser (Quelle : `src/modules/v2/ansicht/zwilling/graph.js`, `graphDaten` ; seule la clé compte).
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie, les projets, Aufträge ou Nachträge.

**Rückweg** : clé absente ou ≠ "an" → `graphDaten` rend exactement la sortie et le dessin de `graph.js` d'hier (f6a860c6f8), même
avec des homonymes : l'app est identique à l'octet (banc ci-dessous, référence figée `_graph-alt-2e03e0c140.js`). Le champ `id`
ajouté aux Startpunkte n'est rendu nulle part (la liste n'en fait qu'une clé React). Rien n'est écrit, aucune migration, rien ne reste en base.

**Paie** : rien. Aucune ville ni adresse de Mitarbeiter, aucun montant.

**Bancs** : `src/modules/v2/ansicht/zwilling/__tests__/relecture-delta-n-1219.test.jsx` (D-2 : homonymes, même sortie, AUS à l'octet,
lecteur strict) et `…/zwilling-reel-1219.test.jsx` (Startpunkt avec son `id`).
