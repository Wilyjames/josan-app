# C4-ABNAHME-2 · ligne 45 · Accord ≠ faisabilité, en direct

EN COURS · épreuves prêtes et ROUGES sur la page d'aujourd'hui · c4/direkt-abnahme2-1223 @ 92e8aae217b (base 339836e4ede)

**Vu où :** la page `seite/` (V2 · 23.12.2026 01:52 · fcbe71cf) montée avec le `muster` anonyme, 1440 et 390. **Rejoué sur la page V2 · 23.12.2026 02:03 · 446beaf5 : mêmes résultats, 2/10 et 2/8.** PAS dans l'app montée en direct : elle n'existe pas encore.

## Ce qui est faux aujourd'hui

| Épreuve | Résultat | Ce que la page fait |
|---|---|---|
| Visite de référence, `abfahrt.mjs` | 2/10 verts (seul le témoin « tout est réuni », aux deux tailles) | Lit manquant, véhicule bloqué, trajet inconnu, et même le muster tel quel : l'équipe part, arrive, et les heures montent |
| Übernehmen → Zusage → Abfahrt, `abfahrt-uebernahme.mjs` | 2/8 verts (seul le témoin) | Lit pas attribué, véhicule pas confirmé, trajet inconnu : le bouton donne « Abgefahren, rechtzeitig » |

**À attribuer (COORD4, COORD2) :** la cause 1 est chez K8 et COORD2 ; la cause 2, `nehmen.js`, n'est nommée dans aucune ligne du contrat.

Deux causes, dans deux fichiers :
1. `seite/bezug.js` : les étapes « Abfahrt » et « Ankunft » suivent seulement l'horloge de la visite, jamais les conditions.
2. `seite/nehmen.js`, `weiter()` : il vérifie que tout le monde a répondu, jamais `pruefliste`.

À voir aussi : `nehmen.js` compte les heures « sicher (zugesagt) » dès la Zusage, avant le lit, le véhicule et le trajet.

## Ce que dit le vrai moteur de l'app (`gesamtPruefen`, monde inventé, 6/6 en UTC et Berlin)

Équipe présente dans tous les cas :

| Cas | Verdict de l'app |
|---|---|
| Tout est réuni | bereit |
| Véhicule en atelier ou arrêté | nicht_moeglich, « fahrzeug » |
| **Lit manquant** | **zu_bestaetigen**, « bett », raison BETT_FEHLT |
| Trajet inconnu, si on donne `modell.anfahrten` | pas bereit, « anfahrt » |
| **Trajet inconnu, si on ne le donne pas** | **bereit : le trajet n'est nommé nulle part** |

## Pour K8 (Bauer `bew`) et COORD2 (page)

- **Fermer le départ dès que le verdict est autre que « bereit ».** Fermer sur « nicht_moeglich » seulement laisserait partir une équipe sans lit.
- **Le trajet doit être ajouté à part.** Aucun code de l'app ne remplit `modell.anfahrten` aujourd'hui (`modellLesung` ne le contient pas) : le verdict seul ne verra jamais un trajet inconnu. Sans durée lue, écrire « Fahrzeit nicht gelesen » et garder le départ fermé.
- La même règle vaut aux deux endroits : la visite, et la suite de l'Übernahme. Le motif est écrit à côté du départ fermé.

## Rejouer

`python3 scripts/planspiel-direkt-1223/montieren.py <bus>/docs/plan-1217/planspiel-direkt-1223 <dossier>`, puis `node scripts/planspiel-direkt-1223/abfahrt.mjs <dossier>/seite.html` (8 s) et `abfahrt-uebernahme.mjs` (7 s).

## Non fait

- L'app montée en direct, 1440 et 390 : j'attends le Bauer `bew` (K8) et la page de COORD2.
- Dans l'épreuve, le trajet inconnu est créé par le test (distance retirée) ; aucun cas du muster ne l'a de lui-même.
- La page de l'essai a des remplaçants (ville, images, logo, profils) : ils ne touchent pas aux conditions de départ.

## Réserve R1 : Teil `kosten` rejoué (c4/direkt-wirtschaft-1223 @ ff11d0531ac)

Base inventée du banc, compte de direction, `scripts/planspiel-direkt-1223/r1-kosten.mjs`.

| Monde | Résultat |
|---|---|
| Semaine de base (KW 52) | lu, 3 contrats |
| 01.01.2027 (KW 53) | lu, 3 contrats |
| 0 véhicule | lu, rien d'inventé |
| Fuhrpark en panne (503) | juste : « Fuhrpark: nicht gelesen » |
| **Plan en panne (503)** | **heures et coûts des 3 contrats à null, restes d'heures disparus, et `fehlt` vide** |
| **Aucun plan** | **sortie identique à la panne** |

**Pour C4-PLAN-WIRTSCHAFT, deux points :**
1. **Une panne du plan ne se dit pas.** `wirtschaftLesen` avale ses propres pannes et rend quand même un objet ; le test `wirt == null` du Teil ne la voit donc jamais. Il faut aussi regarder si les semaines ont été lues, et ajouter « Wochenplan: nicht gelesen » à `fehlt`.
2. **Un chantier porté par deux contrats garde un reste d'heures si son nom est écrit autrement** (« Probe Nord » et « probe nord  ») : `huellenAus` compare à la lettre près, alors que `kmAusAnfragen` ignore déjà la casse. Vu en appelant la fonction, pas dans la base du banc.

À savoir pour la ligne 45 : une paire personne et chantier sans distance connue n'est comptée ni nommée par ce Teil. Pour la page, distance absente = « Fahrzeit nicht gelesen », jamais 0.

Non fait : Rechnungsregister en panne (ma coupure n'a rien touché, 0 requête) ; les autres profils ; la durée (mes 8 à 15 s comptent le chargement des modules).
