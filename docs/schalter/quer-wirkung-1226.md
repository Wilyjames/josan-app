# `zwilling:quer_wirkung_1226` : was eine Einstellung an den anderen Bahnhöfen ändert

**Clé** : `read_from["zwilling:quer_wirkung_1226"] = "an"`. Livrée AUS. Lue par `src/modules/planspiel1215/host/plan1222/regler/quer1226.js` (`querAn`). SMART-1, 26.12.2026.

**Pourquoi.** Werkstatt « zeit.quer » : l'aperçu d'un réglage nommait les Bahnhöfe suivants sans aucun chiffre.

**AN.** Avant « Übernehmen », l'aperçu montre pour chaque Bahnhof d'après les heures qui y arrivent : les heures touchées par le réglage (rejeu des quatre dernières semaines, ou écart du Ziel) × la part réellement arrivée dans les semaines closes, avec le nombre de semaines. Sans mesure : « nicht berechenbar », sans chiffre. Unterkunft, Fahrzeuge et Leistungsverzeichnis : aucune mesure ne les relie, c'est écrit. Les heures d'une Frist restent « früher aufgefallen », jamais gagnées. La phrase utile et les Bahnhöfe d'abord, comment c'est compté sous « Warum? ». Même calcul à trois endroits : Einstellungen des Zwillings, Planspiel, Stadt.

**Lectures** : l'historique du Leitstand, déjà lu. **Migration** `20261226013900_frist_wirkung_stunden_1226.sql` (à poser AVANT la clé) : `zwilling_frist_wirkung` prend les heures dans la Schicht (temps net du plan × personnes inscrites) quand le fait n'en porte pas ; aujourd'hui aucun fait n'en porte, une Frist dirait donc toujours « nicht berechenbar ». Heures du plan : « Etwa ». Elle corrige aussi le terme : `frist` d'un fait est le jour de la Schicht ; pour `ln_3t` et `plan_bestaetigt` on compte maintenant depuis la fin, ou jusqu'au début, de la semaine, comme `leitstand/ziele.js` ; `zwilling_hebel_rejeu` (Leitstand) reçoit la même règle. Clé AUS, la fonction répond comme hier. N'écrit rien, aucun droit changé.

**Wily** : « Was passiert, wenn ich die Frist für Leistungsnachweise auf 2 Tage stelle? » donne la même chose.

**AUS (Rückweg)** : clé absente ou autre valeur : l'aperçu d'hier (« Auch betroffen »). Retour de la migration : `supabase/rollback/20261226013900_…_inverse.sql`.

**Bancs** : `quer-1226.test.jsx` et `frist-stunden-1226-pglite.test.js` (`src/modules/planspiel1215/host/plan1222/regler/__tests__/`), `src/__tests__/wily-1224/regler-antwort-1226.test.js`.
