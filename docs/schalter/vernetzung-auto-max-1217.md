# Clé `vernetzung:auto_max_1217` — LOT 51 AUTO-MAX : chaque Ablauf hors paie au plafond que permet le code

**Profil** : Kein Bildschirm: Server-Migration setzt jeden Ablauf außer Lohn auf seinen Deckel; sichtbar über das Steuerpult (Planspiel) und den Zwilling-Regler. Kein Lohn, Rechte unverändert.

read_from["vernetzung:auto_max_1217"] = "an" · par défaut AUS · lue par la migration `20261217202000_auto_max.sql` (au passage et par son trigger).

**Ordre de la Chefin** : « Tout doit se faire selon l'autonomie la plus élevée, sauf la paie. »

**Ce que fait la clé (AN)** :
- Rejouer la migration écrit, pour chaque Ablauf hors paie dont le plafond est ≥ 2 (168), sa ligne « eigen » dans `zwilling_ablauf_stufe` = son plafond.
- Le plafond est calculé depuis le code, dans `src/lib/vernetzung/autoMax.gen.json` : c'est le plus haut plafond de ses gestes (V6.reprise, V9a, V9b, V9c). Chaque pas reste rabattu par son propre plafond à l'exécution.
- Un plafond 1 reste « Standard » : rien de ce qui tourne aujourd'hui n'est coupé.
- Le serveur applique le plafond : un trigger sur `zwilling_ablauf_stufe` rabat au plafond tout niveau posé au-dessus, quelle que soit la porte (Ablauf, Kette ou update direct) ; une ligne déjà au-dessus est rabattue au passage.
- La paie n'est jamais touchée : 11 Abläufe (drapeau paie du catalogue, ou pas sur une porte de paie : Abzug, Lohnabzug, Vorschuss, Tankbeleg, Lohn melden).
- Le catalogue du Zwilling (`zwilling_autonomie`) passe par `20261217202100_auto_max_katalog.sql` (même clé, LOT 51b) : chaque ligne hors paie prend sa grenze, Projekte et lignes de la Leitung comprises. C'est la décision du 17.12, qui remplace les décisions d'avant ; la paie est exclue (module ou domaine lohn, ancres de paie).

**LOT 53 (18.12), delta `20261217202200_auto_max_nachzug.sql`** (même clé) : 202000 est POSÉE en prod et figée ; elle s'écrit désormais depuis le gel `src/lib/vernetzung/autoMax.202000.json` et ne se régénère ni ne se rejoue plus. Quand le code fait monter le plafond d'un Ablauf (LOT 52 : V9b ln et projekte, 6 Abläufe), `node scripts/vernetzung/auto-max-bauen.mjs --deckel` réécrit le delta 202200 : clé AN seulement, il sauvegarde (`zwilling_auto_max_nachzug_vorher`), monte `zwilling_ablauf_deckel` au nouveau plafond et pose le niveau « eigen » = plafond ; la paie n'est pas touchée. Un lot ultérieur qui monte encore un plafond demande une NOUVELLE migration delta si 202200 est déjà posée.

**AUS** : la migration crée ses tables (`zwilling_ablauf_deckel`, `zwilling_auto_max_vorher`), sa fonction et son trigger, qui ne fait rien. Aucune donnée n'est écrite.

**Ordre d'application** : poser la clé, puis appliquer 202000 puis 202100, puis 202200 (202000 ne se rejoue pas après 202200 : elle remettrait les anciens plafonds), ou rejouer 202100 et 202200 : elles sont rejouables et leurs sauvegardes gardent l'état du premier passage AN.

**Retour** : `supabase/rollback/20261217202200_auto_max_nachzug_inverse.sql` d'abord, puis `supabase/rollback/20261217202100_auto_max_katalog_inverse.sql`, puis `supabase/rollback/20261217202000_auto_max_inverse.sql`. Ensemble, elles remettent EXACTEMENT les lignes d'avant (niveau, source, auteur, date, motif), puis retire le trigger, la fonction et les tables du lot.

**Bancs** :
- `src/__tests__/b51-auto-max/auto-max-pglite.test.js` (UTC et Europe/Berlin) ;
- `src/lib/vernetzung/__tests__/auto-max-deckel.test.js` (alarme de dérive des plafonds) ;
- `node scripts/vernetzung/auto-max-bauen.mjs --check`.
