# wochenplan:zwei_orte_1224 — une personne à la même heure sur deux Baustellen est un Konflikt (compte 4, ZWILLING-SMART-2, 24.12.2026)

**Clé** : `read_from["wochenplan:zwei_orte_1224"] = "an"`. Lue par `src/lib/planung/zweiOrte1224.js` (`zweiOrteAn()`), nulle part ailleurs.
**Profil** : qui voit déjà le Wochenplan ou la Tagesübersicht. « Übernehmen » : seulement qui écrit au plan. Aucun droit élargi.
**Retour / Rückweg** : clé absente ou ≠ "an" → « Doppelschicht » en orange, « Konflikte » sans ces cas, comme avant. SQL : `update public.app_config set value = value - 'wochenplan:zwei_orte_1224' where key = 'read_from';`

## Le constat
Vu en production par la coordination le 24.12.2026 : une personne inscrite chaque jour à 06:00 sur deux Baustellen ; l'écran disait « Doppelschicht », et juste dessous « Konflikte 0 ».

## Ce qu'elle change
- La règle est celle de l'app (`lib/woche.js#ruheVerstoesse`, `ueberschneidung`) : la même personne, deux Schichten qui se chevauchent, deux Baustellen. 14:00–22:30 puis 22:00–06:00 compte. Deux Schichten qui se suivent, une Schicht « Storniert », une place déjà remplacée, deux personnes du même nom avec chacune sa fiche : non.
- Planungsassistent, « Zu tun » : un conflit par jour, avec « Ersatz vorschlagen ». En tête, si `zwilling:folgen_vor_geste_1224` est allumée, une ligne par personne pour les jours qui viennent : la solution du Zwilling : sur quelle Baustelle la personne reste, qui prend l'autre, « Übernehmen » (la feuille de l'app, un « Ja »).
- Tagesübersicht et bande de Wily : « Zur selben Zeit auf zwei Baustellen », en rouge.
- Offene Bestätigungen, « Rückmeldung erfassen » : pour cette personne, « Ganze Woche bestätigt » n'est plus proposé (il confirmerait les deux) ; la solution est là, et chaque Schicht se confirme encore seule.

## Ce qu'elle ne fait pas encore
- Le rappel « Erinnern » demande toujours une réponse pour les deux Schichten.

Banc : `src/lib/planung/__tests__/zwei-orte-1224.test.js`.
