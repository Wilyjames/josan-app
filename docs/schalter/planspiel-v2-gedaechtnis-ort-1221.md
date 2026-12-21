# planspiel:v2_gedaechtnis_ort_1221 — Planspiel : le lieu « Gedächtnis » monte les écrans V2 (C3, 21.12.2026, ordre n°138, lot L6 P-V2-GEDAECHTNIS-ORT)

**Clé** : `read_from["planspiel:v2_gedaechtnis_ort_1221"] = "an"` — **livrée AUS** (absente). Lue par le client seulement : `src/modules/planspiel1215/host/gedaechtnisOrt1221.js` (`gedaechtnisOrtAn`, `gedaechtnisOrtWas`), appelée par `host/innenMotor.jsx` (le pont des intérieurs).
**Retour** : « aus » ou absente → `gedaechtnisOrtWas` rend null : le clic sur « Gedächtnis » ouvre l'intérieur d'hier (famille « Gedächtnis » du Zwilling), la vue `host/gedaechtnisOrtAnsicht1221.jsx` n'est jamais chargée. Ville à l'octet. Aucune donnée écrite.

**Pourquoi** : carte du concept V2 dans le Planspiel (docs/plan-1217/compte3/PLANSPIEL-CARTE-CONCEPT-1221.md) : §1.3, §15.1, §15.2 et §18.6 n'existaient que hors du Planspiel (Zwilling-Steuerung › Ergebnis, écran Pilot › Nutzen). Ordre du Chef : tout le concept faisable dans le Planspiel.

**Profil** : Geschäftsführung und Administrator (chefin, master — dieselben wie die Zwilling-Steuerung). Andere Profile: das Innere von gestern.

## Ce que fait la clé AN

- Clic sur le lieu « Gedächtnis » (org.gedaechtnis) → « Stadt › … › Gedächtnis » : en haut, le bloc « Was die V2 sich merkt » ; en dessous, l'intérieur d'hier (maisons, Abläufe, Signale), inchangé.
- ① « Ergebnis, Beweise, Lektion » : l'écran `V2Ergebniskontrolle` monté tel quel (`V2ErgebnisTor`), sous SA clé `concept:v2_ergebnis_1218`. Données réelles seulement avec `concept:v2_ergebnis_echt_1219` (et `concept:v2_echte_daten_1217`) ; sinon l'écran dit lui-même « nicht gemessen » / « nicht gelesen » (ou « Kopie » sur copie).
- ② « Nutzen für Josan » : le relais `nutzenDazu` de l'écran Pilot monté tel quel, sous SA clé `concept:v2_ecran_nutzen_1219`, Geschäftsführung / Administrator.
- Un écran dont la clé est aus : une ligne « Ausgeschaltet: der Schalter „…“ ist nicht an. » — rien d'autre, jamais inventé.

## Correctif K-PS-QUART2 (21.12.2026)

La vue n'importe plus rien de `src/modules/v2` (garde zeit V2_HOSTS, liste inchangée). ① et ② affichent « Hier nicht verfügbar. » (BLOQUÉ : aucun hôte inscrit n'expose la Zwilling-Steuerung ni `nutzenDazu`). La clé AN ouvre toujours le lieu et son bloc ; AUS inchangé (octet).

## Empfehlung

**Empfehlung: an** — avec `concept:v2_ergebnis_1218` (déjà AN) et, pour la partie Nutzen, `concept:v2_ecran_nutzen_1219`. Il faut `planspiel:innen_ansicht_1218` (le moteur des intérieurs).

## Rückweg

Clé à « aus » : effet immédiat. Retrait complet : supprimer `host/gedaechtnisOrt1221.js`, `host/gedaechtnisOrtAnsicht1221.jsx`, leurs lignes dans `host/innenMotor.jsx` (3) et `host/innenAnsichten.js` (1), la ligne de `src/modules/v2/pilot/plan.js`, cette fiche.

## Bancs

`src/modules/planspiel1215/host/__tests__/gedaechtnis-ort-1221.test.jsx` (AUS : was/lesen/ansicht identiques ; AN : le lieu ouvre le bloc, les deux écrans montés, clés des écrans aus → la ligne qui le dit ; Leitung seulement ; UTC et Europe/Berlin). Captures 390 : `docs/plan-1217/compte3/captures-planspiel-gedaechtnis-1221/`.

## Standardwerte

Aucune valeur propre.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.**
