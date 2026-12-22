# planspiel:uebung_minute_1222 — Planspiel : l'exercice sur la copie de cette minute

**Clé** : `read_from["planspiel:uebung_minute_1222"] = "an"` — **livrée AUS** (absente). Lue par le client :
`src/modules/planspiel1215/host/uebungMinute1222.js` (`uebungAn`). Le bloc vit dans « Probe auf der echten Woche »
(`planspiel:wenn_simulation_1221`, AN en prod).

**Base** : h92 d08c175f8e6.

**Retour / Rückweg** : « aus » ou absente → l'onglet « Was wäre, wenn? » d'hier. Aucune donnée à reprendre.

**Pourquoi** : `konzept/1-KONZEPT.md` §7 n° 12 « exercice sur la copie de cette minute », tâche T9 du contrat commun (22.12).

## Ce que fait la clé AN
- « Übung starten » fige la semaine lue à cette minute, avec son heure. Une relecture de l'app ne change plus le cas.
- Josan pose un vrai cas : une personne de la semaine tombe. Pour chaque Schicht touchée, trois réponses : Ersatz bereit, noch zu
  bestätigen, niemand passt. Un jour déjà passé n'est pas posé. Les cas qui touchent le plus d'heures viennent d'abord.
- « Mit Josan vergleichen » montre la réponse calculée par l'app, la personne trouvée ou ce qui manque, et le nombre de réponses justes.
- Le calcul est celui de « Jemand fällt aus ». Un cas que le moteur ne sait pas calculer n'est pas posé, et l'écran dit pourquoi.
- Rien n'est écrit, rien n'est envoyé, aucune note n'est gardée : « Übung beenden » efface la copie et les réponses.

**Limite** : les 24 premières personnes de la semaine (ordre alphabétique) sont examinées. Lohn n'entre pas dans l'exercice.

**Dépend de** : `fix:ersatz_echte_personen_1222` et `fix:szenarien_ausfall_fenster_1222`. Le code l'impose : si l'une est AUS, le
bloc n'existe pas. Sans elles, le moteur ne trouve pas de remplaçant réel et l'exercice enseignerait « niemand passt » à tort.

**Empfehlung: an**, avec ces deux clés.
