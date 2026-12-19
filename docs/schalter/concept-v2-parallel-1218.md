# concept:v2_parallel_1218 — V2 · consommateurs V1 lus en parallèle (lot G3 de l'AUDIT-16, fenêtre V2, 18.12.2026)

**Clé** : `read_from["concept:v2_parallel_1218"] = "an"` — AUS par défaut. Lue par le client seulement (`src/modules/v2/anschluss/parallel.js`).

**Profil** : kein Bildschirm — `parallel` liegt nur im gemeinsamen Lage-Ergebnis (`src/modules/v2/anschluss/lage.js`); kein Bildschirm zeigt es bisher, von keinem Profil direkt sichtbar.

**Rückweg** : clé ≠ "an" → `v2Lage` (anschluss/lage.js) rend exactement l'objet d'hier (banc : même JSON, champ ajouté retiré). Aucun écran V1
n'est modifié, aucun serveur, aucune écriture, aucune paie.

**Ce que fait la clé AN** (concept 16.7, « Consommateurs à faire converger » ; audit `docs/plan-1217/audit/AUDIT-16.md`, G3) :
`v2Lage` porte `parallel` : pour chaque consommateur V1, sa valeur V1 à côté de la valeur V2 de la même semaine (même calcul, même
population), leurs bases, si elles sont les mêmes et pourquoi les deux nombres diffèrent. Jamais un remplacement, jamais un montant ni un nom.
- Disposition : V1 `wochePruefen` (déjà calculé dans le calcul commun) contre les postes ouverts du plan selon la V2.
- Deckung, Ziele, fiches d'alerte : la valeur V1 n'entre que si un hôte qui l'a déjà calculée la dépose (`v1ParallelSetzen`) ; sinon « nicht
  gelesen ». `stundenKette.js` et `bedarfsprognose.js` (paie) ne sont jamais importés, ni directement ni par transitivité, et leur règle n'est
  pas copiée. Aucun hôte ne dépose encore de valeur : c'est dit dans `parallel.hinweis`.
- Projekte : hors lot (manuel). Paie : jamais.

Bancs : `src/modules/v2/anschluss/__tests__/parallel-1218.test.js`.
