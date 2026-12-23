# planspiel:direkt_vorrat_aus_1223 — Planspiel : clé de repli des lectures groupées (C2-PLAN-BILD, 23.12.2026)

**Clé** : `read_from["planspiel:direkt_vorrat_aus_1223"]` — **absente en production, et c'est voulu**. Elle éteint, elle n'allume rien.
Lue dans le Worker du moteur : `src/modules/planspielFassung/direkt/arbeiter/motor.js`. Le travail : `direkt/arbeiter/vorrat.js`.

**Absente** : pendant un passage, chaque demande part une seule fois, les clés d'app_state et de kv partent groupées, et ce que le moteur lit toujours
part d'avance (Geschäftsführung et Administrator). Mesure du banc : 284 demandes → 129, doublons 83 → 13, tout lu 16,9 → 9,9 s.

**« an »** : chaque Teil demande de nouveau pour lui-même, dans l'ordre d'avant. Les valeurs lues sont les mêmes.
La valeur est « an » : toute autre valeur, « ein » compris, ne coupe rien.

**Quand la poser** : une valeur de la ville diffère de l'écran d'origine et la lecture groupée est soupçonnée. Elle vaut à la prochaine ouverture du Planspiel.

**Retour** : retirer la clé. **Migration** : aucune. **Droits** : ceux de la session. **Écrit** : rien.
**Épreuves** : `src/modules/planspielFassung/host/__tests__/vorrat.test.js`, `scripts/planspiel-direkt-1223/arbeiter-gleich.mjs`.

## Empfehlung

**Empfehlung: aus** — clé de secours seulement.
