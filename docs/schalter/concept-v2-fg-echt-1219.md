# concept:v2_fg_echt_1219 — V2 · Fahrgemeinschaft-Vorschläge aus den echten Daten (R58, concept §18.4 ; compte 2, I167c)

**Clé** : `read_from["concept:v2_fg_echt_1219"] = "an"` — livrée **AUS**. Agit seulement avec `concept:v2_echte_daten_1217` AN.
Lue par le client seulement (`src/modules/v2/ansicht/fahrgemeinschaft/fgEcht.js`, `fgEchtAn` ; écran `FgEcht.jsx`) ; avec le patch
`docs/plan-1217/compte2/besoins/I167c/r58-fg/` (compte 1, zone anschluss) aussi par `anschluss/zusatz.js` (une lecture de plus, seulement AN).

**Profil** : nur Fuhrpark, Fahrgemeinschaft, Einsatzleiter und Chefin (`DETAIL.fahrzeug`) — Mitarbeiter, Teamleiter und alle anderen
Profile sehen nichts, es wird nichts gelesen. Angezeigt werden Tag, Baustelle, Zeitpunkt der letzten Analyse und der Stand — nie ein Name,
nie Mitfahrer, nie eine Kilometer-Ersparnis.

**Empfehlung: an** — en même temps que `concept:v2_echte_daten_1217` et le patch anschluss : sans elle, R58 (« covoiturage du lendemain,
conducteur changé ») n'a que la copie ; avec elle, `wirkung.js fgStand` tourne sur les vraies propositions.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Lecture seule : aucune proposition calculée, confirmée ni retirée ; la paie n'est ni
lue ni importée (`fahrgemeinschaft/repository.js`, dont le graphe tire la clôture mensuelle, est cité, jamais importé).

## Ce qui est lu

Rien en base par `fgEcht.js`. Ce que l'app a DÉJÀ déposé dans appStand :

| Source | Champ | Sert à |
|---|---|---|
| `state:fahrgemeinschaft_vorschlaege` (repository.js:589) | `vorschlaege[]`, `staende` (U8, heure par jour × Baustelle) | les propositions à venir ; « Letzte Analyse: TT.MM.JJJJ HH:MM Uhr » (heure de Berlin) |
| `state:fuhrpark` (déjà déposé par zusatz.js) | `zuordnungen` | le conducteur actuel du véhicule ce jour-là ; différent de la proposition → « Neu berechnen: fahrer geändert. » |

- Le déclencheur de l'analyse n'est pas enregistré par l'app : « Auslöser: nicht gespeichert », jamais inventé.
- Une proposition n'est jamais une confirmation (une proposition confirmée quitte la clé) : « 0 bestätigt ».
- Fuhrpark non lu → « Fahrerwechsel seit der Analyse: nicht gemessen (Fuhrpark nicht gelesen) », jamais « unverändert ».
- appStand sans `fgVorschlaege` (tête sans le patch) → « Fahrgemeinschaft: nicht gelesen », jamais 0.

## Où ça s'affiche

Une fois l'hôte posé (patch `docs/plan-1217/compte2/besoins/I167c/r58-fg/03-hote-fgecht.patch`, compte 1 :
`modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx`, +2 lignes) : menu **Fahrgemeinschaft**, onglet
**Vorschläge**, au-dessus de la liste des propositions, un bloc « Fahrgemeinschaft-Vorschläge · echte Daten · nur lesen » :
une ligne par proposition à venir (« 17.12.2026 · Baustelle Nord: Vorschlag berechnet, nichts bestätigt. · Letzte Analyse:
16.12.2026 15:30 Uhr · Auslöser: nicht gespeichert »). Clé AUS, ou profil sans droit (Mitarbeiter, Teamleiter…) : rien n'est
rendu, l'écran est identique à l'octet. Sans l'hôte : le bloc n'apparaît nulle part.
Preuve écran : `src/__tests__/c2-seul-vsk-r45-r58-1219/r58-fg-echt-chromium.test.js` (Chromium, 390, UTC et Berlin).

## Standardwerte
Aucune valeur à régler : un interrupteur (la clé ET `concept:v2_echte_daten_1217`), la liste de profils `DETAIL.fahrzeug`
(source : `propagation/sichtbarkeit.js`), le fuseau Europe/Berlin pour l'heure affichée. Défaut : AUS (clé absente = AUS).

## Rückweg

**Rückweg** : remettre la clé à « aus » (`read_from["concept:v2_fg_echt_1219"] = "aus"`) : `fgEchtLesen` rend `{ aus: true }` sans rien
lire ; avec le patch, `zusatzLesen` ne lit pas `state:fahrgemeinschaft_vorschlaege` et ne dépose aucun champ. Aucun hôte n'importe
`fgEcht.js` : l'App est identique, à l'octet. Rien n'est écrit, aucune migration : rien à défaire. Retrait complet : supprimer
`ansicht/fahrgemeinschaft/` et son banc (et ne pas poser le patch).

Banc : `src/__tests__/c2-seul-vsk-r45-r58-1219/r58-fg-echt.test.js` (UTC et Berlin, sous surveillant de paie).
