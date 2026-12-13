# zwilling:raccord_36_1213

**Clé** : `read_from["zwilling:raccord_36_1213"] = "an"` (AUS par défaut). Z1, concept ch. 7, raccordements 3 et 6.
Lue par `schalterAn` (`src/modules/zwillingRegler/r36/schalter.js`). Aucune migration.

**Pourquoi** (concept ch. 7, « Les sept raccordements » et « Chaque assistant, avant et après ») :
- raccordement 3, un seul classement : le Planungsassistent classe aussi par effet sur le logement, le trajet, le
  matériel et l'enveloppe LV ; ses postes non pourvus deviennent des écarts chiffrés en heures ;
- raccordement 6, une seule mémoire : les leçons d'Erfahrung lues par la Machbarkeit et les Ketten ; le Radar dans la
  Lage ; la Bilanz compte les heures sauvées.

## AN

**Raccordement 3** (`r36/klassement.js`, pur ; réutilise `nachWirkung` et `stundenSumme` de `etape5/impakt.js`)
- Planungs-Assistent du Kasten (`AssistentPanel.jsx`) : 4ᵉ onglet « Wirkung ». Les candidats du Planungsassistent,
  rangés par effet, chacun avec ses axes et sa raison en allemand ; « Einplanen » passe par la même porte que l'onglet
  « Kandidaten » (bouton refusé : `title` avec le motif de la porte).
- Planungsassistent de la semaine (`PlanungsPanel.jsx`, onglet « Vorschlag ») : carte « Lücke in Stunden » (postes que
  le brouillon laisse vides, en heures du plan, pause non déduite) ; propositions rangées par effet, chacune avec son
  rang, sa raison et ses axes ; les postes vides ferment la liste avec leurs heures.
- Axes : **Weg** (distance de la porte, sinon code postal : nah / mittel / fern) — **Unterkunft** (un long trajet demande
  un lit ; lit manquant déjà signalé au lieu = contre ; capacité libre non lue = « nicht gemessen ») — **Material** (au
  lieu) — **LV-Rahmen** (Los en alarme dont le nom contient la Baustelle). Seuls trajet et lit départagent ; le lieu vaut
  pour tous et la raison le dit. Un trajet inconnu passe après un trajet connu sans effet contraire, avant un effet
  contraire mesuré. À effet égal, le rang du Planungsassistent tient.
- Sources : ce que l'écran a déjà lu. Le contexte du Planungsassistent (Stammdaten, matrice des distances) et le monde
  mesuré déposé par la bande Zwilling (`zwillingStand`, clé `zwilling:modul_band_1213`) : `unterkunftFehlt`,
  `fahrtNachPlanaenderung`, `nichtErhaltenGemeldet`/`materialNichtBereit`, `lvAlarm`. Source absente, compte nu, Los
  non rattachable : « nicht gemessen », jamais zéro. Aucun montant, aucun taux : le LV se dit « fast ausgeschöpft » ou
  « kein Alarm », sans chiffre.

**Raccordement 6** (`r36/gedaechtnis.js`, pur)
- « Aus der Erfahrung » (`r36/LehrenNebenan.jsx`) dans la simulation « Machbarkeit prüfen » (`MachbarkeitPanel.jsx`) et
  dans chaque Kette (`ErsatzKetteHost.jsx` : Ersatz, Baustellenende, Neuer Auftrag, Audit-Probe). Leçons lues par la même
  requête que la Lage (`lehrenRepository.liste`, même clé de cache), jugées par `lehrenFuer` contre le client du chantier
  (lu dans le plan si l'hôte ne le donne pas) et la fonction de la Schicht. Au plus trois leçons, le reste compté.
  Chaîne sans chantier ni fonction (Aufnahme) : aucune carte.
- Q3 (13.12) : la même carte dans le Planungs-Assistent du Kasten (`AssistentPanel.jsx`, onglet « Wirkung », sous le rang)
  — chantier et client du Kasten, fonction filtrée. Le Planungsassistent lit donc lui aussi les leçons (raccordement 6).
  Banc : `raccord-36-1213.test.jsx` ⑦ ; captures `docs/z1-rapports/captures-q3-1213/assistent-*`.
- Lage (`Lage.jsx`) : la carte « Compliance-Radar » devient une carte courte (`r36/RadarKurzKarte.jsx`) : score, lacunes,
  chantier le plus faible. Mêmes données (`useRadarLage`), même droit `sonder.smart_radar` : sans le droit, rien ; sans
  réponse du serveur (dont `smart.radar_lage` éteinte côté serveur), « nicht gemessen ».
- Bilanz (`BilanzWoche.jsx`) : carte « Gerettete Stunden » (`r36/BilanzStunden.jsx`). Heures des faits « angenommen und
  erledigt » SI la photo les portait ; aujourd'hui la photo ne garde pas d'heures : la carte le dit et donne le nombre
  de cas.

## AUS

Aucun nœud, aucune lecture, aucun hook neuf : l'onglet « Wirkung » n'existe pas, `LehrenNebenan` et `BilanzStunden`
rendent `null` avant tout hook, la Lage rend sa carte Radar d'hier. Écrans d'hier au caractère près.

## Bancs

- `src/modules/zwillingRegler/__tests__/raccord-36-1213.test.jsx` (AUS, axes, rang, heures, leçons, Bilanz, Radar, hôtes
  AN, rendu).
- `src/modules/gemeinsam/__tests__/entete-alle-1058-c.test.jsx` : paires exactes de Lage.jsx retirées (md5 de base).
- Scène : `src/modules/zwillingRegler/__tests__/browser/raccord36.html` (`?dark=1`, `?an=0`).

## Garde-fous

App.jsx, `AssistentFrage.jsx`, la paie, `AbwesenheitenView.jsx`, styles.js, roles.js : non touchés. Aucune donnée de
santé. Destinataires : aucun (lecture seule, rien n'est envoyé). Aucune ligne `eig = true` du catalogue touchée.

**Retour** : `read_from` sans la clé (ou ≠ "an").
