# Clé `vernetzung:auto_max_1217` — LOT 51 AUTO-MAX : chaque Ablauf hors paie au plafond que permet le code

read_from["vernetzung:auto_max_1217"] = "an" · par défaut AUS · lue par la migration `20261217202000_auto_max.sql` (au passage et par son trigger).

**Ordre de la Chefin** : « Tout doit se faire selon l'autonomie la plus élevée, sauf la paie. »

**Ce que fait la clé (AN)** :
- Rejouer la migration écrit, pour chaque Ablauf hors paie dont le plafond est ≥ 2 (168), sa ligne « eigen » dans `zwilling_ablauf_stufe` = son plafond.
- Le plafond est calculé depuis le code, dans `src/lib/vernetzung/autoMax.gen.json` : c'est le plus haut plafond de ses gestes (V6.reprise, V9a, V9b, V9c). Chaque pas reste rabattu par son propre plafond à l'exécution.
- Un plafond 1 reste « Standard » : rien de ce qui tourne aujourd'hui n'est coupé.
- Le serveur applique le plafond : un trigger sur `zwilling_ablauf_stufe` rabat au plafond tout niveau posé au-dessus, quelle que soit la porte (Ablauf, Kette ou update direct) ; une ligne déjà au-dessus est rabattue au passage.
- La paie n'est jamais touchée : 11 Abläufe (drapeau paie du catalogue, ou pas sur une porte de paie : Abzug, Lohnabzug, Vorschuss, Tankbeleg, Lohn melden).
- Le catalogue du Zwilling (`zwilling_autonomie`) n'est pas écrit : l'autopilote (AUTO-1214, sa clé) le sert déjà, en gardant les décisions de la propriétaire.

**AUS** : la migration crée ses tables (`zwilling_ablauf_deckel`, `zwilling_auto_max_vorher`), sa fonction et son trigger, qui ne fait rien. Aucune donnée n'est écrite.

**Ordre d'application** : poser la clé, puis appliquer la migration, ou la rejouer : elle est rejouable et sa sauvegarde garde l'état du premier passage AN.

**Retour** : `supabase/rollback/20261217202000_auto_max_inverse.sql` remet EXACTEMENT les lignes d'avant (niveau, source, auteur, date, motif), puis retire le trigger, la fonction et les tables du lot.

**Bancs** :
- `src/__tests__/b51-auto-max/auto-max-pglite.test.js` (UTC et Europe/Berlin) ;
- `src/lib/vernetzung/__tests__/auto-max-deckel.test.js` (alarme de dérive des plafonds) ;
- `node scripts/vernetzung/auto-max-bauen.mjs --check`.
