# `fix:planspiel_tagesberichte_1222` — Planspiel · Tagesberichte: wie viele eingetragen, wie viele überfällig

**Clé** : `read_from["fix:planspiel_tagesberichte_1222"] = "an"` — AUS par défaut (absente). Clé client seulement.
**Empfehlung: an** — recette des 60 cas, R53 : les Tagesberichte et leur compte n'étaient pas dans la ville.

**Profil** : Profile mit dem Bildschirm „Tagesberichte“ (`berichte`). Der Server entscheidet weiter (tagesbericht_stand). Kein Recht wird erweitert, keine neue Lesung.

**AN** (`src/modules/planspiel1215/host/plan1222/berichte/summe.js`) : dans le bâtiment des Berichte, une phrase « Tagesberichte vom … bis …: 43 von 176 Tagen eingetragen (24 %), 131 überfällig, 2 heute noch offen, noch nicht fällig. » Les lignes par personne sont celles de `planspiel:innen_modell_1222`.
Si une seule personne n'a pas un compte lisible, aucune somme n'est écrite.

**Standardwerte** : clé absente = AUS = le même modèle.

**À allumer avec** : `fix:planspiel_innen_quellen_1220` (la lecture), `planspiel:innen_modell_1222` (les lignes).

**Rückweg** : clé absente ou ≠ "an". Rien ne reste.
