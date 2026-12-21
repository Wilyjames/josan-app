# V2 · Contrat commun des 8 agents (REPRISE, 16.12.2026)

Base : `reprise/v2-socle-1216` (= prod 2579066cd7 + ces docs).
Concept : `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md` (1800 lignes, 20 chapitres). À LIRE EN ENTIER, ligne par ligne.

## 0. ORDRE DE LA CHEFIN : le concept est ADAPTÉ à ce que l'app sait faire AUJOURD'HUI

Avant d'écrire une ligne, chaque agent confronte SON chapitre au code réel (`git grep`) et écrit en tête de son rapport une section « ADAPTATION ». Elle a trois colonnes : ce que dit le concept | ce que l'app a vraiment (fichier:ligne) | ce qu'on fait.

Règles d'adaptation déjà tranchées :

- **Logement.** Aucune API Booking ou Airbnb : il n'y a ni contrat ni clé. La prise `externeSuche` (src/modules/unterkunft/ukBedarf.js:110) reste ÉTEINTE.
  - Le moteur vérifie les lits nuit par nuit dans les logements DÉJÀ ENREGISTRÉS.
  - Si un lit manque, il produit une tâche de recherche avec les liens existants (`suchLinks`, `suchFiche` dans entscheidung.js:772) et le verdict « zu bestätigen ».
  - Josan ne réserve jamais lui-même.
- **Coûts.** On n'affiche un montant que si le prix existe déjà dans l'app (table et colonne citées). Sinon : « nicht gemessen ». Jamais de 320 € ou 465 € inventés.
- **Données absentes.** Pas de table nouvelle « pour voir ». Le verdict devient « zu bestätigen », avec la raison « Daten fehlen: … ». La donnée manquante est listée dans le rapport. REPRISE décide d'une éventuelle migration.
- **Exécution (L7).** On n'utilise QUE les gestes Autopilot qui existent déjà (src/modules/autopilot*, `autopilot:<code>_1214`), par leur porte habituelle.
  - Aucune nouvelle écriture métier.
  - Paie : niveau 1, jamais touchée.
  - Lexoffice : jamais automatique.
  - `autopilot:geld_1214` reste aus.
- **Fournisseurs externes** (hôtel, loueur, client) : demande ou tâche humaine seulement, puis attente de confirmation.
- **Réutiliser l'existant** avant de créer : machbarkeit, simulator, zwillingZustand, kette, tagesDeckung (`hotfixRundUmDieUhr1215.js`), schichtSpuren, unterkunft/logic `hausKonflikte`, Lager. Un module V2 qui recalcule ce qu'un module sait déjà faire doit dire pourquoi.

## 1. Où écrire

- Code : `src/modules/v2/<ton-lot>/` uniquement.
  - Moteurs PURS : aucun import de supabase, même transitif.
  - Lecteurs (lecture seule) dans `src/modules/v2/<ton-lot>/lesen/`.
- Socle partagé : `src/modules/v2/kern/`. Il appartient à **R-A**. Les autres ne le modifient pas. Ils l'importent ou mettent une copie locale `vertrag.local.js` en attendant, puis s'alignent.
- Tests : `src/modules/v2/<ton-lot>/__tests__/`. Ils tournent en TZ=UTC ET en Europe/Berlin.
- Rapport : `docs/v2-1216/rapports/<ID>.md`.
- Branche : `reprise/v2-<id>-1216`, depuis `reprise/v2-socle-1216`.

## 2. Format commun (`kern/vertrag.js`)

```js
// Temps : minutes depuis epoch, intervalle demi-ouvert [von, bis). Jour et nuit calculés en Europe/Berlin.
// Nacht(D) = la nuit qui commence le soir du jour D.
Segment   = { von: number, bis: number }
Bedarf    = { engagementId, baustelle, segment, posten: [{ funktion, anzahl, team?: string, pflicht: true }] }
Ressource = { typ: "person"|"fahrzeug"|"bett"|"artikel"|"buero", id, verfuegbar: Segment[], eigenschaften: {} }
Zuteilung = { ressourceId, engagementId, segment, rolle }          // 1 ressource × 1 segment = 1 seul engagement, toutes sources réunies
Verdikt   = {
  id,                    // stable : hash(engagementId|segment|domaine) — le MÊME dans Lage, Wochenplan, Vergleich
  zustand: "bereit"|"zu_bestaetigen"|"nicht_moeglich",
  gruende: [{ code, text, quelle }],   // text en allemand, « du », « Std. »
  fehlend: [{ funktion|typ, segment, anzahl }],
  quellen: { [name]: "gelesen"|"nicht gelesen" },
  kopie: true            // toujours true hors L7
}
```

