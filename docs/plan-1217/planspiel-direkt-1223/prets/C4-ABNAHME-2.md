# C4-ABNAHME-2 · ligne 45 · Accord ≠ faisabilité, en direct

EN COURS · épreuves prêtes et ROUGES sur la page d'aujourd'hui · c4/direkt-abnahme2-1223 @ 01aee8315c0 (base 339836e4ede)

**Vu où :** la page `seite/` (V2 · 23.12.2026 01:52 · fcbe71cf) montée avec le `muster` anonyme, 1440 et 390. PAS dans l'app montée en direct : elle n'existe pas encore.

## Ce qui est faux aujourd'hui

| Épreuve | Résultat | Ce que la page fait |
|---|---|---|
| Visite de référence, `abfahrt.mjs` | 2/10 verts (seul le témoin « tout est réuni », aux deux tailles) | Lit manquant, véhicule bloqué, trajet inconnu, et même le muster tel quel : l'équipe part, arrive, et les heures montent |
| Übernehmen → Zusage → Abfahrt, `abfahrt-uebernahme.mjs` | 2/8 verts (seul le témoin) | Lit pas attribué, véhicule pas confirmé, trajet inconnu : le bouton donne « Abgefahren, rechtzeitig » |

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
