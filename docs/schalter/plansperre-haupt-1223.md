# plansperre.haupt_1223 — Plansperre: aus / ein (interrupteur général)

Ordre du Chef, 23.12.2026 : « sans la Sperre il ne doit y avoir aucun blocage ».

- **Absent ou autre valeur que `aus`** (état d'origine) : EIN. Les cases « PLANSPERRE — JE FUNKTION » et la Hausregel décident, comme aujourd'hui.
- **`aus`** : aucun Nachweis échu ou absent ne ferme plus personne. `maPlanbar` rend « planbar » et garde les motifs en Hinweise. La porte de la paie passe par la même question ; aucun calcul de paie ne change.
- Ne concerne pas : Urlaub, Krankheit, Schulungstag, Führerschein, TÜV, heures. Chacun a sa propre règle.
- Client : `src/modules/verwaltung/plansperreHaupt1223.js`. Serveur : `plansperre_haupt_ein()` (migration 20261223152000), lu par `dokument_typ_gedeckt`.
- **Ordre** : poser la migration, puis basculer. `aus` sans la migration : le serveur refuse encore ce que l'écran laisse passer.
- Bouton : Verwaltung › Dokumente › Plansperre — je Funktion, en haut. Droit `sonder.dokumentregel` (Administrator, Geschäftsführung, Teamleiter, Verwaltung). Il passe par `plansperre_haupt_setzen(boolean)`, qui journalise (`plansperre.haupt`) et remet `planbar` à jour sans cloche. Avant la migration, il dit « Der Server kennt diesen Schalter noch nicht » et ne change rien.
- Les autres navigateurs suivent à la prochaine lecture de la carte (5 minutes au plus).
- `planbar_medizinisch` n'est pas touché : il répond à une question, le client applique l'interrupteur.
- Retour : enlever la clé.
- Banc : `src/__tests__/c2-sperre-1223/`.