Règles du verdict :

1. « bereit » est INTERDIT si une source obligatoire est « nicht gelesen ».
2. Une équipe est indivisible : s'il manque le SI, toute l'équipe est empêchée.
3. Une nuit ne valide pas un séjour : chaque nuit est vérifiée.
4. Les heures ne s'additionnent pas deux fois : on fait l'union des segments, pas la somme des alertes.
5. Un stock n'est compté qu'une fois par lieu et par intervalle.

## 3. Règles dures (celles de tout le projet)

- Paie intouchable, et on ne la lit même pas : lohn.js, lohnsaetze.js, src/lib/lohn*, src/modules/lohn/**, AbwesenheitenView.jsx.
- App.jsx et AssistentFrage.jsx : aucune ligne ajoutée. App.jsx reste à 22520 lignes. On ne touche pas au bloc WORTLAUT 489.
- Pas de `<select>`, pas de type date ni time, pas de px sauf 1px, pas de #000. Le style suit les jetons `--tp-*` (crème et or).
- Mots : « Std. », jamais « h » ; « nicht gemessen » ou « nicht gelesen », jamais un faux 0 ; « du ».
- Aucun nom réel, aucun secret. N'imprime jamais l'environnement.
- Tout passe sous une clé `concept:v2_<lot>_1216`, livrée AUS. Clé AUS = l'app est identique, octet pour octet.
- Les clés interdites restent intouchées (voir la liste dans `docs/sync/SYNC-AUTRE-COMPTE.md`).
- Aucune écriture en staging ni en prod. Aucune migration sans accord de REPRISE.
- Git :
  - jamais `git add -A` ni `git add .` ;
  - pas de stash, pas de --no-verify, pas de force-push, pas de PR ;
  - on ne touche jamais main.
- Fichiers générés : on les régénère uniquement par script (`node scripts/zwilling-fichen-index.mjs`, `node scripts/messung-schalter-manifest.mjs`, `node scripts/echtzeit-karte.mjs --check`).
- ÉCRANS : aucune UI dans l'app avant que la Chefin ait validé la maquette (R-D). Les moteurs, lecteurs et tests peuvent avancer tout de suite.

## 4. Répartition

| ID | Compte | Lot | Dossier |
|---|---|---|---|
| R-A | REPRISE | Adaptation globale, kern (contrat, temps, Verdikt), L0 mesures fiables (les six essais du concept reproduits) | v2/kern, v2/l0 |
| R-B | REPRISE | L1+L2 personnel : affectation commune, équipes SI/SA indivisibles, repos/enchaînement (réutiliser ArbZG existant), variantes du ch. 09 | v2/personal |
| R-C | REPRISE | L2 ressources : véhicules (intervalle complet, panne, places, conducteur), lits par nuit, matériel par lieu et intervalle, bureau (titulaire/suppléant) | v2/ressourcen |
| R-D | REPRISE | L3 maquettes (verdict, dossier, variantes, crise, haut de Lage), à faire valider par la Chefin ; ensuite le code L3 | docs/v2-1216/maquette, v2/ansicht |
| T-A | autre compte | L1 dépendances et dossier d'engagement (liens datés poste ↔ personne ↔ ressource, aller et retour) + identifiants de décision et trace des opérations (préparation L6/L7) | v2/dossier |
| T-B | autre compte | L4 recherche par objectif : objectif, engagements protégés, variantes, conséquences sur les autres sites ; coût seulement si le prix existe | v2/ziel |
| T-C | autre compte | L5 résilience : retrait d'une ressource, derniers instants utiles, repli indépendant | v2/resilienz |
| T-D | autre compte | L6 mémoire (décision ↔ acte ↔ résultat, rejeu, alignement des semaines Q6) + L7 en LECTURE SEULE (contrôle d'admissibilité d'un geste selon niveau/clé/droit, aucune exécution) | v2/gedaechtnis, v2/autonomie |

## 5. Livraison

1. Pousse sur ta branche.
2. Écris le rapport : ADAPTATION, ce qui est fait, tests UTC/Berlin, clé, ce qui manque.
3. Signale-le : `V2 PRÊT <ID> <sha>`.
   - Agents REPRISE : par message à @parent.
   - Autre compte : par le rapport poussé sur sa branche.

REPRISE fusionne tout dans `reprise/v2-integration-1216`, fait tourner les bancs, puis pose en prod avec le contrôle de paie. Les clés restent AUS tant que l'écran n'est pas validé.

Ne pose aucune question : tranche et note tes décisions dans le rapport.
