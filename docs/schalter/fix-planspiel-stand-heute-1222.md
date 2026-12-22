# `fix:planspiel_stand_heute_1222` — Planspiel · die Stadt zeigt die Signale und Abläufe von heute

**Clé** : `read_from["fix:planspiel_stand_heute_1222"] = "an"` — AUS par défaut (absente). Clé client seulement.
**Empfehlung: an** — règle du Chef du 22.12.2026, 09:25Z : « Ce ne sont plus les mêmes signaux, Abläufe. Prends le dernier update. »

**Profil** : Alle Profile, die das Planspiel öffnen. Kein Recht wird erweitert, nichts wird geschrieben.

**Relevé** : la ville dessinée portait encore 46 signaux et 53 Abläufe relevés le 16.12 ; l'app en a 117 et 700 (705 sous
`fix:planspiel_katalog_d1_1222`). Les modules (72), profils (15), fonctions (17) et chaînes (10) de la ville sont, eux, à jour.

**AN** : les listes de la ville viennent du code du jour, lu à l'ouverture (`src/modules/planspiel1215/host/plan1222/heute/`) :
- « Meine Signale », « Woran der Zwilling es erkennt », les lumières des Sinne, « Signal abspielen » : les signaux d'aujourd'hui,
  avec à qui ils vont, quand, comment, et l'Ablauf qu'ils démarrent ;
- « Meine Schritte in den Abläufen », « Gibt Dossiers weiter an », la liste des Abläufe, les Bahnhöfe : le catalogue d'aujourd'hui ;
- Mitarbeiter : « Was er heute in der App tun kann », « Welche Signale er bekommt ».
- les fiches de la ville montrent ces listes sous « Was passiert hier? », avec les noms du catalogue en allemand lisible
  (sans nom technique ni ae/oe/ue) ; chaque signal et chaque Ablauf a sa fiche.
- Un Ablauf de paie : son nom seulement, jamais joué. Une Frist que le catalogue ne donne pas : « nicht gelesen ».

**Standardwerte** : clé absente = AUS = la ville d'hier, mêmes listes ; rien n'est attendu, calculé ni posé.

**Contrôle** : `node scripts/c2-plan-heute/stand.mjs --pruefen` sort en erreur, avec les noms qui manquent, si la ville est en retard
sur l'app (signaux, Abläufe, modules, profils, fonctions, chaînes). Le même contrôle est dans le banc `heute/__tests__/heute.test.js`.

**À allumer avec** : `fix:planspiel_katalog_d1_1222` (les 5 derniers Abläufe) et `planspiel:t5_ablaeufe_spiel_1222` (les déclencheurs
qui visent un ancien Ablauf jouent son remplaçant). Seule, la clé marche aussi.

**Rückweg** : clé absente ou ≠ "an", puis rouvrir l'app : la ville d'hier. Aucune donnée ne reste.
