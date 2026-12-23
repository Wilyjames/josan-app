# plansperre.haupt_1223 — Plansperre: aus / ein (interrupteur général)

Ordre du Chef, 23.12.2026 : « sans la Sperre il ne doit y avoir aucun blocage ».

- **Absent ou autre valeur que `aus`** (état d'origine) : EIN. Les cases « PLANSPERRE — JE FUNKTION » et la Hausregel décident, comme aujourd'hui.
- **`aus`** : aucun Nachweis échu ou absent ne ferme plus personne. `maPlanbar` rend « planbar » et garde les motifs en Hinweise. La porte de la paie passe par la même question ; aucun calcul de paie ne change.
- Ne concerne pas : Urlaub, Krankheit, Schulungstag, Führerschein, TÜV, heures. Chacun a sa propre règle.
- Client : `src/modules/verwaltung/plansperreHaupt1223.js`. Serveur : migration 20261223152000 (lot 3, pas encore écrite) ; **ne pas mettre `aus` avant qu'elle soit posée**, sinon le serveur refuse encore ce que l'écran laisse passer.
- Retour : enlever la clé.
- Banc : `src/__tests__/c2-sperre-1223/`.
