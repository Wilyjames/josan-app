# planspiel:ville_autopilot_1222 — Planspiel : l'autopilote dans la ville (compte 4, K7, 22.12.2026)

**Clé** : `read_from["planspiel:ville_autopilot_1222"] = "an"` — **livrée AUS** (absente). Lignes M.9, 3.8, 3.9.

**Retour / Rückweg** : « aus » ou absente → aucun bloc, rien n'est chargé, la ville d'avant. Aucune migration, aucune donnée à défaire. Un niveau posé par « Übernehmen » se rend par « Rückgängig » ou dans le Regler.

**Empfehlung: an**

**Profil** : bureau. Le Verlauf du Netz, les niveaux et les cas par domaine ne sont lus que pour la Leitung ; « Übernehmen » : Geschäftsführung seule (`darf_autonomie`), rejugé par le serveur. Droits inchangés.

**Ce que fait la clé** (AN) — dans les huit bâtiments « Autopilot · … » (`ap.*`), au-dessus de l'intérieur ; sous l'intérieur des Hände, du Regler, de la Selbstständigkeit, des Hebel et du moteur du Netz :
- dernier et prochain passage (le prochain est estimé, Takt 15 Min.) ;
- 28 jours, une colonne par jour : exécuté, corrigé par un humain, échoué. Toucher un jour filtre le bâtiment ;
- le bâtiment, six pièces : Vorschlag, Einspruch, Ausführung, Ergebnis, Korrektur, Nächste Stufe. La fiche d'un Ablauf dit ce qui a été fait, pourquoi (occasion, niveau, garde-fou), avec quel résultat relu, et le chemin de la dernière fois ;
- dans « Alle Autopiloten » (les Hände, le Regler, la Selbstständigkeit, les Hebel) : la rue, une maison par autopilote, une fenêtre allumée par action exécutée ; un clic entre, « Alle Autopiloten » ressort ;
- l'escalier des niveaux 1 à 5 : chaque action sur sa marche, avec ses exécutions, corrections et erreurs mesurées (sans mesure : « noch kein Verlauf ») ; lecture seule, Lohn seulement compté ;
- la montée d'UN niveau, proposée seulement quand l'historique mesuré du serveur le permet ; un niveau de moins quand les corrections ou erreurs dépassent les mêmes seuils ; « Übernehmen » par le geste existant (`zwilling_autonomie_setzen`), puis « Rückgängig ».

**Ce qu'elle ne fait pas** : Lohn et Geld gardent leurs niveaux (jamais proposés ; les pas de paie sont seulement comptés). Aucun brouillon, motif libre ou résultat brut d'un ordre n'est montré.

**Dépend de** : le code de `plan1222/motor/` (c2/plan-motor-1222) et du dessin `lesen/innen/modell1222/` (c2/planspiel-innen-modell-1222), fusionnés dans la branche ; leurs clés peuvent rester AUS.

**Lectures existantes** : `netz_leitung_lesen`, `netz_zwilling_verlauf`, `zwilling_autonomie_lesen`, `zwilling_auftraege_lesen` (200 derniers), `v2_selbst_faelle`, `zwilling_regler_lesen`.

**Bancs** : `src/modules/planspiel1215/host/plan1222/ville-autopilot/__tests__/`, `TZ=UTC` et `TZ=Europe/Berlin`.
