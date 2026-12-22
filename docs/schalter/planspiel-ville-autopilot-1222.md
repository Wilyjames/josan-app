# planspiel:ville_autopilot_1222 — Planspiel : l'autopilote dans la ville (compte 4, K7, 22.12.2026)

**Clé** : `read_from["planspiel:ville_autopilot_1222"] = "an"` — **livrée AUS** (absente). Lignes M.9, 3.8, 3.9, AU-3.5, AU-5.14, AU-6.9, AU-9.8.

**Retour / Rückweg** : « aus » ou absente → aucun bloc, rien n'est chargé, la ville d'avant. Aucune migration, aucune donnée à défaire. Un niveau posé par « Übernehmen » se rend par « Rückgängig » ou dans le Regler ; un Bereich arrêté, par « Rückgängig », « Wieder starten » ou la page Selbstständigkeit.

**Empfehlung: an**

**Profil** : bureau. Le Verlauf du Netz, les niveaux et les cas par domaine ne sont lus que pour la Leitung ; « Übernehmen » : Geschäftsführung seule (`darf_autonomie`), rejugé par le serveur. « Bereich anhalten » : le droit existant `sonder.zwilling_selbst_einstellen` (`darf` du serveur). Droits inchangés.

**Ce que fait la clé** (AN) — dans les huit bâtiments « Autopilot · … » (`ap.*`), au-dessus de l'intérieur ; sous l'intérieur des Hände, du Regler, de la Selbstständigkeit, des Hebel et du moteur du Netz :
- dernier et prochain passage (le prochain est estimé, Takt 15 Min.) ;
- 28 jours, une colonne par jour : exécuté, corrigé par un humain, échoué. Toucher un jour filtre le bâtiment ;
- le bâtiment, six pièces : Vorschlag, Einspruch, Ausführung, Ergebnis, Korrektur, Nächste Stufe. La fiche d'un Ablauf dit ce qui a été fait, pourquoi (occasion, niveau, garde-fou), avec quel résultat relu, et le chemin de la dernière fois ;
- (dessin, seulement avec `planspiel:ville_autopilot_bild_1222`) dans « Alle Autopiloten » (les Hände, le Regler, la Selbstständigkeit, les Hebel) : la rue, une maison par autopilote, une fenêtre allumée par action exécutée ; un clic entre, « Alle Autopiloten » ressort ;
- les niveaux 1 à 5 (en escalier seulement avec `planspiel:ville_autopilot_bild_1222`, sinon en boutons plats) : chaque action sur sa marche, avec ses exécutions, corrections et erreurs mesurées (sans mesure : « noch kein Verlauf ») ; lecture seule, Lohn seulement compté ;
- la montée d'UN niveau, proposée seulement quand l'historique mesuré du serveur le permet ; un niveau de moins quand les corrections ou erreurs dépassent les mêmes seuils ; « Übernehmen » par le geste existant (`zwilling_autonomie_setzen`), puis « Rückgängig » ;
- « Darf er weitermachen? » (AU-6.9) : moteur arrêté depuis plus de 60 min., même pas échoué deux fois de suite, Bereich arrêté, dit et expliqué, avec « Selbst weitermachen » et « Bereich anhalten » (geste existant `zwilling_selbststaendigkeit_setzen`, niveau 1 : il propose, il ne fait plus) ; nombres de plus de 60 min. : les gestes attendent « Neu lesen » ;
- après un changement de niveau, seul ce qui a été mesuré DEPUIS compte : aucune seconde proposition sans mesure nouvelle ; « Rückgängig » rend « wie der Bereich » si l'action le suivait ;
- une action suspendue par le serveur (`zwilling:aussetzen_1222`) est dite, expliquée et reprise à la main par la Geschäftsführung ;
- une proposition refusée n'est pas une correction : elle est comptée à part ;
- ce qui attend un Ja vient de la même liste que la pièce « Vorschläge » du Zwilling (`motor/lauf.js`, `offeneNetz`), sans la paie ;
- une Einspruchsfrist passée (à la fin exacte aussi, comme au serveur) n'est plus comptée « Einspruch möglich » : « Frist vorbei, noch nicht ausgeführt », partout ; une Frist qui finit pendant qu'on regarde est recomptée à cet instant ;
- quatre nombres (AU-3.5) : abouti, en attente, corrigé, bloqué, séparés des heures ; un clic donne la règle, l'historique et les exceptions. `zahlen.js` (`zahlenAus`) les donne aussi à d'autres lieux ;
- « Der Zwilling macht gerade » (AU-5.14) : ce qui part bientôt, la preuve attendue, de qui, et la prochaine relance ;
- chaque niveau expliqué (AU-9.8) : une phrase, exemples, temps pour s'opposer, limites, dernière erreur, corrections, arrêt.

**Ce qu'elle ne fait pas** : Lohn et Geld gardent leurs niveaux (jamais proposés ; les pas de paie sont seulement comptés). Aucun brouillon, motif libre ou résultat brut d'un ordre n'est montré.

**Dépend de** : le code de `plan1222/motor/` (c2/plan-motor-1222) et du dessin `lesen/innen/modell1222/` (c2/planspiel-innen-modell-1222), fusionnés dans la branche ; leurs clés peuvent rester AUS.

**Lectures existantes** : `netz_leitung_lesen`, `netz_zwilling_verlauf`, `zwilling_autonomie_lesen`, `zwilling_auftraege_lesen` (200 derniers), `v2_selbst_faelle`, `zwilling_regler_lesen`, `zwilling_selbststaendigkeit_lesen`.

**Avec la migration 20261222180700** (écrite, pas posée) : `zwilling_autonomie_seit_lesen` et `zwilling_autonomie_folgt_bereich`. Sans elle : rien ne peut être suspendu, une action changée depuis moins de 28 jours ne reçoit pas de nouvelle proposition, et « Rückgängig » vers « wie der Bereich » dit que le serveur ne le sait pas encore.

**Bancs** : `src/modules/planspiel1215/host/plan1222/ville-autopilot/__tests__/`, `TZ=UTC` et `TZ=Europe/Berlin`.
