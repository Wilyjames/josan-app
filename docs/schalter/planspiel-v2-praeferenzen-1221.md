# planspiel:v2_praeferenzen_1221 — Planspiel : sous « Quartiere », les Vorlieben du bureau (C3, 21.12.2026, ordre n°138, lot L14 P-V2-PRAEFERENZEN)

**Clé** : `read_from["planspiel:v2_praeferenzen_1221"] = "an"` — **livrée AUS** (absente). Lue par le client seulement : `src/modules/planspiel1215/host/praeferenzen1221.js` (`planspielPraeferenzenAn`), appelée par `quartiereTeam1221.js#quartiereTeamDazu` (lot L7) quand le moteur lit les Quartiere.
**Retour** : « aus » ou absente → le modèle des Quartiere est celui d'hier (mêmes clés), la partie ④ n'est jamais rendue. Aucune donnée écrite.

**Pourquoi** : carte du concept V2 dans le Planspiel (docs/plan-1217/compte3/PLANSPIEL-CARTE-CONCEPT-1221.md) : §7.3 (préférences du bureau, seulement pour départager deux solutions équivalentes) n'avait aucun écran de saisie dans le Planspiel. Ordre du Chef : tout le concept faisable dans le Planspiel.

**Dépend de** : `planspiel:v2_quartiere_team_1221` (lot L7 : le bloc « Team, Posten, Ressourcen » sous « Quartiere ») ; `concept:v2_praeferenzen_1220` (lot 22, AN en prod, avec sa migration : les fonctions serveur `v2_praeferenzen_lesen`, `v2_praeferenz_setzen`, `v2_praeferenz_loeschen`, qui vérifient la clé serveur et le droit d'écrire le plan).

**Profil** : ceux qui voient le Wochenplan (vue « plan ») ; l'écriture est refusée par le serveur sans le droit d'écrire le plan (le message le dit).

## Ce que fait la clé AN

- Planspiel › en-tête « Quartiere » › bouton « Team · Posten · Ressourcen ↓ » › ④ « Vorlieben (nur bei Gleichstand) ».
- Liste des préférences enregistrées (lues par la fonction du lot 22), chacune avec « Entfernen ».
- « Neue Vorliebe » : la sorte (Fahrzeug, Material, Büro — Person für einen Posten), une recherche, la ressource (celles de la semaine, avec l'identifiant que porte le solveur), le lieu (« überall » ou une Baustelle de la semaine), « Als Vorliebe merken ».
- Projekt : refusé dans le Planspiel (Projekte reste manuel) ; une préférence Projekt déjà saisie est dite « ohne Wirkung ».
- Clé `concept:v2_praeferenzen_1220` aus : une ligne « Ausgeschaltet: … » ; fonction serveur absente, clé serveur aus, droit manquant : « Nicht gespeichert: … » (jamais le message brut du serveur). Rien lu : « nicht gelesen ».

## Correctif K-PS-QUART2 (21.12.2026)

Garde zeit V2_HOSTS (liste inchangée, COORD2 n°146) : la partie n'importe plus rien de `src/modules/v2` ; elle vit dans `src/modules/planspiel1215/host/` (`praeferenzen1221.js`, `PraeferenzenTeil1221.jsx`), sous le bloc L7 corrigé. Hors V2, ses trois fonctions serveur (lot 22 : `v2_praeferenzen_lesen`, `v2_praeferenz_setzen`, `v2_praeferenz_loeschen`) tombent sous la garde `planspiel-1215-garde/garde-serveur` H4 ③ (le Planspiel n'appelle aucune fonction absente du relevé 6346443653, n'écrit rien) — garde non modifiée, non contournée. §7.3 voir / ajouter / retirer : **BLOQUÉ** — la partie ④ dit « Hier nicht verfügbar. », aucun appel serveur. Projekt : **BLOQUÉ** (domaine refusé). Les fonctions pures (candidats, lignes, paramètres, textes d'erreur, copies du lot 22) restent, tenues par le banc.

## Empfehlung

**Empfehlung: an** — avec `planspiel:v2_quartiere_team_1221` et `concept:v2_praeferenzen_1220` (AN).

## Rückweg

Clé à « aus » : effet immédiat (les préférences déjà saisies restent, sous la clé du lot 22). Retrait complet : supprimer `planspiel1215/host/praeferenzen1221.js` et `PraeferenzenTeil1221.jsx`, leurs deux lignes dans `quartiereTeam1221.js` et `QuartiereTeamBlock.jsx`, la ligne de `src/modules/v2/pilot/plan.js`, l'entrée du banc `v2/pilot` (HORS_V2), cette fiche.

## Bancs

`src/modules/planspiel1215/host/__tests__/praeferenzen-1221.test.jsx` (AUS : modèle des Quartiere identique, partie jamais rendue ; AN : liste, candidats du solveur, paramètres des fonctions du lot 22, Projekt refusé, erreurs dites ; UTC et Europe/Berlin). Captures 390 : `docs/plan-1217/compte3/captures-planspiel-praeferenzen-1221/`.

## Standardwerte

Aucune valeur propre.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.**
