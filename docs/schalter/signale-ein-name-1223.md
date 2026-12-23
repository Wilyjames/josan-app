# signale:ein_name_1223 — les mêmes mots, l'Auskunft à part, « réglé » pareil partout (C2-STUFE4, 23.12.2026)

**Clé** : `read_from["signale:ein_name_1223"] = "an"` — **livrée AUS** (absente).

**Une seule source** : les noms dans `src/modules/signale1216/signalName.js`, « réglé » dans `src/modules/signale1216/signalErledigt.js`. Le serveur porte la même
liste et la même règle (20261223147300 et 147400) ; un banc compare les deux.

**AN**
- **Lage** : chaque ligne dit d'abord le nom du signal (« Problem auf der Baustelle — Ursache klären »). Ses identifiants, son tri et ses droits ne changent pas.
- **Cloche** : le nom du signal sous le titre, quand le titre ne le dit pas. « Zu erledigen » montre ce qui n'est pas réglé, même lu. Une Auskunft est toujours dans
  « Nur zur Kenntnis » (avant : « Infos »). La pastille compte comme hier : les non lues, plus les « kritisch » sans accusé.
- **Sammelmeldung du matin** : « Zu tun: … » puis « Nur zur Kenntnis: … ». Ce qui est réglé n'y est plus.
- **Störungen** : une ligne « … haben sich heute von selbst erledigt », avec l'heure et la raison. Une lecture de plus, à l'ouverture de cette maison (100 lignes au plus).

**« Réglé »**, dans cet ordre : l'accusé, ou le retrait par le serveur ou par le geste ; la Schicht que la Meldung préparait est passée ; une Auskunft ou une « info » lue ;
une sorte que rien ne peut fermer (`OHNE_SCHLUSS`, 29 sortes), lue. Tout le reste demeure, même lu. « kritisch » attend l'accusé.

**Sans la clé** : la maison « Störungen » du Planspiel suit déjà cette règle. La Lage, la cloche et la Sammelmeldung restent celles d'hier (les noms de la
Sammelmeldung viennent de 147300, sans clé).

**Ce que la clé ne fait pas** : elle ne ferme rien au serveur. Le retrait dépend de `zwilling:meldungen_ablegen_1223` (C2-BLOCKADEN), qui gouverne aussi 147400.

**À savoir** : dans les cinq autres langues, un nom sans traduction s'affiche en allemand. Dans la cloche, « Zu erledigen » sera plus long le premier jour : ce qui
était lu mais pas réglé y revient.

**Dépend de** : 147300, 147400. **Retour** : la clé absente ou « aus ».

**Ma proposition** : allumer après la pose de 147400 et un premier passage de `zwilling:meldungen_ablegen_1223` (sinon les vieilles Meldungen de Schichten passées
ne sont écartées qu'à l'écran), et après `glocke:erledigt_sieben_1223` (COORD4).

**Bancs** : `signal-erledigt-1223`, `signal-erledigt-server-1223-pglite`, `signal-name-server-1223-pglite` (`src/modules/signale1216/__tests__/`).
