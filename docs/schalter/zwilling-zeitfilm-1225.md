# `zwilling:zeitfilm_1225` — la ville comme un film continu

**État livré : AUS** (ordre du Chef du 25.12.2026, vers 15:25 ; concept : `docs/plan-1217/compte4/reprise-1224/ZEITFILM-1225.md`). Lue par le client seul ; aucune migration, aucun droit changé.

- **AUS** : l'ancienne scène de la ville, comme hier.
- **AN** (`host/buehne.js` envoie `ZUSATZ.zeitfilm1225` avec chaque lecture, la dernière gardée comprise) : le curseur du temps avance sans arrêt ; personnes, véhicules et chantiers bougent ensemble ; fenêtres, maisons et nouvelles données n'arrêtent rien.

**Retour** : `aus`. **Mesure** : `scripts/zwilling-loest-1224/film.mjs` (images par seconde, plus longue image, arrêts ; `--an zwilling:zeitfilm_1225 --streng ja` pour les cibles du concept). **Essai** : `src/modules/planspielFassung/direkt/__tests__/film-schalter-1225.test.js`, `src/modules/planspielFassung/host/__tests__/host.test.js`.

**Ne change pas** : les droits, le calcul des moteurs, les portes d'écriture.
