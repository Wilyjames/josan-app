# concept:v2_fristen_fragil_1219 — V2 · Fristen und Fragilität (concept 8.3, 8.4) + mêmes règles directes/inversées (8.1)

**Profil** : jedes Büro-Profil, das die Zwilling-Steuerung › Szenarien › Krise sieht (Recht = Ansicht „plan“ des Profils); bestimmt für Disposition und Geschäftsführung; kein eigenes Recht, kein Mitarbeiter-Profil.

**Livrée : AUS. Empfehlung: an** (après la pose, par la COORDINATION 1). Clé `read_from["concept:v2_fristen_fragil_1219"] = "an"`, client seulement.
Lue par `src/modules/v2/ansicht/fristen/fristenHost.jsx` (`fristenAn`). AUS, absente, illisible ou autre valeur : `fristenDazu(el)`
rend l'élément de l'hôte LUI-MÊME (même objet), l'écran n'est ni rendu ni chargé (import à la demande) → app identique à l'octet.

**Rückweg** : clé absente ou ≠ "an" → `fristenDazu(el)` rend l'élément de l'hôte lui-même : app identique à l'octet. Rien n'est écrit (aucune donnée, aucune migration dans ce lot).

## Ce que la clé couvre

- **Écran « Fristen und Fragilität »** (`src/modules/v2/ansicht/fristen/V2Fristen.jsx`, modèle pur `fristenBild.js`), sous
  l'écran Krise (`V2Krise.jsx`, ligne de déclaration complétée, aucune ligne ajoutée). Pour chaque décision ouverte du plan
  choisi (P0, P1, P2 — boutons `aria-pressed`, cibles ≥ 2.75rem) :
  - **Entscheidung bis** — letzter Moment zum Entscheiden (`resilienz/letzterMoment.js` `entscheidungBis`, Frist comprise) ;
  - **Losgehen** — wann die Leute wirklich aufbrechen (`spaetesterStart`), avec l'Abfahrt ;
  - **Restzeit** (8.3 « Marge de temps ») ; « nicht gemessen » sans heure courante.
  Les deux heures sont deux champs distincts, jamais fusionnés ; à la même minute, l'écran le dit en toutes lettres.
  Puis le **schwächster Punkt** du plan : `resilienz/fragilitaet.js` `einzelpunkte` (retrait successif de chaque ressource,
  repli indépendant cherché), et la liste des points uniques de rupture.
- **Mêmes règles dans les deux sens** (`src/modules/v2/ziel/hausregeln.js`) : `hausZustand` / `zielSucheHaus` donnent au
  jumeau inversé le repos de la maison (11 Std., `RUHE_STANDARD` de R-B) quand l'état n'en porte pas. Aucun fichier ne
  l'importe encore (clé AUS = rien). Appelants fictifs à rebrancher quand la clé est AN : `ansicht/choix/choixWelt.js`
  (`abwaegungsWelt`), `ziel/strategie.js` (via `ansicht/inverse/strategieWelt.js`), `versprechen/versprechen.js`. Le lecteur
  réel `ziel/lesen/realZustand.js` passe déjà la règle : rien à changer pour les données réelles.

## Valeurs par défaut posées (sources)

| Valeur | Défaut | Source |
|---|---|---|
| Vorbereitung | 30 Min. | concept 8.4 (exemple chiffré) |
| Fahrt | 75 Min. | concept 8.4 (exemple chiffré) |
| Ablauf eines Verstärkungs-Angebots | 18:00 am Einsatztag | concept 8.4 (« si le renfort expire à 18 h ») |
| Dienstbeginn | Mo 14.12., 22:00 ; Bett C : Nacht 15./16.12., 22:00 | état de référence fictif du ch. 09 (`kriseWelt.js`) |
| Heure courante de la copie | Mo 14.12., 16:00 | en-tête de l'écran Krise (même copie) |
| Ruhezeit des jumeau inversé | 660 Min. (11 Std.) si absente | `personal/motor.js` `RUHE_STANDARD` = ARBZG_MINUTEN.ruhe |
| Betten im Bruchpunkt | nicht gezählt | un lit manquant est « zu bestätigen » + recherche (CONTRAT §0 Logement), jamais un retrait |

Données réelles (`concept:v2_echte_daten_1217` AN) : non branchées → « nicht gelesen », jamais une fausse échéance.

**Signale** : aucun signal créé (calcul à la demande, aucun événement). Lien possible plus tard : type V2 « Frist läuft ab »
(voir PRÊT, BESOIN COMPTE 1).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Rien ici ne lit ni n'automatise la paie, les projets, Aufträge, Nachträge
ou Angebote. Aucun montant, aucun nom, aucun motif d'absence, aucune ville.

## Rückweg

Clé absente ou ≠ « an » → `fristenDazu` rend l'élément tel quel, rien n'est chargé ; `hausregeln.js` n'a aucun importeur.
Aucune donnée écrite, aucune migration, rien à défaire. Retrait complet : supprimer `src/modules/v2/ansicht/fristen/`,
`src/modules/v2/ziel/hausregeln.js` et les bancs, puis rendre à la ligne `export function V2Krise() {` de `V2Krise.jsx` sa
forme d'avant et retirer l'import ajouté en fin de la ligne 13.

## Preuves

- `src/modules/v2/ansicht/fristen/__tests__/fristen-8-3-8-4-1219.test.jsx` (concept 8.3, concept 8.4 ; clé AUS = hôte identique).
- `src/modules/v2/ziel/__tests__/kreuz-8-1-1219.test.js` (concept 8.1 ; banc croisé direct ↔ inversé, 400 mondes, deux sens).
