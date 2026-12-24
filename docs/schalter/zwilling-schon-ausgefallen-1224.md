# zwilling:schon_ausgefallen_1224 — ce qui est déjà tombé, avec son plan de rechange, dans la Lage (compte 4, ZWILLING-SMART-3, 24.12.2026)

**Clé** : `read_from["zwilling:schon_ausgefallen_1224"] = "an"`. Lue par `src/modules/zwillingNacht/schalter.js` (`schonAn()`), nulle part ailleurs. Ne compte que si `zwilling:nacht_probe_1224` est « an ».
**Profil** : qui voit déjà le Wochenplan. Aucun droit élargi.
**Retour / Rückweg** : clé absente ou ≠ "an" → la ligne ne parle que de demain (et de la semaine), comme avant. SQL : `update public.app_config set value = value - 'zwilling:schon_ausgefallen_1224' where key = 'read_from';`

## L'ordre du Chef
- 24.12.2026, 15:47, concept accepté à 16:05 : « Quand la panne arrive, le plan B est proposé tout de suite » (prets/SMART-ZWILLING-TIEF-1224.md, T3).

## Pourquoi
- Une absence enregistrée sur un autre appareil (la Verwaltung, le Mitarbeiter) n'ouvrait aucune carte chez l'Einsatzleitung : la carte du lot 2 ne vient que sur l'appareil où l'absence est accordée.

## Ce qu'elle change
- En tête de la ligne des Ersatzpläne : « Schon ausgefallen: 1 Person, 1 Fahrzeug, noch eingeplant. Für alle liegt ein Ersatzplan bereit. »
- « Ansehen », en premier : chaque personne déjà absente et encore inscrite, ses jours, les heures ouvertes, son plan ; « Ersatzplan öffnen » ouvre la carte du lot 2 (« Übernehmen », puis « Ja » dans la feuille de l'app). Aucun message avant ce « Ja ».
- La liste est celle de la ville (`optimum/zwillingModell.js`, `schonAusgefallen`). Chaque plan est joué par le même appel que la nuit, sur l'état d'avant l'absence (un essai tient l'égalité avec le plan de la nuit).
- Où : dans le navigateur, après que la phrase de demain est à l'écran. Rien de plus sur le serveur.

## Ce qu'elle ne fait pas
- Les maisons déjà quittées ne sont pas dans cette liste.
- Véhicules : ceux que l'état dit « werkstatt » ou « stillgelegt » et qui ouvrent des heures y sont. Leur plan est joué en les supposant « verfuegbar » avant la panne (l'app ne garde pas le statut d'avant) ; cette partie est tenue par des essais, elle n'a pas été jouée dans l'app montée.

**Empfehlung: an**, après un regard sur l'écran réel.

Banc : `src/modules/zwillingNacht/__tests__/schon-1224.test.jsx` ; app montée : `scripts/zwilling-nacht-1224/schon.mjs`.
