# `fix:planspiel_quellen_alter_1222` — Planspiel · Zeit: eine alte Lesung heißt „veraltet“

**Clé** : `read_from["fix:planspiel_quellen_alter_1222"] = "an"` — AUS par défaut (absente). Clé client seulement.
**Empfehlung: an** — recette des 60 cas, R23 / D11 : une source lue il y a six semaines restait « gelesen ».

**Profil** : Alle Profile, die „Zeit“ im Planspiel sehen. Kein Recht wird erweitert, nichts wird gelesen oder geschrieben.

**AN** (`src/modules/planspiel1215/host/plan1222/alter/alter.js`) :
- chaque source montre l'heure de SA dernière lecture ; une partie gardée après une panne montre la sienne ;
- au-delà de la durée de la table de l'app (`docs/v2-1216/quellen/maxalter.gen.json`, clé `concept:v2_maxalter_1219`), elle est « veraltet » et la ville n'écrit plus « Alle kritischen Quellen gelesen » ;
- une ville restée ouverte sans relecture vieillit aussi (contrôle toutes les dix minutes).

**Pas affirmé** : la table n'a une durée que pour le Wochenplan (24 heures). Les autres sources montrent leur heure, sans être dites « veraltet ».

**Standardwerte** : clé absente = AUS = la même liste qu'hier.

**À allumer avec** : `planspiel:konzept_zeit_1221`, `concept:v2_maxalter_1219`.

**Rückweg** : clé absente ou ≠ "an". Rien ne reste.
