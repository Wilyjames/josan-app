# planspiel:innen_quellen_1218

**Clé** : `read_from["planspiel:innen_quellen_1218"]` = "an". Livrée AUS.
**Profil** : jedes Büro-Profil mit Planspiel, das die Ansicht des geöffneten Inneren hat (Recht = eine der `ANSICHTEN` des Lesers, z. B. „fuel“ für Kraftstoff) — „Mein Zwilling“, Reiter „Planspiel“, Inneres eines Elements.
**Rückweg** : clé absente, illisible ou différente de "an" → `host/innenQuellenJe.js#innenQuellenJe` rend l'objet reçu tel quel (le même objet) et `innenStempel` le modèle tel quel : rien n'est lu, l'intérieur est celui d'avant, à l'octet (banc ①).

**Pourquoi** : relevé PLANSPIEL-3 (`docs/plan-1217/innen-abdeckung/ABDECKUNG.md`, « Sources jamais reçues ») — 36 sources que l'hôte ne passait pas aux lecteurs des intérieurs. Règle COORD 19.12 : pour chacune, soit l'hôte la passe (lecture déjà faite par l'app, avec son heure de lecture), soit l'intérieur dit « nicht gelesen » avec la source manquante — jamais 0, jamais inventé.

**Ce que fait la clé** : à l'ouverture d'un intérieur (`host/innen.js#innenLesen`, une ligne complétée), pour CE domaine seulement et seulement si le profil a l'une des vues du lecteur, l'hôte appelle la même lecture que l'écran de l'app et la passe sous le nom que le lecteur attend ; l'heure de lecture va dans `stand.gelesenAm` du modèle. Une lecture en échec n'est pas posée : le lecteur dit « <source>: nicht gelesen. ».

| domaine | source (nom du lecteur) | lecture de l'écran |
|---|---|---|
| kraftstoff | leitstand | `kraftstoffRepository.leitstand()` |
| kraftstoff | fahrzeuge | `kraftstoffRepository.fahrzeuge()` |
| fuhrpark | uebersicht | `fuhrparkRepository.uebersicht()` |
| material | uebersicht | `materialRepository.uebersicht()` |
| unterkunft | unterkuenfte | `unterkunftRepository.liste()` |
| fahrgemeinschaft | fahrgemeinschaften | `fahrgemeinschaftenRepository.liste()` |
| fahrgemeinschaft | vorschlaege | `fgVorschlagRepository.liste()` |
| fahrgemeinschaft | probleme | `fgProblemRepository.liste()` |
| projekte | projekte | `projekteRepository.liste()` |
| projekte | nachtraege | `projekteRepository.nachtraege()` |
| qm | nichtkonformitaeten | `nichtkonformitaetenRepository.liste()` |

Par domaine : `uebersicht` (Fuhrpark ≠ Material) et `fahrzeuge` (Kraftstoff ≠ Baustelle) ont des formes différentes selon le lecteur ; la source d'un domaine ne traverse jamais vers un autre.

**Restent « nicht gelesen »** (`NICHT_HIER` du module) :
- `antraege` : la lecture de l'écran (`sonstigeAntraegeRepository.uebersicht()`) fait d'abord un Schicht-Abgleich qui peut écrire.
- `verwaltung`, `schulungen` : `verwaltungRepository.uebersicht()` fusionne la Personalakte ; les lecteurs attendent la source sans elle.
- `signale`, `meldungen`, `nachrichten`, `faeden`, `fahrten`, `auditmappen`, `einweisungen`, `unfaelle`, `rechnreg`, `sperren`, `tbStand`, `live`, `schirme` : pas de lecture existante sous cette forme.
- Les sources des intérieurs Baustelle et Mitarbeiter (`material`, `lager`, `fahrzeuge`, `unterkunft`, `tagesberichte`, `ln`, `antraege`, `tankanfragen`, `fahrgemeinschaft`) : listes à plat dérivées, aucune lecture existante ne les rend.
- `dossiers`, `karte`, `schalter` : déjà passées par `innenQuellen` (absentes seulement dans la scène du banc du relevé).

**Ce que la clé ne fait PAS** : aucune écriture, aucune minuterie, aucune fonction serveur nouvelle, aucune lecture de paie (`src/modules/lohn**` jamais importé), aucune lecture pour un profil sans la vue du lecteur, aucun fichier épinglé touché (`PlanspielTor.jsx`, `App.jsx` inchangés ; `host/appDaten.jsx` inchangé).

**Bancs** : `src/modules/planspiel1215/host/__tests__/innen-quellen-je-1218.test.js` (① AUS = le même objet et l'intérieur d'avant, ② lecture passée + heure, ③ sans vue rien n'est lu, ④ échec → « nicht gelesen », ⑤ par domaine, ⑥ noms = QUELLEN des lecteurs, ⑦ ni paie ni écriture, ⑧ chaque lecture nommée existe).
