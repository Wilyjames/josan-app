# concept:v2_parallel_1218 — V2 · consommateurs V1 lus en parallèle (lot G3 de l'AUDIT-16, fenêtre V2, 18.12.2026)

**Clé** : `read_from["concept:v2_parallel_1218"] = "an"` — AUS par défaut. Lue par le client seulement (`src/modules/v2/anschluss/parallel.js`).

**Profil** : kein Bildschirm — `parallel` liegt nur im gemeinsamen Lage-Ergebnis (`src/modules/v2/anschluss/lage.js`); kein Bildschirm zeigt es bisher, von keinem Profil direkt sichtbar.

**Rückweg** : clé ≠ "an" → `v2Lage` (anschluss/lage.js) rend exactement l'objet d'hier (banc : même JSON, champ ajouté retiré). Aucun écran V1
n'est modifié, aucun serveur, aucune écriture, aucune paie. L'app est identique à l'octet ; rien n'est écrit, aucune migration, rien ne reste en base.

**Ce que fait la clé AN** (concept 16.7, « Consommateurs à faire converger » ; audit `docs/plan-1217/audit/AUDIT-16.md`, G3) :
`v2Lage` porte `parallel` : pour chaque consommateur V1, sa valeur V1 à côté de la valeur V2 de la même semaine (même calcul, même
population), leurs bases, si elles sont les mêmes et pourquoi les deux nombres diffèrent. Jamais un remplacement, jamais un montant ni un nom.
- Disposition : V1 `wochePruefen` (déjà calculé dans le calcul commun) contre les postes ouverts du plan selon la V2.
- Deckung, Ziele, fiches d'alerte : la valeur V1 n'entre que si un hôte qui l'a déjà calculée la dépose (`v1ParallelSetzen`) ; sinon « nicht
  gelesen ». `stundenKette.js` et `bedarfsprognose.js` (paie) ne sont jamais importés, ni directement ni par transitivité, et leur règle n'est
  pas copiée. Aucun hôte ne dépose encore de valeur : c'est dit dans `parallel.hinweis`.
- Projekte : hors lot (manuel). Paie : jamais.

Bancs : `src/modules/v2/anschluss/__tests__/parallel-1218.test.js`.

## Pose N — Empfehlung (V2-RACCORD, 19.12.2026, ordre COORD 08:46Z)

**Empfehlung: an** — calcul seul, aucun écran ne le montre : la Lage porte V1 à côté de V2, jamais un remplacement, jamais inventé (« nicht gelesen » sans valeur V1). Ne touche ni paie ni Projekte, hors R3.
**À allumer avec** : `concept:v2_echte_daten_1217`.
**Standardwerte** : aucune valeur à poser (Quelle : `src/modules/v2/anschluss/parallel.js`, seule la clé compte).
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie, les projets, Aufträge ou Nachträge.
