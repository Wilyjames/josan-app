# `zwilling:quer_wirkung_1226` : was eine Einstellung an den anderen Bahnhöfen ändert

**Clé** : `read_from["zwilling:quer_wirkung_1226"] = "an"`. Livrée AUS. Lue par `src/modules/planspiel1215/host/plan1222/regler/quer1226.js` (`querAn`). SMART-1, 26.12.2026.

**Pourquoi.** Werkstatt « zeit.quer » : l'aperçu d'un réglage nommait les Bahnhöfe suivants sans aucun chiffre.

**AN.** Avant « Übernehmen », l'aperçu montre pour chaque Bahnhof d'après les heures qui y arrivent : les heures touchées par le réglage (rejeu des quatre dernières semaines, ou écart du Ziel) × la part réellement arrivée dans les semaines closes, avec le nombre de semaines. Sans mesure : « nicht berechenbar », sans chiffre. Unterkunft, Fahrzeuge et Leistungsverzeichnis : aucune mesure ne les relie, c'est écrit. Les heures d'une Frist restent « früher aufgefallen », jamais gagnées. Même calcul à trois endroits : Einstellungen des Zwillings, Planspiel, Stadt.

**Lectures** : aucune nouvelle (l'historique du Leitstand, déjà lu). N'écrit rien. Aucun droit changé.

**AUS (Rückweg)** : clé absente ou autre valeur : l'aperçu d'hier (« Auch betroffen »). Aucune migration.

**Banc** : `src/modules/planspiel1215/host/plan1222/regler/__tests__/quer-1226.test.jsx`.
