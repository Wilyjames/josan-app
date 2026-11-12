# M7 — Les invariants du soir (état au 12.10, 02:30)

Base : `v2-socle 0e6139275` fusionné dans `claude/lauf4-m7-invarianten-276791`. Détail long : [`M7.md`](M7.md).

**20 invariants** (18 bloquants, 2 befunde) dans `INVARIANTEN-LAUF-4.json`, **6 écartés** avec motif et référence de code. Moteur : `scripts/v10/lauf4/invarianten/` (lecture seule). Bancs : **55 vertes** (8 au registre, 47 au moteur).

**① Le dernier essai muet ne l'est plus.** `PLAN-KV-UND-TABELLEN-GLEICH` disait `ohne_gegenstand` dans le monde d'exemple : en MEM il n'y a pas de tables à comparer, c'est la vérité du banc, pas un trou. `beispielWeltMitTabellen(weekToRows)` sème les tables **avec la règle de l'app** (injectée, son module tire le stockage) : **20/20 verts et mesurés**. Un banc le garde.

**② Le moteur lit le monde du joueur sans conversion.** Mesuré sur `SCHNAPPSCHUSS-BANC-2026-11-26.json` : `zustand.mem` **est** déjà la table clef → valeur attendue. `weltAusSchnappschuss(snap)` fait le reste (`zustand.meldungen` → les cloches, `erzeugt` → l'heure posée). Verdict sur ce monde : **1 rouge bloquant** (la ligne `undefined_` de conf2), **1 rouge** (4 cloches sans destinataire), 3 verts mesurés (8 véhicules, 2 Vorschüsse, 8 paires de lits), 15 sans sujet.

**③ Un 20e invariant, né de cette mesure** : `BESTAETIGUNG-HAT-SUBJEKT` — une ligne de confirmation nomme sa semaine et son homme, sinon aucun lecteur ne la retrouve.

**Deux défauts de mon propre moteur, trouvés par le vrai monde et corrigés ici** : la garde des cloches interrogeait `state:notifv2` au lieu de la matière (une garde qui surveille un nom se contourne), et `ma:*` manquait aux adresses livrables (`notifications/logic.js` l. 137) — sept cloches passaient pour muettes à tort.

**Sept constats, aucun réparé** → `BEFUNDE-M7.jsonl` (format maison, avec `erwartet` et `gemessen`) :

| # | Classe | Quoi | Où |
|---|---|---|---|
| 1 | A | `wocheBestaetigen` n'a aucune garde de sujet ; la garde ne vit que dans le commandement. La ligne `undefined_` s'écrit, sans trace au Verlauf, et personne ne la relit. | `bestaetigung/repository.js:205-230` vs `befehle.js:201` |
| 2 | B | `zeitraumZuordnen` annonce `zeitraum: true` et n'inscrit ni `zr_von` ni `zr_bis` : la période qui vient de servir au verrou du mois n'est plus rejugeable. | `ln/rechnungRepository.js:169-171` vs `:129` |
| 3 | B | Le montant entier recopié sur chaque Kasten ; seule `geld.js` (`usedNr`) empêche le double compte. | `ln/rechnungRepository.js:169-171` |
| 4 | A | L'heure, sa provenance et sa trace s'écrivent en trois temps sans atomicité. | `zeitbefund/repository.js:389/391/395` |
| 5 | M | Le monde du banc au 26.11 ne porte **aucune semaine** (`plan:index: []`) : huit invariants sans sujet. | `SCHNAPPSCHUSS-BANC-2026-11-26.json` |
| 6 | M | `state:ist` vide au banc comme en production : la chaîne heures → paie → LN n'est jamais exercée. | `App.jsx:11418` |
| 7 | M | Quatre cloches du semis de démo adressées à `ma:dorian-hellmann`, qui n'existe pas parmi les quinze. | `notifications/repository.js:146` |

**Déjà inscrit ailleurs, et le lauf doit le MONTRER** : le verrou du mois sur la facturation ne juge que le début du Leistungszeitraum (`:122` et `:163` depuis n°465) — `BEFUNDE.jsonl` du 12.10, décision de le propriétaire : après le test. L'invariant du mois clos interroge les deux bornes et nomme le constat, pour qu'un rouge du 07.12 ne passe pas pour une régression neuve.

**À savoir pour les autres lots** : K8 tient `HERITAGE-INVARIANTS-LAUF-4.json` (161 énoncés **descriptifs** tirés de l'héritage ; renommé le 12.10 sur décision de le propriétaire — il s'appelait `INVARIANTS-LAUF-4.json`, à une lettre du mien) ; M7 tient `INVARIANTEN-LAUF-4.json` (20 invariants **exécutables** tirés du code, avec les trois verdicts et la paire de valeurs). Les deux fichiers ne se recouvrent pas : le premier est la carte, le second le juge du soir.
