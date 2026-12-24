# zwilling:ziel_drei_plaene_1224 — « Ein Ziel, drei Pläne » (ZWILLING-SMART-4, T4, 24.12.2026)

**Clé** : `read_from["zwilling:ziel_drei_plaene_1224"] = "an"` — **livrée AUS** (absente). Client seulement ; aucune migration.
Modules : `src/modules/zielPlan1224/`. Moteurs appelés, aucun nouveau : `v2/ziel/lesen/realZustand.js`, `v2/ziel/rbPruefer.js`, la recherche de la maison (`sucheFuer()`), `v2/anschluss/gesamtEcht.js`, `v2/ziel/rahmen.js`.

**Retour / Rückweg** : « aus » ou absente → rien n'est monté, rien n'est calculé ; les écrans d'hier, à l'octet.

## Le défaut

« Ziel suchen » compare trois variantes sur le plan de la semaine, mais ne rend que des heures et un état : ni les personnes ni les Schichten d'un plan ne sortent, donc rien ne peut être pris. Un chantier neuf (« Baustelle X, 12 Leute, KW 2 ») ne se demande nulle part.

## Ce qui change, clé allumée

Lot 1 (ce commit) : le calcul. `dreiPlaene(stand, { heute, ziel, rolle })` :

- le but devient un mandat : une Schicht par jour de la KW pour le chantier, équipe entière. Ce qui n'est pas dit (heures, jours, fonctions) vient du plan lu et sort comme « Annahme », modifiable ;
- trois plans au plus, différents par leur équipe : « Sparsam » et « Robust » de la recherche, puis la même recherche avec un départage (`mandat.vorzug`) : « Festes Team », « Fahrzeug zuerst », « Gleichmäßig verteilt », « Erfahren ». Moins de trois plans différents : la phrase le dit ;
- chaque plan est complet : par jour les personnes (identifiant, fonction, titre « gültig » ou « offen », repos avant et après), les postes tenus par un renfort externe, véhicule, lit et matériel jugés par le moteur avec CETTE équipe, le coût pour qui a le droit des montants (`sonder.gewinn_sehen`) ;
- la semaine du but n'est pas chargée : « nicht gelesen », la semaine manquante est nommée (l'écran la charge lui-même, lot 2).

Le plan tenu reste en place : le juge du personnel refuse une personne déjà prise, absente, sans titre ou sans 11 Std. de repos.

## Ce qui ne change pas

Rien n'est écrit par ce lot. Aucun nom ne sort du calcul. La Anfahrt n'est pas encore comptée (dit dans `grenzen`).

## Essais

`src/modules/zielPlan1224/__tests__/drei-plaene-1224.test.js` (monde inventé) : trois plans différents et complets ; personne prise deux fois, repos tenu ; le même jugement que « Neue Baustelle: ab wann geht ein ganzes Team? » ; montants cachés sans le droit.
